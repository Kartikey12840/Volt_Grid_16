import React from 'react';
import { Zap, Cpu } from 'lucide-react';

export default function MapLegend({ layers, hasOptimization }) {
  return (
    <div className="bg-[#111827] border border-slate-700 rounded-lg p-3 shadow-md text-[11px] text-slate-300 space-y-2">
      <div className="font-semibold text-slate-200 border-b border-slate-800 pb-1.5">Map Legend</div>
      
      {layers.showExisting && (
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 rounded-full bg-blue-500 border border-blue-400 flex items-center justify-center text-white">
            <Zap className="w-2.5 h-2.5" aria-hidden="true" />
          </div>
          <span>Operational Station</span>
        </div>
      )}

      {layers.showCandidates && (
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 rounded bg-blue-600 text-white font-bold flex items-center justify-center text-[9px]">#1</div>
          <span>Candidate Site ({hasOptimization ? 'Selected' : 'Ranked'})</span>
        </div>
      )}

      {layers.showDemand && (
        <div className="space-y-1">
          <div className="text-[10px] text-slate-400">Demand Intensity:</div>
          <div className="h-1.5 w-full rounded bg-gradient-to-r from-blue-500 via-amber-500 to-rose-500" />
          <div className="flex justify-between text-[9px] text-slate-500">
            <span>Moderate (70)</span>
            <span>Peak Demand (95+)</span>
          </div>
        </div>
      )}

      {layers.showGaps && (
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 rounded border border-dashed border-amber-400 bg-amber-500/20" />
          <span>High Demand Gap Zone</span>
        </div>
      )}

      {layers.showGrid && (
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 rounded bg-purple-600 text-white flex items-center justify-center">
            <Cpu className="w-2.5 h-2.5" aria-hidden="true" />
          </div>
          <span>Grid Substation</span>
        </div>
      )}
    </div>
  );
}
