import React, { useEffect, useRef } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { MAP_PROVIDERS, getGoogleMapsUrl } from '../../data/mapProviders.js';
import { escapeHtml } from '../../utils/sanitize.js';

// Fix Leaflet default icon issues in bundlers
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
});

export default function MapEngine({
  cityData,
  selectedCandidate,
  onSelectCandidate,
  selectedStation,
  onSelectStation,
  optimizationResult,
  layers = {
    showExisting: true,
    showDemand: true,
    showGaps: true,
    showCandidates: true,
    showGrid: false,
    showRadius: true,
  },
  baseMap = 'google_roadmap',
  onBaseMapChange,
  customSelectedIds = [],
  interactive = true,
  height = '100%'
}) {
  const mapContainerRef = useRef(null);
  const mapInstanceRef = useRef(null);
  const baseTileLayerRef = useRef(null);
  const stationMarkersRef = useRef({});
  const candidateMarkersRef = useRef({});
  const layerGroupsRef = useRef({
    existing: null,
    demand: null,
    gaps: null,
    candidates: null,
    grid: null,
    radius: null
  });

  // 1. Initialize Map
  useEffect(() => {
    if (!mapContainerRef.current) return;

    if (!mapInstanceRef.current) {
      if (mapContainerRef.current._leaflet_id) {
        delete mapContainerRef.current._leaflet_id;
      }
      const map = L.map(mapContainerRef.current, {
        center: cityData.center,
        zoom: cityData.zoom,
        zoomControl: false,
        attributionControl: true,
        scrollWheelZoom: interactive,
        dragging: interactive,
        touchZoom: interactive
      });

      // Initialize base tile layer from map provider config with automatic OSM fallback
      const initialProvider = MAP_PROVIDERS[baseMap] || MAP_PROVIDERS.dark;
      const layer = L.tileLayer(initialProvider.url, initialProvider.options).addTo(map);
      let tileErrorCount = 0;
      layer.on('tileerror', () => {
        tileErrorCount += 1;
        if (tileErrorCount >= 3 && baseMap !== 'osm') {
          if (onBaseMapChange) {
            onBaseMapChange('osm');
          } else {
            const osm = MAP_PROVIDERS.osm;
            if (baseTileLayerRef.current) map.removeLayer(baseTileLayerRef.current);
            baseTileLayerRef.current = L.tileLayer(osm.url, osm.options).addTo(map);
            baseTileLayerRef.current.bringToBack();
          }
        }
      });
      baseTileLayerRef.current = layer;

      if (interactive) {
        L.control.zoom({ position: 'bottomright' }).addTo(map);
      }

      // Create LayerGroups
      layerGroupsRef.current.demand = L.layerGroup().addTo(map);
      layerGroupsRef.current.gaps = L.layerGroup().addTo(map);
      layerGroupsRef.current.radius = L.layerGroup().addTo(map);
      layerGroupsRef.current.existing = L.layerGroup().addTo(map);
      layerGroupsRef.current.grid = L.layerGroup().addTo(map);
      layerGroupsRef.current.candidates = L.layerGroup().addTo(map);

      mapInstanceRef.current = map;

      // Handle Resize smoothly
      const timer = setInterval(() => {
        if (mapInstanceRef.current) {
          mapInstanceRef.current.invalidateSize();
        }
      }, 400);
      setTimeout(() => clearInterval(timer), 2400);
    }

    // Fly to city center on city switch
    if (mapInstanceRef.current) {
      mapInstanceRef.current.flyTo(cityData.center, cityData.zoom, { duration: 1.2 });
      setTimeout(() => {
        if (mapInstanceRef.current) mapInstanceRef.current.invalidateSize();
      }, 300);
    }

    // ResizeObserver to prevent any gray-container bugs
    const resizeObserver = new ResizeObserver(() => {
      if (mapInstanceRef.current) {
        mapInstanceRef.current.invalidateSize();
      }
    });

    if (mapContainerRef.current) {
      resizeObserver.observe(mapContainerRef.current);
    }

    return () => {
      resizeObserver.disconnect();
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
      }
    };
  }, [cityData.id, interactive]);

  // 2. Dynamic Base Map Switching (CartoDB Dark Matter vs Google Maps Roadmap / Satellite / Traffic)
  useEffect(() => {
    if (!mapInstanceRef.current) return;
    const map = mapInstanceRef.current;
    const selectedProvider = MAP_PROVIDERS[baseMap] || MAP_PROVIDERS.dark;

    if (baseTileLayerRef.current) {
      map.removeLayer(baseTileLayerRef.current);
    }

    const nextLayer = L.tileLayer(selectedProvider.url, selectedProvider.options).addTo(map);
    let tileErrorCount = 0;
    nextLayer.on('tileerror', () => {
      tileErrorCount += 1;
      if (tileErrorCount >= 3 && baseMap !== 'osm') {
        if (onBaseMapChange) {
          onBaseMapChange('osm');
        } else {
          const osm = MAP_PROVIDERS.osm;
          if (baseTileLayerRef.current) map.removeLayer(baseTileLayerRef.current);
          baseTileLayerRef.current = L.tileLayer(osm.url, osm.options).addTo(map);
          baseTileLayerRef.current.bringToBack();
        }
      }
    });
    baseTileLayerRef.current = nextLayer;
    baseTileLayerRef.current.bringToBack();
  }, [baseMap]);

  // 3. Pan/zoom to selected candidate
  useEffect(() => {
    if (!mapInstanceRef.current || !selectedCandidate) return;
    mapInstanceRef.current.flyTo([selectedCandidate.lat, selectedCandidate.lng], 14, {
      duration: 1.0,
      easeLinearity: 0.25
    });
    
    // Auto-open tooltip/popup
    const marker = candidateMarkersRef.current[selectedCandidate.id];
    if (marker) {
      marker.openTooltip();
    }
  }, [selectedCandidate?.id]);

  // 4. Pan/zoom to selected existing station
  useEffect(() => {
    if (!mapInstanceRef.current || !selectedStation) return;
    mapInstanceRef.current.flyTo([selectedStation.lat, selectedStation.lng], 15, {
      duration: 1.0,
      easeLinearity: 0.25
    });

    // Auto-open station popup
    const marker = stationMarkersRef.current[selectedStation.id];
    if (marker) {
      marker.openPopup();
    }
  }, [selectedStation?.id]);

  // 5. Render Layers whenever data, optimization result, or layers toggle changes
  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!map) return;

    const { existing, demand, gaps, candidates, grid, radius } = layerGroupsRef.current;

    // Clear all layer groups
    existing.clearLayers();
    demand.clearLayers();
    gaps.clearLayers();
    candidates.clearLayers();
    grid.clearLayers();
    radius.clearLayers();
    stationMarkersRef.current = {};
    candidateMarkersRef.current = {};

    // A. Render Demand Heatmap / Zones
    if (layers.showDemand && cityData.demandZones) {
      cityData.demandZones.forEach(zone => {
        const demandRatio = (zone.demand_index - 70) / 30; // 0 to 1
        const fillColor = demandRatio > 0.7 ? '#f43f5e' : demandRatio > 0.4 ? '#f59e0b' : '#3b82f6';
        
        const polygon = L.polygon(zone.polygon, {
          color: fillColor,
          weight: 1.5,
          opacity: 0.85,
          fillColor: fillColor,
          fillOpacity: 0.24,
          dashArray: zone.initially_covered ? null : '4, 4'
        });

        polygon.bindTooltip(`
          <div class="font-sans text-xs">
            <strong class="text-slate-100">${zone.name}</strong><br/>
            <span class="text-emerald-400 font-semibold">Demand Index: ${zone.demand_index}/100</span><br/>
            <span class="text-slate-400">Pop Density: ${zone.population_density.toLocaleString()}/sq km</span>
          </div>
        `, { sticky: true, className: 'leaflet-dark-tooltip' });

        polygon.addTo(demand);
      });
    }

    // B. Render Coverage Gaps
    if (layers.showGaps && cityData.demandZones) {
      cityData.demandZones
        .filter(z => !z.initially_covered)
        .forEach(zone => {
          const circle = L.circle([zone.lat, zone.lng], {
            radius: 2200,
            color: '#f59e0b',
            weight: 2,
            dashArray: '6, 8',
            fillColor: '#f59e0b',
            fillOpacity: 0.14
          });

          circle.bindTooltip(`
            <div class="font-sans text-xs">
              <strong class="text-amber-300">High-Demand Coverage Gap</strong><br/>
              <span class="text-slate-300">${zone.name}</span><br/>
              <span class="text-slate-400">No public fast charger within 3.5km</span>
            </div>
          `, { sticky: true });

          circle.addTo(gaps);
        });
    }

    // C. Render Existing Operational Charging Stations
    if (layers.showExisting && cityData.existingStations) {
      cityData.existingStations.forEach(stn => {
        const isSelected = selectedStation?.id === stn.id;
        
        const pulseEffect = isSelected ? `
          <div class="absolute inset-0 -m-2 rounded-full border-2 border-cyan-400 animate-pulse-ring-cyan pointer-events-none"></div>
        ` : '';

        const iconHtml = `
          <div class="relative flex items-center justify-center cursor-pointer hover:scale-125 transition-transform">
            ${pulseEffect}
            <div class="flex items-center justify-center w-7 h-7 rounded-full ${
              isSelected ? 'bg-blue-600 text-white ring-2 ring-blue-300 shadow-md' : 'bg-[#162032] border border-blue-400 text-blue-400 shadow-sm'
            }">
              <svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M13 2L4.5 13.5H11L9.5 22L19.5 10.5H13L13 2Z"/></svg>
              <span class="sr-only">${escapeHtml(stn.name)}</span>
            </div>
          </div>
        `;

        const customIcon = L.divIcon({
          html: iconHtml,
          className: 'custom-station-icon',
          iconSize: [28, 28],
          iconAnchor: [14, 14],
          popupAnchor: [0, -14]
        });

        const marker = L.marker([stn.lat, stn.lng], { icon: customIcon, title: stn.name, alt: stn.name });

        marker.on('click', () => {
          if (onSelectStation) {
            onSelectStation(stn);
          }
        });
        
        const gmapsLink = getGoogleMapsUrl(stn.lat, stn.lng, `${stn.name} EV Charging`);

        marker.bindPopup(`
          <div class="p-3 font-sans text-xs min-w-[240px]">
            <div class="flex items-center justify-between gap-2 mb-1.5">
              <span class="text-[10px] uppercase font-bold text-cyan-400 bg-cyan-950/90 px-2 py-0.5 rounded border border-cyan-800">
                ${escapeHtml(stn.operator)}
              </span>
              <span class="text-[10px] text-emerald-400 font-semibold flex items-center gap-1">
                ● ${escapeHtml(stn.status)}
              </span>
            </div>
            <h4 class="font-bold text-sm text-slate-100 my-1">${escapeHtml(stn.name)}</h4>
            <p class="text-slate-400 text-[11px] mb-2">${escapeHtml(stn.address)}</p>
            <div class="grid grid-cols-2 gap-1.5 pt-2 border-t border-slate-700/60 text-[11px]">
              <div><span class="text-slate-500">Power:</span> <strong class="text-cyan-300">${escapeHtml(stn.power_kw)} kW</strong></div>
              <div><span class="text-slate-500">Ports:</span> <strong class="text-slate-200">${escapeHtml(stn.ports)} Plugs</strong></div>
            </div>
            <div class="text-[10px] text-slate-400 mt-2 bg-dark-950/60 p-1.5 rounded border border-slate-800">
              ${escapeHtml(stn.charger_type)}
            </div>
            <a href="${escapeHtml(gmapsLink)}" target="_blank" rel="noreferrer" class="mt-2.5 flex items-center justify-center gap-1.5 w-full py-1.5 px-2 bg-slate-800 hover:bg-slate-700 text-cyan-300 rounded-lg font-medium text-[11px] transition-colors border border-cyan-800/60">
              <span>Open in Google Maps ↗</span>
            </a>
          </div>
        `);

        marker.addTo(existing);
        stationMarkersRef.current[stn.id] = marker;
      });
    }

    // D. Render Grid Substations
    if (layers.showGrid && cityData.gridSubstations) {
      cityData.gridSubstations.forEach(sub => {
        const iconHtml = `
          <div class="flex items-center justify-center w-6 h-6 rounded bg-purple-950 border border-purple-400 text-purple-200 shadow text-[10px] font-bold">
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true"><circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M4.93 4.93l2.12 2.12M16.95 16.95l2.12 2.12M2 12h3M19 12h3"/></svg>
            <span class="sr-only">${escapeHtml(sub.name || 'Grid Substation')}</span>
          </div>
        `;
        const icon = L.divIcon({
          html: iconHtml,
          className: 'custom-grid-icon',
          iconSize: [24, 24],
          iconAnchor: [12, 12]
        });

        const marker = L.marker([sub.lat, sub.lng], { icon, title: sub.name || 'Grid Substation', alt: sub.name || 'Grid Substation' });
        marker.bindTooltip(`
          <div class="font-sans text-xs">
            <strong class="text-purple-300">Substation: ${escapeHtml(sub.name)}</strong><br/>
            <span>Voltage: ${escapeHtml(sub.voltage_kv)} kV</span> | <span>Capacity: ${escapeHtml(sub.capacity_mva)}</span><br/>
            <span class="text-emerald-400">Headroom: +${escapeHtml(sub.headroom_mw)} MW Available</span>
          </div>
        `);
        marker.addTo(grid);
      });
    }

    // E. Render Candidate Sites & Recommended Coverage Radii
    if (layers.showCandidates && cityData.candidateSites) {
      const candidatesToRender = optimizationResult?.allCandidatesScored || cityData.candidateSites;
      const selectedIds = optimizationResult
        ? optimizationResult.selectedCandidates.map(c => c.id)
        : (customSelectedIds.length > 0 ? customSelectedIds : (selectedCandidate ? [selectedCandidate.id] : []));

      candidatesToRender.forEach(cand => {
        const isSelected = selectedCandidate?.id === cand.id;
        const isRecommended = selectedIds.includes(cand.id);
        const rankIndex = optimizationResult?.selectedCandidates?.findIndex(c => c.id === cand.id);
        const displayRank = rankIndex !== undefined && rankIndex !== -1 ? rankIndex + 1 : cand.rank;

        // Visual treatment
        const size = isSelected ? 34 : isRecommended ? 30 : 26;
        const bgColor = isRecommended ? 'bg-blue-600 text-white font-bold' : 'bg-slate-800 text-slate-200 border border-slate-600';
        const shadowClass = 'shadow-sm';
        const pulseEffect = isSelected ? `
          <div class="absolute inset-0 -m-1.5 rounded-lg border-2 border-blue-400 pointer-events-none"></div>
        ` : '';

        const iconHtml = `
          <div class="relative flex items-center justify-center cursor-pointer transition-transform hover:scale-110">
            ${pulseEffect}
            <div class="w-[${size}px] h-[${size}px] rounded-md ${bgColor} ${shadowClass} flex items-center justify-center text-xs font-mono font-bold">
              ${isRecommended ? `#${displayRank}` : cand.composite_score}
            </div>
          </div>
        `;

        const customIcon = L.divIcon({
          html: iconHtml,
          className: 'custom-candidate-icon',
          iconSize: [size, size],
          iconAnchor: [size / 2, size / 2]
        });

        const marker = L.marker([cand.lat, cand.lng], { icon: customIcon, zIndexOffset: isRecommended ? 500 : 100 });

        marker.on('click', () => {
          if (onSelectCandidate) {
            onSelectCandidate(cand);
          }
        });

        marker.bindTooltip(`
          <div class="p-1 font-sans text-xs">
            <div class="flex items-center gap-2 mb-1">
              <span class="font-mono font-bold text-slate-200 bg-slate-800 px-1.5 py-0.2 rounded border border-slate-700">
                Score ${escapeHtml(cand.composite_score)}/100
              </span>
              ${isRecommended ? '<span class="text-xs text-blue-400 font-bold">SELECTED</span>' : ''}
            </div>
            <strong class="text-slate-100">${escapeHtml(cand.name)}</strong><br/>
            <span class="text-slate-400">Demand: ${escapeHtml(cand.demand_score)} • Gap: ${escapeHtml(cand.coverage_gap_score)} • Lift: +${escapeHtml(cand.estimated_coverage_lift)}%</span>
          </div>
        `, { sticky: true });

        marker.addTo(candidates);
        candidateMarkersRef.current[cand.id] = marker;

        // F. Render 2.5km Coverage Radius if recommended or selected or radius toggled
        if (layers.showRadius || isRecommended || isSelected) {
          const circleColor = isRecommended ? '#2563eb' : '#64748b';
          const radiusCircle = L.circle([cand.lat, cand.lng], {
            radius: 2500,
            color: circleColor,
            weight: isSelected ? 2 : 1.5,
            dashArray: isRecommended ? null : '4, 6',
            fillColor: circleColor,
            fillOpacity: isSelected ? 0.15 : 0.06
          });

          radiusCircle.addTo(radius);
        }
      });
    }

  }, [cityData, selectedCandidate, selectedStation, optimizationResult, layers, customSelectedIds]);

  return (
    <div className="relative w-full h-full min-h-[450px] lg:min-h-0 bg-dark-950 overflow-hidden">
      <div 
        ref={mapContainerRef} 
        id="leaflet-map-canvas"
        className="w-full h-full absolute inset-0 z-0" 
        style={{ width: '100%', height: '100%', minHeight: '100%' }} 
      />

      {/* Floating Quick Base Map Switcher (Top-Right) */}
      {interactive && onBaseMapChange && (
        <div className="absolute top-4 right-4 z-[400] flex items-center bg-[#111827] border border-slate-700 rounded-lg p-0.5 shadow-md text-[11px]">
          <button
            type="button"
            onClick={() => onBaseMapChange('google_roadmap')}
            title="Google Maps Standard Roadmap"
            className={`px-2 py-1 rounded-md font-medium transition-colors flex items-center gap-1 ${
              baseMap === 'google_roadmap'
                ? 'bg-blue-600 text-white font-semibold shadow-sm'
                : 'text-slate-300 hover:text-white hover:bg-slate-800'
            }`}
          >
            <span>Road</span>
          </button>

          <button
            type="button"
            onClick={() => onBaseMapChange('google_hybrid')}
            title="Google Maps Satellite"
            className={`px-2 py-1 rounded-md font-medium transition-colors flex items-center gap-1 ${
              baseMap === 'google_hybrid'
                ? 'bg-blue-600 text-white font-semibold shadow-sm'
                : 'text-slate-300 hover:text-white hover:bg-slate-800'
            }`}
          >
            <span>Satellite</span>
          </button>

          <button
            type="button"
            onClick={() => onBaseMapChange('google_traffic')}
            title="Google Maps Live Traffic"
            className={`px-2 py-1 rounded-md font-medium transition-colors flex items-center gap-1 hidden sm:flex ${
              baseMap === 'google_traffic'
                ? 'bg-rose-600 text-white font-semibold shadow-sm'
                : 'text-slate-300 hover:text-white hover:bg-slate-800'
            }`}
          >
            <span>Traffic</span>
          </button>

          <button
            type="button"
            onClick={() => onBaseMapChange('dark')}
            title="Dark Gray Canvas"
            className={`px-2 py-1 rounded-md font-medium transition-colors flex items-center gap-1 ${
              baseMap === 'dark'
                ? 'bg-blue-600 text-white font-semibold shadow-sm'
                : 'text-slate-300 hover:text-white hover:bg-slate-800'
            }`}
          >
            <span>Dark</span>
          </button>
        </div>
      )}
    </div>
  );
}
