import React, { useState } from 'react';
import { 
  Zap, 
  MapPin, 
  Sliders, 
  BarChart3, 
  BookmarkCheck, 
  BookOpen, 
  Download,
  User,
  ShieldCheck,
  LogOut,
  ChevronDown,
  LayoutDashboard,
  Cpu,
  FileText,
  ArrowLeft
} from 'lucide-react';
import { CITIES_LIST } from '../../data/cities.js';
import { useAuth } from '../../context/AuthContext.jsx';
import VoltGridLogo from './VoltGridLogo.jsx';

export default function Navbar({
  activeView,
  setActiveView,
  currentCityId,
  onCityChange,
  activeScenarioName,
  optimizationResult,
  onOpenExport,
  onOpenMethodology,
  onToggleAI,
  onOpenAuth,
  onOpenHardware
}) {
  const { currentUser, isAuthenticated, isAdmin, logout } = useAuth();
  const [isProfileOpen, setIsProfileOpen] = useState(false);

  return (
    <header className="h-16 bg-[#111827] border-b border-slate-800 px-4 flex items-center justify-between z-30 select-none">
      {/* 1. Brand & City Selector */}
      <div className="flex items-center gap-2 sm:gap-3 flex-shrink-0">
        <button
          type="button"
          onClick={() => setActiveView('simple')}
          aria-label="Return to VoltGrid AI main dashboard"
          className="min-h-[44px] flex items-center gap-2 text-left group pr-1"
        >
          <VoltGridLogo className="w-8 h-8 shrink-0" />
          <div>
            <div className="flex items-center gap-1.5">
              <span className="font-bold text-sm tracking-tight text-white">VoltGrid AI</span>
              <span className="text-[10px] font-medium bg-slate-800 text-slate-300 border border-slate-700 px-1.5 py-0.5 rounded hidden sm:inline">Scenarios</span>
            </div>
            <p className="text-[11px] text-slate-300 -mt-0.5 hidden 2xl:block">Charging Placement &amp; Grid Management</p>
          </div>
        </button>

        <button
          type="button"
          onClick={() => setActiveView('simple')}
          className="hidden sm:inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 text-xs font-medium transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Main View</span>
        </button>

        <div className="h-6 w-px bg-slate-800 hidden md:block" />

        {/* City Dropdown */}
        <div className="relative flex items-center gap-1.5 bg-[#162032] border border-slate-700 rounded-lg px-2 sm:px-2.5 py-1.5">
          <MapPin className="w-3.5 h-3.5 text-blue-400" />
          <select
            value={currentCityId}
            aria-label="Select city"
            onChange={(e) => onCityChange(e.target.value)}
            className="bg-transparent text-xs font-semibold text-slate-200 focus:outline-none cursor-pointer pr-1 min-h-[36px]"
          >
            {CITIES_LIST.map(city => (
              <option key={city.id} value={city.id} className="bg-slate-900 text-slate-200">
                {city.name} {city.isDemoPrimary ? '• Primary' : ''}
              </option>
            ))}
          </select>
        </div>

        {/* Active Scenario Pill */}
        {activeScenarioName && (
          <div className="hidden 2xl:flex items-center gap-2 bg-[#162032] border border-slate-800 rounded-lg px-2.5 py-1 text-xs text-slate-300">
            <span className="w-2 h-2 rounded-full bg-blue-400" />
            <span className="text-slate-400">Active Plan:</span>
            <span className="font-medium text-slate-200 truncate max-w-[140px]">{activeScenarioName}</span>
          </div>
        )}
      </div>

      {/* 2. Center Navigation Links */}
      <nav aria-label="Portal navigation" className="hidden xl:flex items-center gap-1 bg-[#0b0f17] p-1 rounded-lg border border-slate-800 flex-shrink-0">
        <button
          type="button"
          onClick={() => setActiveView('planning')}
          className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-xs font-semibold border transition-colors ${
            activeView === 'planning'
              ? 'bg-slate-800 text-white border-slate-600'
              : 'border-transparent text-slate-300 hover:text-white hover:bg-slate-800/40'
          }`}
        >
          <Sliders className="w-3.5 h-3.5" />
          <span>Planning Map</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveView('analytics')}
          className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-xs font-semibold border transition-colors ${
            activeView === 'analytics'
              ? 'bg-slate-800 text-white border-slate-600'
              : 'border-transparent text-slate-300 hover:text-white hover:bg-slate-800/40'
          }`}
        >
          <BarChart3 className="w-3.5 h-3.5" />
          <span>Analytics</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveView('scenarios')}
          className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-xs font-semibold border transition-colors ${
            activeView === 'scenarios'
              ? 'bg-slate-800 text-white border-slate-600'
              : 'border-transparent text-slate-300 hover:text-white hover:bg-slate-800/40'
          }`}
        >
          <BookmarkCheck className="w-3.5 h-3.5" />
          <span>Saved Plans</span>
        </button>

        {isAuthenticated && (
          <button
            type="button"
            onClick={() => setActiveView('user_dashboard')}
            className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-xs font-semibold border transition-colors ${
              activeView === 'user_dashboard'
                ? 'bg-slate-800 text-white border-slate-600'
                : 'border-transparent text-slate-300 hover:text-white hover:bg-slate-800/40'
            }`}
          >
            <LayoutDashboard className="w-3.5 h-3.5" />
            <span>Workspace</span>
          </button>
        )}

        {isAdmin && (
          <button
            type="button"
            onClick={() => setActiveView('admin_console')}
            className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-xs font-semibold border transition-colors ${
              activeView === 'admin_console'
                ? 'bg-slate-800 text-white border-slate-600'
                : 'border-transparent text-slate-300 hover:text-white hover:bg-slate-800/40'
            }`}
          >
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>Admin</span>
          </button>
        )}
      </nav>

      {/* 3. Right Quick Actions & Authentication */}
      <div className="flex items-center gap-1.5 sm:gap-2 flex-shrink-0">
        {onOpenHardware && (
          <button
            type="button"
            onClick={() => onOpenHardware()}
            className="flex items-center gap-1.5 px-2 sm:px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-100 border border-slate-700 text-xs font-medium transition-colors"
            title="IoT Hardware Telemetry, Multi-Car Load Balancer & Battery Swapping"
          >
            <Cpu className="w-3.5 h-3.5 text-blue-400" />
            <span className="hidden 2xl:inline">Hardware Console</span>
            <span className="hidden sm:inline 2xl:hidden">Hardware</span>
          </button>
        )}

        <button
          onClick={onToggleAI}
          className="flex items-center gap-1.5 px-2 sm:px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 text-xs font-medium transition-colors"
        >
          <FileText className="w-3.5 h-3.5 text-blue-400" />
          <span className="hidden 2xl:inline">Planning Assistant</span>
          <span className="hidden sm:inline 2xl:hidden">Assistant</span>
        </button>

        <button
          onClick={onOpenMethodology}
          title="View Methodology & Formula"
          className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 text-xs transition-colors hidden 2xl:flex items-center gap-1.5"
        >
          <BookOpen className="w-3.5 h-3.5 text-slate-400" />
          <span>Methodology</span>
        </button>

        <button
          onClick={onOpenExport}
          title="Export Planning Report"
          className="flex items-center gap-1.5 px-2 sm:px-2.5 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-500 text-white font-medium text-xs transition-colors"
        >
          <Download className="w-3.5 h-3.5" />
          <span className="hidden sm:inline">Export</span>
        </button>

        {/* Auth Section: User Avatar or Sign In Button */}
        {isAuthenticated ? (
          <div className="relative">
            <button
              onClick={() => setIsProfileOpen(prev => !prev)}
              className="flex items-center gap-2 p-1.5 rounded-lg bg-[#162032] hover:bg-slate-800 border border-slate-700 transition-colors text-left"
            >
              <div className="w-7 h-7 rounded-md bg-slate-800 border border-slate-700 flex items-center justify-center font-bold text-xs text-slate-300">
                <User className="w-3.5 h-3.5 text-slate-300" aria-hidden="true" />
              </div>
              <div className="hidden md:block">
                <span className="text-xs font-semibold text-slate-200 block truncate max-w-[100px] leading-tight">
                  {currentUser?.name?.split(' ')[0]}
                </span>
                <span className="text-[9px] text-blue-400 uppercase font-mono font-bold leading-none">
                  {currentUser?.role === 'admin' ? 'Admin' : 'Operator'}
                </span>
              </div>
              <ChevronDown className="w-3 h-3 text-slate-400 hidden md:block" />
            </button>

            {/* Profile Dropdown Menu */}
            {isProfileOpen && (
              <div className="absolute right-0 top-full mt-2 w-52 bg-[#111827] border border-slate-700 rounded-xl shadow-xl p-2 z-50 text-xs space-y-1">
                <div className="px-2.5 py-2 border-b border-slate-800">
                  <strong className="text-slate-100 font-bold block truncate">{currentUser?.name}</strong>
                  <span className="text-[10px] text-slate-400 truncate block">{currentUser?.email}</span>
                </div>

                <button
                  onClick={() => { setActiveView('user_dashboard'); setIsProfileOpen(false); }}
                  className="w-full text-left px-2.5 py-1.5 rounded-md hover:bg-slate-800 text-slate-200 flex items-center gap-2 transition-colors"
                >
                  <LayoutDashboard className="w-3.5 h-3.5 text-blue-400" />
                  <span>Workspace</span>
                </button>

                {isAdmin && (
                  <button
                    onClick={() => { setActiveView('admin_console'); setIsProfileOpen(false); }}
                    className="w-full text-left px-2.5 py-1.5 rounded-md hover:bg-slate-800 text-purple-300 flex items-center gap-2 transition-colors"
                  >
                    <ShieldCheck className="w-3.5 h-3.5 text-purple-400" />
                    <span>Admin Console</span>
                  </button>
                )}

                <button
                  onClick={() => { logout(); setIsProfileOpen(false); }}
                  className="w-full text-left px-2.5 py-1.5 rounded-md hover:bg-rose-950/40 text-rose-300 flex items-center gap-2 transition-colors pt-1 border-t border-slate-800"
                >
                  <LogOut className="w-3.5 h-3.5 text-rose-400" />
                  <span>Sign Out</span>
                </button>
              </div>
            )}
          </div>
        ) : (
          <button
            onClick={onOpenAuth}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#162032] hover:bg-slate-800 text-slate-200 border border-slate-700 text-xs font-semibold transition-colors"
          >
            <User className="w-3.5 h-3.5 text-blue-400" />
            <span className="hidden sm:inline">Sign In / Demo</span>
          </button>
        )}
      </div>
    </header>
  );
}
