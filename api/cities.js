import { getSupabaseAdmin } from './_lib/supabase.js';
import { requireAdmin, writeActivityLog } from './_lib/auth.js';
import { sendJson, sendError, readJsonBody, getQuery, verifySameOrigin } from './_lib/http.js';

function formatStation(row) {
  return {
    id: row.id,
    name: row.name,
    lat: row.lat,
    lng: row.lng,
    charger_type: row.charger_type,
    power_kw: row.power_kw,
    ports: row.ports,
    status: row.status,
    operator: row.operator,
    address: row.address,
    city: row.city_id,
    demand_score: row.demand_score,
    coverage_gap_score: row.coverage_gap_score,
    accessibility_score: row.accessibility_score,
    grid_fit_score: row.grid_fit_score,
    utilization_score: row.utilization_score,
    estimated_coverage_lift: row.estimated_coverage_lift !== null ? Number(row.estimated_coverage_lift) : null,
    estimated_utilization: row.estimated_utilization !== null ? Number(row.estimated_utilization) : null,
    suggested_config: row.suggested_config,
    reasons: row.reasons || [],
    nearby_amenities: row.nearby_amenities || [],
    priority: row.priority,
    source: row.source,
    composite_score: row.metadata?.composite_score,
    rank: row.metadata?.rank,
    is_modeled: row.metadata?.is_modeled
  };
}

