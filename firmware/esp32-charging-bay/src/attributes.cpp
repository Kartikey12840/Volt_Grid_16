#include "attributes.h"
#include "network.h"
#include "state.h"

// SRS 8.4: ask ThingsBoard for the current value of each shared attribute
// on connect, instead of waiting for them to change first.
void requestSharedAttributes() {
  StaticJsonDocument<256> doc;
  doc["sharedKeys"] = "maxStationLoadW,overloadCurrentA,peakTariffStartHr,peakTariffEndHr,predictionThreshold,bay2PowerW,bay2DurationMin,bay1SocPct,bay2SocPct,bay2Active";
  doc["clientKeys"] = "reqBay1Soc,reqBay2Soc,reqBay2PowerW,reqBay2Active,reqBay2DurationMin";
  char buffer[320];
  serializeJson(doc, buffer);
  mqtt.publish("v1/devices/me/attributes/request/1", buffer);
}

void requestClientSyncAttributes() {
  StaticJsonDocument<160> doc;
  doc["clientKeys"] = "reqBay1Soc,reqBay2Soc,reqBay2PowerW,reqBay2Active,reqBay2DurationMin";
  char buffer[160];
  serializeJson(doc, buffer);
  mqtt.publish("v1/devices/me/attributes/request/2", buffer);
}

void applySharedAttributes(JsonObject attrs) {
  bool updated = false;
  if (attrs.containsKey("maxStationLoadW"))     { maxStationLoadW     = attrs["maxStationLoadW"];     updated = true; }
  if (attrs.containsKey("overloadCurrentA"))    { overloadCurrentA    = attrs["overloadCurrentA"];    updated = true; }
  if (attrs.containsKey("peakTariffStartHr"))   { peakTariffStartHr   = attrs["peakTariffStartHr"];   updated = true; }
  if (attrs.containsKey("peakTariffEndHr"))     { peakTariffEndHr     = attrs["peakTariffEndHr"];     updated = true; }
  if (attrs.containsKey("predictionThreshold")) { predictionThreshold = attrs["predictionThreshold"]; updated = true; }
  if (attrs.containsKey("bay2PowerW"))          { bay2PowerW          = attrs["bay2PowerW"];          updated = true; }
  if (attrs.containsKey("bay2DurationMin"))     { bay2DurationMin     = attrs["bay2DurationMin"];     updated = true; }
  if (attrs.containsKey("bay1SocPct"))          { bay1SocPct          = constrain((int)attrs["bay1SocPct"], 5, 100); updated = true; }
  if (attrs.containsKey("bay2SocPct"))          { bay2SocPct          = constrain((int)attrs["bay2SocPct"], 5, 100); updated = true; }
  if (attrs.containsKey("bay2Active"))          { bay2Active          = attrs["bay2Active"];          updated = true; }

  // Live control overrides pushed from Web Digital Twin (Client Scope)
  if (attrs.containsKey("reqBay1Soc"))          { bay1SocPct          = constrain((int)attrs["reqBay1Soc"], 5, 100); updated = true; }
  if (attrs.containsKey("reqBay2Soc"))          { bay2SocPct          = constrain((int)attrs["reqBay2Soc"], 5, 100); updated = true; }
  if (attrs.containsKey("reqBay2PowerW"))       { bay2PowerW          = attrs["reqBay2PowerW"];       updated = true; }
  if (attrs.containsKey("reqBay2Active"))       { bay2Active          = attrs["reqBay2Active"];       updated = true; }
  if (attrs.containsKey("reqBay2DurationMin"))  { bay2DurationMin     = attrs["reqBay2DurationMin"];  updated = true; }

  if (!updated) return;

  Serial.print("[Attributes Sync] maxLoad="); Serial.print(maxStationLoadW);
  Serial.print(" Bay1SoC="); Serial.print(bay1SocPct);
  Serial.print("% Bay2Active="); Serial.print(bay2Active ? "ON" : "OFF");
  Serial.print(" Bay2SoC="); Serial.print(bay2SocPct);
  Serial.print("% Bay2W="); Serial.println(bay2PowerW);
}
