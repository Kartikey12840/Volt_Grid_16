const MAX_BODY_BYTES = 65536; // 64 KB cap against payload DoS

const ALLOWED_ORIGINS = new Set([
  'https://voltgrid-smartgrid.vercel.app',
  'https://omni-transport-14.vercel.app',
  'http://localhost:3000',
  'http://localhost:3001'
]);

export function sendJson(res, statusCode, payload, extraHeaders = {}) {
  res.statusCode = statusCode;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  for (const [k, v] of Object.entries(extraHeaders)) {
    res.setHeader(k, v);
  }
  res.end(JSON.stringify(payload));
}

export function sendError(res, statusCode, message, details = null) {
  const body = { error: message };
  if (details !== null && details !== undefined) body.details = details;
  return sendJson(res, statusCode, body);
}

export function isValidUuid(val) {
  return typeof val === 'string' && /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(val);
}

export function verifySameOrigin(req, res) {
  const method = (req.method || 'GET').toUpperCase();
  if (['GET', 'HEAD', 'OPTIONS'].includes(method)) return true;

  const origin = req.headers?.origin;
  if (!origin) return true; // Non-browser clients / same-origin curl without Origin

  const host = req.headers?.host;
  const hostHttps = host ? `https://${host}` : '';
  const hostHttp = host ? `http://${host}` : '';

  if (ALLOWED_ORIGINS.has(origin) || origin === hostHttps || origin === hostHttp) {
    return true;
  }

  sendError(res, 403, 'Cross-origin mutation blocked');
  return false;
}

export async function readJsonBody(req) {
  if (req.body && typeof req.body === 'object') {
    const size = Buffer.byteLength(JSON.stringify(req.body), 'utf8');
    if (size > MAX_BODY_BYTES) {
      const err = new Error('Request payload exceeds 64 KB limit.');
      err.statusCode = 413;
      throw err;
    }
    return req.body;
  }
  if (typeof req.body === 'string' && req.body.trim()) {
    if (Buffer.byteLength(req.body, 'utf8') > MAX_BODY_BYTES) {
      const err = new Error('Request payload exceeds 64 KB limit.');
      err.statusCode = 413;
      throw err;
    }
    return JSON.parse(req.body);
  }

  const chunks = [];
  let total = 0;
  for await (const chunk of req) {
    const buf = typeof chunk === 'string' ? Buffer.from(chunk) : chunk;
    total += buf.length;
    if (total > MAX_BODY_BYTES) {
      const err = new Error('Request payload exceeds 64 KB limit.');
      err.statusCode = 413;
      throw err;
    }
    chunks.push(buf);
  }

  const raw = Buffer.concat(chunks).toString('utf8').trim();
  if (!raw) return {};
  return JSON.parse(raw);
}

export function getQuery(req) {
  if (req.query && typeof req.query === 'object') return req.query;
  const url = new URL(req.url || '/', 'http://localhost');
  return Object.fromEntries(url.searchParams.entries());
}
