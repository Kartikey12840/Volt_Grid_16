import React, { useState } from 'react';
import { Zap, MapPin, Search, Filter, ShieldCheck, ArrowUpRight, Gauge, CheckCircle2, Globe, Cpu } from 'lucide-react';
import Badge from '../Common/Badge.jsx';
import { getGoogleMapsUrl } from '../../data/mapProviders.js';

export default function ExistingStationsList({
  stations = [],
  selectedStation,
  onSelectStation,
  cityName,
  onOpenHardware
}) {
  const [search, setSearch] = useState('');
  const [operatorFilter, setOperatorFilter] = useState('ALL');

  // Extract unique operators
  const operators = ['ALL', ...Array.from(new Set(stations.map(s => s.operator))).filter(Boolean)];

  const filtered = stations.filter(stn => {
    const matchesSearch = stn.name.toLowerCase().includes(search.toLowerCase()) ||
                          stn.address.toLowerCase().includes(search.toLowerCase()) ||
                          stn.operator.toLowerCase().includes(search.toLowerCase());
    const matchesOp = operatorFilter === 'ALL' || stn.operator === operatorFilter;
    return matchesSearch && matchesOp;
  });

  return (
    <div className="bg-[#111827] border border-slate-800 rounded-xl p-4 shadow-sm flex flex-col space-y-3">
      {/* Header */}
      <div className="flex items-center justify-between pb-2.5 border-b border-slate-800">
        <div>
          <div className="flex items-center gap-2">
            <h3 className="text-sm font-bold text-slate-100 flex items-center gap-1.5">
              <Zap className="w-4 h-4 text-blue-400 fill-blue-400/20" />
              Operational Stations Directory
            </h3>
            <span className="text-[10px] bg-slate-800 text-slate-300 font-mono font-semibold px-2 py-0.5 rounded border border-slate-700">
              {filtered.length} Active
            </span>
          </div>
          <p className="text-[11px] text-slate-400 mt-0.5">
            Network stations and charging points in {cityName}
          </p>
        </div>
      </div>

      {/* Search Input */}
      <div className="relative">
        <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Filter by station, operator, or locality..."
          className="w-full bg-[#0d131f] border border-slate-700 rounded-lg pl-8 pr-3 py-1.5 text-xs text-slate-100 placeholder-slate-500 focus:outline-none focus:border-blue-500"
        />
      </div>

      {/* Operator Filter Chips */}
      <div className="flex gap-1 overflow-x-auto pb-1 text-xs">
        {operators.slice(0, 5).map(op => (
          <button
            key={op}
            onClick={() => setOperatorFilter(op)}
            className={`px-2.5 py-1 rounded-md text-[10px] font-semibold whitespace-nowrap transition-colors ${
              operatorFilter === op
                ? 'bg-blue-600 text-white'
                : 'bg-[#162032] text-slate-400 hover:text-slate-200 border border-slate-800'
            }`}
          >
            {op === 'ALL' ? 'All Operators' : op.split(' ')[0]}
          </button>
        ))}
      </div>

      {/* Stations Scrollable List */}
      <div className="space-y-2 max-h-[380px] overflow-y-auto pr-1">
        {filtered.length === 0 ? (
          <div className="p-4 text-center text-xs text-slate-500">
            No charging stations match your search.
          </div>
        ) : (
          filtered.map((stn) => {
            const isSelected = selectedStation?.id === stn.id;
            const gmapsUrl = getGoogleMapsUrl(stn.lat, stn.lng, `${stn.name} EV Charging`);

            return (
              <div
                key={stn.id}
                onClick={() => onSelectStation(stn)}
                className={`p-3 rounded-lg border transition-colors cursor-pointer relative group ${
                  isSelected
                    ? 'bg-[#162032] border-blue-500 shadow-sm'
                    : 'bg-[#0d131f] border-slate-800 hover:border-slate-700 hover:bg-[#162032]'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-start gap-2.5">
                    <div className="w-7 h-7 rounded-md bg-slate-800 border border-slate-700 text-blue-400 flex items-center justify-center font-bold text-xs flex-shrink-0">
                      <Zap className="w-3.5 h-3.5" aria-hidden="true" />
                    </div>
                    <div>
                      <h4 className="text-xs font-semibold text-slate-100 group-hover:text-blue-400 transition-colors line-clamp-1">
                        {stn.name}
                      </h4>
                      <p className="text-[10px] text-slate-400 line-clamp-1 mt-0.5">
                        {stn.address}
                      </p>
                    </div>
                  </div>

                  <span className="text-[9px] font-mono font-semibold text-slate-300 bg-slate-800 px-1.5 py-0.5 rounded border border-slate-700 flex-shrink-0">
                    {stn.status}
                  </span>
                </div>

                <div className="grid grid-cols-3 gap-2 mt-2 pt-2 border-t border-slate-800 text-[10px]">
                  <div>
                    <span className="text-slate-500 block">Operator</span>
                    <strong className="text-slate-300 truncate block">{stn.operator}</strong>
                  </div>
                  <div>
                    <span className="text-slate-500 block">Power</span>
                    <strong className="text-blue-400 font-mono">{stn.power_kw} kW</strong>
                  </div>
                  <div>
                    <span className="text-slate-500 block">Ports</span>
                    <strong className="text-slate-200 font-mono">{stn.ports} Plugs</strong>
                  </div>
                </div>

                <div className="flex items-center justify-between mt-2 pt-1.5 border-t border-slate-800 text-[10px]">
                  <span className="text-slate-400 truncate max-w-[120px]">{stn.charger_type}</span>
                  
                  <div className="flex items-center gap-2.5 flex-shrink-0">
                    {onOpenHardware && (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onOpenHardware(stn);
                        }}
                        className="text-purple-400 hover:text-purple-300 font-medium flex items-center gap-1 transition-colors"
                        title="Open Hardware & Battery Swapping Console"
                      >
                        <Cpu className="w-3 h-3" />
                        <span>Hardware & Swap</span>
                      </button>
                    )}

                    <a
                      href={gmapsUrl}
                      target="_blank"
                      rel="noreferrer"
                      onClick={(e) => e.stopPropagation()}
                      className="text-blue-400 hover:text-blue-300 font-medium flex items-center gap-1 transition-colors"
                      title="Open in Google Maps"
                    >
                      <Globe className="w-3 h-3" />
                      <span>Google Maps</span>
                      <ArrowUpRight className="w-2.5 h-2.5" />
                    </a>

                    <button
                      type="button"
                      className="text-slate-300 hover:text-white font-medium flex items-center gap-0.5"
                    >
                      <span>Focus</span>
                      <ArrowUpRight className="w-3 h-3" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
