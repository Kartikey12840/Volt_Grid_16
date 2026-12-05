import { getSupabaseAdmin } from './_lib/supabase.js';
import { getThingsBoardServerConfig } from './_lib/thingsboard.js';
import { sendJson } from './_lib/http.js';

export default async function handler(req, res) {
  const tb = getThingsBoardServerConfig();
  let dbOk = false;
  let dbError = null;

  try {
    const supabase = getSupabaseAdmin();
    const { error } = await supabase.from('cities').select('id').limit(1);
    dbOk = !error;
    if (error) dbError = error.message;
  } catch (err) {
    dbError = err.message;
  }

  return sendJson(res, dbOk ? 200 : 503, {
    ok: dbOk,
    service: 'voltgrid-ai-backend',
    database: dbOk ? 'connected' : 'error',
    databaseError: dbError,
    thingsboardConfigured: Boolean(tb.bay1Token),
    geminiConfigured: Boolean(process.env.GEMINI_API_KEY),
    timestamp: new Date().toISOString()
  });
}
