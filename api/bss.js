import { getSupabaseAdmin } from './_lib/supabase.js';
import { getSessionUser, requireAuth, requireAdmin, writeActivityLog } from './_lib/auth.js';
import { checkRateLimit } from './_lib/rateLimit.js';
import { sendJson, sendError, readJsonBody, getQuery, verifySameOrigin } from './_lib/http.js';

function maskVehicleReg(reg, slotNumber) {
  const s = String(reg || '').trim();
  if (!s) return `PACK-${String(slotNumber || 0).padStart(2, '0')}`;
  return `${s.slice(0, 2)}-••-••••`;
}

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
  if (!verifySameOrigin(req, res)) return;
  const supabase = getSupabaseAdmin();
  const query = getQuery(req);

  try {
    if (req.method === 'GET') {
      const cityId = query.cityId || 'bengaluru';

      const nowIso = new Date().toISOString();
      await Promise.all([
        supabase
          .from('bss_slots')
          .update({ reserved_by: null, reserved_until: null })
          .eq('city_id', cityId)
          .lt('reserved_until', nowIso),
        supabase
          .from('bss_reservations')
          .update({ status: 'EXPIRED' })
          .eq('city_id', cityId)
          .eq('status', 'RESERVED')
          .lt('expires_at', nowIso)
      ]);

      const user = await getSessionUser(req);
      const isPrivileged = Boolean(user);

      const [slotsRes, resRes] = await Promise.all([
        supabase
          .from('bss_slots')
          .select('id, city_id, slot_number, status, pack_soc_pct, reserved_by, reserved_until, updated_at')
          .eq('city_id', cityId)
          .order('slot_number'),
        supabase
          .from('bss_reservations')
          .select('id, city_id, slot_number, user_id, driver_name, vehicle_reg, status, reserved_at, expires_at')
          .eq('city_id', cityId)
          .order('reserved_at', { ascending: false })
          .limit(12)
      ]);

      if (slotsRes.error) return sendError(res, 500, slotsRes.error.message);

      const slots = (slotsRes.data || []).map(s => ({
        ...s,
        reserved_by: isPrivileged ? s.reserved_by : (s.reserved_by ? 'reserved' : null)
      }));

      const reservations = (resRes.data || []).map(r => {
        const canSeeIdentity = Boolean(user && (user.role === 'admin' || r.user_id === user.id));
        const { user_id, ...rest } = r;
        if (canSeeIdentity) return rest;
        return {
          ...rest,
          driver_name: 'Verified Fleet Operator',
          vehicle_reg: maskVehicleReg(r.vehicle_reg, r.slot_number)
        };
      });

      return sendJson(res, 200, {
        cityId,
        slots,
        summary: computeBssSummary(slots),
        reservations
      });
    }

    if (req.method === 'POST') {
      const rl = checkRateLimit(req, 'bss_post', 20, 60_000);
      if (!rl.allowed) {
        return sendJson(
          res,
          429,
          { error: `Too many requests. Retry in ${rl.retryAfterSec}s.` },
          { 'Retry-After': String(rl.retryAfterSec) }
        );
      }

      const body = await readJsonBody(req);
      const cityId = String(body.cityId || 'bengaluru').slice(0, 40);
      const action = query.action || body.action || 'reserve';

      if (action === 'recharge_tick') {
        const admin = await requireAdmin(req, res);
        if (!admin) return;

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
        await writeActivityLog(supabase, admin, 'BSS_RECHARGE_TICK', `Advanced BSS recharge cycle for ${cityId}`);
        return sendJson(res, 200, { ok: true });
      }

      const user = await requireAuth(req, res);
      if (!user) return;

      if (action === 'reserve') {
        const slotNumber = Number(body.slotNumber);
        if (!Number.isInteger(slotNumber) || slotNumber < 1 || slotNumber > 20) {
          return sendError(res, 400, 'slotNumber (1-20) is required.');
        }

        const driverName = String(body.driverName || user.name || 'Fleet Driver').trim().slice(0, 80);
        const vehicleReg = String(body.vehicleReg || 'EV-FLEET-01').trim().slice(0, 32);

        const { data: rpcRes, error: rpcErr } = await supabase.rpc('reserve_bss_slot', {
          p_city_id: cityId,
          p_slot_number: slotNumber,
          p_user_id: user.id,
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
        if (!reservationId && !slotNumber) {
          return sendError(res, 400, 'reservationId or slotNumber required');
        }

        const { data: slotRow } = await supabase
          .from('bss_slots')
          .select('*')
          .eq('city_id', cityId)
          .eq('slot_number', slotNumber)
          .maybeSingle();

        if (!slotRow) return sendError(res, 404, 'BSS slot not found');

        if (slotRow.reserved_by && slotRow.reserved_by !== user.id && user.role !== 'admin') {
          return sendError(res, 403, 'You can only complete your own reserved swap slot.');
        }

        if (reservationId) {
          await supabase
            .from('bss_reservations')
            .update({ status: 'COMPLETED' })
            .eq('id', reservationId);
        } else {
          await supabase
            .from('bss_reservations')
            .update({ status: 'COMPLETED' })
            .eq('city_id', cityId)
            .eq('slot_number', slotNumber)
            .eq('status', 'RESERVED');
        }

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
          .eq('slot_number', slotNumber);

        await writeActivityLog(
          supabase,
          user,
          'BSS_SWAP_COMPLETE',
          `Completed 2-min battery swap on slot #${slotNumber} (${cityId})`
        );

        return sendJson(res, 200, { ok: true, slotNumber });
      }

      return sendError(res, 400, 'Unknown BSS action');
    }

    return sendError(res, 405, 'Method not allowed');
  } catch (err) {
    return sendError(res, err.statusCode || 500, err.message || 'BSS API failed');
  }
}
