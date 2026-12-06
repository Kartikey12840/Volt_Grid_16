# ESP32 Charging Bay Firmware (PlatformIO)

Arduino / PlatformIO firmware for the ESP32 DevKit V1 charging bay prototype (`BAY 1`).

## Features
- Local inference (`src/edge_ai.cpp`, `src/model.h`) estimating arrival probability and session duration from NTP time and sensor inputs.
- Multi-tier load control (`src/optimization.cpp`) supporting `100%` normal charging, `70%` station cap throttling, `50%` overcurrent protection (`> 16 A`), and `0%` thermal cutoff (`> 45 °C`).
- ThingsBoard Cloud MQTT sync (`src/Network.cpp`, `src/Telemetry.cpp`, `src/attributes.cpp`, `src/rpc.cpp`) publishing telemetry every 5 seconds with remote RPC and shared-attribute support.

## Pinout (`include/config.h`)
| Component | GPIO Pin | Notes |
| :--- | :--- | :--- |
| Voltage potentiometer | `GPIO 34` | Analog input (`0–250 V` scaled) |
| Current potentiometer | `GPIO 35` | Analog input (`0–32 A` scaled) |
| Temperature sensor (`DHT11`) | `GPIO 15` | Digital temperature sensing |
| 5V relay module | `GPIO 26` | Active-LOW charging contactor |
| Plug-in / Plug-out buttons | `GPIO 32`, `GPIO 33` | Active-LOW session controls |
| Status LEDs (Green / Yellow / Red) | `GPIO 18`, `19`, `21` | Charge, idle, and throttle indicators |

## Setup
1. Open `firmware/esp32-charging-bay` in VS Code with PlatformIO.
2. Edit `src/config.cpp` and replace `YOUR_WIFI_SSID`, `YOUR_WIFI_PASSWORD`, and `YOUR_THINGSBOARD_DEVICE_TOKEN` with your own values.
3. Build and upload to your ESP32 board (`pio run --target upload`).
