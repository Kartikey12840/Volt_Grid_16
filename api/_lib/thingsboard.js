import { getSupabaseAdmin } from './supabase.js';

export function getThingsBoardServerConfig() {
  const clean = v => (v || '').replace(/^\uFEFF/, '').trim();
  return {
    host: clean(process.env.TB_HOST || 'https://thingsboard.cloud').replace(/\/+$/, ''),
    bay1Token: clean(process.env.TB_BAY1_TOKEN),
    bay2Token: clean(process.env.TB_BAY2_TOKEN)
  };
}

export function formatTelemetryPayload(raw = {}) {
  const findVal = (primaryKey, aliases = []) => {
    if (raw[primaryKey] !== undefined) return raw[primaryKey];
    for (const a of aliases) {
      if (raw[a] !== undefined) return raw[a];
      const match = Object.keys(raw).find(k => k.toLowerCase() === a.toLowerCase());
      if (match) return raw[match];
    }
    return undefined;
  };

  const vRaw = findVal('voltage', ['volt', 'v', 'pot_voltage', 'potentiometer']);
  const iRaw = findVal('current', ['amps', 'i', 'current_load', 'amp', 'overloadCurrentA']);
  const tRaw = findVal('temperature', ['temp', 't', 'sensor_temp', 'heat']);
  const pRaw = findVal('power', ['kw', 'power_supply', 'p', 'watt', 'maxStationLoadW']);
  const sRaw = findVal('status', ['bayStatus', 'state', 'breaker', 'relay', 'system_status']);

  const voltage = vRaw !== undefined && !isNaN(parseFloat(vRaw)) ? Math.round(parseFloat(vRaw)) : null;
  const current = iRaw !== undefined && !isNaN(parseFloat(iRaw)) ? parseFloat(parseFloat(iRaw).toFixed(1)) : null;
  const temperature = tRaw !== undefined && !isNaN(parseFloat(tRaw)) ? parseFloat(parseFloat(tRaw).toFixed(1)) : null;
  const rawPowerNum = pRaw !== undefined ? parseFloat(pRaw) : null;
  const powerWatts = rawPowerNum !== null && !isNaN(rawPowerNum) ? Math.round(rawPowerNum) : null;
  let power = powerWatts;
  if (power !== null && power > 500) {
    power = parseFloat((power / 1000).toFixed(2));
  }

  let status = 'ONLINE';
  if (sRaw !== undefined) {
    const str = String(sRaw).toUpperCase();
    if (str.includes('STOP') || str === '0' || str === 'FALSE' || str === 'OFF') {
      status = 'STOPPED';
    } else if (str.includes('TRIP') || str.includes('WARN') || str.includes('EMERGENCY') || str.includes('DEFER')) {
      status = 'TRIPPED';
    }
  } else if (temperature !== null && temperature >= 60) {
    status = 'TRIPPED';
  }

  return {
    voltage,
    current,
    temperature,
    power,
    powerWatts,
    bayStatus: raw.bayStatus || (sRaw ? String(sRaw).toUpperCase() : null),
    throttleLevel: raw.throttleLevel !== undefined ? Number(raw.throttleLevel) : null,
    loadDecision: raw.loadDecision || null,
    overloadActive: raw.overloadActive !== undefined ? Boolean(raw.overloadActive) : false,
    energyWh: raw.energyWh !== undefined ? parseFloat(Number(raw.energyWh).toFixed(2)) : null,
    sessionCostINR: raw.sessionCostINR !== undefined ? parseFloat(Number(raw.sessionCostINR).toFixed(2)) : null,
    tariffRateINR: raw.tariffRateINR !== undefined ? Number(raw.tariffRateINR) : null,
    bay1SocPct: raw.bay1SocPct !== undefined ? Number(raw.bay1SocPct) : null,
    bay1Active: raw.bay1Active !== undefined ? Boolean(raw.bay1Active) : false,
    bay1PowerW: raw.bay1PowerW !== undefined ? Number(raw.bay1PowerW) : 0,
    bay1ThrottleLevel: raw.bay1ThrottleLevel !== undefined ? Number(raw.bay1ThrottleLevel) : null,
    bay1Decision: raw.bay1Decision || null,
    bay2Active: raw.bay2Active !== undefined ? Boolean(raw.bay2Active) : false,
    bay2SocPct: raw.bay2SocPct !== undefined ? Number(raw.bay2SocPct) : null,
    bay2PowerW: raw.bay2PowerW !== undefined ? Number(raw.bay2PowerW) : 0,
    bay2ThrottleLevel: raw.bay2ThrottleLevel !== undefined ? Number(raw.bay2ThrottleLevel) : null,
    bay2Decision: raw.bay2Decision || null,
    stationPowerW: raw.stationPowerW !== undefined ? Number(raw.stationPowerW) : null,
    stationPriorityReason: raw.stationPriorityReason || null,
    predictedArrivalProb: raw.predictedArrivalProb !== undefined ? Number(raw.predictedArrivalProb) : null,
    predictedDurationMin: raw.predictedDurationMin !== undefined ? Number(raw.predictedDurationMin) : null,
    status,
    rawKeysReceived: Object.keys(raw),
    rawPayload: raw,
    timestamp: new Date().toLocaleTimeString()
  };
}

