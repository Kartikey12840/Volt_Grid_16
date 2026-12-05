import { getSupabaseAdmin } from './_lib/supabase.js';
import { getSessionUser, requireAuth, writeActivityLog } from './_lib/auth.js';
import { checkRateLimit } from './_lib/rateLimit.js';
import { sendJson, sendError, readJsonBody, getQuery, verifySameOrigin, isValidUuid } from './_lib/http.js';

function mapScenario(row, currentUser = null) {
  const isOwnerOrAdmin = currentUser && (currentUser.id === row.user_id || currentUser.role === 'admin');
  return {
    id: row.id,
    ...(isOwnerOrAdmin ? { userId: row.user_id } : {}),
    userName: row.user_name,
    name: row.name,
    cityId: row.city_id,
    cityName: row.city_name,
    objective: row.objective_id,
    objectiveName: row.objective_name,
    stationCount: row.station_count,
    coverageLift: Number(row.coverage_lift),
    projectedCoverage: Number(row.projected_coverage),
    stationsList: row.stations_list || [],
    selectedCandidates: row.selected_candidates || [],
    metrics: row.metrics || {},
    isPublic: row.is_public,
    createdAt: row.created_at ? row.created_at.slice(0, 10) : ''
  };
}

export default async function handler(req, res) {
  if (!verifySameOrigin(req, res)) return;
  const supabase = getSupabaseAdmin();
  const query = getQuery(req);
  const user = await getSessionUser(req);

  try {
    if (req.method === 'GET') {
      if (query.id) {
        if (!isValidUuid(query.id)) {
          return sendError(res, 400, 'Invalid scenario id format');
        }
        const { data: row, error } = await supabase
          .from('scenarios')
          .select('*')
          .eq('id', query.id)
          .maybeSingle();

        if (error || !row) return sendError(res, 404, 'Scenario not found');
        if (!row.is_public && (!user || (user.id !== row.user_id && user.role !== 'admin'))) {
          return sendError(res, 403, 'Private scenario requires owner access');
        }
        return sendJson(res, 200, { scenario: mapScenario(row, user) });
      }

      let dbQuery = supabase
        .from('scenarios')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(50);

      if (!user) {
        dbQuery = dbQuery.eq('is_public', true);
      } else if (user.role !== 'admin') {
        dbQuery = dbQuery.or(`is_public.eq.true,user_id.eq.${user.id}`);
      }

      const { data: rows, error } = await dbQuery;
      if (error) return sendError(res, 500, error.message);

      return sendJson(res, 200, { scenarios: (rows || []).map(r => mapScenario(r, user)) });
    }

    if (req.method === 'POST') {
      const rl = checkRateLimit(req, 'scenarios_post', 20, 60_000);
      if (!rl.allowed) {
        return sendJson(res, 429, { error: 'Too many requests.' }, { 'Retry-After': String(rl.retryAfterSec) });
      }

      const authed = await requireAuth(req, res);
      if (!authed) return;

      const body = await readJsonBody(req);
      const name = String(body.name || '').trim().slice(0, 120);
      const cityId = String(body.cityId || '').trim().slice(0, 40);
      if (!name || !cityId) {
        return sendError(res, 400, 'Scenario name and cityId are required.');
      }

      const stationsList = Array.isArray(body.stationsList)
        ? body.stationsList.slice(0, 12).map(s => String(s).slice(0, 120))
        : [];
      const selectedCandidates = Array.isArray(body.selectedCandidates)
        ? body.selectedCandidates.slice(0, 12)
        : [];

      const payload = {
        user_id: authed.id,
        user_name: authed.name,
        name,
        city_id: cityId,
        city_name: String(body.cityName || cityId).slice(0, 80),
        objective_id: String(body.objective || 'max_coverage').slice(0, 40),
        objective_name: String(body.objectiveName || 'Maximum Coverage').slice(0, 80),
        station_count: Math.min(12, Math.max(1, Number(body.stationCount) || 3)),
        coverage_lift: Number(body.coverageLift) || 0,
        projected_coverage: Number(body.projectedCoverage) || 0,
        stations_list: stationsList,
        selected_candidates: selectedCandidates,
        metrics: body.metrics && typeof body.metrics === 'object' ? body.metrics : {},
        is_public: body.isPublic !== false
      };

      const { data: created, error } = await supabase
        .from('scenarios')
        .insert(payload)
        .select('*')
        .single();

      if (error) return sendError(res, 500, error.message);

      await supabase
        .from('profiles')
        .update({ scenarios_count: (authed.scenarios_count || 0) + 1 })
        .eq('id', authed.id);

      await writeActivityLog(supabase, authed, 'SCENARIO_SAVED', `Saved scenario "${name}" for ${payload.city_name}`);
      return sendJson(res, 201, { scenario: mapScenario(created, authed) });
    }

    if (req.method === 'DELETE') {
      const authed = await requireAuth(req, res);
      if (!authed) return;

      const id = query.id || (await readJsonBody(req)).id;
      if (!isValidUuid(id)) return sendError(res, 400, 'Valid scenario UUID id is required.');

      const { data: existing } = await supabase
        .from('scenarios')
        .select('id, user_id, name')
        .eq('id', id)
        .maybeSingle();

      if (!existing) return sendError(res, 404, 'Scenario not found.');
      if (existing.user_id !== authed.id && authed.role !== 'admin') {
        return sendError(res, 403, 'You can only delete your own scenarios.');
      }

      const { error } = await supabase.from('scenarios').delete().eq('id', id);
      if (error) return sendError(res, 500, error.message);

      await writeActivityLog(supabase, authed, 'SCENARIO_DELETED', `Deleted scenario "${existing.name}"`);
      return sendJson(res, 200, { ok: true });
    }

    return sendError(res, 405, 'Method not allowed');
  } catch (err) {
    return sendError(res, err.statusCode || 500, err.message || 'Scenarios API failed');
  }
}
