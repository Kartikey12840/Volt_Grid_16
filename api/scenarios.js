import { getSupabaseAdmin } from './_lib/supabase.js';
import { getSessionUser, requireAuth, writeActivityLog } from './_lib/auth.js';
import { sendJson, sendError, readJsonBody, getQuery } from './_lib/http.js';

function mapScenario(row) {
  return {
    id: row.id,
    userId: row.user_id,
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
  const supabase = getSupabaseAdmin();
  const query = getQuery(req);
  const user = await getSessionUser(req);

  try {
    if (req.method === 'GET') {
      if (query.id) {
        const { data: row, error } = await supabase
          .from('scenarios')
          .select('*')
          .eq('id', query.id)
          .maybeSingle();

        if (error || !row) return sendError(res, 404, 'Scenario not found');
        if (!row.is_public && (!user || (user.id !== row.user_id && user.role !== 'admin'))) {
          return sendError(res, 403, 'Private scenario requires owner access');
        }
        return sendJson(res, 200, { scenario: mapScenario(row) });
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

      return sendJson(res, 200, { scenarios: (rows || []).map(mapScenario) });
    }

    if (req.method === 'POST') {
      const authed = await requireAuth(req, res);
      if (!authed) return;

      const body = await readJsonBody(req);
      const name = String(body.name || '').trim();
      if (!name || !body.cityId) {
        return sendError(res, 400, 'Scenario name and cityId are required.');
      }

      const payload = {
        user_id: authed.id,
        user_name: authed.name,
        name,
        city_id: body.cityId,
        city_name: body.cityName || body.cityId,
        objective_id: body.objective || 'max_coverage',
        objective_name: body.objectiveName || 'Maximum Coverage',
        station_count: Math.min(12, Math.max(1, Number(body.stationCount) || 3)),
        coverage_lift: Number(body.coverageLift) || 0,
        projected_coverage: Number(body.projectedCoverage) || 0,
        stations_list: Array.isArray(body.stationsList) ? body.stationsList : [],
        selected_candidates: Array.isArray(body.selectedCandidates) ? body.selectedCandidates : [],
        metrics: body.metrics || {},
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
      return sendJson(res, 201, { scenario: mapScenario(created) });
    }

    if (req.method === 'DELETE') {
      const authed = await requireAuth(req, res);
      if (!authed) return;

      const id = query.id || (await readJsonBody(req)).id;
      if (!id) return sendError(res, 400, 'Scenario id is required.');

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
    return sendError(res, 500, err.message || 'Scenarios API failed');
  }
}
