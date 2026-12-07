import React, { useState, useEffect, useCallback, lazy, Suspense } from 'react';
import Navbar from './components/Common/Navbar.jsx';
import SiteFooter from './components/Common/SiteFooter.jsx';
import SimpleProjectDashboard from './components/Simple/SimpleProjectDashboard.jsx';
import { AuthProvider, useAuth } from './context/AuthContext.jsx';
import { getCityData } from './data/cities.js';
import { runOptimization } from './utils/optimizer.js';
import { apiFetch } from './services/apiClient.js';

const LandingPage = lazy(() => import('./components/Landing/LandingPage.jsx'));
const PlanningDashboard = lazy(() => import('./components/Dashboard/PlanningDashboard.jsx'));
const NetworkAnalyticsView = lazy(() => import('./components/Analytics/NetworkAnalyticsView.jsx'));
const ScenarioManager = lazy(() => import('./components/Scenarios/ScenarioManager.jsx'));
const PersonalDashboard = lazy(() => import('./components/User/PersonalDashboard.jsx'));
const AdminDashboard = lazy(() => import('./components/Admin/AdminDashboard.jsx'));
const AuthModal = lazy(() => import('./components/Auth/AuthModal.jsx'));
const ExportReportModal = lazy(() => import('./components/Reports/ExportReportModal.jsx'));
const MethodologyModal = lazy(() => import('./components/Methodology/MethodologyModal.jsx'));
const StationHardwareSimulator = lazy(() => import('./components/Hardware/StationHardwareSimulator.jsx'));

const VALID_VIEWS = new Set([
  'simple',
  'planning',
  'landing',
  'analytics',
  'scenarios',
  'user_dashboard',
  'admin_console'
]);

const VALID_TABS = new Set(['map', 'directory', 'hardware', 'swap', 'balancer', 'analytics']);
const TAB_ALIASES = {
  iot: 'hardware',
  bss: 'swap',
  grid: 'balancer',
  reports: 'analytics',
  list: 'directory'
};
const VALID_CITIES = new Set(['bengaluru', 'mumbai', 'delhi']);

function isUnknownPathname(pathname) {
  const clean = String(pathname || '/').replace(/\/+$/, '') || '/';
  return clean !== '/' && clean !== '/index.html';
}

function readUrlState() {
  if (typeof window === 'undefined') {
    return { view: 'simple', tab: 'map', city: 'bengaluru', stations: null, obj: null, scenario: null };
  }
  const params = new URLSearchParams(window.location.search);
  const viewParam = params.get('view');
  const rawTab = (params.get('tab') || '').toLowerCase();
  const normalizedTab = TAB_ALIASES[rawTab] || rawTab;
  const cityParam = params.get('city');
  const stationsParam = Number(params.get('stations'));
  const objParam = params.get('obj');

  return {
    view: VALID_VIEWS.has(viewParam) ? viewParam : 'simple',
    tab: VALID_TABS.has(normalizedTab) ? normalizedTab : 'map',
    city: VALID_CITIES.has(cityParam) ? cityParam : 'bengaluru',
    stations: Number.isInteger(stationsParam) && stationsParam >= 1 && stationsParam <= 8 ? stationsParam : null,
    obj: objParam || null,
    scenario: params.get('scenario') || null
  };
}

function buildSearchString(state, existingSearch = typeof window !== 'undefined' ? window.location.search : '') {
  const params = new URLSearchParams(existingSearch);

  if (state.view && state.view !== 'simple') params.set('view', state.view);
  else params.delete('view');

  if (state.tab && state.tab !== 'map' && (!state.view || state.view === 'simple')) params.set('tab', state.tab);
  else params.delete('tab');

  if (state.city && state.city !== 'bengaluru') params.set('city', state.city);
  else params.delete('city');

  if (state.stations && state.stations !== 3) params.set('stations', String(state.stations));
  else params.delete('stations');

  if (state.obj && state.obj !== 'max_coverage') params.set('obj', state.obj);
  else params.delete('obj');

  const qs = params.toString();
  return qs ? `?${qs}` : '';
}

