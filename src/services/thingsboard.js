/**
 * ThingsBoard IoT Telemetry Service
 * Connects to ThingsBoard Cloud (https://thingsboard.cloud) or a local ThingsBoard instance
 * to stream real-time hardware telemetry (potentiometer voltage, current sensor, temperature, cutoff relay).
 */

export const DEFAULT_TB_CONFIG = {
  enabled: true,
  host: 'https://thingsboard.cloud',
  connectionType: 'token', // 'token' | 'deviceId' | 'dashboard'
  token: 'FyGsRJonylOniqGvDEDT', // BAY 1 (Physical Breadboard ESP32) Access Token
  bay2Token: 'dTzahdGn2KjpGFQCoER2', // BAY 2 (VS Code Wokwi ESP32) Access Token
  deviceId: '', // ThingsBoard Device UUID (e.g. 78a9c2b0-...)
  dashboardUrl: '', // Optional ThingsBoard Public Dashboard URL for iframe embed
  keys: {
    voltage: 'voltage',
    current: 'current',
    temperature: 'temperature',
    power: 'power',
    status: 'status'
  },
  pollIntervalMs: 1000
};

export function getThingsBoardConfig() {
  try {
    const saved = localStorage.getItem('thingsboard_hw_config');
    if (saved) {
      const parsed = JSON.parse(saved);
      return {
        ...DEFAULT_TB_CONFIG,
        ...parsed,
        pollIntervalMs: Math.min(parsed.pollIntervalMs || 1000, 1000)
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

/**
 * Normalizes host URL and removes trailing slashes
 */
function cleanHostUrl(host) {
  if (!host) return 'https://thingsboard.cloud';
  let cleaned = host.trim().replace(/\/+$/, '');
  if (!/^https?:\/\//i.test(cleaned)) {
    cleaned = 'https://' + cleaned;
  }
  return cleaned;
}

/**
 * Fetches JSON from ThingsBoard, preferring /tb-proxy on thingsboard.cloud in browser
 * environments to avoid unnecessary CORS preflight failures, with direct fallback.
 */
async function fetchThingsBoardJson(apiPath, host, headers = { 'Accept': 'application/json' }) {
  const canUseProxy = host.includes('thingsboard.cloud') && typeof window !== 'undefined';
  const urls = canUseProxy
    ? [`/tb-proxy${apiPath}`, `${host}${apiPath}`]
    : [`${host}${apiPath}`];

  let lastError = null;
  for (const url of urls) {
    try {
      const res = await fetch(url, { headers });
      if (res.ok) {
        return await res.json();
      }
      lastError = new Error(`ThingsBoard API returned HTTP ${res.status} (${res.statusText})`);
    } catch (err) {
      lastError = err;
    }
  }
  throw lastError || new Error('Failed to fetch from ThingsBoard');
}

/**
 * Pushes desired multi-bay configuration / live peer power & SoC overrides to ThingsBoard client attributes
 * so the physical ESP32 BAY 1 node or Wokwi BAY 2 node picks them up cleanly on its MQTT sync cycle.
 */
export async function pushThingsBoardAttributes(config, payload, overrideToken = null) {
  const token = (overrideToken || config?.token || '').trim();
  if (!token) {
    throw new Error('Device Access Token required to control ESP32');
  }
  const host = cleanHostUrl(config?.host || 'https://thingsboard.cloud');
  const apiPath = `/api/v1/${token}/attributes`;
  const canUseProxy = host.includes('thingsboard.cloud') && typeof window !== 'undefined';
  const urls = canUseProxy ? [`/tb-proxy${apiPath}`, `${host}${apiPath}`] : [`${host}${apiPath}`];

  let lastError = null;
  for (const url of urls) {
    try {
      const res = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      if (res.ok) return true;
      lastError = new Error(`ThingsBoard HTTP ${res.status}`);
    } catch (err) {
      lastError = err;
    }
  }
  throw lastError || new Error('Failed to push attributes to ThingsBoard');
}

/**
 * Fetches latest telemetry from ThingsBoard
 */
export async function fetchThingsBoardTelemetry(config) {
  if (!config) throw new Error('No configuration provided');
  const host = cleanHostUrl(config.host || 'https://thingsboard.cloud');

  // Build key list to query
  const queriedKeys = [
    config.keys?.voltage || 'voltage',
    config.keys?.current || 'current',
    config.keys?.temperature || 'temperature',
    config.keys?.power || 'power',
    config.keys?.status || 'status'
  ];

  // Method 1: Device Access Token (Direct ThingsBoard Device API)
  if (config.connectionType === 'token' || (config.token && !config.deviceId)) {
    if (!config.token) {
      throw new Error('Device Access Token is empty');
    }

    const rawData = await fetchThingsBoardJson(
      `/api/v1/${config.token.trim()}/attributes`,
      host
    );

    const flat = {
      ...(rawData?.client || {}),
      ...(rawData?.shared || {}),
      ...(typeof rawData === 'object' && !rawData.client && !rawData.shared ? rawData : {})
    };

    return formatTelemetryData(flat, config.keys || DEFAULT_TB_CONFIG.keys);
  }

  // Method 2: Device ID via ThingsBoard REST API
  if (config.connectionType === 'deviceId' || config.deviceId) {
    if (!config.deviceId) {
      throw new Error('Device UUID is empty');
    }

    const keysParam = encodeURIComponent(queriedKeys.join(','));
    const headers = { 'Accept': 'application/json' };
    if (config.token) {
      headers['X-Authorization'] = `Bearer ${config.token.trim()}`;
    }

    const rawData = await fetchThingsBoardJson(
      `/api/plugins/telemetry/DEVICE/${config.deviceId.trim()}/values/timeseries?keys=${keysParam}`,
      host,
      headers
    );

    // Format is { key: [{ ts: 12345, value: "32.4" }] }
    const flat = {};
    Object.keys(rawData || {}).forEach(k => {
      if (Array.isArray(rawData[k]) && rawData[k].length > 0) {
        flat[k] = rawData[k][0].value;
      } else {
        flat[k] = rawData[k];
      }
    });

    return formatTelemetryData(flat, config.keys || DEFAULT_TB_CONFIG.keys);
  }

  throw new Error('Please configure a Device Access Token or Device ID');
}

/**
 * Diagnostic test to verify ThingsBoard host & credentials
 */
export async function testThingsBoardConnection(config) {
  try {
    const data = await fetchThingsBoardTelemetry(config);
    return {
      success: true,
      message: 'Successfully connected to ThingsBoard! Live telemetry received.',
      sampleData: data
    };
  } catch (err) {
    return {
      success: false,
      message: err.message || 'Failed to reach ThingsBoard server. Check host URL, device token, and internet connection.',
      error: err
    };
  }
}

/**
 * Formats raw ThingsBoard payload into typed telemetry
 */
function formatTelemetryData(raw, keysMap) {
  const kVoltage = keysMap.voltage || 'voltage';
  const kCurrent = keysMap.current || 'current';
  const kTemp = keysMap.temperature || 'temperature';
  const kPower = keysMap.power || 'power';
  const kStatus = keysMap.status || 'status';

  // Flexible match helper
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
    // Keep high-level station kW gauge scaled when telemetry reports Watts (e.g. 3000W -> 3 kW)
    power = parseFloat((power / 1000).toFixed(2));
  }

  let status = 'ONLINE';
  if (sRaw !== undefined) {
    const str = String(sRaw).toUpperCase();
    if (str.includes('STOP') || str === '0' || str === 'FALSE' || str === 'OFF') {
      status = 'STOPPED';
    } else if (str.includes('TRIP') || str.includes('WARN') || str.includes('EMERGENCY') || str.includes('DEFER')) {
      status = 'TRIPPED';
    } else {
      status = 'ONLINE';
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

/**
 * Generates simulated fluctuating hardware readings for demo/testing mode
 */
export function generateMockHardwarePacket(prev = { voltage: 415, temperature: 32.5, power: 180 }) {
  // Potentiometer small jitter +/- 2V
  const vJitter = (Math.random() - 0.5) * 3;
  const voltage = Math.min(460, Math.max(380, Math.round((prev.voltage || 415) + vJitter)));

  // Temperature slight thermal drift
  const tJitter = (Math.random() - 0.48) * 0.4;
  const temperature = parseFloat(Math.min(55, Math.max(28, (prev.temperature || 32.5) + tJitter)).toFixed(1));

  // Current calculated based on 180kW nominal load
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
