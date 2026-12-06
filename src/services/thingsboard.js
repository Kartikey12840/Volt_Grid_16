/**
 * ThingsBoard IoT Telemetry Service
 * Routes hardware polling & control securely through the backend (/api/telemetry)
 * so ESP32 device tokens are never exposed in the browser bundle.
 */
import { apiFetch } from './apiClient.js';

export const DEFAULT_TB_CONFIG = {
  enabled: true,
  useServerBackend: true,
  host: 'https://thingsboard.cloud',
  connectionType: 'server', // 'server' | 'token' | 'deviceId' | 'dashboard'
  token: '', // Optional manual override only
  bay2Token: '', // Optional manual override only
  deviceId: '',
  dashboardUrl: '',
  keys: {
    voltage: 'voltage',
    current: 'current',
    temperature: 'temperature',
    power: 'power',
    status: 'status'
  },
  pollIntervalMs: 1500
};

export function getThingsBoardConfig() {
  if (typeof localStorage === 'undefined') return { ...DEFAULT_TB_CONFIG };
  try {
    const saved = localStorage.getItem('thingsboard_hw_config');
    if (saved) {
      const parsed = JSON.parse(saved);
      return {
        ...DEFAULT_TB_CONFIG,
        ...parsed,
        pollIntervalMs: Math.max(1000, Math.min(parsed.pollIntervalMs || 1500, 5000))
      };
    }
  } catch (e) {
    console.warn('Could not read ThingsBoard config from localStorage:', e);
  }
  return { ...DEFAULT_TB_CONFIG };
}

export function saveThingsBoardConfig(config) {
  try {
    localStorage.setItem('thingsboard_hw_config', JSON.stringify(config));
  } catch (e) {
    console.error('Could not save ThingsBoard config to localStorage:', e);
  }
}

function cleanHostUrl(host) {
  if (!host) return 'https://thingsboard.cloud';
  let cleaned = host.trim().replace(/\/+$/, '');
  if (!/^https?:\/\//i.test(cleaned)) {
    cleaned = 'https://' + cleaned;
  }
  return cleaned;
}

/**
 * Fetches live Bay 1 & Bay 2 telemetry from the secure backend API (/api/telemetry?mode=live),
 * or falls back to custom manual host/token if the user explicitly configured custom override credentials.
 */
export async function fetchLiveTelemetryBundle(config) {
  const hasCustomOverride =
    config &&
    config.useServerBackend === false &&
    (config.token?.trim() || config.deviceId?.trim());

  if (!hasCustomOverride) {
    return await apiFetch('/api/telemetry?mode=live');
  }

  const bay1 = await fetchThingsBoardTelemetry(config);
  return { bay1, bay2: null, bay2Connected: false, serverTimestamp: new Date().toISOString() };
}

export async function fetchThingsBoardTelemetry(config) {
  if (!config || config.useServerBackend !== false || (!config.token?.trim() && !config.deviceId?.trim())) {
    const bundle = await apiFetch('/api/telemetry?mode=live');
    return bundle.bay1;
  }

  const host = cleanHostUrl(config.host || 'https://thingsboard.cloud');

  if (config.connectionType === 'deviceId' && config.deviceId?.trim()) {
    const queriedKeys = [
      config.keys?.voltage || 'voltage',
      config.keys?.current || 'current',
      config.keys?.temperature || 'temperature',
      config.keys?.power || 'power',
      config.keys?.status || 'status'
    ];
    const keysParam = encodeURIComponent(queriedKeys.join(','));
    const headers = { Accept: 'application/json' };
    if (config.token) headers['X-Authorization'] = `Bearer ${config.token.trim()}`;

    const res = await fetch(`${host}/api/plugins/telemetry/DEVICE/${config.deviceId.trim()}/values/timeseries?keys=${keysParam}`, { headers });
    if (!res.ok) throw new Error(`ThingsBoard HTTP ${res.status}`);
    const rawData = await res.json();
    const flat = {};
    Object.keys(rawData || {}).forEach(k => {
      flat[k] = Array.isArray(rawData[k]) && rawData[k].length > 0 ? rawData[k][0].value : rawData[k];
    });
    return formatTelemetryData(flat, config.keys || DEFAULT_TB_CONFIG.keys);
  }

  const res = await fetch(`${host}/api/v1/${config.token.trim()}/attributes`, {
    headers: { Accept: 'application/json' }
  });
  if (!res.ok) throw new Error(`ThingsBoard HTTP ${res.status}`);
  const rawData = await res.json();
  const flat = {
    ...(rawData?.client || {}),
    ...(rawData?.shared || {}),
    ...(typeof rawData === 'object' && !rawData.client && !rawData.shared ? rawData : {})
  };
  return formatTelemetryData(flat, config.keys || DEFAULT_TB_CONFIG.keys);
}

