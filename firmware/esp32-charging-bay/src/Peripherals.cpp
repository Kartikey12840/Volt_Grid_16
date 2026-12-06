#include <Arduino.h>
#include <DHT.h>
#include "State.h"
#include "Peripherals.h"
#include "config.h"

DHT dht(DHT_PIN, DHT_TYPE);

float mapFloat(long x, long inMin, long inMax, float outMin, float outMax)
{
   return (x - inMin) * (outMax - outMin) / float(inMax - inMin) + outMin;
}

void sample_sensor(void)
{
   int raw_current = analogRead(CURRENT_PIN); // 0 to 4095   // 0 to 32A
   int raw_voltage = analogRead(VOLTAGE_PIN); // 0 to 4095   //  0 to 250V

   // map voltage 0 to 250V
   voltage = mapFloat(raw_voltage, 0, 4095, 0, 250);

   if (bayStatus == "CHARGING")
   { // map current 0 to 32A
      current = mapFloat(raw_current, 0, 4095, 0, 32);
   }
   else
   {
      current = 0;
   }

   // read current and 5 values array

   // Calculate Power
   power = voltage * current;

   // to read temperature (Celsius)
   float t = dht.readTemperature();
   if (!(isnan(t)))
      temperature = t;
}

float recentAvgCurrent(void)
{
   float sum = 0;
   // read recent 5 current values
   for (int i = 0; i < 5; i++)
   {
      sum = sum + current;
   }
   return sum / 5;
}

bool plugin_flag_once = 1;
bool plugout_flag_once = 1;

void plug_status(void)
{
   bool pluginReading = digitalRead(BTN_PLUGIN);
   // detect the sw is pressed
   if (pluginReading == LOW && plugin_flag_once)
   {
      delay(50); // debounce
      sessionStartMs = millis();
      plugin_flag_once = 0;

      // change bay_status FREE to charging
      if (bayStatus == "FREE")
      {
         bayStatus = "CHARGING";
         energyWh = 0.0f;
         sessionCostINR = 0.0f;
         throttleLevel = 100;
         loadDecision = "ALLOW";
         overloadActive = false;
         forceTelemetrySync = true;
         Serial.println("BAY 1 Plugin detected , Bay is Charging ");
         // turn on the relay (Active-LOW)
         digitalWrite(RELAY_PIN, RELAY_ON);
      }
      // update leds
   }

   if (pluginReading == HIGH)
   {

      plugin_flag_once = 1;
   }
   // plug out switch is pressed
   bool plugoutReading = digitalRead(BTN_PLUGOUT);
   // detect the sw is pressed
   if (plugoutReading == LOW && plugout_flag_once)
   {
      delay(50); // debounce
      plugout_flag_once = 0;

      // change bay_status  charging to free
      if (bayStatus == "CHARGING")
      {
         bayStatus = "FREE";
         throttleLevel = 100;
         overloadActive = false;
         forceTelemetrySync = true;
         digitalWrite(RELAY_PIN, RELAY_OFF);
         manualOverrideActive = false;
         Serial.println("BAY 1 Plugout detected , Bay is FREE ");
      }
      // update leds
   }

   if (plugoutReading == HIGH)
   {

      plugout_flag_once = 1;
   }
}

/*
void update_led_status(void)
{
   // if bay_status FREE  turn on green LED
   if (bayStatus == "FREE")
   {
      digitalWrite(LED_GREEN, LOW);
      digitalWrite(LED_YELLOW, HIGH);
   }
   else
   {
      // if bay_status charging turn on yellow LED
      digitalWrite(LED_GREEN, HIGH);
      digitalWrite(LED_YELLOW, LOW);
   }

}

*/
