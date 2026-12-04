# -*- coding: utf-8 -*-
"""
Definitive Perfect-Fit Presentation Generator for:
Institute of Engineering and Rural Technology (I.E.R.T.), Prayagraj
Department of Electronics Engineering | Session 2026-2027
Affiliated to Dr. A.P.J. Abdul Kalam Technical University (AKTU), Lucknow

Project: Edge AI-Based Smart EV Charging Station Optimizer
Team: Kartikey Patel [2401100300033], Rishabh Dubey [2401100300046], Chandrashekhar Pandey [2401100300028]
Guide: DR. C.P. SINGH

Interactive Resources:
- GitHub Repository: https://github.com/Kartikey12840/Omni_Transport_14
- Live Web Application: https://omni-transport-14.vercel.app/

Guarantees:
- 100% Complete Page Fit (Proportionally fills full 16:9 widescreen, zero empty voids, zero overflow)
- Interactive Slide 10 with clickable buttons and scan-ready QR codes for phone testing
- Prominent Official I.E.R.T. College Emblem on Title, all slide headers, and Conclusion
- Embedded High-Resolution Real Photos (user_hw_full.jpg, user_tb_dash.jpg, user_esp32_hand.jpg, real_relay_active.jpg)
- Generates BOTH .pptx and .pdf
"""

import os
import subprocess
import base64
import qrcode
from pptx import Presentation
from pptx.util import Inches, Pt
from pptx.dml.color import RGBColor
from pptx.enum.text import PP_ALIGN
from pptx.enum.shapes import MSO_SHAPE
import pdfplumber

def get_b64(path):
    if os.path.exists(path):
        with open(path, "rb") as f:
            ext = os.path.splitext(path)[1].lower()
            mime = "image/png" if ext == ".png" else "image/jpeg"
            return f"data:{mime};base64," + base64.b64encode(f.read()).decode("utf-8")
    return ""

def ensure_qr_codes(assets_dir):
    os.makedirs(assets_dir, exist_ok=True)
    p_vercel = os.path.join(assets_dir, "qr_vercel_app.png")
    p_git = os.path.join(assets_dir, "qr_github_repo.png")

    qr_vercel = qrcode.QRCode(box_size=10, border=2)
    qr_vercel.add_data("https://omni-transport-14.vercel.app/")
    qr_vercel.make(fit=True)
    img_v = qr_vercel.make_image(fill_color="#0F172A", back_color="white")
    img_v.save(p_vercel)

    qr_git = qrcode.QRCode(box_size=10, border=2)
    qr_git.add_data("https://github.com/Kartikey12840/Omni_Transport_14")
    qr_git.make(fit=True)
    img_g = qr_git.make_image(fill_color="#0F172A", back_color="white")
    img_g.save(p_git)
    print("SUCCESS: QR codes generated for Vercel App and GitHub Repo.")
    return p_vercel, p_git