export async function pushThingsBoardAttributes(config, payload) {
  if (payload && ('reqBay1Soc' in payload || 'reqBay2Soc' in payload)) {
    return await apiFetch('/api/telemetry?action=sync_dual_bay', {
      method: 'POST',
      body: JSON.stringify({
        action: 'sync_dual_bay',
        bay1Soc: payload.reqBay1Soc ?? 50,
        bay2Soc: payload.reqBay2Soc ?? 90
      })
    });
  }

  let command = 'START';
  if (payload?.emergencyCutoff || payload?.status === 'TRIPPED') {
    command = 'EMERGENCY_CUTOFF';
  } else if (payload?.status === 'STOPPED' || payload?.breaker === 'OFF') {
    command = 'STOP';
  }

  return await apiFetch('/api/telemetry?action=control', {
    method: 'POST',
    body: JSON.stringify({ action: 'control', command, bay: 'BAY_1' })
  });
}

export async function sendHardwareControl(command, bay = 'BAY_1') {
  return await apiFetch('/api/telemetry?action=control', {
    method: 'POST',
    body: JSON.stringify({ action: 'control', command, bay })
  });
}

export async function syncDualBayBackend(bay1Soc, bay2Soc) {
  return await apiFetch('/api/telemetry?action=sync_dual_bay', {
    method: 'POST',
    body: JSON.stringify({ action: 'sync_dual_bay', bay1Soc, bay2Soc })
  });
}

export async function fetchTelemetryHistory(bay = 'BAY_1', hours = 24) {
  return await apiFetch(`/api/telemetry?mode=history&bay=${encodeURIComponent(bay)}&hours=${hours}`);
}

export async function acknowledgeAlert(alertId) {
  return await apiFetch('/api/telemetry?action=ack_alert', {
    method: 'POST',
    body: JSON.stringify({ action: 'ack_alert', alertId })
  });
}

export async function testThingsBoardConnection(config) {
  try {
    const data = await fetchThingsBoardTelemetry(config);
    return {
      success: true,
      message: 'Successfully connected to ThingsBoard via secure backend! Live telemetry received.',
      sampleData: data
    };
  } catch (err) {
    return {
      success: false,
      message: err.message || 'Failed to reach ThingsBoard server.',
      error: err
    };
  }
}

function formatTelemetryData(raw, keysMap = {}) {
  const kVoltage = keysMap.voltage || 'voltage';
  const kCurrent = keysMap.current || 'current';
  const kTemp = keysMap.temperature || 'temperature';
  const kPower = keysMap.power || 'power';
  const kStatus = keysMap.status || 'status';

  const findVal = (primaryKey, aliases = []) => {
    if (raw[primaryKey] !== undefined) return raw[primaryKey];
    for (const a of aliases) {
      if (raw[a] !== undefined) return raw[a];
      const match = Object.keys(raw).find(k => k.toLowerCase() === a.toLowerCase());
      if (match) return raw[match];
    }
    return undefined;
  };

  const vRaw = findVal(kVoltage, ['voltage', 'volt', 'v', 'pot_voltage', 'potentiometer']);
  const iRaw = findVal(kCurrent, ['current', 'amps', 'i', 'current_load', 'amp', 'overloadCurrentA']);
  const tRaw = findVal(kTemp, ['temperature', 'temp', 't', 'sensor_temp', 'heat']);
  const pRaw = findVal(kPower, ['power', 'kw', 'power_supply', 'p', 'watt', 'maxStationLoadW']);
  const sRaw = findVal(kStatus, ['status', 'bayStatus', 'state', 'breaker', 'relay', 'system_status']);

  const voltage = vRaw !== undefined ? Math.round(parseFloat(vRaw)) : null;
  const current = iRaw !== undefined ? parseFloat(parseFloat(iRaw).toFixed(1)) : null;
  const temperature = tRaw !== undefined ? parseFloat(parseFloat(tRaw).toFixed(1)) : null;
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

export function generateMockHardwarePacket(prev = { voltage: 415, temperature: 32.5, power: 180 }) {
  const vJitter = (Math.random() - 0.5) * 3;
  const voltage = Math.min(460, Math.max(380, Math.round((prev.voltage || 415) + vJitter)));
  const tJitter = (Math.random() - 0.48) * 0.4;
  const temperature = parseFloat(Math.min(55, Math.max(28, (prev.temperature || 32.5) + tJitter)).toFixed(1));
  const power = prev.power || 180;
  const current = Math.round((power * 1000) / voltage);

  return {
    voltage,
    current,
    temperature,
    power,
    status: temperature >= 60 ? 'TRIPPED' : 'ONLINE',
    rawKeysReceived: ['voltage', 'current', 'temperature', 'power', 'status'],
    rawPayload: { voltage, current, temperature, power, status: 'ONLINE', simulated: true },
    timestamp: new Date().toLocaleTimeString()
  };
}
