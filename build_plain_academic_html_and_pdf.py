# -*- coding: utf-8 -*-
import os
import subprocess
import base64

def generate_plain_academic_html():
    logo_path = r"c:\Users\karti\Downloads\iert_logo_clean.png"
    if os.path.exists(logo_path):
        with open(logo_path, "rb") as f:
            logo_b64 = "data:image/png;base64," + base64.b64encode(f.read()).decode("utf-8")
    else:
        logo_b64 = ""

    html = f"""<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <title>Canva IERT Mini Project Presentation — Edge AI Smart EV Charging</title>
  <style>
    @page {{
      size: 16in 9in;
      margin: 0;
    }}

    * {{
      box-sizing: border-box;
      margin: 0;
      padding: 0;
    }}

    body {{
      background-color: #F1F5F9;
      color: #0F172A;
      font-family: "Segoe UI", -apple-system, BlinkMacSystemFont, Roboto, Helvetica, Arial, sans-serif;
      margin: 0;
      padding: 0;
      -webkit-print-color-adjust: exact !important;
      print-color-adjust: exact !important;
    }}

    .slide {{
      width: 16in;
      height: 9in;
      page-break-after: always;
      break-after: page;
      position: relative;
      background: #FFFFFF;
      overflow: hidden;
      padding: 38px 52px;
      display: flex;
      flex-direction: column;
      box-sizing: border-box;
    }}

    /* Top Navy Accent Bar */
    .top-navy-bar {{
      position: absolute;
      top: 0;
      left: 0;
      right: 0;
      height: 7px;
      background: #0F2444;
    }}

    /* Header */
    .header {{
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 16px;
      border-bottom: 2px solid #E2E8F0;
      padding-bottom: 12px;
    }}

    .header-left {{
      display: flex;
      flex-direction: column;
      gap: 4px;
    }}

    .badge {{
      display: inline-block;
      align-self: flex-start;
      background: #EEF2FF;
      border: 1px solid #1E3A8A;
      color: #0F2444;
      font-size: 11px;
      font-weight: 700;
      letter-spacing: 0.8px;
      padding: 3px 12px;
      border-radius: 4px;
      text-transform: uppercase;
    }}

    .title {{
      font-size: 26px;
      font-weight: 800;
      color: #0F2444;
      letter-spacing: -0.3px;
    }}

    .header-right {{
      display: flex;
      align-items: center;
      gap: 14px;
    }}

    .header-dept-tag {{
      text-align: right;
      font-size: 11px;
      color: #475569;
      font-weight: 600;
      line-height: 1.3;
    }}

    .header-logo {{
      width: 58px;
      height: 58px;
      object-fit: contain;
    }}

    /* Layout Containers */
    .content-area {{
      flex: 1;
      display: flex;
      gap: 20px;
      align-items: stretch;
      min-height: 0;
    }}

    .card {{
      background: #F8FAFC;
      border: 1.5px solid #CBD5E1;
      border-radius: 8px;
      padding: 20px 24px;
      display: flex;
      flex-direction: column;
      box-shadow: 0 1px 3px rgba(0,0,0,0.03);
    }}

    .card-navy-border {{
      border-color: #1E3A8A;
    }}

    .card-green-border {{
      border-color: #059669;
    }}

    .card-amber-border {{
      border-color: #D97706;
    }}

    .card-blue-border {{
      border-color: #0284C7;
    }}

    .card-red-border {{
      border-color: #DC2626;
    }}

    .card-title {{
      font-size: 15px;
      font-weight: 800;
      color: #0F2444;
      text-transform: uppercase;
      letter-spacing: 0.6px;
      border-bottom: 2px solid #E2E8F0;
      padding-bottom: 8px;
      margin-bottom: 14px;
      display: flex;
      align-items: center;
      gap: 8px;
    }}

    .card-body {{
      flex: 1;
      display: flex;
      flex-direction: column;
      gap: 10px;
    }}

    /* Bullet Items */
    .item-row {{
      display: flex;
      flex-direction: column;
      gap: 2px;
      font-size: 13px;
      line-height: 1.45;
    }}

    .item-heading {{
      font-weight: 700;
      color: #0F2444;
      display: flex;
      align-items: baseline;
      gap: 6px;
    }}

    .item-heading::before {{
      content: "\\25CF";
      color: #0284C7;
      font-size: 10px;
    }}

    .item-text {{
      color: #334155;
      padding-left: 14px;
    }}

    /* Plain Academic Table */
    .table-container {{
      width: 100%;
      border-collapse: collapse;
      font-size: 12px;
      background: #FFFFFF;
      border-radius: 6px;
      overflow: hidden;
      border: 1px solid #CBD5E1;
    }}

    .table-container th {{
      background: #0F2444;
      color: #FFFFFF;
      font-weight: 700;
      text-align: left;
      padding: 10px 14px;
      font-size: 12.5px;
      letter-spacing: 0.3px;
    }}

    .table-container td {{
      padding: 9px 14px;
      border-top: 1px solid #E2E8F0;
      color: #1E293B;
      line-height: 1.35;
    }}

    .table-container tr:nth-child(even) {{
      background: #F8FAFC;
    }}

    .pin-tag {{
      display: inline-block;
      font-family: Consolas, monospace;
      font-weight: 700;
      color: #0F2444;
      background: #EEF2FF;
      border: 1px solid #C7D2FE;
      padding: 2px 7px;
      border-radius: 4px;
    }}

    /* Monospace Console Box */
    .console-box {{
      background: #0F172A;
      color: #38BDF8;
      font-family: Consolas, "Courier New", monospace;
      font-size: 12px;
      line-height: 1.5;
      padding: 16px 20px;
      border-radius: 6px;
      border: 1px solid #334155;
      flex: 1;
      overflow: hidden;
      white-space: pre-wrap;
    }}

    /* Bottom Status Ribbons */
    .bottom-ribbon {{
      margin-top: 14px;
      background: #F1F5F9;
      border: 1px solid #CBD5E1;
      border-radius: 6px;
      padding: 8px 16px;
      font-size: 12px;
      color: #0F2444;
      font-weight: 600;
      display: flex;
      justify-content: space-between;
      align-items: center;
    }}

    .bottom-ribbon a {{
      color: #0284C7;
      text-decoration: none;
      font-weight: 700;
    }}

    /* Title Slide Specifics */
    .title-banner {{
      background: #F1F5F9;
      border: 1.5px solid #1E3A8A;
      border-radius: 8px;
      padding: 14px 24px;
      margin-bottom: 20px;
      display: flex;
      justify-content: space-between;
      align-items: center;
    }}

    .title-dept {{
      font-size: 16px;
      font-weight: 800;
      color: #0F2444;
    }}

    .title-aktu {{
      font-size: 13px;
      color: #0284C7;
      font-weight: 600;
      margin-top: 2px;
    }}
  </style>
</head>
<body>

  <!-- ===================================================================== -->
  <!-- SLIDE 1: TITLE SLIDE (PLAIN ACADEMIC, COLLEGE LOGO, FIT PAGE)        -->
  <!-- ===================================================================== -->
  <div class="slide">
    <div class="top-navy-bar"></div>
    
    <div style="display: flex; justify-content: space-between; align-items: flex-start; margin-top: 10px; margin-bottom: 12px;">
      <div>
        <div class="badge">B.TECH MINI PROJECT PRESENTATION &bull; SESSION 2026-2027</div>
        <div style="font-size: 34px; font-weight: 800; color: #0F2444; margin-top: 8px; letter-spacing: -0.5px; line-height: 1.2;">
          Edge AI Based Smart EV Charging Station Optimizer
        </div>
        <div style="font-size: 18px; font-weight: 700; color: #0284C7; margin-top: 4px;">
          Hardware Prototype with Cloud-Connected Edge AI Control
        </div>
      </div>
      <img src="{logo_b64}" class="header-logo" style="width: 105px; height: 105px;" alt="IERT Logo">
    </div>

    <!-- College Banner -->
    <div class="title-banner">
      <div>
        <div class="title-dept">INSTITUTE OF ENGINEERING AND RURAL TECHNOLOGY (I.E.R.T.), PRAYAGRAJ</div>
        <div class="title-aktu">Department Of Electronics Engineering &bull; Affiliated to Dr. A.P.J. Abdul Kalam Technical University (AKTU), Lucknow</div>
      </div>
      <div style="text-align: right; font-size: 12.5px; font-weight: 700; color: #0F2444;">
        Autonomous IoT Hardware Implementation
      </div>
    </div>

    <!-- Two Full Height Cards -->
    <div class="content-area">
      <!-- Left Card: Students -->
      <div class="card card-navy-border" style="flex: 1;">
        <div class="card-title">Submitted By (Project Team)</div>
        <div class="card-body" style="gap: 16px; justify-content: center;">
          <div style="background: #FFFFFF; border: 1px solid #CBD5E1; border-radius: 6px; padding: 12px 16px;">
            <div style="font-size: 15px; font-weight: 800; color: #0F2444;">Kartikey Patel</div>
            <div style="font-size: 12.5px; color: #475569; font-weight: 600;">University Roll No: <span style="color: #0F2444; font-family: monospace; font-weight: 700;">2401100300033</span></div>
          </div>
          <div style="background: #FFFFFF; border: 1px solid #CBD5E1; border-radius: 6px; padding: 12px 16px;">
            <div style="font-size: 15px; font-weight: 800; color: #0F2444;">Rishabh Dubey</div>
            <div style="font-size: 12.5px; color: #475569; font-weight: 600;">University Roll No: <span style="color: #0F2444; font-family: monospace; font-weight: 700;">2401100300046</span></div>
          </div>
          <div style="background: #FFFFFF; border: 1px solid #CBD5E1; border-radius: 6px; padding: 12px 16px;">
            <div style="font-size: 15px; font-weight: 800; color: #0F2444;">Chandrashekhar Pandey</div>
            <div style="font-size: 12.5px; color: #475569; font-weight: 600;">University Roll No: <span style="color: #0F2444; font-family: monospace; font-weight: 700;">2401100300028</span></div>
          </div>
        </div>
      </div>

      <!-- Right Card: Guide -->
      <div class="card card-navy-border" style="flex: 1;">
        <div class="card-title">Under The Guidance Of</div>
        <div class="card-body" style="justify-content: center; gap: 14px;">
          <div style="background: #FFFFFF; border: 1.5px solid #1E3A8A; border-radius: 6px; padding: 16px 20px;">
            <div style="font-size: 20px; font-weight: 800; color: #0F2444;">DR. C.P. SINGH</div>
            <div style="font-size: 13.5px; font-weight: 600; color: #0284C7; margin-top: 4px;">Department of Electronics Engineering</div>
            <div style="font-size: 12.5px; color: #475569; margin-top: 2px;">Institute of Engineering and Rural Technology, Prayagraj</div>
          </div>
          <div style="background: #EEF2FF; border: 1px solid #C7D2FE; border-radius: 6px; padding: 12px 16px; font-size: 12.5px; color: #1E3A8A; line-height: 1.5;">
            &bull; Physical Prototype Tested on ESP32 Microcontroller<br>
            &bull; Live Cloud IoT Digital Twin Validated on ThingsBoard & Vercel<br>
            &bull; Ready for Final Academic Viva Voce Defense
          </div>
        </div>
      </div>
    </div>

    <!-- Bottom URL Bar -->
    <div class="bottom-ribbon">
      <div>Live Deployed Operations Twin: <a href="https://omni-transport-14.vercel.app/" target="_blank">https://omni-transport-14.vercel.app/</a></div>
      <div>Department of Electronics Engineering &bull; I.E.R.T. Prayagraj</div>
    </div>
  </div>

  <!-- ===================================================================== -->
  <!-- SLIDE 2: 1. INTRODUCTION & PROBLEM STATEMENT                         -->
  <!-- ===================================================================== -->
  <div class="slide">
    <div class="top-navy-bar"></div>
    <div class="header">
      <div class="header-left">
        <div class="badge">Problem Context &amp; Motivation</div>
        <div class="title">1. Introduction &amp; The EV Grid Crisis</div>
      </div>
      <div class="header-right">
        <div class="header-dept-tag">I.E.R.T. PRAYAGRAJ<br>ELECTRONICS ENGG.</div>
        <img src="{logo_b64}" class="header-logo" alt="IERT Logo">
      </div>
    </div>

    <div class="content-area">
      <!-- 4 Full Height Grid Cards -->
      <div class="card card-red-border" style="flex: 1;">
        <div style="font-size: 32px; font-weight: 900; color: #DC2626; margin-bottom: 6px;">01</div>
        <div class="card-title" style="color: #DC2626; font-size: 14px;">Peak Demand Surges</div>
        <div class="card-body">
          <p style="font-size: 13px; color: #334155; line-height: 1.5;">
            Uncoordinated simultaneous 16A-32A EV charging causes massive localized power spikes during evening return hours, severely overloading neighborhood distribution transformers.
          </p>
          <div style="margin-top: auto; background: #FEF2F2; border: 1px solid #FECACA; border-radius: 4px; padding: 8px 10px; font-size: 12px; color: #991B1B; font-weight: 600;">
            Impact: Voltage sags, frequency deviations, and brownouts.
          </div>
        </div>
      </div>

      <div class="card card-amber-border" style="flex: 1;">
        <div style="font-size: 32px; font-weight: 900; color: #D97706; margin-bottom: 6px;">02</div>
        <div class="card-title" style="color: #D97706; font-size: 14px;">Thermal Overload</div>
        <div class="card-body">
          <p style="font-size: 13px; color: #334155; line-height: 1.5;">
            Sustained high-current draws cause core magnetic saturation, transformer winding insulation degradation, and hazardous thermal runaway across charging connectors.
          </p>
          <div style="margin-top: auto; background: #FFFBEB; border: 1px solid #FDE68A; border-radius: 4px; padding: 8px 10px; font-size: 12px; color: #92400E; font-weight: 600;">
            Impact: Equipment burnout and fire hazard.
          </div>
        </div>
      </div>

      <div class="card card-blue-border" style="flex: 1;">
        <div style="font-size: 32px; font-weight: 900; color: #0284C7; margin-bottom: 6px;">03</div>
        <div class="card-title" style="color: #0284C7; font-size: 14px;">Cloud Latency Gap</div>
        <div class="card-body">
          <p style="font-size: 13px; color: #334155; line-height: 1.5;">
            Cloud-only optimization platforms suffer from 1-2 second network round-trip latency and fail completely during internet dropouts. Electrical grid faults require sub-20ms intervention.
          </p>
          <div style="margin-top: auto; background: #F0F9FF; border: 1px solid #BAE6FD; border-radius: 4px; padding: 8px 10px; font-size: 12px; color: #075985; font-weight: 600;">
            Impact: Slow reaction cannot prevent breaker trips.
          </div>
        </div>
      </div>

      <div class="card card-green-border" style="flex: 1;">
        <div style="font-size: 32px; font-weight: 900; color: #059669; margin-bottom: 6px;">04</div>
        <div class="card-title" style="color: #059669; font-size: 14px;">Edge AI Autonomy</div>
        <div class="card-body">
          <p style="font-size: 13px; color: #334155; line-height: 1.5;">
            Local on-device machine learning executes in under 0.85 ms directly on the ESP32 microcontroller, providing 100% offline circuit protection with zero continuous streaming costs.
          </p>
          <div style="margin-top: auto; background: #ECFDF5; border: 1px solid #A7F3D0; border-radius: 4px; padding: 8px 10px; font-size: 12px; color: #065F46; font-weight: 600;">
            Impact: Instantaneous safety &amp; deterministic control.
          </div>
        </div>
      </div>
    </div>

    <div class="bottom-ribbon">
      <div>Core Solution: Moving critical safety and optimization intelligence from remote cloud servers to local Edge microcontrollers.</div>
      <div>B.Tech Mini Project &bull; Session 2026-2027</div>
    </div>
  </div>

  <!-- ===================================================================== -->
  <!-- SLIDE 3: 2. OBJECTIVES & OPERATING MODES                              -->
  <!-- ===================================================================== -->
  <div class="slide">
    <div class="top-navy-bar"></div>
    <div class="header">
      <div class="header-left">
        <div class="badge">Project Scope &amp; Methodology</div>
        <div class="title">2. Objectives &amp; System Operating Modes</div>
      </div>
      <div class="header-right">
        <div class="header-dept-tag">I.E.R.T. PRAYAGRAJ<br>ELECTRONICS ENGG.</div>
        <img src="{logo_b64}" class="header-logo" alt="IERT Logo">
      </div>
    </div>

    <div class="content-area">
      <!-- Left: Objectives -->
      <div class="card card-navy-border" style="flex: 1;">
        <div class="card-title">Core Project Objectives</div>
        <div class="card-body" style="gap: 14px;">
          <div class="item-row">
            <div class="item-heading">Physical Hardware Prototype</div>
            <div class="item-text">Design and construct an autonomous smart EV charging controller using an ESP32 microcontroller and industrial relay contactor.</div>
          </div>
          <div class="item-row">
            <div class="item-heading">Multi-Sensor Telemetry Acquisition</div>
            <div class="item-text">Continuously monitor real-time AC grid line voltage (0-250V), EV load current (0-32A), and connector thermal runaway (0-50&deg;C).</div>
          </div>
          <div class="item-row">
            <div class="item-heading">On-Device TinyML Inference</div>
            <div class="item-text">Execute lightweight transpiled machine learning models locally on the ESP32 in under 0.85 ms with zero cloud dependency.</div>
          </div>
          <div class="item-row">
            <div class="item-heading">Deterministic IoT Cloud Streaming</div>
            <div class="item-text">Publish 5-second deterministic MQTT payloads over TCP port 1883 to ThingsBoard Cloud while supporting remote RPC commands.</div>
          </div>
          <div class="item-row">
            <div class="item-heading">100% Offline Fail-Safe Operation</div>
            <div class="item-text">Maintain uninterrupted closed-loop overcurrent and thermal protection even during complete internet or server blackouts.</div>
          </div>
        </div>
      </div>

      <!-- Right: Modes -->
      <div class="card card-green-border" style="flex: 1;">
        <div class="card-title">5 Autonomous Operating Modes</div>
        <div class="card-body" style="gap: 14px;">
          <div class="item-row">
            <div class="item-heading">01. Monitoring Mode (Standby / Free)</div>
            <div class="item-text">System scans sensor inputs every 100ms, streams telemetry every 5s, and signals ready state with solid Green LED.</div>
          </div>
          <div class="item-row">
            <div class="item-heading">02. Smart Optimization Mode (Active)</div>
            <div class="item-text">Edge AI dynamically evaluates transformer headroom and vehicle priority: commands Allow (100%), Throttle (50%), or Defer (0%).</div>
          </div>
          <div class="item-row">
            <div class="item-heading">03. Manual Cloud Override Mode</div>
            <div class="item-text">Authorized station operators can force contactor states via ThingsBoard Cloud dashboard switches during maintenance.</div>
          </div>
          <div class="item-row">
            <div class="item-heading">04. Alarm &amp; Emergency Trip Mode</div>
            <div class="item-text">Instant de-energization (&lt;20 ms) triggered whenever load current exceeds 16A or connector temperature exceeds 45&deg;C.</div>
          </div>
          <div class="item-row">
            <div class="item-heading">05. Safe Recovery Mode</div>
            <div class="item-text">Verifies thermal stabilization below safety hysteresis threshold (38&deg;C) before allowing automatic or operator-initiated restart.</div>
          </div>
        </div>
      </div>
    </div>

    <div class="bottom-ribbon">
      <div>System Architecture: Deterministic FreeRTOS Task Scheduling on ESP32 Xtensa Dual-Core 240MHz.</div>
      <div>Department of Electronics Engineering &bull; I.E.R.T. Prayagraj</div>
    </div>
  </div>

  <!-- ===================================================================== -->
  <!-- SLIDE 4: 3. SYSTEM ARCHITECTURE & DATA PIPELINE                       -->
  <!-- ===================================================================== -->
  <div class="slide">
    <div class="top-navy-bar"></div>
    <div class="header">
      <div class="header-left">
        <div class="badge">Hardware &amp; Software Integration</div>
        <div class="title">3. System Architecture &amp; 4-Stage Data Pipeline</div>
      </div>
      <div class="header-right">
        <div class="header-dept-tag">I.E.R.T. PRAYAGRAJ<br>ELECTRONICS ENGG.</div>
        <img src="{logo_b64}" class="header-logo" alt="IERT Logo">
      </div>
    </div>

    <div class="content-area">
      <!-- Stage 1 -->
      <div class="card card-blue-border" style="flex: 1;">
        <div class="card-title" style="color: #0284C7; font-size: 13.5px;">Stage 1: Sensing</div>
        <div class="card-body" style="gap: 10px;">
          <div class="item-row">
            <div class="item-heading">Grid Voltage (Pin D34)</div>
            <div class="item-text">ADC1 channel 6 reads 12-bit analog voltage simulating 0-250V AC.</div>
          </div>
          <div class="item-row">
            <div class="item-heading">Load Current (Pin D35)</div>
            <div class="item-text">ADC1 channel 7 reads 12-bit analog current simulating 0-32A RMS.</div>
          </div>
          <div class="item-row">
            <div class="item-heading">Thermal Sensor (Pin D15)</div>
            <div class="item-text">DHT11 digital probe tracking connector temperature (0-50&deg;C).</div>
          </div>
          <div class="item-row">
            <div class="item-heading">Session Buttons (D32/D33)</div>
            <div class="item-text">Start / Stop inputs with 50ms software debounce rejection.</div>
          </div>
        </div>
      </div>

      <!-- Stage 2 -->
      <div class="card card-green-border" style="flex: 1;">
        <div class="card-title" style="color: #059669; font-size: 13.5px;">Stage 2: Edge AI</div>
        <div class="card-body" style="gap: 10px;">
          <div class="item-row">
            <div class="item-heading">6-Feature Input Vector</div>
            <div class="item-text">Hour, DayOfWeek, Temp, Voltage, HistLoad, QueuedEVs.</div>
          </div>
          <div class="item-row">
            <div class="item-heading">Logistic Arrival Predictor</div>
            <div class="item-text">Predicts real-time probability P(Arrival) of queue arrival.</div>
          </div>
          <div class="item-row">
            <div class="item-heading">Decision Tree Regressor</div>
            <div class="item-text">Transpiled to native C++; estimates duration in &lt;0.85 ms.</div>
          </div>
          <div class="item-row">
            <div class="item-heading">Rush-Hour Scaling Factor</div>
            <div class="item-text">Applies dynamic 1.35x multiplier during morning/evening peaks.</div>
          </div>
        </div>
      </div>

      <!-- Stage 3 -->
      <div class="card card-amber-border" style="flex: 1;">
        <div class="card-title" style="color: #D97706; font-size: 13.5px;">Stage 3: Actuation</div>
        <div class="card-body" style="gap: 10px;">
          <div class="item-row">
            <div class="item-heading">5V Relay Contactor (D26)</div>
            <div class="item-text">Active-LOW isolated via PC817 optocoupler against flyback spikes.</div>
          </div>
          <div class="item-row">
            <div class="item-heading">50% PWM Duty Throttling</div>
            <div class="item-text">Toggles 1s ON / 1s OFF to shed 50% load without disconnecting.</div>
          </div>
          <div class="item-row">
            <div class="item-heading">Green LED (Pin D18)</div>
            <div class="item-text">Solid ON indicates Station Free / 100% Full Power Allow.</div>
          </div>
          <div class="item-row">
            <div class="item-heading">Red LED (Pin D21)</div>
            <div class="item-text">500ms Blink = Throttle; Solid ON = Emergency Thermal Trip.</div>
          </div>
        </div>
      </div>

      <!-- Stage 4 -->
      <div class="card card-navy-border" style="flex: 1;">
        <div class="card-title" style="color: #0F2444; font-size: 13.5px;">Stage 4: Cloud IoT</div>
        <div class="card-body" style="gap: 10px;">
          <div class="item-row">
            <div class="item-heading">ThingsBoard Cloud Broker</div>
            <div class="item-text">Central IoT server streaming live line voltage, current, and state.</div>
          </div>
          <div class="item-row">
            <div class="item-heading">Deterministic 5s MQTT</div>
            <div class="item-text">Lightweight JSON payloads published over TCP port 1883.</div>
          </div>
          <div class="item-row">
            <div class="item-heading">Bi-Directional Cloud RPC</div>
            <div class="item-text">Subscribes to remote breaker trip commands from web dashboard.</div>
          </div>
          <div class="item-row">
            <div class="item-heading">Live Web Operations Twin</div>
            <div class="item-text">Full responsive dashboard at https://omni-transport-14.vercel.app/</div>
          </div>
        </div>
      </div>
    </div>

    <!-- Bottom Data Pipeline Flow Banner -->
    <div class="bottom-ribbon" style="background: #EEF2FF; border-color: #1E3A8A; font-weight: 700;">
      <div>Closed-Loop Pipeline: Multi-Sensors &rarr; ESP32 Edge AI (&lt;0.85 ms) &rarr; Optocoupled Contactor &amp; LEDs &rarr; ThingsBoard MQTT (5s)</div>
      <div>100% Offline Autonomy Preserved</div>
    </div>
  </div>

  <!-- ===================================================================== -->
  <!-- SLIDE 5: 4. HARDWARE & SOFTWARE SPECIFICATIONS                       -->
  <!-- ===================================================================== -->
  <div class="slide">
    <div class="top-navy-bar"></div>
    <div class="header">
      <div class="header-left">
        <div class="badge">Technical Stack &amp; Standards</div>
        <div class="title">4. Hardware &amp; Software Specifications</div>
      </div>
      <div class="header-right">
        <div class="header-dept-tag">I.E.R.T. PRAYAGRAJ<br>ELECTRONICS ENGG.</div>
        <img src="{logo_b64}" class="header-logo" alt="IERT Logo">
      </div>
    </div>

    <div class="content-area">
      <!-- Hardware Card -->
      <div class="card card-navy-border" style="flex: 1;">
        <div class="card-title">Hardware Components &amp; Circuit Engineering</div>
        <div class="card-body" style="gap: 12px;">
          <div class="item-row">
            <div class="item-heading">ESP32 DevKit V1 Microcontroller</div>
            <div class="item-text">Dual-Core Xtensa 32-bit LX6 @ 240MHz, 520KB SRAM, 4MB Flash, onboard 2.4GHz Wi-Fi (802.11 b/g/n) and Bluetooth v4.2 BR/EDR and BLE.</div>
          </div>
          <div class="item-row">
            <div class="item-heading">Dedicated ADC1 Sensor Channels</div>
            <div class="item-text">Pins D34 (Voltage) and D35 (Current) routed exclusively to ADC1 SAR controller, completely eliminating ESP32 WiFi radio RF interference.</div>
          </div>
          <div class="item-row">
            <div class="item-heading">5V Single-Channel Relay Contactor Module</div>
            <div class="item-text">Active-LOW galvanic optocoupler (PC817) provides 5000Vrms isolation, safely quenching inductive coil back-EMF flyback spikes.</div>
          </div>
          <div class="item-row">
            <div class="item-heading">DHT11 Digital Thermal Sensor</div>
            <div class="item-text">Calibrated digital single-bus protocol (Pin D15) monitoring connector thermal conditions with 1&deg;C resolution (0&deg;C to 50&deg;C range).</div>
          </div>
          <div class="item-row">
            <div class="item-heading">Dual LED Indicators &amp; Tactile Push Buttons</div>
            <div class="item-text">Green (D18 Allow) and Red (D21 Throttle/Trip) LEDs; Start (D32) and Stop (D33) push buttons with 50ms software debounce rejection.</div>
          </div>
        </div>
      </div>

      <!-- Software Card -->
      <div class="card card-blue-border" style="flex: 1;">
        <div class="card-title">Software Stack &amp; Network Protocols</div>
        <div class="card-body" style="gap: 12px;">
          <div class="item-row">
            <div class="item-heading">VS Code + PlatformIO IDE</div>
            <div class="item-text">Embedded C++ firmware development with deterministic build flags, FreeRTOS core libraries, and 115200 baud serial monitor integration.</div>
          </div>
          <div class="item-row">
            <div class="item-heading">PubSubClient MQTT Library</div>
            <div class="item-text">High-efficiency, lightweight MQTT client publishing 5-second telemetry payloads to ThingsBoard Cloud broker over TCP port 1883.</div>
          </div>
          <div class="item-row">
            <div class="item-heading">Adafruit DHT Sensor Library</div>
            <div class="item-text">Single-wire digital protocol reader calibrated for precise real-time connector temperature acquisition and runaway trip thresholding.</div>
          </div>
          <div class="item-row">
            <div class="item-heading">ThingsBoard Community IoT Cloud</div>
            <div class="item-text">Enterprise IoT platform hosting interactive live gauges, historical time-series curves, device telemetry logs, and bi-directional RPC commands.</div>
          </div>
          <div class="item-row">
            <div class="item-heading">Live Web Operations Portal</div>
            <div class="item-text">Deployed at https://omni-transport-14.vercel.app/ featuring 6 operational modules: Interactive Map, Dynamic Balancer, and BSS Rack.</div>
          </div>
        </div>
      </div>
    </div>

    <div class="bottom-ribbon">
      <div>Hardware Validation: Zero memory leaks, non-blocking millis() scheduler, and &lt;20ms relay actuation latency.</div>
      <div>Department of Electronics Engineering &bull; I.E.R.T. Prayagraj</div>
    </div>
  </div>

  <!-- ===================================================================== -->
  <!-- SLIDE 6: 5. GPIO PIN MAPPING TABLE                                   -->
  <!-- ===================================================================== -->
  <div class="slide">
    <div class="top-navy-bar"></div>
    <div class="header">
      <div class="header-left">
        <div class="badge">Circuit Interfacing &amp; Wiring</div>
        <div class="title">5. Methodology &amp; GPIO Circuit Pin Mapping</div>
      </div>
      <div class="header-right">
        <div class="header-dept-tag">I.E.R.T. PRAYAGRAJ<br>ELECTRONICS ENGG.</div>
        <img src="{logo_b64}" class="header-logo" alt="IERT Logo">
      </div>
    </div>

    <div class="content-area" style="flex-direction: column;">
      <!-- Complete Pinout Table -->
      <table class="table-container">
        <thead>
          <tr>
            <th style="width: 14%;">ESP32 Pin</th>
            <th style="width: 24%;">Component / Signal</th>
            <th style="width: 26%;">Electrical Specification</th>
            <th style="width: 36%;">Functional Role in Smart EV Optimizer</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td><span class="pin-tag">GPIO 26</span></td>
            <td><strong>5V Relay Contactor</strong></td>
            <td>Active-LOW, Optocoupled PC817</td>
            <td>Main power contactor; isolates EV charger on overcurrent/thermal fault</td>
          </tr>
          <tr>
            <td><span class="pin-tag">GPIO 32</span></td>
            <td><strong>Start Push Button</strong></td>
            <td>INPUT_PULLUP, 50ms Debounce</td>
            <td>Initiates EV charging session on physical user press</td>
          </tr>
          <tr>
            <td><span class="pin-tag">GPIO 33</span></td>
            <td><strong>Stop Push Button</strong></td>
            <td>INPUT_PULLUP, 50ms Debounce</td>
            <td>Safely terminates session; opens relay before cable plugout</td>
          </tr>
          <tr>
            <td><span class="pin-tag">GPIO 34</span></td>
            <td><strong>Voltage Potentiometer</strong></td>
            <td>ADC1_CH6 (12-bit, 0-3.3V)</td>
            <td>Simulates AC grid line voltage (0.0V - 250.0V AC)</td>
          </tr>
          <tr>
            <td><span class="pin-tag">GPIO 35</span></td>
            <td><strong>Current Potentiometer</strong></td>
            <td>ADC1_CH7 (12-bit, 0-3.3V)</td>
            <td>Simulates EV load draw current (0.0A - 32.0A RMS)</td>
          </tr>
          <tr>
            <td><span class="pin-tag">GPIO 15</span></td>
            <td><strong>DHT11 Thermal Sensor</strong></td>
            <td>Single-Wire Digital Protocol</td>
            <td>Monitors connector thermal runaway (0&deg;C - 50&deg;C range)</td>
          </tr>
          <tr>
            <td><span class="pin-tag">GPIO 18</span></td>
            <td><strong>Green Status LED</strong></td>
            <td>Active-HIGH Digital Output</td>
            <td>Station Ready / Normal 100% Allow state indicator</td>
          </tr>
          <tr>
            <td><span class="pin-tag">GPIO 21</span></td>
            <td><strong>Red Status LED</strong></td>
            <td>Active-HIGH Digital Output</td>
            <td>Blinking = 50% PWM Throttle; Solid = Emergency Thermal Trip</td>
          </tr>
        </tbody>
      </table>

      <!-- 3 Key Circuit Principles -->
      <div style="display: flex; gap: 16px; margin-top: 14px;">
        <div class="card card-blue-border" style="flex: 1; padding: 12px 16px;">
          <div style="font-weight: 800; color: #0284C7; font-size: 13px; margin-bottom: 4px;">ADC1 Noise Immunity</div>
          <p style="font-size: 12px; color: #334155; line-height: 1.4;">
            Pins D34 &amp; D35 reside exclusively on ADC1, completely immune to WiFi transmitter RF lockup bugs present on ADC2.
          </p>
        </div>
        <div class="card card-amber-border" style="flex: 1; padding: 12px 16px;">
          <div style="font-weight: 800; color: #D97706; font-size: 13px; margin-bottom: 4px;">Galvanic Isolation</div>
          <p style="font-size: 12px; color: #334155; line-height: 1.4;">
            Onboard PC817 optocoupler isolates delicate 3.3V ESP32 GPIO logic from high-current 5V inductive relay coil spikes.
          </p>
        </div>
        <div class="card card-green-border" style="flex: 1; padding: 12px 16px;">
          <div style="font-weight: 800; color: #059669; font-size: 13px; margin-bottom: 4px;">Non-Blocking Execution</div>
          <p style="font-size: 12px; color: #334155; line-height: 1.4;">
            Firmware built with zero delay() calls; non-blocking millis() timing guarantees safety loops execute every 10 milliseconds.
          </p>
        </div>
      </div>
    </div>

    <div class="bottom-ribbon">
      <div>Pin Configuration Verified: Direct breadboard wiring with pull-up resistors and flyback diode protection.</div>
      <div>Department of Electronics Engineering &bull; I.E.R.T. Prayagraj</div>
    </div>
  </div>

  <!-- ===================================================================== -->
  <!-- SLIDE 7: 6. ON-DEVICE EDGE AI & OPTIMIZATION ENGINE                   -->
  <!-- ===================================================================== -->
  <div class="slide">
    <div class="top-navy-bar"></div>
    <div class="header">
      <div class="header-left">
        <div class="badge">Machine Learning &amp; Control Theory</div>
        <div class="title">6. On-Device Edge AI &amp; Optimization Engine</div>
      </div>
      <div class="header-right">
        <div class="header-dept-tag">I.E.R.T. PRAYAGRAJ<br>ELECTRONICS ENGG.</div>
        <img src="{logo_b64}" class="header-logo" alt="IERT Logo">
      </div>
    </div>

    <div class="content-area">
      <!-- TinyML Models -->
      <div class="card card-navy-border" style="flex: 1;">
        <div class="card-title">TinyML Models &amp; Inference Engine</div>
        <div class="card-body" style="gap: 14px;">
          <div class="item-row">
            <div class="item-heading">Transpiled Logistic Regression</div>
            <div class="item-text">
              Evaluates a 6-feature input state vector (Hour, DayOfWeek, AmbientTemp, GridVoltage, HistLoad, QueuedEVs) to predict vehicle arrival probability P(Arrival) in real time without dynamic heap allocation.
            </div>
          </div>
          <div class="item-row">
            <div class="item-heading">Commute Rush-Hour Scaling Factor</div>
            <div class="item-text">
              Applies a dynamic 1.35x scaling factor during weekday morning (08:00-10:00) and evening (17:00-20:00) peak rush hours to prioritize high-demand charging sessions.
            </div>
          </div>
          <div class="item-row">
            <div class="item-heading">Decision Tree Duration Regressor</div>
            <div class="item-text">
              Transpiled directly into native C++ code running inside the ESP32. Estimates remaining charging session duration in under 0.85 ms with deterministic sub-millisecond execution.
            </div>
          </div>
          <div class="item-row">
            <div class="item-heading">Zero Cloud Streaming Overhead</div>
            <div class="item-text">
              Inference is calculated locally on the microcontroller, saving continuous API costs and ensuring 100% availability during network dropouts.
            </div>
          </div>
        </div>
      </div>

      <!-- Load Balancing Logic -->
      <div class="card card-green-border" style="flex: 1;">
        <div class="card-title">Three-Way Dynamic Load Balancing Logic</div>
        <div class="card-body" style="gap: 14px;">
          <div class="item-row">
            <div class="item-heading" style="color: #059669;">ALLOW (100% Full Power)</div>
            <div class="item-text">
              <strong>Condition:</strong> Current &lt; 16.0A and Connector Temp &lt; 45.0&deg;C.<br>
              <strong>Actuation:</strong> Contactor relay remains 100% closed; Green LED solid ON.<br>
              <strong>Result:</strong> Nominal charging rate when substation capacity headroom is available.
            </div>
          </div>
          <div class="item-row">
            <div class="item-heading" style="color: #D97706;">THROTTLE (50% PWM Duty Cycle)</div>
            <div class="item-text">
              <strong>Condition:</strong> Current &gt; 16.0A or station load exceeds transformer cap.<br>
              <strong>Actuation:</strong> Contactor toggles at 50% PWM (1s ON, 1s OFF); Red LED blinks.<br>
              <strong>Result:</strong> Sheds 50% load without abruptly disconnecting the vehicle.
            </div>
          </div>
          <div class="item-row">
            <div class="item-heading" style="color: #DC2626;">DEFER (0% Emergency Thermal Cutoff)</div>
            <div class="item-text">
              <strong>Condition:</strong> DHT11 Connector Temperature &gt; 45.0&deg;C.<br>
              <strong>Actuation:</strong> Contactor de-energizes instantly (&lt;20 ms); Red LED solid ON.<br>
              <strong>Result:</strong> Complete electrical isolation protecting charging pins from thermal runaway.
            </div>
          </div>
        </div>
      </div>
    </div>

    <div class="bottom-ribbon">
      <div>Optimization Benchmark: 0.82 ms average inference time, 4.2 KB static memory footprint on ESP32 SRAM.</div>
      <div>Department of Electronics Engineering &bull; I.E.R.T. Prayagraj</div>
    </div>
  </div>

  <!-- ===================================================================== -->
  <!-- SLIDE 8: 7. HARDWARE TESTING & LIVE DEMONSTRATION                    -->
  <!-- ===================================================================== -->
  <div class="slide">
    <div class="top-navy-bar"></div>
    <div class="header">
      <div class="header-left">
        <div class="badge">Experimental Validation &amp; Results</div>
        <div class="title">7. Hardware Testing &amp; Live Demonstration Results</div>
      </div>
      <div class="header-right">
        <div class="header-dept-tag">I.E.R.T. PRAYAGRAJ<br>ELECTRONICS ENGG.</div>
        <img src="{logo_b64}" class="header-logo" alt="IERT Logo">
      </div>
    </div>

    <div class="content-area">
      <!-- 5 Verified States (Left) -->
      <div class="card card-navy-border" style="flex: 1.15;">
        <div class="card-title">5 Verified Hardware Operating States</div>
        <div class="card-body" style="gap: 12px;">
          <div class="item-row">
            <div class="item-heading">1. Idle Standby (FREE State)</div>
            <div class="item-text">ESP32 powers on and connects to WiFi. Green LED solid ON, Relay contactor OFF (0A draw). ThingsBoard displays bay status as 'FREE'.</div>
          </div>
          <div class="item-row">
            <div class="item-heading">2. Session Start (Button 1 Pressed)</div>
            <div class="item-text">User presses Start Button (D32). Debounce filters mechanical contact bounce. Relay clicks ON, Green LED stays ON, state = 'CHARGING', live power is computed (P = V &times; I).</div>
          </div>
          <div class="item-row">
            <div class="item-heading">3. Overcurrent Throttle (>16A Simulated)</div>
            <div class="item-text">Current potentiometer adjusted above 16.0A. System enters 'THROTTLE' state: Red LED blinks every 500ms, relay begins 50% PWM duty cycling (1s ON, 1s OFF).</div>
          </div>
          <div class="item-row">
            <div class="item-heading">4. Thermal Cutoff (>45&deg;C Runaway)</div>
            <div class="item-text">Temperature exceeds 45.0&deg;C. Relay instantly de-energizes in &lt;20 ms (0% power), Red LED latches solid, state transitions to 'DEFER'.</div>
          </div>
          <div class="item-row">
            <div class="item-heading">5. Session Stop (Button 2 Pressed)</div>
            <div class="item-text">User presses Stop Button (D33). Relay de-energizes safely and station resets to 'FREE'.</div>
          </div>
        </div>
      </div>

      <!-- Live Serial Console (Right) -->
      <div class="card card-blue-border" style="flex: 0.85;">
        <div class="card-title" style="color: #0284C7;">Live COM5 Serial Console (115200 Baud)</div>
        <div class="card-body">
          <div class="console-box">[COM5 @ 115200 Baud]
WiFi: CONNECTED (IP: 192.168.1.10)
ThingsBoard MQTT: CONNECTED
------------------------------
Bay: BAY 1 | Status: CHARGING
Voltage: 230.5 V
Current: 12.4 A
Active Power: 2,858.2 W
Connector Temp: 24.6 deg C
P(Arrival): 0.62 | Rem: 190 min
Relay Contactor: ACTIVE (100%)
MQTT Publish: SUCCESS (5s)
------------------------------
>> Overcurrent Simulated (>16A)
>> Relay Duty Cycle: 50% PWM
>> Red LED: BLINKING (500ms)
>> Load Decision: THROTTLE
------------------------------
>> Emergency Stop Triggered
>> Relay Isolated in 14.8 ms</div>
        </div>
      </div>
    </div>

    <div class="bottom-ribbon">
      <div>Hardware Prototype Status: 100% Operational &bull; Verified on COM5 serial monitor &amp; ThingsBoard Cloud.</div>
      <div>Department of Electronics Engineering &bull; I.E.R.T. Prayagraj</div>
    </div>
  </div>

  <!-- ===================================================================== -->
  <!-- SLIDE 9: 8. FUTURE GOALS (11 PROJECT POINTS ROADMAP)                 -->
  <!-- ===================================================================== -->
  <div class="slide">
    <div class="top-navy-bar"></div>
    <div class="header">
      <div class="header-left">
        <div class="badge">Expansion Roadmap &bull; 11 Core Points</div>
        <div class="title">8. Future Goals &amp; System Expansion Roadmap</div>
      </div>
      <div class="header-right">
        <div class="header-dept-tag">I.E.R.T. PRAYAGRAJ<br>ELECTRONICS ENGG.</div>
        <img src="{logo_b64}" class="header-logo" alt="IERT Logo">
      </div>
    </div>

    <div class="content-area">
      <!-- Column 1: Multi-Car -->
      <div class="card card-navy-border" style="flex: 1;">
        <div class="card-title" style="color: #0F2444; font-size: 13.5px;">1. Multi-Car Power Distribution</div>
        <div class="card-body" style="gap: 12px;">
          <div class="item-row">
            <div class="item-heading">Multiple Cars at Station</div>
            <div class="item-text">Scale the prototype from 1 bay to an 8-bay commercial charging plaza with multi-channel contactor control.</div>
          </div>
          <div class="item-row">
            <div class="item-heading">Dynamic Power Sharing</div>
            <div class="item-text">Intelligently allocate substation power across all plugged-in vehicles based on battery State of Charge (SoC).</div>
          </div>
          <div class="item-row">
            <div class="item-heading">Transformer Capacity Cap</div>
            <div class="item-text">Enforce strict maxStationLoadW ceiling so the station never exceeds local distribution transformer kVA limits.</div>
          </div>
          <div class="item-row">
            <div class="item-heading">Peak Demand Management</div>
            <div class="item-text">Shift high-power fast charging away from busy evening commute rush hours into midnight off-peak windows.</div>
          </div>
        </div>
      </div>

      <!-- Column 2: BSS & ESS -->
      <div class="card card-green-border" style="flex: 1;">
        <div class="card-title" style="color: #059669; font-size: 13.5px;">2. Battery Swapping &amp; ESS Buffer</div>
        <div class="card-body" style="gap: 12px;">
          <div class="item-row">
            <div class="item-heading">Hybrid Station Concept</div>
            <div class="item-text">Allow users to either plug-in charge their EVs (20-40 min) or swap depleted battery packs in under 2 minutes.</div>
          </div>
          <div class="item-row">
            <div class="item-heading">Battery State Tracking</div>
            <div class="item-text">Automated cabinet monitoring 20 battery slots: Charged, Partially Charged, and Discharged states.</div>
          </div>
          <div class="item-row">
            <div class="item-heading">Swapped Bank as Grid ESS Buffer</div>
            <div class="item-text">Recharge packs during cheap midnight hours; during evening peak hours, discharge the battery cabinet into EV chargers!</div>
          </div>
          <div class="item-row">
            <div class="item-heading">Commercial Fleet Turnaround</div>
            <div class="item-text">Eliminates charging downtime for commercial delivery 2-wheelers and 3-wheelers.</div>
          </div>
        </div>
      </div>

      <!-- Column 3: Driver App & Hardware -->
      <div class="card card-amber-border" style="flex: 1;">
        <div class="card-title" style="color: #D97706; font-size: 13.5px;">3. Driver App &amp; Hardware Upgrade</div>
        <div class="card-body" style="gap: 12px;">
          <div class="item-row">
            <div class="item-heading">Smart Station Finder Mobile App</div>
            <div class="item-text">Guides drivers to stations with the shortest queues and lowest wait times using real-time GPS telemetry.</div>
          </div>
          <div class="item-row">
            <div class="item-heading">Predictive Battery Probability</div>
            <div class="item-text">Displays live probability of finding a fully charged battery (e.g., '94% swap confidence').</div>
          </div>
          <div class="item-row">
            <div class="item-heading">Commercial Hardware Upgrade</div>
            <div class="item-text">Replace potentiometer simulators with industrial Hall-effect current sensors (ACS712) and heavy-duty 32A AC contactors.</div>
          </div>
          <div class="item-row">
            <div class="item-heading">Solar PV Canopy Integration</div>
            <div class="item-text">Direct DC solar canopy charging for swappable batteries, reducing substation grid reliance to zero during daylight.</div>
          </div>
        </div>
      </div>
    </div>

    <div class="bottom-ribbon">
      <div>Future Roadmap: Seamless evolution from laboratory prototype to commercial smart grid infrastructure.</div>
      <div>Department of Electronics Engineering &bull; I.E.R.T. Prayagraj</div>
    </div>
  </div>

  <!-- ===================================================================== -->
  <!-- SLIDE 10: 9. CONCLUSION & DELIVERABLES                                -->
  <!-- ===================================================================== -->
  <div class="slide">
    <div class="top-navy-bar"></div>
    <div class="header">
      <div class="header-left">
        <div class="badge">Project Defense Summary</div>
        <div class="title">9. Conclusion &amp; Project Deliverables</div>
      </div>
      <div class="header-right">
        <div class="header-dept-tag">I.E.R.T. PRAYAGRAJ<br>ELECTRONICS ENGG.</div>
        <img src="{logo_b64}" class="header-logo" alt="IERT Logo">
      </div>
    </div>

    <div class="content-area">
      <!-- Deliverables (Left) -->
      <div class="card card-navy-border" style="flex: 1.25;">
        <div class="card-title">Practical Deliverables &amp; Achievements</div>
        <div class="card-body" style="gap: 14px;">
          <div class="item-row">
            <div class="item-heading">Working Physical Hardware Prototype</div>
            <div class="item-text">Successfully built, wired, and verified an autonomous EV charging optimizer powered by an ESP32 microcontroller with industrial relay switching.</div>
          </div>
          <div class="item-row">
            <div class="item-heading">Autonomous Closed-Loop Protection</div>
            <div class="item-text">Overcurrent (&gt;16A) 50% PWM throttling and connector thermal runaway cutoff (&gt;45&deg;C) execute locally on the ESP32 in under 20 milliseconds.</div>
          </div>
          <div class="item-row">
            <div class="item-heading">Practical Embedded Circuit Engineering</div>
            <div class="item-text">Overcame key real-world obstacles: optocoupler galvanic isolation, ADC1 WiFi RF immunity, and 50ms tactile button software debouncing.</div>
          </div>
          <div class="item-row">
            <div class="item-heading">Full Cloud IoT &amp; Web Digital Twin</div>
            <div class="item-text">Deterministic 5-second MQTT telemetry streaming to ThingsBoard Cloud, coupled with a fully deployed live web operations portal at https://omni-transport-14.vercel.app/.</div>
          </div>
        </div>
      </div>

      <!-- Acknowledgement & Logo (Right) -->
      <div class="card card-green-border" style="flex: 0.75; align-items: center; justify-content: center; text-align: center;">
        <img src="{logo_b64}" style="width: 105px; height: 105px; object-fit: contain; margin-bottom: 12px;" alt="IERT Emblem">
        <div style="font-size: 15px; font-weight: 800; color: #0F2444; margin-bottom: 4px;">
          INSTITUTE OF ENGINEERING AND RURAL TECHNOLOGY, PRAYAGRAJ
        </div>
        <div style="font-size: 12.5px; color: #0284C7; font-weight: 700; margin-bottom: 14px;">
          Department of Electronics Engineering
        </div>
        <p style="font-size: 12px; color: #334155; line-height: 1.5; margin-bottom: 16px; padding: 0 10px;">
          Sincere gratitude to project guide <strong>DR. C.P. SINGH</strong> sir and all faculty members for their technical mentorship throughout this work.
        </p>
        <div style="background: #ECFDF5; border: 1.5px solid #059669; border-radius: 6px; padding: 10px 18px; color: #065F46; font-weight: 700; font-size: 13px;">
          &#10003; Prototype 100% Operational<br>
          &#10003; Ready for Viva Voce Defense
        </div>
      </div>
    </div>

    <div class="bottom-ribbon">
      <div>Live Project Link: <a href="https://omni-transport-14.vercel.app/" target="_blank">https://omni-transport-14.vercel.app/</a></div>
      <div>Thank You &bull; Questions &amp; Discussion Welcomed</div>
    </div>
  </div>

</body>
</html>
"""
    return html

