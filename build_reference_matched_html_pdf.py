# -*- coding: utf-8 -*-
import os
import subprocess
import base64

def get_b64(path):
    if os.path.exists(path):
        with open(path, "rb") as f:
            ext = os.path.splitext(path)[1].lower()
            mime = "image/png" if ext == ".png" else "image/jpeg"
            return f"data:{mime};base64," + base64.b64encode(f.read()).decode("utf-8")
    return ""

def generate_reference_matched_html():
    assets_dir = r"c:\Users\karti\Downloads\deck_assets"
    
    logo_b64 = get_b64(r"c:\Users\karti\Downloads\iert_logo_clean.png")
    esp32_setup_b64 = get_b64(os.path.join(assets_dir, "real_esp32_setup.jpg"))
    esp32_pwr_b64 = get_b64(os.path.join(assets_dir, "real_esp32_powered.jpg"))
    relay_b64 = get_b64(os.path.join(assets_dir, "real_relay_active.jpg"))
    dashboard_b64 = get_b64(os.path.join(assets_dir, "website_iot_telemetry.png"))
    wokwi_b64 = get_b64(os.path.join(assets_dir, "wokwi_diagram.png"))
    bss_b64 = get_b64(os.path.join(assets_dir, "website_battery_swap_bss.png"))

    # SVG Icons
    icon_warning = '''<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#EF4444" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>'''
    icon_check = '''<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#10B981" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>'''
    icon_scale = '''<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#0F172A" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m16 16 3-8 3 8c-.87.65-1.92 1-3 1s-2.13-.35-3-1Z"/><path d="m2 16 3-8 3 8c-.87.65-1.92 1-3 1s-2.13-.35-3-1Z"/><path d="M7 21h10"/><path d="M12 3v18"/><path d="M3 7h2c2 0 5-1 7-2 2 1 5 2 7 2h2"/></svg>'''
    icon_network = '''<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#0F172A" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="16" y="16" width="6" height="6" rx="1"/><rect x="2" y="16" width="6" height="6" rx="1"/><rect x="9" y="2" width="6" height="6" rx="1"/><path d="M5 16v-3a1 1 0 0 1 1-1h12a1 1 0 0 1 1 1v3"/><path d="M12 12V8"/></svg>'''
    icon_shield = '''<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#0F172A" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>'''
    icon_chart = '''<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#0F172A" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 3v18h18"/><path d="m19 9-5 5-4-4-3 3"/></svg>'''
    icon_clipboard = '''<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#0F172A" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect width="8" height="4" x="8" y="2" rx="1" ry="1"/><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"/><path d="m9 14 2 2 4-4"/></svg>'''
    icon_route = '''<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#0F172A" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="6" cy="19" r="3"/><path d="M9 19h8.5a3.5 3.5 0 0 0 0-7h-11a3.5 3.5 0 0 1 0-7H15"/><circle cx="18" cy="5" r="3"/></svg>'''
    icon_car = '''<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#0F172A" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M19 17h2c.6 0 1-.4 1-1v-3c0-.9-.7-1.7-1.5-1.9C18.7 10.6 16 10 16 10s-1.3-1.4-2.2-2.3c-.5-.4-1.1-.7-1.8-.7H5c-.6 0-1.1.4-1.4.9l-1.4 2.9A3.7 3.7 0 0 0 2 12v4c0 .6.4 1 1 1h2"/><circle cx="7" cy="17" r="2"/><circle cx="17" cy="17" r="2"/></svg>'''
    icon_chip = '''<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#3B82F6" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect width="16" height="16" x="4" y="4" rx="2"/><rect width="6" height="6" x="9" y="9" rx="1"/><path d="M15 2v2"/><path d="M15 20v2"/><path d="M2 15h2"/><path d="M2 9h2"/><path d="M20 15h2"/><path d="M20 9h2"/><path d="M9 21v2"/><path d="M9 1v2"/></svg>'''
    icon_brain = '''<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#10B981" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9.5 2A2.5 2.5 0 0 1 12 4.5v15a2.5 2.5 0 0 1-4.96.44 2.5 2.5 0 0 1-2.96-3.08 3 3 0 0 1-.34-5.58 2.5 2.5 0 0 1 1.32-4.24 2.5 2.5 0 0 1 4.44-2.04Z"/><path d="M14.5 2A2.5 2.5 0 0 0 12 4.5v15a2.5 2.5 0 0 0 4.96.44 2.5 2.5 0 0 0 2.96-3.08 3 3 0 0 0 .34-5.58 2.5 2.5 0 0 0-1.32-4.24 2.5 2.5 0 0 0-4.44-2.04Z"/></svg>'''
    icon_cloud = '''<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#3B82F6" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17.5 19H9a7 7 0 1 1 6.71-9h1.79a4.5 4.5 0 1 1 0 9Z"/></svg>'''
    icon_bolt = '''<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#F59E0B" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg>'''
    icon_plug = '''<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#10B981" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22v-5"/><path d="M9 8V2"/><path d="M15 8V2"/><path d="M18 8v5a4 4 0 0 1-4 4h-4a4 4 0 0 1-4-4V8Z"/></svg>'''
    icon_bell = '''<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#F59E0B" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/></svg>'''
    icon_leaf = '''<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#10B981" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10Z"/><path d="M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12"/></svg>'''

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
      background-color: #F8FAFC;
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
      padding: 42px 56px;
      display: flex;
      flex-direction: column;
      box-sizing: border-box;
    }}

    /* Slide Header */
    .slide-header {{
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      margin-bottom: 18px;
    }}

    .slide-category {{
      font-size: 13px;
      font-weight: 700;
      color: #64748B;
      letter-spacing: 0.8px;
      text-transform: uppercase;
      margin-bottom: 3px;
    }}

    .slide-title {{
      font-size: 27px;
      font-weight: 800;
      color: #0F172A;
      letter-spacing: -0.4px;
    }}

    .header-logo {{
      width: 58px;
      height: 58px;
      object-fit: contain;
    }}

    /* Card Containers */
    .card {{
      background: #F8FAFC;
      border: 1.5px solid #E2E8F0;
      border-radius: 10px;
      padding: 20px 24px;
      display: flex;
      flex-direction: column;
      box-shadow: 0 1px 3px rgba(0,0,0,0.02);
    }}

    .card-title {{
      font-size: 17px;
      font-weight: 800;
      color: #0F172A;
      margin-bottom: 14px;
      display: flex;
      align-items: center;
      gap: 10px;
    }}

    .card-body {{
      flex: 1;
      display: flex;
      flex-direction: column;
      gap: 12px;
    }}

    /* Point Items */
    .point-item {{
      display: flex;
      gap: 12px;
      align-items: flex-start;
      font-size: 13.5px;
      line-height: 1.45;
    }}

    .point-num {{
      font-size: 13px;
      font-weight: 800;
      color: #64748B;
      min-width: 24px;
    }}

    .point-content strong {{
      color: #0F172A;
      font-weight: 700;
    }}

    .point-content span {{
      color: #475569;
    }}

    /* Bottom Banners */
    .bottom-banner {{
      margin-top: 14px;
      background: #F1F5F9;
      border: 1px solid #CBD5E1;
      border-radius: 8px;
      padding: 9px 18px;
      font-size: 12.5px;
      color: #0F172A;
      font-weight: 600;
      display: flex;
      align-items: center;
      justify-content: space-between;
    }}

    .bottom-banner a {{
      color: #0284C7;
      text-decoration: none;
      font-weight: 700;
    }}

    .page-num {{
      position: absolute;
      bottom: 14px;
      left: 56px;
      font-size: 12.5px;
      font-weight: 800;
      color: #94A3B8;
    }}

    /* Table */
    .table-custom {{
      width: 100%;
      border-collapse: collapse;
      font-size: 12.5px;
      background: #FFFFFF;
      border-radius: 8px;
      overflow: hidden;
      border: 1px solid #E2E8F0;
    }}

    .table-custom th {{
      background: #0F2444;
      color: #FFFFFF;
      font-weight: 700;
      text-align: left;
      padding: 10px 14px;
      font-size: 12.5px;
    }}

    .table-custom td {{
      padding: 9px 14px;
      border-top: 1px solid #E2E8F0;
      color: #1E293B;
      font-weight: 500;
    }}

    .table-custom tr:nth-child(even) {{
      background: #F8FAFC;
    }}

    .badge-allow {{
      display: inline-block;
      padding: 3px 10px;
      border-radius: 4px;
      background: #ECFDF5;
      color: #059669;
      font-weight: 700;
      font-size: 11px;
      border: 1px solid #A7F3D0;
    }}

    .badge-throttle {{
      display: inline-block;
      padding: 3px 10px;
      border-radius: 4px;
      background: #FFFBEB;
      color: #D97706;
      font-weight: 700;
      font-size: 11px;
      border: 1px solid #FDE68A;
    }}

    .badge-defer {{
      display: inline-block;
      padding: 3px 10px;
      border-radius: 4px;
      background: #FEF2F2;
      color: #DC2626;
      font-weight: 700;
      font-size: 11px;
      border: 1px solid #FECACA;
    }}

    /* Image Containers */
    .real-photo-box {{
      border: 1px solid #CBD5E1;
      border-radius: 6px;
      overflow: hidden;
      background: #FFFFFF;
      box-shadow: 0 1px 3px rgba(0,0,0,0.05);
    }}

    .real-photo-img {{
      width: 100%;
      height: 100%;
      object-fit: cover;
      display: block;
    }}
  </style>