export default async function handler(req, res) {
  if (!verifySameOrigin(req, res)) return;
  const supabase = getSupabaseAdmin();
  const query = getQuery(req);

  try {
    if (req.method === 'GET') {
      const cityId = query.id;

      if (!cityId) {
        const { data: cities, error } = await supabase
          .from('cities')
          .select('*')
          .order('id');
        if (error) return sendError(res, 500, error.message);
        return sendJson(res, 200, { cities: cities || [] });
      }

      const [cityRes, stationsRes, zonesRes] = await Promise.all([
        supabase.from('cities').select('*').eq('id', cityId).maybeSingle(),
        supabase.from('stations').select('*').eq('city_id', cityId).order('id'),
        supabase.from('demand_zones').select('*').eq('city_id', cityId).order('id')
      ]);

      if (cityRes.error || !cityRes.data) {
        return sendError(res, 404, `City '${cityId}' not found`);
      }

      const c = cityRes.data;
      const allStations = stationsRes.data || [];
      const existingStations = allStations.filter(s => s.kind === 'existing').map(formatStation);
      const candidateSites = allStations.filter(s => s.kind === 'candidate').map(formatStation);

      return sendJson(res, 200, {
        city: {
          id: c.id,
          name: c.name,
          state: c.state,
          tagline: c.tagline,
          center: [c.center_lat, c.center_lng],
          zoom: c.zoom,
          bounds: c.bounds,
          baselineCoverage: Number(c.baseline_coverage),
          baselineDemandServed: Number(c.baseline_demand_served),
          baselineAvgUtilization: Number(c.baseline_avg_utilization),
          totalFleetEst: c.total_fleet_est,
          existingStationsCount: existingStations.length,
          existingStations,
          candidateSites,
          demandZones: zonesRes.data || []
        }
      });
    }

    if (req.method === 'POST') {
      const admin = await requireAdmin(req, res);
      if (!admin) return;

      const body = await readJsonBody(req);
      const action = query.action || body.action || 'upsert_station';

      if (action === 'sync-ocm') {
        const cityId = body.cityId || 'bengaluru';
        const { data: city } = await supabase.from('cities').select('*').eq('id', cityId).maybeSingle();
        if (!city) return sendError(res, 404, 'City not found');

        const apiKey = process.env.OPEN_CHARGE_MAP_API_KEY || '';
        const ocmUrl = new URL('https://api.openchargemap.io/v3/poi/');
        ocmUrl.searchParams.set('output', 'json');
        ocmUrl.searchParams.set('latitude', String(city.center_lat));
        ocmUrl.searchParams.set('longitude', String(city.center_lng));
        ocmUrl.searchParams.set('distance', '18');
        ocmUrl.searchParams.set('distanceunit', 'KM');
        ocmUrl.searchParams.set('maxresults', '12');
        ocmUrl.searchParams.set('compact', 'true');
        ocmUrl.searchParams.set('verbose', 'false');
        if (apiKey) ocmUrl.searchParams.set('key', apiKey);

        const ocmRes = await fetch(ocmUrl.toString(), {
          headers: { 'User-Agent': 'VoltGrid-AI/1.0' }
        });

        if (!ocmRes.ok) {
          return sendError(res, 502, `Open Charge Map returned HTTP ${ocmRes.status}`);
        }

        const pois = await ocmRes.json();
        const rows = (Array.isArray(pois) ? pois : [])
          .filter(p => p?.AddressInfo?.Latitude && p?.AddressInfo?.Longitude)
          .map(p => {
            const conns = p.Connections || [];
            const maxKw = Math.max(22, ...conns.map(cn => Number(cn.PowerKW) || 0));
            return {
              id: `ocm-${cityId}-${p.ID}`,
              city_id: cityId,
              kind: 'existing',
              name: p.AddressInfo.Title || `OCM Charger #${p.ID}`,
              lat: p.AddressInfo.Latitude,
              lng: p.AddressInfo.Longitude,
              charger_type: maxKw >= 50 ? `DC Fast (${maxKw}kW)` : `AC / Fast (${maxKw}kW)`,
              power_kw: Math.round(maxKw),
              ports: Math.max(1, conns.reduce((acc, cn) => acc + (cn.Quantity || 1), 0)),
              status: p.StatusType?.IsOperational === false ? 'Maintenance' : 'Operational',
              operator: p.OperatorInfo?.Title || 'Public Network (OCM)',
              address: [p.AddressInfo.AddressLine1, p.AddressInfo.Town].filter(Boolean).join(', ') || city.name,
              source: 'openchargemap',
              reasons: [],
              nearby_amenities: [],
              priority: null,
              metadata: { ocm_id: p.ID }
            };
          });

        if (rows.length > 0) {
          const { error: upErr } = await supabase.from('stations').upsert(rows);
          if (upErr) return sendError(res, 500, upErr.message);
          await writeActivityLog(supabase, admin, 'OCM_SYNC', `Synced ${rows.length} live chargers for ${city.name}`);
        }

        return sendJson(res, 200, { synced: rows.length, cityId });
      }

      // Add or update custom station
      const cityId = String(body.cityId || '').trim().slice(0, 40);
      const name = String(body.name || '').trim().slice(0, 120);
      const lat = Number(body.lat);
      const lng = Number(body.lng);
      const power_kw = Math.min(1000, Math.max(3, Number(body.power_kw) || 60));
      const ports = Math.min(50, Math.max(1, Math.round(Number(body.ports) || 4)));
      const operator = String(body.operator || 'VoltGrid Partner').trim().slice(0, 80);
      const address = String(body.address || '').trim().slice(0, 180);

      if (!cityId || !name || !Number.isFinite(lat) || !Number.isFinite(lng) || lat < -90 || lat > 90 || lng < -180 || lng > 180) {
        return sendError(res, 400, 'Valid cityId, name, lat (-90..90), and lng (-180..180) are required.');
      }

      const id = String(body.id || `${cityId}-custom-${Date.now()}`).replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 80);
      const { data: saved, error } = await supabase
        .from('stations')
        .upsert({
          id,
          city_id: cityId,
          kind: body.kind === 'candidate' ? 'candidate' : 'existing',
          name,
          lat,
          lng,
          charger_type: body.charger_type || `DC Fast (${power_kw}kW)`,
          power_kw,
          ports,
          status: body.status || 'Operational',
          operator,
          address: address || cityId,
          source: 'admin',
          reasons: body.reasons || [],
          nearby_amenities: body.nearby_amenities || [],
          priority: body.priority || null,
          metadata: body.metadata || {}
        })
        .select('*')
        .single();

      if (error) return sendError(res, 500, error.message);
      await writeActivityLog(supabase, admin, 'STATION_UPSERT', `Added/updated station ${name} in ${cityId}`);
      return sendJson(res, 201, { station: formatStation(saved) });
    }

    return sendError(res, 405, 'Method not allowed');
  } catch (err) {
    return sendError(res, 500, err.message || 'Cities API failed');
  }
}
