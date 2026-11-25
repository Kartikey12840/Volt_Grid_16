import React, { useState } from 'react';
import { 
  CheckCircle, 
  Sparkles, 
  MapPin, 
  Zap, 
  TrendingUp, 
  Activity, 
  Building2, 
  Play, 
  Scale, 
  Layers,
  ArrowUpRight,
  Globe,
  Navigation,
  ExternalLink,
  Eye,
  ChevronDown,
  ChevronUp,
  Map,
  Cpu
} from 'lucide-react';
import { generateCandidateExplanation } from '../../utils/explainer.js';
import Badge from '../Common/Badge.jsx';
import { 
  getGoogleMapsUrl, 
  getGoogleMapsDirectionsUrl, 
  getGoogleStreetViewUrl, 
  getGoogleMapsEmbedUrl 
} from '../../data/mapProviders.js';

export default function SiteDetailPanel({
  candidate,
  cityData,
  objectiveId = 'max_coverage',
  onSimulate,
  onAskAI,
  onOpenCompare,
  isCompared,
  onToggleCompare,
  onOpenHardware
}) {
  const [showGooglePreview, setShowGooglePreview] = useState(false);
  const [previewMode, setPreviewMode] = useState('k'); // 'k' = satellite, 'm' = roadmap

  if (!candidate) {
    return (
      <div className="bg-dark-900 border border-slate-800 rounded-2xl p-6 shadow-xl text-center text-slate-400 flex flex-col items-center justify-center min-h-[320px]">
        <MapPin className="w-10 h-10 text-slate-600 mb-3" />
        <h4 className="text-sm font-bold text-slate-200">No Candidate Site Selected</h4>
        <p className="text-xs text-slate-500 mt-1 max-w-xs">
          Click any candidate marker on the map or select from the list to view its deep explainability signals and score breakdown.
        </p>
      </div>
    );
  }

  const explanation = generateCandidateExplanation(candidate, cityData, objectiveId);

  const googleMapsUrl = getGoogleMapsUrl(candidate.lat, candidate.lng, `${candidate.name} EV Charging Site`);
  const googleDirectionsUrl = getGoogleMapsDirectionsUrl(candidate.lat, candidate.lng);
  const googleStreetViewUrl = getGoogleStreetViewUrl(candidate.lat, candidate.lng);
  const embedUrl = getGoogleMapsEmbedUrl(candidate.lat, candidate.lng, previewMode, 17);

  return (
    <div className="bg-dark-900 border border-slate-800 rounded-2xl p-5 shadow-xl flex flex-col space-y-4">
      {/* Header */}
      <div className="flex items-start justify-between gap-3 pb-3 border-b border-slate-800">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-[10px] uppercase font-mono font-bold bg-emerald-500 text-dark-950 px-2 py-0.5 rounded">
              Rank #{candidate.rank || 1}
            </span>
            <Badge variant={candidate.priority === 'HIGH' ? 'emerald' : 'amber'}>
              {candidate.priority} PRIORITY
            </Badge>
          </div>
          <h3 className="text-base font-bold text-slate-100 mt-1">{candidate.name}</h3>
          <p className="text-xs text-slate-400">{candidate.city} • Coords: {candidate.lat.toFixed(4)}, {candidate.lng.toFixed(4)}</p>
        </div>

        <div className="text-right">
          <div className="text-2xl font-mono font-bold text-white bg-slate-800 border border-slate-700 px-3 py-1 rounded-lg inline-block">
            {candidate.composite_score}<span className="text-xs text-slate-400 font-normal">/100</span>
          </div>
          <p className="text-[10px] text-slate-400 mt-0.5">Composite Score</p>
        </div>
      </div>

      {/* Site Evaluation Factor Decomposition */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h4 className="text-xs font-bold text-slate-200 uppercase tracking-wider flex items-center gap-1.5">
            <Activity className="w-3.5 h-3.5 text-blue-400" />
            Site Evaluation & Factor Decomposition
          </h4>
          <span className="text-[10px] text-slate-400">Weighted Metrics</span>
        </div>

        <div className="space-y-2 text-xs">
          {/* Demand */}
          <div>
            <div className="flex justify-between text-[11px] mb-1">
              <span className="text-slate-300 font-medium">EV Demand Intensity</span>
              <strong className="text-rose-400 font-mono">{candidate.demand_score} / 100</strong>
            </div>
            <div className="w-full bg-slate-800 rounded-full h-2 overflow-hidden border border-slate-700">
              <div
                className="bg-rose-500 h-full rounded-full transition-all duration-300"
                style={{ width: `${candidate.demand_score}%` }}
              />
            </div>
          </div>

          {/* Coverage Gap */}
          <div>
            <div className="flex justify-between text-[11px] mb-1">
              <span className="text-slate-300 font-medium">Geospatial Coverage Gap</span>
              <strong className="text-amber-400 font-mono">{candidate.coverage_gap_score} / 100</strong>
            </div>
            <div className="w-full bg-slate-800 rounded-full h-2 overflow-hidden border border-slate-700">
              <div
                className="bg-amber-500 h-full rounded-full transition-all duration-300"
                style={{ width: `${candidate.coverage_gap_score}%` }}
              />
            </div>
          </div>

          {/* Road Accessibility */}
          <div>
            <div className="flex justify-between text-[11px] mb-1">
              <span className="text-slate-300 font-medium">Arterial Road Accessibility</span>
              <strong className="text-blue-400 font-mono">{candidate.accessibility_score} / 100</strong>
            </div>
            <div className="w-full bg-slate-800 rounded-full h-2 overflow-hidden border border-slate-700">
              <div
                className="bg-blue-500 h-full rounded-full transition-all duration-300"
                style={{ width: `${candidate.accessibility_score}%` }}
              />
            </div>
          </div>

          {/* Grid Fit */}
          <div>
            <div className="flex justify-between text-[11px] mb-1">
              <span className="text-slate-300 font-medium">Substation Grid Headroom</span>
              <strong className="text-purple-400 font-mono">{candidate.grid_fit_score} / 100</strong>
            </div>
            <div className="w-full bg-slate-800 rounded-full h-2 overflow-hidden border border-slate-700">
              <div
                className="bg-purple-500 h-full rounded-full transition-all duration-300"
                style={{ width: `${candidate.grid_fit_score}%` }}
              />
            </div>
          </div>

          {/* Modeled Utilization */}
          <div>
            <div className="flex justify-between text-[11px] mb-1">
              <span className="text-slate-300 font-medium">Modeled Asset Utilization</span>
              <strong className="text-emerald-400 font-mono">{candidate.utilization_score}%</strong>
            </div>
            <div className="w-full bg-slate-800 rounded-full h-2 overflow-hidden border border-slate-700">
              <div
                className="bg-emerald-500 h-full rounded-full transition-all duration-300"
                style={{ width: `${candidate.utilization_score}%` }}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Google Maps Ground Feasibility Section */}
      <div className="bg-dark-850 p-3 rounded-xl border border-slate-800 space-y-2.5">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-1.5 text-slate-200 text-xs font-bold">
            <Globe className="w-4 h-4 text-blue-400" />
            <span>Google Maps Ground Check</span>
          </div>

          <button
            type="button"
            onClick={() => setShowGooglePreview(!showGooglePreview)}
            className="text-[11px] text-cyan-400 hover:text-cyan-300 font-medium flex items-center gap-1 transition-colors"
          >
            <Eye className="w-3.5 h-3.5" />
            <span>{showGooglePreview ? 'Hide Satellite' : 'Inspect Satellite'}</span>
            {showGooglePreview ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
          </button>
        </div>

        {/* Embedded Google Maps Preview (Zero-Key Iframe) */}
        {showGooglePreview && (
          <div className="space-y-2 pt-1">
            <div className="flex items-center justify-between text-[10px]">
              <span className="text-slate-400">Live Satellite / Street Imagery</span>
              <div className="flex rounded-md bg-dark-900 border border-slate-700/80 p-0.5">
                <button
                  type="button"
                  onClick={() => setPreviewMode('k')}
                  className={`px-2 py-0.5 rounded text-[10px] font-semibold transition-colors ${
                    previewMode === 'k' ? 'bg-cyan-500 text-dark-950' : 'text-slate-400 hover:text-white'
                  }`}
                >
                  Satellite
                </button>
                <button
                  type="button"
                  onClick={() => setPreviewMode('m')}
                  className={`px-2 py-0.5 rounded text-[10px] font-semibold transition-colors ${
                    previewMode === 'm' ? 'bg-blue-600 text-white' : 'text-slate-400 hover:text-white'
                  }`}
                >
                  Roadmap
                </button>
              </div>
            </div>

            <div className="w-full h-44 rounded-xl overflow-hidden border border-slate-700 shadow-inner relative bg-dark-950">
              <iframe
                title="Google Maps Ground Preview"
                src={embedUrl}
                width="100%"
                height="100%"
                style={{ border: 0 }}
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
              />
            </div>
          </div>
        )}

        {/* Google Maps External Quick Actions */}
        <div className="grid grid-cols-3 gap-1.5 pt-1 text-[11px]">
          <a
            href={googleMapsUrl}
            target="_blank"
            rel="noreferrer"
            className="flex items-center justify-center gap-1 py-1.5 px-2 rounded-lg bg-dark-900 hover:bg-slate-800 text-blue-400 hover:text-blue-300 border border-slate-800 transition-colors text-center font-medium"
            title="Open coordinates in Google Maps"
          >
            <Map className="w-3 h-3 flex-shrink-0" />
            <span className="truncate">Google Maps</span>
            <ExternalLink className="w-2.5 h-2.5 opacity-60" />
          </a>

          <a
            href={googleDirectionsUrl}
            target="_blank"
            rel="noreferrer"
            className="flex items-center justify-center gap-1 py-1.5 px-2 rounded-lg bg-dark-900 hover:bg-slate-800 text-emerald-400 hover:text-emerald-300 border border-slate-800 transition-colors text-center font-medium"
            title="Get driving directions to this location"
          >
            <Navigation className="w-3 h-3 flex-shrink-0" />
            <span className="truncate">Directions</span>
            <ExternalLink className="w-2.5 h-2.5 opacity-60" />
          </a>

          <a
            href={googleStreetViewUrl}
            target="_blank"
            rel="noreferrer"
            className="flex items-center justify-center gap-1 py-1.5 px-2 rounded-lg bg-dark-900 hover:bg-slate-800 text-purple-400 hover:text-purple-300 border border-slate-800 transition-colors text-center font-medium"
            title="Open Street View 360 panorama"
          >
            <Globe className="w-3 h-3 flex-shrink-0" />
            <span className="truncate">Street View</span>
            <ExternalLink className="w-2.5 h-2.5 opacity-60" />
          </a>
        </div>
      </div>

      {/* Key Calculated Reasons */}
      <div className="space-y-2 pt-2 border-t border-slate-800/80">
        <h5 className="text-[11px] font-bold text-slate-300 uppercase tracking-wider">Key Decisive Factors</h5>
        <ul className="space-y-1.5 text-xs text-slate-300">
          {candidate.reasons.map((reason, idx) => (
            <li key={idx} className="flex items-start gap-2 bg-dark-850/60 p-2 rounded-lg border border-slate-800">
              <CheckCircle className="w-3.5 h-3.5 text-emerald-400 flex-shrink-0 mt-0.5" />
              <span className="text-slate-300 leading-snug">{reason}</span>
            </li>
          ))}
        </ul>
      </div>

      {/* Suggested Hardware & Nearby POIs */}
      <div className="grid grid-cols-2 gap-2 text-xs pt-2 border-t border-slate-800/80">
        <div className="bg-dark-850 p-2.5 rounded-xl border border-slate-800">
          <div className="flex items-center gap-1.5 text-slate-400 text-[10px] uppercase font-semibold mb-1">
            <Zap className="w-3.5 h-3.5 text-cyan-400" />
            <span>Recommended Plugs</span>
          </div>
          <p className="font-bold text-slate-200 text-xs">{candidate.suggested_config || '4x 120kW DC Fast'}</p>
        </div>

        <div className="bg-dark-850 p-2.5 rounded-xl border border-slate-800">
          <div className="flex items-center gap-1.5 text-slate-400 text-[10px] uppercase font-semibold mb-1">
            <TrendingUp className="w-3.5 h-3.5 text-emerald-400" />
            <span>Coverage Lift</span>
          </div>
          <p className="font-mono font-extrabold text-emerald-400 text-sm">+{candidate.marginalLift || candidate.estimated_coverage_lift}% Lift</p>
        </div>
      </div>

      {/* Hardware & Battery Swap Simulation Action */}
      {onOpenHardware && (
        <button
          type="button"
          onClick={() => onOpenHardware({
            id: candidate.id,
            name: candidate.name,
            power_kw: 160,
            operator: 'Planned Infrastructure Hub',
            address: `${candidate.city} Infrastructure Corridor`,
            city: candidate.city
          })}
          className="w-full py-2.5 px-3 rounded-lg bg-slate-800 hover:bg-slate-700 text-purple-300 border border-slate-700 text-xs font-semibold transition-colors flex items-center justify-center gap-1.5"
        >
          <Cpu className="w-3.5 h-3.5 text-purple-400" />
          <span>Station Hardware & Battery Swapping Console</span>
        </button>
      )}

      {/* Actions */}
      <div className="grid grid-cols-2 gap-2 pt-1">
        <button
          type="button"
          onClick={() => onSimulate(candidate)}
          className="py-2.5 px-3 rounded-lg bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs transition-colors shadow-sm flex items-center justify-center gap-1.5"
        >
          <Play className="w-3.5 h-3.5 fill-white" />
          <span>Simulate Deployment</span>
        </button>

        <button
          type="button"
          onClick={() => onAskAI(candidate)}
          className="py-2.5 px-3 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 text-xs font-semibold transition-colors flex items-center justify-center gap-1.5"
        >
          <Sparkles className="w-3.5 h-3.5 text-blue-400" />
          <span>Technical Summary</span>
        </button>
      </div>
    </div>
  );
}
