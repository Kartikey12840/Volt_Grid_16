import { GoogleGenAI } from '@google/genai';
import { getSupabaseAdmin } from './_lib/supabase.js';
import { checkRateLimit } from './_lib/rateLimit.js';
import { sendJson, sendError, readJsonBody, verifySameOrigin } from './_lib/http.js';

function buildFallbackReply({ prompt, candidate, optimizationResult, cityData, alerts = [], latestBay1 = null }) {
  const p = String(prompt || '').toLowerCase();
  const targetCand =
    (optimizationResult?.selectedCandidates || []).find(c =>
      p.includes(String(c.name || '').toLowerCase().split(' ')[0])
    ) || candidate;

  if (p.includes('roi') || p.includes('cost') || p.includes('capex') || p.includes('revenue') || p.includes('payback') || p.includes('grid') || p.includes('load')) {
    const siteName = targetCand?.name || `${cityData?.name || 'Selected'} Hub`;
    const gridScore = targetCand?.grid_fit_score ?? 85;
    const estSessions = optimizationResult?.metrics?.impact?.estDailySessionsPerStation || 35;
    const estDailyKwh = estSessions * 22; // ~22 kWh avg fast charge session
    const estMonthlyRevLakhs = +((estDailyKwh * 12 * 30) / 100000).toFixed(2); // @ ₹12/kWh
    return `### Grid Load & Operator Economics — ${siteName}\n` +
      `- **Grid Substation Fit:** **${gridScore}/100** (${targetCand?.suggested_config || 'Dual-Gun DC Fast Hub'})\n` +
      `- **Edge-AI Load Cap Benefit:** Dynamic Bay 1 ↔ Bay 2 arbitration limits feeder spikes under transformer caps, avoiding costly 11kV transformer upgrades.\n` +
      `- **Modeled Throughput:** ~**${estSessions} sessions/day** (~${estDailyKwh} kWh/day dispensed)\n` +
      `- **Estimated Gross Revenue (@ ₹12/kWh):** ~**₹${estMonthlyRevLakhs} Lakhs/month** (modeled estimate; actual ROI depends on local DISCOM tariff & land lease).`;
  }

  if (p.includes('alert') || p.includes('temp') || p.includes('hardware') || p.includes('fault')) {
    if (alerts.length > 0) {
      const top = alerts[0];
      return `**Latest Hardware Diagnostic:** ${top.message} (${top.severity} on ${top.bay_id}). ` +
        (latestBay1
          ? `Current Bay 1 telemetry: ${latestBay1.voltage ?? '--'}V, ${latestBay1.current_a ?? '--'}A, ${latestBay1.temperature_c ?? '--'}°C, ${latestBay1.power_w ?? '--'}W.`
          : 'Check the IoT Hardware Telemetry tab for live breaker controls.');
    }
    if (latestBay1) {
      return `**Live Hardware Telemetry Summary:** Bay 1 is currently at **${latestBay1.voltage ?? '--'}V**, **${latestBay1.current_a ?? '--'}A**, **${latestBay1.temperature_c ?? '--'}°C**, **${latestBay1.power_w ?? '--'}W** (${latestBay1.bay_status || 'ONLINE'}) with zero active thermal/overload alerts.`;
    }
  }

  if (p.includes('why') && targetCand) {
    return `### Why ${targetCand.name} is Ranked #${targetCand.rank || 1} (Score: ${targetCand.composite_score}/100)\n` +
      `- **Demand Index:** ${targetCand.demand_score}/100\n` +
      `- **Coverage Gap:** ${targetCand.coverage_gap_score}/100\n` +
      `- **Grid Fit:** ${targetCand.grid_fit_score}/100\n` +
      `- **Recommended Config:** ${targetCand.suggested_config}\n` +
      (targetCand.reasons?.length ? `\n**Key Rationale:** ${targetCand.reasons.join('; ')}.` : '');
  }

  if (optimizationResult?.selectedCandidates?.length) {
    const names = optimizationResult.selectedCandidates.map((c, i) => `#${i + 1} ${c.name} (${c.composite_score}/100)`).join(', ');
    return `### ${cityData?.name || 'City'} Deployment Plan (${optimizationResult.objectiveName || 'Coverage'})\n` +
      `- **Selected Hubs:** ${names}\n` +
      `- **Coverage Lift:** ${optimizationResult.metrics?.before?.coverage}% → **${optimizationResult.metrics?.after?.coverage}%** (+${optimizationResult.metrics?.impact?.coverageLift}%)\n` +
      `- **Demand Served:** ${optimizationResult.metrics?.before?.demandServed}% → **${optimizationResult.metrics?.after?.demandServed}%**`;
  }

  return `VoltGrid AI analyzed **${cityData?.name || 'the active city'}** across demand density, coverage gaps, road accessibility, and grid headroom. Ask about any ranked candidate site, coverage tradeoffs, or live Bay 1/Bay 2 hardware telemetry.`;
}

