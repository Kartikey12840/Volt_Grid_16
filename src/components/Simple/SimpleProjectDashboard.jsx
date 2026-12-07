import React, { useState, useEffect, useMemo, useRef, lazy, Suspense } from 'react';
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
  Sparkles,
  BookmarkCheck,
  ShieldCheck as ShieldIcon,
  LogIn,
  LogOut,
  History,
  Menu,
  Sun,
  Moon,
  Map,
  List,
  Gauge,
  User
} from 'lucide-react';
import { CITIES_LIST, getCityData } from '../../data/cities.js';
import { runOptimization } from '../../utils/optimizer.js';
import { calculateHaversineDistance } from '../../utils/geo.js';
import { OBJECTIVES } from '../../data/types.js';
import { MAP_PROVIDERS } from '../../data/mapProviders.js';
import { DEFAULT_HOURLY_BUSYNESS } from '../../data/hardwareData.js';
import { escapeHtml } from '../../utils/sanitize.js';
import { useAuth } from '../../context/AuthContext.jsx';
import { apiFetch } from '../../services/apiClient.js';
import SiteFooter from '../Common/SiteFooter.jsx';
import VoltGridLogo from '../Common/VoltGridLogo.jsx';

const AIAssistantDrawer = lazy(() => import('../AI/AIAssistantDrawer.jsx'));
import {
  getThingsBoardConfig,
  saveThingsBoardConfig,
  fetchLiveTelemetryBundle,
  fetchTelemetryHistory,
  sendHardwareControl,
  syncDualBayBackend,
  acknowledgeAlert,
  testThingsBoardConnection,
  DEFAULT_TB_CONFIG
} from '../../services/thingsboard.js';

