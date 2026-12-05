import { getSupabaseAdmin } from './_lib/supabase.js';
import { getSessionUser, writeActivityLog } from './_lib/auth.js';
import { sendJson, sendError, readJsonBody, getQuery } from './_lib/http.js';

function computeBssSummary(slots = []) {
  const total = slots.length || 20;
  const charged = slots.filter(s => s.status === 'charged').length;
  const charging = slots.filter(s => s.status === 'charging').length;
  const empty = slots.filter(s => s.status === 'empty').length;
  const swapProbability = Math.min(98, Math.max(25, Math.round((charged / total) * 130)));
  const availabilityLabel =
    swapProbability >= 80 ? 'High Availability' : swapProbability >= 50 ? 'Moderate Availability' : 'Low Stock';
  return { total, charged, charging, empty, swapProbability, availabilityLabel };
}

export default async function handler(req, res) {
  const supabase = getSupabaseAdmin();
  const query = getQuery(req);

  try {
    if (req.method === 'GET') {
      const cityId = query.cityId || 'bengaluru';

      // Clear expired reservations on read
      const nowIso = new Date().toISOString();
      await supabase
        .from('bss_slots')
        .update({ reserved_by: null, reserved_until: null })
        .eq('city_id', cityId)
        .lt('reserved_until', nowIso);

      const [slotsRes, resRes] = await Promise.all([
        supabase
          .from('bss_slots')
          .select('id, city_id, slot_number, status, pack_soc_pct, reserved_by, reserved_until, updated_at')
          .eq('city_id', cityId)
          .order('slot_number'),
        supabase
          .from('bss_reservations')
          .select('id, city_id, slot_number, driver_name, vehicle_reg, status, reserved_at, expires_at')
          .eq('city_id', cityId)
          .order('reserved_at', { ascending: false })
          .limit(12)
      ]);

      if (slotsRes.error) return sendError(res, 500, slotsRes.error.message);

      const slots = slotsRes.data || [];
      return sendJson(res, 200, {
        cityId,
        slots,
        summary: computeBssSummary(slots),
        reservations: resRes.data || []
      });
    }

    if (req.method === 'POST') {
      const body = await readJsonBody(req);
      const user = await getSessionUser(req);
      const cityId = body.cityId || 'bengaluru';
      const action = query.action || body.action || 'reserve';

      if (action === 'reserve') {
        const slotNumber = Number(body.slotNumber);
        if (!slotNumber || slotNumber < 1 || slotNumber > 20) {
          return sendError(res, 400, 'slotNumber (1-20) is required.');
        }

        const driverName = String(body.driverName || user?.name || 'Fleet Driver').trim().slice(0, 80);
        const vehicleReg = String(body.vehicleReg || 'EV-FLEET-01').trim().slice(0, 32);

        const { data: rpcRes, error: rpcErr } = await supabase.rpc('reserve_bss_slot', {
          p_city_id: cityId,
          p_slot_number: slotNumber,
          p_user_id: user?.id || null,
          p_driver_name: driverName,
          p_vehicle_reg: vehicleReg
        });

        if (rpcErr) return sendError(res, 500, rpcErr.message);
        if (!rpcRes?.ok) return sendError(res, 409, rpcRes?.error || 'Could not reserve slot');

        await writeActivityLog(
          supabase,
          user,
          'BSS_RESERVE',
          `Reserved BSS slot #${slotNumber} in ${cityId} for ${driverName} (${vehicleReg})`
        );

        return sendJson(res, 201, { reservation: rpcRes });
      }

      if (action === 'complete') {
        const reservationId = body.reservationId;
        const slotNumber = Number(body.slotNumber);

        let targetSlot = slotNumber;
        if (reservationId) {
          const { data: existing } = await supabase
            .from('bss_reservations')
            .select('*')
            .eq('id', reservationId)
            .maybeSingle();
          if (!existing) return sendError(res, 404, 'Reservation not found');
          targetSlot = existing.slot_number;

          await supabase
            .from('bss_reservations')
            .update({ status: 'COMPLETED' })
            .eq('id', reservationId);
        }

        if (!targetSlot) return sendError(res, 400, 'reservationId or slotNumber required');

        // Swapped out charged pack -> empty pack inserted and queued as charging
        await supabase
          .from('bss_slots')
          .update({
            status: 'charging',
            pack_soc_pct: 18,
            reserved_by: null,
            reserved_until: null,
            updated_at: new Date().toISOString()
          })
          .eq('city_id', cityId)
          .eq('slot_number', targetSlot);

        await writeActivityLog(
          supabase,
          user,
          'BSS_SWAP_COMPLETE',
          `Completed 2-min battery swap on slot #${targetSlot} (${cityId})`
        );

        return sendJson(res, 200, { ok: true, slotNumber: targetSlot });
      }

      if (action === 'recharge_tick') {
        // Simulates 1 recharge cycle step for demo/testing
        const { data: slots } = await supabase
          .from('bss_slots')
          .select('*')
          .eq('city_id', cityId)
          .order('slot_number');

        for (const s of slots || []) {
          if (s.status === 'empty') {
            await supabase
              .from('bss_slots')
              .update({ status: 'charging', pack_soc_pct: 35, updated_at: new Date().toISOString() })
              .eq('id', s.id);
          } else if (s.status === 'charging') {
            const nextSoc = Math.min(100, s.pack_soc_pct + 25);
            await supabase
              .from('bss_slots')
              .update({
                status: nextSoc >= 100 ? 'charged' : 'charging',
                pack_soc_pct: nextSoc,
                updated_at: new Date().toISOString()
              })
              .eq('id', s.id);
          }
        }
        return sendJson(res, 200, { ok: true });
      }

      return sendError(res, 400, 'Unknown BSS action');
    }

    return sendError(res, 405, 'Method not allowed');
  } catch (err) {
    return sendError(res, 500, err.message || 'BSS API failed');
  }
}
