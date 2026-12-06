import React, { useState } from 'react';
import { 
  Zap, 
  MapPin, 
  TrendingUp, 
  ShieldCheck, 
  ArrowRight, 
  Compass, 
  Cpu, 
  BarChart3,
  Layers,
  CheckCircle2,
  Maximize2,
  BatteryCharging,
  Sliders,
  Thermometer,
  Activity,
  Globe
} from 'lucide-react';
import Badge from '../Common/Badge.jsx';
import MapEngine from '../Map/MapEngine.jsx';
import { CITIES_LIST, getCityData } from '../../data/cities.js';

export default function LandingPage({ onStartPlanning, onExploreDemo }) {
  const [previewCityId, setPreviewCityId] = useState('bengaluru');
  const [selectedStation, setSelectedStation] = useState(null);
  const [landingBaseMap, setLandingBaseMap] = useState('dark');
  const cityData = getCityData(previewCityId);

  return (
    <div className="min-h-screen bg-[#0b0f17] text-slate-100 flex flex-col selection:bg-blue-600/30 selection:text-blue-200">
      {/* Hero Section */}
      <section className="relative pt-12 pb-10 px-4 sm:px-6 lg:px-8 border-b border-slate-800">
        <div className="max-w-5xl mx-auto text-center space-y-5">
          {/* Top Category Badge */}
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-md bg-[#162032] border border-slate-700 text-slate-300 text-xs font-medium">
            <span className="w-2 h-2 rounded-full bg-blue-500" />
            <span>Transportation & Power Grid Management System</span>
          </div>

          {/* Main Title & Description */}
          <div className="space-y-3">
            <h1 className="text-3xl sm:text-5xl font-bold tracking-tight text-white leading-tight font-sans">
              Optimal EV Charging Placement & Grid Load Management
            </h1>
            <p className="text-sm sm:text-base text-slate-300 max-w-3xl mx-auto font-normal leading-relaxed">
              A comprehensive engineering platform for electric vehicle charging infrastructure: evaluating geospatial demand voids, managing dynamic multi-car power allocation, and tracking battery swapping operations.
            </p>
          </div>

          {/* Primary & Secondary Call to Actions */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
            <button
              onClick={onStartPlanning}
              className="w-full sm:w-auto px-6 py-3 rounded-lg bg-blue-600 hover:bg-blue-500 text-white font-semibold text-sm transition-colors flex items-center justify-center gap-2 cursor-pointer shadow-sm"
            >
              <Compass className="w-4 h-4" />
              <span>Open Planning Map</span>
              <ArrowRight className="w-4 h-4" />
            </button>

            <button
              onClick={onExploreDemo}
              className="w-full sm:w-auto px-6 py-3 rounded-lg bg-[#162032] hover:bg-slate-800 text-slate-200 border border-slate-700 font-semibold text-sm transition-colors flex items-center justify-center gap-2"
            >
              <Zap className="w-4 h-4 text-blue-400" />
              <span>Explore Bengaluru Benchmark</span>
            </button>
          </div>

          {/* Core Metric Highlights */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-5 max-w-4xl mx-auto">
            <div className="bg-[#111827] border border-slate-800 rounded-xl p-4 text-center">
              <div className="text-2xl sm:text-3xl font-mono font-bold text-white">+13.4%</div>
              <div className="text-[11px] text-slate-400 font-medium mt-1">Projected Coverage Lift</div>
            </div>

            <div className="bg-[#111827] border border-slate-800 rounded-xl p-4 text-center">
              <div className="text-2xl sm:text-3xl font-mono font-bold text-white">90 / 100</div>
              <div className="text-[11px] text-slate-400 font-medium mt-1">Benchmark Site Score</div>
            </div>

            <div className="bg-[#111827] border border-slate-800 rounded-xl p-4 text-center">
              <div className="text-2xl sm:text-3xl font-mono font-bold text-white">4 Bays</div>
              <div className="text-[11px] text-slate-400 font-medium mt-1">Dynamic Load Balancing</div>
            </div>

            <div className="bg-[#111827] border border-slate-800 rounded-xl p-4 text-center">
              <div className="text-2xl sm:text-3xl font-mono font-bold text-white">2.5 km</div>
              <div className="text-[11px] text-slate-400 font-medium mt-1">Service Coverage Radius</div>
            </div>
          </div>
        </div>
      </section>

      {/* LIVE INTERACTIVE MAP PREVIEW SECTION */}
      <section className="py-8 px-4 sm:px-6 lg:px-8 border-b border-slate-800 bg-[#0d131f]">
        <div className="max-w-6xl mx-auto space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-[#111827] border border-slate-800 p-4 rounded-xl">
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-mono font-bold text-slate-300 bg-slate-800 px-2 py-0.5 rounded border border-slate-700">
                  GEOSPATIAL OVERVIEW
                </span>
                <h3 className="text-base font-bold text-slate-100 flex items-center gap-1.5">
                  <MapPin className="w-4 h-4 text-blue-400" />
                  Metropolitan Charging Network & Candidate Sites
                </h3>
              </div>
              <p className="text-xs text-slate-400 mt-0.5">
                Inspect operational fast chargers, demand heatmaps, and recommended candidate placements in {cityData.name}.
              </p>
            </div>

            {/* City Switcher on Map */}
            <div className="flex items-center gap-2">
              <div className="flex bg-[#162032] p-1 rounded-lg border border-slate-700">
                {CITIES_LIST.map(c => (
                  <button
                    key={c.id}
                    onClick={() => setPreviewCityId(c.id)}
                    className={`px-3 py-1 text-xs font-semibold rounded-md transition-colors ${
                      previewCityId === c.id
                        ? 'bg-blue-600 text-white'
                        : 'text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    {c.name}
                  </button>
                ))}
              </div>

              <button
                onClick={onStartPlanning}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold text-xs border border-slate-700 transition-colors whitespace-nowrap"
              >
                <span>Full Map</span>
                <Maximize2 className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* The Leaflet Map Window */}
          <div className="relative w-full h-[460px] sm:h-[520px] rounded-xl overflow-hidden border border-slate-700/80 bg-[#0b0f17]">
            <MapEngine
              cityData={cityData}
              selectedStation={selectedStation}
              onSelectStation={(stn) => setSelectedStation(stn)}
              layers={{
                showExisting: true,
                showDemand: true,
                showGaps: true,
                showCandidates: true,
                showGrid: false,
                showRadius: true
              }}
              baseMap={landingBaseMap}
              onBaseMapChange={setLandingBaseMap}
              height="100%"
            />

            {/* Floating Quick Stats on Map */}
            <div className="absolute top-4 left-4 z-[400] bg-[#111827]/95 border border-slate-700 rounded-lg p-2.5 shadow-md text-xs space-y-1">
              <div className="flex items-center gap-2 text-blue-400 font-semibold">
                <span className="w-2 h-2 rounded-full bg-emerald-400 inline-block" aria-hidden="true" />
                <span>{cityData.existingStations?.length || 0} Operational Stations Mapped</span>
              </div>
              <div className="text-[11px] text-slate-400">
                <span>{cityData.candidateSites?.length || 0} Expansion Sites Evaluated</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 4 CORE ENGINEERING PILLARS */}
      <section className="py-12 px-4 sm:px-6 lg:px-8 border-b border-slate-800">
        <div className="max-w-5xl mx-auto space-y-8">
          <div className="text-center space-y-2">
            <h2 className="text-xl sm:text-2xl font-bold text-slate-100">
              System Modules & Engineering Architecture
            </h2>
            <p className="text-xs sm:text-sm text-slate-400 max-w-2xl mx-auto">
              Built as a complete hardware and software solution for electric vehicle charging and battery swapping networks.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Module 1: Optimal Placement Engine */}
            <div className="bg-[#111827] border border-slate-800 rounded-xl p-5 space-y-3">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-blue-950 border border-blue-800 flex items-center justify-center text-blue-400">
                  <MapPin className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-slate-100">1. Optimal Site Placement Engine</h3>
                  <span className="text-[10px] text-slate-400 font-mono">Geospatial Optimization</span>
                </div>
              </div>
              <p className="text-xs text-slate-300 leading-relaxed">
                Applies a greedy Maximal Covering Location Problem (MCLP) algorithm with spatial decay to recommend station locations based on traffic density, unserved coverage voids, and substation headroom.
              </p>
              <ul className="space-y-1.5 text-xs text-slate-400 pt-1 border-t border-slate-800/80">
                <li className="flex items-center gap-2">
                  <span className="text-blue-400">•</span> Eliminates charger clustering and network cannibalization.
                </li>
                <li className="flex items-center gap-2">
                  <span className="text-blue-400">•</span> Multi-layer Leaflet & Google Maps base layer views.
                </li>
              </ul>
            </div>

            {/* Module 2: Dynamic Multi-Car Power Distribution */}
            <div className="bg-[#111827] border border-slate-800 rounded-xl p-5 space-y-3">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-emerald-950 border border-emerald-800 flex items-center justify-center text-emerald-400">
                  <Zap className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-slate-100">2. Dynamic Power Distribution</h3>
                  <span className="text-[10px] text-slate-400 font-mono">Multi-Car Load Balancer</span>
                </div>
              </div>
              <p className="text-xs text-slate-300 leading-relaxed">
                Intelligently divides station power supply across multiple cars plugged in at once. Allocates higher power to depleted vehicles and safely throttles near-capacity cars to stay within transformer limits.
              </p>
              <ul className="space-y-1.5 text-xs text-slate-400 pt-1 border-t border-slate-800/80">
                <li className="flex items-center gap-2">
                  <span className="text-emerald-400">•</span> Shared feeder headroom allocation (e.g. 150 kW / 180 kW).
                </li>
                <li className="flex items-center gap-2">
                  <span className="text-emerald-400">•</span> Dynamic current (A) adjustment based on State of Charge.
                </li>
              </ul>
            </div>

            {/* Module 3: Battery Swapping Station (BSS) */}
            <div className="bg-[#111827] border border-slate-800 rounded-xl p-5 space-y-3">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-purple-950 border border-purple-800 flex items-center justify-center text-purple-400">
                  <BatteryCharging className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-slate-100">3. Battery Swapping Station (BSS)</h3>
                  <span className="text-[10px] text-slate-400 font-mono">Inventory & Probability Tracking</span>
                </div>
              </div>
              <p className="text-xs text-slate-300 leading-relaxed">
                Provides a dual-mode option for drivers: cable fast-charging or battery exchange. Tracks real-time battery rack stock (charged, charging, depleted) with arrival probability calculations.
              </p>
              <ul className="space-y-1.5 text-xs text-slate-400 pt-1 border-t border-slate-800/80">
                <li className="flex items-center gap-2">
                  <span className="text-purple-400">•</span> Live swap availability probability & estimated wait time.
                </li>
                <li className="flex items-center gap-2">
                  <span className="text-purple-400">•</span> 24-hour peak and busy hours occupancy forecast.
                </li>
              </ul>
            </div>

            {/* Module 4: IoT Hardware Telemetry & Safety Switch */}
            <div className="bg-[#111827] border border-slate-800 rounded-xl p-5 space-y-3">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-amber-950 border border-amber-800 flex items-center justify-center text-amber-400">
                  <Cpu className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-slate-100">4. IoT Sensor Telemetry & Safety</h3>
                  <span className="text-[10px] text-slate-400 font-mono">Hardware Integration</span>
                </div>
              </div>
              <p className="text-xs text-slate-300 leading-relaxed">
                Monitors temperature sensors, current meters, and potentiometer voltage controls with automatic circuit breakers to isolate distribution upon over-temperature or fault conditions.
              </p>
              <ul className="space-y-1.5 text-xs text-slate-400 pt-1 border-t border-slate-800/80">
                <li className="flex items-center gap-2">
                  <span className="text-amber-400">•</span> Potentiometer voltage simulation (200V - 480V).
                </li>
                <li className="flex items-center gap-2">
                  <span className="text-amber-400">•</span> Start, Stop, and Emergency Break circuit protection.
                </li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* Supported Metros Section */}
      <section className="py-10 px-4 sm:px-6 lg:px-8 bg-[#0d131f]">
        <div className="max-w-5xl mx-auto space-y-6">
          <div className="text-center">
            <h3 className="text-lg font-bold text-slate-100">Benchmarked Metro Networks</h3>
            <p className="text-xs text-slate-400 mt-1">Pre-configured with real geographic coordinates, road networks, and substation data</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {CITIES_LIST.map((city) => (
              <div
                key={city.id}
                className="bg-[#111827] border border-slate-800 rounded-xl p-4 flex flex-col justify-between space-y-3"
              >
                <div>
                  <div className="flex items-center justify-between">
                    <h4 className="text-sm font-bold text-slate-100">{city.name}</h4>
                    {city.isDemoPrimary && (
                      <span className="text-[10px] bg-blue-950 text-blue-300 font-semibold px-2 py-0.5 rounded border border-blue-800">
                        Primary Demo
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-slate-400 mt-1">{city.tagline}</p>
                </div>

                <div className="pt-2 border-t border-slate-800 text-xs space-y-1">
                  <div className="flex justify-between text-slate-400 text-[11px]">
                    <span>Key Corridor:</span>
                    <strong className="text-slate-200">{city.benchmarkCandidate}</strong>
                  </div>
                  <div className="flex justify-between text-slate-400 text-[11px]">
                    <span>Suitability:</span>
                    <span className="text-emerald-400 font-mono font-bold">{city.benchmarkScore}/100</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-6 px-4 sm:px-6 lg:px-8 border-t border-slate-800 text-center text-xs text-slate-500 bg-[#0b0f17]">
        <p>Smart EV Infrastructure & Grid Management System • College Mini Project</p>
      </footer>
    </div>
  );
}