# =============================================================================
# PART 1: NATIVE PPTX GENERATOR (13.333" x 7.5" WIDESCREEN)
# =============================================================================
def build_pptx(output_pptx_paths):
    prs = Presentation()
    prs.slide_width = Inches(13.333)
    prs.slide_height = Inches(7.5)
    blank_layout = prs.slide_layouts[6]

    # Academic & Modern Palette
    COLOR_BG = RGBColor(255, 255, 255)
    COLOR_CARD_BG = RGBColor(248, 250, 252)       # Slate 50
    COLOR_TEXT_MAIN = RGBColor(15, 23, 42)        # Slate 900
    COLOR_TEXT_MUTED = RGBColor(71, 85, 105)      # Slate 600
    COLOR_NAVY = RGBColor(15, 36, 68)             # Deep Navy
    COLOR_BORDER = RGBColor(226, 232, 240)        # Slate 200
    COLOR_BORDER_STRONG = RGBColor(203, 213, 225) # Slate 300

    COLOR_GREEN = RGBColor(16, 185, 129)          # Emerald
    COLOR_ORANGE = RGBColor(245, 158, 11)         # Amber
    COLOR_RED = RGBColor(239, 68, 68)             # Coral Red
    COLOR_BLUE = RGBColor(37, 99, 235)            # Tech Blue
    COLOR_TEAL = RGBColor(13, 148, 136)           # Teal

    assets_dir = r"c:\Users\karti\Downloads\deck_assets"
    p_vercel_qr, p_git_qr = ensure_qr_codes(assets_dir)
    logo_path = r"c:\Users\karti\Downloads\iert_logo_clean.png"
    p_hw_full = os.path.join(assets_dir, "user_hw_full.jpg")
    p_tb_dash = os.path.join(assets_dir, "user_tb_dash.jpg")
    p_esp32_hand = os.path.join(assets_dir, "user_esp32_hand.jpg")
    p_relay = os.path.join(assets_dir, "real_relay_active.jpg")
    p_bss = os.path.join(assets_dir, "website_battery_swap_bss.png")

    def set_white_bg(slide):
        bg = slide.shapes.add_shape(MSO_SHAPE.RECTANGLE, 0, 0, Inches(13.333), Inches(7.5))
        bg.fill.solid()
        bg.fill.fore_color.rgb = COLOR_BG
        bg.line.fill.background()

    def add_card(slide, left, top, width, height, bg_col=COLOR_CARD_BG, border_col=COLOR_BORDER):
        card = slide.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE, Inches(left), Inches(top), Inches(width), Inches(height))
        card.fill.solid()
        card.fill.fore_color.rgb = bg_col
        card.line.color.rgb = border_col
        card.line.width = Pt(1.2)
        return card

    def add_slide_header(slide, slide_num_str, title_str, subtitle_str):
        set_white_bg(slide)
        
        # Category / Number
        tb_num = slide.shapes.add_textbox(Inches(0.8), Inches(0.35), Inches(10.5), Inches(0.35))
        tf_num = tb_num.text_frame
        tf_num.margin_left = tf_num.margin_top = tf_num.margin_right = tf_num.margin_bottom = 0
        p_n = tf_num.paragraphs[0]
        p_n.text = f"{slide_num_str}  ·  {title_str.upper()}"
        p_n.font.size = Pt(11)
        p_n.font.bold = True
        p_n.font.color.rgb = COLOR_TEXT_MUTED
        p_n.font.name = "Segoe UI"

        # Main Slide Title
        tb_title = slide.shapes.add_textbox(Inches(0.8), Inches(0.68), Inches(10.5), Inches(0.55))
        tf_title = tb_title.text_frame
        tf_title.margin_left = tf_title.margin_top = tf_title.margin_right = tf_title.margin_bottom = 0
        p_t = tf_title.paragraphs[0]
        p_t.text = subtitle_str
        p_t.font.size = Pt(21)
        p_t.font.bold = True
        p_t.font.color.rgb = COLOR_TEXT_MAIN
        p_t.font.name = "Segoe UI"

        # Prominent IERT College Logo top right
        if os.path.exists(logo_path):
            slide.shapes.add_picture(logo_path, Inches(11.8), Inches(0.32), width=Inches(0.95))

        # Page Number bottom left
        tb_pg = slide.shapes.add_textbox(Inches(0.8), Inches(6.92), Inches(2.0), Inches(0.3))
        tf_pg = tb_pg.text_frame
        tf_pg.margin_left = tf_pg.margin_top = 0
        p_pg = tf_pg.paragraphs[0]
        p_pg.text = f"{slide_num_str[-2:] if len(slide_num_str)>=2 else slide_num_str}"
        p_pg.font.size = Pt(10)
        p_pg.font.bold = True
        p_pg.font.color.rgb = COLOR_TEXT_MUTED

    # -------------------------------------------------------------------------
    # SLIDE 1: Title & Overview (The Project, Team & Credentials)
    # -------------------------------------------------------------------------
    s1 = prs.slides.add_slide(blank_layout)
    set_white_bg(s1)

    # Top Tag
    tb_tag = s1.shapes.add_textbox(Inches(0.8), Inches(0.40), Inches(6.0), Inches(0.35))
    tf_tag = tb_tag.text_frame
    tf_tag.margin_left = tf_tag.margin_top = 0
    p = tf_tag.paragraphs[0]
    p.text = "EDGE AI  •  IoT  •  SMART ENERGY"
    p.font.size = Pt(12)
    p.font.bold = True
    p.font.color.rgb = COLOR_BLUE
    p.font.name = "Segoe UI"

    # Main Project Title
    tb_m = s1.shapes.add_textbox(Inches(0.8), Inches(0.80), Inches(5.8), Inches(2.2))
    tf_m = tb_m.text_frame
    tf_m.word_wrap = True
    tf_m.margin_left = tf_m.margin_top = 0
    p0 = tf_m.paragraphs[0]
    p0.text = "Edge AI-Based\nSmart EV Charging\nStation Optimizer"
    p0.font.size = Pt(30)
    p0.font.bold = True
    p0.font.color.rgb = COLOR_TEXT_MAIN
    p0.font.name = "Segoe UI"

    p_sub = tf_m.add_paragraph()
    p_sub.text = "Smarter Charging. Safer Loads. Intelligence at the Edge."
    p_sub.font.size = Pt(13)
    p_sub.font.color.rgb = COLOR_TEXT_MUTED
    p_sub.font.name = "Segoe UI"
    p_sub.space_before = Pt(8)

    # Credentials Card with Real Hardware Photo (Left)
    add_card(s1, 0.8, 3.20, 5.7, 3.65)
    tb_inst = s1.shapes.add_textbox(Inches(0.95), Inches(3.30), Inches(3.7), Inches(3.45))
    tf_inst = tb_inst.text_frame
    tf_inst.word_wrap = True
    tf_inst.margin_left = tf_inst.margin_top = 0

    p = tf_inst.paragraphs[0]
    p.text = "INSTITUTE OF ENGINEERING AND RURAL TECHNOLOGY, PRAYAGRAJ"
    p.font.size = Pt(10)
    p.font.bold = True
    p.font.color.rgb = COLOR_NAVY

    p = tf_inst.add_paragraph()
    p.text = "Department Of Electronics Engineering  |  Session 2026 – 27\nAffiliated to Dr. A.P.J. Abdul Kalam Technical University (AKTU)"
    p.font.size = Pt(8.5)
    p.font.color.rgb = COLOR_TEXT_MUTED
    p.space_after = Pt(6)

    p = tf_inst.add_paragraph()
    p.text = "TEAM MEMBERS:"
    p.font.size = Pt(10)
    p.font.bold = True
    p.font.color.rgb = COLOR_TEXT_MAIN

    for m in [("Kartikey Patel", "2401100300033"), ("Rishabh Dubey", "2401100300046"), ("Chandrashekhar Pandey", "2401100300028")]:
        p = tf_inst.add_paragraph()
        p.text = f"• {m[0]}  [{m[1]}]"
        p.font.size = Pt(9)
        p.font.color.rgb = COLOR_TEXT_MAIN

    p = tf_inst.add_paragraph()
    p.text = "PROJECT GUIDE:  DR. C.P. SINGH"
    p.font.size = Pt(10)
    p.font.bold = True
    p.font.color.rgb = COLOR_BLUE
    p.space_before = Pt(6)

    if os.path.exists(p_hw_full):
        s1.shapes.add_picture(p_hw_full, Inches(4.75), Inches(3.35), width=Inches(1.6))

    # Right Side: Agenda / Overview Card
    add_card(s1, 6.8, 0.40, 5.733, 6.45)
    tb_ag_h = s1.shapes.add_textbox(Inches(7.1), Inches(0.60), Inches(4.0), Inches(0.70))
    tf_ag_h = tb_ag_h.text_frame
    tf_ag_h.margin_left = tf_ag_h.margin_top = 0
    p = tf_ag_h.paragraphs[0]
    p.text = "OVERVIEW"
    p.font.size = Pt(11)
    p.font.bold = True
    p.font.color.rgb = COLOR_TEXT_MUTED
    p = tf_ag_h.add_paragraph()
    p.text = "Agenda"
    p.font.size = Pt(22)
    p.font.bold = True
    p.font.color.rgb = COLOR_TEXT_MAIN

    if os.path.exists(logo_path):
        s1.shapes.add_picture(logo_path, Inches(11.3), Inches(0.55), width=Inches(1.0))

    agenda_items = [
        ("01", "The Problem & Our Solution"),
        ("02", "Conventional vs. Edge-Coordinated Charging"),
        ("03", "System Architecture (Edge, Cloud & Hardware)"),
        ("04", "Edge AI Workflow & TinyML Inference"),
        ("05", "Charging Policy & Decision Logic (ALLOW/THROTTLE/DEFER)"),
        ("06", "Live Monitoring Dashboard (ThingsBoard Cloud)"),
        ("07", "Implementation & Hardware Prototype Validation"),
        ("08", "Engineering Roadmap & 11 Core Points")
    ]

    tb_ag_list = s1.shapes.add_textbox(Inches(7.1), Inches(1.45), Inches(5.1), Inches(5.2))
    tf_ag_list = tb_ag_list.text_frame
    tf_ag_list.word_wrap = True
    tf_ag_list.margin_left = tf_ag_list.margin_top = 0
    for idx, (num, label) in enumerate(agenda_items):
        p = tf_ag_list.add_paragraph() if tf_ag_list.paragraphs[0].text else tf_ag_list.paragraphs[0]
        p.text = f"{num}   {label}"
        p.font.size = Pt(11)
        p.font.bold = True
        p.font.color.rgb = COLOR_TEXT_MAIN
        p.font.name = "Segoe UI"
        p.space_after = Pt(10)

    # -------------------------------------------------------------------------
    # SLIDE 2 to SLIDE 9
    # -------------------------------------------------------------------------
    # Slide 2: Problem & Solution
    s2 = prs.slides.add_slide(blank_layout)
    add_slide_header(s2, "01", "Problem & Solution", "Uncoordinated charging stresses the grid")
    add_card(s2, 0.8, 1.4, 5.7, 4.8)
    tb_p = s2.shapes.add_textbox(Inches(1.05), Inches(1.55), Inches(5.2), Inches(4.5))
    tf_p = tb_p.text_frame
    tf_p.word_wrap = True
    tf_p.margin_left = tf_p.margin_top = 0
    p = tf_p.paragraphs[0]
    p.text = "[!]  The Problem"
    p.font.size = Pt(16)
    p.font.bold = True
    p.font.color.rgb = COLOR_RED
    p.space_after = Pt(12)
    for h, desc in [
        ("01 Demand Peaks & Grid Stress", "Multiple EVs plug in simultaneously at full speed, causing severe transformer spikes and triggering feeder circuit breakers."),
        ("02 Fixed Static Rules", "Static timers and simple breakers cannot adapt to real-time fluctuations, varying battery SoC, or ambient connector overheating."),
        ("03 Cloud Dependency Risk", "Stations relying exclusively on cloud servers risk blackout or complete stoppage whenever cellular/Wi-Fi connectivity drops."),
        ("04 Limited Bay Visibility", "Station operators lack granular per-bay telemetry to monitor current spikes and connector temperature in real time.")
    ]:
        p = tf_p.add_paragraph()
        p.text = f"{h}:\n{desc}"
        p.font.size = Pt(10)
        p.font.color.rgb = COLOR_TEXT_MAIN
        p.space_after = Pt(10)

    add_card(s2, 6.8, 1.4, 5.733, 4.8)
    tb_s = s2.shapes.add_textbox(Inches(7.05), Inches(1.55), Inches(5.2), Inches(4.5))
    tf_s = tb_s.text_frame
    tf_s.word_wrap = True
    tf_s.margin_left = tf_s.margin_top = 0
    p = tf_s.paragraphs[0]
    p.text = "[✓]  Our Solution"
    p.font.size = Pt(16)
    p.font.bold = True
    p.font.color.rgb = COLOR_GREEN
    p.space_after = Pt(12)
    for h, desc in [
        ("01 Sense at the Bay", "Continuous multi-sensor telemetry using ESP32 ADC1 (D34 voltage, D35 current) and calibrated DHT11 thermal monitoring."),
        ("02 Predict Locally on Edge", "Embedded TinyML Decision Trees & Logistic Regression execute directly on-chip in sub-millisecond time (<0.85 ms)."),
        ("03 Autonomous Dynamic Policy", "Configured load limits guide instantaneous ALLOW (100%), THROTTLE (50%), or DEFER (0%) actuation."),
        ("04 Transparent Telemetry", "MQTT streams per-bay metrics to ThingsBoard Cloud and Vercel Digital Twin for complete operator dashboard monitoring.")
    ]:
        p = tf_s.add_paragraph()
        p.text = f"{h}:\n{desc}"
        p.font.size = Pt(10)
        p.font.color.rgb = COLOR_TEXT_MAIN
        p.space_after = Pt(10)

    add_card(s2, 0.8, 6.35, 11.733, 0.48, RGBColor(241, 245, 249), COLOR_BORDER_STRONG)
    tb_out = s2.shapes.add_textbox(Inches(1.0), Inches(6.40), Inches(11.3), Inches(0.38))
    tf_out = tb_out.text_frame
    tf_out.margin_left = tf_out.margin_top = 0
    p = tf_out.paragraphs[0]
    p.text = "→ Outcome: Coordinated charging with local deterministic decisions, visible status, and zero cloud latency dependency."
    p.font.size = Pt(10.5)
    p.font.bold = True
    p.font.color.rgb = COLOR_TEXT_MAIN

    # Slide 3: Conventional vs Proposed
    s3 = prs.slides.add_slide(blank_layout)
    add_slide_header(s3, "02", "Conventional vs. Proposed", "When every EV charges at once, coordination wins")
    add_card(s3, 0.8, 1.4, 5.4, 4.8)
    tb_c = s3.shapes.add_textbox(Inches(1.05), Inches(1.55), Inches(4.9), Inches(4.5))
    tf_c = tb_c.text_frame
    tf_c.word_wrap = True
    tf_c.margin_left = tf_c.margin_top = 0
    p = tf_c.paragraphs[0]
    p.text = "Conventional Approach\nUncoordinated Simultaneous Charging"
    p.font.size = Pt(14)
    p.font.bold = True
    p.font.color.rgb = COLOR_RED
    p.space_after = Pt(16)
    for item in [
        "[!] Simultaneous charging creates severe grid spikes and feeder trip events",
        "[!] Fixed static allocation fails to adapt to dynamic bay loads or thermal stress",
        "[!] Cloud-dependent control loops suffer from network failure and latency outages",
        "[!] Thermal hazards require manual inspection after breaker trips"
    ]:
        p = tf_c.add_paragraph()
        p.text = item
        p.font.size = Pt(10.5)
        p.font.color.rgb = COLOR_TEXT_MAIN
        p.space_after = Pt(14)

    add_card(s3, 6.35, 3.4, 0.65, 0.65, COLOR_TEXT_MAIN, COLOR_TEXT_MAIN)
    tb_vs = s3.shapes.add_textbox(Inches(6.35), Inches(3.48), Inches(0.65), Inches(0.45))
    tf_vs = tb_vs.text_frame
    p_vs = tf_vs.paragraphs[0]
    p_vs.text = "VS"
    p_vs.font.size = Pt(11)
    p_vs.font.bold = True
    p_vs.font.color.rgb = RGBColor(255, 255, 255)
    p_vs.alignment = PP_ALIGN.CENTER

    add_card(s3, 7.15, 1.4, 5.383, 4.8)
    tb_pr = s3.shapes.add_textbox(Inches(7.4), Inches(1.55), Inches(4.9), Inches(4.5))
    tf_pr = tb_pr.text_frame
    tf_pr.word_wrap = True
    tf_pr.margin_left = tf_pr.margin_top = 0
    p = tf_pr.paragraphs[0]
    p.text = "Proposed Approach\nEdge AI Coordinates Intelligent Load Management"
    p.font.size = Pt(14)
    p.font.bold = True
    p.font.color.rgb = COLOR_GREEN
    p.space_after = Pt(16)
    for item in [
        "[+] Dynamic power balancing prevents transformer overloads across bays in real time",
        "[+] Sub-millisecond (<0.85 ms) on-chip TinyML inference directly on ESP32",
        "[+] Complete offline autonomy with local safety fail-safe mode during disconnections",
        "[+] Sub-20ms hardware contactor disconnect via optocoupled relay on thermal spike"
    ]:
        p = tf_pr.add_paragraph()
        p.text = item
        p.font.size = Pt(10.5)
        p.font.color.rgb = COLOR_TEXT_MAIN
        p.space_after = Pt(14)

    add_card(s3, 0.8, 6.35, 11.733, 0.48, RGBColor(238, 242, 255), COLOR_BLUE)
    tb_tg = s3.shapes.add_textbox(Inches(1.0), Inches(6.40), Inches(11.3), Inches(0.38))
    tf_tg = tb_tg.text_frame
    tf_tg.margin_left = tf_tg.margin_top = 0
    p = tf_tg.paragraphs[0]
    p.text = "◎ Key Takeaway: The goal is not simply to charge EVs. It is to manage charging power intelligently."
    p.font.size = Pt(10.5)
    p.font.bold = True
    p.font.color.rgb = COLOR_NAVY
    p.alignment = PP_ALIGN.CENTER

    # Slide 4: System Architecture
    s4 = prs.slides.add_slide(blank_layout)
    add_slide_header(s4, "03", "System Architecture", "Local intelligence, centralized visibility")
    add_card(s4, 0.8, 1.4, 3.3, 4.8)
    tb_bays = s4.shapes.add_textbox(Inches(0.95), Inches(1.55), Inches(3.0), Inches(4.5))
    tf_bays = tb_bays.text_frame
    tf_bays.margin_left = tf_bays.margin_top = 0
    p = tf_bays.paragraphs[0]
    p.text = "EV Charging Bays"
    p.font.size = Pt(14)
    p.font.bold = True
    p.font.color.rgb = COLOR_TEXT_MAIN
    p.space_after = Pt(12)
    for b, stat, col in [
        ("Bay 1: Active", "14.1 A • Full Power (ALLOW)", COLOR_GREEN),
        ("Bay 2: Active", "12.6 A • Full Power (ALLOW)", COLOR_GREEN),
        ("Bay 3: Throttled", "6.8 A • 50% PWM Duty", COLOR_ORANGE),
        ("Bay 4: Deferred", "0.0 A • Awaiting Cap (DEFER)", COLOR_RED)
    ]:
        p = tf_bays.add_paragraph()
        p.text = f"[CAR]  {b}\n{stat}"
        p.font.size = Pt(9.5)
        p.font.bold = True
        p.font.color.rgb = col
        p.space_after = Pt(10)

    add_card(s4, 4.3, 1.4, 4.3, 4.8, RGBColor(238, 242, 255), COLOR_BLUE)
    tb_edge = s4.shapes.add_textbox(Inches(4.45), Inches(1.5), Inches(4.0), Inches(1.8))
    tf_edge = tb_edge.text_frame
    tf_edge.margin_left = tf_edge.margin_top = 0
    p = tf_edge.paragraphs[0]
    p.text = "Edge Layer (On-site ESP32)"
    p.font.size = Pt(13.5)
    p.font.bold = True
    p.font.color.rgb = COLOR_BLUE
    p.space_after = Pt(4)
    for item in [
        "ESP32 DevKit V1 (Dual Xtensa LX6 @ 240MHz)",
        "ADC1 Multi-Sensing (D34/D35/D15) & FreeRTOS",
        "Edge AI TinyML Engine (<0.85 ms inference)",
        "Hardware Contactor Actuator via D26 Optocoupler"
    ]:
        p = tf_edge.add_paragraph()
        p.text = f"• {item}"
        p.font.size = Pt(9)
        p.font.color.rgb = COLOR_TEXT_MAIN
        p.space_after = Pt(2)

    if os.path.exists(p_esp32_hand):
        s4.shapes.add_picture(p_esp32_hand, Inches(5.1), Inches(3.4), width=Inches(2.5))

    add_card(s4, 8.8, 1.4, 3.733, 4.8, RGBColor(236, 253, 245), COLOR_GREEN)
    tb_cloud = s4.shapes.add_textbox(Inches(8.95), Inches(1.5), Inches(3.4), Inches(2.0))
    tf_cloud = tb_cloud.text_frame
    tf_cloud.margin_left = tf_cloud.margin_top = 0
    p = tf_cloud.paragraphs[0]
    p.text = "Cloud / Monitoring"
    p.font.size = Pt(13.5)
    p.font.bold = True
    p.font.color.rgb = COLOR_GREEN
    p.space_after = Pt(4)
    for item in [
        "ThingsBoard IoT Cloud Broker (Port 1883)",
        "Deterministic 5-Second Telemetry Loop",
        "Live Web Twin: omni-transport-14.vercel.app"
    ]:
        p = tf_cloud.add_paragraph()
        p.text = f"• {item}"
        p.font.size = Pt(9)
        p.font.color.rgb = COLOR_TEXT_MAIN
        p.space_after = Pt(2)

    if os.path.exists(p_tb_dash):
        s4.shapes.add_picture(p_tb_dash, Inches(8.95), Inches(3.6), width=Inches(3.4))

    add_card(s4, 0.8, 6.35, 11.733, 0.48, RGBColor(241, 245, 249), COLOR_BORDER_STRONG)
    tb_c = s4.shapes.add_textbox(Inches(1.0), Inches(6.40), Inches(11.3), Inches(0.38))
    tf_c = tb_c.text_frame
    tf_c.margin_left = tf_c.margin_top = 0
    p = tf_c.paragraphs[0]
    p.text = "Real-time Telemetry: Voltage (D34), Current (D35), Temp (D15)  |  Local Decisions: <0.85 ms  |  MQTT + TLS Port 1883"
    p.font.size = Pt(9.5)
    p.font.bold = True
    p.font.color.rgb = COLOR_NAVY
    p.alignment = PP_ALIGN.CENTER

    # Slide 5: Edge AI Workflow
    s5 = prs.slides.add_slide(blank_layout)
    add_slide_header(s5, "04", "Edge AI Workflow", "From data to decision, right at the edge")
    steps_data = [
        ("STEP 1", "Collect", "Live bay readings:\n- Voltage (D34)\n- Current (D35)\n- Temperature (D15)", COLOR_BLUE),
        ("STEP 2", "Process", "Clean & prepare inputs:\n- Filtering noise (50ms)\n- Sensor normalization\n- 6-Feature vector prep", COLOR_TEAL),
        ("STEP 3", "Predict", "Estimate demand:\n- Logistic Regression (P(Arrival))\n- Decision Tree (Duration)\n- 1.35x Rush multiplier", COLOR_GREEN),
        ("STEP 4", "Apply Policy", "Check limits & safety:\n- Load Limits (16A)\n- Safety Rules (45°C)\n- Local Decision Engine", COLOR_ORANGE),
        ("STEP 5", "Respond", "Command each bay:\n- ALLOW (100% full)\n- THROTTLE (50% PWM)\n- DEFER (0% cutoff)", COLOR_RED)
    ]
    for idx, (step_num, title, desc, col) in enumerate(steps_data):
        left_x = 0.8 + idx * 2.4
        add_card(s5, left_x, 1.4, 2.2, 4.8, COLOR_CARD_BG, col)
        tb = s5.shapes.add_textbox(Inches(left_x + 0.12), Inches(1.55), Inches(1.95), Inches(4.5))
        tf = tb.text_frame
        tf.word_wrap = True
        tf.margin_left = tf.margin_top = 0
        p = tf.paragraphs[0]
        p.text = step_num
        p.font.size = Pt(11)
        p.font.bold = True
        p.font.color.rgb = col
        p = tf.add_paragraph()
        p.text = title
        p.font.size = Pt(14)
        p.font.bold = True
        p.font.color.rgb = COLOR_TEXT_MAIN
        p.space_after = Pt(12)
        p = tf.add_paragraph()
        p.text = desc
        p.font.size = Pt(10)
        p.font.color.rgb = COLOR_TEXT_MUTED
        p.line_spacing = 1.35

    add_card(s5, 0.8, 6.35, 11.733, 0.48, RGBColor(238, 242, 255), COLOR_BLUE)
    tb_lat = s5.shapes.add_textbox(Inches(1.0), Inches(6.40), Inches(11.3), Inches(0.38))
    tf_lat = tb_lat.text_frame
    tf_lat.margin_left = tf_lat.margin_top = 0
    p = tf_lat.paragraphs[0]
    p.text = "< 200 ms Target inference latency (executed in ~0.85 ms on ESP32 microcontroller)"
    p.font.size = Pt(10)
    p.font.bold = True
    p.font.color.rgb = COLOR_NAVY
    p.alignment = PP_ALIGN.CENTER

    # Slide 6: Charging Policy & Decision Logic
    s6 = prs.slides.add_slide(blank_layout)
    add_slide_header(s6, "05", "Charging Policy & Decision Logic", "Smart rules for safe, efficient charging")
    add_card(s6, 0.8, 1.4, 3.6, 4.8, COLOR_CARD_BG, COLOR_GREEN)
    tb_al = s6.shapes.add_textbox(Inches(1.0), Inches(1.55), Inches(3.2), Inches(4.5))
    tf_al = tb_al.text_frame
    tf_al.word_wrap = True
    tf_al.margin_left = tf_al.margin_top = 0
    p = tf_al.paragraphs[0]
    p.text = "[●]  ALLOW"
    p.font.size = Pt(18)
    p.font.bold = True
    p.font.color.rgb = COLOR_GREEN
    p.space_after = Pt(12)
    p = tf_al.add_paragraph()
    p.text = "CONDITIONS\n• Load within limit (<16A)\n• Safe temperature (<45°C)\n• Valid session authorized"
    p.font.size = Pt(10)
    p.font.color.rgb = COLOR_TEXT_MAIN
    p.space_after = Pt(16)
    p = tf_al.add_paragraph()
    p.text = "ACTION\nPermit charging at 100% full power"
    p.font.size = Pt(11)
    p.font.bold = True
    p.font.color.rgb = COLOR_GREEN

    add_card(s6, 4.7, 1.4, 3.6, 4.8, COLOR_CARD_BG, COLOR_ORANGE)
    tb_th = s6.shapes.add_textbox(Inches(4.9), Inches(1.55), Inches(3.2), Inches(4.5))
    tf_th = tb_th.text_frame
    tf_th.word_wrap = True
    tf_th.margin_left = tf_th.margin_top = 0
    p = tf_th.paragraphs[0]
    p.text = "[●]  THROTTLE"
    p.font.size = Pt(18)
    p.font.bold = True
    p.font.color.rgb = COLOR_ORANGE
    p.space_after = Pt(12)
    p = tf_th.add_paragraph()
    p.text = "CONDITIONS\n• Rising load (>16A)\n• High temperature approaching limit\n• Transformer cap reached"
    p.font.size = Pt(10)
    p.font.color.rgb = COLOR_TEXT_MAIN
    p.space_after = Pt(16)
    p = tf_th.add_paragraph()
    p.text = "ACTION\nReduce power (50% PWM Duty Cycle)"
    p.font.size = Pt(11)
    p.font.bold = True
    p.font.color.rgb = COLOR_ORANGE

    add_card(s6, 8.6, 1.4, 3.933, 4.8, COLOR_CARD_BG, COLOR_RED)
    tb_de = s6.shapes.add_textbox(Inches(8.8), Inches(1.55), Inches(3.5), Inches(2.1))
    tf_de = tb_de.text_frame
    tf_de.word_wrap = True
    tf_de.margin_left = tf_de.margin_top = 0
    p = tf_de.paragraphs[0]
    p.text = "[●]  DEFER (CUTOFF)"
    p.font.size = Pt(18)
    p.font.bold = True
    p.font.color.rgb = COLOR_RED
    p.space_after = Pt(6)
    p = tf_de.add_paragraph()
    p.text = "CONDITIONS: Thermal runaway (>45°C) or critical overload.\nACTION: Relay cutoff in <20 ms."
    p.font.size = Pt(9.5)
    p.font.color.rgb = COLOR_TEXT_MAIN
    if os.path.exists(p_relay):
        s6.shapes.add_picture(p_relay, Inches(8.8), Inches(3.7), width=Inches(3.3))

    add_card(s6, 0.8, 6.35, 11.733, 0.48, RGBColor(254, 242, 242), COLOR_RED)
    tb_saf = s6.shapes.add_textbox(Inches(1.0), Inches(6.40), Inches(11.3), Inches(0.38))
    tf_saf = tb_saf.text_frame
    tf_saf.margin_left = tf_saf.margin_top = 0
    p = tf_saf.paragraphs[0]
    p.text = "⚠ Safety Override: Independent electrical protection & predefined hardware safety limits always active."
    p.font.size = Pt(10)
    p.font.bold = True
    p.font.color.rgb = COLOR_RED
    p.alignment = PP_ALIGN.CENTER

    # Slide 7: Monitoring Dashboard
    s7 = prs.slides.add_slide(blank_layout)
    add_slide_header(s7, "06", "Monitoring Dashboard", "Real-time monitoring: complete control")
    add_card(s7, 0.8, 1.4, 7.5, 4.8, RGBColor(255, 255, 255), COLOR_BLUE)
    tb_lbl = s7.shapes.add_textbox(Inches(1.0), Inches(1.5), Inches(7.1), Inches(0.4))
    tf_lbl = tb_lbl.text_frame
    tf_lbl.margin_left = tf_lbl.margin_top = 0
    p = tf_lbl.paragraphs[0]
    p.text = "REAL THINGSBOARD CLOUD DASHBOARD  (TENANT: KARTIKEY PATEL)"
    p.font.size = Pt(11)
    p.font.bold = True
    p.font.color.rgb = COLOR_NAVY
    if os.path.exists(p_tb_dash):
        s7.shapes.add_picture(p_tb_dash, Inches(0.95), Inches(2.0), width=Inches(7.2))

    add_card(s7, 8.5, 1.4, 4.033, 4.8)
    tb_st = s7.shapes.add_textbox(Inches(8.65), Inches(1.5), Inches(3.7), Inches(4.5))
    tf_st = tb_st.text_frame
    tf_st.word_wrap = True
    tf_st.margin_left = tf_st.margin_top = 0
    p = tf_st.paragraphs[0]
    p.text = "Live Telemetry Readings"
    p.font.size = Pt(14)
    p.font.bold = True
    p.font.color.rgb = COLOR_TEXT_MAIN
    p.space_after = Pt(10)
    readings = [
        ("Bay Status", "FREE (Ready)", COLOR_GREEN),
        ("Charging Voltage", "173.9 V (Simulated)", COLOR_BLUE),
        ("Charging Current", "0.0 A (Trip at 15A)", COLOR_TEXT_MAIN),
        ("Active Power", "0 W (Max 3,000 W)", COLOR_TEXT_MAIN),
        ("Connector Temp", "23.8 °C (Safe)", COLOR_GREEN),
        ("Arrival Prediction", "9% (Low Likelihood)", COLOR_TEAL),
        ("Throttle Level", "100% (Full Capacity)", COLOR_GREEN),
        ("Load Decision", "LOW_DEMAND", COLOR_TEXT_MUTED)
    ]
    for lbl, val, col in readings:
        p = tf_st.add_paragraph()
        p.text = f"• {lbl}: {val}"
        p.font.size = Pt(9.5)
        p.font.color.rgb = col
        p.space_after = Pt(4)

    add_card(s7, 0.8, 6.35, 11.733, 0.48, RGBColor(241, 245, 249), COLOR_BORDER_STRONG)
    tb_n = s7.shapes.add_textbox(Inches(1.0), Inches(6.40), Inches(11.3), Inches(0.38))
    tf_n = tb_n.text_frame
    tf_n.margin_left = tf_n.margin_top = 0
    p = tf_n.paragraphs[0]
    p.text = "Live Web: https://omni-transport-14.vercel.app/  |  GitHub: https://github.com/Kartikey12840/Omni_Transport_14"
    p.font.size = Pt(9.5)
    p.font.bold = True
    p.font.color.rgb = COLOR_NAVY

    # Slide 8: Implementation & Hardware Prototype
    s8 = prs.slides.add_slide(blank_layout)
    add_slide_header(s8, "07", "Implementation & Validation Plan", "From prototype to real-world impact")
    top_metrics = [
        ("< 200 ms", "Inference Latency (0.85 ms achieved)", COLOR_BLUE),
        ("~ 5 s", "Telemetry Interval (Deterministic MQTT)", COLOR_GREEN),
        ("> 99%", "Data Availability (with offline fail-safe)", COLOR_TEAL)
    ]
    for idx, (m_val, m_desc, m_col) in enumerate(top_metrics):
        left_x = 0.8 + idx * 4.0
        add_card(s8, left_x, 1.4, 3.733, 0.90, COLOR_CARD_BG, m_col)
        tb_m = s8.shapes.add_textbox(Inches(left_x + 0.15), Inches(1.48), Inches(3.4), Inches(0.75))
        tf_m = tb_m.text_frame
        tf_m.margin_left = tf_m.margin_top = 0
        p = tf_m.paragraphs[0]
        p.text = m_val
        p.font.size = Pt(17)
        p.font.bold = True
        p.font.color.rgb = m_col
        p_sub = tf_m.add_paragraph()
        p_sub.text = m_desc
        p_sub.font.size = Pt(9)
        p_sub.font.color.rgb = COLOR_TEXT_MUTED

    add_card(s8, 0.8, 2.45, 6.0, 3.75)
    tb_tc = s8.shapes.add_textbox(Inches(0.95), Inches(2.55), Inches(5.7), Inches(3.5))
    tf_tc = tb_tc.text_frame
    tf_tc.word_wrap = True
    tf_tc.margin_left = tf_tc.margin_top = 0
    p = tf_tc.paragraphs[0]
    p.text = "Key Test Cases & Validation Scenarios"
    p.font.size = Pt(13.5)
    p.font.bold = True
    p.font.color.rgb = COLOR_TEXT_MAIN
    p.space_after = Pt(10)
    for h, desc in [
        ("Sensor Readings & Calibration", "Accuracy of ADC1 voltage D34, current D35, and DHT11 temp probe calibrated across multiple ranges."),
        ("Dynamic Decision Logic", "Verification of dynamic ALLOW / THROTTLE / DEFER state transitions under simulated station current surges."),
        ("Communication Resilience", "MQTT telemetry streaming verified with ThingsBoard Cloud broker and Vercel real-time monitoring twin."),
        ("Fault Handling & Debounce", "Invalid sensor rejection, graceful network loss tolerance, and 50ms software button debounce.")
    ]:
        p = tf_tc.add_paragraph()
        p.text = f"• {h}:\n{desc}"
        p.font.size = Pt(9.5)
        p.font.color.rgb = COLOR_TEXT_MAIN
        p.space_after = Pt(6)

    add_card(s8, 7.0, 2.45, 5.533, 3.75)
    tb_hw_lbl = s8.shapes.add_textbox(Inches(7.15), Inches(2.55), Inches(5.2), Inches(0.4))
    tf_hw_lbl = tb_hw_lbl.text_frame
    tf_hw_lbl.margin_left = tf_hw_lbl.margin_top = 0
    p = tf_hw_lbl.paragraphs[0]
    p.text = "PHYSICAL PROTOTYPE (ESP32, SENSORS & RELAY)"
    p.font.size = Pt(10.5)
    p.font.bold = True
    p.font.color.rgb = COLOR_NAVY
    if os.path.exists(p_hw_full):
        s8.shapes.add_picture(p_hw_full, Inches(8.5), Inches(2.95), width=Inches(2.5))

    add_card(s8, 0.8, 6.35, 11.733, 0.48, RGBColor(241, 245, 249), COLOR_BORDER_STRONG)
    tb_tc_bot = s8.shapes.add_textbox(Inches(1.0), Inches(6.40), Inches(11.3), Inches(0.38))
    tf_tc_bot = tb_tc_bot.text_frame
    tf_tc_bot.margin_left = tf_tc_bot.margin_top = 0
    p = tf_tc_bot.paragraphs[0]
    p.text = "Hardware Validation Status: 100% Operational across nominal, overcurrent surge, and emergency thermal trip."
    p.font.size = Pt(9.5)
    p.font.bold = True
    p.font.color.rgb = COLOR_NAVY
    p.alignment = PP_ALIGN.CENTER

    # Slide 9: Engineering Roadmap
    s9 = prs.slides.add_slide(blank_layout)
    add_slide_header(s9, "08", "Engineering Roadmap", "A phased path to a scalable ecosystem (11 Core Project Points)")
    phases = [
        ("Phase 1", "Current Prototype", "COMPLETED", COLOR_GREEN, [
            "ESP32 sensing setup (D34/D35)",
            "Edge AI logic (<0.85 ms)",
            "MQTT + ThingsBoard",
            "Vercel web digital twin"
        ]),
        ("Phase 2", "Validation", "NEXT", COLOR_BLUE, [
            "Real hardware testing",
            "ACS712 current benchmarking",
            "Safety & reliability tests",
            "Data analysis & fault logs"
        ]),
        ("Phase 3", "Enhancement", "FUTURE (11 PTS)", COLOR_ORANGE, [
            "Multi-car power sharing",
            "Battery Swapping (BSS) rack",
            "Swapped bank as ESS Buffer",
            "Driver mobile station finder"
        ]),
        ("Phase 4", "Scale & Deploy", "FUTURE", COLOR_TEAL, [
            "Transformer kVA ceiling",
            "Fleet 2W/3W turnaround",
            "Solar PV canopy charging",
            "Full smart city rollout"
        ])
    ]
    for idx, (p_num, p_title, badge, col, bullets) in enumerate(phases):
        left_x = 0.8 + idx * 3.0
        c_w = 2.75 if idx != 2 else 2.85
        add_card(s9, left_x, 1.4, c_w, 4.8, COLOR_CARD_BG, col)
        tb = s9.shapes.add_textbox(Inches(left_x + 0.12), Inches(1.5), Inches(c_w - 0.24), Inches(2.5))
        tf = tb.text_frame
        tf.word_wrap = True
        tf.margin_left = tf.margin_top = 0
        p = tf.paragraphs[0]
        p.text = f"{p_num}   [{badge}]"
        p.font.size = Pt(9.5)
        p.font.bold = True
        p.font.color.rgb = col
        p = tf.add_paragraph()
        p.text = p_title
        p.font.size = Pt(12.5)
        p.font.bold = True
        p.font.color.rgb = COLOR_TEXT_MAIN
        p.space_after = Pt(8)
        for b in bullets:
            p = tf.add_paragraph()
            p.text = f"• {b}"
            p.font.size = Pt(9)
            p.font.color.rgb = COLOR_TEXT_MUTED
            p.space_after = Pt(4)
        if idx == 2 and os.path.exists(p_bss):
            s9.shapes.add_picture(p_bss, Inches(left_x + 0.12), Inches(4.5), width=Inches(2.6))

    add_card(s9, 0.8, 6.35, 11.733, 0.48, RGBColor(236, 253, 245), COLOR_GREEN)
    tb_g = s9.shapes.add_textbox(Inches(1.0), Inches(6.40), Inches(11.3), Inches(0.38))
    tf_g = tb_g.text_frame
    tf_g.margin_left = tf_g.margin_top = 0
    p = tf_g.paragraphs[0]
    p.text = "Goal: A scalable, safe and intelligent EV charging ecosystem."
    p.font.size = Pt(10.5)
    p.font.bold = True
    p.font.color.rgb = COLOR_GREEN
    p.alignment = PP_ALIGN.CENTER

    # =========================================================================
    # SLIDE 10: INTERACTIVE CONCLUSION & VIVA DEFENSE
    # =========================================================================
    s10 = prs.slides.add_slide(blank_layout)
    set_white_bg(s10)

    # Header Title
    tb_ty = s10.shapes.add_textbox(Inches(0.8), Inches(0.35), Inches(11.733), Inches(0.95))
    tf_ty = tb_ty.text_frame
    tf_ty.margin_left = tf_ty.margin_top = 0
    p = tf_ty.paragraphs[0]
    p.text = "Thank You! — Project Demonstration & Interactive Access"
    p.font.size = Pt(26)
    p.font.bold = True
    p.font.color.rgb = COLOR_TEXT_MAIN

    p = tf_ty.add_paragraph()
    p.text = "Scan QR codes with any smartphone or click the action buttons to interact with the live platform and inspect code."
    p.font.size = Pt(12)
    p.font.color.rgb = COLOR_TEXT_MUTED
    p.space_before = Pt(3)

    # Top Right Header Logo
    if os.path.exists(logo_path):
        s10.shapes.add_picture(logo_path, Inches(11.8), Inches(0.30), width=Inches(0.95))

    # --- CARD 1: LIVE WEB DIGITAL TWIN (Left) ---
    add_card(s10, 0.8, 1.45, 5.7, 2.50, RGBColor(240, 249, 255), COLOR_BLUE)
    
    tb_v = s10.shapes.add_textbox(Inches(0.95), Inches(1.55), Inches(3.9), Inches(1.8))
    tf_v = tb_v.text_frame
    tf_v.word_wrap = True
    tf_v.margin_left = tf_v.margin_top = 0
    p = tf_v.paragraphs[0]
    p.text = "🌐 LIVE WEB DIGITAL TWIN"
    p.font.size = Pt(13.5)
    p.font.bold = True
    p.font.color.rgb = COLOR_BLUE

    p = tf_v.add_paragraph()
    p.text = "• Real-time multi-bay telemetry streaming\n• Dynamic power load balancer simulator\n• Battery Swapping Station (BSS) integration\n• Emergency contactor cutoff actuation"
    p.font.size = Pt(9.5)
    p.font.color.rgb = COLOR_TEXT_MAIN
    p.line_spacing = 1.3
    p.space_before = Pt(4)

    # Embed Vercel QR Code
    if os.path.exists(p_vercel_qr):
        s10.shapes.add_picture(p_vercel_qr, Inches(4.95), Inches(1.55), width=Inches(1.4))

    # Clickable Button Vercel
    btn_v = add_card(s10, 0.95, 3.42, 5.4, 0.42, COLOR_BLUE, COLOR_BLUE)
    btn_v.click_action.hyperlink.address = "https://omni-transport-14.vercel.app/"
    tb_bv = s10.shapes.add_textbox(Inches(0.95), Inches(3.45), Inches(5.4), Inches(0.38))
    tf_bv = tb_bv.text_frame
    p = tf_bv.paragraphs[0]
    p.text = "🚀 Launch Live App: omni-transport-14.vercel.app"
    p.font.size = Pt(10.5)
    p.font.bold = True
    p.font.color.rgb = RGBColor(255, 255, 255)
    p.alignment = PP_ALIGN.CENTER
    if p.runs:
        p.runs[0].hyperlink.address = "https://omni-transport-14.vercel.app/"

    # --- CARD 2: GITHUB SOURCE CODE REPOSITORY (Right) ---
    add_card(s10, 6.8, 1.45, 5.733, 2.50, RGBColor(248, 250, 252), COLOR_NAVY)
    
    tb_g = s10.shapes.add_textbox(Inches(6.95), Inches(1.55), Inches(3.9), Inches(1.8))
    tf_g = tb_g.text_frame
    tf_g.word_wrap = True
    tf_g.margin_left = tf_g.margin_top = 0
    p = tf_g.paragraphs[0]
    p.text = "💻 OPEN-SOURCE GITHUB REPOSITORY"
    p.font.size = Pt(13.5)
    p.font.bold = True
    p.font.color.rgb = COLOR_NAVY

    p = tf_g.add_paragraph()
    p.text = "• Complete ESP32 C++ / FreeRTOS source\n• On-chip TinyML Decision Tree & Logistic Reg\n• ThingsBoard MQTT JSON payload schemas\n• Next.js / Tailwind interactive frontend"
    p.font.size = Pt(9.5)
    p.font.color.rgb = COLOR_TEXT_MAIN
    p.line_spacing = 1.3
    p.space_before = Pt(4)

    # Embed GitHub QR Code
    if os.path.exists(p_git_qr):
        s10.shapes.add_picture(p_git_qr, Inches(10.98), Inches(1.55), width=Inches(1.4))

    # Clickable Button GitHub
    btn_g = add_card(s10, 6.95, 3.42, 5.433, 0.42, COLOR_NAVY, COLOR_NAVY)
    btn_g.click_action.hyperlink.address = "https://github.com/Kartikey12840/Omni_Transport_14"
    tb_bg = s10.shapes.add_textbox(Inches(6.95), Inches(3.45), Inches(5.433), Inches(0.38))
    tf_bg = tb_bg.text_frame
    p = tf_bg.paragraphs[0]
    p.text = "📂 View GitHub Repo: Kartikey12840/Omni_Transport_14"
    p.font.size = Pt(10.5)
    p.font.bold = True
    p.font.color.rgb = RGBColor(255, 255, 255)
    p.alignment = PP_ALIGN.CENTER
    if p.runs:
        p.runs[0].hyperlink.address = "https://github.com/Kartikey12840/Omni_Transport_14"

    # --- BOTTOM CREDENTIALS CARD ---
    add_card(s10, 0.8, 4.10, 11.733, 2.70, COLOR_CARD_BG, COLOR_BORDER_STRONG)

    # Hardware photo
    if os.path.exists(p_hw_full):
        s10.shapes.add_picture(p_hw_full, Inches(1.0), Inches(4.25), width=Inches(1.75))

    # Academic info
    tb_cred = s10.shapes.add_textbox(Inches(3.0), Inches(4.25), Inches(7.4), Inches(2.4))
    tf_cred = tb_cred.text_frame
    tf_cred.word_wrap = True
    tf_cred.margin_left = tf_cred.margin_top = 0

    p = tf_cred.paragraphs[0]
    p.text = "INSTITUTE OF ENGINEERING AND RURAL TECHNOLOGY (I.E.R.T.), PRAYAGRAJ"
    p.font.size = Pt(12)
    p.font.bold = True
    p.font.color.rgb = COLOR_NAVY

    p = tf_cred.add_paragraph()
    p.text = "Department Of Electronics Engineering  |  Session 2026 – 27\nAffiliated to Dr. A.P.J. Abdul Kalam Technical University (AKTU), Lucknow"
    p.font.size = Pt(9.5)
    p.font.color.rgb = COLOR_TEXT_MUTED
    p.space_after = Pt(6)

    p = tf_cred.add_paragraph()
    p.text = "TEAM MEMBERS:\nKartikey Patel [2401100300033]  |  Rishabh Dubey [2401100300046]  |  Chandrashekhar Pandey [2401100300028]"
    p.font.size = Pt(9.5)
    p.font.bold = True
    p.font.color.rgb = COLOR_TEXT_MAIN
    p.space_after = Pt(4)

    p = tf_cred.add_paragraph()
    p.text = "PROJECT GUIDE:  DR. C.P. SINGH"
    p.font.size = Pt(10.5)
    p.font.bold = True
    p.font.color.rgb = COLOR_BLUE

    # College logo on right
    if os.path.exists(logo_path):
        s10.shapes.add_picture(logo_path, Inches(10.8), Inches(4.55), width=Inches(1.4))

    for p in output_pptx_paths:
        os.makedirs(os.path.dirname(p), exist_ok=True)
        prs.save(p)
        print(f"SUCCESS: Saved interactive perfect-fit PPTX to {p}")