export default async function handler(req, res) {
  if (!verifySameOrigin(req, res)) return;
  if (req.method !== 'POST') {
    return sendError(res, 405, 'Method not allowed');
  }

  const rl = checkRateLimit(req, 'ai', 20, 5 * 60_000);
  if (!rl.allowed) {
    return sendJson(
      res,
      429,
      { error: `AI rate limit exceeded. Try again in ${rl.retryAfterSec}s.` },
      { 'Retry-After': String(rl.retryAfterSec) }
    );
  }

  try {
    const body = await readJsonBody(req);
    const { candidate, optimizationResult, cityData } = body;
    const prompt = String(body.prompt || '').trim().slice(0, 1500);
    if (!prompt) {
      return sendError(res, 400, 'prompt is required');
    }

    const supabase = getSupabaseAdmin();
    const [alertsRes, bay1Res] = await Promise.all([
      supabase.from('hardware_alerts').select('*').order('created_at', { ascending: false }).limit(5),
      supabase.from('telemetry_logs').select('*').eq('bay_id', 'BAY_1').order('recorded_at', { ascending: false }).limit(1)
    ]);

    const alerts = alertsRes.data || [];
    const latestBay1 = bay1Res.data?.[0] || null;

    const apiKey = (process.env.GEMINI_API_KEY || '').replace(/^\uFEFF/, '').trim();
    if (!apiKey || apiKey === 'DEMO_KEY') {
      return sendJson(res, 200, {
        reply: buildFallbackReply({ prompt, candidate, optimizationResult, cityData, alerts, latestBay1 }),
        source: 'deterministic-fallback'
      });
    }

    const systemInstruction = `You are the Technical Planning & Smart-Grid AI Assistant for VoltGrid AI.
Base every metric strictly on the verified JSON context provided below. Never invent numbers.
Keep answers concise, structured with bullet points, and actionable for EV planners and grid engineers.`;

    const contextPayload = {
      city: cityData ? {
        name: cityData.name,
        state: cityData.state,
        baselineCoverage: cityData.baselineCoverage,
        totalFleetEst: cityData.totalFleetEst
      } : null,
      optimization: optimizationResult ? {
        objective: optimizationResult.objectiveName,
        stationCount: optimizationResult.stationCount,
        metrics: optimizationResult.metrics,
        selectedCandidates: (optimizationResult.selectedCandidates || []).map(c => ({
          name: c.name,
          composite_score: c.composite_score,
          marginalLift: c.marginalLift || c.estimated_coverage_lift
        }))
      } : null,
      selectedCandidate: candidate ? {
        name: candidate.name,
        composite_score: candidate.composite_score,
        demand_score: candidate.demand_score,
        coverage_gap_score: candidate.coverage_gap_score,
        accessibility_score: candidate.accessibility_score,
        grid_fit_score: candidate.grid_fit_score,
        suggested_config: candidate.suggested_config,
        reasons: candidate.reasons
      } : null,
      liveHardwareTelemetry: latestBay1,
      recentHardwareAlerts: alerts
    };

    try {
      const client = new GoogleGenAI({ apiKey, httpOptions: { timeout: 10000 } });
      const models = ['gemini-3.8-flash', 'gemini-3.5-flash-lite'];
      for (const modelName of models) {
        try {
          const interaction = await Promise.race([
            client.interactions.create({
              model: modelName,
              system_instruction: systemInstruction,
              input: `CONTEXT JSON:\n${JSON.stringify(contextPayload)}\n\nUSER QUESTION: ${prompt}`,
              generation_config: {
                temperature: 0.2,
                max_output_tokens: 600
              },
              store: false
            }),
            new Promise((_, reject) =>
              setTimeout(() => reject(new Error(`${modelName} timed out after 4500ms`)), 4500)
            )
          ]);

          const reply = interaction?.output_text;
          if (reply) {
            return sendJson(res, 200, { reply, source: modelName });
          }
        } catch (modelErr) {
          console.warn(`Gemini ${modelName} attempt failed:`, modelErr.message);
        }
      }
      throw new Error('All Gemini models unavailable');
    } catch (aiErr) {
      console.warn('Gemini backend call failed, using fallback:', aiErr.message);
      return sendJson(res, 200, {
        reply: buildFallbackReply({ prompt, candidate, optimizationResult, cityData, alerts, latestBay1 }),
        source: 'deterministic-fallback'
      });
    }
  } catch (err) {
    return sendError(res, err.statusCode || 500, err.message || 'AI Assistant API error');
  }
}
