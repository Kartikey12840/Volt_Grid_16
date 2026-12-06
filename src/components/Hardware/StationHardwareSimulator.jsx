import React, { useState, useEffect, useMemo } from 'react';
import { 
  Cpu, 
  Zap, 
  RefreshCw, 
  Thermometer, 
  Sliders, 
  Activity, 
  AlertTriangle, 
  CheckCircle2, 
  Play, 
  Square, 
  ShieldAlert, 
  Clock, 
  Car, 
  BatteryCharging, 
  BatteryMedium, 
  Plus, 
  Trash2, 
  TrendingUp, 
  ArrowRight, 
  X,
  Gauge
} from 'lucide-react';
import { getStationHardwareTelemetry, calculateDynamicPowerDistribution } from '../../data/hardwareData.js';

export default function StationHardwareSimulator({
  station,
  isOpen,
  onClose
}) {
  if (!isOpen || !station) return null;

  // Base telemetry
  const initialTelemetry = useMemo(() => getStationHardwareTelemetry(station), [station?.id]);

  // Operational Mode: 'power_distribution' | 'battery_swap'
  const [activeMode, setActiveMode] = useState('power_distribution');

  // Hardware Switch State: 'ONLINE' | 'STOPPED' | 'TRIPPED'
  const [systemStatus, setSystemStatus] = useState('ONLINE');
  const [systemStatusMessage, setSystemStatusMessage] = useState('Power distribution active & nominal');

  // Potentiometer Voltage slider (200V to 480V)
  const [voltage, setVoltage] = useState(initialTelemetry.voltageV);

  // Big Power Supply total capacity (kW)
  const [powerSupplyKw, setPowerSupplyKw] = useState(initialTelemetry.powerSupplyKw);

  // Temperature Sensor State (°C)
  const [temperature, setTemperature] = useState(initialTelemetry.temperatureC);

  // Battery Swapping Inventory
  const [batteryStock, setBatteryStock] = useState(initialTelemetry.batteryStock);
  const [swapAlert, setSwapAlert] = useState('');

  // Connected Cars for Dynamic Power Distribution
  const [connectedCars, setConnectedCars] = useState([
    { id: 'car-1', name: 'Tata Nexon EV (Bay 1)', batteryPct: 24, maxChargingKw: 60, voltageV: 400 },
    { id: 'car-2', name: 'Mahindra XUV400 (Bay 2)', batteryPct: 58, maxChargingKw: 50, voltageV: 400 },
    { id: 'car-3', name: 'MG ZS EV (Bay 3)', batteryPct: 15, maxChargingKw: 80, voltageV: 400 }
  ]);

  // Automatic thermal protection check
  const tempCutoff = initialTelemetry.tempCutoffThreshold;
  const tempWarning = initialTelemetry.tempWarningThreshold;

  useEffect(() => {
    if (temperature >= tempCutoff && systemStatus === 'ONLINE') {
      setSystemStatus('TRIPPED');
      setSystemStatusMessage(`EMERGENCY TRIP: Temperature exceeded safety threshold (${temperature.toFixed(1)}°C >= 60°C). Circuit broken!`);
    } else if (temperature >= tempWarning && systemStatus === 'ONLINE') {
      setSystemStatusMessage(`Warning: High cabinet temperature (${temperature.toFixed(1)}°C). Cooling fans at 100%.`);
    }
  }, [temperature, systemStatus, tempCutoff, tempWarning]);

  // Power Distribution Calculation
  const distributionResult = useMemo(() => {
    if (systemStatus !== 'ONLINE') {
      return {
        totalPowerSupplyKw: powerSupplyKw,
        allocatedKw: 0,
        unallocatedKw: powerSupplyKw,
        gridLoadPct: 0,
        carAllocations: connectedCars.map(c => ({
          ...c,
          allocatedKw: 0,
          currentAmps: 0,
          estimatedMinutesRemaining: 0
        }))
      };
    }
    return calculateDynamicPowerDistribution(powerSupplyKw, connectedCars);
  }, [powerSupplyKw, connectedCars, systemStatus]);

  // Total current calculated from allocated kW and potentiometer voltage
  const totalCurrentAmps = useMemo(() => {
    if (systemStatus !== 'ONLINE' || voltage === 0) return 0;
    return Math.round((distributionResult.allocatedKw * 1000) / voltage);
  }, [distributionResult.allocatedKw, voltage, systemStatus]);

  // Swap Availability Probability
  const swapProbability = useMemo(() => {
    const { charged, totalCapacity } = batteryStock;
    return Math.min(99, Math.max(10, Math.round((charged / totalCapacity) * 125)));
  }, [batteryStock]);

  // Handler: Add Vehicle
  const handleAddCar = () => {
    if (connectedCars.length >= 4) return;
    const nextId = connectedCars.length + 1;
    setConnectedCars([
      ...connectedCars,
      {
        id: `car-${Date.now()}`,
        name: `EV Vehicle (Bay ${nextId})`,
        batteryPct: 35,
        maxChargingKw: 60,
        voltageV: voltage
      }
    ]);
  };

  // Handler: Remove Vehicle
  const handleRemoveCar = (id) => {
    setConnectedCars(connectedCars.filter(c => c.id !== id));
  };

  // Handler: Update Car Battery %
  const handleCarBatteryChange = (id, newPct) => {
    setConnectedCars(
      connectedCars.map(c => (c.id === id ? { ...c, batteryPct: Number(newPct) } : c))
    );
  };

  // Handler: Simulate Battery Swap Transaction
  const handleSimulateSwap = () => {
    if (batteryStock.charged <= 0) {
      setSwapAlert('No fully charged packs available right now. Please wait for charging.');
      return;
    }
    setBatteryStock(prev => ({
      ...prev,
      charged: prev.charged - 1,
      charging: prev.charging + 1
    }));
    setSwapAlert('Battery swap completed in 2.1 minutes! Depleted pack placed on rack to recharge.');
    setTimeout(() => setSwapAlert(''), 4500);
  };

  // Handler: Safety Controls
  const handleStart = () => {
    if (temperature >= initialTelemetry.tempCutoffThreshold) {
      setSystemStatusMessage(`Cannot start: Temperature too high (${temperature.toFixed(1)}°C). Cool system down first.`);
      return;
    }
    setSystemStatus('ONLINE');
    setSystemStatusMessage('Power distribution started. Transformer & feeders online.');
  };

  const handleStop = () => {
    setSystemStatus('STOPPED');
    setSystemStatusMessage('System stopped manually by operator. Relays disengaged.');
  };

  const handleEmergencyBreak = () => {
    setSystemStatus('TRIPPED');
    setSystemStatusMessage('EMERGENCY BREAK TRIGGERED! Circuit breaker tripped. Current & voltage isolated.');
  };

  return (
    <div className="fixed inset-0 z-[600] flex items-center justify-center bg-black/80 backdrop-blur-md p-3 sm:p-5 overflow-y-auto">
      <div className="bg-dark-900 border border-slate-700/80 rounded-2xl w-full max-w-4xl shadow-2xl overflow-hidden flex flex-col max-h-[92vh]">
        {/* Header */}
        <div className="flex items-center justify-between p-4 sm:p-5 border-b border-slate-800 bg-[#0d131f]">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-slate-800 border border-slate-700 flex items-center justify-center text-blue-400">
              <Cpu className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-base sm:text-lg font-bold text-white tracking-wide">
                  {station.name}
                </h2>
                <span
                  className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded border uppercase ${
                    systemStatus === 'ONLINE'
                      ? 'bg-slate-800 text-emerald-400 border-slate-700'
                      : systemStatus === 'STOPPED'
                      ? 'bg-slate-800 text-amber-400 border-slate-700'
                      : 'bg-rose-950 text-rose-300 border-rose-800 animate-pulse'
                  }`}
                >
                  ● {systemStatus}
                </span>
              </div>
              <p className="text-xs text-slate-400">
                Hardware & Station Operations Console • {station.operator}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* System Alert Banner */}
        <div
          className={`px-4 py-2 text-xs flex items-center justify-between border-b ${
            systemStatus === 'ONLINE'
              ? 'bg-emerald-950/40 text-emerald-300 border-emerald-800/40'
              : systemStatus === 'STOPPED'
              ? 'bg-amber-950/40 text-amber-300 border-amber-800/40'
              : 'bg-rose-950/60 text-rose-300 border-rose-800/60'
          }`}
        >
          <div className="flex items-center gap-2 font-medium">
            {systemStatus === 'TRIPPED' ? (
              <AlertTriangle className="w-4 h-4 text-rose-400 animate-bounce" />
            ) : (
              <CheckCircle2 className="w-4 h-4 text-emerald-400" />
            )}
            <span>{systemStatusMessage}</span>
          </div>

          {/* Big Power Supply Indicator */}
          <div className="flex items-center gap-2 text-[11px] font-mono">
            <span className="text-slate-400">Feeder Supply:</span>
            <strong className="text-cyan-300 bg-dark-900 px-2 py-0.5 rounded border border-cyan-800">
              {powerSupplyKw} kW
            </strong>
          </div>
        </div>

        {/* Mode Selector Tabs */}
        <div className="flex items-center gap-2 px-4 sm:px-5 pt-3 border-b border-slate-800 bg-dark-900">
          <button
            type="button"
            onClick={() => setActiveMode('power_distribution')}
            className={`flex items-center gap-2 pb-2.5 px-3 text-xs font-bold transition-all border-b-2 ${
              activeMode === 'power_distribution'
                ? 'text-cyan-400 border-cyan-400'
                : 'text-slate-400 border-transparent hover:text-slate-200'
            }`}
          >
            <Zap className="w-4 h-4" />
            <span>Dynamic Power Distribution ({connectedCars.length} Cars Plugged)</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveMode('battery_swap')}
            className={`flex items-center gap-2 pb-2.5 px-3 text-xs font-bold transition-all border-b-2 ${
              activeMode === 'battery_swap'
                ? 'text-emerald-400 border-emerald-400'
                : 'text-slate-400 border-transparent hover:text-slate-200'
            }`}
          >
            <RefreshCw className="w-4 h-4" />
            <span>Battery Swapping Station (BSS & Stock)</span>
          </button>
        </div>

        {/* Content Body */}
        <div className="p-4 sm:p-5 overflow-y-auto space-y-5 flex-1">
          {/* ============================================================== */}
          {/* TAB 1: DYNAMIC MULTI-CAR POWER DISTRIBUTION & IOT SENSORS      */}
          {/* ============================================================== */}
          {activeMode === 'power_distribution' && (
            <div className="space-y-5">
              {/* Telemetry Summary Cards */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                <div className="bg-dark-850 p-3 rounded-xl border border-slate-800">
                  <div className="flex items-center justify-between text-slate-400 text-[10px] font-semibold uppercase mb-1">
                    <span>Power Allocated</span>
                    <Zap className="w-3.5 h-3.5 text-cyan-400" />
                  </div>
                  <div className="text-xl font-mono font-extrabold text-cyan-400">
                    {distributionResult.allocatedKw} <span className="text-xs text-slate-400">/ {powerSupplyKw} kW</span>
                  </div>
                  <div className="text-[10px] text-slate-500 mt-0.5">
                    Grid Load: <strong className="text-slate-300">{distributionResult.gridLoadPct}%</strong>
                  </div>
                </div>

                <div className="bg-dark-850 p-3 rounded-xl border border-slate-800">
                  <div className="flex items-center justify-between text-slate-400 text-[10px] font-semibold uppercase mb-1">
                    <span>Current Meter</span>
                    <Activity className="w-3.5 h-3.5 text-purple-400" />
                  </div>
                  <div className="text-xl font-mono font-extrabold text-purple-400">
                    {totalCurrentAmps} <span className="text-xs text-slate-400">Amperes (A)</span>
                  </div>
                  <div className="text-[10px] text-slate-500 mt-0.5">
                    At {voltage}V DC bus
                  </div>
                </div>

                <div className="bg-dark-850 p-3 rounded-xl border border-slate-800">
                  <div className="flex items-center justify-between text-slate-400 text-[10px] font-semibold uppercase mb-1">
                    <span>Temp Sensor</span>
                    <Thermometer className="w-3.5 h-3.5 text-rose-400" />
                  </div>
                  <div
                    className={`text-xl font-mono font-extrabold ${
                      temperature >= 48 ? 'text-rose-400' : 'text-emerald-400'
                    }`}
                  >
                    {temperature.toFixed(1)}°C
                  </div>
                  <div className="text-[10px] text-slate-500 mt-0.5">
                    Safe Limit: &lt; 48°C (Cutoff: 60°C)
                  </div>
                </div>

                <div className="bg-dark-850 p-3 rounded-xl border border-slate-800">
                  <div className="flex items-center justify-between text-slate-400 text-[10px] font-semibold uppercase mb-1">
                    <span>Available Headroom</span>
                    <Gauge className="w-3.5 h-3.5 text-emerald-400" />
                  </div>
                  <div className="text-xl font-mono font-extrabold text-emerald-400">
                    {distributionResult.unallocatedKw} <span className="text-xs text-slate-400">kW</span>
                  </div>
                  <div className="text-[10px] text-slate-500 mt-0.5">
                    Spare Feeder Buffer
                  </div>
                </div>
              </div>

              {/* Cars at Station & Power Distribution Sliders */}
              <div className="bg-dark-850 p-4 rounded-xl border border-slate-800 space-y-3">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-xs font-bold text-slate-100 flex items-center gap-1.5 uppercase tracking-wider">
                      <Car className="w-4 h-4 text-cyan-400" />
                      Dynamic Multi-Car Power Allocator
                    </h3>
                    <p className="text-[11px] text-slate-400">
                      When multiple cars arrive, the station dynamically divides available power based on each car's State of Charge (SoC).
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={handleAddCar}
                    disabled={connectedCars.length >= 4}
                    className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-cyan-600 hover:bg-cyan-500 disabled:opacity-40 text-dark-950 font-bold text-xs transition-colors"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Add Car ({connectedCars.length}/4)</span>
                  </button>
                </div>

                {/* Grid of connected cars */}
                <div className="space-y-2.5">
                  {distributionResult.carAllocations.map((car, idx) => (
                    <div
                      key={car.id}
                      className="bg-dark-900 p-3 rounded-xl border border-slate-800/80 space-y-2"
                    >
                      <div className="flex items-center justify-between text-xs">
                        <div className="flex items-center gap-2">
                          <span className="font-mono font-bold text-cyan-400 bg-cyan-950 px-2 py-0.5 rounded border border-cyan-800 text-[10px]">
                            Bay #{idx + 1}
                          </span>
                          <strong className="text-slate-200">{car.name}</strong>
                          <span className="text-[11px] text-slate-400 font-mono">
                            (Battery: {car.batteryPct}%)
                          </span>
                        </div>

                        <div className="flex items-center gap-3">
                          <span className="text-xs font-mono font-extrabold text-cyan-300">
                            {car.allocatedKw} kW ({car.currentAmps} A)
                          </span>
                          <span className="text-[10px] text-slate-400 hidden sm:inline">
                            ~{car.estimatedMinutesRemaining} min left
                          </span>
                          {connectedCars.length > 1 && (
                            <button
                              type="button"
                              onClick={() => handleRemoveCar(car.id)}
                              className="text-slate-500 hover:text-rose-400 p-1"
                              title="Unplug vehicle"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>
                      </div>

                      {/* Power distribution bar */}
                      <div className="space-y-1">
                        <div className="w-full bg-dark-950 rounded-full h-2.5 overflow-hidden border border-slate-800">
                          <div
                            className="bg-blue-500 h-full rounded-full transition-all duration-300"
                            style={{
                              width: `${(car.allocatedKw / Math.max(1, powerSupplyKw)) * 100}%`
                            }}
                          />
                        </div>

                        {/* Battery Level Slider */}
                        <div className="flex items-center gap-2 pt-1 text-[11px] text-slate-400">
                          <span>Adjust Battery (SoC):</span>
                          <input
                            type="range"
                            min="5"
                            max="98"
                            value={car.batteryPct}
                            onChange={(e) => handleCarBatteryChange(car.id, e.target.value)}
                            className="flex-1 accent-cyan-400 h-1 bg-dark-800 rounded cursor-pointer"
                          />
                          <span className="font-mono text-slate-200 w-9 text-right font-bold">
                            {car.batteryPct}%
                          </span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Hardware / IoT Control Switchboard */}
              <div className="bg-dark-850 p-4 rounded-xl border border-slate-800 space-y-4">
                <div className="flex items-center justify-between pb-2 border-b border-slate-800">
                  <h4 className="text-xs font-bold text-slate-200 uppercase tracking-wider flex items-center gap-1.5">
                    <Sliders className="w-4 h-4 text-purple-400" />
                    Hardware & IoT Sensor Switchboard
                  </h4>
                  <span className="text-[10px] text-slate-500 font-mono">
                    Sensors: Temp + Potentiometer + Current
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {/* Potentiometer (Voltage Control) */}
                  <div className="space-y-2 bg-dark-900 p-3 rounded-xl border border-slate-800">
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-slate-300 font-semibold flex items-center gap-1.5">
                        <Sliders className="w-3.5 h-3.5 text-purple-400" />
                        Potentiometer (Voltage Control)
                      </span>
                      <strong className="font-mono text-purple-400 font-bold">{voltage} V</strong>
                    </div>
                    <input
                      type="range"
                      min="200"
                      max="480"
                      step="5"
                      value={voltage}
                      onChange={(e) => setVoltage(Number(e.target.value))}
                      className="w-full accent-purple-500 h-1.5 bg-dark-950 rounded cursor-pointer"
                    />
                    <div className="flex justify-between text-[10px] text-slate-500 font-mono">
                      <span>200V (Single-phase/Low)</span>
                      <span>380V-415V (3-Phase Nominal)</span>
                      <span>480V (High)</span>
                    </div>
                  </div>

                  {/* Temperature Sensor Simulator */}
                  <div className="space-y-2 bg-dark-900 p-3 rounded-xl border border-slate-800">
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-slate-300 font-semibold flex items-center gap-1.5">
                        <Thermometer className="w-3.5 h-3.5 text-rose-400" />
                        Cabinet Thermal Sensor (°C)
                      </span>
                      <strong
                        className={`font-mono font-bold ${
                          temperature >= 48 ? 'text-rose-400' : 'text-emerald-400'
                        }`}
                      >
                        {temperature.toFixed(1)} °C
                      </strong>
                    </div>
                    <input
                      type="range"
                      min="20"
                      max="75"
                      step="0.5"
                      value={temperature}
                      onChange={(e) => setTemperature(Number(e.target.value))}
                      className="w-full accent-rose-500 h-1.5 bg-dark-950 rounded cursor-pointer"
                    />
                    <div className="flex justify-between text-[10px] text-slate-500 font-mono">
                      <span>20°C (Ambient)</span>
                      <span className="text-amber-400">48°C (Warning)</span>
                      <span className="text-rose-400">60°C (Cutoff Trip)</span>
                    </div>
                  </div>
                </div>

                {/* Safety Circuit Switchboard (Start, Stop, Break) */}
                <div className="pt-2">
                  <div className="text-[11px] font-bold text-slate-300 uppercase mb-2">
                    Circuit Breakers & Relays Control
                  </div>
                  <div className="grid grid-cols-3 gap-2">
                    <button
                      type="button"
                      onClick={handleStart}
                      disabled={systemStatus === 'ONLINE'}
                      className="py-2.5 px-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 disabled:opacity-40 text-dark-950 font-bold text-xs transition-colors flex items-center justify-center gap-1.5 shadow-sm"
                    >
                      <Play className="w-3.5 h-3.5 fill-dark-950" />
                      <span>START</span>
                    </button>

                    <button
                      type="button"
                      onClick={handleStop}
                      disabled={systemStatus === 'STOPPED'}
                      className="py-2.5 px-3 rounded-xl bg-amber-600 hover:bg-amber-500 disabled:opacity-40 text-dark-950 font-bold text-xs transition-colors flex items-center justify-center gap-1.5 shadow-sm"
                    >
                      <Square className="w-3.5 h-3.5 fill-dark-950" />
                      <span>STOP</span>
                    </button>

                    <button
                      type="button"
                      onClick={handleEmergencyBreak}
                      className="py-2.5 px-3 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-extrabold text-xs transition-colors flex items-center justify-center gap-1.5 shadow-sm"
                    >
                      <ShieldAlert className="w-4 h-4" />
                      <span>EMERGENCY BREAK</span>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ============================================================== */}
          {/* TAB 2: BATTERY SWAPPING & STOCK PROBABILITY (BSS)             */}
          {/* ============================================================== */}
          {activeMode === 'battery_swap' && (
            <div className="space-y-5">
              {swapAlert && (
                <div className="p-3 rounded-xl bg-emerald-950/80 border border-emerald-500 text-emerald-300 text-xs flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 flex-shrink-0" />
                  <span>{swapAlert}</span>
                </div>
              )}

              {/* Top Probability Gauge & Wait Time */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="bg-dark-850 p-4 rounded-xl border border-slate-800 flex items-center gap-3">
                  <div className="w-12 h-12 rounded-xl bg-slate-800 border border-slate-700 flex items-center justify-center text-emerald-400 font-bold text-lg">
                    {swapProbability}%
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-slate-100">Swap Probability</h4>
                    <p className="text-[11px] text-slate-400">
                      Chance of getting an instant charged battery
                    </p>
                  </div>
                </div>

                <div className="bg-dark-850 p-4 rounded-xl border border-slate-800 flex items-center gap-3">
                  <div className="w-12 h-12 rounded-xl bg-slate-800 border border-slate-700 flex items-center justify-center text-blue-400 font-bold text-lg">
                    {initialTelemetry.swapWaitTimeMinutes}m
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-slate-100">Est. Wait Time</h4>
                    <p className="text-[11px] text-slate-400">
                      Average queue & swap turnaround
                    </p>
                  </div>
                </div>

                <div className="bg-dark-850 p-4 rounded-xl border border-slate-800 flex items-center justify-between">
                  <div>
                    <h4 className="text-xs font-bold text-slate-100">Exchange Battery</h4>
                    <p className="text-[11px] text-slate-400">Swap empty pack for full</p>
                  </div>
                  <button
                    type="button"
                    onClick={handleSimulateSwap}
                    className="py-2 px-3 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs transition-colors flex items-center gap-1.5 shadow-sm"
                  >
                    <RefreshCw className="w-3.5 h-3.5" />
                    <span>Swap Now</span>
                  </button>
                </div>
              </div>

              {/* Battery Rack Inventory Matrix */}
              <div className="bg-dark-850 p-4 rounded-xl border border-slate-800 space-y-3">
                <div className="flex items-center justify-between pb-2 border-b border-slate-800">
                  <h4 className="text-xs font-bold text-slate-100 uppercase tracking-wider flex items-center gap-1.5">
                    <BatteryCharging className="w-4 h-4 text-emerald-400" />
                    Live Battery Inventory at Station (Total {batteryStock.totalCapacity} Packs)
                  </h4>
                  <span className="text-[10px] text-slate-400 font-mono">
                    Rack Charging at {batteryStock.chargeRateKwPerPack} kW/pack
                  </span>
                </div>

                {/* 3 Status Categories */}
                <div className="grid grid-cols-3 gap-2.5 text-center">
                  <div className="bg-emerald-950/40 p-3 rounded-xl border border-emerald-800/60">
                    <span className="text-[10px] text-emerald-400 uppercase font-bold inline-flex items-center justify-center gap-1.5 mb-1">
                      <span className="w-2 h-2 rounded-full bg-emerald-400 inline-block" aria-hidden="true" /> Fully Charged (≥90%)
                    </span>
                    <strong className="text-2xl font-mono text-emerald-300">
                      {batteryStock.charged}
                    </strong>
                    <span className="text-[10px] text-slate-400 block mt-1">Ready for swap</span>
                  </div>

                  <div className="bg-amber-950/40 p-3 rounded-xl border border-amber-800/60">
                    <span className="text-[10px] text-amber-400 uppercase font-bold inline-flex items-center justify-center gap-1.5 mb-1">
                      <span className="w-2 h-2 rounded-full bg-amber-400 inline-block" aria-hidden="true" /> Charging (20–89%)
                    </span>
                    <strong className="text-2xl font-mono text-amber-300">
                      {batteryStock.charging}
                    </strong>
                    <span className="text-[10px] text-slate-400 block mt-1">Charging in bays</span>
                  </div>

                  <div className="bg-rose-950/40 p-3 rounded-xl border border-rose-800/60">
                    <span className="text-[10px] text-rose-400 uppercase font-bold inline-flex items-center justify-center gap-1.5 mb-1">
                      <span className="w-2 h-2 rounded-full bg-rose-400 inline-block" aria-hidden="true" /> Discharged (&lt;20%)
                    </span>
                    <strong className="text-2xl font-mono text-rose-300">
                      {batteryStock.discharged}
                    </strong>
                    <span className="text-[10px] text-slate-400 block mt-1">Awaiting recharge</span>
                  </div>
                </div>

                {/* Visual Battery Cells Grid */}
                <div className="pt-2">
                  <div className="text-[10px] text-slate-400 mb-1.5 uppercase font-semibold">
                    Station Rack Visual Grid:
                  </div>
                  <div className="grid grid-cols-6 sm:grid-cols-12 gap-1.5">
                    {Array.from({ length: batteryStock.totalCapacity }).map((_, i) => {
                      const isCharged = i < batteryStock.charged;
                      const isCharging = i >= batteryStock.charged && i < batteryStock.charged + batteryStock.charging;
                      return (
                        <div
                          key={i}
                          title={
                            isCharged
                              ? `Pack #${i + 1}: 100% Charged`
                              : isCharging
                              ? `Pack #${i + 1}: Charging (~65%)`
                              : `Pack #${i + 1}: Depleted (12%)`
                          }
                          className={`h-7 rounded flex items-center justify-center font-mono text-[10px] font-bold cursor-pointer transition-transform hover:scale-105 ${
                            isCharged
                              ? 'bg-emerald-600 text-white'
                              : isCharging
                              ? 'bg-amber-600 text-white animate-pulse'
                              : 'bg-slate-900 border border-rose-800 text-rose-400'
                          }`}
                        >
                          {i + 1}
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Peak & Busy Hours Timeline */}
              <div className="bg-dark-850 p-4 rounded-xl border border-slate-800 space-y-3">
                <div className="flex items-center justify-between pb-2 border-b border-slate-800">
                  <h4 className="text-xs font-bold text-slate-100 uppercase tracking-wider flex items-center gap-1.5">
                    <Clock className="w-4 h-4 text-cyan-400" />
                    Station Peak & Busy Hours Forecast
                  </h4>
                  <span className="text-[10px] text-slate-400">
                    Highest wait times: 08:00–10:00 & 18:00–20:00
                  </span>
                </div>

                {/* 24h Bar Chart */}
                <div className="flex items-end gap-1.5 h-24 pt-2">
                  {initialTelemetry.hourlyBusy.map((slot) => {
                    const isPeak = slot.busyPct >= 80;
                    return (
                      <div
                        key={slot.hour}
                        className="flex-1 flex flex-col items-center gap-1 h-full justify-end group"
                      >
                        <div
                          style={{ height: `${slot.busyPct}%` }}
                          className={`w-full rounded-t transition-all group-hover:brightness-125 ${
                            isPeak
                              ? 'bg-rose-500'
                              : slot.busyPct >= 50
                              ? 'bg-amber-500'
                              : 'bg-blue-500'
                          }`}
                        />
                        <span className="text-[8px] font-mono text-slate-500 group-hover:text-slate-300">
                          {slot.hour.slice(0, 2)}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-3 sm:p-4 border-t border-slate-800 bg-dark-950 flex items-center justify-between text-xs text-slate-400">
          <div className="flex items-center gap-2">
            <span className="text-emerald-400 font-semibold">● IoT Telemetry Online</span>
            <span>• Auto-Sync: 1.5s</span>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="py-1.5 px-4 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold transition-colors"
          >
            Close Console
          </button>
        </div>
      </div>
    </div>
  );
}
