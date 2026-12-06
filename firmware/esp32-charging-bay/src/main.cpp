#include <Arduino.h>
#include <WiFi.h>
#include "State.h"
#include "config.h"
#include "Peripherals.h"
#include "Network.h"
#include "Telemetry.h"
#include "model.h"
#include "edge_ai.h"
#include "optimization.h"
#include "rpc.h"
#include "attributes.h"

unsigned long now;
unsigned long last_print = 0;
unsigned long last_mqtt_reconnect = 0;
unsigned long last_wifi_reconnect = 0;

void setup()
{
    // intialise serial monitor
    Serial.begin(115200);
    // initialise senor
    dht.begin();
    // config esp32 with real IST time (+05:30 = 19800s) for accurate Edge AI & peak tariff hours
    configTime(19800, 0, "pool.ntp.org", "time.nist.gov");

    // config peripheral pins
    pinMode(BTN_PLUGIN, INPUT_PULLUP);
    pinMode(BTN_PLUGOUT, INPUT_PULLUP);
    pinMode(RELAY_PIN, OUTPUT);
    digitalWrite(RELAY_PIN, RELAY_OFF);
    pinMode(LED_GREEN, OUTPUT);
    pinMode(LED_YELLOW, OUTPUT);
    pinMode(LED_RED, OUTPUT);

    // Test each LED on startup to visually verify hardware wiring
    Serial.println(">> Testing LEDs on startup...");
    digitalWrite(LED_GREEN, HIGH);
    delay(500);
    digitalWrite(LED_GREEN, LOW);
    digitalWrite(LED_YELLOW, HIGH);
    delay(500);
    digitalWrite(LED_YELLOW, LOW);
    digitalWrite(LED_RED, HIGH);
    delay(500);
    digitalWrite(LED_RED, LOW);

    // connect board to wifi

    connectWiFi();

    // Configure MQTT server

    mqtt.setServer(MQTT_SERVER, MQTT_PORT); // Mqtt server address of  things board and port number

    // set call back function  upon  reciving  data  from the cloud
    mqtt.setCallback(mqttCallback);
    mqtt.setBufferSize(1024);

    // connect board to the cloud

    connectMQTT(); // Token number , device id
    last_print = millis();
}

void loop()
{
    // Auto-reconnect WiFi if disconnected
    if (WiFi.status() != WL_CONNECTED)
    {
        if (millis() - last_wifi_reconnect > 10000)
        {
            last_wifi_reconnect = millis();
            connectWiFi();
        }
    }
    else
    {
        // Auto-reconnect MQTT if disconnected (non-blocking)
        if (!mqtt.connected())
        {
            if (millis() - last_mqtt_reconnect > 5000)
            {
                last_mqtt_reconnect = millis();
                connectMQTT();
            }
        }
        else
        {
            mqtt.loop();
        }
    }

    plug_status();

    // Fast 1.5s sync (or immediate push on button / attribute change)
    now = millis();
    if (forceTelemetrySync || (now - last_print) >= 1500)
    {
        bool wasForced = forceTelemetrySync;
        forceTelemetrySync = false;
        unsigned long elapsedMs = now - last_print;
        if (elapsedMs > 15000)
        {
            elapsedMs = 1500;
        }
        last_print = now;
        sample_sensor();
        runEdgeAIInference();

        if (manualOverrideActive == 0)
        {
            runOptimization();
        }

        // Peak tariff vs off-peak tariff (INR per kWh) & real Wh integration
        bool isPeakHour = (lastHourOfDay >= peakTariffStartHr && lastHourOfDay <= peakTariffEndHr);
        currentTariffINR = isPeakHour ? 12.0f : 8.0f;

        if (bayStatus == "CHARGING")
        {
            float effectivePowerW = power * (throttleLevel / 100.0f);
            float deltaWh = effectivePowerW * (elapsedMs / 3600000.0f);
            energyWh += deltaWh;
            sessionCostINR += (deltaWh / 1000.0f) * currentTariffINR;
        }

        publishTelemetry();
        if (!wasForced && mqtt.connected())
        {
            requestClientSyncAttributes();
        }
    }

    applyRelayDutyCycle();
    updateLeds();
}
