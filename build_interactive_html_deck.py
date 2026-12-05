import os
import base64

def get_base64_image(image_path):
    if os.path.exists(image_path):
        with open(image_path, "rb") as img_file:
            ext = os.path.splitext(image_path)[1].lower().replace('.', '')
            if ext == 'jpg': ext = 'jpeg'
            return f"data:image/{ext};base64," + base64.b64encode(img_file.read()).decode('utf-8')
    return ""

def generate_interactive_html():
    img_map = get_base64_image("extracted_assets/screenshot_map.png")
    img_iot = get_base64_image("extracted_assets/screenshot_iot.png")
    img_circuit = get_base64_image("extracted_assets/wiring_diagram.png")
    if not img_circuit:
        img_circuit = get_base64_image("extracted_assets/wokwi_diagram.png")
    img_logo = get_base64_image("extracted_assets/iert_logo_clean.png")

    html_content = f"""<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>EV Charging Infrastructure & Smart Grid Management System — Presentation Deck</title>
  <script src="https://cdn.tailwindcss.com"></script>
  <style>
    @import url('https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800&family=JetBrains+Mono:wght@400;600&display=swap');
    body {{
      font-family: 'Inter', sans-serif;
      background-color: #0b0f19;
      color: #f8fafc;
      overflow: hidden;
      user-select: none;
    }}
    .slide {{
      display: none;
      height: 100vh;
      width: 100vw;
      padding: 3rem 4rem;
      box-sizing: border-box;
      opacity: 0;
      transition: opacity 0.3s ease-in-out;
    }}
    .slide.active {{
      display: flex;
      flex-direction: column;
      opacity: 1;
    }}
    .mono {{
      font-family: 'JetBrains Mono', monospace;
    }}
    @media print {{
      body {{
        overflow: visible;
        background: white !important;
        color: #0f172a !important;
      }}
      .slide {{
        display: flex !important;
        opacity: 1 !important;
        page-break-after: always;
        height: 100vh;
        padding: 2rem;
        background: #0f172a !important;
        color: white !important;
        -webkit-print-color-adjust: exact;
        print-color-adjust: exact;
      }}
      .no-print {{
        display: none !important;
      }}
    }}
  </style>
</head>
<body>

  <!-- Top Global Progress Bar -->
  <div class="no-print fixed top-0 left-0 w-full h-1.5 bg-slate-800 z-50">
    <div id="progressBar" class="h-full bg-blue-600 transition-all duration-300" style="width: 8.33%;"></div>
  </div>

  <!-- Floating Navigation Controls -->
  <div class="no-print fixed bottom-5 right-6 z-50 flex items-center gap-2 bg-slate-900/90 backdrop-blur-md px-3.5 py-2 rounded-2xl border border-slate-700 shadow-xl">
    <button onclick="prevSlide()" class="p-2 hover:bg-slate-800 rounded-xl text-slate-300 hover:text-white transition-all text-xs font-bold">
      ◀ Previous
    </button>
    <span id="slideCounter" class="text-xs font-mono font-bold text-blue-400 px-2">1 / 12</span>
    <button onclick="nextSlide()" class="p-2 hover:bg-slate-800 rounded-xl text-slate-300 hover:text-white transition-all text-xs font-bold">
      Next ▶
    </button>
    <div class="w-px h-4 bg-slate-700 mx-1"></div>
    <button onclick="toggleFullscreen()" class="p-2 hover:bg-slate-800 rounded-xl text-slate-300 hover:text-white transition-all text-xs" title="Toggle Fullscreen (F11)">
      ⛶ Fullscreen
    </button>
    <button onclick="window.print()" class="p-2 hover:bg-slate-800 rounded-xl text-slate-300 hover:text-white transition-all text-xs" title="Print as PDF (Ctrl+P)">
      🖨️ PDF
    </button>
  </div>

  <!-- ===================================================================== -->
  <!-- SLIDE 1: TITLE SLIDE                                                  -->
  <!-- ===================================================================== -->
  <div class="slide active justify-between">
    <div class="flex items-center justify-between border-b border-slate-800 pb-4">
      <div class="flex items-center gap-3">
        <div class="w-10 h-10 rounded-xl bg-blue-600 flex items-center justify-center font-bold text-lg shadow-md text-white">⚡</div>
        <div>
          <span class="text-xs font-bold tracking-widest text-cyan-400 uppercase">COLLEGE MINI-PROJECT EVALUATION • 2024–2026</span>
          <h4 class="text-sm font-semibold text-slate-300">Department of Electrical & Computer Engineering</h4>
        </div>
      </div>
      {f'<img src="{img_logo}" class="h-12 w-auto object-contain opacity-90" />' if img_logo else ''}
    </div>

    <div class="my-auto max-w-5xl">
      <div class="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-950/80 border border-blue-500/30 text-blue-400 text-xs font-semibold mb-4">
        <span class="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
        Production Verified & Deployed
      </div>
      <h1 class="text-4xl md:text-5xl font-extrabold text-white tracking-tight leading-tight">
        EV Charging Infrastructure &<br/>
        <span class="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 via-cyan-400 to-emerald-400">
          Smart Grid Management System
        </span>
      </h1>
      <p class="text-base text-slate-300 mt-4 leading-relaxed max-w-3xl">
        AI-Driven Geospatial Site Optimization • Real-Time IoT Hardware Telemetry • Modular Battery Swapping (BSS) • Multi-Vehicle Dynamic Power Balancing
      </p>

      <div class="grid grid-cols-2 md:grid-cols-4 gap-3 mt-8">
        <div class="bg-slate-900/80 border border-slate-800 p-3.5 rounded-2xl">
          <span class="text-[10px] uppercase font-bold text-slate-400 block tracking-wider">Live Web App</span>
          <span class="text-xs font-mono font-bold text-emerald-400 truncate block mt-0.5">omni-transport-14.vercel.app</span>
        </div>
        <div class="bg-slate-900/80 border border-slate-800 p-3.5 rounded-2xl">
          <span class="text-[10px] uppercase font-bold text-slate-400 block tracking-wider">IoT Platform</span>
          <span class="text-xs font-mono font-bold text-purple-400 block mt-0.5">ThingsBoard Cloud API</span>
        </div>
        <div class="bg-slate-900/80 border border-slate-800 p-3.5 rounded-2xl">
          <span class="text-[10px] uppercase font-bold text-slate-400 block tracking-wider">Optimization</span>
          <span class="text-xs font-mono font-bold text-cyan-400 block mt-0.5">Greedy Max Coverage</span>
        </div>
        <div class="bg-slate-900/80 border border-slate-800 p-3.5 rounded-2xl">
          <span class="text-[10px] uppercase font-bold text-slate-400 block tracking-wider">Safety Hardware</span>
          <span class="text-xs font-mono font-bold text-amber-400 block mt-0.5">60°C Thermal Cutoff</span>
        </div>
      </div>
    </div>

    <div class="text-xs text-slate-500 flex justify-between items-center border-t border-slate-800 pt-3">
      <span>Use Keyboard <strong>Left / Right Arrows</strong> or Click <strong>Next</strong></span>
      <span>Live Link: <a href="https://omni-transport-14.vercel.app/" target="_blank" class="text-blue-400 underline">https://omni-transport-14.vercel.app/</a></span>
    </div>
  </div>

  <!-- ===================================================================== -->
  <!-- SLIDE 2: PROBLEM STATEMENT                                            -->
  <!-- ===================================================================== -->
  <div class="slide justify-between">
    <div class="border-b border-slate-800 pb-3 flex justify-between items-center">
      <div>
        <span class="text-xs font-bold text-cyan-400 uppercase tracking-widest">Problem Statement</span>
        <h2 class="text-2xl font-bold text-white mt-0.5">The Dual Challenge: Urban Range Anxiety vs. Grid Stress</h2>
      </div>
      <span class="text-xs text-slate-400 font-mono">Slide 02 / 12</span>
    </div>

    <div class="grid grid-cols-1 md:grid-cols-3 gap-6 my-auto">
      <div class="bg-slate-900/90 border border-amber-500/40 p-6 rounded-2xl space-y-3">
        <div class="w-10 h-10 rounded-xl bg-amber-500/20 text-amber-400 flex items-center justify-center font-bold text-lg">1</div>
        <h3 class="text-base font-bold text-white">Uncoordinated Station Placement</h3>
        <p class="text-xs text-slate-300 leading-relaxed">
          Charging stations are often deployed in arbitrary commercial clusters without geospatial modeling of traffic density or electrical substation headroom, causing redundant clusters in certain areas and charging deserts across vital travel routes.
        </p>
        <span class="inline-block px-2.5 py-1 bg-amber-950/80 border border-amber-500/30 text-amber-400 text-[10px] font-bold rounded-lg">High Capital Inefficiency</span>
      </div>

      <div class="bg-slate-900/90 border border-rose-500/40 p-6 rounded-2xl space-y-3">
        <div class="w-10 h-10 rounded-xl bg-rose-500/20 text-rose-400 flex items-center justify-center font-bold text-lg">2</div>
        <h3 class="text-base font-bold text-white">Transformer Spikes & Overheating</h3>
        <p class="text-xs text-slate-300 leading-relaxed">
          Multiple EVs plugging in simultaneously create massive peak demand spikes. A single 120kW fast charger equals the load of 40 Indian households, causing feeder trips, overheating, and transformer failure without dynamic load management.
        </p>
        <span class="inline-block px-2.5 py-1 bg-rose-950/80 border border-rose-500/30 text-rose-400 text-[10px] font-bold rounded-lg">Risk of Grid Blackouts</span>
      </div>

      <div class="bg-slate-900/90 border border-cyan-500/40 p-6 rounded-2xl space-y-3">
        <div class="w-10 h-10 rounded-xl bg-cyan-500/20 text-cyan-400 flex items-center justify-center font-bold text-lg">3</div>
        <h3 class="text-base font-bold text-white">Unacceptable Fleet Downtime</h3>
        <p class="text-xs text-slate-300 leading-relaxed">
          Fast charging takes 30 to 45 minutes. Commercial two-wheeler and three-wheeler delivery riders (Zomato, Swiggy, auto-rickshaws) lose earnings during long wait queues, demanding high-speed 2-minute battery swapping infrastructure.
        </p>
        <span class="inline-block px-2.5 py-1 bg-cyan-950/80 border border-cyan-500/30 text-cyan-400 text-[10px] font-bold rounded-lg">Lost Fleet Productivity</span>
      </div>
    </div>

    <div class="border-t border-slate-800 pt-3 text-xs text-slate-500 flex justify-between">
      <span>Core Research Question: <em>"Where should the next EV charging hub be built, and how do we prevent it from overloading the local grid?"</em></span>
      <span>EV Infrastructure & Smart Grid Management System</span>
    </div>
  </div>

  <!-- ===================================================================== -->
  <!-- SLIDE 3: SYSTEM ARCHITECTURE (4 PILLARS)                              -->
  <!-- ===================================================================== -->
  <div class="slide justify-between">
    <div class="border-b border-slate-800 pb-3 flex justify-between items-center">
      <div>
        <span class="text-xs font-bold text-cyan-400 uppercase tracking-widest">System Architecture</span>
        <h2 class="text-2xl font-bold text-white mt-0.5">Comprehensive System Architecture (4 Unified Pillars)</h2>
      </div>
      <span class="text-xs text-slate-400 font-mono">Slide 03 / 12</span>
    </div>

    <div class="grid grid-cols-2 gap-5 my-auto">
      <div class="bg-slate-900/90 border border-blue-500/30 p-5 rounded-2xl flex gap-4 items-start">
        <div class="w-12 h-12 rounded-xl bg-blue-600/20 text-blue-400 flex items-center justify-center text-xl font-bold flex-shrink-0">📍</div>
        <div class="space-y-1.5">
          <h3 class="text-base font-bold text-white">Pillar 1: Geospatial Optimization Engine</h3>
          <p class="text-xs text-slate-300 leading-relaxed">
            Greedy Maximum Coverage algorithm analyzing 8 Candidate Expansion Sites across Bengaluru against 12 operational stations. Features dynamic budget scaling [1 to 8] and live Google Maps overlays.
          </p>
        </div>
      </div>

      <div class="bg-slate-900/90 border border-emerald-500/30 p-5 rounded-2xl flex gap-4 items-start">
        <div class="w-12 h-12 rounded-xl bg-emerald-600/20 text-emerald-400 flex items-center justify-center text-xl font-bold flex-shrink-0">⚙️</div>
        <div class="space-y-1.5">
          <h3 class="text-base font-bold text-white">Pillar 2: ThingsBoard IoT Cloud Telemetry</h3>
          <p class="text-xs text-slate-300 leading-relaxed">
            Live telemetry stream from physical sensors: Potentiometer Voltage (400V DC), Current Load (Amperes), and Temperature with an automatic 60°C emergency cutoff breaker and remote relay controls.
          </p>
        </div>
      </div>

      <div class="bg-slate-900/90 border border-amber-500/30 p-5 rounded-2xl flex gap-4 items-start">
        <div class="w-12 h-12 rounded-xl bg-amber-600/20 text-amber-400 flex items-center justify-center text-xl font-bold flex-shrink-0">🔄</div>
        <div class="space-y-1.5">
          <h3 class="text-base font-bold text-white">Pillar 3: Modular Battery Swapping (BSS)</h3>
          <p class="text-xs text-slate-300 leading-relaxed">
            20-slot smart battery swapping rack tracking 14 Charged, 4 Recharging, and 2 Discharged packs with an instantaneous 92% availability probability for rapid commercial fleet turnaround (< 3 mins).
          </p>
        </div>
      </div>

      <div class="bg-slate-900/90 border border-purple-500/30 p-5 rounded-2xl flex gap-4 items-start">
        <div class="w-12 h-12 rounded-xl bg-purple-600/20 text-purple-400 flex items-center justify-center text-xl font-bold flex-shrink-0">🚗</div>
        <div class="space-y-1.5">
          <h3 class="text-base font-bold text-white">Pillar 4: Dynamic Power Balancer</h3>
          <p class="text-xs text-slate-300 leading-relaxed">
            Algorithmic 180 kW transformer sharing across multiple plugged-in cars. Differentiates Constant Current (CC) and Constant Voltage (CV) BMS stages to prevent transformer overloads.
          </p>
        </div>
      </div>
    </div>

    <div class="border-t border-slate-800 pt-3 text-xs text-slate-500 flex justify-between">
      <span>Bridging Civil Planning, Electrical Substation Engineering, and Embedded IoT Safety</span>
      <span>Live Link: https://omni-transport-14.vercel.app/</span>
    </div>
  </div>

  <!-- ===================================================================== -->
  <!-- SLIDE 4: GEOSPATIAL MAP & GREEDY OPTIMIZATION                         -->
  <!-- ===================================================================== -->
  <div class="slide justify-between">
    <div class="border-b border-slate-800 pb-3 flex justify-between items-center">
      <div>
        <span class="text-xs font-bold text-cyan-400 uppercase tracking-widest">Algorithm & Spatial Mapping</span>
        <h2 class="text-2xl font-bold text-white mt-0.5">Greedy Maximum Coverage Algorithm with Google Maps</h2>
      </div>
      <span class="text-xs text-slate-400 font-mono">Slide 04 / 12</span>
    </div>

    <div class="grid grid-cols-1 md:grid-cols-12 gap-6 my-auto items-center">
      <div class="md:col-span-7 bg-slate-900 p-2 rounded-2xl border border-slate-800 overflow-hidden shadow-2xl">
        {f'<img src="{img_map}" class="w-full h-[400px] object-cover rounded-xl" />' if img_map else '<div class="w-full h-[400px] bg-slate-800 flex items-center justify-center text-slate-500">Live Map View</div>'}
      </div>

      <div class="md:col-span-5 bg-slate-900/90 border border-blue-500/30 p-5 rounded-2xl space-y-3">
        <h3 class="text-base font-bold text-cyan-400">Mathematical Formulation:</h3>
        <p class="text-xs text-slate-300 leading-relaxed">
          <strong>Objective:</strong> Maximize total unserved traffic demand covered by <em>K</em> stations subject to electrical substation capacity constraints.
        </p>
        <div class="bg-slate-950 p-3 rounded-xl border border-slate-800 font-mono text-[11px] text-cyan-300 space-y-1">
          <div>Utility Score = 0.35 × Demand + 0.25 × GridHeadroom + 0.25 × Commercial + 0.15 × LandCost</div>
        </div>
        <ul class="text-xs text-slate-300 space-y-2 pt-1">
          <li class="flex items-start gap-2">
            <span class="text-emerald-400 font-bold">✔</span>
            <span><strong>Spatial Radius:</strong> 2.5 km service buffer per hub.</span>
          </li>
          <li class="flex items-start gap-2">
            <span class="text-emerald-400 font-bold">✔</span>
            <span><strong>Redundancy Elimination:</strong> Covered zones are discounted in subsequent iterations to prevent station cannibalization.</span>
          </li>
          <li class="flex items-start gap-2">
            <span class="text-emerald-400 font-bold">✔</span>
            <span><strong>Live Budget Selector:</strong> Real-time budget slider [1 to 8] allows investors to test deployment scenarios instantly.</span>
          </li>
        </ul>
      </div>
    </div>

    <div class="border-t border-slate-800 pt-3 text-xs text-slate-500 flex justify-between">
      <span>Rank #1: Whitefield Tech Corridor (+5.2%) • Rank #2: Indiranagar (+4.6%) • Rank #3: Electronic City (+3.6%)</span>
      <span>12 Existing Operational Stations + 8 Expansion Candidates</span>
    </div>
  </div>

  <!-- ===================================================================== -->
  <!-- SLIDE 5: CANDIDATE LOCATIONS DIRECTORY                                -->
  <!-- ===================================================================== -->
  <div class="slide justify-between">
    <div class="border-b border-slate-800 pb-3 flex justify-between items-center">
      <div>
        <span class="text-xs font-bold text-cyan-400 uppercase tracking-widest">Site Directory</span>
        <h2 class="text-2xl font-bold text-white mt-0.5">Candidate Expansion Locations & Engineering Audit</h2>
      </div>
      <span class="text-xs text-slate-400 font-mono">Slide 05 / 12</span>
    </div>

    <div class="my-auto bg-slate-900/90 border border-slate-800 p-5 rounded-2xl overflow-x-auto">
      <table class="w-full text-left text-xs">
        <thead class="text-[11px] uppercase tracking-wider text-slate-400 border-b border-slate-800">
          <tr>
            <th class="py-2.5 px-3">Site Name</th>
            <th class="py-2.5 px-3">Suitability Score</th>
            <th class="py-2.5 px-3">Substation Grid Headroom</th>
            <th class="py-2.5 px-3">Coverage Lift</th>
            <th class="py-2.5 px-3">Suggested Charger Configuration</th>
          </tr>
        </thead>
        <tbody class="divide-y divide-slate-800/60 font-mono text-slate-300">
          <tr class="bg-blue-950/20 text-emerald-400 font-bold">
            <td class="py-2 px-3 font-sans">#1 Whitefield Tech Corridor</td>
            <td class="py-2 px-3">91 / 100</td>
            <td class="py-2 px-3">88% (High Capacity)</td>
            <td class="py-2 px-3">+5.2%</td>
            <td class="py-2 px-3 font-sans text-slate-300">4x 120kW Dual-Gun DC Fast Hub (CCS2)</td>
          </tr>
          <tr class="bg-blue-950/20 text-emerald-400 font-bold">
            <td class="py-2 px-3 font-sans">#2 Indiranagar 100ft Road</td>
            <td class="py-2 px-3">88 / 100</td>
            <td class="py-2 px-3">82% (Stable Feeder)</td>
            <td class="py-2 px-3">+4.6%</td>
            <td class="py-2 px-3 font-sans text-slate-300">4x 120kW Dual-Gun DC Fast Hub (CCS2)</td>
          </tr>
          <tr class="bg-blue-950/20 text-emerald-400 font-bold">
            <td class="py-2 px-3 font-sans">#3 Electronic City Gate 1</td>
            <td class="py-2 px-3">86 / 100</td>
            <td class="py-2 px-3">90% (Industrial Feeder)</td>
            <td class="py-2 px-3">+3.6%</td>
            <td class="py-2 px-3 font-sans text-slate-300">4x 120kW Dual-Gun DC Fast Hub (CCS2)</td>
          </tr>
          <tr>
            <td class="py-2 px-3 font-sans">#4 Silk Board Junction</td>
            <td class="py-2 px-3">82 / 100</td>
            <td class="py-2 px-3">75% (Moderate Feeder)</td>
            <td class="py-2 px-3">+3.1%</td>
            <td class="py-2 px-3 font-sans">6x 120kW High-Density Hub</td>
          </tr>
          <tr>
            <td class="py-2 px-3 font-sans">#5 Hebbal Flyover Corridor</td>
            <td class="py-2 px-3">80 / 100</td>
            <td class="py-2 px-3">78% (Airport Highway Feeder)</td>
            <td class="py-2 px-3">+2.9%</td>
            <td class="py-2 px-3 font-sans">4x 120kW Fast Charging Hub</td>
          </tr>
          <tr>
            <td class="py-2 px-3 font-sans">#6 Koramangala 80ft Road</td>
            <td class="py-2 px-3">78 / 100</td>
            <td class="py-2 px-3">70% (Urban Distribution)</td>
            <td class="py-2 px-3">+2.4%</td>
            <td class="py-2 px-3 font-sans">2x 60kW Destination Hub</td>
          </tr>
          <tr>
            <td class="py-2 px-3 font-sans">#7 Yelahanka New Town Hub</td>
            <td class="py-2 px-3">76 / 100</td>
            <td class="py-2 px-3">84% (North Corridor)</td>
            <td class="py-2 px-3">+2.1%</td>
            <td class="py-2 px-3 font-sans">4x 120kW Fast Charging Hub</td>
          </tr>
          <tr>
            <td class="py-2 px-3 font-sans">#8 Jayanagar 4th Block Hub</td>
            <td class="py-2 px-3">74 / 100</td>
            <td class="py-2 px-3">68% (Residential Feeder)</td>
            <td class="py-2 px-3">+1.8%</td>
            <td class="py-2 px-3 font-sans">2x 60kW Destination Hub</td>
          </tr>
        </tbody>
      </table>
    </div>

    <div class="border-t border-slate-800 pt-3 text-xs text-slate-500 flex justify-between">
      <span>Top 3 sites capture over 60% of total marginal urban demand</span>
      <span>Transparent Explainability for Municipal Operators</span>
    </div>
  </div>

  <!-- ===================================================================== -->
  <!-- SLIDE 6: THINGSBOARD IOT TELEMETRY (LIVE HARDWARE)                    -->
  <!-- ===================================================================== -->
  <div class="slide justify-between">
    <div class="border-b border-slate-800 pb-3 flex justify-between items-center">
      <div>
        <span class="text-xs font-bold text-cyan-400 uppercase tracking-widest">IoT Hardware Integration</span>
        <h2 class="text-2xl font-bold text-white mt-0.5">Station IoT Hardware Telemetry & Cloud Integration</h2>
      </div>
      <span class="text-xs text-slate-400 font-mono">Slide 06 / 12</span>
    </div>

    <div class="grid grid-cols-1 md:grid-cols-12 gap-6 my-auto items-center">
      <div class="md:col-span-7 bg-slate-900 p-2 rounded-2xl border border-slate-800 overflow-hidden shadow-2xl">
        {f'<img src="{img_iot}" class="w-full h-[400px] object-cover rounded-xl" />' if img_iot else '<div class="w-full h-[400px] bg-slate-800 flex items-center justify-center text-slate-500">Live IoT Dials</div>'}
      </div>

      <div class="md:col-span-5 bg-slate-900/90 border border-purple-500/30 p-5 rounded-2xl space-y-3">
        <h3 class="text-base font-bold text-purple-400">ThingsBoard Cloud Telemetry Pipeline</h3>
        <p class="text-xs text-slate-300 leading-relaxed">
          Authenticated via Device Access Token <strong><THINGSBOARD_BAY1_TOKEN></strong> on ThingsBoard Cloud.
        </p>
        <div class="space-y-2 pt-1 text-xs">
          <div class="bg-slate-950 p-2.5 rounded-xl border border-slate-800">
            <span class="text-blue-400 font-bold block">1. Potentiometer Voltage (415V):</span>
            <span class="text-slate-400 text-[11px]">Simulates & regulates 3-phase DC bus voltage (200V–480V).</span>
          </div>
          <div class="bg-slate-950 p-2.5 rounded-xl border border-slate-800">
            <span class="text-emerald-400 font-bold block">2. Current Load Meter (Amperes):</span>
            <span class="text-slate-400 text-[11px]">Real-time measurement of DC current drawn across charging guns.</span>
          </div>
          <div class="bg-slate-950 p-2.5 rounded-xl border border-slate-800">
            <span class="text-amber-400 font-bold block">3. Temperature Sensor (60°C Cutoff):</span>
            <span class="text-slate-400 text-[11px]">48°C Warning; automatically trips relay breaker to TRIPPED at 60°C.</span>
          </div>
          <div class="bg-slate-950 p-2.5 rounded-xl border border-slate-800">
            <span class="text-rose-400 font-bold block">4. Emergency Breaker Cutoff:</span>
            <span class="text-slate-400 text-[11px]">Remote START, STOP, and EMERGENCY CUTOFF breaker relay switches.</span>
          </div>
        </div>
      </div>
    </div>

    <div class="border-t border-slate-800 pt-3 text-xs text-slate-500 flex justify-between">
      <span>Real-Time Bi-Directional IoT Communication between Embedded Sensors and React Web Dashboard</span>
      <span>ThingsBoard IoT Cloud Integration</span>
    </div>
  </div>

  <!-- ===================================================================== -->
  <!-- SLIDE 7: CIRCUIT DIAGRAM & MICROCONTROLLER PINOUT                     -->
  <!-- ===================================================================== -->
  <div class="slide justify-between">
    <div class="border-b border-slate-800 pb-3 flex justify-between items-center">
      <div>
        <span class="text-xs font-bold text-cyan-400 uppercase tracking-widest">Circuit Implementation</span>
        <h2 class="text-2xl font-bold text-white mt-0.5">Physical Hardware Circuit & Microcontroller Pinout</h2>
      </div>
      <span class="text-xs text-slate-400 font-mono">Slide 07 / 12</span>
    </div>

    <div class="grid grid-cols-1 md:grid-cols-12 gap-6 my-auto items-center">
      <div class="md:col-span-7 bg-slate-900 p-2 rounded-2xl border border-slate-800 overflow-hidden shadow-2xl">
        {f'<img src="{img_circuit}" class="w-full h-[400px] object-contain rounded-xl bg-slate-950 p-2" />' if img_circuit else '<div class="w-full h-[400px] bg-slate-800 flex items-center justify-center text-slate-500">Circuit Diagram</div>'}
      </div>

      <div class="md:col-span-5 bg-slate-900/90 border border-slate-800 p-5 rounded-2xl space-y-3">
        <h3 class="text-base font-bold text-cyan-400">Microcontroller Wiring Table:</h3>
        <div class="space-y-2 text-xs">
          <div class="border-b border-slate-800 pb-2">
            <strong class="text-white block">ESP32 / NodeMCU Microcontroller:</strong>
            <span class="text-slate-400 text-[11px]">802.11 b/g/n Wi-Fi client transmitting JSON over HTTP POST.</span>
          </div>
          <div class="border-b border-slate-800 pb-2">
            <strong class="text-white block">Potentiometer (Voltage Control):</strong>
            <span class="text-slate-400 text-[11px]">Wiper connected to Analog Pin A0 (ADC1 / GPIO 34).</span>
          </div>
          <div class="border-b border-slate-800 pb-2">
            <strong class="text-white block">ACS712 Current Sensor:</strong>
            <span class="text-slate-400 text-[11px]">Analog Out connected to Analog Pin A1 (ADC1 / GPIO 35).</span>
          </div>
          <div class="border-b border-slate-800 pb-2">
            <strong class="text-white block">LM35 Temperature Sensor:</strong>
            <span class="text-slate-400 text-[11px]">Vout connected to Digital Pin GPIO 4.</span>
          </div>
          <div>
            <strong class="text-white block">5V Relay Module (Safety Cutoff):</strong>
            <span class="text-slate-400 text-[11px]">Control pin connected to GPIO 2 (Trips on emergency condition).</span>
          </div>
        </div>
      </div>
    </div>

    <div class="border-t border-slate-800 pt-3 text-xs text-slate-500 flex justify-between">
      <span>Firmware: Arduino C++ with ThingsBoard HTTP REST Client</span>
      <span>Safe Low-Voltage Simulation of High-Voltage 400V DC Infrastructure</span>
    </div>
  </div>

  <!-- ===================================================================== -->
  <!-- SLIDE 8: BATTERY SWAPPING STATION (BSS)                               -->
  <!-- ===================================================================== -->
  <div class="slide justify-between">
    <div class="border-b border-slate-800 pb-3 flex justify-between items-center">
      <div>
        <span class="text-xs font-bold text-cyan-400 uppercase tracking-widest">Urban Mobility</span>
        <h2 class="text-2xl font-bold text-white mt-0.5">Modular Battery Swapping Station (BSS) Management</h2>
      </div>
      <span class="text-xs text-slate-400 font-mono">Slide 08 / 12</span>
    </div>

    <div class="grid grid-cols-1 md:grid-cols-3 gap-6 my-auto">
      <div class="bg-slate-900/90 border border-emerald-500/40 p-6 rounded-2xl space-y-2 text-center">
        <span class="text-3xl font-mono font-bold text-emerald-400">14 Packs</span>
        <h3 class="text-sm font-bold text-white">Fully Charged Packs</h3>
        <p class="text-xs text-slate-400">Ready for instantaneous swap in under 2 minutes (70% rack capacity).</p>
      </div>

      <div class="bg-slate-900/90 border border-amber-500/40 p-6 rounded-2xl space-y-2 text-center">
        <span class="text-3xl font-mono font-bold text-amber-400">4 Packs</span>
        <h3 class="text-sm font-bold text-white">Recharging Packs</h3>
        <p class="text-xs text-slate-400">Recharging at standard 4.5 kW thermal-safe rate (20% rack capacity).</p>
      </div>

      <div class="bg-slate-900/90 border border-rose-500/40 p-6 rounded-2xl space-y-2 text-center">
        <span class="text-3xl font-mono font-bold text-rose-400">2 Packs</span>
        <h3 class="text-sm font-bold text-white">Discharged Packs</h3>
        <p class="text-xs text-slate-400">Queued for charging as slots free up (10% rack capacity).</p>
      </div>
    </div>

    <div class="bg-slate-900/90 border border-slate-800 p-5 rounded-2xl space-y-2">
      <h3 class="text-sm font-bold text-cyan-400">⚡ Why Battery Swapping is Essential for India:</h3>
      <div class="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs text-slate-300 pt-1">
        <div>
          <strong class="text-white block mb-1">1. 92% Swap Probability</strong>
          Statistical model calculates real-time swap availability based on hourly arrival patterns.
        </div>
        <div>
          <strong class="text-white block mb-1">2. Zero Delivery Downtime</strong>
          Commercial fleets (2W/3W) swap depleted batteries in under 2 minutes vs. 45-min fast charging.
        </div>
        <div>
          <strong class="text-white block mb-1">3. Off-Peak Night Recharging</strong>
          Allows charging packs overnight during low-tariff hours, smoothing out peak grid stress.
        </div>
      </div>
    </div>

    <div class="border-t border-slate-800 pt-3 text-xs text-slate-500 flex justify-between">
      <span>20-Slot Modular Battery Rack with Continuous Queue Modeling</span>
      <span>Battery Swapping Station Inventory Management</span>
    </div>
  </div>

  <!-- ===================================================================== -->
  <!-- SLIDE 9: DYNAMIC MULTI-CAR POWER BALANCER                             -->
  <!-- ===================================================================== -->
  <div class="slide justify-between">
    <div class="border-b border-slate-800 pb-3 flex justify-between items-center">
      <div>
        <span class="text-xs font-bold text-cyan-400 uppercase tracking-widest">Smart Grid Load Balancing</span>
        <h2 class="text-2xl font-bold text-white mt-0.5">Dynamic Power Balancing Across Multiple EVs</h2>
      </div>
      <span class="text-xs text-slate-400 font-mono">Slide 09 / 12</span>
    </div>

    <div class="grid grid-cols-1 md:grid-cols-3 gap-6 my-auto">
      <div class="bg-slate-900/90 border border-emerald-500/40 p-5 rounded-2xl space-y-2">
        <span class="text-xs font-bold text-emerald-400 uppercase tracking-wider block">Vehicle #1 • Priority HIGH</span>
        <h3 class="text-lg font-bold text-white">Tata Nexon EV</h3>
        <div class="font-mono text-xs text-slate-300 space-y-1 pt-1">
          <div>Battery SoC: <strong>25%</strong></div>
          <div>BMS Mode: <strong>Constant Current (CC)</strong></div>
          <div class="text-emerald-400 font-bold text-sm pt-1">Allocated: 60 kW (Max BMS)</div>
        </div>
        <p class="text-[11px] text-slate-400 pt-1">Deeply discharged battery receives maximum charge rate to ramp up quickly.</p>
      </div>

      <div class="bg-slate-900/90 border border-cyan-500/40 p-5 rounded-2xl space-y-2">
        <span class="text-xs font-bold text-cyan-400 uppercase tracking-wider block">Vehicle #2 • Priority MEDIUM</span>
        <h3 class="text-lg font-bold text-white">MG ZS EV</h3>
        <div class="font-mono text-xs text-slate-300 space-y-1 pt-1">
          <div>Battery SoC: <strong>62%</strong></div>
          <div>BMS Mode: <strong>Constant Current (CC)</strong></div>
          <div class="text-cyan-400 font-bold text-sm pt-1">Allocated: 57 kW (Balanced)</div>
        </div>
        <p class="text-[11px] text-slate-400 pt-1">Mid-cycle charging receives balanced power without stressing the bus.</p>
      </div>

      <div class="bg-slate-900/90 border border-amber-500/40 p-5 rounded-2xl space-y-2">
        <span class="text-xs font-bold text-amber-400 uppercase tracking-wider block">Vehicle #3 • Priority LOW</span>
        <h3 class="text-lg font-bold text-white">Hyundai Ioniq 5</h3>
        <div class="font-mono text-xs text-slate-300 space-y-1 pt-1">
          <div>Battery SoC: <strong>84%</strong></div>
          <div>BMS Mode: <strong>Constant Voltage (CV)</strong></div>
          <div class="text-amber-400 font-bold text-sm pt-1">Allocated: 33 kW (Tapered)</div>
        </div>
        <p class="text-[11px] text-slate-400 pt-1">Battery exceeds 80%; charging enters trickle stage, freeing capacity for Car #1.</p>
      </div>
    </div>

    <div class="bg-slate-900/90 border border-blue-500/30 p-4 rounded-2xl text-center">
      <span class="text-xs font-mono font-bold text-white block">
        ⚡ Total Grid Feeder Supply: 180 kW  |  Total Active Draw: 150 kW (83.3% Load)  |  Safety Reserve: 30 kW
      </span>
      <span class="text-[11px] text-slate-400 mt-1 block">
        Outcome: 100% protection against substation transformer fuse blowout and peak penalty surcharges.
      </span>
    </div>

    <div class="border-t border-slate-800 pt-3 text-xs text-slate-500 flex justify-between">
      <span>Dynamic Multi-Vehicle Power Balancing Engine</span>
      <span>Real-Time BMS Constant Current (CC) vs Constant Voltage (CV) Power Balancing</span>
    </div>
  </div>

  <!-- ===================================================================== -->
  <!-- SLIDE 10: RESULTS & IMPACT                                            -->
  <!-- ===================================================================== -->
  <div class="slide justify-between">
    <div class="border-b border-slate-800 pb-3 flex justify-between items-center">
      <div>
        <span class="text-xs font-bold text-cyan-400 uppercase tracking-widest">Results & Verification</span>
        <h2 class="text-2xl font-bold text-white mt-0.5">Quantitative Infrastructure Impact & Network Coverage Lift</h2>
      </div>
      <span class="text-xs text-slate-400 font-mono">Slide 10 / 12</span>
    </div>

    <div class="grid grid-cols-2 md:grid-cols-4 gap-6 my-auto">
      <div class="bg-slate-900/90 border border-emerald-500/40 p-6 rounded-2xl text-center space-y-2">
        <span class="text-4xl font-mono font-bold text-emerald-400">+13.4%</span>
        <h3 class="text-sm font-bold text-white">Coverage Lift</h3>
        <p class="text-xs text-slate-400">Reaches 96.5% total urban coverage across Bengaluru.</p>
      </div>

      <div class="bg-slate-900/90 border border-cyan-500/40 p-6 rounded-2xl text-center space-y-2">
        <span class="text-4xl font-mono font-bold text-cyan-400">+12.8%</span>
        <h3 class="text-sm font-bold text-white">Demand Served</h3>
        <p class="text-xs text-slate-400">Captures 88.5% of total city EV travel demand.</p>
      </div>

      <div class="bg-slate-900/90 border border-purple-500/40 p-6 rounded-2xl text-center space-y-2">
        <span class="text-4xl font-mono font-bold text-purple-400">24 Plugs</span>
        <h3 class="text-sm font-bold text-white">Target Fast Plugs</h3>
        <p class="text-xs text-slate-400">Dual-gun 120kW+ fast chargers across top 3 stations.</p>
      </div>

      <div class="bg-slate-900/90 border border-amber-500/40 p-6 rounded-2xl text-center space-y-2">
        <span class="text-4xl font-mono font-bold text-amber-400">~114</span>
        <h3 class="text-sm font-bold text-white">Daily Sessions</h3>
        <p class="text-xs text-slate-400">Estimated 38 fast-charge sessions per station daily.</p>
      </div>
    </div>

    <div class="bg-slate-900/90 border border-slate-800 p-4 rounded-2xl text-xs text-slate-300 flex justify-between items-center">
      <div>
        <strong class="text-white block">Audit & Governance Export Ready:</strong>
        One-click <strong>Download Scenario CSV</strong> and <strong>Print Scenario Report</strong> buttons generate printable audit documents for city planners.
      </div>
      <a href="https://omni-transport-14.vercel.app/" target="_blank" class="px-3.5 py-1.5 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl text-xs transition-all flex-shrink-0">
        Test Live On Website &rarr;
      </a>
    </div>

    <div class="border-t border-slate-800 pt-3 text-xs text-slate-500 flex justify-between">
      <span>Verified on Bengaluru Urban Metropolitan Census & BESCOM Feeder Data</span>
      <span>Empirical Impact & Decision-Support Audit</span>
    </div>
  </div>

  <!-- ===================================================================== -->
  <!-- SLIDE 11: VIVA DEFENSE & EXAMINER Q&A                                 -->
  <!-- ===================================================================== -->
  <div class="slide justify-between">
    <div class="border-b border-slate-800 pb-3 flex justify-between items-center">
      <div>
        <span class="text-xs font-bold text-cyan-400 uppercase tracking-widest">Viva Defense</span>
        <h2 class="text-2xl font-bold text-white mt-0.5">Examiner Technical Questions & Model Answers</h2>
      </div>
      <span class="text-xs text-slate-400 font-mono">Slide 11 / 12</span>
    </div>

    <div class="space-y-4 my-auto">
      <div class="bg-slate-900/90 border border-slate-800 p-4 rounded-2xl space-y-1.5">
        <h3 class="text-xs font-bold text-emerald-400">Q1: Why Greedy Maximum Coverage instead of K-Means clustering?</h3>
        <p class="text-xs text-slate-300 leading-relaxed">
          <strong>Answer:</strong> K-Means clusters purely by geometric distance, completely ignoring electrical substation capacity and traffic demand. Our algorithm incorporates multi-criteria weights (grid headroom, traffic, land) and eliminates overlap by discounting already covered demand.
        </p>
      </div>

      <div class="bg-slate-900/90 border border-slate-800 p-4 rounded-2xl space-y-1.5">
        <h3 class="text-xs font-bold text-emerald-400">Q2: How does the IoT hardware trigger emergency cutoff?</h3>
        <p class="text-xs text-slate-300 leading-relaxed">
          <strong>Answer:</strong> When the temperature sensor detects >= 60°C, the microcontroller immediately de-energizes the 5V relay module and transmits status 'TRIPPED' to ThingsBoard Cloud, locking software controls and isolating the chargers.
        </p>
      </div>

      <div class="bg-slate-900/90 border border-slate-800 p-4 rounded-2xl space-y-1.5">
        <h3 class="text-xs font-bold text-emerald-400">Q3: How do you prevent multiple fast-charging cars from tripping the local transformer?</h3>
        <p class="text-xs text-slate-300 leading-relaxed">
          <strong>Answer:</strong> By reading each car's Battery Management System (BMS) stage. Cars in early Constant Current (CC) mode get peak power, while cars in late Constant Voltage (CV) mode taper down, ensuring total draw never exceeds 180 kW.
        </p>
      </div>
    </div>

    <div class="border-t border-slate-800 pt-3 text-xs text-slate-500 flex justify-between">
      <span>High-Scoring Evaluator Responses for Project Examination</span>
      <span>Viva Defense Preparation</span>
    </div>
  </div>

  <!-- ===================================================================== -->
  <!-- SLIDE 12: CONCLUSION & LIVE DEMONSTRATION                             -->
  <!-- ===================================================================== -->
  <div class="slide justify-between">
    <div class="border-b border-slate-800 pb-3 flex justify-between items-center">
      <div>
        <span class="text-xs font-bold text-cyan-400 uppercase tracking-widest">Conclusion</span>
        <h2 class="text-2xl font-bold text-white mt-0.5">Project Summary & Live Demonstration</h2>
      </div>
      <span class="text-xs text-slate-400 font-mono">Slide 12 / 12</span>
    </div>

    <div class="my-auto max-w-4xl mx-auto space-y-5 text-center">
      <div class="w-16 h-16 rounded-2xl bg-gradient-to-br from-blue-600 to-indigo-700 flex items-center justify-center font-bold text-3xl mx-auto shadow-xl text-white">⚡</div>
      
      <h2 class="text-3xl font-extrabold text-white">
        Thank You for Your Time & Attention!
      </h2>
      <p class="text-sm text-slate-300 max-w-2xl mx-auto leading-relaxed">
        We now invite questions from the panel and are ready to demonstrate the live website and ThingsBoard IoT streaming live on screen.
      </p>

      <div class="flex flex-wrap items-center justify-center gap-4 pt-3">
        <a href="https://omni-transport-14.vercel.app/" target="_blank" class="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-xl text-xs transition-all shadow-lg flex items-center gap-2">
          🌐 Launch Live Web App (https://omni-transport-14.vercel.app/)
        </a>
        <a href="https://github.com/Kartikey12840/Omni_Transport_14" target="_blank" class="px-5 py-2.5 bg-slate-800 hover:bg-slate-700 text-white font-bold rounded-xl text-xs transition-all border border-slate-700 flex items-center gap-2">
          📦 View GitHub Repository
        </a>
      </div>
    </div>

    <div class="border-t border-slate-800 pt-3 text-xs text-slate-500 flex justify-between">
      <span>EV Charging Infrastructure & Smart Grid Management System</span>
      <span>Presentation Concluded • Ready for Q&A</span>
    </div>
  </div>

  <!-- JavaScript Slide Controller -->
  <script>
    let currentSlide = 0;
    const slides = document.querySelectorAll('.slide');
    const totalSlides = slides.length;
    const counter = document.getElementById('slideCounter');
    const progressBar = document.getElementById('progressBar');

    function updateSlide() {{
      slides.forEach((s, idx) => {{
        if (idx === currentSlide) {{
          s.classList.add('active');
        }} else {{
          s.classList.remove('active');
        }}
      }});
      counter.innerText = (currentSlide + 1) + ' / ' + totalSlides;
      progressBar.style.width = (((currentSlide + 1) / totalSlides) * 100) + '%';
    }}

    function nextSlide() {{
      if (currentSlide < totalSlides - 1) {{
        currentSlide++;
        updateSlide();
      }}
    }}

    function prevSlide() {{
      if (currentSlide > 0) {{
        currentSlide--;
        updateSlide();
      }}
    }}

    function toggleFullscreen() {{
      if (!document.fullscreenElement) {{
        document.documentElement.requestFullscreen().catch(() => {{}});
      }} else {{
        if (document.exitFullscreen) {{
          document.exitFullscreen();
        }}
      }}
    }}

    document.addEventListener('keydown', (e) => {{
      if (e.key === 'ArrowRight' || e.key === ' ' || e.key === 'PageDown') {{
        nextSlide();
      }} else if (e.key === 'ArrowLeft' || e.key === 'PageUp') {{
        prevSlide();
      }} else if (e.key === 'f' || e.key === 'F') {{
        toggleFullscreen();
      }}
    }});
  </script>

</body>
</html>"""

    with open("pitch_deck_presentation.html", "w", encoding="utf-8") as f:
        f.write(html_content)
    print("Successfully generated: pitch_deck_presentation.html")

if __name__ == '__main__':
    generate_interactive_html()
