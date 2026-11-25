/**
 * Hardware & Battery Swapping Telemetry Data & Utilities
 * Provides simulated IoT telemetry, Battery Swapping Station (BSS) inventory,
 * and Dynamic Multi-Car Power Distribution calculations.
 */

// Hourly busyness curve for charging & swapping stations (24 hours)
export const DEFAULT_HOURLY_BUSYNESS = [
  { hour: '06:00', busyPct: 15, label: 'Low' },
  { hour: '07:00', busyPct: 35, label: 'Moderate' },
  { hour: '08:00', busyPct: 75, label: 'Rush Hour' },
  { hour: '09:00', busyPct: 92, label: 'Peak Rush' },
  { hour: '10:00', busyPct: 85, label: 'High' },
  { hour: '11:00', busyPct: 60, label: 'Moderate' },
  { hour: '12:00', busyPct: 50, label: 'Moderate' },
  { hour: '13:00', busyPct: 45, label: 'Low' },
  { hour: '14:00', busyPct: 40, label: 'Low' },
  { hour: '15:00', busyPct: 48, label: 'Moderate' },
  { hour: '16:00', busyPct: 65, label: 'Rising' },
  { hour: '17:00', busyPct: 82, label: 'Rush Hour' },
  { hour: '18:00', busyPct: 96, label: 'Peak Rush' },
  { hour: '19:00', busyPct: 94, label: 'Peak Rush' },
  { hour: '20:00', busyPct: 78, label: 'High' },
  { hour: '21:00', busyPct: 55, label: 'Moderate' },
  { hour: '22:00', busyPct: 30, label: 'Low' },
  { hour: '23:00', busyPct: 18, label: 'Off-Peak' },
];

/**
 * Generates station battery stock & hardware telemetry based on station capacity
 */
export function getStationHardwareTelemetry(station) {
  const power = station?.power_kw || 120;
  const isHighPower = power >= 100;
  const totalCapacity = isHighPower ? 24 : 16;
  
  // Deterministic seed based on station id or power
  const seed = (station?.id ? station.id.split('').reduce((acc, c) => acc + c.charCodeAt(0), 0) : 100);
  const charged = Math.min(totalCapacity - 4, Math.max(4, Math.round(totalCapacity * 0.55 + (seed % 5))));
  const charging = Math.min(totalCapacity - charged - 2, Math.max(2, Math.round(totalCapacity * 0.25)));
  const discharged = totalCapacity - charged - charging;

  // Swap availability probability based on available charged packs vs arrival rate
  const swapProbability = Math.min(98, Math.max(45, Math.round((charged / totalCapacity) * 125)));
  const swapWaitTimeMinutes = charged >= 4 ? 2 : (charged > 0 ? 5 : 18);

  return {
    powerSupplyKw: isHighPower ? 180 : 100, // Big power supply capacity
    voltageV: 400, // 400V DC bus / 3-phase supply
    maxCurrentA: Math.round((power * 1000) / 400),
    temperatureC: 34.5,
    tempWarningThreshold: 48.0,
    tempCutoffThreshold: 60.0,
    status: 'ONLINE', // 'ONLINE' | 'STOPPED' | 'TRIPPED'
    batteryStock: {
      totalCapacity,
      charged,
      charging,
      discharged,
      chargeRateKwPerPack: 4.5
    },
    swapProbability,
    swapWaitTimeMinutes,
    hourlyBusy: DEFAULT_HOURLY_BUSYNESS
  };
}

/**
 * Calculates dynamic power distribution among multiple plugged-in cars.
 * Ensures total allocated power does not exceed total available power supply.
 * Lower battery cars receive higher fast-charge allocation, tapering as they reach 80%+.
 */
export function calculateDynamicPowerDistribution(totalPowerSupplyKw, activeCars = []) {
  if (!activeCars || activeCars.length === 0) {
    return {
      totalPowerSupplyKw,
      allocatedKw: 0,
      unallocatedKw: totalPowerSupplyKw,
      gridLoadPct: 0,
      carAllocations: []
    };
  }

  // Weight cars based on need (lower battery = higher priority in CC stage)
  const weightedCars = activeCars.map((car, index) => {
    const batteryPct = Math.min(100, Math.max(5, car.batteryPct));
    // Taper weight if battery > 80% (CV stage needs less current)
    const demandWeight = batteryPct < 80 
      ? (100 - batteryPct) + 30 
      : Math.max(10, (100 - batteryPct) * 0.6);

    const maxAcceptableKw = car.maxChargingKw || 60; // Max car BMS rate
    return {
      ...car,
      index,
      demandWeight,
      maxAcceptableKw
    };
  });

  const totalWeight = weightedCars.reduce((sum, c) => sum + c.demandWeight, 0);

  // Initial proportional allocation
  let remainingPower = totalPowerSupplyKw;
  const allocations = weightedCars.map(car => {
    let rawAllocated = (car.demandWeight / totalWeight) * totalPowerSupplyKw;
    // Cap at car's maximum onboard BMS charging capacity
    const finalAllocatedKw = Math.min(car.maxAcceptableKw, Math.round(rawAllocated * 10) / 10);
    remainingPower -= finalAllocatedKw;
    return {
      id: car.id,
      name: car.name,
      batteryPct: car.batteryPct,
      maxChargingKw: car.maxAcceptableKw,
      allocatedKw: finalAllocatedKw,
      currentAmps: Math.round((finalAllocatedKw * 1000) / (car.voltageV || 400)),
      estimatedMinutesRemaining: Math.max(5, Math.round(((100 - car.batteryPct) / finalAllocatedKw) * 45))
    };
  });

  const totalAllocatedKw = allocations.reduce((sum, c) => sum + c.allocatedKw, 0);
  const gridLoadPct = Math.min(100, Math.round((totalAllocatedKw / totalPowerSupplyKw) * 100));

  return {
    totalPowerSupplyKw,
    allocatedKw: Math.round(totalAllocatedKw * 10) / 10,
    unallocatedKw: Math.max(0, Math.round((totalPowerSupplyKw - totalAllocatedKw) * 10) / 10),
    gridLoadPct,
    carAllocations: allocations
  };
}
