import React, { useState, useEffect, useMemo, useRef } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import {
  MapPin,
  Zap,
  Cpu,
  RefreshCw,
  Sliders,
  TrendingUp,
  ShieldCheck,
  Thermometer,
  Activity,
  AlertTriangle,
  Play,
  Square,
  Car,
  BatteryCharging,
  BatteryMedium,
  CheckCircle2,
  Clock,
  Download,
  Printer,
  ChevronRight,
  Info,
  Layers,
  BarChart3,
  Wifi,
  WifiOff,
  ExternalLink,
  Settings,
  Radio,
  Check,
  X,
  Sparkles
} from 'lucide-react';
import { CITIES_LIST, getCityData } from '../../data/cities.js';
import { runOptimization } from '../../utils/optimizer.js';
import { OBJECTIVES } from '../../data/types.js';
import { MAP_PROVIDERS } from '../../data/mapProviders.js';
import { getStationHardwareTelemetry, calculateDynamicPowerDistribution, DEFAULT_HOURLY_BUSYNESS } from '../../data/hardwareData.js';
import { downloadScenarioCSV, printScenarioReport } from '../../utils/export.js';
import {
  getThingsBoardConfig,
  saveThingsBoardConfig,
  fetchThingsBoardTelemetry,
  testThingsBoardConnection,
  generateMockHardwarePacket,
  DEFAULT_TB_CONFIG
} from '../../services/thingsboard.js';

