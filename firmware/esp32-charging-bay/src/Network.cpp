#include <WiFi.h>
#include <ArduinoJson.h>
#include "network.h"
#include "config.h"
#include "attributes.h"
#include "rpc.h"

WiFiClient espClient;
PubSubClient mqtt(espClient);

// ---------------------------------------------------------------------
void connectWiFi()
{
    Serial.print("Connecting to WiFi '");
    Serial.print(WIFI_SSID);
    Serial.println("'...");
    WiFi.mode(WIFI_STA);
    WiFi.disconnect();
    delay(200);
    WiFi.begin(WIFI_SSID, WIFI_PASSWORD);
    unsigned long start = millis();
    while (WiFi.status() != WL_CONNECTED && millis() - start < 15000)
    {
        delay(300);
        Serial.print(".");
    }
    if (WiFi.status() == WL_CONNECTED)
    {
        Serial.println("\nWiFi connected! IP: " + WiFi.localIP().toString());
    }
    else
    {
        Serial.print("\nWiFi FAILED with status code: ");
        Serial.println((int)WiFi.status());
    }
}

void connectMQTT()
{
    if (WiFi.status() != WL_CONNECTED)
        return;
    Serial.print("Connecting to ThingsBoard MQTT...");
    if (mqtt.connect(BAY_ID, TB_TOKEN, NULL))
    {
        Serial.println(" connected.");
        mqtt.subscribe("v1/devices/me/attributes");            // push updates
        mqtt.subscribe("v1/devices/me/attributes/response/+"); // reply to our request
        mqtt.subscribe("v1/devices/me/rpc/request/+");         // RPC commands
        requestSharedAttributes();
    }
    else
    {
        Serial.print(" failed, rc=");
        Serial.println(mqtt.state());
        delay(1000);
    }
}

// ---------------------------------------------------------------------
// Single MQTT callback, dispatched by topic: attribute push/response vs.
// RPC request. This is where Phase 6's two device-side features live.
// ---------------------------------------------------------------------
void mqttCallback(char *topic, byte *payload, unsigned int length)
{
    String topicStr = String(topic);
    char buf[400];
    unsigned int n = length < sizeof(buf) - 1 ? length : sizeof(buf) - 1;
    memcpy(buf, payload, n);
    buf[n] = '\0';

    Serial.print("[MQTT <<] ");
    Serial.print(topicStr);
    Serial.print(" ");
    Serial.println(buf);

    if (topicStr.startsWith("v1/devices/me/rpc/request/"))
    {
        String requestId = topicStr.substring(topicStr.lastIndexOf('/') + 1);
        handleRpc(requestId, buf);
        return;
    }

    // Both attribute topics carry attribute key/value pairs; the /response/
    // topic nests them under "shared" and/or "client", the push topic does not.
    StaticJsonDocument<512> doc;
    DeserializationError err = deserializeJson(doc, buf);
    if (err)
        return;

    if (doc.containsKey("shared"))
        applySharedAttributes(doc["shared"].as<JsonObject>());
    if (doc.containsKey("client"))
        applySharedAttributes(doc["client"].as<JsonObject>());
    if (!doc.containsKey("shared") && !doc.containsKey("client"))
        applySharedAttributes(doc.as<JsonObject>());
}
