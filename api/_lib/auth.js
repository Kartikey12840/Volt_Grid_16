import crypto from 'node:crypto';
import { getSupabaseAdmin } from './supabase.js';
import { sendError } from './http.js';

const COOKIE_NAME = 'vg_session';
const TOKEN_TTL_SEC = 60 * 60 * 24 * 7; // 7 days

function getJwtSecret() {
  const secret = (process.env.JWT_SECRET || '').replace(/^\uFEFF/, '').trim();
  if (!secret || secret.length < 16) {
    throw new Error('Missing or weak JWT_SECRET environment variable');
  }
  return secret;
}

export function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString('hex');
  const hash = crypto.scryptSync(String(password), salt, 64).toString('hex');
  return `scrypt:${salt}:${hash}`;
}

export function verifyPassword(password, storedHash) {
  if (!storedHash || !storedHash.startsWith('scrypt:')) return false;
  const [, salt, originalHex] = storedHash.split(':');
  if (!salt || !originalHex) return false;
  const derived = crypto.scryptSync(String(password), salt, 64);
  const original = Buffer.from(originalHex, 'hex');
  if (derived.length !== original.length) return false;
  return crypto.timingSafeEqual(derived, original);
}

function base64UrlEncode(input) {
  const buf = typeof input === 'string' ? Buffer.from(input, 'utf8') : input;
  return buf.toString('base64').replace(/=/g, '').replace(/\+/g, '-').replace(/\//g, '_');
}

function base64UrlDecode(str) {
  const pad = str.length % 4 === 0 ? '' : '='.repeat(4 - (str.length % 4));
  const b64 = str.replace(/-/g, '+').replace(/_/g, '/') + pad;
  return Buffer.from(b64, 'base64').toString('utf8');
}

export function signSessionToken(payload) {
  const header = base64UrlEncode(JSON.stringify({ alg: 'HS256', typ: 'JWT' }));
  const exp = Math.floor(Date.now() / 1000) + TOKEN_TTL_SEC;
  const body = base64UrlEncode(JSON.stringify({ ...payload, exp }));
  const sig = base64UrlEncode(
    crypto.createHmac('sha256', getJwtSecret()).update(`${header}.${body}`).digest()
  );
  return `${header}.${body}.${sig}`;
}

export function verifySessionToken(token) {
  if (!token || typeof token !== 'string') return null;
  const parts = token.split('.');
  if (parts.length !== 3) return null;
  const [header, body, sig] = parts;
  const expected = base64UrlEncode(
    crypto.createHmac('sha256', getJwtSecret()).update(`${header}.${body}`).digest()
  );
  const sigBuf = Buffer.from(sig);
  const expBuf = Buffer.from(expected);
  if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
    return null;
  }
  try {
    const decodedHeader = JSON.parse(base64UrlDecode(header));
    if (decodedHeader?.alg !== 'HS256' || decodedHeader?.typ !== 'JWT') return null;
    const parsed = JSON.parse(base64UrlDecode(body));
    if (!parsed.exp || parsed.exp < Math.floor(Date.now() / 1000)) return null;
    if (typeof parsed.sub !== 'string' || !parsed.sub) return null;
    return parsed;
  } catch {
    return null;
  }
}

function parseCookies(cookieHeader = '') {
  const map = {};
  for (const part of cookieHeader.split(';')) {
    const idx = part.indexOf('=');
    if (idx === -1) continue;
    const key = part.slice(0, idx).trim();
    const val = part.slice(idx + 1).trim();
    if (key) map[key] = decodeURIComponent(val);
  }
  return map;
}

export function buildSessionCookie(token, clear = false) {
  const isProd = process.env.NODE_ENV === 'production' || Boolean(process.env.VERCEL);
  const attrs = [
    `${COOKIE_NAME}=${clear ? '' : encodeURIComponent(token)}`,
    'Path=/',
    'HttpOnly',
    'SameSite=Lax',
    `Max-Age=${clear ? 0 : TOKEN_TTL_SEC}`
  ];
  if (isProd) attrs.push('Secure');
  return attrs.join('; ');
}

export async function getSessionUser(req) {
  const authHeader = req.headers?.authorization || '';
  const bearer = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : null;
  const cookies = parseCookies(req.headers?.cookie || '');
  const token = bearer || cookies[COOKIE_NAME];
  if (!token) return null;

  const claims = verifySessionToken(token);
  if (!claims?.sub) return null;

  const supabase = getSupabaseAdmin();
  const { data: profile } = await supabase
    .from('profiles')
    .select('id, name, email, role, organization, title, avatar, scenarios_count, created_at, last_active')
    .eq('id', claims.sub)
    .maybeSingle();

  return profile || null;
}

export async function requireAuth(req, res) {
  const user = await getSessionUser(req);
  if (!user) {
    sendError(res, 401, 'Authentication required. Please sign in first.');
    return null;
  }
  return user;
}

export async function requireAdmin(req, res) {
  const user = await requireAuth(req, res);
  if (!user) return null;
  if (user.role !== 'admin') {
    sendError(res, 403, 'Administrator privileges required.');
    return null;
  }
  return user;
}

export async function writeActivityLog(supabase, user, action, details) {
  try {
    await supabase.from('activity_logs').insert({
      user_id: user?.id || null,
      user_name: user?.name || 'Guest Operator',
      action,
      details
    });
  } catch (err) {
    console.warn('Activity log insert failed:', err.message);
  }
}