export default function SimpleProjectDashboard() {
  // 1. Navigation Tab: 'map' | 'directory' | 'hardware' | 'swap' | 'balancer' | 'analytics'
  const [activeTab, setActiveTab] = useState('map');

  // 2. City & Optimization State
  const [currentCityId, setCurrentCityId] = useState('bengaluru');
  const [stationCount, setStationCount] = useState(3);
  const [objectiveId, setObjectiveId] = useState('max_coverage');
  const [selectedCandidateId, setSelectedCandidateId] = useState(null);
  const [selectedStationId, setSelectedStationId] = useState(null);
  const [baseMap, setBaseMap] = useState('google_roadmap');

  const cityData = useMemo(() => getCityData(currentCityId), [currentCityId]);

  // Run Optimization computation
  const optimizationResult = useMemo(() => {
    return runOptimization({
      cityData,
      objectiveId,
      stationCount
    });
  }, [cityData, objectiveId, stationCount]);

  const selectedCandidate = useMemo(() => {
    if (selectedCandidateId) {
      return cityData.candidateSites.find(c => c.id === selectedCandidateId) || cityData.candidateSites[0];
    }
    return optimizationResult.selectedCandidates[0] || cityData.candidateSites[0];
  }, [cityData, selectedCandidateId, optimizationResult]);

  // 3. Hardware Simulator State (IoT & Safety)
  const [systemStatus, setSystemStatus] = useState('ONLINE'); // 'ONLINE' | 'STOPPED' | 'TRIPPED'
  const [voltage, setVoltage] = useState(415);
  const [temperature, setTemperature] = useState(32.4);
  const [powerSupplyKw, setPowerSupplyKw] = useState(180);

  // 4. Multi-Car Balancer State
  const [cars, setCars] = useState([
    { id: 'car-1', name: 'Car #1 (Nexon EV)', batteryPct: 25, maxChargingKw: 60 },
    { id: 'car-2', name: 'Car #2 (MG ZS EV)', batteryPct: 62, maxChargingKw: 80 },
    { id: 'car-3', name: 'Car #3 (Ioniq 5)', batteryPct: 84, maxChargingKw: 120 }
  ]);

  const powerDistribution = useMemo(() => {
    if (systemStatus !== 'ONLINE') {
      return {
        totalPowerSupplyKw: powerSupplyKw,
        allocatedKw: 0,
        unallocatedKw: powerSupplyKw,
        gridLoadPct: 0,
        carAllocations: cars.map(c => ({ ...c, allocatedKw: 0, isThrottled: false, stage: 'OFFLINE' }))
      };
    }
    return calculateDynamicPowerDistribution(powerSupplyKw, cars);
  }, [powerSupplyKw, cars, systemStatus]);

  // Current calculation (Amps = Power kW * 1000 / Voltage)
  const currentAmps = useMemo(() => {
    if (systemStatus !== 'ONLINE' || voltage <= 0) return 0;
    return Math.round((powerDistribution.allocatedKw * 1000) / voltage);
  }, [powerDistribution.allocatedKw, voltage, systemStatus]);

  // 5. ThingsBoard IoT Telemetry State
  const [tbConfig, setTbConfig] = useState(getThingsBoardConfig);
  const [isLiveActive, setIsLiveActive] = useState(false);
  const [isTbModalOpen, setIsTbModalOpen] = useState(false);
  const [tbStatus, setTbStatus] = useState('IDLE'); // 'IDLE' | 'CONNECTING' | 'CONNECTED' | 'ERROR' | 'DEMO'
  const [tbLastUpdated, setTbLastUpdated] = useState(null);
  const [tbError, setTbError] = useState(null);
  const [tbRawPayload, setTbRawPayload] = useState(null);
  const [viewEmbedDashboard, setViewEmbedDashboard] = useState(false);

  // Modal form temporary state
  const [tempConfig, setTempConfig] = useState(tbConfig);
  const [testResult, setTestResult] = useState(null);
  const [isTesting, setIsTesting] = useState(false);

  // Live polling effect for ThingsBoard
  useEffect(() => {
    if (!isLiveActive) return;

    let isMounted = true;
    const poll = async () => {
      try {
        if (tbStatus === 'DEMO') {
          const mock = generateMockHardwarePacket({ voltage, temperature, power: powerSupplyKw });
          if (!isMounted) return;
          setVoltage(mock.voltage);
          setTemperature(mock.temperature);
          setTbRawPayload(mock.rawPayload);
          setTbLastUpdated(mock.timestamp);
          setTbError(null);
          return;
        }

        const data = await fetchThingsBoardTelemetry(tbConfig);
        if (!isMounted) return;
        setTbStatus('CONNECTED');
        setTbError(null);
        setTbLastUpdated(data.timestamp);
        setTbRawPayload(data.rawPayload);

        if (data.voltage !== null && !isNaN(data.voltage)) {
          setVoltage(data.voltage);
        }
        if (data.temperature !== null && !isNaN(data.temperature)) {
          setTemperature(data.temperature);
          if (data.temperature >= 60) {
            setSystemStatus('TRIPPED');
          }
        }
        if (data.power !== null && !isNaN(data.power)) {
          setPowerSupplyKw(data.power);
        }
        if (data.status) {
          setSystemStatus(data.status);
        }
      } catch (err) {
        if (!isMounted) return;
        setTbError(err.message || 'ThingsBoard connection error');
        setTbStatus('ERROR');
      }
    };

    poll();
    const interval = setInterval(poll, tbConfig.pollIntervalMs || 2500);

    return () => {
      isMounted = false;
      clearInterval(interval);
    };
  }, [isLiveActive, tbStatus, tbConfig, voltage, temperature, powerSupplyKw]);

  // 5. Leaflet Map Instance Ref
  const mapContainerRef = useRef(null);
  const mapInstanceRef = useRef(null);
  const baseTileLayerRef = useRef(null);
  const markersLayerRef = useRef(null);
  const [mapReady, setMapReady] = useState(0);

  // Initialize Map
  useEffect(() => {
    if (activeTab !== 'map' || !mapContainerRef.current) return;

    if (mapInstanceRef.current) {
      try {
        mapInstanceRef.current.remove();
      } catch (e) {}
      mapInstanceRef.current = null;
    }

    if (mapContainerRef.current._leaflet_id) {
      delete mapContainerRef.current._leaflet_id;
    }

    const map = L.map(mapContainerRef.current, {
      center: cityData.center,
      zoom: cityData.zoom,
      zoomControl: true,
      attributionControl: false
    });

    const provider = MAP_PROVIDERS[baseMap] || MAP_PROVIDERS.google_roadmap;
    baseTileLayerRef.current = L.tileLayer(provider.url, provider.options).addTo(map);
    markersLayerRef.current = L.layerGroup().addTo(map);

    mapInstanceRef.current = map;
    setMapReady(r => r + 1);

    const timer = setTimeout(() => {
      if (mapInstanceRef.current) mapInstanceRef.current.invalidateSize();
    }, 150);

    return () => {
      clearTimeout(timer);
      if (mapInstanceRef.current) {
        try {
          mapInstanceRef.current.remove();
        } catch (e) {}
        mapInstanceRef.current = null;
      }
    };
  }, [activeTab, cityData]);

  // Update base tiles on baseMap change
  useEffect(() => {
    if (!mapInstanceRef.current || !baseTileLayerRef.current) return;
    const provider = MAP_PROVIDERS[baseMap] || MAP_PROVIDERS.google_roadmap;
    baseTileLayerRef.current.setUrl(provider.url);
  }, [baseMap, mapReady]);

  // Update center on city change
  useEffect(() => {
    if (!mapInstanceRef.current) return;
    mapInstanceRef.current.flyTo(cityData.center, cityData.zoom, { duration: 1 });
  }, [cityData]);

  // Render Markers on Map
  useEffect(() => {
    if (!mapInstanceRef.current || !markersLayerRef.current) return;
    markersLayerRef.current.clearLayers();

    const selectedIds = optimizationResult.selectedCandidates.map(c => c.id);

    // 1. Existing Stations (Green Pins)
    cityData.existingStations.forEach(stn => {
      const isSelected = selectedStationId === stn.id;
      const iconHtml = `
        <div style="background-color: ${isSelected ? '#047857' : '#059669'}; color: white; width: 28px; height: 28px; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-weight: bold; font-size: 13px; border: 2px solid white; box-shadow: 0 2px 6px rgba(0,0,0,0.3);">
          ⚡
        </div>
      `;
      const icon = L.divIcon({ html: iconHtml, className: '', iconSize: [28, 28], iconAnchor: [14, 14] });
      const marker = L.marker([stn.lat, stn.lng], { icon });
      marker.bindPopup(`
        <div style="font-family: sans-serif; font-size: 12px; color: #1e293b; min-width: 180px;">
          <strong style="font-size: 13px; color: #047857;">Operational Station</strong><br/>
          <strong>${stn.name}</strong><br/>
          <span>Power: ${stn.power_kw} kW • ${stn.fast_plugs} Fast Plugs</span><br/>
          <span style="color: #64748b;">${stn.operator}</span>
        </div>
      `);
      marker.on('click', () => {
        setSelectedStationId(stn.id);
        setSelectedCandidateId(null);
      });
      marker.addTo(markersLayerRef.current);
    });

    // 2. Candidate Sites (Blue for Selected, Gray for Unselected)
    cityData.candidateSites.forEach(cand => {
      const isChosen = selectedIds.includes(cand.id);
      const chosenRank = selectedIds.indexOf(cand.id) + 1;
      const isFocus = selectedCandidate?.id === cand.id;

      const bgColor = isChosen ? (isFocus ? '#1d4ed8' : '#2563eb') : '#64748b';
      const border = isFocus ? '3px solid #fbbf24' : '2px solid white';
      const iconHtml = `
        <div style="background-color: ${bgColor}; color: white; min-width: 28px; height: 28px; padding: 0 4px; border-radius: 14px; display: flex; align-items: center; justify-content: center; font-weight: 800; font-size: 11px; border: ${border}; box-shadow: 0 2px 6px rgba(0,0,0,0.35);">
          ${isChosen ? `#${chosenRank}` : '•'}
        </div>
      `;
      const icon = L.divIcon({ html: iconHtml, className: '', iconSize: [28, 28], iconAnchor: [14, 14] });
      const marker = L.marker([cand.lat, cand.lng], { icon });

      marker.bindPopup(`
        <div style="font-family: sans-serif; font-size: 12px; color: #1e293b; min-width: 200px;">
          <strong style="font-size: 13px; color: ${isChosen ? '#2563eb' : '#475569'};">
            ${isChosen ? `Rank #${chosenRank} Recommended Location` : 'Candidate Expansion Site'}
          </strong><br/>
          <strong>${cand.name}</strong><br/>
          <span>Suitability Score: <strong>${cand.composite_score}/100</strong></span><br/>
          <span>Demand: ${cand.demand_score} • Coverage Lift: +${cand.estimated_coverage_lift}%</span><br/>
          <span style="color: #2563eb; font-weight: 600;">Suggested: ${cand.suggested_config || '4x 120kW Fast Hub'}</span>
        </div>
      `);

      marker.on('click', () => {
        setSelectedCandidateId(cand.id);
        setSelectedStationId(null);
      });
      marker.addTo(markersLayerRef.current);

      // Add Coverage circle for recommended stations
      if (isChosen) {
        L.circle([cand.lat, cand.lng], {
          radius: 2500,
          color: '#2563eb',
          weight: 1.5,
          fillColor: '#3b82f6',
          fillOpacity: 0.12
        }).addTo(markersLayerRef.current);
      }
    });

  }, [cityData, optimizationResult, selectedCandidate, selectedStationId, mapReady]);

  return (
    <div className="min-h-screen bg-[#f8fafc] text-slate-800 font-sans flex flex-col antialiased">
      {/* 1. CLEAN TOP HEADER */}
      <header className="bg-white/95 backdrop-blur-md border-b border-slate-200/80 sticky top-0 z-30 shadow-[0_1px_3px_rgba(0,0,0,0.03)]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3.5 flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-600 to-indigo-700 flex items-center justify-center text-white font-bold text-lg shadow-sm">
              ⚡
            </div>
            <div>
              <h1 className="text-base sm:text-lg font-bold text-slate-900 tracking-tight">
                EV Charging Infrastructure & Smart Grid Management System
              </h1>
              <p className="text-xs text-slate-500 font-medium">
                Geospatial Station Placement, Dynamic Power Balancing & Battery Swapping (BSS)
              </p>
            </div>
          </div>

          {/* City Selector */}
          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold text-slate-500">City:</span>
            <select
              value={currentCityId}
              onChange={(e) => setCurrentCityId(e.target.value)}
              className="bg-slate-50 border border-slate-200 hover:border-slate-300 text-slate-700 text-xs font-semibold rounded-lg px-3 py-1.5 focus:outline-none focus:ring-2 focus:ring-blue-500/20 cursor-pointer shadow-sm transition-colors"
            >
              {CITIES_LIST.map(city => (
                <option key={city.id} value={city.id}>
                  {city.name} ({city.candidateSites?.length || 8} Candidates, {city.existingStations?.length || 12} Existing)
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Navigation Tabs Bar */}
        <div className="bg-slate-100/70 border-t border-slate-200/70 px-4 sm:px-6">
          <div className="max-w-7xl mx-auto flex items-center gap-1.5 overflow-x-auto py-2 scrollbar-none">
            {[
              { id: 'map', label: '📍 Interactive Map & Placement', desc: 'Google Map & Station Budget' },
              { id: 'directory', label: '📋 All Locations Directory', desc: '8 Candidates & 12 Existing' },
              { id: 'hardware', label: '⚙️ IoT Hardware Telemetry', desc: 'Sensor & Emergency Cutoff' },
              { id: 'swap', label: '🔄 Battery Swapping (BSS)', desc: 'Inventory & Probability' },
              { id: 'balancer', label: '🚗 Dynamic Power Balancer', desc: 'Multi-Car Smart Sharing' },
              { id: 'analytics', label: '📊 Coverage & Reports', desc: 'Demographics & CSV' },
            ].map(tab => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`px-3.5 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all flex items-center gap-1.5 ${
                  activeTab === tab.id
                    ? 'bg-white text-blue-700 shadow-sm border border-slate-200/80 font-bold'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-white/60 font-semibold'
                }`}
              >
                <span>{tab.label}</span>
              </button>
            ))}
          </div>
        </div>
      </header>

      {/* 2. MAIN BODY CONTENT */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 sm:p-6 space-y-6">

        {/* ============================================================== */}
        {/* TAB 1: INTERACTIVE MAP & PLACEMENT OPTIMIZATION                */}
        {/* ============================================================== */}
        {activeTab === 'map' && (
          <div className="space-y-4">
            {/* Direct Answer & Explanation Box for the User's Doubt */}
            <div className="bg-gradient-to-r from-blue-50/90 via-sky-50/40 to-slate-50/80 border border-blue-200/70 rounded-2xl p-4 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="flex items-start gap-3">
                <div className="w-9 h-9 rounded-xl bg-blue-600 text-white flex items-center justify-center font-bold text-sm flex-shrink-0 mt-0.5 shadow-sm">
                  💡
                </div>
                <div>
                  <h3 className="text-sm font-bold text-blue-950">
                    Why did the map show only 3 stations? (Explanation)
                  </h3>
                  <p className="text-xs text-slate-600 leading-relaxed mt-0.5">
                    There is <strong>no problem</strong>! In EV planning, you define how many new stations you have the budget to build.
                    The algorithm evaluates <strong>all {cityData.candidateSites.length} candidate expansion locations</strong> across {cityData.name} and recommends the <strong>Top {stationCount}</strong> optimal sites.
                    You can change the number of stations below from 1 up to {cityData.candidateSites.length} at any time!
                  </p>
                </div>
              </div>

              {/* Station Count Selector Buttons */}
              <div className="flex items-center gap-1 bg-white/90 p-1 rounded-xl border border-blue-200/80 shadow-sm flex-shrink-0">
                <span className="text-xs font-bold text-slate-600 px-2">Set Budget:</span>
                {[1, 2, 3, 4, 5, 6, 7, 8].map(count => (
                  <button
                    key={count}
                    onClick={() => setStationCount(count)}
                    className={`w-7 h-7 rounded-lg font-bold text-xs transition-colors ${
                      stationCount === count
                        ? 'bg-blue-600 text-white shadow-sm'
                        : 'text-slate-600 hover:bg-slate-100 hover:text-blue-700'
                    }`}
                  >
                    {count}
                  </button>
                ))}
              </div>
            </div>

            {/* Controls Bar */}
            <div className="bg-white border border-slate-200/90 rounded-2xl p-3.5 shadow-sm flex flex-wrap items-center justify-between gap-3 text-xs">
              <div className="flex items-center gap-2">
                <span className="font-bold text-slate-700">Optimization Goal:</span>
                <select
                  value={objectiveId}
                  onChange={(e) => setObjectiveId(e.target.value)}
                  className="bg-slate-50 border border-slate-200 hover:border-slate-300 rounded-lg px-3 py-1.5 font-semibold text-slate-700 cursor-pointer transition-colors shadow-sm"
                >
                  <option value="max_coverage">Maximize Network Coverage (Fill Coverage Voids)</option>
                  <option value="high_demand">Serve Highest EV Demand Corridors</option>
                  <option value="grid_capacity">High Grid Substation Headroom</option>
                  <option value="balanced">Balanced Multi-Criteria Evaluation</option>
                </select>
              </div>

              {/* Map Provider Selector */}
              <div className="flex items-center gap-1 bg-slate-100/80 p-1 rounded-xl border border-slate-200/80">
                <span className="text-[11px] font-bold text-slate-500 px-1.5">Map View:</span>
                <button
                  onClick={() => setBaseMap('google_roadmap')}
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition-all ${baseMap === 'google_roadmap' ? 'bg-white text-blue-700 shadow-sm' : 'text-slate-600 hover:text-slate-900'}`}
                >
                  🗺️ Google Road
                </button>
                <button
                  onClick={() => setBaseMap('google_hybrid')}
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition-all ${baseMap === 'google_hybrid' ? 'bg-white text-blue-700 shadow-sm' : 'text-slate-600 hover:text-slate-900'}`}
                >
                  🛰️ Satellite
                </button>
                <button
                  onClick={() => setBaseMap('google_traffic')}
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition-all ${baseMap === 'google_traffic' ? 'bg-rose-600 text-white shadow-sm' : 'text-slate-600 hover:text-slate-900'}`}
                >
                  🚦 Traffic
                </button>
                <button
                  onClick={() => setBaseMap('dark')}
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition-all ${baseMap === 'dark' ? 'bg-white text-blue-700 shadow-sm' : 'text-slate-600 hover:text-slate-900'}`}
                >
                  🌙 Dark
                </button>
              </div>

              {/* Legend Summary */}
              <div className="flex items-center gap-3 text-slate-600 text-[11px]">
                <span className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-blue-600 inline-block shadow-sm" />
                  <strong>Top {stationCount} Recommended</strong>
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-slate-400 inline-block" />
                  <span>Other Candidates</span>
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-600 inline-block shadow-sm" />
                  <span>{cityData.existingStations.length} Operational</span>
                </span>
              </div>
            </div>

            {/* The Google Map Container */}
            <div className="bg-white border border-slate-200/90 rounded-2xl overflow-hidden shadow-sm relative h-[530px]">
              <div ref={mapContainerRef} className="w-full h-full" />
            </div>

            {/* Recommended Stations Summary Cards Grid */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {optimizationResult.selectedCandidates.map((cand, idx) => (
                <div
                  key={cand.id}
                  onClick={() => setSelectedCandidateId(cand.id)}
                  className={`p-4 rounded-2xl border transition-all cursor-pointer ${
                    selectedCandidate?.id === cand.id
                      ? 'bg-gradient-to-b from-blue-50/60 to-white border-2 border-blue-500 shadow-md ring-2 ring-blue-500/10'
                      : 'bg-white border-slate-200/90 hover:border-slate-300 hover:shadow-sm'
                  }`}
                >
                  <div className="flex items-center justify-between mb-2">
                    <span className="bg-blue-600 text-white text-[10px] font-bold tracking-wider uppercase px-2.5 py-0.5 rounded-full shadow-sm">
                      Rank #{idx + 1} Selected
                    </span>
                    <span className="text-xs font-mono font-bold text-blue-700 bg-blue-50 px-2.5 py-0.5 rounded-full border border-blue-200/70">
                      Score: {cand.composite_score}/100
                    </span>
                  </div>
                  <h4 className="text-sm font-bold text-slate-900">{cand.name}</h4>
                  <p className="text-xs text-slate-500 mt-1">{cand.address || cand.zone}</p>
                  
                  <div className="mt-3 pt-3 border-t border-slate-100 grid grid-cols-2 gap-2 text-[11px]">
                    <div>
                      <span className="text-slate-400 block text-[10px]">Coverage Gain</span>
                      <strong className="text-emerald-700 font-bold">+{cand.estimated_coverage_lift}% Lift</strong>
                    </div>
                    <div>
                      <span className="text-slate-400 block text-[10px]">Fast Plugs</span>
                      <strong className="text-slate-800 font-semibold">{cand.suggested_config || '4x 120kW DC'}</strong>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ============================================================== */}
        {/* TAB 2: ALL LOCATIONS DIRECTORY (8 CANDIDATES + 12 EXISTING)     */}
        {/* ============================================================== */}
        {activeTab === 'directory' && (
          <div className="space-y-6">
            {/* Candidate Expansion Locations Table */}
            <div className="bg-white border border-slate-200/90 rounded-2xl p-5 shadow-sm space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                <div>
                  <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                    <MapPin className="w-5 h-5 text-blue-600" />
                    Candidate Expansion Locations ({cityData.candidateSites.length} Sites Ranked)
                  </h3>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Evaluated across Population Density, Road Accessibility, Charging Gap, and Grid Headroom
                  </p>
                </div>
                <span className="text-xs bg-blue-50 text-blue-700 font-bold px-3 py-1 rounded-full border border-blue-100 shadow-sm">
                  Target Selection: Top {stationCount}
                </span>
              </div>

              <div className="overflow-x-auto rounded-xl border border-slate-100">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-50/90 text-slate-500 font-bold text-[10px] tracking-wider uppercase border-b border-slate-200/80">
                    <tr>
                      <th className="p-3.5">Rank / Status</th>
                      <th className="p-3.5">Location Name</th>
                      <th className="p-3.5">Demand Index</th>
                      <th className="p-3.5">Coverage Gap</th>
                      <th className="p-3.5">Grid Headroom</th>
                      <th className="p-3.5">Composite Score</th>
                      <th className="p-3.5">Suggested Config</th>
                      <th className="p-3.5 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {cityData.candidateSites.map((cand, idx) => {
                      const isChosen = idx < stationCount;
                      return (
                        <tr key={cand.id} className={isChosen ? 'bg-blue-50/30 hover:bg-blue-50/60 transition-colors' : 'hover:bg-slate-50/80 transition-colors'}>
                          <td className="p-3.5 font-semibold">
                            {isChosen ? (
                              <span className="inline-flex items-center gap-1 bg-blue-600 text-white font-bold px-2.5 py-0.5 rounded-full text-[11px] shadow-sm">
                                <CheckCircle2 className="w-3 h-3" />
                                Recommended #{idx + 1}
                              </span>
                            ) : (
                              <span className="text-slate-400 font-mono text-[11px]">Rank #{idx + 1}</span>
                            )}
                          </td>
                          <td className="p-3.5 font-bold text-slate-900">{cand.name}</td>
                          <td className="p-3.5 font-mono font-medium text-slate-700">{cand.demand_score}/100</td>
                          <td className="p-3.5 font-mono font-medium text-slate-700">{cand.coverage_gap_score}/100</td>
                          <td className="p-3.5 font-mono font-medium text-slate-700">{cand.grid_fit_score || cand.grid_score || 86}/100</td>
                          <td className="p-3.5 font-mono font-bold text-blue-600">{cand.composite_score}/100</td>
                          <td className="p-3.5 text-slate-600 font-medium">{cand.suggested_config || '4x 120kW DC Fast'}</td>
                          <td className="p-3.5 text-right">
                            <button
                              onClick={() => {
                                setSelectedCandidateId(cand.id);
                                setActiveTab('map');
                              }}
                              className="px-3 py-1 bg-blue-50 hover:bg-blue-600 hover:text-white text-blue-700 rounded-lg font-bold text-[11px] transition-colors shadow-sm"
                            >
                              View on Map →
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Operational Stations Directory Table */}
            <div className="bg-white border border-slate-200/90 rounded-2xl p-5 shadow-sm space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                <div>
                  <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                    <Zap className="w-5 h-5 text-emerald-600" />
                    Operational Charging Stations Directory ({cityData.existingStations.length} Active Hubs)
                  </h3>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Currently active public and private charging stations across {cityData.name}
                  </p>
                </div>
                <span className="text-xs bg-emerald-50 text-emerald-700 font-bold px-3 py-1 rounded-full border border-emerald-100 shadow-sm">
                  {cityData.existingStations.reduce((acc, s) => acc + (s.ports || s.fast_plugs || 4), 0)} Total Charging Ports
                </span>
              </div>

              <div className="overflow-x-auto rounded-xl border border-slate-100">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-50/90 text-slate-500 font-bold text-[10px] tracking-wider uppercase border-b border-slate-200/80">
                    <tr>
                      <th className="p-3.5">#</th>
                      <th className="p-3.5">Station Name</th>
                      <th className="p-3.5">Operator</th>
                      <th className="p-3.5">Charging Ports</th>
                      <th className="p-3.5">Max Power</th>
                      <th className="p-3.5">Charger Specification</th>
                      <th className="p-3.5">Operational Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {cityData.existingStations.map((stn, idx) => (
                      <tr key={stn.id} className="hover:bg-slate-50/80 transition-colors">
                        <td className="p-3.5 font-mono text-slate-400">{idx + 1}</td>
                        <td className="p-3.5 font-bold text-slate-900">{stn.name}</td>
                        <td className="p-3.5 text-slate-600 font-medium">{stn.operator}</td>
                        <td className="p-3.5 font-mono font-bold text-slate-800">{stn.ports || stn.fast_plugs || 4} Ports</td>
                        <td className="p-3.5 font-mono font-bold text-emerald-600">{stn.power_kw} kW</td>
                        <td className="p-3.5 text-slate-500">{stn.charger_type || stn.connectors?.join(', ') || 'DC Fast (CCS2)'}</td>
                        <td className="p-3.5">
                          <span className="inline-flex items-center gap-1 bg-emerald-50 text-emerald-700 font-bold px-2.5 py-0.5 rounded-full text-[11px] border border-emerald-100">
                            ● Active 24/7
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* ============================================================== */}
        {/* TAB 3: IOT HARDWARE SENSORS, THINGSBOARD & EMERGENCY BREAKER   */}
        {/* ============================================================== */}
        {activeTab === 'hardware' && (
          <div className="space-y-6">
            <div className="bg-white border border-slate-200/90 rounded-2xl p-5 shadow-sm space-y-5">
              {/* Header and Controls */}
              <div className="flex flex-col md:flex-row md:items-center justify-between pb-4 border-b border-slate-100 gap-3">
                <div>
                  <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                    <Cpu className="w-5 h-5 text-blue-600" />
                    Station IoT Hardware Telemetry & Remote Breaker
                  </h3>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Live telemetry from ThingsBoard IoT platform (Potentiometer Voltage, Current Sensor, Temperature, and Cutoff Relay)
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {/* System Circuit Status Badge */}
                  <span className={`px-3 py-1 rounded-full text-xs font-bold shadow-sm ${
                    systemStatus === 'ONLINE' ? 'bg-emerald-50 text-emerald-800 border border-emerald-200' :
                    systemStatus === 'STOPPED' ? 'bg-amber-50 text-amber-800 border border-amber-200' :
                    'bg-rose-50 text-rose-800 border border-rose-200 animate-pulse'
                  }`}>
                    System: {systemStatus}
                  </span>

                  {/* ThingsBoard Connection Toggle */}
                  {!isLiveActive ? (
                    <button
                      onClick={() => {
                        setIsLiveActive(true);
                        setTbStatus(tbConfig.token || tbConfig.deviceId ? 'CONNECTING' : 'DEMO');
                      }}
                      className="px-3.5 py-1.5 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold rounded-xl shadow-sm flex items-center gap-1.5 transition-all"
                    >
                      <Wifi className="w-3.5 h-3.5" />
                      Connect ThingsBoard
                    </button>
                  ) : (
                    <button
                      onClick={() => {
                        setIsLiveActive(false);
                        setTbStatus('IDLE');
                      }}
                      className="px-3 py-1.5 bg-slate-200 hover:bg-slate-300 text-slate-700 text-xs font-semibold rounded-xl flex items-center gap-1.5 transition-all"
                    >
                      <WifiOff className="w-3.5 h-3.5" />
                      Disconnect Feed
                    </button>
                  )}

                  {/* Settings Modal Button */}
                  <button
                    onClick={() => {
                      setTempConfig({ ...tbConfig });
                      setTestResult(null);
                      setIsTbModalOpen(true);
                    }}
                    className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 border border-slate-200/90 text-slate-700 text-xs font-semibold rounded-xl flex items-center gap-1.5 transition-all"
                  >
                    <Settings className="w-3.5 h-3.5" />
                    Configure
                  </button>

                  {/* Toggle Embedded Dashboard if URL configured */}
                  {tbConfig.dashboardUrl && (
                    <button
                      onClick={() => setViewEmbedDashboard(!viewEmbedDashboard)}
                      className={`px-3 py-1.5 text-xs font-semibold rounded-xl border flex items-center gap-1.5 transition-all ${
                        viewEmbedDashboard
                          ? 'bg-purple-600 text-white border-purple-600 shadow-sm'
                          : 'bg-purple-50 hover:bg-purple-100 text-purple-700 border-purple-200'
                      }`}
                    >
                      <ExternalLink className="w-3.5 h-3.5" />
                      {viewEmbedDashboard ? 'Hide Dashboard' : 'View ThingsBoard Dashboard'}
                    </button>
                  )}
                </div>
              </div>

              {/* Status Banner */}
              {isLiveActive && tbStatus === 'CONNECTED' && (
                <div className="bg-emerald-50/80 border border-emerald-200/80 rounded-xl p-3.5 text-xs text-emerald-900 flex flex-col md:flex-row items-start md:items-center justify-between gap-2 shadow-sm">
                  <div className="flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-ping" />
                    <span className="font-bold">LIVE HARDWARE CONNECTED:</span>
                    <span>Host: {tbConfig.host}</span>
                    <span className="text-emerald-700">| Last Synced: {tbLastUpdated || 'Streaming...'}</span>
                  </div>
                  {tbRawPayload && (
                    <div className="bg-white/80 border border-emerald-200 px-2.5 py-1 rounded-lg font-mono text-[11px] text-emerald-800">
                      Payload: {JSON.stringify(tbRawPayload).slice(0, 70)}...
                    </div>
                  )}
                </div>
              )}

              {isLiveActive && tbStatus === 'DEMO' && (
                <div className="bg-purple-50/80 border border-purple-200/80 rounded-xl p-3.5 text-xs text-purple-900 flex flex-col md:flex-row items-start md:items-center justify-between gap-2 shadow-sm">
                  <div className="flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-purple-600 animate-spin" />
                    <span className="font-bold">DEMO HARDWARE STREAM ACTIVE:</span>
                    <span>Simulating live potentiometer & temperature sensor fluctuations every 2.5s</span>
                  </div>
                  <button
                    onClick={() => {
                      setTempConfig({ ...tbConfig });
                      setTestResult(null);
                      setIsTbModalOpen(true);
                    }}
                    className="font-bold underline hover:text-purple-700"
                  >
                    Enter Real Hardware Credentials &rarr;
                  </button>
                </div>
              )}

              {isLiveActive && tbStatus === 'ERROR' && (
                <div className="bg-rose-50 border border-rose-200 rounded-xl p-3.5 text-xs text-rose-900 flex flex-col md:flex-row items-start md:items-center justify-between gap-2 shadow-sm">
                  <div className="flex items-center gap-2">
                    <AlertTriangle className="w-4 h-4 text-rose-600 flex-shrink-0" />
                    <span><strong>Connection Error:</strong> {tbError || 'Could not reach ThingsBoard device'}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => {
                        setTempConfig({ ...tbConfig });
                        setTestResult(null);
                        setIsTbModalOpen(true);
                      }}
                      className="px-2.5 py-1 bg-rose-600 hover:bg-rose-700 text-white rounded-lg font-bold"
                    >
                      Fix Settings
                    </button>
                    <button
                      onClick={() => setTbStatus('DEMO')}
                      className="px-2.5 py-1 bg-white hover:bg-rose-50 border border-rose-300 text-rose-800 rounded-lg font-bold"
                    >
                      Switch to Demo Mode
                    </button>
                  </div>
                </div>
              )}

              {!isLiveActive && (
                <div className="bg-slate-50 border border-slate-200/80 rounded-xl p-3.5 text-xs text-slate-600 flex flex-col md:flex-row items-start md:items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <Info className="w-4 h-4 text-blue-600 flex-shrink-0" />
                    <span>
                      <strong>Manual Simulation Mode:</strong> Adjust the sliders below or click <strong>Connect ThingsBoard</strong> to stream live telemetry from your physical hardware setup.
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => {
                        setIsLiveActive(true);
                        setTbStatus('DEMO');
                      }}
                      className="px-2.5 py-1 bg-purple-100 hover:bg-purple-200 text-purple-800 font-bold rounded-lg transition-colors flex items-center gap-1"
                    >
                      <Sparkles className="w-3 h-3" />
                      Try Demo Live Stream
                    </button>
                    <button
                      onClick={() => {
                        setTempConfig({ ...tbConfig });
                        setTestResult(null);
                        setIsTbModalOpen(true);
                      }}
                      className="px-2.5 py-1 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-lg transition-colors flex items-center gap-1"
                    >
                      <Settings className="w-3 h-3" />
                      Setup Hardware
                    </button>
                  </div>
                </div>
              )}

              {/* Embedded ThingsBoard Dashboard if toggled */}
              {viewEmbedDashboard && tbConfig.dashboardUrl && (
                <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200/90 space-y-3">
                  <div className="flex items-center justify-between">
                    <h4 className="text-xs font-bold text-slate-800 flex items-center gap-2">
                      <ExternalLink className="w-4 h-4 text-purple-600" />
                      Embedded ThingsBoard IoT Platform
                    </h4>
                    <a
                      href={tbConfig.dashboardUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-xs text-blue-600 hover:underline flex items-center gap-1"
                    >
                      Open in Full Browser Tab <ExternalLink className="w-3 h-3" />
                    </a>
                  </div>
                  <iframe
                    src={tbConfig.dashboardUrl}
                    title="ThingsBoard Dashboard"
                    className="w-full h-[550px] rounded-xl border border-slate-200 shadow-sm bg-white"
                  />
                </div>
              )}

              {/* Hardware Dials Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {/* 1. Potentiometer Voltage */}
                <div className="bg-slate-50/80 p-4 rounded-2xl border border-slate-200/80 space-y-2.5">
                  <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
                    <span className="flex items-center gap-1.5">
                      Potentiometer Voltage
                      {isLiveActive && tbStatus === 'CONNECTED' && (
                        <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" title="Live Synced" />
                      )}
                    </span>
                    <Sliders className="w-4 h-4 text-blue-600" />
                  </div>
                  <div className="text-2xl font-mono font-bold text-slate-900 flex items-baseline gap-2">
                    <span>{systemStatus === 'ONLINE' ? `${voltage} V` : '0 V'}</span>
                    {isLiveActive && (
                      <span className="text-[10px] font-sans font-bold text-emerald-600 bg-emerald-50 px-1.5 py-0.5 rounded border border-emerald-200">
                        Hardware
                      </span>
                    )}
                  </div>
                  <input
                    type="range"
                    min="200"
                    max="480"
                    step="5"
                    value={voltage}
                    disabled={isLiveActive || systemStatus !== 'ONLINE'}
                    onChange={(e) => setVoltage(+e.target.value)}
                    className="w-full accent-blue-600 cursor-pointer disabled:opacity-60"
                  />
                  <div className="flex justify-between text-[10px] text-slate-400 font-mono">
                    <span>200V</span>
                    <span>{isLiveActive ? 'Live Sensor' : '400V Nominal'}</span>
                    <span>480V Max</span>
                  </div>
                </div>

                {/* 2. Current Meter */}
                <div className="bg-slate-50/80 p-4 rounded-2xl border border-slate-200/80 space-y-2.5">
                  <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
                    <span className="flex items-center gap-1.5">
                      Current Meter (Load)
                      {isLiveActive && tbStatus === 'CONNECTED' && (
                        <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" title="Live Synced" />
                      )}
                    </span>
                    <Activity className="w-4 h-4 text-emerald-600" />
                  </div>
                  <div className="text-2xl font-mono font-bold text-emerald-700 flex items-baseline gap-2">
                    <span>{currentAmps} A</span>
                    {isLiveActive && (
                      <span className="text-[10px] font-sans font-bold text-emerald-600 bg-emerald-50 px-1.5 py-0.5 rounded border border-emerald-200">
                        Hardware
                      </span>
                    )}
                  </div>
                  <div className="w-full bg-slate-200/80 h-2 rounded-full overflow-hidden">
                    <div
                      className="bg-emerald-600 h-full rounded-full transition-all"
                      style={{ width: `${Math.min(100, (currentAmps / 400) * 100)}%` }}
                    />
                  </div>
                  <p className="text-[10px] text-slate-500">
                    Active DC current drawn across all vehicles
                  </p>
                </div>

                {/* 3. Temperature Sensor */}
                <div className="bg-slate-50/80 p-4 rounded-2xl border border-slate-200/80 space-y-2.5">
                  <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
                    <span className="flex items-center gap-1.5">
                      Temperature Sensor
                      {isLiveActive && tbStatus === 'CONNECTED' && (
                        <span className="w-2 h-2 rounded-full bg-amber-500 animate-pulse" title="Live Synced" />
                      )}
                    </span>
                    <Thermometer className="w-4 h-4 text-amber-600" />
                  </div>
                  <div className="text-2xl font-mono font-bold text-amber-700 flex items-baseline gap-2">
                    <span>{temperature}°C</span>
                    {isLiveActive && (
                      <span className="text-[10px] font-sans font-bold text-amber-600 bg-amber-50 px-1.5 py-0.5 rounded border border-amber-200">
                        Hardware
                      </span>
                    )}
                  </div>
                  <input
                    type="range"
                    min="20"
                    max="70"
                    step="0.5"
                    value={temperature}
                    disabled={isLiveActive}
                    onChange={(e) => {
                      const newTemp = +e.target.value;
                      setTemperature(newTemp);
                      if (newTemp >= 60) {
                        setSystemStatus('TRIPPED');
                      }
                    }}
                    className="w-full accent-amber-600 cursor-pointer disabled:opacity-60"
                  />
                  <div className="flex justify-between text-[10px] text-slate-400 font-mono">
                    <span>20°C</span>
                    <span>48°C Warn</span>
                    <span className="text-rose-600 font-bold">60°C Cutoff</span>
                  </div>
                </div>

                {/* 4. Big Power Supply Capacity */}
                <div className="bg-slate-50/80 p-4 rounded-2xl border border-slate-200/80 space-y-2.5">
                  <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
                    <span>Main Grid Supply</span>
                    <Zap className="w-4 h-4 text-purple-600" />
                  </div>
                  <div className="text-2xl font-mono font-bold text-purple-700">
                    {powerSupplyKw} kW
                  </div>
                  <div className="flex items-center gap-1.5 pt-1">
                    {[120, 180, 240, 300].map(kw => (
                      <button
                        key={kw}
                        onClick={() => setPowerSupplyKw(kw)}
                        className={`flex-1 py-1 text-[11px] font-bold rounded-lg transition-colors ${
                          powerSupplyKw === kw ? 'bg-purple-600 text-white shadow-sm' : 'bg-slate-200/70 text-slate-700 hover:bg-slate-200'
                        }`}
                      >
                        {kw}k
                      </button>
                    ))}
                  </div>
                  <p className="text-[10px] text-slate-500">
                    Transformer / Grid feeder capacity
                  </p>
                </div>
              </div>

              {/* Hardware Circuit Breaker Switches */}
              <div className="bg-slate-50/90 p-4 rounded-2xl border border-slate-200/80 flex flex-col sm:flex-row items-center justify-between gap-4">
                <div>
                  <h4 className="text-xs font-bold text-slate-900">
                    Physical Power Distribution Breaker & Emergency Stop
                  </h4>
                  <p className="text-[11px] text-slate-500 mt-0.5">
                    Start, stop, or immediately trip voltage/current distribution across all chargers and swap bays
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setSystemStatus('ONLINE')}
                    disabled={systemStatus === 'ONLINE'}
                    className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 disabled:opacity-40 text-white font-bold text-xs rounded-xl transition-all shadow-sm"
                  >
                    ▶ START
                  </button>

                  <button
                    onClick={() => setSystemStatus('STOPPED')}
                    disabled={systemStatus === 'STOPPED'}
                    className="px-4 py-2 bg-amber-500 hover:bg-amber-400 disabled:opacity-40 text-white font-bold text-xs rounded-xl transition-all shadow-sm"
                  >
                    ⏹ STOP
                  </button>

                  <button
                    onClick={() => setSystemStatus('TRIPPED')}
                    disabled={systemStatus === 'TRIPPED'}
                    className="px-4 py-2 bg-rose-600 hover:bg-rose-500 disabled:opacity-40 text-white font-bold text-xs rounded-xl transition-all shadow-sm"
                  >
                    🛑 EMERGENCY CUTOFF
                  </button>
                </div>
              </div>

              {/* Hardware Connection Quick Guide */}
              <div className="bg-blue-50/50 border border-blue-200/70 rounded-2xl p-4 text-xs text-slate-700 space-y-2">
                <div className="flex items-center gap-2 font-bold text-blue-900">
                  <Radio className="w-4 h-4 text-blue-600" />
                  Connecting Your Physical Hardware (ESP32 / Arduino / Raspberry Pi) to ThingsBoard:
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3 pt-1 text-[11px]">
                  <div className="bg-white/80 p-2.5 rounded-xl border border-blue-100">
                    <strong className="block text-slate-900 font-semibold mb-1">1. Firmware HTTP POST</strong>
                    Send JSON to ThingsBoard endpoint:
                    <code className="block bg-slate-100 p-1 rounded font-mono text-[10px] mt-1 text-slate-800">
                      POST /api/v1/YOUR_TOKEN/telemetry
                    </code>
                  </div>
                  <div className="bg-white/80 p-2.5 rounded-xl border border-blue-100">
                    <strong className="block text-slate-900 font-semibold mb-1">2. JSON Payload Keys</strong>
                    Include sensor keys in body:
                    <code className="block bg-slate-100 p-1 rounded font-mono text-[10px] mt-1 text-slate-800">
                      &#123;&quot;voltage&quot;:415, &quot;temperature&quot;:32.5, &quot;current&quot;:40&#125;
                    </code>
                  </div>
                  <div className="bg-white/80 p-2.5 rounded-xl border border-blue-100">
                    <strong className="block text-slate-900 font-semibold mb-1">3. Live Dashboard Link</strong>
                    Click <strong>Configure</strong> above, enter your Device Token or Public Dashboard URL, and your meters update automatically!
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ============================================================== */}
        {/* TAB 4: BATTERY SWAPPING STATION (BSS) INVENTORY & PROBABILITY   */}
        {/* ============================================================== */}
        {activeTab === 'swap' && (
          <div className="space-y-6">
            <div className="bg-white border border-slate-200/90 rounded-2xl p-5 shadow-sm space-y-5">
              <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                <div>
                  <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                    <RefreshCw className="w-5 h-5 text-blue-600" />
                    Battery Swapping Station (BSS) Inventory & Availability
                  </h3>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Tracks charged, partially charged, and discharged packs; calculates real-time swap probability
                  </p>
                </div>

                <div className="text-right">
                  <span className="text-[10px] uppercase font-bold text-slate-400 block tracking-wider">Swap Probability</span>
                  <span className="text-lg font-mono font-bold text-emerald-600">92% (High Availability)</span>
                </div>
              </div>

              {/* Status Summary Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="bg-emerald-50/80 border border-emerald-200/80 p-4 rounded-2xl text-center shadow-sm">
                  <span className="text-xs font-bold text-emerald-800 block">Fully Charged Packs</span>
                  <span className="text-3xl font-mono font-bold text-emerald-700 mt-1 block">14 Packs</span>
                  <span className="text-[11px] text-emerald-600 font-medium">Ready for immediate swap (&lt; 3 mins)</span>
                </div>

                <div className="bg-amber-50/80 border border-amber-200/80 p-4 rounded-2xl text-center shadow-sm">
                  <span className="text-xs font-bold text-amber-800 block">Currently Recharging</span>
                  <span className="text-3xl font-mono font-bold text-amber-700 mt-1 block">4 Packs</span>
                  <span className="text-[11px] text-amber-600 font-medium">Recharging at 4.5kW standard rate</span>
                </div>

                <div className="bg-rose-50/80 border border-rose-200/80 p-4 rounded-2xl text-center shadow-sm">
                  <span className="text-xs font-bold text-rose-800 block">Discharged / Empty</span>
                  <span className="text-3xl font-mono font-bold text-rose-700 mt-1 block">2 Packs</span>
                  <span className="text-[11px] text-rose-600 font-medium">Queued for charging cycle</span>
                </div>
              </div>

              {/* Visual Battery Rack Simulation */}
              <div className="bg-slate-50/80 p-4 rounded-2xl border border-slate-200/80 space-y-2">
                <div className="flex items-center justify-between text-xs font-bold text-slate-700">
                  <span>20-Slot Modular Battery Swapping Rack</span>
                  <span className="text-slate-500 font-normal">Green = Ready • Yellow = Recharging • Red = Empty</span>
                </div>

                <div className="grid grid-cols-5 sm:grid-cols-10 gap-2 pt-2">
                  {Array.from({ length: 20 }).map((_, idx) => {
                    const status = idx < 14 ? 'charged' : idx < 18 ? 'charging' : 'empty';
                    return (
                      <div
                        key={idx}
                        className={`p-2 rounded-xl border text-center font-mono text-[10px] font-bold shadow-xs ${
                          status === 'charged' ? 'bg-emerald-100/80 border-emerald-300 text-emerald-800' :
                          status === 'charging' ? 'bg-amber-100/80 border-amber-300 text-amber-800 animate-pulse' :
                          'bg-rose-100/80 border-rose-300 text-rose-800'
                        }`}
                      >
                        <BatteryCharging className="w-4 h-4 mx-auto mb-1" />
                        <span>#{idx + 1}</span>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Station Busyness & Peak Hours */}
              <div className="bg-slate-50/80 p-4 rounded-2xl border border-slate-200/80 space-y-2">
                <div className="flex items-center justify-between text-xs font-bold text-slate-700">
                  <span className="flex items-center gap-1.5">
                    <Clock className="w-4 h-4 text-blue-600" />
                    24-Hour Station Busy / Peak Times Curve
                  </span>
                  <span className="text-blue-700 font-semibold">Peak Rush: 08:00–10:00 & 17:00–20:00</span>
                </div>

                <div className="flex items-end gap-1 h-28 pt-4">
                  {DEFAULT_HOURLY_BUSYNESS.map((item, idx) => (
                    <div key={idx} className="flex-1 flex flex-col items-center gap-1 group relative">
                      <div
                        className={`w-full rounded-t-md transition-all ${
                          item.busyPct > 80 ? 'bg-rose-500' : item.busyPct > 50 ? 'bg-amber-500' : 'bg-blue-500'
                        }`}
                        style={{ height: `${item.busyPct}%` }}
                      />
                      <span className="text-[9px] text-slate-400 rotate-45 origin-left pt-1 font-mono">
                        {item.hour.split(':')[0]}h
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ============================================================== */}
        {/* TAB 5: MULTI-VEHICLE DYNAMIC POWER BALANCING DEMO              */}
        {/* ============================================================== */}
        {activeTab === 'balancer' && (
          <div className="space-y-6">
            <div className="bg-white border border-slate-200/90 rounded-2xl p-5 shadow-sm space-y-5">
              <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                <div>
                  <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                    <Car className="w-5 h-5 text-blue-600" />
                    Multi-Vehicle Dynamic Power Balancing Algorithm
                  </h3>
                  <p className="text-xs text-slate-500 mt-0.5">
                    When multiple EVs arrive at the station, available supply ({powerSupplyKw} kW) is dynamically allocated based on battery State of Charge (SoC)
                  </p>
                </div>

                <div className="text-right">
                  <span className="text-[10px] uppercase font-bold text-slate-400 block tracking-wider">Total Grid Load</span>
                  <span className="text-lg font-mono font-bold text-blue-600">
                    {powerDistribution.allocatedKw} / {powerSupplyKw} kW ({powerDistribution.gridLoadPct}%)
                  </span>
                </div>
              </div>

              {/* 3 Active Plugged-in Vehicles */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {cars.map((car, idx) => {
                  const alloc = powerDistribution.carAllocations.find(a => a.id === car.id);
                  return (
                    <div key={car.id} className="bg-slate-50/80 border border-slate-200/80 hover:border-slate-300 rounded-2xl p-4 space-y-3 transition-all">
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-slate-900 text-xs flex items-center gap-1.5">
                          <Car className="w-4 h-4 text-blue-600" />
                          {car.name}
                        </span>
                        <span className="text-xs font-mono font-bold bg-blue-100 text-blue-800 px-2 py-0.5 rounded-full">
                          Bay #{idx + 1}
                        </span>
                      </div>

                      {/* Battery State of Charge Slider */}
                      <div>
                        <div className="flex justify-between text-xs font-semibold text-slate-600 mb-1">
                          <span>Battery State (SoC):</span>
                          <strong className="text-blue-700 font-mono">{car.batteryPct}%</strong>
                        </div>
                        <input
                          type="range"
                          min="5"
                          max="95"
                          step="1"
                          value={car.batteryPct}
                          onChange={(e) => {
                            const newPct = +e.target.value;
                            setCars(prev => prev.map(c => c.id === car.id ? { ...c, batteryPct: newPct } : c));
                          }}
                          className="w-full accent-blue-600 cursor-pointer"
                        />
                      </div>

                      {/* Allocated Power Result */}
                      <div className="bg-white p-3 rounded-xl border border-blue-100 space-y-1 shadow-sm">
                        <span className="text-[11px] text-slate-500 font-medium block">Dynamically Allocated Power:</span>
                        <div className="text-2xl font-mono font-bold text-blue-600">
                          {alloc?.allocatedKw || 0} kW
                        </div>
                        <p className="text-[10px] text-slate-400">
                          {car.batteryPct < 80
                            ? 'Fast Constant-Current (CC) Stage: High Priority'
                            : 'Trickle Constant-Voltage (CV) Stage: Tapered'}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Explanation of the Algorithm */}
              <div className="bg-gradient-to-r from-blue-50/90 via-sky-50/50 to-indigo-50/40 border border-blue-200/80 p-4 rounded-2xl text-xs text-blue-950 space-y-1 shadow-sm">
                <strong className="block font-bold">How Dynamic Multi-Vehicle Power Sharing Works:</strong>
                <p className="leading-relaxed text-slate-600">
                  Vehicles with lower battery percentage (e.g. 25%) need high constant-current fast charging and receive higher power allocation.
                  As a car approaches 80%+, the onboard Battery Management System (BMS) tapers current draw, allowing the system to automatically shift surplus power to vehicles with lower charge.
                  Total power never exceeds the main {powerSupplyKw} kW power supply capacity.
                </p>
              </div>
            </div>
          </div>
        )}

        {/* ============================================================== */}
        {/* TAB 6: NETWORK IMPACT ANALYTICS & EXPORT REPORT                */}
        {/* ============================================================== */}
        {activeTab === 'analytics' && (
          <div className="space-y-6">
            <div className="bg-white border border-slate-200/90 rounded-2xl p-5 shadow-sm space-y-5">
              <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                <div>
                  <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                    <BarChart3 className="w-5 h-5 text-blue-600" />
                    City Infrastructure Impact & Project Report
                  </h3>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Modeled network expansion results for {cityData.name} under {optimizationResult.objectiveName} objective
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => downloadScenarioCSV(optimizationResult, cityData)}
                    className="flex items-center gap-1.5 px-3.5 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold rounded-xl border border-slate-300/80 transition-colors shadow-sm"
                  >
                    <Download className="w-4 h-4" />
                    <span>Download CSV</span>
                  </button>

                  <button
                    onClick={() => printScenarioReport(optimizationResult, cityData)}
                    className="flex items-center gap-1.5 px-3.5 py-2 bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold rounded-xl shadow-sm transition-colors"
                  >
                    <Printer className="w-4 h-4" />
                    <span>Print PDF Report</span>
                  </button>
                </div>
              </div>

              {/* KPI Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
                <div className="bg-slate-50/80 p-4 rounded-2xl border border-slate-200/80 text-center hover:bg-slate-50 transition-colors">
                  <span className="text-xs font-semibold text-slate-500 block">Network Coverage</span>
                  <div className="text-2xl font-mono font-bold text-slate-900 mt-1">
                    {optimizationResult.metrics.after.coverage}%
                  </div>
                  <span className="text-xs font-bold text-emerald-600">
                    +{optimizationResult.metrics.impact.coverageLift}% Lift
                  </span>
                </div>

                <div className="bg-slate-50/80 p-4 rounded-2xl border border-slate-200/80 text-center hover:bg-slate-50 transition-colors">
                  <span className="text-xs font-semibold text-slate-500 block">Demand Served</span>
                  <div className="text-2xl font-mono font-bold text-slate-900 mt-1">
                    {optimizationResult.metrics.after.demandServed}%
                  </div>
                  <span className="text-xs font-bold text-blue-600">
                    +{optimizationResult.metrics.impact.additionalDemandServedPct}% Captured
                  </span>
                </div>

                <div className="bg-slate-50/80 p-4 rounded-2xl border border-slate-200/80 text-center hover:bg-slate-50 transition-colors">
                  <span className="text-xs font-semibold text-slate-500 block">Target Fast Plugs</span>
                  <div className="text-2xl font-mono font-bold text-slate-900 mt-1">
                    {optimizationResult.metrics.impact.totalNewFastPlugs} Plugs
                  </div>
                  <span className="text-xs text-slate-500">120kW+ Dual Gun DC</span>
                </div>

                <div className="bg-slate-50/80 p-4 rounded-2xl border border-slate-200/80 text-center hover:bg-slate-50 transition-colors">
                  <span className="text-xs font-semibold text-slate-500 block">Estimated Daily Sessions</span>
                  <div className="text-2xl font-mono font-bold text-slate-900 mt-1">
                    ~{Math.round(stationCount * 38)} Sessions
                  </div>
                  <span className="text-xs text-slate-500">Across {stationCount} new stations</span>
                </div>
              </div>
            </div>
          </div>
        )}

      {/* ============================================================== */}
      {/* THINGSBOARD CONFIGURATION MODAL DIALOG                         */}
      {/* ============================================================== */}
      {isTbModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm animate-fade-in">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-slate-200 space-y-5 max-h-[90vh] overflow-y-auto">
            {/* Modal Header */}
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <div className="p-2 bg-blue-50 text-blue-600 rounded-xl">
                  <Radio className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-slate-900">ThingsBoard IoT Configuration</h3>
                  <p className="text-xs text-slate-500">Connect your physical hardware project telemetry</p>
                </div>
              </div>
              <button
                onClick={() => setIsTbModalOpen(false)}
                className="p-1.5 text-slate-400 hover:text-slate-600 rounded-lg hover:bg-slate-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Connection Mode Tabs */}
            <div className="flex gap-1.5 p-1 bg-slate-100/80 rounded-xl">
              <button
                onClick={() => setTempConfig({ ...tempConfig, connectionType: 'token' })}
                className={`flex-1 py-1.5 text-xs font-bold rounded-lg transition-all ${
                  tempConfig.connectionType === 'token'
                    ? 'bg-white text-blue-700 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Device Token (Direct)
              </button>
              <button
                onClick={() => setTempConfig({ ...tempConfig, connectionType: 'deviceId' })}
                className={`flex-1 py-1.5 text-xs font-bold rounded-lg transition-all ${
                  tempConfig.connectionType === 'deviceId'
                    ? 'bg-white text-blue-700 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Device ID & REST
              </button>
              <button
                onClick={() => setTempConfig({ ...tempConfig, connectionType: 'dashboard' })}
                className={`flex-1 py-1.5 text-xs font-bold rounded-lg transition-all ${
                  tempConfig.connectionType === 'dashboard'
                    ? 'bg-white text-blue-700 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Public Dashboard
              </button>
            </div>

            {/* Inputs based on Connection Mode */}
            <div className="space-y-3.5">
              {/* Host URL */}
              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1">
                  ThingsBoard Host URL
                </label>
                <input
                  type="text"
                  value={tempConfig.host || 'https://thingsboard.cloud'}
                  onChange={(e) => setTempConfig({ ...tempConfig, host: e.target.value })}
                  placeholder="https://thingsboard.cloud or http://localhost:8080"
                  className="w-full px-3 py-2 text-xs border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 font-mono"
                />
                <span className="text-[10px] text-slate-400 mt-1 block">
                  Default is official ThingsBoard Cloud: <code>https://thingsboard.cloud</code>
                </span>
              </div>

              {/* Mode A: Device Access Token */}
              {tempConfig.connectionType === 'token' && (
                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1">
                    Device Access Token
                  </label>
                  <input
                    type="text"
                    value={tempConfig.token || ''}
                    onChange={(e) => setTempConfig({ ...tempConfig, token: e.target.value })}
                    placeholder="e.g. A1_TEST_TOKEN_xyz123"
                    className="w-full px-3 py-2 text-xs border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 font-mono"
                  />
                  <span className="text-[10px] text-slate-400 mt-1 block">
                    Found on your ThingsBoard console under <strong>Devices &rarr; Your Device &rarr; Copy Access Token</strong>
                  </span>
                </div>
              )}

              {/* Mode B: Device UUID */}
              {tempConfig.connectionType === 'deviceId' && (
                <>
                  <div>
                    <label className="text-xs font-bold text-slate-700 block mb-1">
                      Device UUID (Device ID)
                    </label>
                    <input
                      type="text"
                      value={tempConfig.deviceId || ''}
                      onChange={(e) => setTempConfig({ ...tempConfig, deviceId: e.target.value })}
                      placeholder="e.g. 78a9c2b0-8c2f-11ef-93a8-..."
                      className="w-full px-3 py-2 text-xs border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 font-mono"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-bold text-slate-700 block mb-1">
                      User JWT Token (Optional if device is public)
                    </label>
                    <input
                      type="password"
                      value={tempConfig.token || ''}
                      onChange={(e) => setTempConfig({ ...tempConfig, token: e.target.value })}
                      placeholder="Bearer token or leave blank"
                      className="w-full px-3 py-2 text-xs border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 font-mono"
                    />
                  </div>
                </>
              )}

              {/* Mode C: Public Dashboard Embed */}
              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1">
                  ThingsBoard Public Dashboard URL (Optional)
                </label>
                <input
                  type="text"
                  value={tempConfig.dashboardUrl || ''}
                  onChange={(e) => setTempConfig({ ...tempConfig, dashboardUrl: e.target.value })}
                  placeholder="https://thingsboard.cloud/dashboard/...?publicId=..."
                  className="w-full px-3 py-2 text-xs border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 font-mono"
                />
                <span className="text-[10px] text-slate-400 mt-1 block">
                  Allows viewing your full ThingsBoard live dashboard directly embedded on this page!
                </span>
              </div>

              {/* Sensor Keys Mapping */}
              <div className="pt-2 border-t border-slate-100">
                <details className="text-xs group">
                  <summary className="font-bold text-slate-700 cursor-pointer hover:text-blue-600 flex items-center justify-between">
                    <span>Hardware Sensor Key Mappings</span>
                    <span className="text-[10px] text-slate-400 font-normal">Click to customize</span>
                  </summary>
                  <div className="grid grid-cols-2 gap-2 mt-2 pt-2">
                    <div>
                      <label className="text-[10px] text-slate-500 block">Voltage Key</label>
                      <input
                        type="text"
                        value={tempConfig.keys?.voltage || 'voltage'}
                        onChange={(e) => setTempConfig({
                          ...tempConfig,
                          keys: { ...(tempConfig.keys || {}), voltage: e.target.value }
                        })}
                        className="w-full px-2 py-1 text-xs border border-slate-200 rounded font-mono"
                      />
                    </div>
                    <div>
                      <label className="text-[10px] text-slate-500 block">Current Key</label>
                      <input
                        type="text"
                        value={tempConfig.keys?.current || 'current'}
                        onChange={(e) => setTempConfig({
                          ...tempConfig,
                          keys: { ...(tempConfig.keys || {}), current: e.target.value }
                        })}
                        className="w-full px-2 py-1 text-xs border border-slate-200 rounded font-mono"
                      />
                    </div>
                    <div>
                      <label className="text-[10px] text-slate-500 block">Temperature Key</label>
                      <input
                        type="text"
                        value={tempConfig.keys?.temperature || 'temperature'}
                        onChange={(e) => setTempConfig({
                          ...tempConfig,
                          keys: { ...(tempConfig.keys || {}), temperature: e.target.value }
                        })}
                        className="w-full px-2 py-1 text-xs border border-slate-200 rounded font-mono"
                      />
                    </div>
                    <div>
                      <label className="text-[10px] text-slate-500 block">Relay/Breaker Key</label>
                      <input
                        type="text"
                        value={tempConfig.keys?.status || 'status'}
                        onChange={(e) => setTempConfig({
                          ...tempConfig,
                          keys: { ...(tempConfig.keys || {}), status: e.target.value }
                        })}
                        className="w-full px-2 py-1 text-xs border border-slate-200 rounded font-mono"
                      />
                    </div>
                  </div>
                </details>
              </div>

              {/* Diagnostic Test Output */}
              {testResult && (
                <div className={`p-3 rounded-xl border text-xs ${
                  testResult.success
                    ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                    : 'bg-rose-50 border-rose-200 text-rose-900'
                }`}>
                  <div className="font-bold flex items-center gap-1.5">
                    {testResult.success ? <Check className="w-4 h-4 text-emerald-600" /> : <X className="w-4 h-4 text-rose-600" />}
                    {testResult.message}
                  </div>
                  {testResult.sampleData && (
                    <pre className="mt-1.5 p-2 bg-white/80 rounded border border-emerald-200 text-[10px] font-mono overflow-x-auto">
                      {JSON.stringify(testResult.sampleData, null, 2)}
                    </pre>
                  )}
                </div>
              )}
            </div>

            {/* Modal Actions */}
            <div className="pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2">
              <button
                type="button"
                disabled={isTesting}
                onClick={async () => {
                  setIsTesting(true);
                  setTestResult(null);
                  const res = await testThingsBoardConnection(tempConfig);
                  setIsTesting(false);
                  setTestResult(res);
                }}
                className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold rounded-xl flex items-center gap-1.5"
              >
                {isTesting ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <Radio className="w-3.5 h-3.5" />}
                {isTesting ? 'Testing...' : 'Test Connection'}
              </button>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setIsLiveActive(true);
                    setTbStatus('DEMO');
                    setIsTbModalOpen(false);
                  }}
                  className="px-3 py-1.5 bg-purple-50 hover:bg-purple-100 text-purple-700 border border-purple-200 text-xs font-bold rounded-xl"
                >
                  Run Demo Stream
                </button>
                <button
                  type="button"
                  onClick={() => {
                    saveThingsBoardConfig(tempConfig);
                    setTbConfig(tempConfig);
                    setIsLiveActive(true);
                    setTbStatus('CONNECTING');
                    setIsTbModalOpen(false);
                  }}
                  className="px-4 py-1.5 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold rounded-xl shadow-sm"
                >
                  Save & Connect
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      </main>
    </div>
  );
}
