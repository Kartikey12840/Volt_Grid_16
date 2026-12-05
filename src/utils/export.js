/**
 * Export and Reporting Utilities (CSV & Printable Planning Reports)
 */
import { escapeHtml, csvSafeCell } from './sanitize.js';

export function downloadScenarioCSV(optimizationResult, cityData) {
  if (!optimizationResult) return;

  const headers = [
    'Rank',
    'Candidate Name',
    'City',
    'Latitude',
    'Longitude',
    'Composite Score',
    'Demand Score',
    'Coverage Gap Score',
    'Accessibility Score',
    'Grid Fit Score',
    'Utilization Score',
    'Est Coverage Lift (%)',
    'Est Utilization (%)',
    'Suggested Config',
    'Priority'
  ];

  const rows = optimizationResult.selectedCandidates.map((c, idx) => [
    idx + 1,
    csvSafeCell(c.name),
    csvSafeCell(cityData.name),
    Number(c.lat) || 0,
    Number(c.lng) || 0,
    Number(c.composite_score) || 0,
    Number(c.demand_score) || 0,
    Number(c.coverage_gap_score) || 0,
    Number(c.accessibility_score) || 0,
    Number(c.grid_fit_score) || 0,
    Number(c.utilization_score) || 0,
    Number(c.marginalLift || c.estimated_coverage_lift) || 0,
    Number(c.estimated_utilization) || 0,
    csvSafeCell(c.suggested_config || ''),
    csvSafeCell(c.priority || '')
  ]);

  const lines = [
    `# VoltGrid AI — Geo-Sited EV Infrastructure & Edge-AI Smart Grid Report`,
    `# City: ${String(cityData.name || '').replace(/[\r\n]/g, ' ')}`,
    `# Objective: ${String(optimizationResult.objectiveName || '').replace(/[\r\n]/g, ' ')}`,
    `# Baseline Coverage: ${optimizationResult.metrics.before.coverage}% -> Projected: ${optimizationResult.metrics.after.coverage}% (+${optimizationResult.metrics.impact.coverageLift}%)`,
    `# Modeled Estimates — OpenStreetMap & Geospatial Signals`,
    headers.join(','),
    ...rows.map(r => r.join(','))
  ];

  const csvContent = lines.join('\n');

  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.setAttribute('href', url);
  const safeCity = String(cityData.name || 'city').replace(/[^a-zA-Z0-9_-]/g, '_');
  const safeObj = String(optimizationResult.objective || 'plan').replace(/[^a-zA-Z0-9_-]/g, '_');
  link.setAttribute('download', `VoltGridAI_Plan_${safeCity}_${safeObj}_${Date.now()}.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export function printScenarioReport(optimizationResult, cityData) {
  if (!optimizationResult) return;

  const win = window.open('', '_blank');
  if (!win) return;
  win.opener = null;

  const safeCity = escapeHtml(cityData.name);
  const safeObjName = escapeHtml(optimizationResult.objectiveName);

  const html = `
    <!DOCTYPE html>
    <html>
      <head>
        <title>VoltGrid AI — Deployment Plan (${safeCity})</title>
        <style>
          body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; color: #1e293b; padding: 40px; max-width: 900px; margin: 0 auto; line-height: 1.5; }
          .header { border-bottom: 3px solid #2563eb; padding-bottom: 20px; margin-bottom: 24px; display: flex; justify-content: space-between; align-items: center; }
          .title { font-size: 26px; font-weight: 800; color: #0f172a; margin: 0; }
          .subtitle { color: #64748b; font-size: 14px; margin-top: 4px; }
          .badge { background: #dbeafe; color: #1e40af; padding: 4px 10px; border-radius: 9999px; font-size: 12px; font-weight: 700; }
          .metrics-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 16px; margin: 24px 0; }
          .metric-card { background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 8px; padding: 16px; text-align: center; }
          .metric-val { font-size: 24px; font-weight: 800; color: #0f172a; }
          .metric-lift { color: #2563eb; font-weight: 700; font-size: 14px; }
          .metric-label { font-size: 12px; color: #64748b; text-transform: uppercase; margin-top: 4px; }
          table { width: 100%; border-collapse: collapse; margin-top: 24px; font-size: 13px; }
          th { background: #f1f5f9; text-align: left; padding: 10px; border-bottom: 2px solid #cbd5e1; font-weight: 700; }
          td { padding: 10px; border-bottom: 1px solid #e2e8f0; vertical-align: top; }
          .score-pill { display: inline-block; background: #eff6ff; color: #1d4ed8; font-weight: 700; padding: 2px 8px; border-radius: 4px; }
          .disclaimer { margin-top: 40px; padding: 16px; background: #fffbeb; border-left: 4px solid #f59e0b; font-size: 12px; color: #92400e; }
          @media print { body { padding: 0; } button { display: none; } }
        </style>
      </head>
      <body>
        <div class="header">
          <div>
            <div class="title">⚡ VoltGrid AI — Deployment Plan</div>
            <div class="subtitle">Generated for City of <strong>${safeCity}</strong> • Objective: <strong>${safeObjName}</strong></div>
          </div>
          <div>
            <span class="badge">OFFICIAL RECOMMENDATION</span>
          </div>
        </div>

        <div class="metrics-grid">
          <div class="metric-card">
            <div class="metric-val">${escapeHtml(optimizationResult.metrics.after.coverage)}%</div>
            <div class="metric-lift">+${escapeHtml(optimizationResult.metrics.impact.coverageLift)}% Lift</div>
            <div class="metric-label">Projected Coverage</div>
          </div>
          <div class="metric-card">
            <div class="metric-val">${escapeHtml(optimizationResult.metrics.after.demandServed)}%</div>
            <div class="metric-lift">+${escapeHtml(optimizationResult.metrics.impact.additionalDemandServedPct)}% Gain</div>
            <div class="metric-label">Demand Served</div>
          </div>
          <div class="metric-card">
            <div class="metric-val">${escapeHtml(optimizationResult.metrics.after.utilization)}%</div>
            <div class="metric-lift">High Efficiency</div>
            <div class="metric-label">Modeled Utilization</div>
          </div>
          <div class="metric-card">
            <div class="metric-val">${escapeHtml(optimizationResult.selectedCandidates.length)} Sites</div>
            <div class="metric-lift">+${escapeHtml(optimizationResult.metrics.impact.totalNewFastPlugs)} Plugs</div>
            <div class="metric-label">Deployment Scope</div>
          </div>
        </div>

        <h3>Ranked Candidate Recommendations</h3>
        <table>
          <thead>
            <tr>
              <th>#</th>
              <th>Location & Candidate Site</th>
              <th>Score</th>
              <th>Demand</th>
              <th>Coverage Gap</th>
              <th>Grid Fit</th>
              <th>Recommended Configuration</th>
            </tr>
          </thead>
          <tbody>
            ${optimizationResult.selectedCandidates.map((c, i) => `
              <tr>
                <td><strong>#${i + 1}</strong></td>
                <td>
                  <strong>${escapeHtml(c.name)}</strong><br/>
                  <small style="color: #64748b;">${Number(c.lat).toFixed(4)}, ${Number(c.lng).toFixed(4)}</small>
                </td>
                <td><span class="score-pill">${escapeHtml(c.composite_score)}/100</span></td>
                <td>${escapeHtml(c.demand_score)}</td>
                <td>${escapeHtml(c.coverage_gap_score)}</td>
                <td>${escapeHtml(c.grid_fit_score)}</td>
                <td>${escapeHtml(c.suggested_config || '4x 120kW DC Fast')}</td>
              </tr>
            `).join('')}
          </tbody>
        </table>

        <div class="disclaimer">
          <strong>Methodology & Data Disclaimer:</strong> All scores, utilization figures, and coverage gains are calculated via deterministic Demand-Weighted Coverage Optimization (MCLP model). Demographics and points of interest are sourced from OpenStreetMap and regional mobility patterns. These are decision-support modeled estimates and should be complemented by local site utility surveys.
        </div>
      </body>
    </html>
  `;

  win.document.write(html);
  win.document.close();
  setTimeout(() => {
    try {
      win.focus();
      win.print();
    } catch {
      // ignore if user closed preview tab
    }
  }, 250);
}