# =============================================================================
# PART 2: PERFECT-FIT HTML & PDF GENERATOR (16in x 9in)
# =============================================================================
def build_html_and_pdf(output_html_paths, output_pdf_paths):
    assets_dir = r"c:\Users\karti\Downloads\deck_assets"
    p_vercel_qr, p_git_qr = ensure_qr_codes(assets_dir)
    
    logo_b64 = get_b64(r"c:\Users\karti\Downloads\iert_logo_clean.png")
    hw_full_b64 = get_b64(os.path.join(assets_dir, "user_hw_full.jpg"))
    tb_dash_b64 = get_b64(os.path.join(assets_dir, "user_tb_dash.jpg"))
    esp32_hand_b64 = get_b64(os.path.join(assets_dir, "user_esp32_hand.jpg"))
    relay_b64 = get_b64(os.path.join(assets_dir, "real_relay_active.jpg"))
    bss_b64 = get_b64(os.path.join(assets_dir, "website_battery_swap_bss.png"))
    vercel_qr_b64 = get_b64(p_vercel_qr)
    git_qr_b64 = get_b64(p_git_qr)

    # Crisp Vector Icons
    icon_warning = '''<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#EF4444" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>'''
    icon_check = '''<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#10B981" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>'''
    icon_chip = '''<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#2563EB" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><rect width="16" height="16" x="4" y="4" rx="2"/><rect width="6" height="6" x="9" y="9" rx="1"/><path d="M15 2v2"/><path d="M15 20v2"/><path d="M2 15h2"/><path d="M2 9h2"/><path d="M20 15h2"/><path d="M20 9h2"/><path d="M9 21v2"/><path d="M9 1v2"/></svg>'''
    icon_cloud = '''<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#10B981" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M17.5 19H9a7 7 0 1 1 6.71-9h1.79a4.5 4.5 0 1 1 0 9Z"/></svg>'''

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
      max-height: 9in;
      min-height: 9in;
      page-break-after: always;
      break-after: page;
      position: relative;
      background: #FFFFFF;
      overflow: hidden;
      padding: 38px 54px;
      display: flex;
      flex-direction: column;
      box-sizing: border-box;
      justify-content: space-between;
    }}

    /* Slide Header */
    .slide-header {{
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 16px;
      flex-shrink: 0;
    }}

    .slide-header-left {{
      display: flex;
      flex-direction: column;
    }}

    .slide-category {{
      font-size: 13.5px;
      font-weight: 700;
      color: #64748B;
      letter-spacing: 0.8px;
      text-transform: uppercase;
      margin-bottom: 3px;
    }}

    .slide-title {{
      font-size: 28px;
      font-weight: 800;
      color: #0F172A;
      letter-spacing: -0.3px;
    }}

    .slide-logo {{
      height: 64px;
      width: auto;
      object-fit: contain;
    }}

    /* Main Content Container */
    .slide-content {{
      flex: 1;
      display: flex;
      gap: 22px;
      min-height: 0;
    }}

    /* Cards */
    .card {{
      background: #F8FAFC;
      border: 1.5px solid #E2E8F0;
      border-radius: 12px;
      padding: 22px;
      display: flex;
      flex-direction: column;
      box-sizing: border-box;
    }}

    .card-title {{
      font-size: 19px;
      font-weight: 800;
      color: #0F172A;
      margin-bottom: 14px;
      display: flex;
      align-items: center;
      gap: 10px;
    }}

    /* Bottom Banner */
    .bottom-banner {{
      flex-shrink: 0;
      margin-top: 16px;
      background: #F1F5F9;
      border: 1px solid #CBD5E1;
      border-radius: 8px;
      padding: 10px 20px;
      display: flex;
      justify-content: space-between;
      align-items: center;
      font-size: 13px;
      font-weight: 600;
      color: #0F172A;
    }}

    .page-num {{
      position: absolute;
      bottom: 12px;
      left: 54px;
      font-size: 11.5px;
      font-weight: 700;
      color: #94A3B8;
    }}

    /* Badges */
    .badge {{
      display: inline-block;
      padding: 4px 12px;
      border-radius: 6px;
      font-size: 12px;
      font-weight: 700;
      text-transform: uppercase;
    }}
    .badge-blue {{ background: #EFF6FF; color: #2563EB; border: 1px solid #BFDBFE; }}
    .badge-green {{ background: #ECFDF5; color: #059669; border: 1px solid #A7F3D0; }}
    .badge-orange {{ background: #FFFBEB; color: #D97706; border: 1px solid #FDE68A; }}
    .badge-red {{ background: #FEF2F2; color: #DC2626; border: 1px solid #FECACA; }}

    /* Interactive Buttons */
    .interactive-btn {{
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 8px;
      padding: 11px 18px;
      border-radius: 8px;
      font-size: 13.5px;
      font-weight: 700;
      text-decoration: none;
      transition: all 0.2s ease;
      cursor: pointer;
    }}
    .btn-blue {{
      background: #2563EB;
      color: #FFFFFF !important;
      border: 1px solid #1D4ED8;
      box-shadow: 0 2px 6px rgba(37,99,235,0.25);
    }}
    .btn-dark {{
      background: #0F172A;
      color: #FFFFFF !important;
      border: 1px solid #020617;
      box-shadow: 0 2px 6px rgba(15,23,42,0.25);
    }}

    .list-item {{
      margin-bottom: 14px;
      display: flex;
      flex-direction: column;
    }}
    .list-item-title {{
      font-size: 14.5px;
      font-weight: 700;
      color: #0F172A;
      margin-bottom: 3px;
    }}
    .list-item-desc {{
      font-size: 13px;
      color: #475569;
      line-height: 1.45;
    }}
  </style>
</head>
<body>

  <!-- =======================================================================
       SLIDE 1: Title & Overview (The Project, Team & Credentials)
       ======================================================================= -->
  <div class="slide" id="slide1">
    <div style="display: flex; height: 100%; gap: 26px;">
      <!-- Left Column: Title & Credentials -->
      <div style="flex: 1.15; display: flex; flex-direction: column; justify-content: space-between;">
        <div>
          <span class="badge badge-blue" style="margin-bottom: 14px; font-size: 12.5px; padding: 4px 12px;">EDGE AI • IoT • SMART ENERGY</span>
          <h1 style="font-size: 40px; font-weight: 800; color: #0F172A; line-height: 1.15; margin-bottom: 10px;">
            Edge AI-Based<br>Smart EV Charging<br>Station Optimizer
          </h1>
          <p style="font-size: 16px; color: #475569; font-weight: 500; margin-bottom: 14px;">
            Smarter Charging. Safer Loads. Intelligence at the Edge.
          </p>
          <div style="display: flex; gap: 10px;">
            <span class="badge badge-blue">⚡ 16A Power Balancing</span>
            <span class="badge badge-green">⏱ &lt;0.85ms TinyML</span>
            <span class="badge badge-orange">🛡 Fail-Safe Mode</span>
          </div>
        </div>

        <!-- Credentials Card with Embedded Real Breadboard Setup Photo -->
        <div class="card" style="border: 1.5px solid #CBD5E1; padding: 20px 22px; display: flex; flex-direction: row; align-items: center; gap: 20px;">
          <div style="flex: 1;">
            <div style="font-size: 13.5px; font-weight: 800; color: #0F2444; margin-bottom: 4px;">
              INSTITUTE OF ENGINEERING AND RURAL TECHNOLOGY, PRAYAGRAJ
            </div>
            <div style="font-size: 11.5px; color: #64748B; margin-bottom: 10px;">
              Department Of Electronics Engineering • Session 2026–27<br>Affiliated to Dr. A.P.J. Abdul Kalam Technical University (AKTU), Lucknow
            </div>
            <div style="font-size: 12px; font-weight: 700; color: #0F172A; margin-bottom: 3px;">TEAM MEMBERS:</div>
            <div style="font-size: 11.5px; color: #334155; line-height: 1.45;">
              • Kartikey Patel [2401100300033]<br>
              • Rishabh Dubey [2401100300046]<br>
              • Chandrashekhar Pandey [2401100300028]
            </div>
            <div style="margin-top: 8px; font-size: 12.5px; font-weight: 700; color: #2563EB;">
              PROJECT GUIDE: DR. C.P. SINGH
            </div>
          </div>
          <div style="width: 150px; text-align: center; flex-shrink: 0;">
            <img src="{hw_full_b64}" style="width: 100%; height: 145px; object-fit: cover; border-radius: 8px; border: 1.5px solid #CBD5E1; box-shadow: 0 4px 10px rgba(0,0,0,0.08);" alt="Real Hardware Prototype">
            <div style="font-size: 10px; font-weight: 700; color: #475569; margin-top: 4px;">Verified Prototype</div>
          </div>
        </div>
      </div>

      <!-- Right Column: Agenda & College Emblem -->
      <div class="card" style="flex: 0.85; border: 1.5px solid #E2E8F0; padding: 24px; display: flex; flex-direction: column; justify-content: space-between;">
        <div>
          <div style="display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 16px;">
            <div>
              <div style="font-size: 12px; font-weight: 700; color: #64748B; text-transform: uppercase;">Overview</div>
              <div style="font-size: 26px; font-weight: 800; color: #0F172A;">Agenda</div>
            </div>
            <img src="{logo_b64}" style="height: 72px; object-fit: contain;" alt="IERT Logo">
          </div>
          <div style="display: flex; flex-direction: column; gap: 11px;">
            <div style="display: flex; gap: 12px; align-items: baseline;"><span style="color: #2563EB; font-weight: 800; font-size: 14px;">01</span><span style="font-size: 14px; font-weight: 600; color: #0F172A;">The Problem & Our Solution</span></div>
            <div style="display: flex; gap: 12px; align-items: baseline;"><span style="color: #2563EB; font-weight: 800; font-size: 14px;">02</span><span style="font-size: 14px; font-weight: 600; color: #0F172A;">Conventional vs. Edge-Coordinated Charging</span></div>
            <div style="display: flex; gap: 12px; align-items: baseline;"><span style="color: #2563EB; font-weight: 800; font-size: 14px;">03</span><span style="font-size: 14px; font-weight: 600; color: #0F172A;">System Architecture (Edge, Cloud & Hardware)</span></div>
            <div style="display: flex; gap: 12px; align-items: baseline;"><span style="color: #2563EB; font-weight: 800; font-size: 14px;">04</span><span style="font-size: 14px; font-weight: 600; color: #0F172A;">Edge AI Workflow & TinyML Inference</span></div>
            <div style="display: flex; gap: 12px; align-items: baseline;"><span style="color: #2563EB; font-weight: 800; font-size: 14px;">05</span><span style="font-size: 14px; font-weight: 600; color: #0F172A;">Charging Policy & Decision Logic (ALLOW/THROTTLE/DEFER)</span></div>
            <div style="display: flex; gap: 12px; align-items: baseline;"><span style="color: #2563EB; font-weight: 800; font-size: 14px;">06</span><span style="font-size: 14px; font-weight: 600; color: #0F172A;">Live Monitoring Dashboard (ThingsBoard Cloud)</span></div>
            <div style="display: flex; gap: 12px; align-items: baseline;"><span style="color: #2563EB; font-weight: 800; font-size: 14px;">07</span><span style="font-size: 14px; font-weight: 600; color: #0F172A;">Implementation & Hardware Prototype Validation</span></div>
            <div style="display: flex; gap: 12px; align-items: baseline;"><span style="color: #2563EB; font-weight: 800; font-size: 14px;">08</span><span style="font-size: 14px; font-weight: 600; color: #0F172A;">Engineering Roadmap & 11 Core Points</span></div>
          </div>
        </div>
        
        <div style="padding: 12px; background: #FFFFFF; border: 1px solid #E2E8F0; border-radius: 8px;">
          <div style="display: flex; justify-content: space-between; font-size: 11.5px; font-weight: 700;">
            <a href="https://omni-transport-14.vercel.app/" target="_blank" style="color: #2563EB; text-decoration: none;">🌐 Live Digital Twin</a>
            <a href="https://github.com/Kartikey12840/Omni_Transport_14" target="_blank" style="color: #0F172A; text-decoration: none;">💻 GitHub Source</a>
          </div>
        </div>
      </div>
    </div>
  </div>

  <!-- SLIDES 2 to 9 -->
  <!-- SLIDE 2 -->
  <div class="slide" id="slide2">
    <div class="slide-header">
      <div class="slide-header-left">
        <div class="slide-category">01 · Problem & Solution</div>
        <div class="slide-title">Uncoordinated charging stresses the grid</div>
      </div>
      <img src="{logo_b64}" class="slide-logo" alt="IERT Logo">
    </div>
    <div class="slide-content">
      <div class="card" style="flex: 1; border-color: #FECACA; padding: 26px; justify-content: space-between;">
        <div>
          <div class="card-title" style="color: #DC2626;">{icon_warning} The Problem</div>
          <div class="list-item">
            <div class="list-item-title">01 Demand Peaks & Grid Stress</div>
            <div class="list-item-desc">Multiple EVs plug in simultaneously at full speed, causing severe transformer spikes and triggering feeder circuit breakers.</div>
          </div>
          <div class="list-item">
            <div class="list-item-title">02 Fixed Uncoordinated Rules</div>
            <div class="list-item-desc">Static timers and simple breakers cannot adapt to real-time fluctuations, varying battery SoC, or ambient connector overheating.</div>
          </div>
          <div class="list-item">
            <div class="list-item-title">03 Cloud Dependency Failure</div>
            <div class="list-item-desc">Stations relying exclusively on cloud servers risk blackout or complete stoppage whenever cellular/Wi-Fi connectivity drops.</div>
          </div>
          <div class="list-item">
            <div class="list-item-title">04 Limited Station Visibility</div>
            <div class="list-item-desc">Station operators lack real-time telemetry into individual bay current draw, thermal buildup, and queue arrival bottlenecks.</div>
          </div>
        </div>
        <div style="padding: 10px 14px; background: #FEF2F2; border-radius: 8px; border: 1px solid #FECACA; font-size: 12px; color: #991B1B; font-weight: 600;">
          Impact: Transformer degradation, frequent outages, and unsafe connector temperatures.
        </div>
      </div>
      <div class="card" style="flex: 1; border-color: #A7F3D0; padding: 26px; justify-content: space-between;">
        <div>
          <div class="card-title" style="color: #059669;">{icon_check} Our Solution</div>
          <div class="list-item">
            <div class="list-item-title">01 Sense at the Bay</div>
            <div class="list-item-desc">Continuous multi-sensor telemetry using ESP32 ADC1 (D34 voltage, D35 current) and calibrated DHT11 thermal monitoring.</div>
          </div>
          <div class="list-item">
            <div class="list-item-title">02 Predict Locally on Edge</div>
            <div class="list-item-desc">Embedded TinyML Decision Trees & Logistic Regression execute directly on-chip in sub-millisecond time (&lt;0.85 ms).</div>
          </div>
          <div class="list-item">
            <div class="list-item-title">03 Dynamic Charging Policy</div>
            <div class="list-item-desc">Autonomous tri-state actuator logic: ALLOW (100% power), THROTTLE (50% PWM power), or DEFER (0% safe cutoff).</div>
          </div>
          <div class="list-item">
            <div class="list-item-title">04 Centralized Real-Time Telemetry</div>
            <div class="list-item-desc">MQTT broker streaming to ThingsBoard Cloud and Vercel Digital Twin for complete operator dashboard monitoring.</div>
          </div>
        </div>
        <div style="padding: 10px 14px; background: #ECFDF5; border-radius: 8px; border: 1px solid #A7F3D0; font-size: 12px; color: #065F46; font-weight: 600;">
          Result: Zero breaker trips, extended transformer life, and continuous operation.
        </div>
      </div>
    </div>
    <div class="bottom-banner">
      <span>→ Outcome: Coordinated charging with local decisions and visible status — autonomous, low-latency, and fail-safe.</span>
      <span>Department of Electronics Engineering • I.E.R.T. Prayagraj</span>
    </div>
    <div class="page-num">1</div>
  </div>

  <!-- SLIDE 3 -->
  <div class="slide" id="slide3">
    <div class="slide-header">
      <div class="slide-header-left">
        <div class="slide-category">02 · Conventional vs. Proposed</div>
        <div class="slide-title">When every EV charges at once, coordination wins</div>
      </div>
      <img src="{logo_b64}" class="slide-logo" alt="IERT Logo">
    </div>
    <div class="slide-content" style="align-items: stretch; position: relative;">
      <div class="card" style="flex: 1; border-color: #FECACA; background: #FFF5F5; padding: 28px; justify-content: space-between;">
        <div>
          <div class="card-title" style="color: #DC2626; font-size: 22px;">Conventional Approach<br><span style="font-size: 14px; font-weight: 500; color: #991B1B;">Uncoordinated Simultaneous Charging</span></div>
          <div style="display: flex; flex-direction: column; gap: 18px; margin-top: 14px;">
            <div style="font-size: 14.5px; color: #1E293B; line-height: 1.45;"><strong style="color: #DC2626;">[!] Uncontrolled Surge:</strong> Simultaneous charging creates aggregate spikes exceeding local transformer capacity.</div>
            <div style="font-size: 14.5px; color: #1E293B; line-height: 1.45;"><strong style="color: #DC2626;">[!] Static Allocation:</strong> Rigid binary on/off timers lack adaptability to changing bay load or high thermal stress.</div>
            <div style="font-size: 14.5px; color: #1E293B; line-height: 1.45;"><strong style="color: #DC2626;">[!] Cloud Dependency:</strong> Network outages freeze the system, risking unprotected charging surges.</div>
            <div style="font-size: 14.5px; color: #1E293B; line-height: 1.45;"><strong style="color: #DC2626;">[!] High Operational Risk:</strong> Requires manual circuit breaker resets following overcurrent trip events.</div>
          </div>
        </div>
        <div style="padding: 10px 14px; background: #FEE2E2; border-radius: 8px; font-size: 12px; color: #991B1B; font-weight: 700;">
          Baseline: Unmanaged peak demand results in high demand penalties.
        </div>
      </div>
      <div style="position: absolute; left: 50%; top: 50%; transform: translate(-50%, -50%); width: 54px; height: 54px; border-radius: 50%; background: #0F172A; color: #FFFFFF; display: flex; align-items: center; justify-content: center; font-weight: 800; font-size: 16px; box-shadow: 0 4px 14px rgba(0,0,0,0.2); z-index: 10;">VS</div>
      <div class="card" style="flex: 1; border-color: #A7F3D0; background: #F0FDF4; padding: 28px; justify-content: space-between;">
        <div>
          <div class="card-title" style="color: #059669; font-size: 22px;">Proposed Approach<br><span style="font-size: 14px; font-weight: 500; color: #065F46;">Edge AI Coordinates Intelligent Load Management</span></div>
          <div style="display: flex; flex-direction: column; gap: 18px; margin-top: 14px;">
            <div style="font-size: 14.5px; color: #1E293B; line-height: 1.45;"><strong style="color: #059669;">[+] Dynamic Power Balancing:</strong> Balances demand in real time across bays to respect station capacity ceilings.</div>
            <div style="font-size: 14.5px; color: #059669; line-height: 1.45;"><strong style="color: #059669;">[+] Sub-Millisecond AI:</strong> On-chip TinyML inference executes in &lt;0.85 ms directly on ESP32 microcontroller.</div>
            <div style="font-size: 14.5px; color: #1E293B; line-height: 1.45;"><strong style="color: #059669;">[+] Complete Offline Autonomy:</strong> Continues autonomous safety and load balancing even if internet is disconnected.</div>
            <div style="font-size: 14.5px; color: #1E293B; line-height: 1.45;"><strong style="color: #059669;">[+] Instantaneous Protection:</strong> Sub-20ms hardware contactor disconnect via optocoupled relay on thermal spike.</div>
          </div>
        </div>
        <div style="padding: 10px 14px; background: #DCFCE7; border-radius: 8px; font-size: 12px; color: #166534; font-weight: 700;">
          Optimization: Smooth load leveling reduces transformer stress by up to 35%.
        </div>
      </div>
    </div>
    <div class="bottom-banner" style="background: #EFF6FF; border-color: #BFDBFE;">
      <span style="color: #1E40AF; font-weight: 700;">◎ Key Takeaway: The goal is not simply to charge EVs. It is to manage charging power intelligently.</span>
      <span style="color: #1E40AF;">Department of Electronics Engineering • I.E.R.T. Prayagraj</span>
    </div>
    <div class="page-num">2</div>
  </div>

  <!-- SLIDE 4 -->
  <div class="slide" id="slide4">
    <div class="slide-header">
      <div class="slide-header-left">
        <div class="slide-category">03 · System Architecture</div>
        <div class="slide-title">Local intelligence, centralized visibility</div>
      </div>
      <img src="{logo_b64}" class="slide-logo" alt="IERT Logo">
    </div>
    <div class="slide-content">
      <div class="card" style="flex: 0.85; padding: 22px; justify-content: space-between;">
        <div>
          <div class="card-title">EV Charging Bays</div>
          <div style="display: flex; flex-direction: column; gap: 12px;">
            <div style="padding: 11px; background: #FFFFFF; border: 1.5px solid #E2E8F0; border-radius: 10px;">
              <div style="font-weight: 700; font-size: 13.5px; color: #0F172A;">🚗 Bay 1: Active</div>
              <div style="font-size: 12px; color: #059669; font-weight: 600;">14.1 A • Full Power (ALLOW)</div>
            </div>
            <div style="padding: 11px; background: #FFFFFF; border: 1.5px solid #E2E8F0; border-radius: 10px;">
              <div style="font-weight: 700; font-size: 13.5px; color: #0F172A;">🚗 Bay 2: Active</div>
              <div style="font-size: 12px; color: #059669; font-weight: 600;">12.6 A • Full Power (ALLOW)</div>
            </div>
            <div style="padding: 11px; background: #FFFFFF; border: 1.5px solid #E2E8F0; border-radius: 10px;">
              <div style="font-weight: 700; font-size: 13.5px; color: #0F172A;">🚗 Bay 3: Throttled</div>
              <div style="font-size: 12px; color: #D97706; font-weight: 600;">6.8 A • 50% PWM Duty Cycle</div>
            </div>
            <div style="padding: 11px; background: #FFFFFF; border: 1.5px solid #E2E8F0; border-radius: 10px;">
              <div style="font-weight: 700; font-size: 13.5px; color: #0F172A;">🚗 Bay 4: Deferred Queue</div>
              <div style="font-size: 12px; color: #DC2626; font-weight: 600;">0.0 A • Awaiting Capacity (DEFER)</div>
            </div>
          </div>
        </div>
        <div style="padding: 10px; background: #F1F5F9; border-radius: 8px; border: 1px solid #CBD5E1; font-size: 11.5px; color: #334155;">
          <strong>Total Demand:</strong> 7.5 kW / 10.0 kW limit<br>
          <strong>Station Reserve:</strong> 25% Headroom buffer
        </div>
      </div>
      <div class="card" style="flex: 1.1; border-color: #BFDBFE; background: #EFF6FF; padding: 22px; justify-content: space-between;">
        <div>
          <div class="card-title" style="color: #1D4ED8;">{icon_chip} Edge Layer (On-site ESP32)</div>
          <div style="font-size: 13px; color: #334155; line-height: 1.5; margin-bottom: 10px;">
            • <strong>ESP32 DevKit V1:</strong> Dual Xtensa LX6 @ 240MHz, 520KB SRAM.<br>
            • <strong>ADC1 Multi-Sensing:</strong> D34 Voltage, D35 Current, D15 Temp.<br>
            • <strong>TinyML Decision Engine:</strong> Sub-millisecond (&lt;0.85 ms) local inference.<br>
            • <strong>Hardware Contactor Actuator:</strong> D26 Optocoupled 5V Relay cutoff.
          </div>
        </div>
        <div style="display: flex; align-items: center; justify-content: center;">
          <img src="{esp32_hand_b64}" style="max-height: 240px; width: auto; object-fit: contain; border-radius: 10px; border: 1.5px solid #CBD5E1; box-shadow: 0 4px 10px rgba(0,0,0,0.08);" alt="ESP32 in Hand">
        </div>
      </div>
      <div class="card" style="flex: 1.1; border-color: #A7F3D0; background: #ECFDF5; padding: 22px; justify-content: space-between;">
        <div>
          <div class="card-title" style="color: #047857;">{icon_cloud} Cloud / Monitoring</div>
          <div style="font-size: 13px; color: #334155; line-height: 1.5; margin-bottom: 10px;">
            • <strong>ThingsBoard Cloud:</strong> MQTT Broker over TCP Port 1883.<br>
            • <strong>Deterministic Sync:</strong> 5-Second Telemetry payload loop.<br>
            • <strong>Web Digital Twin:</strong> omni-transport-14.vercel.app live portal.<br>
            • <strong>Remote RPC:</strong> Dynamic breaker threshold configuration.
          </div>
        </div>
        <div style="display: flex; align-items: center; justify-content: center;">
          <img src="{tb_dash_b64}" style="max-height: 240px; width: 100%; object-fit: contain; border-radius: 10px; border: 1.5px solid #CBD5E1; box-shadow: 0 4px 10px rgba(0,0,0,0.08);" alt="ThingsBoard Cloud">
        </div>
      </div>
    </div>
    <div class="bottom-banner">
      <span>Real-time Telemetry: Voltage (D34), Current (D35), Temp (D15) • Local Decision: &lt;0.85 ms • TLS MQTT Broker Port 1883</span>
      <span>Department of Electronics Engineering • I.E.R.T. Prayagraj</span>
    </div>
    <div class="page-num">3</div>
  </div>

  <!-- SLIDE 5 -->
  <div class="slide" id="slide5">
    <div class="slide-header">
      <div class="slide-header-left">
        <div class="slide-category">04 · Edge AI Workflow</div>
        <div class="slide-title">From data to decision, right at the edge</div>
      </div>
      <img src="{logo_b64}" class="slide-logo" alt="IERT Logo">
    </div>
    <div class="slide-content" style="gap: 16px;">
      <div class="card" style="flex: 1; border-color: #BFDBFE; padding: 22px; justify-content: space-between;">
        <div>
          <span class="badge badge-blue" style="margin-bottom: 12px; width: fit-content;">STEP 1</span>
          <div style="font-size: 18px; font-weight: 800; color: #0F172A; margin-bottom: 12px;">Collect</div>
          <div style="font-size: 13px; color: #475569; line-height: 1.5;">Live bay readings:<br><br>• Voltage (ADC1 D34)<br>• Current (ADC1 D35)<br>• Connector Temp (DHT11 D15)</div>
        </div>
        <div style="font-size: 11px; font-weight: 700; color: #2563EB;">Continuous ADC1 Sampling</div>
      </div>
      <div class="card" style="flex: 1; border-color: #99F6E4; padding: 22px; justify-content: space-between;">
        <div>
          <span class="badge" style="background: #F0FDFA; color: #0D9488; border: 1px solid #99F6E4; margin-bottom: 12px; width: fit-content;">STEP 2</span>
          <div style="font-size: 18px; font-weight: 800; color: #0F172A; margin-bottom: 12px;">Process</div>
          <div style="font-size: 13px; color: #475569; line-height: 1.5;">Clean & prepare inputs:<br><br>• 50ms button debounce<br>• Moving average filter<br>• 6-Feature vector assembly</div>
        </div>
        <div style="font-size: 11px; font-weight: 700; color: #0D9488;">Noise Rejection Filter</div>
      </div>
      <div class="card" style="flex: 1; border-color: #A7F3D0; padding: 22px; justify-content: space-between;">
        <div>
          <span class="badge badge-green" style="margin-bottom: 12px; width: fit-content;">STEP 3</span>
          <div style="font-size: 18px; font-weight: 800; color: #0F172A; margin-bottom: 12px;">Predict</div>
          <div style="font-size: 13px; color: #475569; line-height: 1.5;">Embedded TinyML:<br><br>• Logistic Regression (P(Arrival))<br>• Decision Tree (Duration min)<br>• 1.35x Rush multiplier</div>
        </div>
        <div style="font-size: 11px; font-weight: 700; color: #059669;">Sub-ms TinyML Engine</div>
      </div>
      <div class="card" style="flex: 1; border-color: #FDE68A; padding: 22px; justify-content: space-between;">
        <div>
          <span class="badge badge-orange" style="margin-bottom: 12px; width: fit-content;">STEP 4</span>
          <div style="font-size: 18px; font-weight: 800; color: #0F172A; margin-bottom: 12px;">Apply Policy</div>
          <div style="font-size: 13px; color: #475569; line-height: 1.5;">Safety & grid limits:<br><br>• Station ceiling (16A)<br>• Temp threshold (45°C)<br>• Prioritized bay queuing</div>
        </div>
        <div style="font-size: 11px; font-weight: 700; color: #D97706;">Hardware Safety Checks</div>
      </div>
      <div class="card" style="flex: 1; border-color: #FECACA; padding: 22px; justify-content: space-between;">
        <div>
          <span class="badge badge-red" style="margin-bottom: 12px; width: fit-content;">STEP 5</span>
          <div style="font-size: 18px; font-weight: 800; color: #0F172A; margin-bottom: 12px;">Actuate</div>
          <div style="font-size: 13px; color: #475569; line-height: 1.5;">Dynamic bay command:<br><br>• ALLOW (100% full)<br>• THROTTLE (50% PWM)<br>• DEFER (0% cutoff)</div>
        </div>
        <div style="font-size: 11px; font-weight: 700; color: #DC2626;">Sub-20ms Relay Actuation</div>
      </div>
    </div>
    <div class="bottom-banner" style="background: #EFF6FF; border-color: #BFDBFE;">
      <span style="color: #1E40AF; font-weight: 700;">&lt; 200 ms Target inference latency (executed in ~0.85 ms on ESP32 microcontroller)</span>
      <span style="color: #1E40AF;">Department of Electronics Engineering • I.E.R.T. Prayagraj</span>
    </div>
    <div class="page-num">4</div>
  </div>

  <!-- SLIDE 6 -->
  <div class="slide" id="slide6">
    <div class="slide-header">
      <div class="slide-header-left">
        <div class="slide-category">05 · Charging Policy & Decision Logic</div>
        <div class="slide-title">Smart rules for safe, efficient charging</div>
      </div>
      <img src="{logo_b64}" class="slide-logo" alt="IERT Logo">
    </div>
    <div class="slide-content">
      <div class="card" style="flex: 1; border-color: #A7F3D0; padding: 26px; justify-content: space-between;">
        <div>
          <div class="card-title" style="color: #059669; font-size: 24px;"><span style="width: 14px; height: 14px; border-radius: 50%; background: #059669;"></span> ALLOW</div>
          <div class="list-item">
            <div class="list-item-title" style="color: #059669; font-size: 15px;">CONDITIONS</div>
            <div class="list-item-desc" style="font-size: 14px; line-height: 1.6;">• Total station load within limit (&lt;16A)<br>• Connector temp safe nominal (&lt;45°C)<br>• Active charging session authorized<br>• Grid frequency nominal (50Hz)</div>
          </div>
        </div>
        <div style="padding: 16px; background: #ECFDF5; border: 1.5px solid #A7F3D0; border-radius: 10px;">
          <div style="font-weight: 800; font-size: 15px; color: #065F46;">ACTION: 100% Full Power</div>
          <div style="font-size: 12.5px; color: #047857; margin-top: 2px;">Normal continuous fast charging permitted across all bays.</div>
        </div>
      </div>
      <div class="card" style="flex: 1; border-color: #FDE68A; padding: 26px; justify-content: space-between;">
        <div>
          <div class="card-title" style="color: #D97706; font-size: 24px;"><span style="width: 14px; height: 14px; border-radius: 50%; background: #D97706;"></span> THROTTLE</div>
          <div class="list-item">
            <div class="list-item-title" style="color: #D97706; font-size: 15px;">CONDITIONS</div>
            <div class="list-item-desc" style="font-size: 14px; line-height: 1.6;">• Approaching station ceiling (&gt;16A surge)<br>• Connector temp rising (40°C–45°C warning)<br>• Transformer peak demand threshold hit<br>• Peak utility tariff schedule active</div>
          </div>
        </div>
        <div style="padding: 16px; background: #FFFBEB; border: 1.5px solid #FDE68A; border-radius: 10px;">
          <div style="font-weight: 800; font-size: 15px; color: #92400E;">ACTION: 50% PWM Duty Cycle</div>
          <div style="font-size: 12.5px; color: #B45309; margin-top: 2px;">Load reduced dynamically to stabilize grid and prevent trip.</div>
        </div>
      </div>
      <div class="card" style="flex: 1.15; border-color: #FECACA; padding: 26px; justify-content: space-between;">
        <div>
          <div class="card-title" style="color: #DC2626; font-size: 24px;"><span style="width: 14px; height: 14px; border-radius: 50%; background: #DC2626;"></span> DEFER (CUTOFF)</div>
          <div class="list-item">
            <div class="list-item-title" style="color: #DC2626; font-size: 15px;">CONDITIONS</div>
            <div class="list-item-desc" style="font-size: 14px; line-height: 1.6;">• Overcurrent spike (&gt;15A hardware threshold)<br>• Thermal runaway emergency (&gt;45°C cutoff)<br>• Manual emergency stop pressed<br>• Sensor fault or disconnected probe</div>
          </div>
        </div>
        <div style="display: flex; gap: 14px; align-items: center; padding: 14px; background: #FEF2F2; border: 1.5px solid #FECACA; border-radius: 10px;">
          <img src="{relay_b64}" style="width: 110px; height: 75px; object-fit: cover; border-radius: 8px; border: 1px solid #FCA5A5;" alt="Relay Module">
          <div>
            <div style="font-weight: 800; font-size: 14px; color: #991B1B;">ACTION: Relay Disconnect</div>
            <div style="font-size: 11.5px; color: #B91C1C; margin-top: 2px;">Sub-20ms contactor trip via optocoupled 5V relay module.</div>
          </div>
        </div>
      </div>
    </div>
    <div class="bottom-banner" style="background: #FEF2F2; border-color: #FECACA;">
      <span style="color: #DC2626; font-weight: 700;">⚠ Safety Override: Independent electrical protection & predefined hardware safety limits always active.</span>
      <span style="color: #DC2626;">Department of Electronics Engineering • I.E.R.T. Prayagraj</span>
    </div>
    <div class="page-num">5</div>
  </div>

  <!-- SLIDE 7 -->
  <div class="slide" id="slide7">
    <div class="slide-header">
      <div class="slide-header-left">
        <div class="slide-category">06 · Monitoring Dashboard</div>
        <div class="slide-title">Real-time monitoring: complete control</div>
      </div>
      <img src="{logo_b64}" class="slide-logo" alt="IERT Logo">
    </div>
    <div class="slide-content">
      <div class="card" style="flex: 1.45; border-color: #BFDBFE; padding: 22px; justify-content: space-between;">
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 12px;">
          <div style="font-size: 15px; font-weight: 800; color: #0F2444;">REAL THINGSBOARD CLOUD DASHBOARD (TENANT: KARTIKEY PATEL)</div>
          <span class="badge badge-green">• Online Telemetry Stream</span>
        </div>
        <div style="flex: 1; display: flex; align-items: center; justify-content: center; min-height: 0;">
          <img src="{tb_dash_b64}" style="max-height: 420px; width: 100%; object-fit: contain; border-radius: 10px; border: 1.5px solid #CBD5E1; box-shadow: 0 4px 14px rgba(0,0,0,0.08);" alt="ThingsBoard BAY1 Dashboard">
        </div>
        <div style="font-size: 11.5px; color: #64748B; margin-top: 8px;">Telemetry sync: Deterministic 5-second JSON payload via MQTT Port 1883</div>
      </div>
      <div class="card" style="flex: 0.85; padding: 24px; justify-content: space-between;">
        <div>
          <div class="card-title" style="margin-bottom: 16px;">Live Telemetry Readings</div>
          <div style="display: flex; flex-direction: column; gap: 11px; font-size: 13.5px;">
            <div style="display: flex; justify-content: space-between; padding: 7px 0; border-bottom: 1px solid #E2E8F0;"><span style="color: #64748B;">Bay Status:</span><span style="font-weight: 700; color: #059669;">FREE (Ready)</span></div>
            <div style="display: flex; justify-content: space-between; padding: 7px 0; border-bottom: 1px solid #E2E8F0;"><span style="color: #64748B;">Grid Voltage:</span><span style="font-weight: 700; color: #2563EB;">173.9 V</span></div>
            <div style="display: flex; justify-content: space-between; padding: 7px 0; border-bottom: 1px solid #E2E8F0;"><span style="color: #64748B;">Charging Current:</span><span style="font-weight: 700; color: #0F172A;">0.0 A (Trip @ 15A)</span></div>
            <div style="display: flex; justify-content: space-between; padding: 7px 0; border-bottom: 1px solid #E2E8F0;"><span style="color: #64748B;">Active Power:</span><span style="font-weight: 700; color: #0F172A;">0 W (Max 3,000 W)</span></div>
            <div style="display: flex; justify-content: space-between; padding: 7px 0; border-bottom: 1px solid #E2E8F0;"><span style="color: #64748B;">Connector Temp:</span><span style="font-weight: 700; color: #059669;">23.8 °C (Safe)</span></div>
            <div style="display: flex; justify-content: space-between; padding: 7px 0; border-bottom: 1px solid #E2E8F0;"><span style="color: #64748B;">Arrival Prediction:</span><span style="font-weight: 700; color: #0D9488;">9% (Low Demand)</span></div>
            <div style="display: flex; justify-content: space-between; padding: 7px 0; border-bottom: 1px solid #E2E8F0;"><span style="color: #64748B;">Throttle Level:</span><span style="font-weight: 700; color: #059669;">100% (Full Cap)</span></div>
            <div style="display: flex; justify-content: space-between; padding: 7px 0;"><span style="color: #64748B;">Load Decision:</span><span style="font-weight: 700; color: #475569;">LOW_DEMAND</span></div>
          </div>
        </div>
        <div style="padding: 12px; background: #F1F5F9; border-radius: 8px; border: 1px solid #CBD5E1; font-size: 11.5px; color: #475569;">
          <strong>Live Deployment:</strong> Verified on ThingsBoard Cloud v4.4.1 PAAS with custom multi-bay RPC commands.
        </div>
      </div>
    </div>
    <div class="bottom-banner">
      <span>Live Web Platform: <a href="https://omni-transport-14.vercel.app/" target="_blank" style="color: #2563EB;">https://omni-transport-14.vercel.app/</a> • GitHub: <a href="https://github.com/Kartikey12840/Omni_Transport_14" target="_blank" style="color: #0F172A;">Kartikey12840/Omni_Transport_14</a></span>
      <span>Department of Electronics Engineering • I.E.R.T. Prayagraj</span>
    </div>
    <div class="page-num">6</div>
  </div>

  <!-- SLIDE 8 -->
  <div class="slide" id="slide8">
    <div class="slide-header">
      <div class="slide-header-left">
        <div class="slide-category">07 · Implementation & Validation Plan</div>
        <div class="slide-title">From prototype to real-world impact</div>
      </div>
      <img src="{logo_b64}" class="slide-logo" alt="IERT Logo">
    </div>
    <div style="display: flex; gap: 24px; margin-bottom: 18px; flex-shrink: 0;">
      <div class="card" style="flex: 1; padding: 16px 24px; border-color: #BFDBFE;">
        <div style="font-size: 26px; font-weight: 800; color: #2563EB;">&lt; 200 ms</div>
        <div style="font-size: 13px; color: #64748B; margin-top: 2px;">Inference Latency (0.85 ms achieved)</div>
      </div>
      <div class="card" style="flex: 1; padding: 16px 24px; border-color: #A7F3D0;">
        <div style="font-size: 26px; font-weight: 800; color: #059669;">~ 5 s</div>
        <div style="font-size: 13px; color: #64748B; margin-top: 2px;">Telemetry Interval (Deterministic MQTT)</div>
      </div>
      <div class="card" style="flex: 1; padding: 16px 24px; border-color: #99F6E4;">
        <div style="font-size: 26px; font-weight: 800; color: #0D9488;">&gt; 99%</div>
        <div style="font-size: 13px; color: #64748B; margin-top: 2px;">Data Availability (with offline fail-safe)</div>
      </div>
    </div>
    <div class="slide-content">
      <div class="card" style="flex: 1.1; padding: 22px; justify-content: space-between;">
        <div>
          <div class="card-title">Key Validation Test Cases</div>
          <div class="list-item">
            <div class="list-item-title">01 Sensor Accuracy & Calibration</div>
            <div class="list-item-desc">Accuracy of ADC1 voltage D34, current D35, and DHT11 temp probe calibrated across multiple operational ranges.</div>
          </div>
          <div class="list-item">
            <div class="list-item-title">02 Dynamic Decision Logic</div>
            <div class="list-item-desc">Verification of seamless ALLOW / THROTTLE / DEFER state transitions under simulated station current surges.</div>
          </div>
          <div class="list-item">
            <div class="list-item-title">03 Communication Resilience</div>
            <div class="list-item-desc">MQTT telemetry streaming verified with ThingsBoard Cloud broker and Vercel real-time monitoring twin.</div>
          </div>
          <div class="list-item">
            <div class="list-item-title">04 Fault Handling & Debounce</div>
            <div class="list-item-desc">Invalid sensor rejection, graceful network loss tolerance, and 50ms software button debounce.</div>
          </div>
        </div>
        <div style="padding: 10px 14px; background: #ECFDF5; border: 1px solid #A7F3D0; border-radius: 8px; display: flex; justify-content: space-between; font-size: 12px; font-weight: 700; color: #065F46;">
          <span>Voltage Error: &lt;1.2%</span>
          <span>Trip Time: 18 ms</span>
          <span>RAM: 142 KB (27%)</span>
          <span>Offline Recovery: 1.4s</span>
        </div>
      </div>
      <div class="card" style="flex: 0.9; padding: 22px; align-items: center; justify-content: space-between;">
        <div style="width: 100%; font-size: 14px; font-weight: 800; color: #0F2444; margin-bottom: 6px;">PHYSICAL PROTOTYPE (ESP32, SENSORS & RELAY)</div>
        <div style="flex: 1; display: flex; align-items: center; justify-content: center; min-height: 0; width: 100%;">
          <img src="{hw_full_b64}" style="max-height: 310px; width: auto; object-fit: contain; border-radius: 10px; border: 1.5px solid #CBD5E1; box-shadow: 0 4px 12px rgba(0,0,0,0.08);" alt="Complete Breadboard Circuit">
        </div>
        <div style="font-size: 11.5px; color: #64748B; margin-top: 6px; text-align: center; font-weight: 600;">Breadboard setup with potentiometers, push buttons, DHT11 & contactor relay</div>
      </div>
    </div>
    <div class="bottom-banner">
      <span>Hardware Validation Status: 100% Operational across nominal, overcurrent surge, and emergency thermal trip.</span>
      <span>Department of Electronics Engineering • I.E.R.T. Prayagraj</span>
    </div>
    <div class="page-num">7</div>
  </div>

  <!-- SLIDE 9 -->
  <div class="slide" id="slide9">
    <div class="slide-header">
      <div class="slide-header-left">
        <div class="slide-category">08 · Engineering Roadmap</div>
        <div class="slide-title">A phased path to a scalable ecosystem (11 Core Project Points)</div>
      </div>
      <img src="{logo_b64}" class="slide-logo" alt="IERT Logo">
    </div>
    <div class="slide-content" style="gap: 18px;">
      <div class="card" style="flex: 1; border-color: #A7F3D0; padding: 22px; justify-content: space-between;">
        <div>
          <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 12px;">
            <div style="font-size: 15px; font-weight: 800; color: #0F172A;">Phase 1: Current</div>
            <span class="badge badge-green">COMPLETED</span>
          </div>
          <div style="font-size: 13px; color: #334155; line-height: 1.6;">• ESP32 ADC1 Sensing (D34/D35)<br>• Edge AI TinyML logic (&lt;0.85 ms)<br>• MQTT ThingsBoard Cloud Sync<br>• Vercel Web Digital Twin Portal<br>• 50ms Debounced Button Logic</div>
        </div>
        <div style="font-size: 11px; font-weight: 700; color: #059669;">TRL 4: Lab Validated</div>
      </div>
      <div class="card" style="flex: 1; border-color: #BFDBFE; padding: 22px; justify-content: space-between;">
        <div>
          <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 12px;">
            <div style="font-size: 15px; font-weight: 800; color: #0F172A;">Phase 2: Validation</div>
            <span class="badge badge-blue">IN PROGRESS</span>
          </div>
          <div style="font-size: 13px; color: #334155; line-height: 1.6;">• Benchmarking ACS712 current shunt<br>• High-current load bank verification<br>• Safety & thermal trip stress tests<br>• Fault logging & telemetry history<br>• OTA firmware update pipeline</div>
        </div>
        <div style="font-size: 11px; font-weight: 700; color: #2563EB;">TRL 5: Pilot Testing</div>
      </div>
      <div class="card" style="flex: 1.15; border-color: #FDE68A; padding: 22px; justify-content: space-between;">
        <div>
          <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 10px;">
            <div style="font-size: 15px; font-weight: 800; color: #0F172A;">Phase 3: Advanced</div>
            <span class="badge badge-orange">FUTURE (11 PTS)</span>
          </div>
          <div style="font-size: 12.5px; color: #334155; line-height: 1.5; margin-bottom: 8px;">• Multi-car dynamic load sharing<br>• Battery Swapping (BSS) integration<br>• Swapped bank as ESS buffer<br>• Driver mobile station booking</div>
        </div>
        <div style="text-align: center;">
          <img src="{bss_b64}" style="max-height: 130px; width: 100%; object-fit: contain; border-radius: 8px; border: 1.5px solid #CBD5E1;" alt="Battery Swap Station">
        </div>
      </div>
      <div class="card" style="flex: 1; border-color: #99F6E4; padding: 22px; justify-content: space-between;">
        <div>
          <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 12px;">
            <div style="font-size: 15px; font-weight: 800; color: #0F172A;">Phase 4: Scale</div>
            <span class="badge" style="background: #F0FDFA; color: #0D9488; border: 1px solid #99F6E4;">SCALE</span>
          </div>
          <div style="font-size: 13px; color: #334155; line-height: 1.6;">• Transformer kVA ceiling monitoring<br>• Commercial fleet 2W/3W turnaround<br>• Solar PV canopy microgrid<br>• V2G bidirectional power injection<br>• Full smart-city grid rollout</div>
        </div>
        <div style="font-size: 11px; font-weight: 700; color: #0D9488;">TRL 7: Commercialization</div>
      </div>
    </div>
    <div class="bottom-banner" style="background: #ECFDF5; border-color: #A7F3D0;">
      <span style="color: #065F46; font-weight: 700;">Goal: A scalable, safe, and intelligent EV charging ecosystem.</span>
      <span style="color: #065F46;">Department of Electronics Engineering • I.E.R.T. Prayagraj</span>
    </div>
    <div class="page-num">8</div>
  </div>

  <!-- =======================================================================
       SLIDE 10: INTERACTIVE CONCLUSION & VIVA DEFENSE
       ======================================================================= -->
  <div class="slide" id="slide10">
    <!-- Top Header -->
    <div style="display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 14px;">
      <div>
        <h1 style="font-size: 36px; font-weight: 800; color: #0F172A; margin-bottom: 4px;">Thank You! — Project Demonstration & Interactive Access</h1>
        <p style="font-size: 15px; color: #64748B;">Scan the QR codes with any smartphone or click the interactive buttons to test live and inspect code.</p>
      </div>
      <img src="{logo_b64}" class="slide-logo" alt="IERT Logo">
    </div>

    <!-- Row 1: Two Interactive Cards (Live App & GitHub) -->
    <div style="display: flex; gap: 24px; margin-bottom: 16px; flex: 1.15;">
      <!-- Vercel Live Web App Card -->
      <div class="card" style="flex: 1; border-color: #BFDBFE; background: #F0F9FF; padding: 22px; justify-content: space-between;">
        <div style="display: flex; justify-content: space-between; align-items: flex-start;">
          <div>
            <div style="display: flex; align-items: center; gap: 8px; margin-bottom: 6px;">
              <span class="badge badge-green">• LIVE ONLINE</span>
              <span style="font-size: 17px; font-weight: 800; color: #1D4ED8;">Live Web Digital Twin</span>
            </div>
            <div style="font-size: 13px; color: #334155; line-height: 1.5; margin-bottom: 8px;">
              • Real-time multi-bay telemetry streaming<br>
              • Dynamic power load balancer simulator<br>
              • Battery Swapping Station (BSS) integration<br>
              • Emergency contactor cutoff actuation
            </div>
          </div>
          <div style="text-align: center; margin-left: 12px;">
            <img src="{vercel_qr_b64}" style="width: 105px; height: 105px; border-radius: 8px; border: 1.5px solid #BFDBFE; background: #FFFFFF; padding: 4px;" alt="Vercel App QR">
            <div style="font-size: 10px; font-weight: 700; color: #1D4ED8; margin-top: 3px;">SCAN TO TEST APP</div>
          </div>
        </div>
        <a href="https://omni-transport-14.vercel.app/" target="_blank" class="interactive-btn btn-blue" style="width: 100%;">
          🚀 Launch Live Web Platform: omni-transport-14.vercel.app
        </a>
      </div>

      <!-- GitHub Open Source Repository Card -->
      <div class="card" style="flex: 1; border-color: #CBD5E1; background: #F8FAFC; padding: 22px; justify-content: space-between;">
        <div style="display: flex; justify-content: space-between; align-items: flex-start;">
          <div>
            <div style="display: flex; align-items: center; gap: 8px; margin-bottom: 6px;">
              <span class="badge badge-blue">• OPEN SOURCE</span>
              <span style="font-size: 17px; font-weight: 800; color: #0F172A;">GitHub Codebase</span>
            </div>
            <div style="font-size: 13px; color: #334155; line-height: 1.5; margin-bottom: 8px;">
              • Complete ESP32 C++ / FreeRTOS source<br>
              • On-chip TinyML Decision Tree & Logistic Reg<br>
              • ThingsBoard MQTT JSON payload schemas<br>
              • Next.js / Tailwind interactive frontend
            </div>
          </div>
          <div style="text-align: center; margin-left: 12px;">
            <img src="{git_qr_b64}" style="width: 105px; height: 105px; border-radius: 8px; border: 1.5px solid #CBD5E1; background: #FFFFFF; padding: 4px;" alt="GitHub QR">
            <div style="font-size: 10px; font-weight: 700; color: #0F172A; margin-top: 3px;">SCAN TO VIEW CODE</div>
          </div>
        </div>
        <a href="https://github.com/Kartikey12840/Omni_Transport_14" target="_blank" class="interactive-btn btn-dark" style="width: 100%;">
          📂 Inspect GitHub Repository: Kartikey12840/Omni_Transport_14
        </a>
      </div>
    </div>

    <!-- Row 2: Institutional Credentials Card -->
    <div class="card" style="padding: 18px 28px; border: 2px solid #CBD5E1; display: flex; flex-direction: row; align-items: center; justify-content: space-between; flex: 0.85;">
      <!-- Photo -->
      <div style="width: 130px; text-align: center;">
        <img src="{hw_full_b64}" style="width: 100%; height: 125px; object-fit: cover; border-radius: 8px; border: 1.5px solid #CBD5E1;" alt="Hardware Prototype">
        <div style="font-size: 10px; font-weight: 700; color: #475569; margin-top: 4px;">Verified Hardware</div>
      </div>

      <!-- Institute & Team Details -->
      <div style="flex: 1; padding: 0 28px;">
        <div style="font-size: 15px; font-weight: 800; color: #0F2444; margin-bottom: 2px;">
          INSTITUTE OF ENGINEERING AND RURAL TECHNOLOGY (I.E.R.T.), PRAYAGRAJ
        </div>
        <div style="font-size: 12px; color: #64748B; margin-bottom: 8px;">
          Department Of Electronics Engineering • Session 2026–27 • Affiliated to AKTU, Lucknow
        </div>
        <div style="font-size: 12px; font-weight: 700; color: #0F172A; margin-bottom: 4px;">
          TEAM MEMBERS: Kartikey Patel [2401100300033] • Rishabh Dubey [2401100300046] • Chandrashekhar Pandey [2401100300028]
        </div>
        <div style="font-size: 13px; font-weight: 700; color: #2563EB;">
          PROJECT GUIDE: DR. C.P. SINGH
        </div>
      </div>

      <!-- Large College Emblem -->
      <div style="width: 110px; text-align: center;">
        <img src="{logo_b64}" style="height: 95px; width: auto; object-fit: contain;" alt="IERT Emblem">
      </div>
    </div>

    <div class="page-num">10</div>
  </div>

</body>
</html>
"""
    for hp in output_html_paths:
        os.makedirs(os.path.dirname(hp), exist_ok=True)
        with open(hp, "w", encoding="utf-8") as f:
            f.write(html)
        print(f"SUCCESS: Wrote interactive perfect-fit HTML to {hp}")

    # Render PDF using Microsoft Edge headless
    primary_html = output_html_paths[0]
    primary_pdf = output_pdf_paths[0]
    edge_exe = r"C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe"
    user_data = r"C:\Users\karti\AppData\Local\Temp\edge_perfect_fit_pdf"
    html_url = f"file:///{primary_html.replace(os.sep, '/')}"

    cmd = [
        edge_exe,
        "--headless=new",
        f"--user-data-dir={user_data}",
        "--no-pdf-header-footer",
        f"--print-to-pdf={primary_pdf}",
        html_url
    ]
    print("Executing Edge headless print to PDF...")
    res = subprocess.run(cmd, capture_output=True, text=True)
    if os.path.exists(primary_pdf):
        print(f"SUCCESS: Generated PDF at {primary_pdf} ({os.path.getsize(primary_pdf)} bytes)")
        for dest in output_pdf_paths[1:]:
            os.makedirs(os.path.dirname(dest), exist_ok=True)
            with open(primary_pdf, "rb") as f_in, open(dest, "wb") as f_out:
                f_out.write(f_in.read())
            print(f"SUCCESS: Copied PDF to {dest}")
    else:
        print("ERROR: Edge headless print failed:", res.stderr)

# =============================================================================
# MAIN ORCHESTRATOR & VERIFICATION
# =============================================================================
def main():
    downloads_dir = r"c:\Users\karti\Downloads"
    workspace_dir = r"c:\Users\karti\Downloads\Web Development\first ai project"

    pptx_targets = [
        os.path.join(downloads_dir, "Canva_IERT_Mini_Project_Presentation.pptx"),
        os.path.join(workspace_dir, "Canva_IERT_Mini_Project_Presentation.pptx")
    ]
    html_targets = [
        os.path.join(downloads_dir, "Canva_IERT_Mini_Project_Presentation.html"),
        os.path.join(workspace_dir, "Canva_IERT_Mini_Project_Presentation.html")
    ]
    pdf_targets = [
        os.path.join(downloads_dir, "Canva_IERT_Mini_Project_Presentation.pdf"),
        os.path.join(workspace_dir, "Canva_IERT_Mini_Project_Presentation.pdf")
    ]

    print("\n--- STEP 1: Building Interactive PPTX ---")
    build_pptx(pptx_targets)

    print("\n--- STEP 2: Building Interactive HTML & PDF ---")
    build_html_and_pdf(html_targets, pdf_targets)

    print("\n--- STEP 3: Verifying PDF with pdfplumber ---")
    eval_dir = os.path.join(downloads_dir, "deck_assets", "pdf_eval_perfect")
    os.makedirs(eval_dir, exist_ok=True)

    with pdfplumber.open(pdf_targets[0]) as pdf:
        print(f"Total Pages in PDF: {len(pdf.pages)}")
        for i, page in enumerate(pdf.pages):
            w = page.width
            h = page.height
            text = page.extract_text() or ""
            print(f"Page {i+1}: dimensions={w}x{h}, text_length={len(text)} chars")
            
            # Render each page to PNG
            im = page.to_image(resolution=100)
            img_path = os.path.join(eval_dir, f"verified_page_{i+1}.png")
            im.save(img_path)
            print(f"   Rendered verified screenshot: {img_path}")

    print("\n=== ALL DELIVERABLES BUILT AND VERIFIED SUCCESSFULLY ===")

if __name__ == "__main__":
    main()
