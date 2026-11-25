# ⚡ CHARGEOPT AI
### Intelligent EV Charging Station Placement & Infrastructure Planning

[![Live Demo](https://img.shields.io/badge/Demo-Live%20Platform-emerald?style=for-the-badge&logo=vercel)](https://omnitransport14-omega.vercel.app/)
[![React](https://img.shields.io/badge/React-18-blue?style=for-the-badge&logo=react)](https://react.dev/)
[![Vite](https://img.shields.io/badge/Vite-5-646CFF?style=for-the-badge&logo=vite)](https://vitejs.dev/)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg?style=for-the-badge)](https://opensource.org/licenses/MIT)

> **Theme:** Transportation, Energy & Urban Logistics  
> **Problem:** Optimal Placement of EV Charging Infrastructure  
> **Core Question:** *"Where should the next EV charging station be built, and why?"*

🔗 **Live Web Application:** [https://omnitransport14-omega.vercel.app/](https://omnitransport14-omega.vercel.app/)

---

## 🚀 Overview

**ChargeOpt AI** is a geospatial decision-support platform designed for EV charging point operators (CPOs), state transport agencies, and urban planners. Instead of simply mapping existing charging stations, ChargeOpt AI evaluates population density, geospatial coverage voids, arterial road accessibility, grid substation headroom, and regional demand proxies to recommend, score, and simulate optimal new charging locations.

---

## 🌟 Key Features

1. **Deterministic MCLP-Inspired Optimization Engine**
   - Implements a demand-weighted greedy coverage scoring algorithm with spatial decay to eliminate charger clustering and fleet cannibalization.
   - Configurable planning objectives:
     - **Maximum Coverage:** Prioritizes unserved zones and maximizes geographic reach.
     - **Maximum Utilization:** Prioritizes dense corridors with high daily charging turnover.
     - **Balanced Optimization:** Harmonizes demand, coverage, road access, and grid stability.
     - **High Demand Intensity:** Targets peak EV traffic hubs.

2. **Benchmarked City Datasets**
   - **Bengaluru:** Anchored around Marathahalli Junction (*Composite Score: 90/100, Demand Index: 94, Coverage Lift: +13.4%, Modeled Utilization: 81%*).
   - **Mumbai:** Anchored around Goregaon Link Road (*Composite Score: 87/100, Demand Index: 92, Coverage Lift: +12.2%, Modeled Utilization: 77%*).
   - **Delhi NCR:** Cyber Hub Gurugram (*Score: 89/100, +12.8% lift*), Noida Sector 62.

3. **Multi-Provider Geospatial Command Center (Leaflet.js + Google Maps + CartoDB)**
   - **Switchable Map Providers:** Toggle seamlessly between CartoDB Dark Matter, **Google Maps Roadmap**, **Google Maps Satellite (Hybrid)**, **Google Terrain**, and **Google Live Traffic**.
   - Multi-layer geospatial controls: Existing Fast Chargers, Demand Heatmaps, Coverage Void Perimeters, Candidate Rank Badges (#1, #2, #3), 2.5km Coverage Radii, and Substation Grid Capacities.

4. **Google Maps Ground Feasibility & Street View**
   - Direct integration to inspect physical site conditions on Google Maps: embedded satellite/roadmap preview, one-click Google Maps navigation, driving directions, and Street View 360 panorama.

5. **Transparent Explainability ("Why This Site?")**
   - Mathematical factor decomposition into Demand, Coverage Gap, Road Accessibility, Substation Grid Fit, and Asset Utilization with plain-language rationale and suggested hardware specifications.

6. **"What-If?" Infrastructure Simulator & Comparison**
   - Dynamic station deployment slider with live Before vs. After network telemetry (+% coverage lift, demand captured, daily sessions).
   - Multi-candidate side-by-side comparison matrix with automated winner allocations.

7. **AI Planning Assistant & Official Reporting**
   - Integrated Gemini 1.5 Assistant for operator summaries and tradeoff inquiries, backed by a 100% reliable offline deterministic fallback.
   - Printable PDF Planning Report generator and CSV dataset export.

---

## 🛠️ Tech Stack

- **Frontend:** React 18, Vite, Tailwind CSS, Lucide Icons
- **Geospatial & Mapping:** Leaflet.js, Google Maps Tiles, CartoDB Dark Matter, Custom Canvas/SVG layers
- **Optimization:** Deterministic Greedy Maximal Covering Location Problem (MCLP)
- **AI & Analytics:** Google Gemini API (with deterministic offline fallback engine)

---

## 📦 Getting Started

### 1. Prerequisites
- Node.js (v18+)
- npm or yarn

### 2. Installation
```bash
git clone https://github.com/Kartikey12840/Omni_Transport_14.git
cd Omni_Transport_14
npm install
```

### 3. Environment Variables (Optional)
```bash
cp .env.example .env
```
*(Optional) Add your Gemini API key in `.env` — if omitted, the application automatically runs in deterministic offline mode.*

### 4. Run Development Server
```bash
npm run dev
```
Open [http://localhost:3000](http://localhost:3000) in your browser.

### 5. Build for Production
```bash
npm run build
npm run preview
```

---

## 📄 License
This project is licensed under the MIT License.
