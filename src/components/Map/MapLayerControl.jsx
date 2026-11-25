import React from 'react';
import { Layers, Zap, Flame, ShieldAlert, Sparkles, Cpu, Radio, Map, Globe, Moon, Activity, Mountain, MapPin } from 'lucide-react';
import { MAP_PROVIDERS } from '../../data/mapProviders.js';

export default function MapLayerControl({
  layers,
  onToggleLayer,
  counts,
  baseMap = 'dark',
  onBaseMapChange
}) {
  const baseMapOptions = [
    { id: 'dark', label: 'Dark Matter', icon: Moon, color: 'text-slate-300' },
    { id: 'google_roadmap', label: 'Google Road', icon: Map, color: 'text-blue-400' },
    { id: 'google_hybrid', label: 'Google Satellite', icon: Globe, color: 'text-emerald-400' },
    { id: 'google_terrain', label: 'Google Terrain', icon: Mountain, color: 'text-amber-400' },
    { id: 'google_traffic', label: 'Live Traffic', icon: Activity, color: 'text-rose-400' },
  ];

  return (
    <div className="bg-[#111827] border border-slate-700 rounded-lg p-3 shadow-md text-xs w-64 space-y-3">
      {/* 1. Base Map Style Selector */}
      {onBaseMapChange && (
        <div className="pb-2.5 border-b border-slate-800">
          <div className="flex items-center gap-2 font-semibold text-slate-200 mb-2">
            <Globe className="w-4 h-4 text-blue-400" />
            <span>Map Provider</span>
          </div>

          <div className="grid grid-cols-2 gap-1.5">
            {baseMapOptions.map((opt) => {
              const Icon = opt.icon;
              const isSelected = baseMap === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => onBaseMapChange(opt.id)}
                  className={`flex items-center gap-1.5 p-1.5 rounded-md text-[11px] font-medium transition-colors text-left ${
                    isSelected
                      ? 'bg-slate-800 text-white border border-slate-600 shadow-sm'
                      : 'bg-[#0d131f] text-slate-400 hover:text-slate-200 hover:bg-slate-800 border border-transparent'
                  }`}
                >
                  <Icon className={`w-3.5 h-3.5 ${isSelected ? opt.color : 'text-slate-500'}`} />
                  <span className="truncate">{opt.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* 2. Map Intelligence Overlays */}
      <div>
        <div className="flex items-center gap-2 font-semibold text-slate-200 mb-2 pb-1.5 border-b border-slate-800">
          <Layers className="w-4 h-4 text-blue-400" />
          <span>Overlays & Corridors</span>
        </div>

        <div className="space-y-1.5">
          <label className="flex items-center justify-between p-1.5 rounded-md hover:bg-slate-800/60 cursor-pointer transition-colors">
            <div className="flex items-center gap-2 text-slate-300">
              <Zap className="w-3.5 h-3.5 text-blue-400" />
              <span>Existing Stations</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-[10px] text-slate-400 bg-slate-800 px-1.5 py-0.5 rounded font-mono">
                {counts.existing || 0}
              </span>
              <input
                type="checkbox"
                checked={layers.showExisting}
                onChange={() => onToggleLayer('showExisting')}
                className="accent-blue-600 rounded cursor-pointer"
              />
            </div>
          </label>

          <label className="flex items-center justify-between p-1.5 rounded-md hover:bg-slate-800/60 cursor-pointer transition-colors">
            <div className="flex items-center gap-2 text-slate-300">
              <Flame className="w-3.5 h-3.5 text-rose-400" />
              <span>Demand Heatmap</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-[10px] text-slate-400 bg-slate-800 px-1.5 py-0.5 rounded font-mono">
                {counts.demandZones || 0}
              </span>
              <input
                type="checkbox"
                checked={layers.showDemand}
                onChange={() => onToggleLayer('showDemand')}
                className="accent-blue-600 rounded cursor-pointer"
              />
            </div>
          </label>

          <label className="flex items-center justify-between p-1.5 rounded-md hover:bg-slate-800/60 cursor-pointer transition-colors">
            <div className="flex items-center gap-2 text-slate-300">
              <ShieldAlert className="w-3.5 h-3.5 text-amber-400" />
              <span>Coverage Gap Voids</span>
            </div>
            <div className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={layers.showGaps}
                onChange={() => onToggleLayer('showGaps')}
                className="accent-blue-600 rounded cursor-pointer"
              />
            </div>
          </label>

          <label className="flex items-center justify-between p-1.5 rounded-md hover:bg-slate-800/60 cursor-pointer transition-colors">
            <div className="flex items-center gap-2 text-slate-300">
              <MapPin className="w-3.5 h-3.5 text-blue-400" />
              <span>Candidate Sites</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-[10px] text-slate-400 bg-slate-800 px-1.5 py-0.5 rounded font-mono">
                {counts.candidates || 0}
              </span>
              <input
                type="checkbox"
                checked={layers.showCandidates}
                onChange={() => onToggleLayer('showCandidates')}
                className="accent-blue-600 rounded cursor-pointer"
              />
            </div>
          </label>

          <label className="flex items-center justify-between p-1.5 rounded-md hover:bg-slate-800/60 cursor-pointer transition-colors">
            <div className="flex items-center gap-2 text-slate-300">
              <Radio className="w-3.5 h-3.5 text-emerald-400" />
              <span>Coverage Radius (2.5km)</span>
            </div>
            <div className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={layers.showRadius}
                onChange={() => onToggleLayer('showRadius')}
                className="accent-blue-600 rounded cursor-pointer"
              />
            </div>
          </label>

          <label className="flex items-center justify-between p-1.5 rounded-md hover:bg-slate-800/60 cursor-pointer transition-colors">
            <div className="flex items-center gap-2 text-slate-300">
              <Cpu className="w-3.5 h-3.5 text-purple-400" />
              <span>Substations & Feeders</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-[10px] text-slate-400 bg-slate-800 px-1.5 py-0.5 rounded font-mono">
                {counts.grid || 0}
              </span>
              <input
                type="checkbox"
                checked={layers.showGrid}
                onChange={() => onToggleLayer('showGrid')}
                className="accent-blue-600 rounded cursor-pointer"
              />
            </div>
          </label>
        </div>
      </div>
    </div>
  );
}
