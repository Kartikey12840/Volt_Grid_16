# ⚡ EV Charging Infrastructure & Smart Grid Management System
### AI-Driven Geospatial Site Optimization, Real-Time IoT Telemetry & Dynamic Load Balancing

[![Live Web Application](https://img.shields.io/badge/Live%20Web%20App-voltgrid--smartgrid.vercel.app-059669?style=for-the-badge&logo=vercel)](https://voltgrid-smartgrid.vercel.app/)
[![GitHub Repository](https://img.shields.io/badge/GitHub-Omni__Transport__14-181717?style=for-the-badge&logo=github)](https://github.com/Kartikey12840/Omni_Transport_14)
[![IoT Platform](https://img.shields.io/badge/IoT%20Cloud-ThingsBoard-7c3aed?style=for-the-badge&logo=internetofthings)](https://thingsboard.cloud/)
[![React 18](https://img.shields.io/badge/React-18.3-2563eb?style=for-the-badge&logo=react)](https://react.dev/)
[![Vite](https://img.shields.io/badge/Vite-5.4-646CFF?style=for-the-badge&logo=vite)](https://vitejs.dev/)
[![License: MIT](https://img.shields.io/badge/License-MIT-f59e0b?style=for-the-badge)](https://opensource.org/licenses/MIT)

---

## 🌐 Live Production Deployment

| Resource | Live Link / URL | Purpose |
| :--- | :--- | :--- |
| 🔗 **Primary Live Website (VoltGrid AI)** | **[https://voltgrid-smartgrid.vercel.app/](https://voltgrid-smartgrid.vercel.app/)** | Main custom production URL |
| ⚡ **Vercel Project Alias** | **[https://omni-transport-14.vercel.app/](https://omni-transport-14.vercel.app/)** | Default Vercel production alias |
| 📦 **GitHub Source Repository** | **[https://github.com/Kartikey12840/Omni_Transport_14](https://github.com/Kartikey12840/Omni_Transport_14)** | Source code & documentation |
| 📑 **College Presentation Pitch Deck (.pptx)** | [Download PPTX](https://github.com/Kartikey12840/Omni_Transport_14/blob/main/EV_Charging_Smart_Grid_Pitch_Deck.pptx) | 16:9 presentation slides |
| 📘 **Presentation Guide & Defense Manual (.pdf)** | [Download PDF](https://github.com/Kartikey12840/Omni_Transport_14/blob/main/EV_Charging_Smart_Grid_Presentation_Guide.pdf) | Viva defense & guide |

---

## 📌 Executive Summary

With the exponential adoption of Electric Vehicles (EVs) in India, urban transportation systems face two critical bottlenecks:
1. **Uncoordinated / Blind Station Placement:** Charging stations are often deployed in arbitrary commercial clusters without geospatial modeling of actual traffic flow, population density, or electrical substation headroom.
2. **Local Grid Overload & Transformer Spikes:** Simultaneous unmanaged fast charging of multiple high-capacity EVs leads to severe voltage fluctuations, feeder overloads, and equipment tripping.

This project delivers a complete, end-to-end software and hardware decision-support system:
* An **AI-driven Greedy Maximum Coverage Algorithm** that optimizes fast-charger locations across major urban corridors (Bengaluru, Mumbai, Delhi NCR).
* **Live IoT Telemetry via ThingsBoard Cloud** streaming real-time hardware measurements (Potentiometer Voltage, Current Sensor, Temperature) with automated **60°C emergency cutoff protection**.
* A **Modular Battery Swapping Station (BSS)** inventory engine supporting rapid 2-minute turnaround for commercial 2W/3W delivery fleets.
* A **Dynamic Multi-Vehicle Power Balancing Engine** that algorithmically throttles and prioritizes power to multiple plugged-in cars based on their Battery Management System (BMS) State of Charge (SoC%).

---

## 🌟 Core System Modules (6 Dashboard Tabs)

### 1. 📍 Interactive Map & Geospatial Placement
* **Switchable High-Definition Map Providers:** Toggle seamlessly between **Google Roadmap**, **Google Satellite (Hybrid)**, **Google Live Traffic**, and **Dark Canvas**.
* **Greedy Coverage Optimizer:** Dynamically scales from **1 to 8 stations** based on investor/government capital budget (`[ 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 ]`).
* **Visual Layer Control:** Displays all 12 operational existing stations (Green `⚡` pins), candidate expansion locations (Ranked `#1`, `#2`, `#3` with 2.5 km service radii), and remaining candidate sites (`•`).

### 2. 📋 All Locations Directory
* Complete engineering audit table cataloging all 8 candidate expansion sites and 12 existing operational stations.
* Tracks composite suitability score (/100), electrical grid headroom, traffic demand index, and recommended hardware (e.g., 4x 120kW Dual-Gun DC fast plugs).

### 3. ⚙️ IoT Hardware Telemetry & Remote Breaker
* **Cloud Integration:** Connected server-side to **ThingsBoard IoT Cloud** (`https://thingsboard.cloud`) via Vercel Serverless APIs (`/api/telemetry`) using protected environment tokens (`TB_BAY1_TOKEN`, `TB_BAY2_TOKEN`).
* **Live Hardware Meters:**
  * **Potentiometer Voltage (200V–480V DC)**: Live bus voltage tracking with nominal 415V target.
  * **Current Meter (Amperes)**: Real-time DC current draw measurement across all active charger guns.
  * **Temperature Sensor (°C)**: Thermal monitoring with a **48°C Warning threshold** and a **60°C Emergency Cutoff trip**.
  * **Main Grid Supply (kW)**: Feeder transformer capacity selector (120k / 180k / 240k / 300k).
  * **Physical Circuit Breaker**: Remote controls for `▶ START`, `⏹ STOP`, and `🛑 EMERGENCY CUTOFF`.
  * **Interactive Demo Stream**: One-click simulated hardware fluctuations (every 2.5s) for offline presentations.

### 4. 🔄 Battery Swapping Station (BSS) Inventory
* **20-Slot Modular Battery Rack:** Tracks 14 Fully Charged, 4 Recharging (at standard 4.5kW rate), and 2 Discharged packs.
* **Live Swap Availability Probability (92%):** Models driver queue times (< 3 minutes) vs. traditional 45-minute plug-in charging.
* **24-Hour Peak Rush Curve:** Visualizes hourly battery turnover and arrival surges to schedule off-peak night recharging.

### 5. 🚗 Dynamic Multi-Car Power Balancer
* **Smart Transformer Protection:** Allocates a fixed 180 kW transformer supply across 3 concurrently plugged-in vehicles (e.g., Nexon EV, MG ZS EV, Ioniq 5).
* **BMS Stage Awareness:**
  * Cars below 80% battery are in the **Constant Current (CC)** stage and receive maximum fast-charge power (up to 60 kW).
  * Cars above 80% battery transition to **Constant Voltage (CV)** trickle charge and are throttled down to 33 kW, freeing grid capacity for other cars while keeping total draw strictly $\le 180\text{ kW}$.

### 6. 📊 Infrastructure Impact & Reporting
* **Quantitative Network Metrics:** Demonstrates **+13.4% coverage lift** (reaching 96.5% total city reach) and **88.5% total urban EV demand served**.
* **Audit & Export Tools:** One-click **Download Scenario CSV** and **Print Summary Report** for municipal planners and institutional reviewers.

---

## 🛠️ Hardware Architecture & Sensor Pinout

The physical hardware prototype interfaces with microcontrollers (ESP32 / NodeMCU / Arduino) transmitting telemetry over Wi-Fi to ThingsBoard Cloud:

| Component | Function & Role | Pin / Interface | Telemetry Key |
| :--- | :--- | :--- | :--- |
| **Potentiometer** | Regulates / simulates DC bus voltage (200V–480V) | Analog Pin `A0` (GPIO 34) | `voltage` |
| **Current Sensor (ACS712)** | Measures active charging current load (0–400A) | Analog Pin `A1` (GPIO 35) | `current` |
| **Temperature Sensor (LM35 / DHT)** | Monitors charger cabinet heat (Trips at 60°C) | Digital Pin `GPIO 4` | `temperature` |
| **5V Relay Module** | Physical power distribution & emergency cutoff switch | Digital Pin `GPIO 2` | `status` |
| **Microcontroller (ESP32)** | Wi-Fi telemetry client transmitting JSON payloads | 802.11 b/g/n Wi-Fi | HTTP POST / MQTT |

### Microcontroller Firmware Telemetry Code (C++ / Arduino IDE)
```cpp
#include <WiFi.h>
#include <HTTPClient.h>

const char* ssid = "YOUR_WIFI_SSID";
const char* password = "YOUR_WIFI_PASSWORD";
const char* serverUrl = "https://thingsboard.cloud/api/v1/<YOUR_THINGSBOARD_ACCESS_TOKEN>/attributes";

void sendTelemetry(float voltage, float current, float temperature) {
  if (WiFi.status() == WL_CONNECTED) {
    HTTPClient http;
    http.begin(serverUrl);
    http.addHeader("Content-Type", "application/json");

    String jsonPayload = "{\"voltage\":" + String(voltage) +
                         ",\"current\":" + String(current) +
                         ",\"temperature\":" + String(temperature) +
                         ",\"status\":\"ONLINE\"}";

    int httpCode = http.POST(jsonPayload);
    http.end();
  }
}
```

---

## 💻 Tech Stack

* **Frontend:** React 18, Vite 5, Tailwind CSS, Lucide React Icons
* **Geospatial & Mapping:** Leaflet.js, Google Maps Tile Servers (Roadmap, Satellite, Traffic), ESRI Dark Canvas
* **Optimization Mathematics:** Greedy Maximum Coverage Location Problem (MCLP) with spatial decay
* **Cloud & IoT:** ThingsBoard Cloud REST/MQTT API, Local Vite Reverse Proxy (`/tb-proxy`)
* **Presentation & Documentation:** ReportLab Python (PDF Generator), python-pptx (16:9 Slide Deck Generator)
* **Production Deployment:** Vercel Global Edge Network with SPA URL rewrites

---

## 🚀 Local Development Setup

### 1. Clone the repository
```bash
git clone https://github.com/Kartikey12840/Omni_Transport_14.git
cd Omni_Transport_14
```

### 2. Install dependencies
```bash
npm install
```

### 3. Run development server
```bash
npm run dev
```
Open **`http://localhost:3000`** in your browser.

### 4. Build for production
```bash
npm run build
npm run preview
```

---

## 📂 Project Structure

```text
Omni_Transport_14/
├── EV_Charging_Smart_Grid_Pitch_Deck.pptx          # 11-Slide widescreen college presentation deck
├── EV_Charging_Smart_Grid_Presentation_Guide.pdf   # Complete student viva defense & speaking script
├── generate_pitch_deck.py                          # Python script generating .pptx slides
├── generate_presentation_guide_pdf.py              # Python script generating .pdf documentation
├── vercel.json                                     # Production build & SPA routing configuration
├── vite.config.js                                  # Vite build config with /tb-proxy reverse proxy
├── index.html                                      # Clean HTML5 entrypoint
├── src/
│   ├── App.jsx                                     # Root application router
│   ├── components/
│   │   └── Simple/
│   │       └── SimpleProjectDashboard.jsx          # Comprehensive 6-tab unified dashboard
│   ├── services/
│   │   └── thingsboard.js                          # ThingsBoard IoT polling & diagnostic service
│   ├── data/
│   │   ├── cities.js                               # City boundary, candidates & station datasets
│   │   ├── hardwareData.js                         # Dynamic power balancer & BSS inventory models
│   │   └── mapProviders.js                         # Google Maps & ESRI tile providers
│   └── utils/
│       ├── optimizer.js                            # Greedy Maximum Coverage optimization engine
│       └── export.js                               # CSV download & printable report utilities
```

---

## 🎓 Academic Credit & College Presentation

* **Project Title:** EV Charging Infrastructure & Smart Grid Management System
* **Domain:** Electric Vehicles, Smart Energy Grids, IoT Telemetry & Geospatial Optimization
* **Live URL:** [https://voltgrid-smartgrid.vercel.app/](https://voltgrid-smartgrid.vercel.app/) (Mirror: [https://omni-transport-14.vercel.app/](https://omni-transport-14.vercel.app/))
* **Repository:** [https://github.com/Kartikey12840/Omni_Transport_14](https://github.com/Kartikey12840/Omni_Transport_14)
