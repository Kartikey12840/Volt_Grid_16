#include <Arduino.h>
#include "optimization.h"
#include "config.h"
#include "state.h"

// ---------------------------------------------------------------------
// SRS 8.7 optimization - skipped entirely while manualOverrideActive
// (an RPC call is in effect).
// ---------------------------------------------------------------------
void runOptimization()
{
  bool isBay2Charging = bay2Active && (bay2PowerW > 0.0f);
  float activeBay2W = isBay2Charging ? bay2PowerW : 0.0f;
  float totalStationPower = power + activeBay2W;
  stationPowerW = totalStationPower;

  // ---------------------------------------------------------------
  // Non-charging bay logic
  // ---------------------------------------------------------------
  if (bayStatus != "CHARGING")
  {
    overloadActive = false;

    bool peakHour =
        (lastHourOfDay >= peakTariffStartHr &&
         lastHourOfDay <= peakTariffEndHr);

    if (peakHour && predictedArrivalProb >= predictionThreshold)
    {
      loadDecision = "STANDBY_EXPECTING";
    }
    else if (peakHour)
    {
      loadDecision = "LOW_DEMAND";
    }
    else
    {
      loadDecision = "IDLE";
    }

    if (isBay2Charging)
    {
      bay2ThrottleLevel = (activeBay2W > maxStationLoadW) ? 70 : 100;
      bay2Decision = (bay2ThrottleLevel < 100) ? "THROTTLE" : "ALLOW";
      stationPriorityReason = "Bay 1 FREE -> Bay 2 holds station feeder";
    }
    else
    {
      bay2ThrottleLevel = 0;
      bay2Decision = "FREE";
      stationPriorityReason = "All bays idle";
    }

    return;
  }

  // ---------------------------------------------------------------
  // Charging bay logic
  // ---------------------------------------------------------------
  if (bayStatus == "CHARGING")
  {
    // -------------------------------------------------------------
    // Thermal protection (Critical safety cutoff: Connector/Bay overheat)
    // -------------------------------------------------------------
    if (temperature > 45.0)
    {
      loadDecision = "DEFER";
      throttleLevel = 0;
      overloadActive = true;
      digitalWrite(RELAY_PIN, RELAY_OFF);
      bay2ThrottleLevel = isBay2Charging ? 100 : 0;
      bay2Decision = isBay2Charging ? "ALLOW" : "FREE";
      stationPriorityReason = "Bay 1 thermal trip (>45C) -> power deferred";
      Serial.println("!! CRITICAL: Thermal fault (>45C) -> DEFER & Power Cut.");
    }

    // -------------------------------------------------------------
    // Overcurrent protection
    // -------------------------------------------------------------
    else if (current > overloadCurrentA)
    {
      loadDecision = "THROTTLE";
      throttleLevel = 50;
      bay2ThrottleLevel = isBay2Charging ? ((activeBay2W > maxStationLoadW) ? 70 : 100) : 0;
      bay2Decision = isBay2Charging ? (bay2ThrottleLevel < 100 ? "THROTTLE" : "ALLOW") : "FREE";
      stationPriorityReason = "Bay 1 overcurrent (>16A) -> forced 50% safety throttle";

      // Print only when overload starts
      if (!overloadActive)
      {
        Serial.println("!! Overcurrent -> THROTTLE @ 50%.");
      }

      overloadActive = true;
    }

    // -------------------------------------------------------------
    // Station power limit & Multi-Bay Edge AI + SoC Arbitration
    // -------------------------------------------------------------
    else if (totalStationPower > maxStationLoadW)
    {
      overloadActive = false;

      if (isBay2Charging)
      {
        // Battery CC-CV Physics: <80% SoC gets high CC fast-charge weight;
        // >=80% SoC tapers down (CV mode) so high-SoC EV yields cleanly.
        float socScore1 = (bay1SocPct < 80) ? ((100.0f - bay1SocPct) + 30.0f) : ((100.0f - bay1SocPct) * 0.6f);
        float socScore2 = (bay2SocPct < 80) ? ((100.0f - bay2SocPct) + 30.0f) : ((100.0f - bay2SocPct) * 0.6f);

        // Edge AI arrival urgency boost: if new EVs are likely arriving soon,
        // accelerate near-ready (<20m) fast-charge bays to free slots sooner.
        if (predictedArrivalProb >= predictionThreshold)
        {
          if (bay1SocPct < 85 && predictedDurationMin > 0 && predictedDurationMin <= 20) socScore1 += 10.0f;
          if (bay2SocPct < 85 && bay2DurationMin > 0 && bay2DurationMin <= 20) socScore2 += 10.0f;
        }

        bool severeOverload = (totalStationPower > maxStationLoadW * 1.35f);

        if (socScore1 >= socScore2)
        {
          // Bay 1 wins priority (e.g., 50% SoC vs 90% SoC) -> Bay 1 keeps 100% Green!
          loadDecision = "ALLOW";
          throttleLevel = 100;
          bay2ThrottleLevel = (severeOverload && bay2SocPct >= 85) ? 50 : 70;
          bay2Decision = "THROTTLE";
          stationPriorityReason = "Bay 1 (" + String(bay1SocPct) + "% SoC) prioritized 100%; Bay 2 (" + String(bay2SocPct) + "% SoC) throttled " + String(bay2ThrottleLevel) + "%";
          Serial.println(">> Multi-Bay Edge AI: " + stationPriorityReason);
        }
        else
        {
          // Bay 2 wins priority (e.g., Bay 1 is 90% SoC vs Bay 2 is 50% SoC) -> Bay 1 throttles!
          throttleLevel = (severeOverload && bay1SocPct >= 85) ? 50 : 70;
          loadDecision = "THROTTLE";
          bay2ThrottleLevel = 100;
          bay2Decision = "ALLOW";
          stationPriorityReason = "Bay 2 (" + String(bay2SocPct) + "% SoC) prioritized 100%; Bay 1 (" + String(bay1SocPct) + "% SoC) throttled " + String(throttleLevel) + "%";
          Serial.println(">> Multi-Bay Edge AI: " + stationPriorityReason);
        }
      }
      else
      {
        // Single-Bay station power cap
        bay2ThrottleLevel = 0;
        bay2Decision = "FREE";
        if (predictedDurationMin > 10)
        {
          bool printMessage = (throttleLevel != 70);
          loadDecision = "THROTTLE";
          throttleLevel = 70;
          stationPriorityReason = "Single-bay station cap exceeded -> THROTTLE 70%";
          if (printMessage)
          {
            Serial.println("!! Station power cap exceeded -> THROTTLE @ 70%.");
          }
        }
        else
        {
          loadDecision = "ALLOW";
          throttleLevel = 100;
          stationPriorityReason = "Near-completion bay (<10m) holds 100%";
        }
      }
    }

    // -------------------------------------------------------------
    // Normal charging (Within 3000 W station cap)
    // -------------------------------------------------------------
    else
    {
      overloadActive = false;
      loadDecision = "ALLOW";
      throttleLevel = 100;
      bay2ThrottleLevel = isBay2Charging ? 100 : 0;
      bay2Decision = isBay2Charging ? "ALLOW" : "FREE";
      stationPriorityReason = isBay2Charging
                                  ? "Total load <= 3000W -> Both bays charging at 100%"
                                  : "Single-bay normal charging at 100%";
    }
  }
}
// ---------------------------------------------------------------------
// FR-6: apply throttleLevel to the relay via duty-cycling.
// ---------------------------------------------------------------------
void applyRelayDutyCycle()
{
  if (bayStatus != "CHARGING")
  {
    digitalWrite(RELAY_PIN, RELAY_OFF);
    return;
  }
  if (throttleLevel >= 100)
  {
    digitalWrite(RELAY_PIN, RELAY_ON);
    return;
  }
  if (throttleLevel <= 0)
  {
    digitalWrite(RELAY_PIN, RELAY_OFF);
    return;
  }
  unsigned long phase = millis() % 2000;
  unsigned long onTime = (2000 * throttleLevel) / 100;
  digitalWrite(RELAY_PIN, phase < onTime ? RELAY_ON : RELAY_OFF);
}

void updateLeds()
{
  if (bayStatus != "CHARGING")
  {
    // Bay FREE: Green LED OFF, Red LED OFF
    digitalWrite(LED_RED, LOW);
    digitalWrite(LED_YELLOW, LOW);
    digitalWrite(LED_GREEN, LOW);
    return;
  }

  if (overloadActive || loadDecision == "DEFER" || throttleLevel <= 50)
  {
    // 50% Throttle / Overcurrent / Thermal Cutoff (<= 50%): Strong Solid RED
    digitalWrite(LED_GREEN, LOW);
    digitalWrite(LED_YELLOW, LOW);
    digitalWrite(LED_RED, HIGH);
  }
  else if (throttleLevel < 100)
  {
    // 70% Throttle (51% - 99%): Blinking RED
    digitalWrite(LED_GREEN, LOW);
    digitalWrite(LED_YELLOW, LOW);
    digitalWrite(LED_RED, (millis() % 500 < 250) ? HIGH : LOW);
  }
  else
  {
    // Normal Charging (100% ALLOW): Solid GREEN
    digitalWrite(LED_RED, LOW);
    digitalWrite(LED_YELLOW, LOW);
    digitalWrite(LED_GREEN, HIGH);
  }
}