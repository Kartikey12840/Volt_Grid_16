#include <time.h>
#include "edge_ai.h"
#include "state.h"
#include "Peripherals.h"
#include "model.h" // predictArrival(), predictDuration() — see ai_training/

// Smart Commute-Hour & Day-of-Week Pattern
// Accounts for Weekday office commutes vs Weekend leisure patterns
float historicalArrivalRate(int hour, int dayOfWeek)
{
  bool isWeekend = (dayOfWeek == 0 || dayOfWeek == 6); // 0 = Sunday, 6 = Saturday

  if (isWeekend)
  {
    // Weekend profile: Midday leisure and shopping peak
    if (hour >= 11 && hour <= 16)
      return 0.55;
    if (hour >= 17 && hour <= 20)
      return 0.45;
    if (hour >= 0 && hour <= 6)
      return 0.05;
    return 0.20;
  }
  else
  {
    // Weekday profile: Morning and evening office rush hours
    if (hour >= 8 && hour <= 10)
      return 0.65;
    if (hour >= 18 && hour <= 21)
      return 0.60;
    if (hour >= 0 && hour <= 5)
      return 0.05;
    if (hour >= 11 && hour <= 17)
      return 0.30;
    return 0.18;
  }
}

void runEdgeAIInference()
{
  struct tm timeinfo;
  int hourOfDay = 12, dayOfWeek = 1;
  if (getLocalTime(&timeinfo, 10))
  {
    hourOfDay = timeinfo.tm_hour;
    dayOfWeek = timeinfo.tm_wday;
  }
  lastHourOfDay = hourOfDay;

  float bayOccupiedF = (bayStatus == "CHARGING") ? 1.0f : 0.0f;
  float sessionElapsedMin = (bayStatus == "CHARGING") ? (millis() - sessionStartMs) / 60000.0f : 0.0f;
  
  // Base arrival rate based on hour and day-of-week
  float histRate = historicalArrivalRate(hourOfDay, dayOfWeek);

  // Weather & Temperature Impact Factor (using onboard DHT11):
  // Extreme heat (>30C) or cold (<18C) increases vehicle HVAC consumption,
  // leading to higher EV charging arrival urgency.
  float tempFactor = 1.0f;
  if (temperature > 30.0f)
  {
    tempFactor += (temperature - 30.0f) * 0.02f; // +2% per degree above 30C
  }
  else if (temperature < 18.0f && temperature > 0.0f)
  {
    tempFactor += (18.0f - temperature) * 0.02f; // +2% per degree below 18C
  }
  tempFactor = constrain(tempFactor, 0.85f, 1.25f);
  histRate = constrain(histRate * tempFactor, 0.05f, 0.95f);

  predictedArrivalProb = predictArrival(hourOfDay, dayOfWeek, bayOccupiedF,
                                        recentAvgCurrent(), sessionElapsedMin, histRate);
  predictedDurationMin = (bayStatus == "CHARGING")
                             ? (int)predictDuration(hourOfDay, dayOfWeek, bayOccupiedF,
                                                    recentAvgCurrent(), sessionElapsedMin, histRate)
                             : 0;
}
