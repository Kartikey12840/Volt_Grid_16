import React, { useState, useEffect } from 'react';
import { 
  Sparkles, 
  MapPin, 
  Search, 
  Sliders, 
  Layers, 
  Radio, 
  TrendingUp, 
  ShieldCheck, 
  RotateCcw,
  CheckCircle2,
  ChevronRight,
  Maximize2,
  Zap
} from 'lucide-react';
import MapEngine from '../Map/MapEngine.jsx';
import MapLayerControl from '../Map/MapLayerControl.jsx';
import MapLegend from '../Map/MapLegend.jsx';
import OptimizationControls from './OptimizationControls.jsx';
import OptimizationProgressModal from './OptimizationProgressModal.jsx';
import CandidateList from './CandidateList.jsx';
import ExistingStationsList from './ExistingStationsList.jsx';
import SiteDetailPanel from './SiteDetailPanel.jsx';
import WhatIfSimulator from '../Simulator/WhatIfSimulator.jsx';
import CandidateComparisonModal from '../Comparison/CandidateComparisonModal.jsx';
import AIAssistantDrawer from '../AI/AIAssistantDrawer.jsx';
import { runOptimization } from '../../utils/optimizer.js';
import { OBJECTIVES } from '../../data/types.js';

export default function PlanningDashboard({
  cityData,
  optimizationResult,
  setOptimizationResult,
  selectedCandidate,
  setSelectedCandidate,
  onSaveScenario,
  isAIOpen,
  setIsAIOpen,
  onOpenHardware
}) {
  // Navigation tabs inside right sidebar: 'recommendations' | 'stations' | 'details' | 'simulator'
  const [rightTab, setRightTab] = useState('recommendations');
  const [selectedStation, setSelectedStation] = useState(null);

  // Map layer states
  const [layers, setLayers] = useState({
    showExisting: true,
    showDemand: true,
    showGaps: true,
    showCandidates: true,
    showGrid: false,
    showRadius: true,
  });

  // Base Map provider state (google_roadmap | google_hybrid | google_traffic | dark)
  const [baseMap, setBaseMap] = useState('google_roadmap');

  // Optimization control states
  const [objectiveId, setObjectiveId] = useState('max_coverage');
  const [stationCount, setStationCount] = useState(3);
  const [isOptimizing, setIsOptimizing] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [compareList, setCompareList] = useState([]);
  const [isCompareOpen, setIsCompareOpen] = useState(false);
  const [customSimSelectedIds, setCustomSimSelectedIds] = useState([]);

  // Auto-select candidate & station if none selected
  useEffect(() => {
    if (cityData?.candidateSites?.length > 0 && !selectedCandidate) {
      setSelectedCandidate(cityData.candidateSites[0]);
    }
    if (cityData?.existingStations?.length > 0 && !selectedStation) {
      setSelectedStation(cityData.existingStations[0]);
    }
  }, [cityData]);

  // Handle Layer Toggle
  const handleToggleLayer = (layerKey) => {
    setLayers((prev) => ({ ...prev, [layerKey]: !prev[layerKey] }));
  };

  // Run Optimization Trigger
  const handleStartOptimization = () => {
    setIsOptimizing(true);
  };

  // Complete Optimization
  const handleOptimizationComplete = () => {
    setIsOptimizing(false);
    const result = runOptimization({
      cityData,
      objectiveId,
      stationCount
    });

    setOptimizationResult(result);
    if (result.selectedCandidates.length > 0) {
      setSelectedCandidate(result.selectedCandidates[0]);
    }
    setRightTab('recommendations');
  };

  // Reset back to benchmark demo
  const handleResetDemo = () => {
    setObjectiveId('max_coverage');
    setStationCount(3);
    const result = runOptimization({
      cityData,
      objectiveId: 'max_coverage',
      stationCount: 3
    });
    setOptimizationResult(result);
    if (result.selectedCandidates.length > 0) {
      setSelectedCandidate(result.selectedCandidates[0]);
    }
  };

  // Handle Search Filter for candidates
  const filteredCandidates = (optimizationResult?.allCandidatesScored || cityData.candidateSites).filter((c) =>
    c.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    c.city.toLowerCase().includes(searchQuery.toLowerCase())
  );

  // Toggle Compare Candidate
  const handleToggleCompare = (cand) => {
    setCompareList((prev) => {
      const exists = prev.some((c) => c.id === cand.id);
      if (exists) {
        return prev.filter((c) => c.id !== cand.id);
      } else {
        if (prev.length >= 3) return prev; // max 3
        return [...prev, cand];
      }
    });
  };

  const handleSimulateCandidate = (cand) => {
    setSelectedCandidate(cand);
    setRightTab('simulator');
  };

  const handleStationClick = (stn) => {
    setSelectedStation(stn);
    setRightTab('stations');
  };

  const counts = {
    existing: cityData.existingStations?.length || 0,
    demandZones: cityData.demandZones?.length || 0,
    candidates: cityData.candidateSites?.length || 0,
    grid: cityData.gridSubstations?.length || 0
  };

  return (
    <div className="relative flex-1 flex flex-col lg:flex-row h-full min-h-0 w-full overflow-hidden bg-dark-950">
      {/* 1. LEFT SIDEBAR: Controls & Map Layer Controls */}
      <aside className="w-full lg:w-80 xl:w-96 p-3 lg:p-4 overflow-y-auto space-y-4 border-r border-slate-800 bg-dark-900/60 backdrop-blur-md flex-shrink-0 z-10 h-full">
        {/* Search Bar */}
        <div className="relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search candidate locations..."
            className="w-full bg-dark-850 border border-slate-700/80 rounded-xl pl-9 pr-3 py-2 text-xs text-slate-100 placeholder-slate-500 focus:outline-none focus:border-emerald-500"
          />
        </div>

        {/* Quick Infrastructure Summary Widget */}
        <div className="bg-dark-850/80 border border-slate-800 p-3 rounded-xl flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-cyan-950 border border-cyan-800 flex items-center justify-center text-cyan-300 font-bold text-xs">
              <Zap className="w-3.5 h-3.5" aria-hidden="true" />
            </div>
            <div>
              <span className="text-[10px] uppercase font-bold text-slate-400 block">Existing Infrastructure</span>
              <span className="text-xs font-bold text-slate-200">{counts.existing} Chargers in {cityData.name}</span>
            </div>
          </div>
          <button
            onClick={() => setRightTab('stations')}
            className="text-[11px] font-bold text-cyan-400 hover:text-cyan-300 hover:underline transition-all"
          >
            View List →
          </button>
        </div>

        {/* Optimization Controls */}
        <OptimizationControls
          objectiveId={objectiveId}
          setObjectiveId={setObjectiveId}
          stationCount={stationCount}
          setStationCount={setStationCount}
          onRunOptimization={handleStartOptimization}
          isRunning={isOptimizing}
          cityData={cityData}
          onResetDemo={handleResetDemo}
        />

        {/* Floating Map Layer Toggles widget */}
        <MapLayerControl
          layers={layers}
          onToggleLayer={handleToggleLayer}
          counts={counts}
          baseMap={baseMap}
          onBaseMapChange={setBaseMap}
        />
      </aside>

      {/* 2. CENTER: Interactive Geospatial Leaflet Map */}
      <main className="flex-1 relative h-full w-full min-h-[450px] lg:min-h-0 bg-dark-950 overflow-hidden">
        <MapEngine
          cityData={cityData}
          selectedCandidate={selectedCandidate}
          onSelectCandidate={(cand) => {
            setSelectedCandidate(cand);
            setRightTab('details');
          }}
          selectedStation={selectedStation}
          onSelectStation={handleStationClick}
          optimizationResult={optimizationResult}
          layers={layers}
          baseMap={baseMap}
          onBaseMapChange={setBaseMap}
          customSelectedIds={customSimSelectedIds}
        />

        {/* Map Header Overlay Pill */}
        <div className="absolute top-4 left-4 z-[400] flex items-center gap-1.5 bg-dark-900/90 backdrop-blur-md border border-slate-700/70 rounded-xl px-2.5 py-1 shadow-xl text-xs text-slate-200">
          <MapPin className="w-3.5 h-3.5 text-blue-400" />
          <span className="font-bold text-xs">{cityData.name}</span>
          <span className="text-slate-500">•</span>
          <span className="text-slate-300 font-mono text-[11px] inline-flex items-center gap-1">
            <Zap className="w-3 h-3 text-cyan-400" aria-hidden="true" />
            {counts.existing}
          </span>
          <span className="text-slate-500">•</span>
          <span className="text-blue-400 font-mono text-[11px]">
            {optimizationResult ? `${optimizationResult.selectedCandidates.length} Rec` : `${counts.candidates} Cand`}
          </span>
        </div>

        {/* Floating Bottom Left Legend */}
        <div className="absolute bottom-6 left-4 z-[400] hidden sm:block max-w-xs">
          <MapLegend layers={layers} hasOptimization={!!optimizationResult} />
        </div>
      </main>

      {/* 3. RIGHT SIDEBAR: Information & Controls Panel */}
      <aside className="w-full lg:w-96 xl:w-[420px] p-3 lg:p-4 overflow-y-auto border-l border-slate-800 bg-[#111827] flex-shrink-0 z-10 space-y-3">
        {/* Right Tab Selector */}
        <div className="flex items-center gap-1 bg-[#0b0f17] p-1 rounded-lg border border-slate-800">
          <button
            onClick={() => setRightTab('recommendations')}
            className={`flex-1 py-1.5 text-[11px] font-semibold rounded-md transition-colors ${
              rightTab === 'recommendations'
                ? 'bg-slate-800 text-white border border-slate-700 shadow-sm'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            Candidates
          </button>
          <button
            onClick={() => setRightTab('stations')}
            className={`flex-1 py-1.5 text-[11px] font-semibold rounded-md transition-colors ${
              rightTab === 'stations'
                ? 'bg-slate-800 text-white border border-slate-700 shadow-sm'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            Chargers ({counts.existing})
          </button>
          <button
            onClick={() => setRightTab('details')}
            className={`flex-1 py-1.5 text-[11px] font-semibold rounded-md transition-colors ${
              rightTab === 'details'
                ? 'bg-slate-800 text-white border border-slate-700 shadow-sm'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            Site Details
          </button>
          <button
            onClick={() => setRightTab('simulator')}
            className={`flex-1 py-1.5 text-[11px] font-semibold rounded-md transition-colors ${
              rightTab === 'simulator'
                ? 'bg-slate-800 text-white border border-slate-700 shadow-sm'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            Simulator
          </button>
        </div>

        {/* Active Tab View */}
        {rightTab === 'recommendations' && (
          <CandidateList
            candidates={filteredCandidates}
            selectedCandidate={selectedCandidate}
            onSelectCandidate={(c) => {
              setSelectedCandidate(c);
              setRightTab('details');
            }}
            optimizationResult={optimizationResult}
            onSimulateCandidate={handleSimulateCandidate}
            onOpenCompare={() => setIsCompareOpen(true)}
            compareList={compareList}
            onToggleCompare={handleToggleCompare}
          />
        )}

        {rightTab === 'stations' && (
          <ExistingStationsList
            stations={cityData.existingStations || []}
            selectedStation={selectedStation}
            onSelectStation={(stn) => {
              setSelectedStation(stn);
            }}
            cityName={cityData.name}
            onOpenHardware={onOpenHardware}
          />
        )}

        {rightTab === 'details' && (
          <SiteDetailPanel
            candidate={selectedCandidate}
            cityData={cityData}
            objectiveId={objectiveId}
            onSimulate={handleSimulateCandidate}
            onAskAI={() => setIsAIOpen(true)}
            onOpenCompare={() => setIsCompareOpen(true)}
            isCompared={compareList.some(c => c.id === selectedCandidate?.id)}
            onToggleCompare={handleToggleCompare}
            onOpenHardware={onOpenHardware}
          />
        )}

        {rightTab === 'simulator' && (
          <WhatIfSimulator
            cityData={cityData}
            optimizationResult={optimizationResult}
            onApplySimulation={(selectedIds) => {
              setCustomSimSelectedIds(selectedIds);
            }}
            onSaveScenario={onSaveScenario}
          />
        )}
      </aside>

      {/* 4. MODALS & DRAWERS */}
      <OptimizationProgressModal
        isOpen={isOptimizing}
        onComplete={handleOptimizationComplete}
        cityData={cityData}
        objectiveName={OBJECTIVES[objectiveId]?.name || 'Maximum Coverage'}
        stationCount={stationCount}
      />

      <CandidateComparisonModal
        isOpen={isCompareOpen}
        onClose={() => setIsCompareOpen(false)}
        candidates={compareList}
      />

      <AIAssistantDrawer
        isOpen={isAIOpen}
        onClose={() => setIsAIOpen(false)}
        selectedCandidate={selectedCandidate}
        optimizationResult={optimizationResult}
        cityData={cityData}
      />
    </div>
  );
}