export async function fetchBayAttributes(host, token) {
  if (!token) throw new Error('ThingsBoard device token is not configured on server');
  const res = await fetch(`${host}/api/v1/${token}/attributes`, {
    headers: { Accept: 'application/json' }
  });
  if (!res.ok) {
    throw new Error(`ThingsBoard HTTP ${res.status} (${res.statusText})`);
  }
  const rawData = await res.json();
  const flat = {
    ...(rawData?.client || {}),
    ...(rawData?.shared || {}),
    ...(typeof rawData === 'object' && !rawData.client && !rawData.shared ? rawData : {})
  };
  return formatTelemetryPayload(flat);
}

export async function pushBayAttributes(host, token, payload) {
  if (!token) throw new Error('ThingsBoard device token is not configured on server');
  const res = await fetch(`${host}/api/v1/${token}/attributes`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  });
  if (!res.ok) {
    throw new Error(`ThingsBoard HTTP ${res.status} (${res.statusText})`);
  }
  return true;
}

/**
 * Persists a telemetry reading (throttled to avoid spamming DB during 1s UI polling unless force=true)
 * and inserts threshold hardware_alerts if temperature/overload trips occur.
 */
export async function recordTelemetryAndAlerts(bayId, formatted, { force = false } = {}) {
  if (!formatted) return;
  const supabase = getSupabaseAdmin();

  if (!force) {
    const { data: latest } = await supabase
      .from('telemetry_logs')
      .select('recorded_at')
      .eq('bay_id', bayId)
      .order('recorded_at', { ascending: false })
      .limit(1)
      .maybeSingle();

    if (latest?.recorded_at) {
      const ageMs = Date.now() - new Date(latest.recorded_at).getTime();
      if (ageMs < 10000) return; // Keep at most 1 snapshot every 10s per bay from pollers
    }
  }

  const socPct = bayId === 'BAY_1' ? formatted.bay1SocPct : formatted.bay2SocPct;

  await supabase.from('telemetry_logs').insert({
    bay_id: bayId,
    voltage: formatted.voltage,
    current_a: formatted.current,
    temperature_c: formatted.temperature,
    power_w: formatted.powerWatts,
    energy_wh: formatted.energyWh,
    session_cost_inr: formatted.sessionCostINR,
    tariff_rate_inr: formatted.tariffRateINR,
    bay_status: formatted.bayStatus || formatted.status,
    throttle_level: formatted.throttleLevel,
    load_decision: formatted.loadDecision,
    overload_active: Boolean(formatted.overloadActive),
    soc_pct: socPct,
    raw_payload: formatted.rawPayload
  });

  // Evaluate alert thresholds (dedup within 60 seconds per alert_type + bay)
  const alertsToCreate = [];
  if (formatted.temperature !== null && formatted.temperature >= 60) {
    alertsToCreate.push({
      bay_id: bayId,
      severity: 'CRITICAL',
      alert_type: 'EMERGENCY_CUTOFF_60C',
      message: `${bayId} triggered 60°C emergency thermal cutoff (${formatted.temperature}°C).`,
      metric_value: formatted.temperature
    });
  } else if (formatted.temperature !== null && formatted.temperature >= 48) {
    alertsToCreate.push({
      bay_id: bayId,
      severity: 'WARNING',
      alert_type: 'TEMP_WARNING_48C',
      message: `${bayId} exceeded 48°C thermal warning threshold (${formatted.temperature}°C).`,
      metric_value: formatted.temperature
    });
  }

  if (formatted.overloadActive || (formatted.stationPowerW && formatted.stationPowerW > 3000)) {
    alertsToCreate.push({
      bay_id: bayId,
      severity: 'CRITICAL',
      alert_type: 'OVERLOAD_3000W',
      message: `${bayId} reported station load cap breach (${formatted.stationPowerW || formatted.powerWatts || 0}W > 3000W).`,
      metric_value: formatted.stationPowerW || formatted.powerWatts || 0
    });
  }

  for (const alert of alertsToCreate) {
    const cutoffIso = new Date(Date.now() - 60000).toISOString();
    const { data: recent } = await supabase
      .from('hardware_alerts')
      .select('id')
      .eq('bay_id', bayId)
      .eq('alert_type', alert.alert_type)
      .gte('created_at', cutoffIso)
      .limit(1);

    if (!recent || recent.length === 0) {
      await supabase.from('hardware_alerts').insert(alert);
    }
  }
}
