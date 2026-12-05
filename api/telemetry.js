import crypto from 'node:crypto';
import { getSupabaseAdmin } from './_lib/supabase.js';
import { getSessionUser, requireAdmin, writeActivityLog } from './_lib/auth.js';
import { checkRateLimit } from './_lib/rateLimit.js';
import {
  getThingsBoardServerConfig,
  fetchBayAttributes,
  pushBayAttributes,
  formatTelemetryPayload,
  recordTelemetryAndAlerts
} from './_lib/thingsboard.js';
import { sendJson, sendError, readJsonBody, getQuery, verifySameOrigin } from './_lib/http.js';

function stripInternalTelemetry(formatted, isAdmin) {
  if (!formatted || isAdmin) return formatted;
  const { rawPayload, rawKeysReceived, ...safe } = formatted;
  return safe;
}

export default async function handler(req, res) {
  const supabase = getSupabaseAdmin();
  const query = getQuery(req);
  const tb = getThingsBoardServerConfig();

  try {
    if (req.method === 'GET') {
      const mode = query.mode || 'live';
      const user = await getSessionUser(req);
      const isAdmin = user?.role === 'admin';

      if (mode === 'history') {
        const bay = query.bay === 'BAY_2' ? 'BAY_2' : 'BAY_1';
        const hours = Math.min(168, Math.max(1, Number(query.hours) || 24));
        const sinceIso = new Date(Date.now() - hours * 3600 * 1000).toISOString();

        const [logsRes, alertsRes] = await Promise.all([
          supabase
            .from('telemetry_logs')
            .select('id, bay_id, voltage, current_a, temperature_c, power_w, energy_wh, session_cost_inr, bay_status, throttle_level, load_decision, overload_active, soc_pct, recorded_at')
            .eq('bay_id', bay)
            .gte('recorded_at', sinceIso)
            .order('recorded_at', { ascending: false })
            .limit(60),
          supabase
            .from('hardware_alerts')
            .select('*')
            .order('created_at', { ascending: false })
            .limit(20)
        ]);

        if (logsRes.error) return sendError(res, 500, logsRes.error.message);

        return sendJson(res, 200, {
          bay,
          history: (logsRes.data || []).reverse(),
          alerts: alertsRes.data || []
        });
      }

      if (!tb.bay1Token) {
        return sendError(res, 503, 'Server ThingsBoard tokens are not configured.');
      }

      const [bay1Settled, bay2Settled] = await Promise.allSettled([
        fetchBayAttributes(tb.host, tb.bay1Token),
        tb.bay2Token ? fetchBayAttributes(tb.host, tb.bay2Token) : Promise.resolve(null)
      ]);

      if (bay1Settled.status !== 'fulfilled') {
        return sendError(res, 502, bay1Settled.reason?.message || 'Failed to fetch BAY 1 telemetry');
      }

      const bay1 = bay1Settled.value;
      const bay2Raw = bay2Settled.status === 'fulfilled' ? bay2Settled.value : null;
      const bay2HasTelemetry = Boolean(bay2Raw && (bay2Raw.rawPayload?.bayId === 'BAY 2' || bay2Raw.bayStatus));
      const bay2 = bay2HasTelemetry ? bay2Raw : null;

      await Promise.allSettled([
        recordTelemetryAndAlerts('BAY_1', bay1),
        bay2 ? recordTelemetryAndAlerts('BAY_2', bay2) : Promise.resolve()
      ]);

      return sendJson(res, 200, {
        bay1: stripInternalTelemetry(bay1, isAdmin),
        bay2: stripInternalTelemetry(bay2, isAdmin),
        bay2Connected: bay2HasTelemetry,
        serverTimestamp: new Date().toISOString()
      });
    }

    if (req.method === 'POST') {
      const rl = checkRateLimit(req, 'telemetry_post', 30, 60_000);
      if (!rl.allowed) {
        return sendJson(
          res,
          429,
          { error: `Rate limit exceeded. Retry in ${rl.retryAfterSec}s.` },
          { 'Retry-After': String(rl.retryAfterSec) }
        );
      }

      const body = await readJsonBody(req);
      const action = query.action || body.action || 'control';

      // ThingsBoard Rule Chain webhook (header-only secret)
      if (action === 'webhook') {
        const expectedSecret = (process.env.TB_WEBHOOK_SECRET || '').replace(/^\uFEFF/, '').trim();
        const providedSecret = String(req.headers['x-tb-webhook-secret'] || '').trim();
        if (
          !expectedSecret ||
          providedSecret.length !== expectedSecret.length ||
          !crypto.timingSafeEqual(Buffer.from(providedSecret), Buffer.from(expectedSecret))
        ) {
          return sendError(res, 401, 'Invalid webhook secret');
        }

        const bayId = body.bayId === 'BAY 2' || body.bay_id === 'BAY_2' ? 'BAY_2' : 'BAY_1';
        const formatted = formatTelemetryPayload(body.payload || body);
        await recordTelemetryAndAlerts(bayId, formatted, { force: true });

        return sendJson(res, 200, { ok: true, bayId, recordedAt: new Date().toISOString() });
      }

      // Physical hardware controls & alert acknowledgements require Admin role and same-origin
      if (!verifySameOrigin(req, res)) return;
      const admin = await requireAdmin(req, res);
      if (!admin) return;

      if (action === 'ack_alert') {
        const alertId = Number(body.alertId);
        if (!alertId) return sendError(res, 400, 'alertId is required');
        const { error } = await supabase
          .from('hardware_alerts')
          .update({ acknowledged: true })
          .eq('id', alertId);
        if (error) return sendError(res, 500, error.message);
        await writeActivityLog(supabase, admin, 'ALERT_ACKNOWLEDGED', `Acknowledged hardware alert #${alertId}`);
        return sendJson(res, 200, { ok: true });
      }

      if (action === 'sync_dual_bay') {
        const b1Soc = Math.min(100, Math.max(5, Number(body.bay1Soc ?? 50)));
        const b2Soc = Math.min(100, Math.max(5, Number(body.bay2Soc ?? 90)));

        const [b1Data, b2Data] = await Promise.all([
          tb.bay1Token ? fetchBayAttributes(tb.host, tb.bay1Token).catch(() => null) : null,
          tb.bay2Token ? fetchBayAttributes(tb.host, tb.bay2Token).catch(() => null) : null
        ]);

        const b1Charging = Boolean(b1Data && b1Data.bayStatus === 'CHARGING');
        const b2Charging = Boolean(b2Data && b2Data.bayStatus === 'CHARGING');

        const tasks = [];
        if (tb.bay1Token) {
          tasks.push(pushBayAttributes(tb.host, tb.bay1Token, {
            reqBay1Soc: b1Soc,
            reqBay2Soc: b2Soc,
            reqBay2PowerW: b2Charging ? (b2Data?.powerWatts ?? 0) : 0,
            reqBay2Active: b2Charging,
            reqBay2DurationMin: b2Data?.predictedDurationMin ?? 0
          }));
        }
        if (tb.bay2Token) {
          tasks.push(pushBayAttributes(tb.host, tb.bay2Token, {
            reqBay1Soc: b1Soc,
            reqBay2Soc: b2Soc,
            reqBay1PowerW: b1Charging ? (b1Data?.powerWatts ?? 0) : 0,
            reqBay1Active: b1Charging,
            reqBay1DurationMin: b1Data?.predictedDurationMin ?? 0
          }));
        }

        await Promise.all(tasks);
        await writeActivityLog(supabase, admin, 'DUAL_BAY_SYNC', `Synced Bay 1 (${b1Soc}% SoC) ↔ Bay 2 (${b2Soc}% SoC)`);
        return sendJson(res, 200, { ok: true, bay1Soc: b1Soc, bay2Soc: b2Soc });
      }

      const command = String(body.command || '').toUpperCase();
      if (!['START', 'STOP', 'EMERGENCY_CUTOFF'].includes(command)) {
        return sendError(res, 400, 'Invalid command. Use START, STOP, or EMERGENCY_CUTOFF.');
      }

      const targetBay = body.bay === 'BAY_2' ? 'BAY_2' : 'BAY_1';
      const targetToken = targetBay === 'BAY_2' ? tb.bay2Token : tb.bay1Token;
      if (!targetToken) return sendError(res, 503, `${targetBay} token not configured`);

      const attrPayload =
        command === 'START'
          ? { status: 'ONLINE', breaker: 'ON', emergencyCutoff: false }
          : command === 'STOP'
            ? { status: 'STOPPED', breaker: 'OFF', emergencyCutoff: false }
            : { status: 'TRIPPED', breaker: 'OFF', emergencyCutoff: true };

      await pushBayAttributes(tb.host, targetToken, attrPayload);
      await writeActivityLog(supabase, admin, `HARDWARE_${command}`, `Sent ${command} command to ${targetBay}`);

      if (command === 'EMERGENCY_CUTOFF') {
        await supabase.from('hardware_alerts').insert({
          bay_id: targetBay,
          severity: 'CRITICAL',
          alert_type: 'MANUAL_EMERGENCY_CUTOFF',
          message: `Administrator ${admin.name} triggered manual emergency cutoff on ${targetBay}.`,
          metric_value: 0
        });
      }

      return sendJson(res, 200, { ok: true, bay: targetBay, command });
    }

    return sendError(res, 405, 'Method not allowed');
  } catch (err) {
    return sendError(res, err.statusCode || 500, err.message || 'Telemetry API error');
  }
}
