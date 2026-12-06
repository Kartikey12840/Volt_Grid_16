#ifndef STATE_H
#define STATE_H

#include <Arduino.h>
// ---------------------------------------------------------------------
// Live bay state
// ---------------------------------------------------------------------
extern String bayStatus;
extern float voltage, current, power, energyWh, temperature;
extern float sessionCostINR, currentTariffINR;
extern float bay2PowerW, stationPowerW;
extern int bay2DurationMin;
extern int bay1SocPct, bay2SocPct;
extern bool bay2Active;
extern int bay2ThrottleLevel;
extern String bay2Decision, stationPriorityReason;

extern unsigned long sessionStartMs;
extern float predictedArrivalProb;
extern int predictedDurationMin;
extern int lastHourOfDay;

// ---------------------------------------------------------------------
// Timing / debounce bookkeeping
// ---------------------------------------------------------------------

extern String loadDecision;
extern int throttleLevel;
extern float predictionThreshold;
extern int peakTariffStartHr;

extern int peakTariffEndHr;
extern bool overloadActive;

extern int overloadCurrentA ;
extern int maxStationLoadW ;

extern bool manualOverrideActive;
extern bool forceTelemetrySync;
#endif