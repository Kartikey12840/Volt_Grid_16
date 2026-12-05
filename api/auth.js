import crypto from 'node:crypto';
import { getSupabaseAdmin } from './_lib/supabase.js';
import {
  hashPassword,
  verifyPassword,
  signSessionToken,
  buildSessionCookie,
  getSessionUser,
  writeActivityLog
} from './_lib/auth.js';
import { sendJson, sendError, readJsonBody, getQuery } from './_lib/http.js';

function sanitizeUser(profile) {
  if (!profile) return null;
  const { password_hash, ...safe } = profile;
  return {
    ...safe,
    joinedDate: safe.created_at ? safe.created_at.slice(0, 10) : '',
    lastActive: safe.last_active ? 'Active' : 'Recently',
    scenariosCount: safe.scenarios_count || 0
  };
}

export default async function handler(req, res) {
  const supabase = getSupabaseAdmin();

  if (req.method === 'GET') {
    const user = await getSessionUser(req);
    return sendJson(res, 200, { user: sanitizeUser(user) });
  }

  if (req.method !== 'POST') {
    return sendError(res, 405, 'Method not allowed');
  }

  try {
    const query = getQuery(req);
    const body = await readJsonBody(req);
    const action = query.action || body.action || 'login';

    if (action === 'logout') {
      return sendJson(
        res,
        200,
        { ok: true },
        { 'Set-Cookie': buildSessionCookie('', true) }
      );
    }

    if (action === 'register') {
      const name = String(body.name || '').trim();
      const email = String(body.email || '').trim().toLowerCase();
      const password = String(body.password || '');
      const organization = String(body.organization || 'EV Infrastructure Partner').trim();
      const title = String(body.title || 'Urban Mobility Planner').trim();

      if (!name || !email || password.length < 6) {
        return sendError(res, 400, 'Name, valid email, and password (min 6 chars) are required.');
      }

      const { data: existing } = await supabase
        .from('profiles')
        .select('id')
        .eq('email', email)
        .maybeSingle();

      if (existing) {
        return sendError(res, 409, 'An account with this email already exists.');
      }

      const newUser = {
        id: crypto.randomUUID(),
        name,
        email,
        password_hash: hashPassword(password),
        role: 'user',
        organization,
        title,
        avatar: '🧭',
        scenarios_count: 0
      };

      const { data: inserted, error } = await supabase
        .from('profiles')
        .insert(newUser)
        .select('*')
        .single();

      if (error) return sendError(res, 500, error.message);

      const token = signSessionToken({ sub: inserted.id, role: inserted.role, email: inserted.email });
      await writeActivityLog(supabase, inserted, 'USER_REGISTER', `Registered account (${inserted.email})`);

      return sendJson(
        res,
        201,
        { user: sanitizeUser(inserted), token },
        { 'Set-Cookie': buildSessionCookie(token) }
      );
    }

    // Default: login
    const email = String(body.email || '').trim().toLowerCase();
    const password = String(body.password || '');

    if (!email || !password) {
      return sendError(res, 400, 'Email and password are required.');
    }

    const { data: profile, error } = await supabase
      .from('profiles')
      .select('*')
      .eq('email', email)
      .maybeSingle();

    if (error || !profile || !verifyPassword(password, profile.password_hash)) {
      return sendError(res, 401, 'Invalid email or password.');
    }

    await supabase
      .from('profiles')
      .update({ last_active: new Date().toISOString() })
      .eq('id', profile.id);

    const token = signSessionToken({ sub: profile.id, role: profile.role, email: profile.email });
    await writeActivityLog(supabase, profile, 'USER_LOGIN', `Signed in as ${profile.role}`);

    return sendJson(
      res,
      200,
      { user: sanitizeUser(profile), token },
      { 'Set-Cookie': buildSessionCookie(token) }
    );
  } catch (err) {
    return sendError(res, 500, err.message || 'Authentication error');
  }
}
