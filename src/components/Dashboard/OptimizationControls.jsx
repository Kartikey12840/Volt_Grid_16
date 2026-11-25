import React from 'react';
import { Zap, ShieldCheck, Flame, Compass, Play, Sliders } from 'lucide-react';
import { OBJECTIVES } from '../../data/types.js';

export default function OptimizationControls({
  objectiveId,
  setObjectiveId,
  stationCount,
  setStationCount,
  onRunOptimization,
  isRunning,
  cityData,
  onResetDemo
}) {
  const objectiveList = Object.values(OBJECTIVES);

  const getObjectiveIcon = (id) => {
    switch (id) {
      case 'max_coverage': return <ShieldCheck className="w-4 h-4 text-blue-400" />;
      case 'max_utilization': return <Zap className="w-4 h-4 text-emerald-400" />;
      case 'balanced': return <Compass className="w-4 h-4 text-slate-300" />;
      case 'high_demand': return <Flame className="w-4 h-4 text-amber-400" />;
      default: return <Compass className="w-4 h-4 text-blue-400" />;
    }
  };

  return (
    <div className="bg-[#111827] border border-slate-800 rounded-xl p-4 shadow-sm flex flex-col space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between pb-3 border-b border-slate-800">
        <div>
          <span className="text-[10px] uppercase tracking-wider font-bold text-slate-400">Configuration</span>
          <h2 className="text-sm font-bold text-slate-100 flex items-center gap-1.5 mt-0.5">
            <Sliders className="w-4 h-4 text-blue-400" />
            Planning Objectives & Targets
          </h2>
        </div>
        <button
          type="button"
          onClick={onResetDemo}
          className="text-[11px] text-slate-400 hover:text-slate-200 transition-colors"
          title="Reset to default benchmark values"
        >
          Reset
        </button>
      </div>

      {/* Objective Cards */}
      <div className="space-y-2">
        <label className="text-xs font-medium text-slate-300">Target Strategy</label>
        <div className="grid grid-cols-1 gap-2">
          {objectiveList.map((obj) => {
            const isSelected = objectiveId === obj.id;
            return (
              <button
                key={obj.id}
                type="button"
                onClick={() => setObjectiveId(obj.id)}
                className={`w-full p-2.5 rounded-lg text-left transition-colors border ${
                  isSelected
                    ? 'bg-[#162032] border-blue-500 shadow-sm'
                    : 'bg-[#0d131f] border-slate-800 hover:border-slate-700 hover:bg-[#162032]'
                }`}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    {getObjectiveIcon(obj.id)}
                    <span className="text-xs font-semibold text-slate-100">{obj.name}</span>
                  </div>
                  {isSelected && (
                    <span className="text-[10px] font-bold text-blue-400 bg-blue-950/80 px-2 py-0.5 rounded border border-blue-800">
                      ACTIVE
                    </span>
                  )}
                </div>
                <p className="text-[11px] text-slate-400 mt-1 leading-snug">{obj.shortDesc}</p>
              </button>
            );
          })}
        </div>
      </div>

      {/* Stations to Add Selector */}
      <div className="space-y-2 pt-2 border-t border-slate-800">
        <div className="flex items-center justify-between">
          <label className="text-xs font-medium text-slate-300">Stations to Deploy</label>
          <span className="text-xs font-mono font-bold text-slate-200 bg-slate-800 px-2 py-0.5 rounded border border-slate-700">
            {stationCount} {stationCount === 1 ? 'Station' : 'Stations'}
          </span>
        </div>

        {/* Segmented Count Buttons */}
        <div className="grid grid-cols-5 gap-1.5">
          {[1, 2, 3, 5, 8].map((count) => (
            <button
              key={count}
              type="button"
              onClick={() => setStationCount(count)}
              className={`py-1.5 rounded-md text-xs font-mono font-bold transition-colors border ${
                stationCount === count
                  ? 'bg-blue-600 text-white border-blue-500'
                  : 'bg-[#0d131f] text-slate-300 border-slate-800 hover:bg-slate-800'
              }`}
            >
              {count}
            </button>
          ))}
        </div>
        <p className="text-[10px] text-slate-400">
          Sequentially maximizes marginal unserved demand capture while penalizing spatial overlap.
        </p>
      </div>

      {/* Run Optimization Primary CTA */}
      <button
        type="button"
        disabled={isRunning}
        onClick={onRunOptimization}
        className="w-full py-2.5 px-4 rounded-lg font-bold text-sm text-white bg-blue-600 hover:bg-blue-500 active:scale-[0.99] transition-colors flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50 shadow-sm"
      >
        <Play className="w-4 h-4 fill-white" />
        <span>Calculate Optimal Stations</span>
      </button>
    </div>
  );
}