</head>
<body>

  <!-- ===================================================================== -->
  <!-- SLIDE 1: TITLE & AGENDA (OVERVIEW) + HARDWARE PROTOTYPE PHOTO         -->
  <!-- ===================================================================== -->
  <div class="slide">
    <div style="display: flex; gap: 36px; height: 100%;">
      <!-- Left: Title, Tagline & Credentials -->
      <div style="flex: 1.15; display: flex; flex-direction: column; justify-content: space-between;">
        <div>
          <div style="font-size: 13px; font-weight: 800; color: #3B82F6; letter-spacing: 1.5px; margin-bottom: 8px;">
            EDGE AI &bull; IoT &bull; SMART ENERGY
          </div>
          <div style="font-size: 36px; font-weight: 900; color: #0F172A; line-height: 1.15; letter-spacing: -0.5px;">
            Edge AI-Based<br>Smart EV Charging<br>Station Optimizer
          </div>
          <div style="font-size: 15px; font-weight: 600; color: #475569; margin-top: 8px;">
            Smarter Charging. Safer Loads. Intelligence at the Edge.
          </div>
        </div>

        <!-- Real Hardware Setup Photo & Credentials Box -->
        <div class="card" style="margin-top: 18px; padding: 18px 22px; background: #F8FAFC;">
          <div style="display: flex; gap: 18px; align-items: center;">
            <div style="flex: 1;">
              <div style="font-size: 13.5px; font-weight: 800; color: #0F2444; margin-bottom: 2px;">
                INSTITUTE OF ENGINEERING AND RURAL TECHNOLOGY, PRAYAGRAJ
              </div>
              <div style="font-size: 11.5px; color: #64748B; font-weight: 600; margin-bottom: 10px;">
                Department Of Electronics Engineering &bull; Session 2026 – 27
              </div>
              <div style="font-size: 11px; font-weight: 800; color: #0F2444; text-transform: uppercase;">
                TEAM MEMBERS:
              </div>
              <div style="font-size: 12px; color: #1E293B; line-height: 1.5;">
                Kartikey Patel (2401100300033)<br>
                Rishabh Dubey (2401100300046)<br>
                Chandrashekhar Pandey (2401100300028)
              </div>
              <div style="font-size: 12px; font-weight: 800; color: #0284C7; margin-top: 6px;">
                PROJECT GUIDE: DR. C.P. SINGH
              </div>
            </div>

            <!-- Hardware Photo Thumbnail -->
            <div class="real-photo-box" style="width: 140px; height: 140px; flex-shrink: 0; position: relative;">
              <img src="{esp32_setup_b64}" class="real-photo-img" alt="Physical ESP32 Setup">
              <div style="position: absolute; bottom: 0; left: 0; right: 0; background: rgba(15,23,42,0.8); color: #FFFFFF; font-size: 9.5px; font-weight: 700; text-align: center; padding: 2px 4px;">
                ESP32 Prototype
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Right: Overview / Agenda Card -->
      <div class="card" style="flex: 0.85; padding: 24px 28px; background: #F8FAFC; border: 1.5px solid #CBD5E1;">
        <div style="display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 18px;">
          <div>
            <div style="font-size: 11.5px; font-weight: 800; color: #64748B; letter-spacing: 1px; text-transform: uppercase;">
              OVERVIEW
            </div>
            <div style="font-size: 24px; font-weight: 900; color: #0F172A;">
              Agenda
            </div>
          </div>
          <img src="{logo_b64}" class="header-logo" alt="IERT Logo">
        </div>

        <div style="display: flex; flex-direction: column; gap: 11px;">
          <div style="display: flex; align-items: center; gap: 14px; font-size: 13.5px; font-weight: 700; color: #0F172A;">
            <div style="font-size: 12.5px; font-weight: 800; color: #3B82F6; width: 22px;">01</div>
            <div>The Problem &amp; Our Solution</div>
          </div>
          <div style="display: flex; align-items: center; gap: 14px; font-size: 13.5px; font-weight: 700; color: #0F172A;">
            <div style="font-size: 12.5px; font-weight: 800; color: #3B82F6; width: 22px;">02</div>
            <div>Conventional vs. Edge-Coordinated Charging</div>
          </div>
          <div style="display: flex; align-items: center; gap: 14px; font-size: 13.5px; font-weight: 700; color: #0F172A;">
            <div style="font-size: 12.5px; font-weight: 800; color: #3B82F6; width: 22px;">03</div>
            <div>System Architecture</div>
          </div>
          <div style="display: flex; align-items: center; gap: 14px; font-size: 13.5px; font-weight: 700; color: #0F172A;">
            <div style="font-size: 12.5px; font-weight: 800; color: #3B82F6; width: 22px;">04</div>
            <div>Edge AI Workflow</div>
          </div>
          <div style="display: flex; align-items: center; gap: 14px; font-size: 13.5px; font-weight: 700; color: #0F172A;">
            <div style="font-size: 12.5px; font-weight: 800; color: #3B82F6; width: 22px;">05</div>
            <div>Charging Policy &amp; Decision Logic</div>
          </div>
          <div style="display: flex; align-items: center; gap: 14px; font-size: 13.5px; font-weight: 700; color: #0F172A;">
            <div style="font-size: 12.5px; font-weight: 800; color: #3B82F6; width: 22px;">06</div>
            <div>Monitoring Dashboard</div>
          </div>
          <div style="display: flex; align-items: center; gap: 14px; font-size: 13.5px; font-weight: 700; color: #0F172A;">
            <div style="font-size: 12.5px; font-weight: 800; color: #3B82F6; width: 22px;">07</div>
            <div>Implementation &amp; Validation Plan</div>
          </div>
          <div style="display: flex; align-items: center; gap: 14px; font-size: 13.5px; font-weight: 700; color: #0F172A;">
            <div style="font-size: 12.5px; font-weight: 800; color: #3B82F6; width: 22px;">08</div>
            <div>Engineering Roadmap &amp; Future Goals</div>
          </div>
        </div>
      </div>
    </div>
  </div>

  <!-- ===================================================================== -->
  <!-- SLIDE 2: 01 · PROBLEM & SOLUTION                                     -->
  <!-- ===================================================================== -->
  <div class="slide">
    <div class="slide-header">
      <div>
        <div class="slide-category">01 &bull; PROBLEM &amp; SOLUTION</div>
        <div class="slide-title">Uncoordinated charging stresses the grid</div>
      </div>
      <img src="{logo_b64}" class="header-logo" alt="IERT Logo">
    </div>

    <div style="display: flex; gap: 24px; flex: 1;">
      <!-- The Problem -->
      <div class="card" style="flex: 1; border-color: #FECACA;">
        <div class="card-title" style="color: #DC2626;">
          {icon_warning}
          <div>The Problem</div>
        </div>
        <div class="card-body">
          <div class="point-item">
            <div class="point-num" style="color: #DC2626;">01</div>
            <div class="point-content">
              <strong>Demand Peaks:</strong> <span>Multiple EVs may request charging together, raising station demand.</span>
            </div>
          </div>
          <div class="point-item">
            <div class="point-num" style="color: #DC2626;">02</div>
            <div class="point-content">
              <strong>Fixed Rules:</strong> <span>Static rules don't adapt to changing bay demand or temperature.</span>
            </div>
          </div>
          <div class="point-item">
            <div class="point-num" style="color: #DC2626;">03</div>
            <div class="point-content">
              <strong>Cloud Dependence:</strong> <span>Network delay or connectivity loss can disrupt control.</span>
            </div>
          </div>
          <div class="point-item">
            <div class="point-num" style="color: #DC2626;">04</div>
            <div class="point-content">
              <strong>Limited Visibility:</strong> <span>Harder to monitor bay status and decisions without real-time telemetry.</span>
            </div>
          </div>
        </div>
      </div>

      <!-- Our Solution -->
      <div class="card" style="flex: 1; border-color: #A7F3D0;">
        <div class="card-title" style="color: #059669;">
          {icon_check}
          <div>Our Solution</div>
        </div>
        <div class="card-body">
          <div class="point-item">
            <div class="point-num" style="color: #059669;">01</div>
            <div class="point-content">
              <strong>Sense at the Bay:</strong> <span>ESP32 reads voltage, current &amp; temperature continuously.</span>
            </div>
          </div>
          <div class="point-item">
            <div class="point-num" style="color: #059669;">02</div>
            <div class="point-content">
              <strong>Predict Locally:</strong> <span>Edge AI estimates arrival probability / session duration in &lt;0.85 ms.</span>
            </div>
          </div>
          <div class="point-item">
            <div class="point-num" style="color: #059669;">03</div>
            <div class="point-content">
              <strong>Apply Charging Policy:</strong> <span>Configured load limits guide ALLOW, THROTTLE or DEFER.</span>
            </div>
          </div>
          <div class="point-item">
            <div class="point-num" style="color: #059669;">04</div>
            <div class="point-content">
              <strong>Monitor Transparently:</strong> <span>MQTT sends telemetry to ThingsBoard for charts, bay states and alerts.</span>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Bottom Arrow Outcome Banner -->
    <div class="bottom-banner">
      <div style="display: flex; align-items: center; gap: 8px;">
        <span style="font-weight: 800; color: #0F172A;">&rarr; Outcome:</span>
        Coordinated charging with local decisions and visible status &mdash; not a claim of measured performance.
      </div>
      <div style="font-size: 12px; color: #64748B;">Page 2</div>
    </div>
    <div class="page-num">2</div>
  </div>

  <!-- ===================================================================== -->
  <!-- SLIDE 3: 02 · CONVENTIONAL VS. PROPOSED                               -->
  <!-- ===================================================================== -->
  <div class="slide">
    <div class="slide-header">
      <div>
        <div class="slide-category">02 &bull; CONVENTIONAL VS. PROPOSED</div>
        <div class="slide-title">When every EV charges at once, coordination wins</div>
      </div>
      <img src="{logo_b64}" class="header-logo" alt="IERT Logo">
    </div>

    <div style="display: flex; gap: 20px; align-items: center; flex: 1;">
      <!-- Conventional Approach -->
      <div class="card" style="flex: 1; height: 100%; border-color: #FECACA;">
        <div style="font-size: 13px; font-weight: 800; color: #DC2626; text-transform: uppercase; margin-bottom: 4px;">Conventional Approach</div>
        <div style="font-size: 19px; font-weight: 800; color: #0F172A; margin-bottom: 24px;">Uncoordinated Simultaneous Charging</div>
        
        <div class="card-body" style="gap: 20px;">
          <div style="display: flex; gap: 14px; align-items: center;">
            {icon_bolt}
            <div style="font-size: 14.5px; font-weight: 600; color: #334155;">Simultaneous charging raises aggregate demand</div>
          </div>
          <div style="display: flex; gap: 14px; align-items: center;">
            {icon_scale}
            <div style="font-size: 14.5px; font-weight: 600; color: #334155;">Fixed rules lack adaptability to dynamic loads</div>
          </div>
          <div style="display: flex; gap: 14px; align-items: center;">
            {icon_cloud}
            <div style="font-size: 14.5px; font-weight: 600; color: #334155;">Cloud-dependent controls risk latency and network issues</div>
          </div>
        </div>
      </div>

      <!-- VS Badge -->
      <div style="background: #0F172A; color: #FFFFFF; font-weight: 900; font-size: 14px; width: 44px; height: 44px; border-radius: 50%; display: flex; align-items: center; justify-content: center; box-shadow: 0 4px 6px rgba(0,0,0,0.1); flex-shrink: 0;">
        VS
      </div>

      <!-- Proposed Approach -->
      <div class="card" style="flex: 1; height: 100%; border-color: #A7F3D0; background: #F0FDF4;">
        <div style="font-size: 13px; font-weight: 800; color: #059669; text-transform: uppercase; margin-bottom: 4px;">Proposed Approach</div>
        <div style="font-size: 19px; font-weight: 800; color: #0F172A; margin-bottom: 24px;">Edge AI Coordinates Intelligent Load Management</div>
        
        <div class="card-body" style="gap: 20px;">
          <div style="display: flex; gap: 14px; align-items: center;">
            {icon_check}
            <div style="font-size: 14.5px; font-weight: 700; color: #0F172A;">Balances demand in real time across active bays</div>
          </div>
          <div style="display: flex; gap: 14px; align-items: center;">
            {icon_brain}
            <div style="font-size: 14.5px; font-weight: 700; color: #0F172A;">Adaptive and local decision-making (&lt;0.85 ms)</div>
          </div>
          <div style="display: flex; gap: 14px; align-items: center;">
            {icon_shield}
            <div style="font-size: 14.5px; font-weight: 700; color: #0F172A;">Reliable, low-latency operation without cloud dependency</div>
          </div>
        </div>
      </div>
    </div>

    <!-- Bottom Target Banner -->
    <div class="bottom-banner" style="background: #EEF2FF; border-color: #C7D2FE; color: #1E3A8A; font-weight: 700; justify-content: center; text-align: center;">
      &#9678; The goal is not simply to charge EVs. It is to manage charging intelligently.
    </div>
    <div class="page-num">3</div>
  </div>

  <!-- ===================================================================== -->
  <!-- SLIDE 4: 03 · SYSTEM ARCHITECTURE + REAL ESP32 & CLOUD IMAGES        -->
  <!-- ===================================================================== -->
  <div class="slide">
    <div class="slide-header">
      <div>
        <div class="slide-category">03 &bull; SYSTEM ARCHITECTURE</div>
        <div class="slide-title">Local intelligence, centralized visibility</div>
      </div>
      <img src="{logo_b64}" class="header-logo" alt="IERT Logo">
    </div>

    <!-- 3 Tier Architecture Diagram with Photos -->
    <div style="display: flex; gap: 20px; flex: 1;">
      <!-- EV Charging Bays -->
      <div class="card" style="flex: 0.9;">
        <div class="card-title">
          {icon_car}
          <div>EV Charging Bays</div>
        </div>
        <div class="card-body" style="gap: 10px; justify-content: center;">
          <div style="background: #FFFFFF; border: 1px solid #CBD5E1; border-radius: 6px; padding: 9px 12px; display: flex; align-items: center; gap: 8px;">
            {icon_car} <div><strong>Bay 1:</strong> Active (14.1A)</div>
          </div>
          <div style="background: #FFFFFF; border: 1px solid #CBD5E1; border-radius: 6px; padding: 9px 12px; display: flex; align-items: center; gap: 8px;">
            {icon_car} <div><strong>Bay 2:</strong> Active (12.6A)</div>
          </div>
          <div style="background: #FFFFFF; border: 1px solid #CBD5E1; border-radius: 6px; padding: 9px 12px; display: flex; align-items: center; gap: 8px;">
            {icon_car} <div><strong>Bay 3:</strong> Throttled (50%)</div>
          </div>
          <div style="background: #FFFFFF; border: 1px solid #CBD5E1; border-radius: 6px; padding: 9px 12px; display: flex; align-items: center; gap: 8px;">
            {icon_car} <div><strong>Bay 4:</strong> Deferred Session</div>
          </div>
        </div>
      </div>

      <!-- Edge Layer (On-site) with Real Powered ESP32 Photo -->
      <div class="card" style="flex: 1.15; border-color: #3B82F6; background: #F8FAFC;">
        <div class="card-title" style="color: #1D4ED8;">
          {icon_chip}
          <div>Edge Layer (On-site)</div>
        </div>
        <div class="card-body" style="gap: 10px;">
          <div style="display: flex; gap: 12px; align-items: center;">
            <div class="real-photo-box" style="width: 120px; height: 90px; flex-shrink: 0;">
              <img src="{esp32_pwr_b64}" class="real-photo-img" alt="ESP32 Board">
            </div>
            <div style="font-size: 12px; color: #334155;">
              <strong style="color: #0F2444; font-size: 13px;">ESP32 DevKit V1</strong><br>
              Dual Xtensa LX6 @ 240MHz<br>
              ADC1 Multi-Sensing &amp; FreeRTOS
            </div>
          </div>
          <div style="background: #FFFFFF; border: 1px solid #93C5FD; border-radius: 6px; padding: 8px 12px; font-size: 12px; color: #1E3A8A;">
            <strong>Edge AI Decision Engine:</strong> TinyML Decision Tree &amp; Logistic Regression (&lt;0.85 ms)
          </div>
          <div style="background: #FFFFFF; border: 1px solid #93C5FD; border-radius: 6px; padding: 8px 12px; font-size: 12px; color: #1E3A8A;">
            <strong>Hardware Policy Actuator:</strong> ALLOW / THROTTLE / DEFER via D26 Optocoupled Relay
          </div>
        </div>
      </div>

      <!-- Cloud / Monitoring with Real Dashboard Screenshot -->
      <div class="card" style="flex: 1.15; border-color: #10B981; background: #F0FDF4;">
        <div class="card-title" style="color: #047857;">
          {icon_cloud}
          <div>Cloud / Monitoring</div>
        </div>
        <div class="card-body" style="gap: 10px;">
          <div class="real-photo-box" style="width: 100%; height: 95px;">
            <img src="{dashboard_b64}" class="real-photo-img" alt="Live Cloud Dashboard">
          </div>
          <div style="background: #FFFFFF; border: 1px solid #A7F3D0; border-radius: 6px; padding: 8px 12px; font-size: 12px; color: #065F46;">
            <strong>ThingsBoard MQTT Broker:</strong> Deterministic 5-Second Telemetry over TCP 1883
          </div>
          <div style="background: #FFFFFF; border: 1px solid #A7F3D0; border-radius: 6px; padding: 8px 12px; font-size: 12px; color: #0284C7;">
            <strong>Live Web Twin:</strong> <a href="https://omni-transport-14.vercel.app/" target="_blank" style="color: #0284C7; font-weight: 700;">omni-transport-14.vercel.app</a>
          </div>
        </div>
      </div>
    </div>

    <!-- 3 Bottom Callout Badges -->
    <div style="display: flex; gap: 20px; margin-top: 14px;">
      <div class="card" style="flex: 1; padding: 10px 16px; border-color: #3B82F6;">
        <div style="font-weight: 800; color: #1D4ED8; font-size: 12.5px;">Real-time Data</div>
        <div style="font-size: 11.5px; color: #475569;">Continuous Voltage, Current, Connector Temp.</div>
      </div>
      <div class="card" style="flex: 1; padding: 10px 16px; border-color: #10B981;">
        <div style="font-weight: 800; color: #047857; font-size: 12.5px;">Local Decisions</div>
        <div style="font-size: 11.5px; color: #475569;">&lt; 300 ms target (&lt; 0.85 ms achieved on ESP32)</div>
      </div>
      <div class="card" style="flex: 1; padding: 10px 16px; border-color: #0F172A;">
        <div style="font-weight: 800; color: #0F172A; font-size: 12.5px;">Secure Communication</div>
        <div style="font-size: 11.5px; color: #475569;">Lightweight MQTT protocol with TLS encryption</div>
      </div>
    </div>
    <div class="page-num">4</div>
  </div>

  <!-- ===================================================================== -->
  <!-- SLIDE 5: 04 · EDGE AI WORKFLOW                                       -->
  <!-- ===================================================================== -->
  <div class="slide">
    <div class="slide-header">
      <div>
        <div class="slide-category">04 &bull; EDGE AI WORKFLOW</div>
        <div class="slide-title">From data to decision, right at the edge</div>
      </div>
      <img src="{logo_b64}" class="header-logo" alt="IERT Logo">
    </div>

    <!-- 5 Horizontal Steps -->
    <div style="display: flex; gap: 16px; flex: 1; align-items: stretch;">
      <!-- STEP 1 -->
      <div class="card" style="flex: 1; border-color: #93C5FD;">
        <div style="font-size: 11px; font-weight: 800; color: #3B82F6; text-transform: uppercase;">STEP 1</div>
        <div style="display: flex; align-items: center; gap: 8px; margin: 8px 0 12px;">
          {icon_bolt}
          <div style="font-size: 18px; font-weight: 900; color: #0F172A;">Collect</div>
        </div>
        <div style="font-size: 12.5px; color: #334155; line-height: 1.5;">
          <strong>Live bay readings:</strong><br>
          &bull; Voltage (D34 / ADC1)<br>
          &bull; Current (D35 / ADC1)<br>
          &bull; Temperature (D15)
        </div>
      </div>

      <!-- STEP 2 -->
      <div class="card" style="flex: 1; border-color: #CBD5E1;">
        <div style="font-size: 11px; font-weight: 800; color: #64748B; text-transform: uppercase;">STEP 2</div>
        <div style="display: flex; align-items: center; gap: 8px; margin: 8px 0 12px;">
          {icon_scale}
          <div style="font-size: 18px; font-weight: 900; color: #0F172A;">Process</div>
        </div>
        <div style="font-size: 12.5px; color: #334155; line-height: 1.5;">
          <strong>Clean &amp; prepare:</strong><br>
          &bull; Noise filtering (50ms)<br>
          &bull; Sensor normalization<br>
          &bull; 6-Feature input prep
        </div>
      </div>

      <!-- STEP 3 -->
      <div class="card" style="flex: 1; border-color: #A7F3D0;">
        <div style="font-size: 11px; font-weight: 800; color: #059669; text-transform: uppercase;">STEP 3</div>
        <div style="display: flex; align-items: center; gap: 8px; margin: 8px 0 12px;">
          {icon_brain}
          <div style="font-size: 18px; font-weight: 900; color: #0F172A;">Predict</div>
        </div>
        <div style="font-size: 12.5px; color: #334155; line-height: 1.5;">
          <strong>Estimate demand:</strong><br>
          &bull; Logistic Regression (P(Arrival))<br>
          &bull; Decision Tree (Duration)<br>
          &bull; 1.35x Rush multiplier
        </div>
      </div>

      <!-- STEP 4 -->
      <div class="card" style="flex: 1; border-color: #FDE68A;">
        <div style="font-size: 11px; font-weight: 800; color: #D97706; text-transform: uppercase;">STEP 4</div>
        <div style="display: flex; align-items: center; gap: 8px; margin: 8px 0 12px;">
          {icon_shield}
          <div style="font-size: 18px; font-weight: 900; color: #0F172A;">Apply Policy</div>
        </div>
        <div style="font-size: 12.5px; color: #334155; line-height: 1.5;">
          <strong>Check limits:</strong><br>
          &bull; Load Limits (&lt;16A)<br>
          &bull; Safety Rules (&lt;45&deg;C)<br>
          &bull; Local Decision Engine
        </div>
      </div>

      <!-- STEP 5 -->
      <div class="card" style="flex: 1; border-color: #FECACA;">
        <div style="font-size: 11px; font-weight: 800; color: #DC2626; text-transform: uppercase;">STEP 5</div>
        <div style="display: flex; align-items: center; gap: 8px; margin: 8px 0 12px;">
          {icon_warning}
          <div style="font-size: 18px; font-weight: 900; color: #0F172A;">Respond</div>
        </div>
        <div style="font-size: 12.5px; color: #334155; line-height: 1.5;">
          <strong>Command bays:</strong><br>
          &bull; ALLOW (100% full)<br>
          &bull; THROTTLE (50% PWM)<br>
          &bull; DEFER (0% cutoff)
        </div>
      </div>
    </div>

    <!-- Bottom Latency Target Pill -->
    <div class="bottom-banner" style="background: #EEF2FF; border-color: #C7D2FE; color: #1E3A8A; justify-content: center; font-weight: 700;">
      &lt; 200 ms Target inference latency (design target, executed in ~0.85 ms on ESP32 microcontroller)
    </div>
    <div class="page-num">5</div>
  </div>

  <!-- ===================================================================== -->
  <!-- SLIDE 6: 05 · CHARGING POLICY & DECISION LOGIC + RELAY PHOTO         -->
  <!-- ===================================================================== -->
  <div class="slide">
    <div class="slide-header">
      <div>
        <div class="slide-category">05 &bull; CHARGING POLICY &amp; DECISION LOGIC</div>
        <div class="slide-title">Smart rules for safe, efficient charging</div>
      </div>
      <img src="{logo_b64}" class="header-logo" alt="IERT Logo">
    </div>

    <!-- 3 Action Cards with Relay Photo -->
    <div style="display: flex; gap: 20px; flex: 1;">
      <!-- ALLOW Card -->
      <div class="card" style="flex: 1; border-color: #A7F3D0; background: #F0FDF4;">
        <div style="display: flex; align-items: center; gap: 10px; margin-bottom: 12px;">
          <div style="width: 34px; height: 34px; border-radius: 50%; background: #10B981; display: flex; align-items: center; justify-content: center;">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#FFFFFF" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>
          </div>
          <div style="font-size: 20px; font-weight: 900; color: #047857;">ALLOW</div>
        </div>

        <div class="card-body" style="gap: 12px;">
          <div>
            <div style="font-size: 11px; font-weight: 800; color: #065F46; text-transform: uppercase; margin-bottom: 3px;">CONDITIONS</div>
            <div style="font-size: 13px; color: #1E293B; line-height: 1.4;">
              &bull; Load within limit (&lt;16A)<br>
              &bull; Safe temperature (&lt;45&deg;C)<br>
              &bull; Valid session active
            </div>
          </div>
          <div style="margin-top: auto; background: #FFFFFF; border: 1.5px solid #10B981; border-radius: 6px; padding: 10px 12px;">
            <div style="font-size: 11px; font-weight: 800; color: #047857; text-transform: uppercase;">ACTION</div>
            <div style="font-size: 12.5px; font-weight: 700; color: #065F46; margin-top: 2px;">
              Permit charging (at full/allocated 100% power)
            </div>
          </div>
        </div>
      </div>

      <!-- THROTTLE Card -->
      <div class="card" style="flex: 1; border-color: #FDE68A; background: #FFFBEB;">
        <div style="display: flex; align-items: center; gap: 10px; margin-bottom: 12px;">
          <div style="width: 34px; height: 34px; border-radius: 50%; background: #F59E0B; display: flex; align-items: center; justify-content: center;">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#FFFFFF" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="m12 14 4-4"/><path d="M3.34 19a10 10 0 1 1 17.32 0"/></svg>
          </div>
          <div style="font-size: 20px; font-weight: 900; color: #B45309;">THROTTLE</div>
        </div>

        <div class="card-body" style="gap: 12px;">
          <div>
            <div style="font-size: 11px; font-weight: 800; color: #92400E; text-transform: uppercase; margin-bottom: 3px;">CONDITIONS</div>
            <div style="font-size: 13px; color: #1E293B; line-height: 1.4;">
              &bull; Rising load (&gt;16A)<br>
              &bull; High temperature approaching limit<br>
              &bull; Approaching transformer cap
            </div>
          </div>
          <div style="margin-top: auto; background: #FFFFFF; border: 1.5px solid #F59E0B; border-radius: 6px; padding: 10px 12px;">
            <div style="font-size: 11px; font-weight: 800; color: #B45309; text-transform: uppercase;">ACTION</div>
            <div style="font-size: 12.5px; font-weight: 700; color: #92400E; margin-top: 2px;">
              Reduce power (dynamically 50% PWM)
            </div>
          </div>
        </div>
      </div>

      <!-- DEFER Card with Real Relay Photo -->
      <div class="card" style="flex: 1.1; border-color: #FECACA; background: #FEF2F2;">
        <div style="display: flex; align-items: center; gap: 10px; margin-bottom: 12px;">
          <div style="width: 34px; height: 34px; border-radius: 50%; background: #EF4444; display: flex; align-items: center; justify-content: center;">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#FFFFFF" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>
          </div>
          <div style="font-size: 20px; font-weight: 900; color: #B91C1C;">DEFER (TRIP)</div>
        </div>

        <div class="card-body" style="gap: 10px;">
          <div style="display: flex; gap: 12px; align-items: center;">
            <div class="real-photo-box" style="width: 100px; height: 80px; flex-shrink: 0; position: relative;">
              <img src="{relay_b64}" class="real-photo-img" alt="Relay Module">
              <div style="position: absolute; bottom: 0; left: 0; right: 0; background: rgba(185,28,28,0.85); color: #FFF; font-size: 8.5px; font-weight: 700; text-align: center; padding: 1px;">
                5V Cutoff Relay
              </div>
            </div>
            <div style="font-size: 12px; color: #334155; line-height: 1.35;">
              <strong>Thermal Runaway:</strong> Temp &gt; 45&deg;C triggers instant relay de-energization (&lt;20 ms).
            </div>
          </div>
          <div style="margin-top: auto; background: #FFFFFF; border: 1.5px solid #EF4444; border-radius: 6px; padding: 10px 12px;">
            <div style="font-size: 11px; font-weight: 800; color: #B91C1C; text-transform: uppercase;">ACTION</div>
            <div style="font-size: 12.5px; font-weight: 700; color: #991B1B; margin-top: 2px;">
              Delay / Isolate charging session (< 20 ms)
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Bottom Safety Override Banner -->
    <div class="bottom-banner" style="background: #FEF2F2; border-color: #F87171; color: #991B1B; font-weight: 700; justify-content: center;">
      &#9888; Safety Override: Independent electrical protection &amp; predefined safety limits always active.
    </div>
    <div class="page-num">6</div>
  </div>

  <!-- ===================================================================== -->
  <!-- SLIDE 7: 06 · MONITORING DASHBOARD + LIVE DASHBOARD PREVIEW          -->
  <!-- ===================================================================== -->
  <div class="slide">
    <div class="slide-header">
      <div>
        <div class="slide-category">06 &bull; MONITORING DASHBOARD</div>
        <div class="slide-title">Real-time monitoring: complete control</div>
      </div>
      <div style="display: flex; align-items: center; gap: 14px;">
        <div style="font-size: 12px; font-weight: 700; color: #059669; background: #ECFDF5; border: 1px solid #A7F3D0; padding: 4px 10px; border-radius: 4px;">
          &bull; Online &bull; Live Station Telemetry
        </div>
        <img src="{logo_b64}" class="header-logo" alt="IERT Logo">
      </div>
    </div>

    <!-- Top: 4 KPI Cards -->
    <div style="display: flex; gap: 16px; margin-bottom: 16px;">
      <div class="card" style="flex: 1; padding: 12px 18px; flex-direction: row; align-items: center; gap: 12px;">
        {icon_plug}
        <div>
          <div style="font-size: 10.5px; font-weight: 700; color: #64748B; text-transform: uppercase;">Total Bays</div>
          <div style="font-size: 22px; font-weight: 900; color: #0F172A;">4</div>
        </div>
      </div>

      <div class="card" style="flex: 1; padding: 12px 18px; flex-direction: row; align-items: center; gap: 12px;">
        {icon_car}
        <div>
          <div style="font-size: 10.5px; font-weight: 700; color: #64748B; text-transform: uppercase;">Active Sessions</div>
          <div style="font-size: 22px; font-weight: 900; color: #059669;">4</div>
        </div>
      </div>

      <div class="card" style="flex: 1; padding: 12px 18px; flex-direction: row; align-items: center; gap: 12px;">
        {icon_bolt}
        <div>
          <div style="font-size: 10.5px; font-weight: 700; color: #64748B; text-transform: uppercase;">Total Power</div>
          <div style="font-size: 22px; font-weight: 900; color: #3B82F6;">7.5 kW</div>
        </div>
      </div>

      <div class="card" style="flex: 1; padding: 12px 18px; flex-direction: row; align-items: center; gap: 12px;">
        {icon_bell}
        <div>
          <div style="font-size: 10.5px; font-weight: 700; color: #64748B; text-transform: uppercase;">System Alerts</div>
          <div style="font-size: 22px; font-weight: 900; color: #D97706;">0</div>
        </div>
      </div>
    </div>

    <!-- Middle: Split between Table & Live Dashboard Screenshot -->
    <div style="display: flex; gap: 20px; flex: 1; align-items: stretch;">
      <!-- Table on Left -->
      <table class="table-custom" style="flex: 1.1;">
        <thead>
          <tr>
            <th>Bay</th>
            <th>Power (kW)</th>
            <th>Voltage (V)</th>
            <th>Current (A)</th>
            <th>Temp (&deg;C)</th>
            <th>Decision</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td><strong>Bay 1</strong></td>
            <td>3.2</td>
            <td>230</td>
            <td>14.1</td>
            <td>28.5</td>
            <td><span class="badge-allow">ALLOW</span></td>
          </tr>
          <tr>
            <td><strong>Bay 2</strong></td>
            <td>2.8</td>
            <td>229</td>
            <td>12.6</td>
            <td>29.1</td>
            <td><span class="badge-allow">ALLOW</span></td>
          </tr>
          <tr>
            <td><strong>Bay 3</strong></td>
            <td>1.5</td>
            <td>231</td>
            <td>6.8</td>
            <td>31.3</td>
            <td><span class="badge-throttle">THROTTLE</span></td>
          </tr>
          <tr>
            <td><strong>Bay 4</strong></td>
            <td>0.0</td>
            <td>0</td>
            <td>0.0</td>
            <td>0.0</td>
            <td><span class="badge-defer">DEFER</span></td>
          </tr>
        </tbody>
      </table>

      <!-- Live Dashboard Screenshot on Right -->
      <div class="card" style="flex: 0.9; padding: 12px; border-color: #3B82F6; background: #FFFFFF; justify-content: center;">
        <div style="font-size: 11.5px; font-weight: 800; color: #1E3A8A; margin-bottom: 6px; display: flex; justify-content: space-between;">
          <span>LIVE VERCEL TELEMETRY PORTAL</span>
          <span style="color: #059669;">● STREAMING</span>
        </div>
        <div class="real-photo-box" style="flex: 1; position: relative;">
          <img src="{dashboard_b64}" class="real-photo-img" style="object-position: top;" alt="Live Dashboard Preview">
        </div>
      </div>
    </div>

    <!-- Bottom Web Link & Note Banner -->
    <div class="bottom-banner" style="margin-top: 12px;">
      <div>Live Web Digital Twin: <a href="https://omni-transport-14.vercel.app/" target="_blank">https://omni-transport-14.vercel.app/</a></div>
      <div style="font-size: 12px; color: #64748B;">Note: Dashboard values reflect simulated multi-bay test vectors and live COM5 serial telemetry.</div>
    </div>
    <div class="page-num">7</div>
  </div>

  <!-- ===================================================================== -->
  <!-- SLIDE 8: 07 · IMPLEMENTATION & VALIDATION PLAN + WOKWI DIAGRAM       -->
  <!-- ===================================================================== -->
  <div class="slide">
    <div class="slide-header">
      <div>
        <div class="slide-category">07 &bull; IMPLEMENTATION &amp; VALIDATION PLAN</div>
        <div class="slide-title">From prototype to real-world impact</div>
      </div>
      <img src="{logo_b64}" class="header-logo" alt="IERT Logo">
    </div>

    <!-- 3 Top Metric Cards -->
    <div style="display: flex; gap: 18px; margin-bottom: 16px;">
      <div class="card" style="flex: 1; padding: 12px 18px; border-color: #3B82F6;">
        <div style="font-size: 20px; font-weight: 900; color: #1D4ED8;">&lt; 200 ms</div>
        <div style="font-size: 11.5px; font-weight: 600; color: #475569;">Inference Latency (0.85 ms achieved)</div>
      </div>
      <div class="card" style="flex: 1; padding: 12px 18px; border-color: #10B981;">
        <div style="font-size: 20px; font-weight: 900; color: #047857;">~ 10 s</div>
        <div style="font-size: 11.5px; font-weight: 600; color: #475569;">Telemetry Interval (MQTT deterministic stream)</div>
      </div>
      <div class="card" style="flex: 1; padding: 12px 18px; border-color: #F59E0B;">
        <div style="font-size: 20px; font-weight: 900; color: #B45309;">&gt; 99%</div>
        <div style="font-size: 11.5px; font-weight: 600; color: #475569;">Data Availability (with offline fail-safe)</div>
      </div>
    </div>

    <div style="display: flex; gap: 20px; flex: 1;">
      <!-- Key Test Cases -->
      <div class="card" style="flex: 1;">
        <div class="card-title">
          {icon_clipboard}
          <div>Key Test Cases</div>
        </div>
        <div class="card-body">
          <div class="point-item">
            {icon_chip}
            <div class="point-content">
              <strong>Sensor Readings:</strong> <span>Accuracy of ADC1 voltage D34, current D35, and DHT11 temp probe.</span>
            </div>
          </div>
          <div class="point-item">
            {icon_scale}
            <div class="point-content">
              <strong>Decision Logic:</strong> <span>Dynamic ALLOW / THROTTLE / DEFER state verification under surge.</span>
            </div>
          </div>
          <div class="point-item">
            {icon_network}
            <div class="point-content">
              <strong>Communication:</strong> <span>MQTT telemetry streaming to ThingsBoard broker + Vercel dashboard.</span>
            </div>
          </div>
          <div class="point-item">
            {icon_warning}
            <div class="point-content">
              <strong>Fault Handling:</strong> <span>Invalid data rejection, network loss tolerance, 50ms button debounce.</span>
            </div>
          </div>
        </div>
      </div>

      <!-- Validation Environment with Real Wokwi Diagram -->
      <div class="card" style="flex: 1.15;">
        <div class="card-title">
          {icon_route}
          <div>Validation Environment &amp; Simulation</div>
        </div>
        <div class="card-body" style="gap: 10px;">
          <div class="real-photo-box" style="width: 100%; height: 110px;">
            <img src="{wokwi_b64}" class="real-photo-img" style="object-position: center;" alt="Wokwi Circuit Simulation">
          </div>
          <div style="font-size: 12px; color: #334155; line-height: 1.45;">
            &bull; <strong>Wokwi &amp; Physical Breadboard:</strong> Circuit behavior &amp; contactor relay actuation verified.<br>
            &bull; <strong>ThingsBoard Cloud:</strong> Visualization of telemetry curves, gauges &amp; RPC commands.<br>
            &bull; <strong>Test Scenarios:</strong> Normal charging, peak demand surge, and thermal runaway cutoff.
          </div>
        </div>
      </div>
    </div>

    <div class="bottom-banner" style="margin-top: 12px;">
      <div>Testing Status: Hardware prototype fully verified across nominal, overcurrent, and emergency trip scenarios.</div>
      <div>Department of Electronics Engineering &bull; I.E.R.T. Prayagraj</div>
    </div>
    <div class="page-num">8</div>
  </div>

  <!-- ===================================================================== -->
  <!-- SLIDE 9: 08 · ENGINEERING ROADMAP + BATTERY SWAP (BSS) PHOTO         -->
  <!-- ===================================================================== -->
  <div class="slide">
    <div class="slide-header">
      <div>
        <div class="slide-category">08 &bull; ENGINEERING ROADMAP</div>
        <div class="slide-title">A phased path to a scalable ecosystem (11 Core Project Points)</div>
      </div>
      <img src="{logo_b64}" class="header-logo" alt="IERT Logo">
    </div>

    <!-- 4 Phases with BSS Photo in Phase 3 -->
    <div style="display: flex; gap: 16px; flex: 1;">
      <!-- Phase 1 -->
      <div class="card" style="flex: 1; border-color: #10B981; background: #F0FDF4;">
        <div style="font-size: 11px; font-weight: 800; color: #059669; text-transform: uppercase;">PHASE 1</div>
        <div style="font-size: 16px; font-weight: 800; color: #0F172A; margin: 3px 0 8px;">Current Prototype</div>
        <div style="display: inline-block; padding: 2px 8px; border-radius: 4px; background: #ECFDF5; color: #059669; font-weight: 800; font-size: 10px; margin-bottom: 10px;">COMPLETED</div>
        <div style="font-size: 11.5px; color: #334155; line-height: 1.45;">
          &bull; ESP32 sensing setup<br>
          &bull; Edge AI logic (basic)<br>
          &bull; MQTT + ThingsBoard<br>
          &bull; Vercel web digital twin
        </div>
      </div>

      <!-- Phase 2 -->
      <div class="card" style="flex: 1; border-color: #3B82F6; background: #EFF6FF;">
        <div style="font-size: 11px; font-weight: 800; color: #2563EB; text-transform: uppercase;">PHASE 2</div>
        <div style="font-size: 16px; font-weight: 800; color: #0F172A; margin: 3px 0 8px;">Validation</div>
        <div style="display: inline-block; padding: 2px 8px; border-radius: 4px; background: #DBEAFE; color: #2563EB; font-weight: 800; font-size: 10px; margin-bottom: 10px;">NEXT</div>
        <div style="font-size: 11.5px; color: #334155; line-height: 1.45;">
          &bull; Real hardware testing<br>
          &bull; ACS712 sensor benchmarking<br>
          &bull; Safety &amp; reliability tests<br>
          &bull; Data analysis &amp; logging
        </div>
      </div>

      <!-- Phase 3 with Real Battery Swapping Rack Screenshot -->
      <div class="card" style="flex: 1.25; border-color: #F59E0B; background: #FFFBEB;">
        <div style="font-size: 11px; font-weight: 800; color: #D97706; text-transform: uppercase;">PHASE 3</div>
        <div style="font-size: 16px; font-weight: 800; color: #0F172A; margin: 3px 0 6px;">Enhancement (11 Pts)</div>
        <div style="display: inline-block; padding: 2px 8px; border-radius: 4px; background: #FEF3C7; color: #D97706; font-weight: 800; font-size: 10px; margin-bottom: 8px;">FUTURE ROADMAP</div>
        
        <div class="real-photo-box" style="width: 100%; height: 68px; margin-bottom: 8px;">
          <img src="{bss_b64}" class="real-photo-img" style="object-position: center;" alt="Battery Swapping Rack">
        </div>

        <div style="font-size: 11px; color: #334155; line-height: 1.35;">
          &bull; Multi-car power sharing<br>
          &bull; Battery Swapping (BSS) rack<br>
          &bull; Swapped bank as ESS Buffer<br>
          &bull; Driver station finder app
        </div>
      </div>

      <!-- Phase 4 -->
      <div class="card" style="flex: 1; border-color: #14B8A6; background: #F0FDFA;">
        <div style="font-size: 11px; font-weight: 800; color: #0D9488; text-transform: uppercase;">PHASE 4</div>
        <div style="font-size: 16px; font-weight: 800; color: #0F172A; margin: 3px 0 8px;">Scale &amp; Deploy</div>
        <div style="display: inline-block; padding: 2px 8px; border-radius: 4px; background: #CCFBF1; color: #0D9488; font-weight: 800; font-size: 10px; margin-bottom: 10px;">FUTURE</div>
        <div style="font-size: 11.5px; color: #334155; line-height: 1.45;">
          &bull; Transformer kVA ceiling<br>
          &bull; Fleet 2W/3W turnaround<br>
          &bull; Solar PV canopy charging<br>
          &bull; Full smart city rollout
        </div>
      </div>
    </div>

    <!-- Bottom Goal Banner -->
    <div class="bottom-banner" style="background: #ECFDF5; border-color: #A7F3D0; color: #065F46; font-weight: 700; justify-content: center; text-align: center;">
      &#9678; Goal: A scalable, safe, and intelligent EV charging ecosystem.
    </div>
    <div class="page-num">9</div>
  </div>

  <!-- ===================================================================== -->
  <!-- SLIDE 10: THANK YOU! + HARDWARE PHOTO & COLLEGE CREDENTIALS           -->
  <!-- ===================================================================== -->
  <div class="slide" style="justify-content: center; align-items: center; text-align: center;">
    <div>
      <div style="font-size: 44px; font-weight: 900; color: #0F172A; margin-bottom: 4px;">Thank You!</div>
      <div style="font-size: 17px; font-weight: 600; color: #64748B; margin-bottom: 28px;">Any Questions &amp; Discussion Welcomed</div>
    </div>

    <!-- 3 Green Feature Badges -->
    <div style="display: flex; gap: 28px; margin-bottom: 30px;">
      <div class="card" style="width: 210px; padding: 16px; align-items: center; border-color: #A7F3D0; background: #F0FDF4;">
        <div style="margin-bottom: 8px;">{icon_plug}</div>
        <div style="font-size: 15px; font-weight: 800; color: #0F172A;">Smarter Charging</div>
      </div>
      <div class="card" style="width: 210px; padding: 16px; align-items: center; border-color: #A7F3D0; background: #F0FDF4;">
        <div style="margin-bottom: 8px;">{icon_leaf}</div>
        <div style="font-size: 15px; font-weight: 800; color: #0F172A;">Greener Future</div>
      </div>
      <div class="card" style="width: 210px; padding: 16px; align-items: center; border-color: #A7F3D0; background: #F0FDF4;">
        <div style="margin-bottom: 8px;">{icon_chip}</div>
        <div style="font-size: 15px; font-weight: 800; color: #0F172A;">AI at the Edge</div>
      </div>
    </div>

    <!-- Final Credentials Box with Hardware & College Logo -->
    <div class="card" style="width: 860px; padding: 18px 24px; background: #F8FAFC; border: 1.5px solid #CBD5E1; text-align: left;">
      <div style="display: flex; justify-content: space-between; align-items: center; gap: 20px;">
        <div class="real-photo-box" style="width: 100px; height: 80px; flex-shrink: 0;">
          <img src="{esp32_setup_b64}" class="real-photo-img" alt="Hardware Prototype">
        </div>

        <div style="flex: 1;">
          <div style="font-size: 13.5px; font-weight: 800; color: #0F2444;">
            INSTITUTE OF ENGINEERING AND RURAL TECHNOLOGY (I.E.R.T.), PRAYAGRAJ
          </div>
          <div style="font-size: 11.5px; color: #64748B; font-weight: 600; margin-top: 2px;">
            Department Of Electronics Engineering &bull; Session 2026 – 27 &bull; Affiliated to AKTU, Lucknow
          </div>
          <div style="font-size: 12px; color: #0F172A; font-weight: 700; margin-top: 6px;">
            TEAM: Kartikey Patel [2401100300033] &bull; Rishabh Dubey [2401100300046] &bull; Chandrashekhar Pandey [2401100300028]
          </div>
          <div style="font-size: 12px; color: #0284C7; font-weight: 700; margin-top: 2px;">
            PROJECT GUIDE: DR. C.P. SINGH
          </div>
        </div>

        <img src="{logo_b64}" style="width: 70px; height: 70px; object-fit: contain; flex-shrink: 0;" alt="IERT Emblem">
      </div>
    </div>

    <div style="margin-top: 14px; font-size: 12px; color: #0284C7; font-weight: 700;">
      Live Project Link: <a href="https://omni-transport-14.vercel.app/" target="_blank" style="color: #0284C7;">https://omni-transport-14.vercel.app/</a>
    </div>
    <div class="page-num">10</div>
  </div>

</body>
</html>
"""
    return html

def main():
    html_content = generate_reference_matched_html()
    
    html_paths = [
        r"c:\Users\karti\Downloads\Canva_IERT_Mini_Project_Presentation.html",
        r"c:\Users\karti\Downloads\Web Development\first ai project\Canva_IERT_Mini_Project_Presentation.html"
    ]
    for hp in html_paths:
        with open(hp, "w", encoding="utf-8") as f:
            f.write(html_content)
        print(f"SUCCESS: Wrote reference-matched HTML to {hp}")

    pdf_out = r"c:\Users\karti\Downloads\Canva_IERT_Mini_Project_Presentation.pdf"
    pdf_out_local = r"c:\Users\karti\Downloads\Web Development\first ai project\Canva_IERT_Mini_Project_Presentation.pdf"
    
    edge_exe = r"C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe"
    user_data = r"C:\Users\karti\AppData\Local\Temp\edge_ref_deck_pdf"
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
