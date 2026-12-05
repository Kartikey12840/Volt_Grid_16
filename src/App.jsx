import React, { useState, useEffect } from 'react';
import Navbar from './components/Common/Navbar.jsx';
import LandingPage from './components/Landing/LandingPage.jsx';
import PlanningDashboard from './components/Dashboard/PlanningDashboard.jsx';
import NetworkAnalyticsView from './components/Analytics/NetworkAnalyticsView.jsx';
import ScenarioManager from './components/Scenarios/ScenarioManager.jsx';
import PersonalDashboard from './components/User/PersonalDashboard.jsx';
import AdminDashboard from './components/Admin/AdminDashboard.jsx';
import AuthModal from './components/Auth/AuthModal.jsx';
import ExportReportModal from './components/Reports/ExportReportModal.jsx';
import MethodologyModal from './components/Methodology/MethodologyModal.jsx';
import StationHardwareSimulator from './components/Hardware/StationHardwareSimulator.jsx';
import SimpleProjectDashboard from './components/Simple/SimpleProjectDashboard.jsx';
import { AuthProvider, useAuth } from './context/AuthContext.jsx';
import { getCityData } from './data/cities.js';
import { runOptimization } from './utils/optimizer.js';
import { apiFetch } from './services/apiClient.js';

function MainLayout() {
  const { isAuthenticated, isAdmin } = useAuth();
  const [activeView, setActiveView] = useState('simple'); // 'simple' | 'planning' | 'landing' | 'analytics' | 'scenarios' | 'user_dashboard' | 'admin_console'
  const [currentCityId, setCurrentCityId] = useState('bengaluru');
  const [selectedCandidate, setSelectedCandidate] = useState(null);
  const [optimizationResult, setOptimizationResult] = useState(null);
  const [activeScenarioName, setActiveScenarioName] = useState('Bengaluru Benchmark Plan');
  const [sharedScenario, setSharedScenario] = useState(null);

  // Modals state
  const [isExportOpen, setIsExportOpen] = useState(false);
  const [isMethodologyOpen, setIsMethodologyOpen] = useState(false);
  const [isAIOpen, setIsAIOpen] = useState(false);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [isHardwareOpen, setIsHardwareOpen] = useState(false);
  const [hardwareStation, setHardwareStation] = useState(null);

  const cityData = getCityData(currentCityId);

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
          setSharedScenario(data.scenario);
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
  };

  const handleExploreDemo = () => {
    handleCityChange('bengaluru');
    setActiveView('planning');
  };

  const handleLoadScenario = (scenario) => {
    if (scenario.cityId && scenario.cityId !== currentCityId) {
      setCurrentCityId(scenario.cityId);
    }
    const targetCity = getCityData(scenario.cityId || currentCityId);
    const res = runOptimization({
      cityData: targetCity,
      objectiveId: scenario.objective || 'max_coverage',
      stationCount: scenario.stationCount || 3
    });
    setOptimizationResult(res);
    if (res.selectedCandidates.length > 0) {
      setSelectedCandidate(res.selectedCandidates[0]);
    }
    setSharedScenario(scenario);
    setActiveScenarioName(scenario.name);
    setActiveView('simple');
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
  };

  return (
    <>
      {activeView === 'simple' ? (
        <div className="min-h-screen bg-slate-50 text-slate-800 flex flex-col font-sans">
          <SimpleProjectDashboard
            initialScenario={sharedScenario}
            onOpenAuth={() => setIsAuthModalOpen(true)}
            onNavigateView={navigateToView}
            onSaveScenarioRemote={handleSaveScenario}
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
            {activeView === 'landing' && (
              <LandingPage
                onStartPlanning={() => setActiveView('planning')}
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
                onOpenPlanning={() => setActiveView('planning')}
              />
            )}

            {activeView === 'scenarios' && (
              <ScenarioManager
                onLoadScenario={handleLoadScenario}
                onOpenPlanning={() => setActiveView('planning')}
                currentCityId={currentCityId}
              />
            )}

            {activeView === 'user_dashboard' && (
              <PersonalDashboard
                onOpenPlanning={() => setActiveView('planning')}
                onLoadScenario={handleLoadScenario}
              />
            )}

            {activeView === 'admin_console' && (
              <AdminDashboard
                onOpenPlanning={() => setActiveView('planning')}
              />
            )}
          </main>

          <ExportReportModal
            isOpen={isExportOpen}
            onClose={() => setIsExportOpen(false)}
            optimizationResult={optimizationResult}
            cityData={cityData}
          />

          <MethodologyModal
            isOpen={isMethodologyOpen}
            onClose={() => setIsMethodologyOpen(false)}
          />

          <StationHardwareSimulator
            isOpen={isHardwareOpen}
            onClose={() => setIsHardwareOpen(false)}
            station={hardwareStation || cityData?.existingStations?.[0]}
          />
        </div>
      )}

      <AuthModal
        isOpen={isAuthModalOpen}
        onClose={() => setIsAuthModalOpen(false)}
        onSuccess={() => {}}
      />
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
