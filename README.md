# VoltGrid AI (EV Charging & Smart Grid Monitor)

Web dashboard and ESP32 hardware monitor for planning urban EV charging stations, checking live telemetry through ThingsBoard, and testing multi-bay load limits.

**Live site:** [voltgrid-smartgrid.vercel.app](https://voltgrid-smartgrid.vercel.app/)  
**Mirror URL:** [omni-transport-14.vercel.app](https://omni-transport-14.vercel.app/)

---

## Screenshots

### Interactive Map & Candidate Placement
![Interactive Map & Placement](docs/screenshots/screenshot_map.png)

### Live IoT Hardware Telemetry
![IoT Hardware Telemetry](docs/screenshots/screenshot_iot.png)

### Multi-Bay Power Balancer (`BAY 1` vs `BAY 2`)
![Dynamic Power Balancer](docs/screenshots/screenshot_power_balancer.png)

---

## What It Does

1. **Map & Placement (`Interactive Map & Placement`)**: Uses Leaflet with switchable Google Road, Satellite, Traffic, and Dark map layers across Bengaluru, Mumbai, and Delhi NCR. Scores candidate sites using a greedy coverage algorithm as you adjust the station budget (`1` to `8`).
2. **Locations Table (`All Locations Directory`)**: Lists existing charging stations alongside candidate sites with suitability scores, grid headroom, and suggested charger counts.
3. **IoT Telemetry (`IoT Hardware Telemetry`)**: Polls ThingsBoard Cloud via `/api/telemetry` to read potentiometer-simulated voltage/current and DHT11 temperature, with warning (`48°C`) and cutoff (`60°C`) thresholds plus remote breaker controls.
4. **Battery Swapping (`Battery Swapping (BSS)`)**: Tracks a 20-slot 2W/3W battery rack (charged, charging, discharged packs) and hourly demand patterns.
5. **Load Balancing (`Dynamic Power Balancer`)**: Compares live `BAY 1` breadboard load with `BAY 2` under a shared station power cap based on battery SoC (`CC` vs `CV` tapering).
6. **Reports (`Coverage & Reports`)**: Summarizes coverage lift and exports scenario tables as CSV or printable pages.

---

## ESP32 Hardware Prototype

The breadboard firmware lives in [`firmware/esp32-charging-bay`](firmware/esp32-charging-bay) (PlatformIO / Arduino). It connects to `mqtt.thingsboard.cloud` over MQTT, runs local decision-tree/logistic checks (`src/edge_ai.cpp`), and drives an active-low 5V relay plus status LEDs.

| Part | GPIO | Purpose |
| :--- | :--- | :--- |
| Voltage potentiometer | `GPIO 34` | Simulates bus voltage (`0–250 V`) |
| Current potentiometer | `GPIO 35` | Simulates load current (`0–32 A`) |
| DHT11 sensor | `GPIO 15` | Measures ambient/charger temperature |
| 5V relay module | `GPIO 26` | Charging contactor (active LOW) |
| Plug-in / Plug-out buttons | `GPIO 32`, `GPIO 33` | Start and stop charging sessions |
| Status LEDs | `GPIO 18`, `19`, `21` | Green / Yellow / Red state indicators |

Before flashing `firmware/esp32-charging-bay`, put your Wi-Fi credentials and ThingsBoard token in `src/config.cpp`.

---

## Stack

- React 18 (build-time SSR pre-rendered `dist/index.html` + client hydration), Vite, Tailwind CSS, Lucide icons
- Leaflet with Google / Carto / ESRI tile layers
- Supabase PostgreSQL database with RLS policies and SQL migrations (`supabase/`)
- Vercel serverless endpoints (`api/`) for auth, Supabase persistence, ThingsBoard telemetry, and Gemini assistant requests
- ESP32 firmware in C++ (PlatformIO, `PubSubClient`, `ArduinoJson`, `DHT`)

---

## Running Locally

```bash
git clone https://github.com/Kartikey12840/Volt_Grid_16.git
cd Volt_Grid_16
npm install
cp .env.example .env.local
```

Fill in the keys in `.env.local` (the UI also works with deterministic fallback data if optional external keys are omitted), then start the dev server:

```bash
npm run dev
```

Open `http://localhost:3000`. To build for production:

```bash
npm run build
npm run preview
```

---

## Repo Layout

```text
Volt_Grid_16/
├── api/                         # Vercel API routes (/api/telemetry, /api/ai)
├── docs/
│   ├── VoltGrid_AI_Project_Guide_and_Deck.pdf   # Consolidated slides and system guide
│   └── screenshots/                             # UI screenshots
├── firmware/
│   └── esp32-charging-bay/      # ESP32 PlatformIO source code
├── public/                      # Static SEO/routing assets (404.html, robots.txt, sitemap.xml, og-preview.svg)
├── scripts/
│   ├── prerender.mjs            # Build-time React SSR HTML pre-renderer
│   └── seed-supabase.mjs        # Database seed helper
├── src/                         # React frontend, map engine, city data, optimizer
├── supabase/
│   └── migrations/              # PostgreSQL schema and RLS migrations
├── .env.example
├── index.html
├── LICENSE
├── package.json
├── vercel.json
└── vite.config.js
```

*Project slides and system documentation: [VoltGrid AI Guide & Deck (PDF)](docs/VoltGrid_AI_Project_Guide_and_Deck.pdf).*
