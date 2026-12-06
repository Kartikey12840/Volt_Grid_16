#include "State.h"

String bayStatus = "FREE";
float voltage = 0.0, current = 0.0, power = 0.0, energyWh = 0.0, temperature = 25.0;
float sessionCostINR = 0.0, currentTariffINR = 8.0;
float bay2PowerW = 0.0, stationPowerW = 0.0;
int bay2DurationMin = 45;
int bay1SocPct = 50, bay2SocPct = 90;
bool bay2Active = false;
int bay2ThrottleLevel = 100;
String bay2Decision = "FREE";
String stationPriorityReason = "Single-bay standalone mode";

unsigned long sessionStartMs = 0;

// EDGE AI variables

float predictedArrivalProb = 0.0;
int predictedDurationMin = 0;

int lastHourOfDay = 12;

String loadDecision = "ALLOW";
int throttleLevel = 100;

float predictionThreshold = 0.5; // 0 to 1
int peakTariffStartHr = 05;
int peakTariffEndHr = 20;
bool overloadActive = false;
int overloadCurrentA = 16;
int maxStationLoadW = 3000;
bool manualOverrideActive = 0;
bool forceTelemetrySync = false;
