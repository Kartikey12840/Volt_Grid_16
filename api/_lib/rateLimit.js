// Lightweight sliding-window rate limiter per serverless instance + IP extraction
const buckets = new Map();

export function getClientIp(req) {
  const fwd = req.headers?.['x-forwarded-for'] || '';
  if (typeof fwd === 'string' && fwd.trim()) {
    return fwd.split(',')[0].trim();
  }
  return req.headers?.['x-real-ip'] || req.socket?.remoteAddress || 'unknown';
}

export function checkRateLimit(req, namespace, maxRequests = 20, windowMs = 60_000) {
  const ip = getClientIp(req);
  const key = `${namespace}:${ip}`;
  const now = Date.now();
  const cutoff = now - windowMs;

  let timestamps = buckets.get(key) || [];
  timestamps = timestamps.filter(ts => ts > cutoff);

  if (timestamps.length >= maxRequests) {
    buckets.set(key, timestamps);
    const retryAfterSec = Math.max(1, Math.ceil((timestamps[0] + windowMs - now) / 1000));
    return { allowed: false, retryAfterSec };
  }

  timestamps.push(now);
  buckets.set(key, timestamps);

  // Prevent unbounded memory growth across warm invocations
  if (buckets.size > 2000) {
    const firstKey = buckets.keys().next().value;
    if (firstKey) buckets.delete(firstKey);
  }

  return { allowed: true, remaining: maxRequests - timestamps.length };
}