export default function SimpleProjectDashboard({
  initialScenario = null,
  onOpenAuth,
  onNavigateView,
  onSaveScenarioRemote,
  onSyncUrlState
}) {
  const { currentUser, isAuthenticated, isAdmin, logout } = useAuth();
  // 1. Navigation Tab: 'map' | 'directory' | 'hardware' | 'swap' | 'balancer' | 'analytics'
  const [activeTab, setActiveTab] = useState(initialScenario?.tab || 'map');
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isDarkMode, setIsDarkMode] = useState(false);
  const [isOffline, setIsOffline] = useState(() => typeof navigator !== 'undefined' && navigator.onLine === false);

  useEffect(() => {
    try {
      if (localStorage.getItem('voltgrid_theme') === 'dark') {
        setIsDarkMode(true);
      }
    } catch {
      // ignore storage restrictions
    }
  }, []);

  const toggleTheme = () => {
    setIsDarkMode(prev => {
      const next = !prev;
      try {
        localStorage.setItem('voltgrid_theme', next ? 'dark' : 'light');
      } catch {
        // ignore storage restrictions
      }
      return next;
    });
  };

  useEffect(() => {
    const handleOffline = () => setIsOffline(true);
    const handleOnline = () => setIsOffline(false);
    window.addEventListener('offline', handleOffline);
    window.addEventListener('online', handleOnline);
    return () => {
      window.removeEventListener('offline', handleOffline);
      window.removeEventListener('online', handleOnline);
    };
  }, []);

  // 2. City & Optimization State
  const [currentCityId, setCurrentCityId] = useState(initialScenario?.cityId || 'bengaluru');
  const [stationCount, setStationCount] = useState(initialScenario?.stationCount || 3);
  const [objectiveId, setObjectiveId] = useState(initialScenario?.objective || 'max_coverage');
  const [selectedCandidateId, setSelectedCandidateId] = useState(null);
  const [selectedStationId, setSelectedStationId] = useState(null);
  const [baseMap, setBaseMap] = useState('google_roadmap');
  const [mapFallbackNote, setMapFallbackNote] = useState('');
  const [showDemandZones, setShowDemandZones] = useState(true);
  const [showCoverageCircles, setShowCoverageCircles] = useState(true);
  const [directoryFilter, setDirectoryFilter] = useState('all'); // 'all' | 'selected' | 'remaining'
  const [directorySearch, setDirectorySearch] = useState('');
  const [opsMode, setOpsMode] = useState('customer'); // 'customer' | 'lab'
  const [toast, setToast] = useState(null);
  const [isAIOpen, setIsAIOpen] = useState(false);
  const [remoteCityData, setRemoteCityData] = useState(null);
  const toastTimerRef = useRef(null);

  const showToast = (message, type = 'success') => {
    setToast({ message, type });
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    toastTimerRef.current = setTimeout(() => setToast(null), 3200);
  };

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    };
  }, []);

  useEffect(() => {
    if (initialScenario) {
      if (initialScenario.tab) setActiveTab(initialScenario.tab);
      if (initialScenario.cityId) setCurrentCityId(initialScenario.cityId);
      if (initialScenario.stationCount) setStationCount(initialScenario.stationCount);
      if (initialScenario.objective) setObjectiveId(initialScenario.objective);
    }
  }, [initialScenario]);

  const updateDashboardTab = (nextTab) => {
    setActiveTab(nextTab);
    setIsMobileMenuOpen(false);
    onSyncUrlState?.({ tab: nextTab, city: currentCityId, stations: stationCount, obj: objectiveId });
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const updateDashboardCity = (nextCityId) => {
    setCurrentCityId(nextCityId);
    onSyncUrlState?.({ tab: activeTab, city: nextCityId, stations: stationCount, obj: objectiveId });
  };

  const updateStationBudget = (nextCount) => {
    setStationCount(nextCount);
    onSyncUrlState?.({ tab: activeTab, city: currentCityId, stations: nextCount, obj: objectiveId });
  };

  const updateObjective = (nextObj) => {
    setObjectiveId(nextObj);
    onSyncUrlState?.({ tab: activeTab, city: currentCityId, stations: stationCount, obj: nextObj });
  };

  const handleReturnHome = () => {
    updateDashboardTab('map');
    setSelectedStationId(null);
    setSelectedCandidateId(null);
    setIsMobileMenuOpen(false);
    lastPopupKeyRef.current = null;
    onSyncUrlState?.({ tab: 'map', city: currentCityId, stations: stationCount, obj: objectiveId });
  };

  useEffect(() => {
    let mounted = true;
    setRemoteCityData(null);
    (async () => {
      try {
        const res = await apiFetch(`/api/cities?id=${encodeURIComponent(currentCityId)}`);
        if (mounted && res?.city) {
          setRemoteCityData(res.city);
        }
      } catch {
        // fallback gracefully to local city bundle
      }
    })();
    return () => {
      mounted = false;
    };
  }, [currentCityId]);

  const cityData = useMemo(
    () => remoteCityData || getCityData(currentCityId),
    [remoteCityData, currentCityId]
  );

  const activeObjective = OBJECTIVES[objectiveId] || OBJECTIVES.max_coverage;

  // Run Optimization computation
  const optimizationResult = useMemo(() => {
    return runOptimization({
      cityData,
      objectiveId,
      stationCount
    });
  }, [cityData, objectiveId, stationCount]);

  // Helper: distance to nearest operational charger
  const getNearestExisting = (lat, lng) => {
    if (!cityData?.existingStations?.length) return null;
    let nearest = null;
    let minKm = Infinity;
    cityData.existingStations.forEach(s => {
      const d = calculateHaversineDistance(lat, lng, s.lat, s.lng);
      if (d < minKm) {
        minKm = d;
        nearest = s;
      }
    });
    return nearest ? { station: nearest, km: +minKm.toFixed(1) } : null;
  };

  // Ordered candidate list: Selected Top N in exact greedy rank order, then remaining sorted by score
  const rankedCandidateRows = useMemo(() => {
    const selectedIds = new Set(optimizationResult.selectedCandidates.map(c => c.id));
    const selected = optimizationResult.selectedCandidates.map((c, i) => ({
      ...c,
      isChosen: true,
      finalRank: i + 1
    }));
    const unselected = (optimizationResult.allCandidatesScored || [])
      .filter(c => !selectedIds.has(c.id))
      .map((c, i) => ({
        ...c,
        isChosen: false,
        finalRank: selected.length + i + 1
      }));
    return [...selected, ...unselected];
  }, [optimizationResult]);

  const selectedCandidate = useMemo(() => {
    if (selectedCandidateId) {
      return (
        rankedCandidateRows.find(c => c.id === selectedCandidateId) ||
        optimizationResult.selectedCandidates[0] ||
        cityData.candidateSites[0]
      );
    }
    return optimizationResult.selectedCandidates[0] || cityData.candidateSites[0];
  }, [cityData, selectedCandidateId, optimizationResult, rankedCandidateRows]);

  const selectedExistingStation = useMemo(() => {
    if (!selectedStationId) return null;
    return cityData.existingStations.find(s => s.id === selectedStationId) || null;
  }, [cityData, selectedStationId]);

  const focusSiteOnMap = (site, isCandidate = true) => {
    skipNextFitBoundsRef.current = true;
    if (isCandidate) {
      setSelectedCandidateId(site.id);
      setSelectedStationId(null);
    } else {
      setSelectedStationId(site.id);
      setSelectedCandidateId(null);
    }
    updateDashboardTab('map');
    setTimeout(() => {
      if (mapInstanceRef.current && site.lat && site.lng) {
        mapInstanceRef.current.flyTo([site.lat, site.lng], 13.5, { duration: 0.7 });
      }
    }, 150);
  };

  // 3. Hardware Connection & ThingsBoard Live State (No fake demo defaults)
  const [systemStatus, setSystemStatus] = useState('OFFLINE'); // 'OFFLINE' | 'ONLINE' | 'TRIPPED'
  const [tbConfig, setTbConfig] = useState(getThingsBoardConfig);
  const [isLiveActive, setIsLiveActive] = useState(false);
  const [isTbModalOpen, setIsTbModalOpen] = useState(false);
  const [tbStatus, setTbStatus] = useState('IDLE'); // 'IDLE' | 'CONNECTING' | 'CONNECTED' | 'ERROR'
  const [tbLastUpdated, setTbLastUpdated] = useState(null);
  const [tbError, setTbError] = useState(null);
  const [tbRawPayload, setTbRawPayload] = useState(null);
  const [tbLiveMetrics, setTbLiveMetrics] = useState(null);
  const [tbBay2Metrics, setTbBay2Metrics] = useState(null);
  const [tbBay2Connected, setTbBay2Connected] = useState(false);
  const [viewEmbedDashboard, setViewEmbedDashboard] = useState(false);

  // 5b. Live 2-Bay Edge AI Load Balancer State + History/Alerts + Live BSS State
  const [dualBay1Soc, setDualBay1Soc] = useState(50);
  const [dualBay2Soc, setDualBay2Soc] = useState(90);
  const [isSyncingDualBay, setIsSyncingDualBay] = useState(false);
  const [dualBaySyncNote, setDualBaySyncNote] = useState('');
  const [telemetryHistory, setTelemetryHistory] = useState([]);
  const [historyBay, setHistoryBay] = useState('BAY_1');
  const [hardwareAlerts, setHardwareAlerts] = useState([]);
  const [controlFeedback, setControlFeedback] = useState('');
  const [isSaveModalOpen, setIsSaveModalOpen] = useState(false);
  const [savePlanName, setSavePlanName] = useState('');
  const [savePlanStatus, setSavePlanStatus] = useState(null);
  const [isSavingPlan, setIsSavingPlan] = useState(false);
  const [bssData, setBssData] = useState(null);
  const [bssBusy, setBssBusy] = useState(false);
  const [isRefreshingBss, setIsRefreshingBss] = useState(false);
  const [bssMessage, setBssMessage] = useState('');
  const [bssVehicleReg, setBssVehicleReg] = useState('KA-01-EV-2026');
  const lastCrossSyncRef = useRef('');
  const bssRefreshInFlightRef = useRef(false);

  const loadBssState = async (targetCityId = currentCityId) => {
    if (bssRefreshInFlightRef.current) return;
    bssRefreshInFlightRef.current = true;
    setIsRefreshingBss(true);
    try {
      const res = await apiFetch(`/api/bss?cityId=${encodeURIComponent(targetCityId)}`);
      if (res?.slots) setBssData(res);
    } catch (err) {
      if (typeof navigator !== 'undefined' && !navigator.onLine) {
        setIsOffline(true);
      }
      setBssMessage(err?.message ? `Network/BSS unavailable (${err.message}) — showing cached rack state.` : 'Unable to reach BSS API — showing cached rack state.');
    } finally {
      bssRefreshInFlightRef.current = false;
      setIsRefreshingBss(false);
    }
  };

  useEffect(() => {
    if (activeTab === 'swap') {
      loadBssState(currentCityId);
    }
  }, [activeTab, currentCityId]);

  const loadTelemetryHistory = async (targetBay = historyBay) => {
    try {
      const res = await fetchTelemetryHistory(targetBay, 24);
      if (Array.isArray(res?.history)) setTelemetryHistory(res.history);
      if (Array.isArray(res?.alerts)) setHardwareAlerts(res.alerts);
    } catch {
      // ignore if offline
    }
  };

  useEffect(() => {
    if (activeTab === 'hardware' || activeTab === 'balancer') {
      loadTelemetryHistory(historyBay);
    }
  }, [activeTab, historyBay]);

  const handleHardwareCommand = async (command, bay = 'BAY_1') => {
    setControlFeedback(`Sending ${command} to ${bay}...`);
    try {
      await sendHardwareControl(command, bay);
      setControlFeedback(`Sent ${command} to ${bay} via secure backend.`);
      await loadTelemetryHistory();
    } catch (err) {
      if (err.status === 401 && onOpenAuth) {
        setControlFeedback('Sign in required to send hardware breaker commands.');
        onOpenAuth();
      } else {
        setControlFeedback(`Control error: ${err.message}`);
      }
    }
  };

  const syncDualBaySoCToBothNodes = async (b1Soc, b2Soc) => {
    setDualBay1Soc(b1Soc);
    setDualBay2Soc(b2Soc);
    setIsSyncingDualBay(true);
    setDualBaySyncNote('Syncing real Bay 1 (COM5) ↔ Bay 2 (VS Code Wokwi) via server...');
    try {
      await syncDualBayBackend(b1Soc, b2Soc);
      if (!isLiveActive) {
        setIsLiveActive(true);
        setTbStatus('CONNECTING');
      }
      setDualBaySyncNote(`Synced Bay 1 (${b1Soc}%) & Bay 2 (${b2Soc}%) via secure backend!`);
    } catch (err) {
      if (err.status === 401 && onOpenAuth) {
        setDualBaySyncNote('Sign in required to push SoC changes to live ESP32 hardware.');
        onOpenAuth();
      } else {
        setDualBaySyncNote(`Sync error: ${err.message}`);
      }
    } finally {
      setIsSyncingDualBay(false);
    }
  };

  // Modal form temporary state
  const [tempConfig, setTempConfig] = useState(tbConfig);
  const [testResult, setTestResult] = useState(null);
  const [isTesting, setIsTesting] = useState(false);

  const disconnectHardwareFeed = () => {
    setIsLiveActive(false);
    setTbStatus('IDLE');
    setSystemStatus('OFFLINE');
    setTbLiveMetrics(null);
    setTbBay2Metrics(null);
    setTbBay2Connected(false);
    setTbRawPayload(null);
    setTbLastUpdated(null);
    setTbError(null);
    lastCrossSyncRef.current = '';
  };

  // Live polling effect via secure backend (/api/telemetry?mode=live)
  useEffect(() => {
    if (!isLiveActive) return;

    let isMounted = true;
    let inFlight = false;
    const poll = async () => {
      if (inFlight) return;
      inFlight = true;
      try {
        const bundle = await fetchLiveTelemetryBundle(tbConfig);
        if (!isMounted) return;

        const data = bundle?.bay1;
        if (!data) throw new Error('No BAY 1 telemetry received');

        setTbStatus('CONNECTED');
        setTbError(null);
        setTbLastUpdated(new Date(bundle.serverTimestamp || Date.now()).toLocaleTimeString());
        setTbRawPayload(data.rawPayload);
        setTbLiveMetrics(data);

        if (data.temperature >= 60 || data.loadDecision === 'DEFER') {
          setSystemStatus('TRIPPED');
        } else {
          setSystemStatus(data.status || 'ONLINE');
        }

        const b2HasTelemetry = Boolean(bundle?.bay2Connected && bundle?.bay2);
        setTbBay2Connected(b2HasTelemetry);
        setTbBay2Metrics(b2HasTelemetry ? bundle.bay2 : null);

        // Refresh persisted DB history periodically
        loadTelemetryHistory(historyBay);
      } catch (err) {
        if (!isMounted) return;
        setTbError(err.message || 'ThingsBoard connection error');
        setTbStatus('ERROR');
      } finally {
        inFlight = false;
      }
    };

    poll();
    const interval = setInterval(poll, tbConfig.pollIntervalMs || 1500);

    return () => {
      isMounted = false;
      clearInterval(interval);
    };
  }, [isLiveActive, tbConfig, dualBay1Soc, dualBay2Soc]);

  // 5. Leaflet Map Instance Ref
  const leafletRef = useRef(null);
  const mapContainerRef = useRef(null);
  const mapInstanceRef = useRef(null);
  const baseTileLayerRef = useRef(null);
  const markersLayerRef = useRef(null);
  const markerByKeyRef = useRef({});
  const lastPopupKeyRef = useRef(null);
  const skipNextFitBoundsRef = useRef(false);
  const [mapReady, setMapReady] = useState(0);

  // Close open modals via Escape key
  useEffect(() => {
    if (!isTbModalOpen && !isSaveModalOpen) return;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        setIsTbModalOpen(false);
        setIsSaveModalOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isTbModalOpen, isSaveModalOpen]);

  // Initialize Map (dynamic import keeps Leaflet out of Node SSR & splits chunk)
  useEffect(() => {
    if (activeTab !== 'map' || !mapContainerRef.current) return;
    let mounted = true;
    let resizeTimer = null;

    (async () => {
      const L = leafletRef.current || (await import('leaflet')).default;
      leafletRef.current = L;
      if (!mounted || !mapContainerRef.current) return;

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
      const tileLayer = L.tileLayer(provider.url, provider.options).addTo(map);
      let tileErrors = 0;
      tileLayer.on('tileerror', () => {
        tileErrors += 1;
        if (tileErrors >= 3 && baseMap !== 'osm') {
          setBaseMap('osm');
          setMapFallbackNote('Google map tiles throttled — switched automatically to OpenStreetMap fallback.');
        }
      });
      baseTileLayerRef.current = tileLayer;
      markersLayerRef.current = L.layerGroup().addTo(map);

      mapInstanceRef.current = map;
      setMapReady(r => r + 1);

      resizeTimer = setTimeout(() => {
        if (mapInstanceRef.current) mapInstanceRef.current.invalidateSize();
      }, 150);
    })();

    return () => {
      mounted = false;
      if (resizeTimer) clearTimeout(resizeTimer);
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

  // Reset fitBounds suppression when city changes
  useEffect(() => {
    if (!mapInstanceRef.current) return;
    skipNextFitBoundsRef.current = false;
  }, [cityData]);

  // Render Markers & Polygons on Map
  useEffect(() => {
    const L = leafletRef.current;
    if (!L || !mapInstanceRef.current || !markersLayerRef.current) return;
    markersLayerRef.current.clearLayers();
    markerByKeyRef.current = {};

    // 0. Demand Zones Polygons (Underserved Deserts vs Covered Areas)
    if (showDemandZones && Array.isArray(cityData.demandZones)) {
      cityData.demandZones.forEach(zone => {
        if (!Array.isArray(zone.polygon)) return;
        const uncovered = !zone.initially_covered;
        const poly = L.polygon(zone.polygon, {
          color: uncovered ? '#f97316' : '#10b981',
          weight: uncovered ? 1.5 : 1,
          dashArray: uncovered ? '5, 5' : undefined,
          fillColor: uncovered ? '#fb923c' : '#34d399',
          fillOpacity: uncovered ? 0.14 : 0.06
        });
        poly.bindPopup(`
          <div style="font-family: sans-serif; font-size: 12px; color: #1e293b; min-width: 190px;">
            <strong style="color: ${uncovered ? '#c2410c' : '#047857'};">${uncovered ? 'Underserved Demand Zone' : 'Covered Zone'}</strong><br/>
            <strong>${escapeHtml(zone.name)}</strong><br/>
            <span>Demand Index: <strong>${escapeHtml(zone.demand_index)}/100</strong> • EV Density: ${escapeHtml(zone.ev_density_index)}/100</span><br/>
            <span style="color: #64748b;">Pop Density: ${escapeHtml(zone.population_density?.toLocaleString())}/km²</span>
          </div>
        `);
        poly.addTo(markersLayerRef.current);
      });
    }

    const selectedIds = optimizationResult.selectedCandidates.map(c => c.id);

    // 1. Existing Stations (Green Pins)
    cityData.existingStations.forEach(stn => {
      const isSelected = selectedStationId === stn.id;
      const ports = stn.ports || stn.fast_plugs || 4;
      const iconHtml = `
        <div style="background-color: ${isSelected ? '#047857' : '#059669'}; color: white; width: 28px; height: 28px; border-radius: 50%; display: flex; align-items: center; justify-content: center; border: ${isSelected ? '3px solid #fbbf24' : '2px solid white'}; box-shadow: 0 2px 6px rgba(0,0,0,0.3);">
          <svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M13 2L4.5 13.5H11L9.5 22L19.5 10.5H13L13 2Z"/></svg>
          <span class="sr-only">${escapeHtml(stn.name)}</span>
        </div>
      `;
      const icon = L.divIcon({ html: iconHtml, className: '', iconSize: [28, 28], iconAnchor: [14, 14] });
      const marker = L.marker([stn.lat, stn.lng], { icon, zIndexOffset: 100, title: stn.name, alt: stn.name });
      marker.bindPopup(`
        <div style="font-family: sans-serif; font-size: 12px; color: #1e293b; min-width: 190px;">
          <strong style="font-size: 13px; color: #047857;">Operational Station</strong><br/>
          <strong>${escapeHtml(stn.name)}</strong><br/>
          <span>Power: ${escapeHtml(stn.power_kw)} kW • ${escapeHtml(ports)} Charging Ports</span><br/>
          <span style="color: #64748b;">${escapeHtml(stn.operator)}</span>
        </div>
      `);
      marker.on('click', () => {
        lastPopupKeyRef.current = `stn:${stn.id}`;
        setSelectedStationId(stn.id);
        setSelectedCandidateId(null);
      });
      marker.addTo(markersLayerRef.current);
      markerByKeyRef.current[`stn:${stn.id}`] = marker;
    });

    // 2. Candidate Sites (Blue Pins for Selected, Crisp SVG Circles for Remaining)
    cityData.candidateSites.forEach(cand => {
      const isChosen = selectedIds.includes(cand.id);
      const chosenRank = selectedIds.indexOf(cand.id) + 1;
      const scored = optimizationResult.allCandidatesScored?.find(c => c.id === cand.id) || cand;
      const isFocus = !selectedStationId && selectedCandidate?.id === cand.id;

      let marker;
      if (isChosen) {
        const bgColor = isFocus ? '#1d4ed8' : '#2563eb';
        const border = isFocus ? '3px solid #fbbf24' : '2px solid white';
        const iconHtml = `
          <div style="background-color: ${bgColor}; color: white; min-width: 28px; height: 28px; padding: 0 4px; border-radius: 14px; display: flex; align-items: center; justify-content: center; font-weight: 800; font-size: 11px; border: ${border}; box-shadow: 0 2px 6px rgba(0,0,0,0.35);">
            #${chosenRank}
          </div>
        `;
        const icon = L.divIcon({ html: iconHtml, className: '', iconSize: [28, 28], iconAnchor: [14, 14] });
        marker = L.marker([cand.lat, cand.lng], { icon, zIndexOffset: 600 });
      } else {
        marker = L.circleMarker([cand.lat, cand.lng], {
          radius: isFocus ? 9 : 7,
          color: isFocus ? '#fbbf24' : '#ffffff',
          weight: isFocus ? 3 : 2,
          fillColor: isFocus ? '#334155' : '#64748b',
          fillOpacity: 0.95
        });
      }

      marker.bindPopup(`
        <div style="font-family: sans-serif; font-size: 12px; color: #1e293b; min-width: 210px;">
          <strong style="font-size: 13px; color: ${isChosen ? '#2563eb' : '#475569'};">
            ${isChosen ? `Rank #${chosenRank} Selected Location` : 'Unselected Candidate Site'}
          </strong><br/>
          <strong>${escapeHtml(cand.name)}</strong><br/>
          <span>Suitability Score: <strong>${escapeHtml(scored.composite_score)}/100</strong></span><br/>
          <span>Demand: ${escapeHtml(cand.demand_score)} • Gap: ${escapeHtml(cand.coverage_gap_score)} • Grid: ${escapeHtml(cand.grid_fit_score)}</span><br/>
          <span style="color: #2563eb; font-weight: 600;">${escapeHtml(cand.suggested_config || '4x 120kW Fast Hub')}</span>
        </div>
      `);

      marker.on('click', () => {
        lastPopupKeyRef.current = `cand:${cand.id}`;
        setSelectedCandidateId(cand.id);
        setSelectedStationId(null);
      });
      marker.addTo(markersLayerRef.current);
      markerByKeyRef.current[`cand:${cand.id}`] = marker;

      // Add 2.5km Coverage radius for recommended stations
      if (showCoverageCircles && isChosen) {
        L.circle([cand.lat, cand.lng], {
          radius: 2500,
          color: isFocus ? '#1d4ed8' : '#2563eb',
          weight: isFocus ? 2 : 1.5,
          fillColor: '#3b82f6',
          fillOpacity: isFocus ? 0.16 : 0.10
        }).addTo(markersLayerRef.current);
      }
    });

    if (lastPopupKeyRef.current && markerByKeyRef.current[lastPopupKeyRef.current]) {
      markerByKeyRef.current[lastPopupKeyRef.current].openPopup();
    }

    // Auto-fit map viewport so recommended sites (#1..#N) are never clipped on desktop or mobile
    if (skipNextFitBoundsRef.current) {
      skipNextFitBoundsRef.current = false;
    } else if (!selectedStationId && optimizationResult.selectedCandidates.length > 0) {
      const points = optimizationResult.selectedCandidates.map(c => [c.lat, c.lng]);
      if (cityData.center) points.push(cityData.center);
      const bounds = L.latLngBounds(points);
      if (bounds.isValid()) {
        mapInstanceRef.current.fitBounds(bounds, { padding: [44, 44], maxZoom: 13, animate: true });
      }
    }

  }, [cityData, optimizationResult, selectedCandidate, selectedStationId, mapReady, showDemandZones, showCoverageCircles]);

  const navTabs = [
    { id: 'map', icon: Map, label: 'Interactive Map & Placement', desc: 'Google Map & Station Budget' },
    { id: 'directory', icon: List, label: 'All Locations Directory', desc: '8 Candidates & 12 Existing' },
    { id: 'hardware', icon: Cpu, label: 'IoT Hardware Telemetry', desc: 'Sensor & Emergency Cutoff' },
    { id: 'swap', icon: BatteryCharging, label: 'Battery Swapping (BSS)', desc: 'Inventory & Probability' },
    { id: 'balancer', icon: Gauge, label: 'Dynamic Power Balancer', desc: 'Multi-Car Smart Sharing' },
    { id: 'analytics', icon: BarChart3, label: 'Coverage & Reports', desc: 'Demographics & CSV' },
  ];

  return (
    <div className={`min-h-screen font-sans flex flex-col antialiased ${isDarkMode ? 'voltgrid-dark bg-slate-950 text-slate-100' : 'bg-[#f8fafc] text-slate-800'}`}>
      {/* 1. CLEAN TOP HEADER */}
      <header className="bg-white/95 backdrop-blur-md border-b border-slate-200/90 sticky top-0 z-30 shadow-[0_1px_2px_rgba(15,23,42,0.03)]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-2.5 flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={handleReturnHome}
            aria-label="Return to VoltGrid AI home map"
            className="min-h-[44px] flex items-center gap-3 text-left rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600 pr-2"
          >
            <VoltGridLogo className="w-9 h-9 shrink-0" />
            <div>
              <h1 className="text-lg font-bold text-slate-900 tracking-tight leading-tight">
                VoltGrid AI
              </h1>
              <p className="hidden sm:block text-[11px] text-slate-600 font-medium">
                Geo-Sited EV Infrastructure &amp; Smart Grid Control
              </p>
            </div>
          </button>

          {/* Desktop City Selector + Platform Actions */}
          <div className="hidden md:flex flex-wrap items-center gap-2">
            <label htmlFor="dashboard-city-select" className="text-xs font-semibold text-slate-600">City:</label>
            <select
              id="dashboard-city-select"
              aria-label="Select city"
              value={currentCityId}
              onChange={(e) => updateDashboardCity(e.target.value)}
              className="min-h-[44px] bg-slate-50 border border-slate-300 hover:border-slate-400 text-slate-800 text-xs font-semibold rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-600 cursor-pointer shadow-sm transition-colors"
            >
              {CITIES_LIST.map(city => (
                <option key={city.id} value={city.id}>
                  {city.name} ({city.candidatesCount || 8} Candidates, {city.stationsCount || 12} Existing)
                </option>
              ))}
            </select>

            <button
              type="button"
              onClick={toggleTheme}
              aria-label={isDarkMode ? 'Switch to light mode' : 'Switch to dark mode'}
              title={isDarkMode ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
              className="min-w-[44px] min-h-[44px] px-2.5 py-2 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-800 border border-slate-300 text-xs font-bold flex items-center justify-center gap-1 transition-colors"
            >
              {isDarkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>

            <button
              type="button"
              onClick={() => setIsAIOpen(true)}
              className="min-h-[44px] px-3 py-2 rounded-lg bg-indigo-50 hover:bg-indigo-100 text-indigo-800 border border-indigo-200 text-xs font-bold flex items-center gap-1.5 transition-all"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>AI Assistant</span>
            </button>

            {onSaveScenarioRemote && (
              <button
                type="button"
                onClick={() => {
                  if (!isAuthenticated && onOpenAuth) {
                    onOpenAuth();
                    return;
                  }
                  setSavePlanName(`${cityData.name} — ${optimizationResult?.objectiveName || 'Coverage'} (${optimizationResult?.stationCount || 3} Stations)`);
                  setSavePlanStatus(null);
                  setIsSaveModalOpen(true);
                }}
                className="min-h-[44px] px-3 py-2 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200 text-xs font-bold flex items-center gap-1.5 transition-all"
              >
                <BookmarkCheck className="w-3.5 h-3.5" />
                <span>Save Plan</span>
              </button>
            )}

            {onNavigateView && (
              <button
                type="button"
                onClick={() => onNavigateView('scenarios')}
                className="min-h-[44px] px-3 py-2 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-800 border border-slate-200 text-xs font-semibold transition-all"
              >
                Scenarios
              </button>
            )}

            {onNavigateView && isAdmin && (
              <button
                type="button"
                onClick={() => onNavigateView('admin_console')}
                className="min-h-[44px] px-3 py-2 rounded-lg bg-purple-50 hover:bg-purple-100 text-purple-800 border border-purple-200 text-xs font-bold flex items-center gap-1 transition-all"
              >
                <ShieldIcon className="w-3.5 h-3.5" />
                <span>Admin</span>
              </button>
            )}

            {isAuthenticated ? (
              <div className="flex items-center gap-1.5 pl-1">
                <span className="min-h-[44px] inline-flex items-center gap-1.5 text-xs font-semibold text-slate-800 bg-slate-100 px-3 py-2 rounded-lg border border-slate-200">
                  <User className="w-3.5 h-3.5 text-slate-600" aria-hidden="true" />
                  <span>{currentUser?.name?.split(' ')[0]}</span>
                </span>
                <button
                  type="button"
                  onClick={logout}
                  aria-label="Sign Out"
                  title="Sign Out"
                  className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-lg bg-slate-100 hover:bg-rose-50 text-slate-700 hover:text-rose-700 border border-slate-200 transition-all"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            ) : (
              onOpenAuth && (
                <button
                  type="button"
                  onClick={onOpenAuth}
                  className="min-h-[44px] px-3.5 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold flex items-center gap-1.5 shadow-sm transition-all"
                >
                  <LogIn className="w-3.5 h-3.5" />
                  <span>Sign In</span>
                </button>
              )
            )}
          </div>

          {/* Mobile Menu Toggle Button (< 768px) */}
          <div className="flex md:hidden items-center gap-2">
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={isDarkMode ? 'Switch to light mode' : 'Switch to dark mode'}
              className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-xl bg-slate-100 text-slate-800 border border-slate-300"
            >
              {isDarkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>
            <button
              type="button"
              onClick={() => setIsMobileMenuOpen((o) => !o)}
              aria-expanded={isMobileMenuOpen}
              aria-label={isMobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-xl bg-blue-600 text-white shadow-sm"
            >
              {isMobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Desktop Navigation Tabs Bar */}
        <nav aria-label="Primary dashboard sections" className="hidden md:block bg-slate-50/90 border-t border-slate-200/80 px-4 sm:px-6 overflow-x-auto">
          <div className="max-w-7xl mx-auto flex flex-wrap items-center gap-1 py-1.5">
            {navTabs.map(tab => {
              const TabIcon = tab.icon;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => updateDashboardTab(tab.id)}
                  className={`min-h-[44px] px-3 py-2 rounded-lg text-xs whitespace-nowrap transition-all flex items-center gap-2 ${
                    activeTab === tab.id
                      ? 'bg-white text-slate-900 shadow-xs border border-slate-200 font-semibold'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-white/70 font-medium border border-transparent'
                  }`}
                >
                  <TabIcon className={`w-3.5 h-3.5 shrink-0 ${activeTab === tab.id ? 'text-blue-600' : 'text-slate-500'}`} aria-hidden="true" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>
        </nav>

        {/* Collapsible Mobile Drawer Menu */}
        {isMobileMenuOpen && (
          <nav aria-label="Mobile dashboard menu" className="md:hidden border-t border-slate-200 bg-white px-4 py-3 space-y-3 shadow-lg">
            <div className="space-y-1">
              <label htmlFor="mobile-city-select" className="text-xs font-bold text-slate-700 block">City Network:</label>
              <select
                id="mobile-city-select"
                aria-label="Select city"
                value={currentCityId}
                onChange={(e) => {
                  updateDashboardCity(e.target.value);
                  setIsMobileMenuOpen(false);
                }}
                className="w-full min-h-[44px] bg-slate-50 border border-slate-300 text-slate-800 text-xs font-semibold rounded-xl px-3 py-2"
              >
                {CITIES_LIST.map(city => (
                  <option key={city.id} value={city.id}>
                    {city.name} ({city.candidatesCount || 8} Candidates, {city.stationsCount || 12} Existing)
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-1 gap-1.5">
              {navTabs.map(tab => {
                const TabIcon = tab.icon;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => updateDashboardTab(tab.id)}
                    className={`min-h-[44px] w-full text-left px-3.5 py-2.5 rounded-lg text-xs flex items-center gap-2.5 border ${
                      activeTab === tab.id
                        ? 'bg-blue-50 text-blue-800 border-blue-300 font-bold'
                        : 'bg-slate-50 text-slate-700 border-slate-200 font-semibold'
                    }`}
                  >
                    <TabIcon className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span>{tab.label}</span>
                  </button>
                );
              })}
            </div>

            <div className="grid grid-cols-2 gap-2 pt-2 border-t border-slate-200">
              <button
                type="button"
                onClick={() => { setIsAIOpen(true); setIsMobileMenuOpen(false); }}
                className="min-h-[44px] px-3 py-2 rounded-xl bg-indigo-50 text-indigo-800 border border-indigo-200 text-xs font-bold flex items-center justify-center gap-1"
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>AI Assistant</span>
              </button>
              {onNavigateView && (
                <button
                  type="button"
                  onClick={() => { setIsMobileMenuOpen(false); onNavigateView('scenarios'); }}
                  className="min-h-[44px] px-3 py-2 rounded-xl bg-slate-100 text-slate-800 border border-slate-200 text-xs font-bold"
                >
                  Scenarios
                </button>
              )}
              {onSaveScenarioRemote && (
                <button
                  type="button"
                  onClick={() => {
                    setIsMobileMenuOpen(false);
                    if (!isAuthenticated && onOpenAuth) {
                      onOpenAuth();
                      return;
                    }
                    setSavePlanName(`${cityData.name} — ${optimizationResult?.objectiveName || 'Coverage'} (${optimizationResult?.stationCount || 3} Stations)`);
                    setSavePlanStatus(null);
                    setIsSaveModalOpen(true);
                  }}
                  className="min-h-[44px] px-3 py-2 rounded-xl bg-emerald-50 text-emerald-800 border border-emerald-200 text-xs font-bold flex items-center justify-center gap-1"
                >
                  <BookmarkCheck className="w-3.5 h-3.5" />
                  <span>Save Plan</span>
                </button>
              )}
              {isAuthenticated ? (
                <button
                  type="button"
                  onClick={() => { setIsMobileMenuOpen(false); logout(); }}
                  className="min-h-[44px] px-3 py-2 rounded-xl bg-rose-50 text-rose-800 border border-rose-200 text-xs font-bold"
                >
                  Sign Out ({currentUser?.name?.split(' ')[0]})
                </button>
              ) : (
                onOpenAuth && (
                  <button
                    type="button"
                    onClick={() => { setIsMobileMenuOpen(false); onOpenAuth(); }}
                    className="min-h-[44px] px-3 py-2 rounded-xl bg-slate-900 text-white text-xs font-bold flex items-center justify-center gap-1"
                  >
                    <LogIn className="w-3.5 h-3.5" />
                    <span>Sign In</span>
                  </button>
                )
              )}
            </div>
          </nav>
        )}
      </header>

      {/* 2. MAIN BODY CONTENT */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 sm:p-6 space-y-6">
        {isOffline && (
          <div role="status" className="bg-rose-50 border border-rose-300 text-rose-900 text-xs rounded-xl px-4 py-3 flex items-center justify-between gap-2">
            <span>
              <strong>Network Offline:</strong> Showing bundled city datasets and cached telemetry. Live hardware feeds and cloud saving will resume once reconnected.
            </span>
          </div>
        )}
        {mapFallbackNote && (
          <div className="bg-amber-50 border border-amber-200 text-amber-900 text-xs rounded-xl px-4 py-2 flex items-center justify-between">
            <span>{mapFallbackNote}</span>
            <button type="button" onClick={() => setMapFallbackNote('')} aria-label="Dismiss map notice" className="min-w-[44px] min-h-[44px] flex items-center justify-center font-bold text-amber-800 hover:text-amber-950">✕</button>
          </div>
        )}

        {/* ============================================================== */}
        {/* TAB 1: INTERACTIVE MAP & PLACEMENT OPTIMIZATION                */}
        {/* ============================================================== */}
        {activeTab === 'map' && (() => {
          const effectiveStationCount = optimizationResult.stationCount;
          const inspSite = selectedExistingStation || selectedCandidate;
          const isInspCandidate = !selectedExistingStation && Boolean(selectedCandidate);
          const inspRankIdx = isInspCandidate
            ? rankedCandidateRows.findIndex((c) => c.id === inspSite?.id)
            : -1;
          const inspIsChosen = isInspCandidate && inspRankIdx >= 0 && inspRankIdx < effectiveStationCount;
          const nearestOperational = inspSite ? getNearestExisting(inspSite.lat, inspSite.lng) : null;
          const scoreBars = isInspCandidate && inspSite ? [
            { label: 'EV Demand Density', key: 'demand', value: inspSite.demand_score ?? 0, barClass: 'bg-blue-600' },
            { label: 'Coverage Gap Void', key: 'coverageGap', value: inspSite.coverage_gap_score ?? 0, barClass: 'bg-amber-500' },
            { label: 'Road Accessibility', key: 'accessibility', value: inspSite.accessibility_score ?? 0, barClass: 'bg-indigo-600' },
            { label: 'Grid Substation Fit', key: 'gridFit', value: inspSite.grid_fit_score ?? inspSite.grid_score ?? 85, barClass: 'bg-emerald-600' },
            { label: 'Predicted Utilization', key: 'utilization', value: inspSite.utilization_score ?? 0, barClass: 'bg-purple-600' },
          ] : [];

          const weightPills = activeObjective?.weights ? [
            { label: 'Demand', val: Math.round((activeObjective.weights.demand || 0) * 100) },
            { label: 'Gap', val: Math.round((activeObjective.weights.coverageGap || 0) * 100) },
            { label: 'Access', val: Math.round((activeObjective.weights.accessibility || 0) * 100) },
            { label: 'Grid', val: Math.round((activeObjective.weights.gridFit || 0) * 100) },
            { label: 'Util', val: Math.round((activeObjective.weights.utilization || 0) * 100) },
          ] : [];

          return (
          <div className="space-y-4">
            {/* Geospatial Optimization Header & Budget Bar */}
            <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-xs space-y-3">
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
                <div className="flex items-start gap-3">
                  <div className="w-10 h-10 rounded-xl bg-blue-600 text-white flex items-center justify-center flex-shrink-0 shadow-sm">
                    <MapPin className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="text-sm font-bold text-slate-900">
                        Geospatial EV Station Siting — {cityData.name} Network Expansion
                      </h2>
                      <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-blue-100 text-blue-800 border border-blue-200">
                        {cityData.candidateSites.length} Candidates · {cityData.existingStations.length} Operational
                      </span>
                    </div>
                    <p className="text-xs text-slate-600 mt-0.5">
                      Evaluates all <strong>{cityData.candidateSites.length} candidate expansion corridors</strong> against existing infrastructure and selects the <strong>Top {effectiveStationCount}</strong> sites with minimum overlap and maximum coverage gain.
                    </p>
                  </div>
                </div>

                {/* Station Count Budget Selector */}
                <div className="flex flex-wrap items-center gap-1 bg-white p-1.5 rounded-xl border border-blue-200/80 shadow-sm max-w-full w-full sm:w-auto self-start lg:self-center">
                  <span className="text-[11px] font-bold text-slate-600 px-1.5 w-full sm:w-auto">Budget (Stations):</span>
                  <div className="flex flex-wrap items-center gap-1">
                    {Array.from({ length: cityData.candidateSites.length }, (_, i) => i + 1).map(count => (
                      <button
                        key={count}
                        type="button"
                        onClick={() => updateStationBudget(count)}
                        aria-label={`Select station budget ${count}`}
                        className={`min-w-[44px] min-h-[44px] rounded-lg font-bold text-xs transition-colors ${
                          effectiveStationCount === count
                            ? 'bg-blue-600 text-white shadow-sm'
                            : 'text-slate-700 hover:bg-slate-100 hover:text-blue-700'
                        }`}
                      >
                        {count}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Before -> After City Impact KPI Strip + Objective Weight Breakdown */}
              <div className="grid grid-cols-2 lg:grid-cols-5 gap-2.5 pt-2 border-t border-blue-200/50">
                <div className="bg-white/95 rounded-xl p-2.5 border border-slate-200/80 shadow-sm min-w-0">
                  <div className="text-[10px] font-bold uppercase tracking-wider text-slate-600">Network Coverage</div>
                  <div className="flex flex-wrap items-baseline gap-1.5 mt-0.5">
                    <span className="text-xs font-semibold text-slate-600 line-through">{optimizationResult.metrics.before.coverage}%</span>
                    <span className="text-base font-extrabold text-emerald-700">{optimizationResult.metrics.after.coverage}%</span>
                    <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-emerald-50 text-emerald-800 border border-emerald-200">
                      +{optimizationResult.metrics.impact.coverageLift}%
                    </span>
                  </div>
                </div>

                <div className="bg-white/95 rounded-xl p-2.5 border border-slate-200/80 shadow-sm min-w-0">
                  <div className="text-[10px] font-bold uppercase tracking-wider text-slate-600">Demand Served</div>
                  <div className="flex flex-wrap items-baseline gap-1.5 mt-0.5">
                    <span className="text-xs font-semibold text-slate-600">{optimizationResult.metrics.before.demandServed}%</span>
                    <span className="text-slate-600 text-xs">→</span>
                    <span className="text-base font-extrabold text-blue-700">{optimizationResult.metrics.after.demandServed}%</span>
                  </div>
                </div>

                <div className="bg-white/95 rounded-xl p-2.5 border border-slate-200/80 shadow-sm min-w-0">
                  <div className="text-[10px] font-bold uppercase tracking-wider text-slate-600">New Fast Plugs</div>
                  <div className="flex flex-wrap items-baseline gap-1.5 mt-0.5">
                    <span className="text-base font-extrabold text-slate-900">+{optimizationResult.metrics.impact.totalNewFastPlugs} DC</span>
                    <span className="text-[10px] font-semibold text-slate-600">
                      {optimizationResult.metrics.impact.totalNewAcPlugs ? `(+${optimizationResult.metrics.impact.totalNewAcPlugs} AC · ${optimizationResult.metrics.after.totalStations} hubs)` : `(${optimizationResult.metrics.after.totalStations} hubs total)`}
                    </span>
                  </div>
                </div>

                <div className="bg-white/95 rounded-xl p-2.5 border border-slate-200/80 shadow-sm min-w-0">
                  <div className="text-[10px] font-bold uppercase tracking-wider text-slate-600">Avg Site Score</div>
                  <div className="flex flex-wrap items-baseline gap-1.5 mt-0.5">
                    <span className="text-base font-extrabold text-indigo-700">{optimizationResult.metrics.impact.avgCandidateScore}/100</span>
                    <span className="text-[10px] font-semibold text-slate-600">
                      ~{optimizationResult.metrics.impact.estDailySessionsPerStation} sess/day/site
                    </span>
                  </div>
                </div>

                <div className="col-span-2 lg:col-span-1 bg-white/95 rounded-xl p-2.5 border border-slate-200/80 shadow-sm">
                  <div className="text-[10px] font-bold uppercase tracking-wider text-slate-600 mb-1">Active Weights</div>
                  <div className="flex flex-wrap gap-1">
                    {weightPills.map((w) => (
                      <span
                        key={w.label}
                        className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-slate-100 text-slate-700 border border-slate-200/70"
                      >
                        {w.label} {w.val}%
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* Controls Bar: Goal, Layer Toggles, Map Provider */}
            <div className="bg-white border border-slate-200/90 rounded-2xl p-3.5 shadow-sm flex flex-wrap items-center justify-between gap-3 text-xs">
              <div className="flex flex-wrap items-center gap-2">
                <label htmlFor="objective-select" className="font-bold text-slate-700 flex items-center gap-1">
                  <Sliders className="w-3.5 h-3.5 text-blue-600" />
                  Optimization Goal:
                </label>
                <select
                  id="objective-select"
                  aria-label="Optimization Goal"
                  value={objectiveId}
                  onChange={(e) => updateObjective(e.target.value)}
                  className="min-h-[44px] bg-slate-50 border border-slate-300 hover:border-slate-400 rounded-lg px-3 py-2 font-semibold text-slate-800 cursor-pointer transition-colors shadow-sm"
                >
                  <option value="max_coverage">Maximize Network Coverage (Fill Voids)</option>
                  <option value="high_demand">Serve Highest EV Demand Corridors</option>
                  <option value="grid_capacity">High Grid Substation Headroom</option>
                  <option value="max_utilization">Maximize Charger Utilization & ROI</option>
                  <option value="balanced">Balanced Multi-Criteria Evaluation</option>
                </select>
              </div>

              {/* Layer Toggles */}
              <div className="flex flex-wrap items-center gap-1.5 bg-slate-100/80 p-1 rounded-xl border border-slate-200/80">
                <span className="text-[11px] font-bold text-slate-700 px-1.5 flex items-center gap-1">
                  <Layers className="w-3.5 h-3.5" />
                  Layers:
                </span>
                <button
                  type="button"
                  onClick={() => setShowDemandZones((v) => !v)}
                  className={`min-h-[44px] px-3 py-2 rounded-lg text-[11px] font-bold transition-all ${
                    showDemandZones
                      ? 'bg-amber-700 text-white shadow-sm'
                      : 'text-slate-700 hover:text-slate-900'
                  }`}
                >
                  {showDemandZones ? '✓ Demand Zones' : 'Demand Zones'}
                </button>
                <button
                  type="button"
                  onClick={() => setShowCoverageCircles((v) => !v)}
                  className={`min-h-[44px] px-3 py-2 rounded-lg text-[11px] font-bold transition-all ${
                    showCoverageCircles
                      ? 'bg-blue-600 text-white shadow-sm'
                      : 'text-slate-700 hover:text-slate-900'
                  }`}
                >
                  {showCoverageCircles ? '✓ 2.5 km Radii' : '2.5 km Radii'}
                </button>
              </div>

              {/* Map Provider Selector */}
              <div className="flex flex-wrap items-center gap-1 bg-slate-100/80 p-1 rounded-xl border border-slate-200/80">
                <span className="text-[11px] font-bold text-slate-700 px-1.5">Map View:</span>
                <button
                  type="button"
                  onClick={() => setBaseMap('google_roadmap')}
                  className={`min-h-[44px] px-3 py-2 rounded-lg text-[11px] font-bold transition-all ${baseMap === 'google_roadmap' ? 'bg-white text-blue-700 shadow-sm border border-slate-200' : 'text-slate-700 hover:text-slate-900'}`}
                >
                  Road
                </button>
                <button
                  type="button"
                  onClick={() => setBaseMap('google_hybrid')}
                  className={`min-h-[44px] px-3 py-2 rounded-lg text-[11px] font-bold transition-all ${baseMap === 'google_hybrid' ? 'bg-white text-blue-700 shadow-sm border border-slate-200' : 'text-slate-700 hover:text-slate-900'}`}
                >
                  Satellite
                </button>
                <button
                  type="button"
                  onClick={() => setBaseMap('google_traffic')}
                  className={`min-h-[44px] px-3 py-2 rounded-lg text-[11px] font-bold transition-all ${baseMap === 'google_traffic' ? 'bg-rose-700 text-white shadow-sm' : 'text-slate-700 hover:text-slate-900'}`}
                >
                  Traffic
                </button>
                <button
                  type="button"
                  onClick={() => setBaseMap('dark')}
                  className={`min-h-[44px] px-3 py-2 rounded-lg text-[11px] font-bold transition-all ${baseMap === 'dark' ? 'bg-white text-blue-700 shadow-sm border border-slate-200' : 'text-slate-700 hover:text-slate-900'}`}
                >
                  Dark
                </button>
              </div>
            </div>

            {/* Map (8 cols) + Engineering Site Inspector (4 cols) */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
              <div className="lg:col-span-8 bg-white border border-slate-200/90 rounded-2xl overflow-hidden shadow-sm relative h-[520px]">
                <div ref={mapContainerRef} className="w-full h-full voltgrid-light-map" />
                {/* Floating Map Legend */}
                <div className="absolute bottom-3 left-3 z-[400] bg-white/95 backdrop-blur-sm border border-slate-200/90 rounded-xl px-3 py-2 shadow-md flex flex-wrap items-center gap-3 text-[11px] text-slate-700">
                  <span className="flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-full bg-blue-600 inline-block shadow-sm" />
                    <strong>Top {effectiveStationCount} Selected</strong>
                  </span>
                  <span className="flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-full bg-slate-400 inline-block" />
                    <span>Remaining Candidates</span>
                  </span>
                  <span className="flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-full bg-emerald-600 inline-block shadow-sm" />
                    <span>{cityData.existingStations.length} Operational</span>
                  </span>
                  {showDemandZones && (
                    <span className="flex items-center gap-1.5">
                      <span className="w-2.5 h-2.5 rounded-sm bg-amber-500/70 border border-amber-600 inline-block" />
                      <span>Underserved Demand Zone</span>
                    </span>
                  )}
                </div>
              </div>

              {/* Site Engineering Inspector Panel */}
              <div className="lg:col-span-4 bg-white border border-slate-200/90 rounded-2xl p-4 shadow-sm flex flex-col justify-between space-y-3 h-auto lg:h-[520px] overflow-y-auto">
                {inspSite ? (
                  <>
                    <div className="space-y-3">
                      <div className="flex items-start justify-between gap-2 pb-3 border-b border-slate-100">
                        <div>
                          <div className="flex flex-wrap items-center gap-1.5 mb-1">
                            {isInspCandidate ? (
                              <span className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full ${
                                inspIsChosen
                                  ? 'bg-blue-600 text-white shadow-sm'
                                  : 'bg-slate-200 text-slate-700'
                              }`}>
                                {inspIsChosen ? `Rank #${inspRankIdx + 1} Selected` : `Candidate Rank #${inspRankIdx + 1}`}
                              </span>
                            ) : (
                              <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-emerald-600 text-white shadow-sm">
                                Operational Hub
                              </span>
                            )}
                            {inspSite.zone && (
                              <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-slate-100 text-slate-600">
                                {inspSite.zone}
                              </span>
                            )}
                          </div>
                          <h3 className="text-sm font-extrabold text-slate-900 leading-snug">{inspSite.name}</h3>
                          <p className="text-[11px] text-slate-600 mt-0.5">
                            {inspSite.address || `${inspSite.lat?.toFixed(4)}, ${inspSite.lng?.toFixed(4)}`}
                          </p>
                        </div>

                        {isInspCandidate ? (
                          <div className="text-right flex-shrink-0 bg-blue-50 border border-blue-200/80 rounded-xl px-2.5 py-1.5">
                            <div className="text-[10px] font-bold uppercase text-blue-600">Score</div>
                            <div className="text-lg font-extrabold text-blue-700 leading-tight">{inspSite.composite_score}</div>
                          </div>
                        ) : (
                          <div className="text-right flex-shrink-0 bg-emerald-50 border border-emerald-200/80 rounded-xl px-2.5 py-1.5">
                            <div className="text-[10px] font-bold uppercase text-emerald-600">Output</div>
                            <div className="text-sm font-extrabold text-emerald-700 leading-tight">{inspSite.power_kw} kW</div>
                          </div>
                        )}
                      </div>

                      {isInspCandidate ? (
                        <>
                          {/* 5 Multi-Criteria Score Breakdown */}
                          <div className="space-y-2">
                            <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500 flex items-center justify-between">
                              <span>5-Factor Siting Breakdown</span>
                              <span className="text-emerald-700 font-bold">
                                +{inspSite.marginalLift ?? inspSite.estimated_coverage_lift ?? 0}% Marginal Lift
                              </span>
                            </div>
                            {scoreBars.map((bar) => (
                              <div key={bar.key} className="space-y-0.5">
                                <div className="flex justify-between text-[11px]">
                                  <span className="font-semibold text-slate-700">{bar.label}</span>
                                  <span className="font-mono font-bold text-slate-800">{bar.value}/100</span>
                                </div>
                                <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden">
                                  <div
                                    className={`h-full rounded-full ${bar.barClass}`}
                                    style={{ width: `${Math.min(100, Math.max(0, bar.value))}%` }}
                                  />
                                </div>
                              </div>
                            ))}
                          </div>

                          {/* Hardware & Nearest Station Proximity */}
                          <div className="grid grid-cols-2 gap-2 pt-2 border-t border-slate-100 text-[11px]">
                            <div className="bg-slate-50 rounded-xl p-2.5 border border-slate-200/70">
                              <span className="text-[10px] font-bold uppercase text-slate-600 block">Suggested Config</span>
                              <strong className="text-slate-800">{inspSite.suggested_config || '4x 120kW DC Fast'}</strong>
                            </div>
                            <div className="bg-slate-50 rounded-xl p-2.5 border border-slate-200/70">
                              <span className="text-[10px] font-bold uppercase text-slate-600 block">Nearest Existing Hub</span>
                              <strong className="text-slate-800">
                                {nearestOperational?.km != null ? `${nearestOperational.km} km away` : 'N/A'}
                              </strong>
                              {nearestOperational?.station && (
                                <span className="text-[10px] text-slate-600 block truncate">
                                  {nearestOperational.station.name}
                                </span>
                              )}
                            </div>
                          </div>

                          {/* Engineering Selection Reasons */}
                          {Array.isArray(inspSite.reasons) && inspSite.reasons.length > 0 && (
                            <div className="space-y-1.5 pt-2 border-t border-slate-100">
                              <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                                Why This Site Ranks Here
                              </div>
                              <ul className="space-y-1">
                                {inspSite.reasons.slice(0, 4).map((reason, rIdx) => (
                                  <li key={rIdx} className="text-[11px] text-slate-600 flex items-start gap-1.5">
                                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 flex-shrink-0 mt-0.5" />
                                    <span>{reason}</span>
                                  </li>
                                ))}
                              </ul>
                            </div>
                          )}

                          {/* Nearby Amenities */}
                          {Array.isArray(inspSite.nearby_amenities) && inspSite.nearby_amenities.length > 0 && (
                            <div className="space-y-1.5 pt-2 border-t border-slate-100">
                              <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                                Nearby Driver Amenities
                              </div>
                              <div className="flex flex-wrap gap-1">
                                {inspSite.nearby_amenities.map((amenity, aIdx) => (
                                  <span
                                    key={aIdx}
                                    className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-slate-100 text-slate-700 border border-slate-200/70"
                                  >
                                    {amenity}
                                  </span>
                                ))}
                              </div>
                            </div>
                          )}
                        </>
                      ) : (
                        <div className="space-y-3 text-xs">
                          <div className="grid grid-cols-2 gap-2">
                            <div className="bg-slate-50 rounded-xl p-2.5 border border-slate-200/70">
                              <span className="text-[10px] font-bold uppercase text-slate-600 block">Operator</span>
                              <strong className="text-slate-800">{inspSite.operator || 'Public Network'}</strong>
                            </div>
                            <div className="bg-slate-50 rounded-xl p-2.5 border border-slate-200/70">
                              <span className="text-[10px] font-bold uppercase text-slate-600 block">Charging Ports</span>
                              <strong className="text-slate-800">{inspSite.ports || inspSite.fast_plugs || 4} Active Ports</strong>
                            </div>
                          </div>
                          <div className="bg-slate-50 rounded-xl p-2.5 border border-slate-200/70">
                            <span className="text-[10px] font-bold uppercase text-slate-600 block">Charger Specification</span>
                            <strong className="text-slate-800">
                              {inspSite.charger_type || inspSite.connectors?.join(', ') || 'DC Fast (CCS2)'}
                            </strong>
                          </div>
                          <p className="text-[11px] text-slate-600 leading-relaxed bg-emerald-50/70 border border-emerald-200/70 rounded-xl p-2.5">
                            Operational baseline hub factored into coverage-void penalties so candidate expansions avoid redundant clustering within 2.5 km.
                          </p>
                        </div>
                      )}
                    </div>

                    {/* Edge AI Hardware Link Note */}
                    <div className="pt-2.5 border-t border-slate-100 text-[11px] bg-blue-50/60 border border-blue-100 rounded-xl p-2.5 text-slate-700">
                      <span className="font-bold text-blue-800 flex items-center gap-1">
                        <Cpu className="w-3.5 h-3.5 text-blue-600" />
                        Edge AI Multi-Bay Deployment Ready
                      </span>
                      <span className="text-[10px] text-slate-600 block mt-0.5">
                        Deploying our Dual-Bay Edge AI Load Balancer at recommended hubs eliminates unnecessary transformer upgrades by dynamically splitting power across Bays 1 & 2.
                      </span>
                    </div>
                  </>
                ) : (
                  <div className="text-xs text-slate-500 text-center py-10">
                    Click any candidate or operational marker on the map to inspect engineering metrics.
                  </div>
                )}
              </div>
            </div>

            {/* Recommended Stations Summary Cards Grid */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <h2 className="text-xs font-bold uppercase tracking-wider text-slate-600">
                  Top {optimizationResult.selectedCandidates.length} Selected Locations ({activeObjective?.name})
                </h2>
                <button
                  type="button"
                  onClick={() => updateDashboardTab('directory')}
                  className="min-h-[44px] px-2 text-xs font-bold text-blue-700 hover:text-blue-900 flex items-center gap-1"
                >
                  Compare All {cityData.candidateSites.length} Sites in Directory
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
                {optimizationResult.selectedCandidates.map((cand, idx) => (
                  <div
                    key={cand.id}
                    onClick={() => focusSiteOnMap(cand, true)}
                    className={`p-4 rounded-2xl border transition-all cursor-pointer ${
                      !selectedExistingStation && selectedCandidate?.id === cand.id
                        ? 'bg-gradient-to-b from-blue-50/70 to-white border-2 border-blue-500 shadow-md ring-2 ring-blue-500/10'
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
                    <h3 className="text-sm font-bold text-slate-900">{cand.name}</h3>
                    <p className="text-xs text-slate-600 mt-1 line-clamp-1">{cand.address || cand.zone}</p>

                    <div className="mt-3 pt-2.5 border-t border-slate-100 grid grid-cols-3 gap-2 text-[11px]">
                      <div>
                        <span className="text-slate-600 block text-[10px]">Marginal Lift</span>
                        <strong className="text-emerald-700 font-bold">+{cand.marginalLift ?? cand.estimated_coverage_lift}%</strong>
                      </div>
                      <div>
                        <span className="text-slate-600 block text-[10px]">Grid Score</span>
                        <strong className="text-slate-800 font-semibold">{cand.grid_fit_score ?? cand.grid_score ?? 85}/100</strong>
                      </div>
                      <div>
                        <span className="text-slate-600 block text-[10px]">Fast Plugs</span>
                        <strong className="text-slate-800 font-semibold">{cand.suggested_config || '4x 120kW DC'}</strong>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
          );
        })()}

        {/* ============================================================== */}
        {/* TAB 2: ALL LOCATIONS DIRECTORY (RANKED CANDIDATES + EXISTING)  */}
        {/* ============================================================== */}
        {activeTab === 'directory' && (() => {
          const searchLower = directorySearch.trim().toLowerCase();
          const filteredCandidates = rankedCandidateRows.filter((cand) => {
            if (directoryFilter === 'selected' && !cand.isChosen) return false;
            if (directoryFilter === 'remaining' && cand.isChosen) return false;
            if (!searchLower) return true;
            return (
              cand.name?.toLowerCase().includes(searchLower) ||
              cand.address?.toLowerCase().includes(searchLower) ||
              cand.zone?.toLowerCase().includes(searchLower)
            );
          });
          const filteredExisting = cityData.existingStations.filter((stn) => {
            if (!searchLower) return true;
            return (
              stn.name?.toLowerCase().includes(searchLower) ||
              stn.operator?.toLowerCase().includes(searchLower) ||
              stn.address?.toLowerCase().includes(searchLower)
            );
          });

          return (
          <div className="space-y-6">
            {/* Search & Filter Toolbar */}
            <div className="bg-white border border-slate-200/90 rounded-2xl p-3.5 shadow-sm flex flex-wrap items-center justify-between gap-3 text-xs">
              <div className="flex flex-wrap items-center gap-2 flex-1 min-w-[240px]">
                <label htmlFor="directory-search" className="sr-only">Search charging sites or operators</label>
                <input
                  id="directory-search"
                  type="text"
                  aria-label={`Search ${cityData.name} sites or operators`}
                  value={directorySearch}
                  onChange={(e) => setDirectorySearch(e.target.value)}
                  placeholder={`Search ${cityData.name} sites or operators...`}
                  className="min-h-[44px] w-full sm:w-80 bg-slate-50 border border-slate-300 focus:border-blue-600 focus:bg-white rounded-xl px-3 py-2 text-xs font-medium text-slate-800 outline-none transition-colors"
                />
                {directorySearch && (
                  <button
                    type="button"
                    onClick={() => setDirectorySearch('')}
                    className="min-h-[44px] px-3 py-2 text-[11px] font-bold text-slate-700 hover:text-slate-900 bg-slate-100 rounded-lg"
                  >
                    Clear
                  </button>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-1.5 bg-slate-100/80 p-1 rounded-xl border border-slate-200/80">
                <button
                  type="button"
                  onClick={() => setDirectoryFilter('all')}
                  className={`min-h-[44px] px-3 py-2 rounded-lg text-[11px] font-bold transition-all ${
                    directoryFilter === 'all' ? 'bg-white text-blue-700 shadow-sm border border-slate-200' : 'text-slate-700 hover:text-slate-900'
                  }`}
                >
                  All ({rankedCandidateRows.length})
                </button>
                <button
                  type="button"
                  onClick={() => setDirectoryFilter('selected')}
                  className={`min-h-[44px] px-3 py-2 rounded-lg text-[11px] font-bold transition-all ${
                    directoryFilter === 'selected' ? 'bg-blue-600 text-white shadow-sm' : 'text-slate-700 hover:text-slate-900'
                  }`}
                >
                  Top {optimizationResult.stationCount} Selected
                </button>
                <button
                  type="button"
                  onClick={() => setDirectoryFilter('remaining')}
                  className={`min-h-[44px] px-3 py-2 rounded-lg text-[11px] font-bold transition-all ${
                    directoryFilter === 'remaining' ? 'bg-white text-slate-900 shadow-sm border border-slate-200' : 'text-slate-700 hover:text-slate-900'
                  }`}
                >
                  Remaining ({Math.max(0, rankedCandidateRows.length - optimizationResult.stationCount)})
                </button>
              </div>
            </div>

            {/* Candidate Expansion Locations Table */}
            <div className="bg-white border border-slate-200/90 rounded-2xl p-5 shadow-sm space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-100">
                <div>
                  <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
                    <MapPin className="w-5 h-5 text-blue-600" />
                    Candidate Expansion Locations ({filteredCandidates.length} of {rankedCandidateRows.length} Ranked)
                  </h2>
                  <p className="text-xs text-slate-600 mt-0.5">
                    Dynamically sorted by <strong>{activeObjective?.name}</strong> — Target Selection: Top {optimizationResult.stationCount}
                  </p>
                </div>
                <span className="text-xs bg-blue-50 text-blue-700 font-bold px-3 py-1 rounded-full border border-blue-100 shadow-sm">
                  Goal: {activeObjective?.name}
                </span>
              </div>

              {/* Mobile Card List (Zero Horizontal Scroll on Phones/Narrow Panes) */}
              <div className="grid grid-cols-1 gap-3 md:hidden">
                {filteredCandidates.map((cand) => {
                  const nearest = getNearestExisting(cand.lat, cand.lng);
                  return (
                    <div key={cand.id} className={`rounded-xl border p-3.5 space-y-2.5 ${cand.isChosen ? 'bg-blue-50/40 border-blue-200' : 'bg-white border-slate-200'}`}>
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          {cand.isChosen ? (
                            <span className="inline-flex items-center gap-1 bg-blue-600 text-white font-bold px-2 py-0.5 rounded-full text-[10px] mb-1">
                              <CheckCircle2 className="w-3 h-3" /> Recommended #{cand.finalRank}
                            </span>
                          ) : (
                            <span className="inline-block text-[10px] font-mono font-bold text-slate-500 mb-1">Rank #{cand.finalRank}</span>
                          )}
                          <h3 className="text-sm font-bold text-slate-900 leading-snug">{cand.name}</h3>
                          <p className="text-[11px] text-slate-500">
                            {cand.address && !cand.address.startsWith(cand.name) ? cand.address : (cand.zone || `${cityData.name} Corridor`)}
                          </p>
                        </div>
                        <span className="text-xs font-mono font-bold text-blue-700 bg-blue-50 px-2 py-1 rounded-lg border border-blue-200 shrink-0">
                          {cand.composite_score}/100
                        </span>
                      </div>
                      <div className="grid grid-cols-3 gap-2 text-[11px] pt-2 border-t border-slate-100">
                        <div><span className="text-slate-400 block text-[10px]">Demand / Gap</span><strong>{cand.demand_score} / {cand.coverage_gap_score}</strong></div>
                        <div><span className="text-slate-400 block text-[10px]">Grid Fit</span><strong>{cand.grid_fit_score || cand.grid_score || 86}/100</strong></div>
                        <div><span className="text-slate-400 block text-[10px]">Nearest Hub</span><strong>{nearest?.km != null ? `${nearest.km} km` : 'N/A'}</strong></div>
                      </div>
                      <div className="flex items-center justify-between gap-2 pt-1">
                        <span className="text-[11px] font-medium text-slate-600">{cand.suggested_config || '4x 120kW DC Fast'}</span>
                        <button
                          type="button"
                          onClick={() => focusSiteOnMap(cand, true)}
                          className="min-h-[40px] px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-bold text-[11px] shrink-0"
                        >
                          View on Map →
                        </button>
                      </div>
                    </div>
                  );
                })}
                {filteredCandidates.length === 0 && (
                  <div className="p-6 text-center text-slate-500 text-xs">No candidate locations match your current search/filter.</div>
                )}
              </div>

              <div className="hidden md:block overflow-x-auto rounded-xl border border-slate-100">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-50/90 text-slate-500 font-bold text-[10px] tracking-wider uppercase border-b border-slate-200/80">
                    <tr>
                      <th className="p-3.5">Rank / Status</th>
                      <th className="p-3.5">Location Name</th>
                      <th className="p-3.5">Demand</th>
                      <th className="p-3.5">Coverage Gap</th>
                      <th className="p-3.5">Grid Fit</th>
                      <th className="p-3.5">Nearest Existing</th>
                      <th className="p-3.5">Composite Score</th>
                      <th className="p-3.5">Suggested Config</th>
                      <th className="p-3.5 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {filteredCandidates.map((cand) => {
                      const nearest = getNearestExisting(cand.lat, cand.lng);
                      return (
                        <tr key={cand.id} className={cand.isChosen ? 'bg-blue-50/35 hover:bg-blue-50/60 transition-colors' : 'hover:bg-slate-50/80 transition-colors'}>
                          <td className="p-3.5 font-semibold whitespace-nowrap">
                            {cand.isChosen ? (
                              <span className="inline-flex items-center gap-1 bg-blue-600 text-white font-bold px-2.5 py-0.5 rounded-full text-[11px] shadow-sm">
                                <CheckCircle2 className="w-3 h-3" />
                                Recommended #{cand.finalRank}
                              </span>
                            ) : (
                              <span className="text-slate-500 font-mono text-[11px]">Rank #{cand.finalRank}</span>
                            )}
                          </td>
                          <td className="p-3.5">
                            <div className="font-bold text-slate-900">{cand.name}</div>
                            <div className="text-[10px] text-slate-500">
                              {cand.address && !cand.address.startsWith(cand.name) ? cand.address : (cand.zone || `${cityData.name} Expansion Corridor`)}
                            </div>
                          </td>
                          <td className="p-3.5 font-mono font-medium text-slate-700">{cand.demand_score}/100</td>
                          <td className="p-3.5 font-mono font-medium text-slate-700">{cand.coverage_gap_score}/100</td>
                          <td className="p-3.5 font-mono font-medium text-slate-700">{cand.grid_fit_score || cand.grid_score || 86}/100</td>
                          <td className="p-3.5 font-mono text-[11px] text-slate-600 whitespace-nowrap">
                            {nearest?.km != null ? `${nearest.km} km` : 'N/A'}
                          </td>
                          <td className="p-3.5 font-mono font-bold text-blue-600">{cand.composite_score}/100</td>
                          <td className="p-3.5 text-slate-600 font-medium whitespace-nowrap">{cand.suggested_config || '4x 120kW DC Fast'}</td>
                          <td className="p-3.5 text-right whitespace-nowrap">
                            <button
                              onClick={() => focusSiteOnMap(cand, true)}
                              className="px-3 py-1 bg-blue-50 hover:bg-blue-600 hover:text-white text-blue-700 rounded-lg font-bold text-[11px] transition-colors shadow-sm"
                            >
                              View on Map →
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                    {filteredCandidates.length === 0 && (
                      <tr>
                        <td colSpan={9} className="p-6 text-center text-slate-500">
                          No candidate locations match your current search/filter.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Operational Stations Directory Table */}
            <div className="bg-white border border-slate-200/90 rounded-2xl p-5 shadow-sm space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-100">
                <div>
                  <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
                    <Zap className="w-5 h-5 text-emerald-600" />
                    Operational Charging Stations Directory ({filteredExisting.length} of {cityData.existingStations.length} Active Hubs)
                  </h2>
                  <p className="text-xs text-slate-600 mt-0.5">
                    Currently active public and private charging stations across {cityData.name}
                  </p>
                </div>
                <span className="text-xs bg-emerald-50 text-emerald-800 font-bold px-3 py-1 rounded-full border border-emerald-200 shadow-sm">
                  {cityData.existingStations.reduce((acc, s) => acc + (s.ports || s.fast_plugs || 4), 0)} Total Charging Ports
                </span>
              </div>

              {/* Mobile Card List (Existing Operational Stations) */}
              <div className="grid grid-cols-1 gap-3 md:hidden">
                {filteredExisting.map((stn, idx) => (
                  <div key={stn.id} className="rounded-xl border border-slate-200 bg-white p-3.5 space-y-2.5">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <span className="text-[10px] font-mono text-slate-400">#{idx + 1} · {stn.operator}</span>
                        <h3 className="text-sm font-bold text-slate-900 leading-snug">{stn.name}</h3>
                      </div>
                      <span className="bg-emerald-50 text-emerald-700 font-mono font-bold px-2 py-0.5 rounded-lg border border-emerald-200 text-[11px] shrink-0">
                        {stn.power_kw} kW
                      </span>
                    </div>
                    <div className="flex items-center justify-between gap-2 pt-2 border-t border-slate-100 text-[11px]">
                      <span className="text-slate-600">{stn.ports || stn.fast_plugs || 4} Ports · {stn.charger_type || stn.connectors?.join(', ') || 'CCS2 Fast'}</span>
                      <button
                        type="button"
                        onClick={() => focusSiteOnMap(stn, false)}
                        className="min-h-[40px] px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg font-bold text-[11px] shrink-0"
                      >
                        View on Map →
                      </button>
                    </div>
                  </div>
                ))}
                {filteredExisting.length === 0 && (
                  <div className="p-6 text-center text-slate-500 text-xs">No operational stations match your search query.</div>
                )}
              </div>

              <div className="hidden md:block overflow-x-auto rounded-xl border border-slate-100">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-50/90 text-slate-600 font-bold text-[10px] tracking-wider uppercase border-b border-slate-200/80">
                    <tr>
                      <th className="p-3.5">#</th>
                      <th className="p-3.5">Station Name</th>
                      <th className="p-3.5">Operator</th>
                      <th className="p-3.5">Charging Ports</th>
                      <th className="p-3.5">Max Power</th>
                      <th className="p-3.5">Charger Specification</th>
                      <th className="p-3.5">Status</th>
                      <th className="p-3.5 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {filteredExisting.map((stn, idx) => (
                      <tr key={stn.id} className="hover:bg-slate-50/80 transition-colors">
                        <td className="p-3.5 font-mono text-slate-600">{idx + 1}</td>
                        <td className="p-3.5 font-bold text-slate-900">{stn.name}</td>
                        <td className="p-3.5 text-slate-700 font-medium">{stn.operator}</td>
                        <td className="p-3.5 font-mono font-bold text-slate-800">{stn.ports || stn.fast_plugs || 4} Ports</td>
                        <td className="p-3.5 font-mono font-bold text-emerald-700">{stn.power_kw} kW</td>
                        <td className="p-3.5 text-slate-600">{stn.charger_type || stn.connectors?.join(', ') || 'DC Fast (CCS2)'}</td>
                        <td className="p-3.5 whitespace-nowrap">
                          <span className="inline-flex items-center gap-1 bg-emerald-50 text-emerald-700 font-bold px-2.5 py-0.5 rounded-full text-[11px] border border-emerald-100">
                            ● Active 24/7
                          </span>
                        </td>
                        <td className="p-3.5 text-right whitespace-nowrap">
                          <button
                            onClick={() => focusSiteOnMap(stn, false)}
                            className="px-3 py-1 bg-emerald-50 hover:bg-emerald-600 hover:text-white text-emerald-700 rounded-lg font-bold text-[11px] transition-colors shadow-sm"
                          >
                            View on Map →
                          </button>
                        </td>
                      </tr>
                    ))}
                    {filteredExisting.length === 0 && (
                      <tr>
                        <td colSpan={8} className="p-6 text-center text-slate-500">
                          No operational stations match your search query.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
          );
        })()}

        {/* ============================================================== */}
        {/* TAB 3: LIVE DUAL-BAY IOT HARDWARE MONITOR (ZERO DEMO DATA)     */}
        {/* ============================================================== */}
        {activeTab === 'hardware' && (() => {
          const b1Online = isLiveActive && tbStatus === 'CONNECTED' && Boolean(tbLiveMetrics);
          const b2Online = isLiveActive && tbBay2Connected && Boolean(tbBay2Metrics);
          const totalStationW = Math.round((b1Online ? (tbLiveMetrics.powerWatts ?? 0) : 0) + (b2Online ? (tbBay2Metrics.powerWatts ?? 0) : 0));
          const totalWh = ((b1Online ? (tbLiveMetrics.energyWh ?? 0) : 0) + (b2Online ? (tbBay2Metrics.energyWh ?? 0) : 0)).toFixed(2);
          const totalCost = ((b1Online ? (tbLiveMetrics.sessionCostINR ?? 0) : 0) + (b2Online ? (tbBay2Metrics.sessionCostINR ?? 0) : 0)).toFixed(2);
          const stationMaxW = 3000;
          const activeBayCount = (b1Online && tbLiveMetrics.bayStatus === 'CHARGING' ? 1 : 0) + (b2Online && tbBay2Metrics.bayStatus === 'CHARGING' ? 1 : 0);

          const renderHardwareBayCard = (bayKey, title, subtitle, online, m, accent) => {
            const isCharging = online && m?.bayStatus === 'CHARGING';
            const throttle = m?.throttleLevel ?? 100;
            const decision = m?.loadDecision || m?.bayStatus || 'OFFLINE';
            const isRedSolid = isCharging && (throttle <= 50 || decision === 'DEFER');
            const isRedBlink = isCharging && !isRedSolid && throttle < 100;
            const isGreen = isCharging && !isRedSolid && !isRedBlink;
            const currentPct = online && m?.current !== null ? Math.min(100, Math.round((m.current / 16) * 100)) : 0;

            const statusLabel = opsMode === 'lab'
              ? (!online ? 'LED & Relay Offline'
                  : !isCharging ? 'Green/Red LEDs OFF • Relay OPEN'
                  : isRedSolid ? 'Strong Solid Red LED • Relay 50% / Trip'
                  : isRedBlink ? 'Blinking Red LED • Relay 70% Cycling'
                  : 'Green LED Glowing • Relay Solid ON')
              : (!online ? 'Dispenser Offline'
                  : !isCharging ? 'Dispenser Ready • Contactor Open'
                  : isRedSolid ? 'Throttled 50% • Grid Protection'
                  : isRedBlink ? 'Smart Taper 70% • Balanced'
                  : 'Charging 100% • Contactor Closed');

            return (
              <div
                key={bayKey}
                className={`rounded-2xl p-5 border shadow-sm space-y-4 transition-all ${
                  !online
                    ? 'bg-slate-50/70 border-slate-200/80'
                    : accent === 'blue'
                      ? 'bg-gradient-to-br from-white via-blue-50/30 to-emerald-50/30 border-blue-200'
                      : 'bg-gradient-to-br from-white via-indigo-50/30 to-purple-50/30 border-indigo-200'
                }`}
              >
                {/* Bay Header */}
                <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-200/80">
                  <div>
                    <h3 className="text-sm font-extrabold text-slate-900 flex items-center gap-2">
                      <span className={`w-2.5 h-2.5 rounded-full ${
                        !online ? 'bg-slate-400' : isCharging ? 'bg-emerald-500 animate-pulse' : 'bg-blue-400'
                      }`} />
                      {title}
                    </h3>
                    <span className="text-[11px] font-mono text-slate-600">{subtitle}</span>
                  </div>

                  <div className="flex items-center gap-1.5">
                    <span className={`px-2.5 py-1 rounded-full text-[11px] font-bold ${
                      !online
                        ? 'bg-slate-200 text-slate-600'
                        : isCharging
                          ? 'bg-emerald-100 text-emerald-800 border border-emerald-200'
                          : 'bg-slate-100 text-slate-700 border border-slate-200'
                    }`}>
                      {online ? (m.bayStatus || 'ONLINE') : 'NOT CONNECTED'}
                    </span>

                    {online && (
                      <span className={`px-2.5 py-1 rounded-full text-[11px] font-mono font-bold border ${
                        isRedSolid ? 'bg-rose-100 text-rose-800 border-rose-200'
                          : isRedBlink ? 'bg-amber-100 text-amber-800 border-amber-200'
                          : isGreen ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                          : 'bg-white text-slate-700 border-slate-200'
                      }`}>
                        {decision} ({throttle}%)
                      </span>
                    )}
                  </div>
                </div>

                {/* Live Hardware LED & Relay Mirror */}
                <div className="bg-white/90 rounded-xl px-3.5 py-2.5 border border-slate-200/80 flex flex-wrap items-center justify-between gap-2 text-xs">
                  <div className="flex items-center gap-2">
                    <span className={`w-3 h-3 rounded-full border ${
                      !online ? 'bg-slate-200 border-slate-300'
                        : isRedSolid ? 'bg-rose-600 border-rose-700 shadow-[0_0_8px_rgba(225,29,72,0.7)]'
                        : isRedBlink ? 'bg-rose-500 border-rose-600 animate-ping'
                        : isGreen ? 'bg-emerald-500 border-emerald-600 shadow-[0_0_8px_rgba(16,185,129,0.7)]'
                        : 'bg-slate-200 border-slate-300'
                    }`} />
                    <span className="font-semibold text-slate-700">
                      {statusLabel}
                    </span>
                  </div>
                  <span className="font-mono text-[11px] text-slate-500">
                    {online && bayKey === 'BAY_1' && m.bay1SocPct !== null ? `SoC: ${m.bay1SocPct}%`
                      : online && bayKey === 'BAY_2' && m.bay2SocPct !== null ? `SoC: ${m.bay2SocPct}%` : 'Live Feed'}
                  </span>
                </div>

                {/* Primary 4 Live Metrics */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  <div className="bg-white rounded-xl p-3 border border-slate-200/80">
                    <span className="text-[10px] font-bold uppercase text-slate-600 block">Grid Voltage</span>
                    <strong className="text-lg font-mono font-bold text-slate-900 mt-0.5 block">
                      {online && m.voltage !== null ? `${m.voltage} V` : '—'}
                    </strong>
                    <span className="text-[10px] text-slate-600">0–250 V range</span>
                  </div>

                  <div className="bg-white rounded-xl p-3 border border-slate-200/80">
                    <span className="text-[10px] font-bold uppercase text-slate-600 block">Current Draw</span>
                    <strong className={`text-lg font-mono font-bold mt-0.5 block ${
                      online && (m.current ?? 0) > 16 ? 'text-rose-700' : 'text-emerald-700'
                    }`}>
                      {online && m.current !== null ? `${m.current} A` : '—'}
                    </strong>
                    <div className="w-full bg-slate-100 h-1.5 rounded-full mt-1 overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all ${
                          online && (m.current ?? 0) > 16 ? 'bg-rose-500' : 'bg-emerald-500'
                        }`}
                        style={{ width: `${currentPct}%` }}
                      />
                    </div>
                  </div>

                  <div className="bg-white rounded-xl p-3 border border-slate-200/80">
                    <span className="text-[10px] font-bold uppercase text-slate-600 block">Active Power</span>
                    <strong className="text-lg font-mono font-bold text-blue-700 mt-0.5 block">
                      {online && m.powerWatts !== null ? `${m.powerWatts} W` : '—'}
                    </strong>
                    <span className="text-[10px] text-slate-600">Live V × I</span>
                  </div>

                  <div className="bg-white rounded-xl p-3 border border-slate-200/80">
                    <span className="text-[10px] font-bold uppercase text-slate-600 block">Sensor Temp</span>
                    <strong className={`text-lg font-mono font-bold mt-0.5 block ${
                      online && (m.temperature ?? 0) >= 60 ? 'text-rose-700' : online && (m.temperature ?? 0) >= 48 ? 'text-amber-700' : 'text-emerald-700'
                    }`}>
                      {online && m.temperature !== null ? `${m.temperature} °C` : '—'}
                    </strong>
                    <span className="text-[10px] text-slate-600">Warn 48°C • Cutoff 60°C</span>
                  </div>
                </div>

                {/* Billing & Edge AI Footer */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="bg-white rounded-xl p-3 border border-slate-200/80 flex items-center justify-between">
                    <div>
                      <span className="text-[10px] font-bold uppercase text-slate-600 block">Session Energy &amp; Tariff</span>
                      <strong className="text-sm font-mono font-bold text-emerald-700">
                        {online && m.energyWh !== null ? `${m.energyWh.toFixed(2)} Wh` : '—'}
                      </strong>
                    </div>
                    <div className="text-right font-mono">
                      <strong className="text-sm text-slate-900 block">
                        {online && m.sessionCostINR !== null ? `₹${m.sessionCostINR.toFixed(2)}` : '—'}
                      </strong>
                      <span className="text-[10px] text-slate-600">
                        {online ? `@ ₹${m.tariffRateINR ?? 12}/kWh` : 'Off'}
                      </span>
                    </div>
                  </div>

                  <div className="bg-white rounded-xl p-3 border border-slate-200/80 flex items-center justify-between">
                    <div>
                      <span className="text-[10px] font-bold uppercase text-slate-600 block">On-Chip Edge AI</span>
                      <strong className="text-sm font-mono font-bold text-purple-700">
                        {online && m.predictedArrivalProb !== null ? `${Math.round(m.predictedArrivalProb * 100)}% Arrival` : '—'}
                      </strong>
                    </div>
                    <div className="text-right font-mono">
                      <strong className="text-sm text-slate-900 block">
                        {online ? `${m.predictedDurationMin ?? 0} min` : '—'}
                      </strong>
                      <span className="text-[10px] text-slate-500">Est. Duration</span>
                    </div>
                  </div>
                </div>
              </div>
            );
          };

          return (
          <div className="space-y-6">
            <div className="bg-white border border-slate-200/90 rounded-2xl p-5 shadow-sm space-y-5">
              {/* Header and Controls */}
              <div className="flex flex-col md:flex-row md:items-center justify-between pb-4 border-b border-slate-100 gap-3">
                <div>
                  <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
                    <Cpu className="w-5 h-5 text-blue-600 shrink-0" />
                    {opsMode === 'lab'
                      ? 'Dual-Bay IoT Hardware Monitor (BAY 1 & BAY 2)'
                      : 'Live Charger Operations & Safety Telemetry'}
                  </h2>
                  <p className="text-xs text-slate-600 mt-0.5">
                    {opsMode === 'lab'
                      ? 'Real-time telemetry streamed over ThingsBoard Cloud from your physical ESP32 breadboard and VS Code Wokwi node'
                      : 'Real-time dispenser voltage, current, thermal protection (60°C cutoff), and Edge AI status via secure cloud bridge'}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <div className="inline-flex bg-slate-100 p-0.5 rounded-xl border border-slate-200 text-[11px]">
                    <button
                      type="button"
                      onClick={() => setOpsMode('customer')}
                      className={`px-2.5 py-1 rounded-lg font-bold transition-all ${
                        opsMode === 'customer' ? 'bg-white text-blue-700 shadow-xs' : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      Customer View
                    </button>
                    <button
                      type="button"
                      onClick={() => setOpsMode('lab')}
                      className={`px-2.5 py-1 rounded-lg font-bold transition-all ${
                        opsMode === 'lab' ? 'bg-white text-indigo-700 shadow-xs' : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      Hardware Lab
                    </button>
                  </div>
                  <span className={`px-3 py-1 rounded-full text-xs font-bold border ${
                    !isLiveActive
                      ? 'bg-slate-100 text-slate-600 border-slate-200'
                      : systemStatus === 'TRIPPED'
                        ? 'bg-rose-50 text-rose-800 border-rose-200 animate-pulse'
                        : 'bg-emerald-50 text-emerald-800 border-emerald-200'
                  }`}>
                    {!isLiveActive ? 'Disconnected' : tbStatus === 'CONNECTED' ? `Live (${activeBayCount}/2 Charging)` : tbStatus}
                  </span>

                  {!isLiveActive ? (
                    <button
                      onClick={() => {
                        setIsLiveActive(true);
                        setTbStatus('CONNECTING');
                      }}
                      className="px-4 py-1.5 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold rounded-xl shadow-sm flex items-center gap-1.5 transition-all"
                    >
                      <Wifi className="w-3.5 h-3.5" />
                      Connect Live Bays
                    </button>
                  ) : (
                    <button
                      onClick={disconnectHardwareFeed}
                      className="px-3.5 py-1.5 bg-slate-200 hover:bg-slate-300 text-slate-800 text-xs font-semibold rounded-xl flex items-center gap-1.5 transition-all"
                    >
                      <WifiOff className="w-3.5 h-3.5" />
                      Disconnect
                    </button>
                  )}

                  <button
                    onClick={() => {
                      const usingServer = tbConfig.useServerBackend !== false;
                      setTempConfig({
                        ...tbConfig,
                        token: usingServer ? '' : (tbConfig.token || ''),
                        bay2Token: usingServer ? '' : (tbConfig.bay2Token || '')
                      });
                      setTestResult(null);
                      setIsTbModalOpen(true);
                    }}
                    className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 border border-slate-200/90 text-slate-700 text-xs font-semibold rounded-xl flex items-center gap-1.5 transition-all"
                  >
                    <Settings className="w-3.5 h-3.5" />
                    Configure
                  </button>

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

              {/* Connection Prompt when Disconnected (Zero fake/demo numbers) */}
              {!isLiveActive && (
                <div className="bg-slate-50 border border-dashed border-slate-300 rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="space-y-1">
                    <h3 className="text-sm font-bold text-slate-900">Hardware Feed Disconnected</h3>
                    <p className="text-xs text-slate-600">
                      {opsMode === 'lab'
                        ? <>All meters show <span className="font-mono font-bold">—</span> until live data arrives from your ESP32 breadboard (BAY 1) or VS Code Wokwi (BAY 2).</>
                        : <>All meters show <span className="font-mono font-bold">—</span> until live telemetry arrives from Charger Bay A and Charger Bay B.</>}
                    </p>
                  </div>
                  <button
                    onClick={() => {
                      setIsLiveActive(true);
                      setTbStatus('CONNECTING');
                    }}
                    className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold rounded-xl shadow-sm whitespace-nowrap flex items-center gap-1.5 self-start sm:self-auto"
                  >
                    <Wifi className="w-3.5 h-3.5" />
                    Connect to ThingsBoard Now
                  </button>
                </div>
              )}

              {/* Connection Error Banner */}
              {isLiveActive && tbStatus === 'ERROR' && (
                <div className="bg-rose-50 border border-rose-200 rounded-xl p-3.5 text-xs text-rose-900 flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <AlertTriangle className="w-4 h-4 text-rose-600 flex-shrink-0" />
                    <span><strong>Connection Error:</strong> {tbError || 'Could not reach ThingsBoard device'}</span>
                  </div>
                  <button
                    onClick={() => {
                      setTempConfig({ ...tbConfig });
                      setTestResult(null);
                      setIsTbModalOpen(true);
                    }}
                    className="px-3 py-1 bg-rose-600 hover:bg-rose-700 text-white rounded-lg font-bold"
                  >
                    Check Tokens
                  </button>
                </div>
              )}

              {/* Station Live Aggregate KPI Bar (Only when connected) */}
              {isLiveActive && tbStatus === 'CONNECTED' && (
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 bg-gradient-to-r from-slate-900 to-blue-950 text-white rounded-2xl p-4 shadow-sm">
                  <div>
                    <span className="text-[10px] uppercase tracking-wider text-slate-300 block">Combined Station Load</span>
                    <strong className="text-lg font-mono font-bold block mt-0.5">
                      {totalStationW} W <span className="text-xs font-normal text-slate-300">/ {stationMaxW} W</span>
                    </strong>
                    <div className="w-full bg-white/15 h-1.5 rounded-full mt-1.5 overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all ${totalStationW > stationMaxW ? 'bg-rose-400' : 'bg-emerald-400'}`}
                        style={{ width: `${Math.min(100, Math.round((totalStationW / stationMaxW) * 100))}%` }}
                      />
                    </div>
                  </div>
                  <div>
                    <span className="text-[10px] uppercase tracking-wider text-slate-300 block">Total Session Energy</span>
                    <strong className="text-lg font-mono font-bold text-emerald-300 block mt-0.5">{totalWh} Wh</strong>
                    <span className="text-[11px] text-slate-300 font-mono">Billed: ₹{totalCost}</span>
                  </div>
                  <div>
                    <span className="text-[10px] uppercase tracking-wider text-slate-300 block">Active Edge AI Rule</span>
                    <strong className="text-xs font-semibold text-blue-200 block mt-1 leading-snug">
                      {tbLiveMetrics?.stationPriorityReason || 'Monitoring station load'}
                    </strong>
                  </div>
                  <div className="flex flex-col justify-between items-start lg:items-end">
                    <span className="text-[10px] uppercase tracking-wider text-slate-300 block">Live Polling (1.0s)</span>
                    <span className="text-xs font-mono text-emerald-300 mt-1 flex items-center gap-1.5">
                      <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
                      Synced {tbLastUpdated || 'now'}
                    </span>
                  </div>
                </div>
              )}

              {/* Embedded ThingsBoard Dashboard if URL configured */}
              {viewEmbedDashboard && tbConfig.dashboardUrl && (
                <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200/90 space-y-3">
                  <div className="flex items-center justify-between">
                    <h3 className="text-xs font-bold text-slate-800 flex items-center gap-2">
                      <ExternalLink className="w-4 h-4 text-purple-600" />
                      Embedded ThingsBoard IoT Platform
                    </h3>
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

              {/* Separate BAY 1 & BAY 2 Live Cards */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                {renderHardwareBayCard(
                  'BAY_1',
                  opsMode === 'lab' ? 'BAY 1 — Physical Breadboard (COM5)' : 'Charger Bay A — Primary CCS2 Dispenser',
                  opsMode === 'lab' ? 'Secured via /api/telemetry (Server Env Token)' : 'Cloud Telemetry Active • Hub Node #1',
                  b1Online,
                  tbLiveMetrics,
                  'blue'
                )}
                {renderHardwareBayCard(
                  'BAY_2',
                  opsMode === 'lab' ? 'BAY 2 — VS Code Wokwi ESP32' : 'Charger Bay B — Secondary CCS2 Dispenser',
                  opsMode === 'lab' ? 'Secured via /api/telemetry (Server Env Token)' : 'Cloud Telemetry Active • Hub Node #2',
                  b2Online,
                  tbBay2Metrics,
                  'indigo'
                )}
              </div>

              {/* Authenticated Remote Breaker Controls */}
              <div className="bg-slate-50/90 border border-slate-200 rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider">Remote Circuit Breaker Control (BAY 1)</h3>
                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${
                      isAdmin ? 'bg-emerald-50 text-emerald-700 border-emerald-200' : 'bg-amber-50 text-amber-800 border-amber-200'
                    }`}>
                      {isAdmin ? 'Admin Unlocked' : 'Admin Only'}
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-500 mt-0.5">
                    {controlFeedback || (isAdmin
                      ? 'Send live START, STOP, or EMERGENCY CUTOFF commands to the ESP32 relay.'
                      : 'Sign in with an Administrator account to operate physical ESP32 relays.')}
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    disabled={!isAdmin}
                    title={!isAdmin ? 'Administrator sign-in required' : 'Start Bay 1 charging'}
                    onClick={() => handleHardwareCommand('START', 'BAY_1')}
                    className="px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-45 disabled:cursor-not-allowed text-white text-xs font-bold flex items-center gap-1"
                  >
                    <Play className="w-3.5 h-3.5" />
                    START
                  </button>
                  <button
                    type="button"
                    disabled={!isAdmin}
                    title={!isAdmin ? 'Administrator sign-in required' : 'Stop Bay 1 charging'}
                    onClick={() => handleHardwareCommand('STOP', 'BAY_1')}
                    className="px-3 py-1.5 rounded-xl bg-slate-700 hover:bg-slate-800 disabled:opacity-45 disabled:cursor-not-allowed text-white text-xs font-bold flex items-center gap-1"
                  >
                    <Square className="w-3.5 h-3.5" />
                    STOP
                  </button>
                  <button
                    type="button"
                    disabled={!isAdmin}
                    title={!isAdmin ? 'Administrator sign-in required' : 'Trigger 60°C/manual emergency cutoff'}
                    onClick={() => handleHardwareCommand('EMERGENCY_CUTOFF', 'BAY_1')}
                    className="px-3 py-1.5 rounded-xl bg-rose-600 hover:bg-rose-700 disabled:opacity-45 disabled:cursor-not-allowed text-white text-xs font-bold flex items-center gap-1"
                  >
                    <AlertTriangle className="w-3.5 h-3.5" />
                    EMERGENCY CUTOFF
                  </button>
                  {!isAdmin && onOpenAuth && (
                    <button
                      type="button"
                      onClick={onOpenAuth}
                      className="px-3 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold"
                    >
                      Admin Sign In
                    </button>
                  )}
                </div>
              </div>

              {/* Persisted Telemetry History & Hardware Alerts */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                <div className="bg-slate-50/90 border border-slate-200 rounded-2xl p-4 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="text-xs font-bold text-slate-900 flex items-center gap-1.5">
                      <History className="w-4 h-4 text-blue-600" />
                      Database Telemetry Snapshots ({historyBay === 'BAY_2' ? 'BAY 2' : 'BAY 1'})
                    </h3>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => setHistoryBay('BAY_1')}
                        className={`px-2 py-0.5 rounded-lg text-[10px] font-bold border ${
                          historyBay === 'BAY_1' ? 'bg-blue-600 text-white border-blue-600' : 'bg-white text-slate-600 border-slate-200'
                        }`}
                      >
                        BAY 1
                      </button>
                      <button
                        type="button"
                        onClick={() => setHistoryBay('BAY_2')}
                        className={`px-2 py-0.5 rounded-lg text-[10px] font-bold border ${
                          historyBay === 'BAY_2' ? 'bg-indigo-600 text-white border-indigo-600' : 'bg-white text-slate-600 border-slate-200'
                        }`}
                      >
                        BAY 2
                      </button>
                      <button
                        type="button"
                        onClick={() => loadTelemetryHistory(historyBay)}
                        className="text-[11px] font-bold text-blue-600 hover:underline pl-1"
                      >
                        Refresh
                      </button>
                    </div>
                  </div>
                  {telemetryHistory.length > 1 && (
                    <div className="bg-white border border-slate-200/80 rounded-xl p-2.5 space-y-1">
                      <div className="flex justify-between text-[10px] font-semibold text-slate-500">
                        <span>Power Load Trend (W)</span>
                        <span className="font-mono text-blue-700">
                          Latest: {telemetryHistory[telemetryHistory.length - 1]?.power_w ?? 0} W
                        </span>
                      </div>
                      <div className="flex items-end gap-1 h-10">
                        {telemetryHistory.slice(-16).map((pt) => {
                          const pct = Math.min(100, Math.max(8, Math.round(((pt.power_w || 0) / 3000) * 100)));
                          return (
                            <div
                              key={pt.id}
                              title={`${new Date(pt.recorded_at).toLocaleTimeString()}: ${pt.power_w ?? 0}W, ${pt.temperature_c ?? '--'}°C`}
                              className={`flex-1 rounded-t ${pt.overload_active ? 'bg-rose-500' : 'bg-blue-500/80'}`}
                              style={{ height: `${pct}%` }}
                            />
                          );
                        })}
                      </div>
                    </div>
                  )}
                  {telemetryHistory.length === 0 ? (
                    <p className="text-xs text-slate-500">Connect Live Bays to begin recording time-series snapshots to PostgreSQL.</p>
                  ) : (
                    <div className="space-y-1.5 max-h-40 overflow-y-auto pr-1">
                      {telemetryHistory.slice(-8).reverse().map((row) => (
                        <div key={row.id} className="bg-white border border-slate-200/80 rounded-lg px-2.5 py-1.5 flex items-center justify-between text-[11px] font-mono">
                          <span className="text-slate-500">{new Date(row.recorded_at).toLocaleTimeString()}</span>
                          <span className="text-slate-800 font-bold">{row.voltage ?? '--'}V • {row.current_a ?? '--'}A • {row.temperature_c ?? '--'}°C</span>
                          <span className="text-blue-700 font-bold">{row.power_w ?? 0}W</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div className="bg-slate-50/90 border border-slate-200 rounded-2xl p-4 space-y-3">
                  <h3 className="text-xs font-bold text-slate-900 flex items-center gap-1.5">
                    <AlertTriangle className="w-4 h-4 text-amber-600" />
                    Thermal &amp; Overload Alerts ({hardwareAlerts.filter(a => !a.acknowledged).length} Active)
                  </h3>
                  {hardwareAlerts.length === 0 ? (
                    <p className="text-xs text-emerald-700 font-medium">No thermal warnings (≥48°C), cutoffs (≥60°C), or load trips recorded.</p>
                  ) : (
                    <div className="space-y-1.5 max-h-44 overflow-y-auto pr-1">
                      {hardwareAlerts.slice(0, 6).map((alert) => (
                        <div key={alert.id} className={`rounded-lg px-2.5 py-2 border text-xs flex items-center justify-between gap-2 ${
                          alert.severity === 'CRITICAL' ? 'bg-rose-50 border-rose-200 text-rose-900' : 'bg-amber-50 border-amber-200 text-amber-900'
                        }`}>
                          <div>
                            <strong className="block text-[11px]">{alert.alert_type}</strong>
                            <span className="text-[11px]">{alert.message}</span>
                          </div>
                          {!alert.acknowledged && (
                            <button
                              type="button"
                              onClick={async () => {
                                try {
                                  await acknowledgeAlert(alert.id);
                                  await loadTelemetryHistory();
                                } catch (err) {
                                  if (err.status === 401 && onOpenAuth) onOpenAuth();
                                }
                              }}
                              className="px-2 py-1 rounded bg-white border border-slate-200 text-[10px] font-bold text-slate-700 hover:bg-slate-100"
                            >
                              Ack
                            </button>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
          );
        })()}

        {/* ============================================================== */}
        {/* TAB 4: BATTERY SWAPPING STATION (BSS) INVENTORY & PROBABILITY   */}
        {/* ============================================================== */}
        {activeTab === 'swap' && (() => {
          const isBssLoadingInitial = isRefreshingBss && !bssData;
          const slots = bssData?.slots || (isBssLoadingInitial ? [] : Array.from({ length: 20 }, (_, idx) => ({
            slot_number: idx + 1,
            status: idx < 14 ? 'charged' : idx < 18 ? 'charging' : 'empty',
            pack_soc_pct: idx < 14 ? 100 : idx < 18 ? 72 : 15
          })));
          const activeReservedSlotSet = new Set(
            slots
              .filter(s => s.reserved_until && new Date(s.reserved_until) > new Date())
              .map(s => s.slot_number)
          );
          const summary = bssData?.summary || {
            charged: slots.filter(s => s.status === 'charged').length,
            charging: slots.filter(s => s.status === 'charging').length,
            empty: slots.filter(s => s.status === 'empty').length,
            swapProbability: slots.length ? 92 : 0,
            availabilityLabel: slots.length ? 'High Availability' : 'Loading...'
          };
          const reservations = (bssData?.reservations || []).map(r => {
            if (r.status === 'RESERVED' && !activeReservedSlotSet.has(r.slot_number)) {
              return { ...r, status: 'REPLACED' };
            }
            return r;
          });

          const handleSlotAction = async (slot) => {
            if (bssBusy) return;
            setBssBusy(true);
            setBssMessage('');
            try {
              const isReserved = slot.reserved_until && new Date(slot.reserved_until) > new Date();
              if (isReserved) {
                await apiFetch('/api/bss?action=complete', {
                  method: 'POST',
                  body: JSON.stringify({ action: 'complete', cityId: currentCityId, slotNumber: slot.slot_number })
                });
                setBssMessage(`Completed 2-min swap on Slot #${slot.slot_number}. Empty pack queued for recharge.`);
              } else if (slot.status === 'charged') {
                const normalizedReg = String(bssVehicleReg || '').trim().slice(0, 20);
                if (normalizedReg.length < 4) {
                  setBssMessage('Please enter a valid vehicle registration (4–20 characters) before reserving a pack.');
                  setBssBusy(false);
                  return;
                }
                await apiFetch('/api/bss?action=reserve', {
                  method: 'POST',
                  body: JSON.stringify({
                    action: 'reserve',
                    cityId: currentCityId,
                    slotNumber: slot.slot_number,
                    driverName: currentUser?.name || 'Fleet Driver',
                    vehicleReg: normalizedReg
                  })
                });
                setBssMessage(`Reserved Slot #${slot.slot_number} for ${normalizedReg} (valid 15 mins). Click again to complete swap!`);
              } else {
                setBssMessage(`Slot #${slot.slot_number} is currently ${slot.status} (${slot.pack_soc_pct}% SoC).`);
              }
              await loadBssState(currentCityId);
            } catch (err) {
              if (err.status === 401 && onOpenAuth) {
                setBssMessage('Please sign in first to reserve or complete a battery swap.');
                onOpenAuth();
              } else {
                setBssMessage(err.message || 'Could not update slot');
              }
            } finally {
              setBssBusy(false);
            }
          };

          const handleRechargeTick = async () => {
            setBssBusy(true);
            try {
              await apiFetch('/api/bss?action=recharge_tick', {
                method: 'POST',
                body: JSON.stringify({ action: 'recharge_tick', cityId: currentCityId })
              });
              await loadBssState(currentCityId);
              setBssMessage('Simulated 1 recharge cycle across charging/empty battery packs.');
            } catch (err) {
              if ((err.status === 401 || err.status === 403) && onOpenAuth) {
                setBssMessage('Administrator sign-in required to advance the recharge cycle.');
                onOpenAuth();
              } else {
                setBssMessage(err.message);
              }
            } finally {
              setBssBusy(false);
            }
          };

          return (
          <div className="space-y-6">
            <div className="bg-white border border-slate-200/90 rounded-2xl p-5 shadow-sm space-y-5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-3 border-b border-slate-100 gap-3">
                <div>
                  <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
                    <RefreshCw className="w-5 h-5 text-blue-600" />
                    Battery Swapping Station (BSS) — {cityData.name} Live Rack
                  </h2>
                  <p className="text-xs text-slate-600 mt-0.5">
                    Click any green charged slot to reserve a battery pack (15 min lock) or complete a 2-minute swap in PostgreSQL.
                  </p>
                </div>

                <div className="flex items-center gap-3">
                  <div className="text-right">
                    <span className="text-[10px] uppercase font-bold text-slate-600 block tracking-wider">Swap Probability</span>
                    <span className="text-lg font-mono font-bold text-emerald-700">{summary.swapProbability}% ({summary.availabilityLabel})</span>
                  </div>
                </div>
              </div>

              {/* Fleet Reservation Toolbar */}
              <div className="bg-slate-50 border border-slate-200 rounded-xl p-3 flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <label htmlFor="bss-vehicle-reg" className="text-xs font-bold text-slate-700">Vehicle Reg:</label>
                  <input
                    id="bss-vehicle-reg"
                    type="text"
                    maxLength={20}
                    placeholder="e.g. KA-01-EV-2026"
                    value={bssVehicleReg}
                    onChange={(e) => setBssVehicleReg(e.target.value)}
                    className="min-h-[44px] px-3 py-2 text-xs font-mono border border-slate-300 rounded-lg bg-white text-slate-800"
                  />
                </div>
                <div className="flex items-center gap-2">
                    <button
                      type="button"
                      disabled={bssBusy}
                      onClick={handleRechargeTick}
                      className="min-h-[44px] px-3.5 py-2 rounded-lg bg-amber-700 hover:bg-amber-800 disabled:opacity-50 text-white text-xs font-bold inline-flex items-center gap-1.5"
                    >
                      <Zap className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Advance Recharge Cycle</span>
                    </button>
                  <button
                    type="button"
                    disabled={bssBusy || isRefreshingBss}
                    onClick={() => loadBssState(currentCityId)}
                    className="min-h-[44px] px-3.5 py-2 rounded-lg bg-white border border-slate-300 hover:bg-slate-100 disabled:opacity-50 text-slate-800 text-xs font-bold"
                  >
                    {isRefreshingBss ? 'Refreshing...' : 'Refresh Rack'}
                  </button>
                </div>
              </div>

              {bssMessage && (
                <div className="bg-blue-50 border border-blue-200 text-blue-900 text-xs font-medium rounded-xl px-3.5 py-2">
                  {bssMessage}
                </div>
              )}

              {/* Status Summary Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="bg-emerald-50/80 border border-emerald-200/80 p-4 rounded-2xl text-center shadow-sm">
                  <span className="text-xs font-bold text-emerald-800 block">Fully Charged Packs</span>
                  <span className="text-3xl font-mono font-bold text-emerald-700 mt-1 block">{summary.charged} Packs</span>
                  <span className="text-[11px] text-emerald-600 font-medium">Ready for immediate swap (&lt; 3 mins)</span>
                </div>

                <div className="bg-amber-50/80 border border-amber-200/80 p-4 rounded-2xl text-center shadow-sm">
                  <span className="text-xs font-bold text-amber-800 block">Currently Recharging</span>
                  <span className="text-3xl font-mono font-bold text-amber-700 mt-1 block">{summary.charging} Packs</span>
                  <span className="text-[11px] text-amber-600 font-medium">Recharging at 4.5kW standard rate</span>
                </div>

                <div className="bg-rose-50/80 border border-rose-200/80 p-4 rounded-2xl text-center shadow-sm">
                  <span className="text-xs font-bold text-rose-800 block">Discharged / Empty</span>
                  <span className="text-3xl font-mono font-bold text-rose-700 mt-1 block">{summary.empty} Packs</span>
                  <span className="text-[11px] text-rose-600 font-medium">Queued for charging cycle</span>
                </div>
              </div>

              {/* Interactive 20-Slot Battery Rack */}
              <div className="bg-slate-50/80 p-4 rounded-2xl border border-slate-200/80 space-y-2">
                <div className="flex flex-wrap items-center justify-between text-xs font-bold text-slate-700 gap-2">
                  <span>20-Slot Modular Battery Swapping Rack (Interactive)</span>
                  <span className="text-slate-500 font-normal">Green = Click to Reserve • Blue = Reserved (Click to Swap) • Yellow = Recharging • Red = Empty</span>
                </div>

                <div className="grid grid-cols-5 sm:grid-cols-10 gap-2 pt-2">
                  {isBssLoadingInitial ? (
                    Array.from({ length: 20 }).map((_, idx) => (
                      <div key={idx} className="p-2 rounded-xl border border-slate-200 bg-slate-100 animate-pulse h-16" />
                    ))
                  ) : slots.map((slot) => {
                    const isReserved = slot.reserved_until && new Date(slot.reserved_until) > new Date();
                    return (
                      <button
                        type="button"
                        key={slot.slot_number}
                        disabled={bssBusy}
                        onClick={() => handleSlotAction(slot)}
                        className={`p-2 rounded-xl border text-center font-mono text-[10px] font-bold shadow-xs transition-all cursor-pointer hover:scale-[1.03] ${
                          isReserved
                            ? 'bg-blue-100 border-blue-400 text-blue-900 ring-2 ring-blue-300'
                            : slot.status === 'charged'
                              ? 'bg-emerald-100/80 border-emerald-300 text-emerald-800 hover:bg-emerald-200'
                              : slot.status === 'charging'
                                ? 'bg-amber-100/80 border-amber-300 text-amber-800 animate-pulse'
                                : 'bg-rose-100/80 border-rose-300 text-rose-800'
                        }`}
                      >
                        <BatteryCharging className="w-4 h-4 mx-auto mb-1" />
                        <span className="block">#{slot.slot_number}</span>
                        <span className="text-[9px] opacity-80">{isReserved ? 'RESV' : `${slot.pack_soc_pct}%`}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {reservations.length > 0 && (
                <div className="bg-slate-50/80 p-4 rounded-2xl border border-slate-200/80 space-y-2">
                  <h3 className="text-xs font-bold text-slate-700">Recent Database Swap Reservations</h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
                    {reservations.slice(0, 6).map(r => (
                      <div key={r.id} className="bg-white border border-slate-200 rounded-xl p-2.5 text-xs flex items-center justify-between">
                        <div>
                          <strong className="text-slate-900">Slot #{r.slot_number} • {r.vehicle_reg}</strong>
                          <span className="block text-[10px] text-slate-500">{r.driver_name}</span>
                        </div>
                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                          r.status === 'COMPLETED' ? 'bg-emerald-100 text-emerald-800' : 'bg-blue-100 text-blue-800'
                        }`}>
                          {r.status}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Station Busyness & Peak Hours */}
              <div className="bg-slate-50/80 p-4 rounded-2xl border border-slate-200/80 space-y-2 overflow-hidden">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-bold text-slate-700">
                  <span className="flex items-center gap-1.5">
                    <Clock className="w-4 h-4 text-blue-600 shrink-0" />
                    <span>24-Hour Station Busy / Peak Times Curve</span>
                  </span>
                  <span className="text-blue-700 font-semibold">Peak Rush: 08:00–10:00 &amp; 17:00–20:00</span>
                </div>

                <div className="w-full space-y-1.5 pt-2">
                  <div className="flex items-end gap-0.5 sm:gap-1 h-24 px-1 w-full">
                    {DEFAULT_HOURLY_BUSYNESS.map((item, idx) => (
                      <div
                        key={idx}
                        title={`${item.hour}: ${item.busyPct}% busy`}
                        className={`flex-1 min-w-0 rounded-t-sm transition-all ${
                          item.busyPct > 80 ? 'bg-rose-500' : item.busyPct > 50 ? 'bg-amber-500' : 'bg-blue-500'
                        }`}
                        style={{ height: `${Math.max(8, item.busyPct)}%` }}
                      />
                    ))}
                  </div>
                  <div className="flex items-center justify-between px-1 text-[10px] leading-none text-slate-600 font-mono border-t border-slate-200/80 pt-1.5">
                    <span>06h</span>
                    <span>09h</span>
                    <span>12h</span>
                    <span>15h</span>
                    <span>18h</span>
                    <span>21h</span>
                    <span>23h</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
          );
        })()}

        {/* ============================================================== */}
        {/* TAB 5: MULTI-VEHICLE DYNAMIC POWER BALANCING DEMO              */}
        {/* ============================================================== */}
        {activeTab === 'balancer' && (() => {
          const b1Live = isLiveActive && tbStatus === 'CONNECTED' && tbLiveMetrics;
          const b2Live = isLiveActive && tbBay2Connected && tbBay2Metrics;

          const b1PowerW = b1Live ? (tbLiveMetrics.powerWatts ?? 0) : null;
          const b2PowerW = b2Live ? (tbBay2Metrics.powerWatts ?? 0) : null;
          const b1SocShown = b1Live && tbLiveMetrics.bay1SocPct !== null ? tbLiveMetrics.bay1SocPct : dualBay1Soc;
          const b2SocShown = b2Live && tbBay2Metrics.bay2SocPct !== null ? tbBay2Metrics.bay2SocPct : dualBay2Soc;

          const stationMaxW = 3000;
          const combinedW = (b1PowerW ?? 0) + (b2PowerW ?? 0);

          const s1 = b1SocShown < 80 ? (100 - b1SocShown) + 30 : (100 - b1SocShown) * 0.6;
          const s2 = b2SocShown < 80 ? (100 - b2SocShown) + 30 : (100 - b2SocShown) * 0.6;

          const b1DecisionText = b1Live
            ? `${tbLiveMetrics.loadDecision || tbLiveMetrics.bayStatus || 'ONLINE'} (${tbLiveMetrics.throttleLevel ?? 100}%)`
            : 'Standby';
          const b2DecisionText = b2Live
            ? `${tbBay2Metrics.loadDecision || tbBay2Metrics.bayStatus || 'ONLINE'} (${tbBay2Metrics.throttleLevel ?? 100}%)`
            : (opsMode === 'lab' ? 'Waiting for VS Code Wokwi' : 'Standby');

          const b1LedText = opsMode === 'lab'
            ? (b1Live
                ? ((tbLiveMetrics.bayStatus !== 'CHARGING')
                    ? 'LEDs OFF (Bay FREE)'
                    : (tbLiveMetrics.throttleLevel <= 50 || tbLiveMetrics.loadDecision === 'DEFER')
                      ? 'SOLID RED LED (50% Power / Cutoff)'
                      : (tbLiveMetrics.throttleLevel < 100)
                        ? 'BLINKING RED LED (70% Power Throttle)'
                        : 'GREEN LED GLOW (100% Power Allocation)')
                : 'Connect ThingsBoard to view COM5 hardware')
            : (b1Live
                ? ((tbLiveMetrics.bayStatus !== 'CHARGING')
                    ? 'Dispenser Ready (0 W draw)'
                    : (tbLiveMetrics.throttleLevel <= 50 || tbLiveMetrics.loadDecision === 'DEFER')
                      ? 'Throttled 50% (Grid Cap Active)'
                      : (tbLiveMetrics.throttleLevel < 100)
                        ? 'Smart Taper 70% Power'
                        : 'Full Power Allocation (100%)')
                : 'Connect live bays to monitor Bay A');

          const b2LedText = opsMode === 'lab'
            ? (b2Live
                ? ((tbBay2Metrics.bayStatus !== 'CHARGING')
                    ? 'Wokwi LEDs OFF (Bay FREE)'
                    : (tbBay2Metrics.throttleLevel <= 50 || tbBay2Metrics.loadDecision === 'DEFER')
                      ? 'Wokwi SOLID RED LED (50% Power / Cutoff)'
                      : (tbBay2Metrics.throttleLevel < 100)
                        ? 'Wokwi BLINKING RED LED (70% Power Throttle)'
                        : 'Wokwi GREEN LED GLOW (100% Power Allocation)')
                : 'Run BAY2 project in VS Code Wokwi Simulator')
            : (b2Live
                ? ((tbBay2Metrics.bayStatus !== 'CHARGING')
                    ? 'Dispenser Ready (0 W draw)'
                    : (tbBay2Metrics.throttleLevel <= 50 || tbBay2Metrics.loadDecision === 'DEFER')
                      ? 'Throttled 50% (Grid Cap Active)'
                      : (tbBay2Metrics.throttleLevel < 100)
                        ? 'Smart Taper 70% Power'
                        : 'Full Power Allocation (100%)')
                : 'Connect live bays to monitor Bay B');

          return (
          <div className="space-y-6">
            {/* LIVE 2-BAY REAL HARDWARE VS WOKWI EDGE AI ARBITRATION CARD */}
            <div className="bg-white border border-blue-200/90 rounded-2xl p-5 shadow-sm space-y-5">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 pb-4 border-b border-slate-100">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-blue-100 text-blue-800 uppercase">
                      {opsMode === 'lab' ? 'Real 2-Bay Station (Breadboard + VS Code Wokwi)' : 'Edge AI Dual-Bay Load Balancer'}
                    </span>
                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold flex items-center gap-1 ${
                      b1Live ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-100 text-slate-600'
                    }`}>
                      {b1Live && <span className="w-1.5 h-1.5 rounded-full bg-emerald-600 animate-ping" />}
                      {opsMode === 'lab' ? 'BAY 1 (COM5)' : 'Bay A'}: {b1Live ? tbLiveMetrics.bayStatus : 'Offline'}
                    </span>
                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold flex items-center gap-1 ${
                      b2Live ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'
                    }`}>
                      {b2Live && <span className="w-1.5 h-1.5 rounded-full bg-emerald-600 animate-ping" />}
                      {opsMode === 'lab' ? 'BAY 2 (Wokwi)' : 'Bay B'}: {b2Live ? tbBay2Metrics.bayStatus : (opsMode === 'lab' ? 'Waiting' : 'Offline')}
                    </span>
                    <div className="inline-flex bg-slate-100 p-0.5 rounded-lg border border-slate-200 text-[10px]">
                      <button
                        type="button"
                        onClick={() => setOpsMode('customer')}
                        className={`px-2 py-0.5 rounded font-bold ${opsMode === 'customer' ? 'bg-white text-blue-700 shadow-xs' : 'text-slate-600'}`}
                      >
                        Customer View
                      </button>
                      <button
                        type="button"
                        onClick={() => setOpsMode('lab')}
                        className={`px-2 py-0.5 rounded font-bold ${opsMode === 'lab' ? 'bg-white text-indigo-700 shadow-xs' : 'text-slate-600'}`}
                      >
                        Lab View
                      </button>
                    </div>
                  </div>
                  <h2 className="text-base font-bold text-slate-900 mt-1.5 flex items-center gap-2">
                    <Zap className="w-5 h-5 text-blue-600 shrink-0" />
                    {opsMode === 'lab'
                      ? `Live Multi-Bay Edge AI Comparison — Physical BAY 1 vs Wokwi BAY 2 (${stationMaxW} W Cap)`
                      : `Dynamic Dual-Bay Power Sharing & SoC Prioritization (${stationMaxW} W Feeder Cap)`}
                  </h2>
                  <p className="text-xs text-slate-600 mt-0.5">
                    {opsMode === 'lab'
                      ? 'Compares live ESP32 breadboard telemetry (BAY 1) against your VS Code Wokwi simulator (BAY 2) — zero simulated Bay 2 data.'
                      : 'Prioritizes vehicles below 80% SoC (CC fast-charge) while gently tapering >80% SoC vehicles (CV mode) to protect grid feeders.'}
                  </p>
                </div>

                {/* Connect / 50% vs 90% SoC Preset Controls */}
                <div className="flex flex-wrap items-center gap-2">
                  {!isLiveActive && (
                    <button
                      onClick={() => {
                        setIsLiveActive(true);
                        setTbStatus('CONNECTING');
                      }}
                      className="px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold rounded-xl shadow-sm flex items-center gap-1"
                    >
                      <Wifi className="w-3.5 h-3.5" />
                      Connect Live Bays
                    </button>
                  )}
                  <button
                    type="button"
                    disabled={isSyncingDualBay}
                    onClick={() => syncDualBaySoCToBothNodes(50, 90)}
                    className="min-h-[44px] px-3.5 py-2 bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white text-xs font-bold rounded-lg shadow-xs transition-all inline-flex items-center gap-1.5"
                  >
                    <Zap className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Bay 1 (50%) vs Bay 2 (90%)</span>
                  </button>
                  <button
                    type="button"
                    disabled={isSyncingDualBay}
                    onClick={() => syncDualBaySoCToBothNodes(90, 50)}
                    className="min-h-[44px] px-3.5 py-2 bg-rose-600 hover:bg-rose-700 disabled:opacity-50 text-white text-xs font-bold rounded-lg shadow-xs transition-all inline-flex items-center gap-1.5"
                  >
                    <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Swap: Bay 1 (90%) vs Bay 2 (50%)</span>
                  </button>
                </div>
              </div>

              {(dualBaySyncNote || isLiveActive) && (
                <div className="text-xs font-medium text-blue-900 bg-blue-50 border border-blue-200 rounded-lg px-3 py-2 flex flex-wrap items-center justify-between gap-2">
                  <span>{dualBaySyncNote || 'Live ThingsBoard telemetry bridge active — Bay 1 and Bay 2 exchange real Wattages every ~2.5s.'}</span>
                  <span className="font-mono text-[11px] font-bold inline-flex items-center gap-1">
                    Real Station Total: {Math.round(combinedW)} W / {stationMaxW} W{' '}
                    {combinedW > stationMaxW ? (
                      <span className="text-rose-700 inline-flex items-center gap-1">
                        <AlertTriangle className="w-3.5 h-3.5" aria-hidden="true" /> OVER CAP
                      </span>
                    ) : (
                      <span className="text-emerald-700">• SAFE</span>
                    )}
                  </span>
                </div>
              )}

              {/* 2-Bay Side-by-Side Live Telemetry Comparison */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* BAY 1 (Physical Breadboard / Charger Bay A) */}
                <div className="bg-slate-50/90 border border-slate-200 rounded-2xl p-4 space-y-3">
                  <div className="flex items-center justify-between">
                    <div>
                      <span className="text-xs font-bold text-slate-900">
                        {opsMode === 'lab' ? 'BAY 1 — Physical Breadboard (COM5)' : 'Charger Bay A — Primary Connector'}
                      </span>
                      <span className="block text-[11px] text-slate-500 font-mono">
                        {b1LedText}
                      </span>
                    </div>
                    <span className={`px-2.5 py-1 rounded-full text-xs font-mono font-bold ${
                      b1DecisionText.includes('ALLOW') ? 'bg-emerald-100 text-emerald-800'
                        : b1Live ? 'bg-rose-100 text-rose-800' : 'bg-slate-200 text-slate-600'
                    }`}>
                      {b1DecisionText}
                    </span>
                  </div>

                  <div>
                    <div className="flex justify-between text-xs font-semibold text-slate-600 mb-1">
                      <span>Bay 1 EV Battery SoC (BMS):</span>
                      <strong className="font-mono text-blue-700">{dualBay1Soc}% {dualBay1Soc < 80 ? '(CC Fast-Charge)' : '(CV Taper)'}</strong>
                    </div>
                    <input
                      type="range" min="10" max="95" step="5"
                      aria-label="Bay 1 EV Battery SoC percentage"
                      value={dualBay1Soc}
                      onChange={(e) => setDualBay1Soc(+e.target.value)}
                      className="w-full accent-blue-600 cursor-pointer"
                    />
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-1 text-center">
                    <div className="bg-white rounded-xl p-2 border border-slate-200">
                      <span className="text-[10px] text-slate-600 block">Live V / A</span>
                      <strong className="text-xs font-mono text-slate-900">
                        {b1Live ? `${tbLiveMetrics.voltage}V / ${tbLiveMetrics.current ?? 0}A` : '—'}
                      </strong>
                    </div>
                    <div className="bg-white rounded-xl p-2 border border-slate-200">
                      <span className="text-[10px] text-slate-600 block">Live Power</span>
                      <strong className="text-xs font-mono text-blue-700">
                        {b1PowerW !== null ? `${b1PowerW} W` : '—'}
                      </strong>
                    </div>
                    <div className="bg-white rounded-xl p-2 border border-slate-200">
                      <span className="text-[10px] text-slate-600 block">Temp • Cost</span>
                      <strong className="text-xs font-mono text-amber-800">
                        {b1Live ? `${tbLiveMetrics.temperature ?? '—'}°C • ₹${(tbLiveMetrics.sessionCostINR ?? 0).toFixed(2)}` : '—'}
                      </strong>
                    </div>
                    <div className="bg-white rounded-xl p-2 border border-slate-200">
                      <span className="text-[10px] text-slate-600 block">Edge AI / Wh</span>
                      <strong className="text-xs font-mono text-purple-700">
                        {b1Live ? `${Math.round((tbLiveMetrics.predictedArrivalProb ?? 0) * 100)}% • ${tbLiveMetrics.energyWh ?? 0}Wh` : '—'}
                      </strong>
                    </div>
                  </div>
                </div>

                {/* BAY 2 (Real VS Code Wokwi Simulator / Charger Bay B) */}
                <div className="bg-slate-50/90 border border-slate-200 rounded-2xl p-4 space-y-3">
                  <div className="flex items-center justify-between">
                    <div>
                      <span className="text-xs font-bold text-slate-900">
                        {opsMode === 'lab' ? 'BAY 2 — VS Code Wokwi ESP32' : 'Charger Bay B — Secondary Connector'}
                      </span>
                      <span className="block text-[11px] text-slate-500 font-mono">
                        {b2LedText}
                      </span>
                    </div>
                    <span className={`px-2.5 py-1 rounded-full text-xs font-mono font-bold ${
                      !b2Live ? 'bg-amber-100 text-amber-800'
                        : b2DecisionText.includes('ALLOW') ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-800'
                    }`}>
                      {b2DecisionText}
                    </span>
                  </div>

                  <div>
                    <div className="flex justify-between text-xs font-semibold text-slate-600 mb-1">
                      <span>Bay 2 EV Battery SoC (BMS):</span>
                      <strong className="font-mono text-indigo-700">{dualBay2Soc}% {dualBay2Soc < 80 ? '(CC Fast-Charge)' : '(CV Taper)'}</strong>
                    </div>
                    <input
                      type="range" min="10" max="95" step="5"
                      aria-label="Bay 2 EV Battery SoC percentage"
                      value={dualBay2Soc}
                      onChange={(e) => setDualBay2Soc(+e.target.value)}
                      className="w-full accent-indigo-600 cursor-pointer"
                    />
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-1 text-center">
                    <div className="bg-white rounded-xl p-2 border border-slate-200">
                      <span className="text-[10px] text-slate-600 block">{opsMode === 'lab' ? 'Wokwi V / A' : 'Bay B V / A'}</span>
                      <strong className="text-xs font-mono text-slate-900">
                        {b2Live ? `${tbBay2Metrics.voltage}V / ${tbBay2Metrics.current ?? 0}A` : '—'}
                      </strong>
                    </div>
                    <div className="bg-white rounded-xl p-2 border border-slate-200">
                      <span className="text-[10px] text-slate-600 block">{opsMode === 'lab' ? 'Wokwi Power' : 'Bay B Power'}</span>
                      <strong className="text-xs font-mono text-indigo-700">
                        {b2PowerW !== null ? `${b2PowerW} W` : '—'}
                      </strong>
                    </div>
                    <div className="bg-white rounded-xl p-2 border border-slate-200">
                      <span className="text-[10px] text-slate-600 block">Temp • Cost</span>
                      <strong className="text-xs font-mono text-amber-800">
                        {b2Live ? `${tbBay2Metrics.temperature ?? '—'}°C • ₹${(tbBay2Metrics.sessionCostINR ?? 0).toFixed(2)}` : '—'}
                      </strong>
                    </div>
                    <div className="bg-white rounded-xl p-2 border border-slate-200">
                      <span className="text-[10px] text-slate-600 block">Edge AI / Wh</span>
                      <strong className="text-xs font-mono text-purple-700">
                        {b2Live ? `${Math.round((tbBay2Metrics.predictedArrivalProb ?? 0) * 100)}% • ${tbBay2Metrics.energyWh ?? 0}Wh` : '—'}
                      </strong>
                    </div>
                  </div>
                </div>
              </div>

              {/* Action Row + Time-Saver Summary */}
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 bg-slate-50 border border-slate-200 rounded-xl p-4">
                <div className="text-xs text-slate-700 space-y-1">
                  <strong className="text-slate-900 flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5 text-blue-600 shrink-0" aria-hidden="true" />
                    <span>Edge AI Arbitration: {b1Live && tbLiveMetrics.stationPriorityReason ? tbLiveMetrics.stationPriorityReason : (!isLiveActive ? 'Connect Live Bays to compare real BAY 1 + BAY 2 station loads' : (s1 >= s2 ? `Bay 1 (${dualBay1Soc}%) holds priority over Bay 2 (${dualBay2Soc}%) when total > ${stationMaxW} W` : `Bay 2 (${dualBay2Soc}%) holds priority over Bay 1 (${dualBay1Soc}%) when total > ${stationMaxW} W`))}</span>
                  </strong>
                  <span>
                    CC Score: Bay 1 = {Math.round(s1)} pts vs Bay 2 = {Math.round(s2)} pts • Giving full current to &lt;80% SoC EVs avoids wasting grid capacity on batteries already tapering in CV mode.
                  </span>
                </div>
                <button
                  disabled={isSyncingDualBay || !isAdmin}
                  title={!isAdmin ? 'Administrator sign-in required to push SoC to live hardware' : 'Sync SoC to Bay 1 & Bay 2'}
                  onClick={() => syncDualBaySoCToBothNodes(dualBay1Soc, dualBay2Soc)}
                  className="min-h-[44px] px-4 py-2 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed text-white text-xs font-bold rounded-xl shadow-sm whitespace-nowrap"
                >
                  {isAdmin ? 'Apply SoC % to Both Bays' : 'Apply SoC % (Admin Only)'}
                </button>
              </div>
            </div>
          </div>
          );
        })()}

        {/* ============================================================== */}
        {/* TAB 6: NETWORK IMPACT ANALYTICS & EXPORT REPORT                */}
        {/* ============================================================== */}
        {activeTab === 'analytics' && (
          <div className="space-y-6">
            <div className="bg-white border border-slate-200/90 rounded-2xl p-5 shadow-sm space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-100">
                <div>
                  <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
                    <BarChart3 className="w-5 h-5 text-blue-600" />
                    City Infrastructure Impact &amp; Project Report
                  </h2>
                  <p className="text-xs text-slate-600 mt-0.5">
                    Modeled network expansion results for {cityData.name} under {optimizationResult.objectiveName} objective
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={async () => {
                      const { downloadScenarioCSV } = await import('../../utils/export.js');
                      downloadScenarioCSV(optimizationResult, cityData);
                      showToast(`Downloaded CSV deployment plan for ${cityData.name}.`);
                    }}
                    className="min-h-[44px] flex items-center gap-1.5 px-3.5 py-2 bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold rounded-xl border border-slate-300/80 transition-colors shadow-sm"
                  >
                    <Download className="w-4 h-4 shrink-0" />
                    <span>Download CSV</span>
                  </button>

                  <a
                    href="/VoltGrid_AI_Project_Guide_and_Deck.pdf"
                    download="VoltGrid_AI_Project_Guide_and_Deck.pdf"
                    onClick={() => showToast('Downloading VoltGrid AI Project Guide PDF...')}
                    className="min-h-[44px] flex items-center gap-1.5 px-3.5 py-2 bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold rounded-xl border border-slate-300/80 transition-colors shadow-sm"
                  >
                    <Download className="w-4 h-4 shrink-0" />
                    <span>Project Guide PDF</span>
                  </a>

                  <button
                    type="button"
                    onClick={async () => {
                      const { printScenarioReport } = await import('../../utils/export.js');
                      printScenarioReport(optimizationResult, cityData);
                      showToast('Opened print / PDF report window.', 'info');
                    }}
                    className="min-h-[44px] flex items-center gap-1.5 px-3.5 py-2 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold rounded-xl shadow-sm transition-colors"
                  >
                    <Printer className="w-4 h-4 shrink-0" />
                    <span>Print PDF Report</span>
                  </button>
                </div>
              </div>

              {/* KPI Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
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
                    {optimizationResult.metrics.impact.totalNewFastPlugs} DC Plugs
                  </div>
                  <span className="text-xs text-slate-500">
                    {optimizationResult.metrics.impact.totalNewAcPlugs
                      ? `+${optimizationResult.metrics.impact.totalNewAcPlugs} AC Backup • Dual Gun`
                      : '60kW–120kW DC Fast'}
                  </span>
                </div>

                <div className="bg-slate-50/80 p-4 rounded-2xl border border-slate-200/80 text-center hover:bg-slate-50 transition-colors">
                  <span className="text-xs font-semibold text-slate-500 block">Estimated Daily Sessions</span>
                  <div className="text-2xl font-mono font-bold text-slate-900 mt-1">
                    ~{optimizationResult.metrics.impact.estDailySessionsPerStation * optimizationResult.stationCount} Sessions
                  </div>
                  <span className="text-xs text-slate-500">Across {optimizationResult.stationCount} new stations</span>
                </div>
              </div>

              {/* Visual Impact Comparison Chart */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 pt-2">
                <div className="bg-slate-50/80 border border-slate-200/80 rounded-2xl p-4 space-y-3.5">
                  <div className="flex items-center justify-between">
                    <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700">
                      Before vs Projected City Impact
                    </h3>
                    <span className="text-[11px] font-semibold text-blue-700">{optimizationResult.objectiveName}</span>
                  </div>
                  {[
                    {
                      label: 'Geographic Coverage (%)',
                      before: optimizationResult.metrics.before.coverage,
                      after: optimizationResult.metrics.after.coverage,
                      color: 'bg-emerald-600'
                    },
                    {
                      label: 'Urban EV Demand Served (%)',
                      before: optimizationResult.metrics.before.demandServed,
                      after: optimizationResult.metrics.after.demandServed,
                      color: 'bg-blue-600'
                    },
                    {
                      label: 'Average Hub Utilization (%)',
                      before: optimizationResult.metrics.before.utilization,
                      after: optimizationResult.metrics.after.utilization,
                      color: 'bg-indigo-600'
                    }
                  ].map((row) => (
                    <div key={row.label} className="space-y-1.5 text-xs">
                      <div className="flex items-center justify-between font-semibold text-slate-700">
                        <span>{row.label}</span>
                        <span className="font-mono text-[11px]">
                          <span className="text-slate-400">{row.before}%</span> → <strong className="text-slate-900">{row.after}%</strong>
                        </span>
                      </div>
                      <div className="relative h-3 bg-slate-200 rounded-full overflow-hidden">
                        <div
                          className="absolute inset-y-0 left-0 bg-slate-400/60 rounded-full"
                          style={{ width: `${Math.min(100, row.before)}%` }}
                        />
                        <div
                          className={`absolute inset-y-0 left-0 ${row.color} rounded-full opacity-90 transition-all`}
                          style={{ width: `${Math.min(100, row.after)}%` }}
                        />
                      </div>
                    </div>
                  ))}
                  <div className="flex items-center gap-4 text-[10px] text-slate-500 pt-1">
                    <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-slate-400/70 inline-block" /> Baseline</span>
                    <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-blue-600 inline-block" /> With Top {optimizationResult.stationCount} New Hubs</span>
                  </div>
                </div>

                {/* Financial & Edge-AI Transformer Savings Summary */}
                <div className="bg-slate-50/80 border border-slate-200/80 rounded-2xl p-4 space-y-3">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700">
                    Selected Portfolio Summary ({optimizationResult.selectedCandidates.length} Hubs)
                  </h3>
                  <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
                    {optimizationResult.selectedCandidates.map((cand, idx) => (
                      <div key={cand.id} className="bg-white border border-slate-200/80 rounded-xl p-2.5 flex items-center justify-between gap-2 text-xs">
                        <div className="min-w-0">
                          <div className="font-bold text-slate-900 truncate">#{idx + 1} {cand.name}</div>
                          <div className="text-[10px] text-slate-500">{cand.suggested_config || '4x 120kW DC Fast'} · Grid {cand.grid_fit_score ?? 85}/100</div>
                        </div>
                        <div className="text-right shrink-0">
                          <span className="font-mono font-bold text-emerald-700 block">+{cand.marginalLift ?? cand.estimated_coverage_lift}%</span>
                          <span className="text-[10px] font-mono text-slate-500">Score {cand.composite_score}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

      {/* ============================================================== */}
      {/* THINGSBOARD CONFIGURATION MODAL DIALOG                         */}
      {/* ============================================================== */}
      {isTbModalOpen && (
        <div
          className="fixed inset-0 z-[1200] flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm animate-fade-in"
          onClick={(e) => {
            if (e.target === e.currentTarget) setIsTbModalOpen(false);
          }}
        >
          <div className="bg-white rounded-2xl max-w-lg w-full shadow-2xl border border-slate-200 flex flex-col max-h-[90vh] overflow-hidden">
            {/* Modal Header */}
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 shrink-0">
              <div className="flex items-center gap-2">
                <div className="p-2 bg-blue-50 text-blue-600 rounded-xl">
                  <Radio className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="text-base font-bold text-slate-900">ThingsBoard IoT Configuration</h2>
                  <p className="text-xs text-slate-600">Connect your physical hardware project telemetry</p>
                </div>
              </div>
              <button
                type="button"
                aria-label="Close ThingsBoard configuration"
                onClick={() => setIsTbModalOpen(false)}
                className="min-w-[44px] min-h-[44px] flex items-center justify-center text-slate-600 hover:text-slate-900 rounded-lg hover:bg-slate-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Scrollable Body */}
            <div className="p-6 overflow-y-auto space-y-4 flex-1">
            {/* Connection Mode Tabs */}
            <div className="flex gap-1.5 p-1 bg-slate-100/80 rounded-xl">
              <button
                onClick={() => setTempConfig({ ...tempConfig, connectionType: 'server', useServerBackend: true })}
                className={`flex-1 py-1.5 text-xs font-bold rounded-lg transition-all ${
                  tempConfig.connectionType === 'server' || tempConfig.useServerBackend !== false
                    ? 'bg-white text-blue-700 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Secure Server (Default)
              </button>
              <button
                onClick={() => setTempConfig({ ...tempConfig, connectionType: 'token', useServerBackend: false })}
                className={`flex-1 py-1.5 text-xs font-bold rounded-lg transition-all ${
                  tempConfig.connectionType === 'token' && tempConfig.useServerBackend === false
                    ? 'bg-white text-blue-700 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Custom Token Override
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

            {(tempConfig.connectionType === 'server' || tempConfig.useServerBackend !== false) && (
              <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-3 text-xs text-emerald-900">
                <strong>Server-Side ThingsBoard Bridge Active:</strong> Device tokens are stored safely in server environment variables (<code>/api/telemetry</code>) and never exposed in browser code.
              </div>
            )}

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

              {/* Mode A: Custom Device Access Token Override */}
              {tempConfig.connectionType === 'token' && (
                <div className="space-y-3">
                  <div>
                    <label className="text-xs font-bold text-slate-700 block mb-1">
                      BAY 1 Access Token (Optional Custom Override)
                    </label>
                    <input
                      type="password"
                      value={tempConfig.token || ''}
                      onChange={(e) => setTempConfig({ ...tempConfig, token: e.target.value })}
                      placeholder="Leave blank to use secure server token"
                      className="w-full px-3 py-2 text-xs border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 font-mono"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-bold text-slate-700 block mb-1">
                      BAY 2 Access Token (Optional Custom Override)
                    </label>
                    <input
                      type="password"
                      value={tempConfig.bay2Token || ''}
                      onChange={(e) => setTempConfig({ ...tempConfig, bay2Token: e.target.value })}
                      placeholder="Leave blank to use secure server token"
                      className="w-full px-3 py-2 text-xs border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 font-mono"
                    />
                    <span className="text-[10px] text-slate-400 mt-1 block">
                      Found on ThingsBoard under <strong>Devices &rarr; Copy Access Token</strong> for each bay
                    </span>
                  </div>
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

            </div>
            {/* Modal Pinned Actions Footer */}
            <div className="px-6 py-3.5 border-t border-slate-100 bg-slate-50/90 flex flex-wrap items-center justify-between gap-2 shrink-0">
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
                className="min-h-[40px] px-3 py-1.5 bg-white hover:bg-slate-100 border border-slate-300 text-slate-700 text-xs font-semibold rounded-xl flex items-center gap-1.5"
              >
                {isTesting ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <Radio className="w-3.5 h-3.5" />}
                {isTesting ? 'Testing...' : 'Test Connection'}
              </button>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    saveThingsBoardConfig(tempConfig);
                    setTbConfig(tempConfig);
                    setIsLiveActive(true);
                    setTbStatus('CONNECTING');
                    setIsTbModalOpen(false);
                    showToast('Configuration saved — connecting to live telemetry bridge...');
                  }}
                  className="min-h-[40px] px-4 py-1.5 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold rounded-xl shadow-sm"
                >
                  Save &amp; Connect
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {isSaveModalOpen && (
        <div className="fixed inset-0 z-[1200] flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-200 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h2 className="text-base font-bold text-slate-900">Save &amp; Share Planning Scenario</h2>
              <button
                type="button"
                aria-label="Close save scenario dialog"
                onClick={() => setIsSaveModalOpen(false)}
                className="min-w-[44px] min-h-[44px] flex items-center justify-center text-slate-600 hover:text-slate-900 rounded-lg hover:bg-slate-100"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="bg-slate-50 border border-slate-200/80 rounded-xl p-3 text-xs text-slate-600 space-y-1">
              <div><strong>City:</strong> {cityData.name} • <strong>Goal:</strong> {optimizationResult.objectiveName}</div>
              <div><strong>Scope:</strong> {optimizationResult.stationCount} Hubs (+{optimizationResult.metrics.impact.totalNewFastPlugs} DC Plugs) • <strong>Coverage:</strong> {optimizationResult.metrics.after.coverage}%</div>
            </div>

            <div>
              <label className="text-xs font-bold text-slate-700 block mb-1">Scenario Name</label>
              <input
                type="text"
                value={savePlanName}
                onChange={(e) => setSavePlanName(e.target.value)}
                className="w-full px-3 py-2 text-xs border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            {savePlanStatus && (
              <div className={`text-xs rounded-xl p-3 border ${
                savePlanStatus.ok ? 'bg-emerald-50 border-emerald-200 text-emerald-900' : 'bg-rose-50 border-rose-200 text-rose-900'
              }`}>
                <div className="font-semibold">{savePlanStatus.message}</div>
                {savePlanStatus.shareUrl && (
                  <div className="mt-1.5 font-mono text-[11px] break-all bg-white/80 p-1.5 rounded border border-emerald-200">
                    {savePlanStatus.shareUrl}
                  </div>
                )}
              </div>
            )}

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setIsSaveModalOpen(false)}
                className="px-3.5 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold"
              >
                Close
              </button>
              <button
                type="button"
                disabled={isSavingPlan || !savePlanName.trim()}
                onClick={async () => {
                  setIsSavingPlan(true);
                  setSavePlanStatus(null);
                  try {
                    const saved = await onSaveScenarioRemote({
                      name: savePlanName.trim(),
                      cityData,
                      optimizationResult,
                      silent: true
                    });
                    if (saved?.id) {
                      const shareUrl = `${window.location.origin}?scenario=${saved.id}`;
                      navigator.clipboard?.writeText(shareUrl).catch(() => {});
                      setSavePlanStatus({
                        ok: true,
                        message: 'Saved to PostgreSQL and share link copied!',
                        shareUrl
                      });
                    }
                  } catch (err) {
                    setSavePlanStatus({ ok: false, message: err.message || 'Failed to save scenario' });
                  } finally {
                    setIsSavingPlan(false);
                  }
                }}
                className="px-4 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white text-xs font-bold shadow-sm"
              >
                {isSavingPlan ? 'Saving...' : 'Save Scenario'}
              </button>
            </div>
          </div>
        </div>
      )}

      </main>

      <SiteFooter dark={isDarkMode} onNavigateHome={handleReturnHome} />

      <Suspense fallback={null}>
        {isAIOpen && (
          <AIAssistantDrawer
            isOpen={isAIOpen}
            onClose={() => setIsAIOpen(false)}
            selectedCandidate={selectedCandidate}
            optimizationResult={optimizationResult}
            cityData={cityData}
          />
        )}
      </Suspense>

      {toast && (
        <div
          role="status"
          aria-live="polite"
          className={`fixed bottom-4 right-4 z-[1300] max-w-sm px-4 py-3 rounded-xl shadow-xl border text-xs font-bold flex items-center gap-2 ${
            toast.type === 'info'
              ? 'bg-slate-900 text-white border-slate-700'
              : 'bg-emerald-700 text-white border-emerald-600'
          }`}
        >
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{toast.message}</span>
        </div>
      )}
    </div>
  );
}
