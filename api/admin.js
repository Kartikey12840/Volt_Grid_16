import { getSupabaseAdmin } from './_lib/supabase.js';
import { requireAdmin, writeActivityLog } from './_lib/auth.js';
import { sendJson, sendError, readJsonBody, getQuery, verifySameOrigin, isValidUuid } from './_lib/http.js';

export default async function handler(req, res) {
  if (!verifySameOrigin(req, res)) return;
  const admin = await requireAdmin(req, res);
  if (!admin) return;

  const supabase = getSupabaseAdmin();
  const query = getQuery(req);

  try {
    if (req.method === 'GET') {
      const resource = query.resource || 'overview';
      const [usersRes, logsRes, alertsRes] = await Promise.all([
        supabase
          .from('profiles')
          .select('id, name, email, role, organization, title, avatar, scenarios_count, created_at, last_active')
          .order('created_at', { ascending: false }),
        supabase
          .from('activity_logs')
          .select('*')
          .order('created_at', { ascending: false })
          .limit(100),
        supabase
          .from('hardware_alerts')
          .select('*')
          .order('created_at', { ascending: false })
          .limit(50)
      ]);

      if (usersRes.error) return sendError(res, 500, usersRes.error.message);

      const users = (usersRes.data || []).map(u => ({
        ...u,
        joinedDate: u.created_at ? u.created_at.slice(0, 10) : '',
        lastActive: u.last_active ? new Date(u.last_active).toLocaleString() : 'Never',
        scenariosCount: u.scenarios_count || 0
      }));

      const logs = (logsRes.data || []).map(l => ({
        id: l.id,
        userId: l.user_id,
        userName: l.user_name,
        action: l.action,
        details: l.details,
        timestamp: l.created_at ? l.created_at.replace('T', ' ').slice(0, 19) : ''
      }));

      if (resource === 'users') return sendJson(res, 200, { users });
      if (resource === 'logs') return sendJson(res, 200, { logs });
      return sendJson(res, 200, { users, logs, alerts: alertsRes.data || [] });
    }

    if (req.method === 'PATCH') {
      const body = await readJsonBody(req);
      const { userId, role } = body;
      if (!isValidUuid(userId) || !['admin', 'user'].includes(role)) {
        return sendError(res, 400, 'Valid userId (UUID) and role (admin | user) are required.');
      }
      if (userId === admin.id && role !== 'admin') {
        return sendError(res, 400, 'Cannot demote your own active admin account.');
      }

      const { data: updated, error } = await supabase
        .from('profiles')
        .update({ role })
        .eq('id', userId)
        .select('id, name, email, role')
        .single();

      if (error) return sendError(res, 500, error.message);
      await writeActivityLog(supabase, admin, 'ROLE_UPDATED', `Updated ${updated.email} role to ${role}`);
      return sendJson(res, 200, { user: updated });
    }

    if (req.method === 'DELETE') {
      const userId = query.userId || (await readJsonBody(req)).userId;
      if (!isValidUuid(userId)) return sendError(res, 400, 'Valid userId (UUID) is required.');
      if (userId === admin.id) return sendError(res, 400, 'Cannot delete your own active admin account.');

      const { error } = await supabase.from('profiles').delete().eq('id', userId);
      if (error) return sendError(res, 500, error.message);
      await writeActivityLog(supabase, admin, 'USER_DELETED', `Removed user ${userId}`);
      return sendJson(res, 200, { ok: true });
    }

    return sendError(res, 405, 'Method not allowed');
  } catch (err) {
    return sendError(res, 500, err.message || 'Admin endpoint failed');
  }
}