def main():
    html_content = generate_plain_academic_html()
    
    html_paths = [
        r"c:\Users\karti\Downloads\Canva_IERT_Mini_Project_Presentation.html",
        r"c:\Users\karti\Downloads\Web Development\first ai project\Canva_IERT_Mini_Project_Presentation.html"
    ]
    for hp in html_paths:
        with open(hp, "w", encoding="utf-8") as f:
            f.write(html_content)
        print(f"SUCCESS: Wrote plain academic HTML to {hp}")

    pdf_out = r"c:\Users\karti\Downloads\Canva_IERT_Mini_Project_Presentation.pdf"
    pdf_out_local = r"c:\Users\karti\Downloads\Web Development\first ai project\Canva_IERT_Mini_Project_Presentation.pdf"
    
    edge_exe = r"C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe"
    user_data = r"C:\Users\karti\AppData\Local\Temp\edge_plain_academic_pdf"
    html_url = f"file:///{html_paths[0].replace(os.sep, '/')}"

    cmd = [
        edge_exe,
        "--headless=new",
        f"--user-data-dir={user_data}",
        "--no-pdf-header-footer",
        f"--print-to-pdf={pdf_out}",
        html_url
    ]
    print("Running Edge headless print to PDF...")
    res = subprocess.run(cmd, capture_output=True, text=True)
    if os.path.exists(pdf_out):
        print(f"SUCCESS: Generated PDF at {pdf_out} (Size: {os.path.getsize(pdf_out)} bytes)")
        with open(pdf_out, "rb") as f_in, open(pdf_out_local, "wb") as f_out:
            f_out.write(f_in.read())
        print(f"SUCCESS: Copied PDF to {pdf_out_local}")
    else:
        print("ERROR: Edge headless print failed:", res.stderr)

if __name__ == "__main__":
    main()
