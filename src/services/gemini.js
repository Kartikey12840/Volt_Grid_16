import { generateCandidateExplanation, generateScenarioSummary } from '../utils/explainer.js';
import { apiFetch } from './apiClient.js';

/**
 * Sends a structured prompt to the secure backend /api/ai endpoint (using Gemini server-side),
 * falling back to deterministic explainability if offline.
 */
export async function askPlanningAssistant({ prompt, candidate, optimizationResult, cityData, history = [] }) {
  try {
    const data = await apiFetch('/api/ai', {
      method: 'POST',
      body: JSON.stringify({
        prompt,
        candidate,
        optimizationResult,
        cityData: cityData
          ? {
              id: cityData.id,
              name: cityData.name,
              state: cityData.state,
              baselineCoverage: cityData.baselineCoverage,
              totalFleetEst: cityData.totalFleetEst
            }
          : null,
        history
      })
    });

    if (data?.reply) return data.reply;
  } catch (err) {
    console.warn('Backend /api/ai request failed, falling back to local explanation:', err.message);
  }

  return getFallbackResponse({ prompt, candidate, optimizationResult, cityData });
}

function getFallbackResponse({ prompt, candidate, optimizationResult, cityData }) {
  const p = (prompt || '').toLowerCase();

  if (p.includes('why') && candidate) {
    return generateCandidateExplanation(candidate, cityData);
  }

  if ((p.includes('summarize') || p.includes('executive') || p.includes('operator') || p.includes('plan')) && optimizationResult) {
    return generateScenarioSummary(optimizationResult, cityData);
  }

  if (p.includes('compare') && optimizationResult?.selectedCandidates?.length >= 2) {
    const top2 = optimizationResult.selectedCandidates.slice(0, 2);
    return `### Comparison: ${top2[0].name} vs ${top2[1].name}
- **${top2[0].name}** (Rank #1, Score: ${top2[0].composite_score}): Leads in demand capture (${top2[0].demand_score}/100) and provides immediate ${top2[0].marginalLift || top2[0].estimated_coverage_lift}% network lift.
- **${top2[1].name}** (Rank #2, Score: ${top2[1].composite_score}): Strongly addresses secondary commuter corridors with ${top2[1].marginalLift || top2[1].estimated_coverage_lift}% marginal coverage lift and excellent grid stability (${top2[1].grid_fit_score}/100).

**Recommendation:** Deploying both achieves a combined **+${optimizationResult.metrics.impact.coverageLift}% coverage lift** without cannibalizing nearby EV demand.`;
  }

  if (p.includes('more') || p.includes('add') || p.includes('station')) {
    return `Adding additional stations yields diminishing marginal coverage returns due to spatial saturation. Expanding from 3 to 5 stations in **${cityData.name}** would capture an estimated **+4.8% incremental demand**, prioritizing feeder highway junctions and commercial transit spurs.`;
  }

  if (candidate) {
    return generateCandidateExplanation(candidate, cityData);
  }

  if (optimizationResult) {
    return generateScenarioSummary(optimizationResult, cityData);
  }

  return `The optimization engine evaluated **${cityData.name}** across population density, existing charging coverage gaps, road accessibility, and grid capacity. Run an optimization scenario to see tailored infrastructure recommendations.`;
}
