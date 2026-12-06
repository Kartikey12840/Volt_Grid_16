#include <ArduinoJson.h>
#include "telemetry.h"
#include "network.h"
#include "state.h"
#include "config.h"

void publishTelemetry()
{
    // check the device is connected with cloud or not
    if (!mqtt.connected())
        return;

    // store the values as key value pair format
    JsonDocument doc;
    doc["bayId"] = BAY_ID;
    doc["voltage"] = round(voltage * 10) / 10.0;
    doc["current"] = round(current * 10) / 10.0;
    doc["power"] = round(power * 10) / 10.0;
    doc["temperature"] = round(temperature * 10) / 10.0;
    doc["bayStatus"] = bayStatus;
    doc["status"] = (bayStatus == "CHARGING" && (temperature > 45.0 || loadDecision == "DEFER")) ? "TRIPPED" : bayStatus;

    // Energy metering, peak-tariff billing, and multi-bay load sharing
    doc["energyWh"] = round(energyWh * 100) / 100.0;
    doc["sessionCostINR"] = round(sessionCostINR * 100) / 100.0;
    doc["tariffRateINR"] = currentTariffINR;
    doc["bay1SocPct"] = bay1SocPct;
    doc["bay2Active"] = bay2Active;
    doc["bay2SocPct"] = bay2SocPct;
    doc["bay2PowerW"] = round((bay2Active ? bay2PowerW : 0.0f) * 10) / 10.0;
    doc["bay2ThrottleLevel"] = bay2ThrottleLevel;
    doc["bay2Decision"] = bay2Decision;
    doc["stationPowerW"] = round(stationPowerW * 10) / 10.0;
    doc["stationPriorityReason"] = stationPriorityReason;

    // adding 2 more values to the buffer .
    // adding arrival probability
    doc["predictedArrivalProb"] = round(predictedArrivalProb * 100) / 100.0;
    // adding Duration
    doc["predictedDurationMin"] = predictedDurationMin;

    // add throttle level , load decision , overload
    doc["throttleLevel"] = throttleLevel;
    doc["loadDecision"] = loadDecision;
    doc["overloadActive"] = overloadActive;

    char buffer[768];
    serializeJson(doc, buffer);

    // Push live time-series telemetry AND client attributes (for Web Digital Twin sync)
    mqtt.publish("v1/devices/me/telemetry", buffer);
    mqtt.publish("v1/devices/me/attributes", buffer);
    Serial.print("[MQTT >>] ");
    Serial.println(buffer);
}