function NotFoundView({ onReturnHome }) {
  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col">
      <main className="flex-1 flex items-center justify-center p-6">
        <div className="max-w-md w-full bg-slate-900 border border-slate-700 rounded-2xl p-8 text-center space-y-4 shadow-2xl">
          <span className="inline-block px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-rose-950 text-rose-300 border border-rose-700">
            404 • Route Not Found
          </span>
          <h1 className="text-2xl font-extrabold text-white">Grid Sector Not Found</h1>
          <p className="text-sm text-slate-300 leading-relaxed">
            The URL path <code className="font-mono text-blue-300">{window.location.pathname}</code> does not match a valid VoltGrid AI route.
          </p>
          <button
            type="button"
            onClick={onReturnHome}
            className="min-h-[44px] px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-sm font-bold transition-colors"
          >
            Return to VoltGrid Dashboard
          </button>
        </div>
      </main>
      <SiteFooter dark onNavigateHome={onReturnHome} />
    </div>
  );
}

function ViewFallback() {
  return (
    <div className="flex-1 flex items-center justify-center p-8 text-sm font-semibold text-slate-300">
      Loading VoltGrid AI workspace...
    </div>
  );
}

function MainLayout() {
  const { isAuthenticated, isAdmin } = useAuth();
  const [pathname, setPathname] = useState(() => (typeof window !== 'undefined' ? window.location.pathname : '/'));
  const initialUrl = readUrlState();
  const [activeView, setActiveView] = useState(initialUrl.view);
  const [currentCityId, setCurrentCityId] = useState(initialUrl.city);
  const [selectedCandidate, setSelectedCandidate] = useState(null);
  const [optimizationResult, setOptimizationResult] = useState(null);
  const [activeScenarioName, setActiveScenarioName] = useState('Bengaluru Benchmark Plan');
  const [sharedScenario, setSharedScenario] = useState(() => ({
    cityId: initialUrl.city,
    stationCount: initialUrl.stations || 3,
    objective: initialUrl.obj || 'max_coverage',
    tab: initialUrl.tab
  }));

  // Modals state
  const [isExportOpen, setIsExportOpen] = useState(false);
  const [isMethodologyOpen, setIsMethodologyOpen] = useState(false);
  const [isAIOpen, setIsAIOpen] = useState(false);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [isHardwareOpen, setIsHardwareOpen] = useState(false);
  const [hardwareStation, setHardwareStation] = useState(null);

  const cityData = getCityData(currentCityId);

  const updateUrlHistory = useCallback((nextState, { replace = false } = {}) => {
    const nextSearch = buildSearchString(nextState);
    const nextUrl = `/${nextSearch}`;
    const currentUrl = `${window.location.pathname}${window.location.search}`;
    if (nextUrl === currentUrl) return;
    if (replace) {
      window.history.replaceState(nextState, '', nextUrl);
    } else {
      window.history.pushState(nextState, '', nextUrl);
    }
  }, []);

  // Browser Back / Forward sync
  useEffect(() => {
    const onPopState = () => {
      setPathname(window.location.pathname);
      const st = readUrlState();
      setActiveView(st.view);
      setCurrentCityId(st.city);
      setSharedScenario({
        cityId: st.city,
        stationCount: st.stations || 3,
        objective: st.obj || 'max_coverage',
        tab: st.tab,
        _popTs: Date.now()
      });
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const handleOpenHardware = (station) => {
    setHardwareStation(station || cityData?.existingStations?.[0] || null);
    setIsHardwareOpen(true);
  };

  // Load shared scenario from ?scenario=<id> query string on boot
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const scenId = params.get('scenario');
    if (!scenId) return;

    (async () => {
      try {
        const data = await apiFetch(`/api/scenarios?id=${encodeURIComponent(scenId)}`);
        if (data?.scenario) {
          setSharedScenario(prev => ({ ...data.scenario, tab: prev?.tab || 'map' }));
          if (data.scenario.cityId) setCurrentCityId(data.scenario.cityId);
          setActiveScenarioName(data.scenario.name);
        }
      } catch (err) {
        console.warn('Could not load shared scenario:', err.message);
      }
    })();
  }, []);

  // Initialize with benchmark optimization result
  useEffect(() => {
    const defaultResult = runOptimization({
      cityData,
      objectiveId: sharedScenario?.objective || 'max_coverage',
      stationCount: sharedScenario?.stationCount || 3
    });
    setOptimizationResult(defaultResult);
    if (defaultResult.selectedCandidates.length > 0) {
      setSelectedCandidate(defaultResult.selectedCandidates[0]);
    }
  }, [currentCityId, sharedScenario]);

  const handleCityChange = (newCityId) => {
    setCurrentCityId(newCityId);
    const newCityData = getCityData(newCityId);
    const newResult = runOptimization({
      cityData: newCityData,
      objectiveId: 'max_coverage',
      stationCount: 3
    });
    setOptimizationResult(newResult);
    if (newResult.selectedCandidates.length > 0) {
      setSelectedCandidate(newResult.selectedCandidates[0]);
    }
    setActiveScenarioName(`${newCityData.name} Standard Expansion`);
    updateUrlHistory({ view: activeView, city: newCityId });
  };

  const handleExploreDemo = () => {
    handleCityChange('bengaluru');
    navigateToView('planning');
  };

  const handleLoadScenario = (scenario) => {
    const targetCityId = scenario.cityId || currentCityId;
    if (targetCityId !== currentCityId) {
      setCurrentCityId(targetCityId);
    }
    const targetCity = getCityData(targetCityId);
    const res = runOptimization({
      cityData: targetCity,
      objectiveId: scenario.objective || 'max_coverage',
      stationCount: scenario.stationCount || 3
    });
    setOptimizationResult(res);
    if (res.selectedCandidates.length > 0) {
      setSelectedCandidate(res.selectedCandidates[0]);
    }
    setSharedScenario({ ...scenario, tab: 'map' });
    setActiveScenarioName(scenario.name);
    setActiveView('simple');
    updateUrlHistory({
      view: 'simple',
      tab: 'map',
      city: targetCityId,
      stations: scenario.stationCount || 3,
      obj: scenario.objective || 'max_coverage'
    });
  };

  const handleSaveScenario = async (customData = null) => {
    if (!isAuthenticated) {
      setIsAuthModalOpen(true);
      return null;
    }

    const targetCity = customData?.cityData || cityData;
    const targetResult = customData?.optimizationResult || optimizationResult;
    const defaultName = `${targetCity.name} — ${targetResult?.objectiveName || 'Coverage'} (${targetResult?.stationCount || 3} Stations)`;
    const name = customData?.name || prompt('Enter a name for this planning scenario:', defaultName);
    if (!name) return null;

    const data = await apiFetch('/api/scenarios', {
      method: 'POST',
      body: JSON.stringify({
        name,
        cityId: targetCity.id,
        cityName: targetCity.name,
        objective: targetResult?.objective || 'max_coverage',
        objectiveName: targetResult?.objectiveName || 'Maximum Coverage',
        stationCount: targetResult?.stationCount || 3,
        coverageLift: targetResult?.metrics?.impact?.coverageLift || 0,
        projectedCoverage: targetResult?.metrics?.after?.coverage || targetCity.baselineCoverage,
        stationsList: targetResult?.selectedCandidates?.map(c => c.name) || [],
        selectedCandidates: targetResult?.selectedCandidates || [],
        metrics: targetResult?.metrics || {},
        isPublic: true
      })
    });

    if (!customData?.silent) {
      alert(`Scenario saved to database! Share URL:\n${window.location.origin}?scenario=${data.scenario.id}`);
    }
    return data.scenario;
  };

  const navigateToView = (viewName) => {
    if (viewName === 'admin_console' && !isAdmin) {
      setIsAuthModalOpen(true);
      return;
    }
    if (viewName === 'user_dashboard' && !isAuthenticated) {
      setIsAuthModalOpen(true);
      return;
    }
    setActiveView(viewName);
    updateUrlHistory({ view: viewName, city: currentCityId });
  };

  const handleReturnHome = () => {
    setPathname('/');
    setActiveView('simple');
    setSharedScenario(prev => ({ ...(prev || {}), tab: 'map', _homeTs: Date.now() }));
    updateUrlHistory({ view: 'simple', tab: 'map', city: currentCityId });
  };

  if (isUnknownPathname(pathname)) {
    return <NotFoundView onReturnHome={handleReturnHome} />;
  }

  return (
    <>
      {activeView === 'simple' ? (
        <div className="min-h-screen bg-slate-50 text-slate-800 flex flex-col font-sans">
          <SimpleProjectDashboard
            initialScenario={sharedScenario}
            onOpenAuth={() => setIsAuthModalOpen(true)}
            onNavigateView={navigateToView}
            onSaveScenarioRemote={handleSaveScenario}
            onSyncUrlState={(st, opts) => updateUrlHistory({ view: 'simple', ...st }, opts)}
          />
        </div>
      ) : (
        <div className={`bg-dark-950 text-slate-100 flex flex-col font-sans ${activeView === 'planning' ? 'h-screen overflow-hidden' : 'min-h-screen'}`}>
          <Navbar
            activeView={activeView}
            setActiveView={navigateToView}
            currentCityId={currentCityId}
            onCityChange={handleCityChange}
            activeScenarioName={activeScenarioName}
            optimizationResult={optimizationResult}
            onOpenExport={() => setIsExportOpen(true)}
            onOpenMethodology={() => setIsMethodologyOpen(true)}
            onToggleAI={() => setIsAIOpen(prev => !prev)}
            onOpenAuth={() => setIsAuthModalOpen(true)}
            onOpenHardware={handleOpenHardware}
          />

          <main className={`flex-1 flex flex-col min-h-0 ${activeView === 'planning' ? 'h-[calc(100vh-64px)] overflow-hidden' : ''}`}>
            <Suspense fallback={<ViewFallback />}>
              {activeView === 'landing' && (
                <LandingPage
                  onStartPlanning={() => navigateToView('planning')}
                  onExploreDemo={handleExploreDemo}
                />
              )}

              {activeView === 'planning' && (
                <PlanningDashboard
                  cityData={cityData}
                  optimizationResult={optimizationResult}
                  setOptimizationResult={setOptimizationResult}
                  selectedCandidate={selectedCandidate}
                  setSelectedCandidate={setSelectedCandidate}
                  onSaveScenario={handleSaveScenario}
                  isAIOpen={isAIOpen}
                  setIsAIOpen={setIsAIOpen}
                  onOpenHardware={handleOpenHardware}
                />
              )}

              {activeView === 'analytics' && (
                <NetworkAnalyticsView
                  cityData={cityData}
                  optimizationResult={optimizationResult}
                  onOpenPlanning={() => navigateToView('planning')}
                />
              )}

              {activeView === 'scenarios' && (
                <ScenarioManager
                  onLoadScenario={handleLoadScenario}
                  onOpenPlanning={() => navigateToView('planning')}
                  currentCityId={currentCityId}
                />
              )}

              {activeView === 'user_dashboard' && (
                <PersonalDashboard
                  onOpenPlanning={() => navigateToView('planning')}
                  onLoadScenario={handleLoadScenario}
                />
              )}

              {activeView === 'admin_console' && (
                <AdminDashboard
                  onOpenPlanning={() => navigateToView('planning')}
                />
              )}
            </Suspense>
          </main>

          {activeView !== 'planning' && (
            <SiteFooter dark onNavigateHome={handleReturnHome} />
          )}

          <Suspense fallback={null}>
            {isExportOpen && (
              <ExportReportModal
                isOpen={isExportOpen}
                onClose={() => setIsExportOpen(false)}
                optimizationResult={optimizationResult}
                cityData={cityData}
              />
            )}

            {isMethodologyOpen && (
              <MethodologyModal
                isOpen={isMethodologyOpen}
                onClose={() => setIsMethodologyOpen(false)}
              />
            )}

            {isHardwareOpen && (
              <StationHardwareSimulator
                isOpen={isHardwareOpen}
                onClose={() => setIsHardwareOpen(false)}
                station={hardwareStation || cityData?.existingStations?.[0]}
              />
            )}
          </Suspense>
        </div>
      )}

      <Suspense fallback={null}>
        {isAuthModalOpen && (
          <AuthModal
            isOpen={isAuthModalOpen}
            onClose={() => setIsAuthModalOpen(false)}
            onSuccess={() => {}}
          />
        )}
      </Suspense>
    </>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <MainLayout />
    </AuthProvider>
  );
}
