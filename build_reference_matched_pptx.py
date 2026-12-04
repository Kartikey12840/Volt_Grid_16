# -*- coding: utf-8 -*-
"""
Builds the 10-slide Presentation matching the reference deck layout with real project photos:
- Real ESP32 workbench hardware prototype
- Real 5V optocoupled relay contactor
- Real powered ESP32 DevKit V1 board
- Real ThingsBoard / Vercel web IoT telemetry screenshot
- Real Wokwi simulation circuit diagram
- Real Battery Swapping (BSS) rack screenshot
- Official I.E.R.T. college emblem
"""

import os
from pptx import Presentation
from pptx.util import Inches, Pt
from pptx.dml.color import RGBColor
from pptx.enum.text import PP_ALIGN
from pptx.enum.shapes import MSO_SHAPE

def build_pptx():
    prs = Presentation()
    prs.slide_width = Inches(13.333)
    prs.slide_height = Inches(7.5)
    blank_layout = prs.slide_layouts[6]

    # Reference Color Palette
    COLOR_BG = RGBColor(255, 255, 255)
    COLOR_CARD_BG = RGBColor(248, 250, 252)
    COLOR_TEXT_MAIN = RGBColor(15, 23, 42)       # #0F172A
    COLOR_TEXT_MUTED = RGBColor(71, 85, 105)     # #475569
    COLOR_NAVY = RGBColor(15, 36, 68)            # #0F2444
    COLOR_BORDER = RGBColor(226, 232, 240)       # #E2E8F0
    COLOR_BORDER_STRONG = RGBColor(203, 213, 225)# #CBD5E1

    # Accents matching reference
    COLOR_GREEN = RGBColor(16, 185, 129)         # #10B981
    COLOR_ORANGE = RGBColor(245, 158, 11)        # #F59E0B
    COLOR_RED = RGBColor(239, 68, 68)            # #EF4444
    COLOR_BLUE = RGBColor(59, 130, 246)          # #3B82F6
    COLOR_TEAL = RGBColor(20, 184, 166)          # #14B8A6

    assets_dir = r"c:\Users\karti\Downloads\deck_assets"
    logo_path = r"c:\Users\karti\Downloads\iert_logo_clean.png"
    p_esp32_setup = os.path.join(assets_dir, "real_esp32_setup.jpg")
    p_esp32_pwr = os.path.join(assets_dir, "real_esp32_powered.jpg")
    p_relay = os.path.join(assets_dir, "real_relay_active.jpg")
    p_dashboard = os.path.join(assets_dir, "website_iot_telemetry.png")
    p_wokwi = os.path.join(assets_dir, "wokwi_diagram.png")
    p_bss = os.path.join(assets_dir, "website_battery_swap_bss.png")

    def set_white_bg(slide):
        bg = slide.shapes.add_shape(MSO_SHAPE.RECTANGLE, 0, 0, Inches(13.333), Inches(7.5))
        bg.fill.solid()
        bg.fill.fore_color.rgb = COLOR_BG
        bg.line.fill.background()

    def add_slide_header(slide, slide_num_str, title_str, subtitle_str):
        set_white_bg(slide)
        
        # Slide number & Title
        tb_num = slide.shapes.add_textbox(Inches(0.8), Inches(0.4), Inches(11.0), Inches(0.45))
        tf_num = tb_num.text_frame
        tf_num.margin_left = tf_num.margin_top = 0
        p_n = tf_num.paragraphs[0]
        p_n.text = f"{slide_num_str}  ·  {title_str.upper()}"
        p_n.font.size = Pt(11)
        p_n.font.bold = True
        p_n.font.color.rgb = COLOR_TEXT_MUTED
        p_n.font.name = "Segoe UI"

        tb_title = slide.shapes.add_textbox(Inches(0.8), Inches(0.8), Inches(10.5), Inches(0.55))
        tf_title = tb_title.text_frame
        tf_title.margin_left = tf_title.margin_top = 0
        p_t = tf_title.paragraphs[0]
        p_t.text = subtitle_str
        p_t.font.size = Pt(21)
        p_t.font.bold = True
        p_t.font.color.rgb = COLOR_TEXT_MAIN
        p_t.font.name = "Segoe UI"

        # IERT Logo top right
        if os.path.exists(logo_path):
            slide.shapes.add_picture(logo_path, Inches(12.0), Inches(0.4), width=Inches(0.75))

        # Bottom Page Number
        tb_pg = slide.shapes.add_textbox(Inches(0.8), Inches(7.0), Inches(11.733), Inches(0.35))
        tf_pg = tb_pg.text_frame
        p_pg = tf_pg.paragraphs[0]
        p_pg.text = f"{slide_num_str[-2:] if len(slide_num_str)>=2 else slide_num_str}"
        p_pg.font.size = Pt(10)
        p_pg.font.bold = True
        p_pg.font.color.rgb = COLOR_TEXT_MUTED

    def add_card(slide, left, top, width, height, bg_col=COLOR_CARD_BG, border_col=COLOR_BORDER):
        card = slide.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE, Inches(left), Inches(top), Inches(width), Inches(height))
        card.fill.solid()
        card.fill.fore_color.rgb = bg_col
        card.line.color.rgb = border_col
        card.line.width = Pt(1.2)
        return card

    # =========================================================================
    # SLIDE 1: TITLE & AGENDA + HARDWARE SETUP PHOTO
    # =========================================================================
    s1 = prs.slides.add_slide(blank_layout)
    set_white_bg(s1)

    tb_tag = s1.shapes.add_textbox(Inches(0.8), Inches(0.5), Inches(6.0), Inches(0.4))
    tf_tag = tb_tag.text_frame
    p = tf_tag.paragraphs[0]
    p.text = "EDGE AI  •  IoT  •  SMART ENERGY"
    p.font.size = Pt(11)
    p.font.bold = True
    p.font.color.rgb = COLOR_BLUE
    p.font.name = "Segoe UI"

    tb_m = s1.shapes.add_textbox(Inches(0.8), Inches(0.9), Inches(5.8), Inches(2.2))
    tf_m = tb_m.text_frame
    tf_m.word_wrap = True
    p0 = tf_m.paragraphs[0]
    p0.text = "Edge AI-Based\nSmart EV Charging\nStation Optimizer"
    p0.font.size = Pt(28)
    p0.font.bold = True
    p0.font.color.rgb = COLOR_TEXT_MAIN
    p0.font.name = "Segoe UI"

    p_sub = tf_m.add_paragraph()
    p_sub.text = "Smarter Charging. Safer Loads. Intelligence at the Edge."
    p_sub.font.size = Pt(12)
    p_sub.font.color.rgb = COLOR_TEXT_MUTED
    p_sub.font.name = "Segoe UI"
    p_sub.space_before = Pt(8)

    # Credentials Card with Real Photo
    add_card(s1, 0.8, 3.4, 5.7, 3.4)
    tb_inst = s1.shapes.add_textbox(Inches(1.0), Inches(3.5), Inches(3.8), Inches(3.1))
    tf_inst = tb_inst.text_frame
    tf_inst.word_wrap = True

    p = tf_inst.paragraphs[0]
    p.text = "INSTITUTE OF ENGINEERING AND RURAL TECHNOLOGY, PRAYAGRAJ"
    p.font.size = Pt(10.5)
    p.font.bold = True
    p.font.color.rgb = COLOR_NAVY
    p.font.name = "Segoe UI"

    p = tf_inst.add_paragraph()
    p.text = "Department Of Electronics Engineering  |  Session 2026 – 27\nAffiliated to AKTU, Lucknow"
    p.font.size = Pt(9)
    p.font.color.rgb = COLOR_TEXT_MUTED
    p.space_after = Pt(6)

    p = tf_inst.add_paragraph()
    p.text = "TEAM MEMBERS:"
    p.font.size = Pt(9.5)
    p.font.bold = True
    p.font.color.rgb = COLOR_TEXT_MAIN

    for m in [("Kartikey Patel", "2401100300033"), ("Rishabh Dubey", "2401100300046"), ("Chandrashekhar Pandey", "2401100300028")]:
        p = tf_inst.add_paragraph()
        p.text = f"- {m[0]}  [{m[1]}]"
        p.font.size = Pt(9)
        p.font.color.rgb = COLOR_TEXT_MAIN

    p = tf_inst.add_paragraph()
    p.text = "GUIDE: DR. C.P. SINGH"
    p.font.size = Pt(9.5)
    p.font.bold = True
    p.font.color.rgb = COLOR_BLUE
    p.space_before = Pt(4)

    # Embed Hardware Photo on Slide 1
    if os.path.exists(p_esp32_setup):
        s1.shapes.add_picture(p_esp32_setup, Inches(4.9), Inches(4.2), width=Inches(1.4))

    # Right Side: Agenda / Overview
    add_card(s1, 6.8, 0.5, 5.733, 6.3)
    tb_ag_h = s1.shapes.add_textbox(Inches(7.1), Inches(0.7), Inches(5.0), Inches(0.7))
    tf_ag_h = tb_ag_h.text_frame
    p = tf_ag_h.paragraphs[0]
    p.text = "OVERVIEW"
    p.font.size = Pt(10)
    p.font.bold = True
    p.font.color.rgb = COLOR_TEXT_MUTED
    p = tf_ag_h.add_paragraph()
    p.text = "Agenda"
    p.font.size = Pt(20)
    p.font.bold = True
    p.font.color.rgb = COLOR_TEXT_MAIN

    if os.path.exists(logo_path):
        s1.shapes.add_picture(logo_path, Inches(11.5), Inches(0.7), width=Inches(0.85))

    agenda_items = [
        ("01", "The Problem & Our Solution"),
        ("02", "Conventional vs. Edge-Coordinated Charging"),
        ("03", "System Architecture"),
        ("04", "Edge AI Workflow"),
        ("05", "Charging Policy & Decision Logic"),
        ("06", "Monitoring Dashboard"),
        ("07", "Implementation & Validation Plan"),
        ("08", "Engineering Roadmap & Future Goals")
    ]

    tb_ag_list = s1.shapes.add_textbox(Inches(7.1), Inches(1.5), Inches(5.1), Inches(5.1))
    tf_ag_list = tb_ag_list.text_frame
    tf_ag_list.word_wrap = True
    for idx, (num, label) in enumerate(agenda_items):
        p = tf_ag_list.add_paragraph() if tf_ag_list.paragraphs[0].text else tf_ag_list.paragraphs[0]
        p.text = f"{num}   {label}"
        p.font.size = Pt(11)
        p.font.bold = True
        p.font.color.rgb = COLOR_TEXT_MAIN
        p.font.name = "Segoe UI"
        p.space_after = Pt(10)

    # =========================================================================
    # SLIDE 2: 01 · PROBLEM & SOLUTION
    # =========================================================================
    s2 = prs.slides.add_slide(blank_layout)
    add_slide_header(s2, "01", "Problem & Solution", "Uncoordinated charging stresses the grid")

    add_card(s2, 0.8, 1.5, 5.7, 4.8)
    tb_p = s2.shapes.add_textbox(Inches(1.05), Inches(1.7), Inches(5.2), Inches(4.3))
    tf_p = tb_p.text_frame
    tf_p.word_wrap = True
    p = tf_p.paragraphs[0]
    p.text = "The Problem"
    p.font.size = Pt(16)
    p.font.bold = True
    p.font.color.rgb = COLOR_RED
    p.space_after = Pt(10)

    prob_pts = [
        ("01 Demand Peaks", "Multiple EVs may request charging together, raising station demand."),
        ("02 Fixed Rules", "Static rules don't adapt to changing bay demand or temperature."),
        ("03 Cloud Dependence", "Network delay or connectivity loss can disrupt control."),
        ("04 Limited Visibility", "Harder to monitor bay status and decisions without real-time telemetry.")
    ]
    for h, desc in prob_pts:
        p = tf_p.add_paragraph()
        p.text = f"{h}: {desc}"
        p.font.size = Pt(10.5)
        p.font.color.rgb = COLOR_TEXT_MAIN
        p.space_after = Pt(8)

    add_card(s2, 6.8, 1.5, 5.733, 4.8)
    tb_s = s2.shapes.add_textbox(Inches(7.05), Inches(1.7), Inches(5.2), Inches(4.3))
    tf_s = tb_s.text_frame
    tf_s.word_wrap = True
    p = tf_s.paragraphs[0]
    p.text = "Our Solution"
    p.font.size = Pt(16)
    p.font.bold = True
    p.font.color.rgb = COLOR_GREEN
    p.space_after = Pt(10)

    sol_pts = [
        ("01 Sense at the Bay", "ESP32 reads voltage, current & temperature continuously."),
        ("02 Predict Locally", "Edge AI estimates arrival probability / session duration in <0.85 ms."),
        ("03 Apply Charging Policy", "Configured load limits guide ALLOW, THROTTLE or DEFER."),
        ("04 Monitor Transparently", "MQTT sends telemetry to ThingsBoard for charts, bay states and alerts.")
    ]
    for h, desc in sol_pts:
        p = tf_s.add_paragraph()
        p.text = f"{h}: {desc}"
        p.font.size = Pt(10.5)
        p.font.color.rgb = COLOR_TEXT_MAIN
        p.space_after = Pt(8)

    add_card(s2, 0.8, 6.45, 11.733, 0.55, RGBColor(241, 245, 249), COLOR_BORDER_STRONG)
    tb_out = s2.shapes.add_textbox(Inches(1.0), Inches(6.52), Inches(11.3), Inches(0.4))
    tf_out = tb_out.text_frame
    p = tf_out.paragraphs[0]
    p.text = "Outcome: Coordinated charging with local decisions and visible status — not a claim of measured performance."
    p.font.size = Pt(10.5)
    p.font.bold = True
    p.font.color.rgb = COLOR_TEXT_MAIN

    # =========================================================================
    # SLIDE 3: 02 · CONVENTIONAL VS. PROPOSED
    # =========================================================================
    s3 = prs.slides.add_slide(blank_layout)
    add_slide_header(s3, "02", "Conventional vs. Proposed", "When every EV charges at once, coordination wins")

    add_card(s3, 0.8, 1.5, 5.4, 4.8)
    tb_c = s3.shapes.add_textbox(Inches(1.05), Inches(1.7), Inches(4.9), Inches(4.3))
    tf_c = tb_c.text_frame
    tf_c.word_wrap = True
    p = tf_c.paragraphs[0]
    p.text = "Conventional Approach\nUncoordinated Simultaneous Charging"
    p.font.size = Pt(14)
    p.font.bold = True
    p.font.color.rgb = COLOR_RED
    p.space_after = Pt(16)

    for item in [
        "[!] Simultaneous charging raises aggregate demand",
        "[!] Fixed rules lack adaptability to dynamic loads",
        "[!] Cloud-dependent controls risk latency and network issues"
    ]:
        p = tf_c.add_paragraph()
        p.text = item
        p.font.size = Pt(11)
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

    add_card(s3, 7.15, 1.5, 5.383, 4.8)
    tb_pr = s3.shapes.add_textbox(Inches(7.4), Inches(1.7), Inches(4.9), Inches(4.3))
    tf_pr = tb_pr.text_frame
    tf_pr.word_wrap = True
    p = tf_pr.paragraphs[0]
    p.text = "Proposed Approach\nEdge AI Coordinates Intelligent Load Management"
    p.font.size = Pt(14)
    p.font.bold = True
    p.font.color.rgb = COLOR_GREEN
    p.space_after = Pt(16)

    for item in [
        "[+] Balances demand in real time across active bays",
        "[+] Adaptive and local decision-making (<0.85 ms)",
        "[+] Reliable, low-latency operation without cloud dependency"
    ]:
        p = tf_pr.add_paragraph()
        p.text = item
        p.font.size = Pt(11)
        p.font.color.rgb = COLOR_TEXT_MAIN
        p.space_after = Pt(14)

    add_card(s3, 0.8, 6.45, 11.733, 0.55, RGBColor(238, 242, 255), COLOR_BLUE)
    tb_tg = s3.shapes.add_textbox(Inches(1.0), Inches(6.52), Inches(11.3), Inches(0.4))
    tf_tg = tb_tg.text_frame
    p = tf_tg.paragraphs[0]
    p.text = "The goal is not simply to charge EVs. It is to manage charging intelligently."
    p.font.size = Pt(11)
    p.font.bold = True
    p.font.color.rgb = COLOR_NAVY
    p.alignment = PP_ALIGN.CENTER

    # =========================================================================
    # SLIDE 4: 03 · SYSTEM ARCHITECTURE + REAL ESP32 & CLOUD PHOTOS
    # =========================================================================
    s4 = prs.slides.add_slide(blank_layout)
    add_slide_header(s4, "03", "System Architecture", "Local intelligence, centralized visibility")

    # Bays
    add_card(s4, 0.8, 1.5, 3.4, 4.4, RGBColor(241, 245, 249))
    tb_bays = s4.shapes.add_textbox(Inches(1.0), Inches(1.7), Inches(3.0), Inches(4.0))
    tf_bays = tb_bays.text_frame
    p = tf_bays.paragraphs[0]
    p.text = "EV Charging Bays"
    p.font.size = Pt(14)
    p.font.bold = True
    p.font.color.rgb = COLOR_TEXT_MAIN
    p.space_after = Pt(12)
    for b in ["Bay 1: Active (14.1A)", "Bay 2: Active (12.6A)", "Bay 3: Throttled (50%)", "Bay 4: Deferred Queue"]:
        p = tf_bays.add_paragraph()
        p.text = f"[CAR]  {b}"
        p.font.size = Pt(10)
        p.font.color.rgb = COLOR_TEXT_MAIN
        p.space_after = Pt(8)

    # Edge Layer with Real ESP32 Photo
    add_card(s4, 4.5, 1.5, 4.1, 4.4, RGBColor(238, 242, 255), COLOR_BLUE)
    tb_edge = s4.shapes.add_textbox(Inches(4.7), Inches(1.65), Inches(3.7), Inches(2.3))
    tf_edge = tb_edge.text_frame
    p = tf_edge.paragraphs[0]
    p.text = "Edge Layer (On-site)"
    p.font.size = Pt(13)
    p.font.bold = True
    p.font.color.rgb = COLOR_BLUE
    p.space_after = Pt(6)
    for item in [
        "ESP32 DevKit V1 (Xtensa LX6 240MHz)",
        "ADC1 Multi-Sensing & FreeRTOS Tasks",
        "Edge AI TinyML Engine (<0.85 ms)",
        "Hardware Contactor Actuator (D26)"
    ]:
        p = tf_edge.add_paragraph()
        p.text = f"• {item}"
        p.font.size = Pt(9.5)
        p.font.color.rgb = COLOR_TEXT_MAIN
        p.space_after = Pt(3)

    if os.path.exists(p_esp32_pwr):
        s4.shapes.add_picture(p_esp32_pwr, Inches(4.8), Inches(4.0), width=Inches(3.5))

    # Cloud Layer with Real Dashboard Photo
    add_card(s4, 8.9, 1.5, 3.633, 4.4, RGBColor(236, 253, 245), COLOR_GREEN)
    tb_cloud = s4.shapes.add_textbox(Inches(9.1), Inches(1.65), Inches(3.2), Inches(2.2))
    tf_cloud = tb_cloud.text_frame
    p = tf_cloud.paragraphs[0]
    p.text = "Cloud / Monitoring"
    p.font.size = Pt(13)
    p.font.bold = True
    p.font.color.rgb = COLOR_GREEN
    p.space_after = Pt(6)
    for item in [
        "ThingsBoard IoT Cloud Broker",
        "MQTT Telemetry (TCP Port 1883)",
        "Live Web Twin: omni-transport-14"
    ]:
        p = tf_cloud.add_paragraph()
        p.text = f"• {item}"
        p.font.size = Pt(9.5)
        p.font.color.rgb = COLOR_TEXT_MAIN
        p.space_after = Pt(3)

    if os.path.exists(p_dashboard):
        s4.shapes.add_picture(p_dashboard, Inches(9.1), Inches(3.9), width=Inches(3.2))

    callouts = [
        ("Real-time Data", "Voltage, Current, Temp.", COLOR_BLUE),
        ("Local Decisions", "< 300 ms target (<0.85 ms achieved)", COLOR_GREEN),
        ("Secure Communication", "MQTT + TLS Deterministic 5s", COLOR_TEAL)
    ]
    for idx, (h, desc, col) in enumerate(callouts):
        left_x = 0.8 + idx * 4.0
        add_card(s4, left_x, 6.05, 3.733, 0.85, COLOR_CARD_BG, col)
        tb_c = s4.shapes.add_textbox(Inches(left_x + 0.15), Inches(6.12), Inches(3.4), Inches(0.65))
        tf_c = tb_c.text_frame
        p = tf_c.paragraphs[0]
        p.text = h
        p.font.size = Pt(10.5)
        p.font.bold = True
        p.font.color.rgb = col
        p_sub = tf_c.add_paragraph()
        p_sub.text = desc
        p_sub.font.size = Pt(9.5)
        p_sub.font.color.rgb = COLOR_TEXT_MUTED

    # =========================================================================
    # SLIDE 5: 04 · EDGE AI WORKFLOW
    # =========================================================================
    s5 = prs.slides.add_slide(blank_layout)
    add_slide_header(s5, "04", "Edge AI Workflow", "From data to decision, right at the edge")

    steps_data = [
        ("STEP 1", "Collect", "Live bay readings:\n- Voltage (D34)\n- Current (D35)\n- Temperature (D15)", COLOR_BLUE),
        ("STEP 2", "Process", "Clean & prepare inputs:\n- Filtering noise\n- Normalization\n- Feature Vector Prep", COLOR_TEAL),
        ("STEP 3", "Predict", "Estimate demand:\n- Logistic Regression (Arrival Probability)\n- Decision Tree (Duration)", COLOR_GREEN),
        ("STEP 4", "Apply Policy", "Check limits & safety:\n- Load Limits (16A)\n- Safety Rules (45 deg C)\n- Decision Engine", COLOR_ORANGE),
        ("STEP 5", "Respond", "Command each bay:\n- ALLOW (100%)\n- THROTTLE (50% PWM)\n- DEFER (0% Cutoff)", COLOR_RED)
    ]

    for idx, (step_num, title, desc, col) in enumerate(steps_data):
        left_x = 0.8 + idx * 2.4
        add_card(s5, left_x, 1.6, 2.2, 4.6, COLOR_CARD_BG, col)
        
        tb = s5.shapes.add_textbox(Inches(left_x + 0.12), Inches(1.8), Inches(1.95), Inches(4.2))
        tf = tb.text_frame
        tf.word_wrap = True
        
        p = tf.paragraphs[0]
        p.text = step_num
        p.font.size = Pt(10)
        p.font.bold = True
        p.font.color.rgb = col
        
        p = tf.add_paragraph()
        p.text = title
        p.font.size = Pt(14)
        p.font.bold = True
        p.font.color.rgb = COLOR_TEXT_MAIN
        p.space_after = Pt(10)

        p = tf.add_paragraph()
        p.text = desc
        p.font.size = Pt(10)
        p.font.color.rgb = COLOR_TEXT_MUTED
        p.line_spacing = 1.3

    add_card(s5, 0.8, 6.45, 11.733, 0.55, RGBColor(238, 242, 255), COLOR_BLUE)
    tb_lat = s5.shapes.add_textbox(Inches(1.0), Inches(6.52), Inches(11.3), Inches(0.4))
    tf_lat = tb_lat.text_frame
    p = tf_lat.paragraphs[0]
    p.text = "< 200 ms Target inference latency (design target, executed in ~0.85 ms on ESP32 microcontroller)"
    p.font.size = Pt(10.5)
    p.font.bold = True
    p.font.color.rgb = COLOR_NAVY
    p.alignment = PP_ALIGN.CENTER

    # =========================================================================
    # SLIDE 6: 05 · CHARGING POLICY + RELAY CONTACTOR PHOTO
    # =========================================================================
    s6 = prs.slides.add_slide(blank_layout)
    add_slide_header(s6, "05", "Charging Policy & Decision Logic", "Smart rules for safe, efficient charging")

    # ALLOW
    add_card(s6, 0.8, 1.6, 3.6, 4.6, COLOR_CARD_BG, COLOR_GREEN)
    tb_al = s6.shapes.add_textbox(Inches(1.0), Inches(1.8), Inches(3.2), Inches(4.2))
    tf_al = tb_al.text_frame
    tf_al.word_wrap = True
    p = tf_al.paragraphs[0]
    p.text = "[●]  ALLOW"
    p.font.size = Pt(18)
    p.font.bold = True
    p.font.color.rgb = COLOR_GREEN
    p.space_after = Pt(12)
    p = tf_al.add_paragraph()
    p.text = "CONDITIONS\nLoad within limit (<16A)\nSafe temperature (<45 deg C)\nValid session active"
    p.font.size = Pt(10)
    p.font.color.rgb = COLOR_TEXT_MAIN
    p.space_after = Pt(14)
    p = tf_al.add_paragraph()
    p.text = "ACTION\nPermit charging at 100% full power"
    p.font.size = Pt(10.5)
    p.font.bold = True
    p.font.color.rgb = COLOR_GREEN

    # THROTTLE
    add_card(s6, 4.7, 1.6, 3.6, 4.6, COLOR_CARD_BG, COLOR_ORANGE)
    tb_th = s6.shapes.add_textbox(Inches(4.9), Inches(1.8), Inches(3.2), Inches(4.2))
    tf_th = tb_th.text_frame
    tf_th.word_wrap = True
    p = tf_th.paragraphs[0]
    p.text = "[●]  THROTTLE"
    p.font.size = Pt(18)
    p.font.bold = True
    p.font.color.rgb = COLOR_ORANGE
    p.space_after = Pt(12)
    p = tf_th.add_paragraph()
    p.text = "CONDITIONS\nRising load (>16A)\nHigh temperature approaching limit\nTransformer cap reached"
    p.font.size = Pt(10)
    p.font.color.rgb = COLOR_TEXT_MAIN
    p.space_after = Pt(14)
    p = tf_th.add_paragraph()
    p.text = "ACTION\nReduce power (50% PWM Duty Cycle)"
    p.font.size = Pt(10.5)
    p.font.bold = True
    p.font.color.rgb = COLOR_ORANGE

    # DEFER with Relay Photo
    add_card(s6, 8.6, 1.6, 3.933, 4.6, COLOR_CARD_BG, COLOR_RED)
    tb_de = s6.shapes.add_textbox(Inches(8.8), Inches(1.75), Inches(3.5), Inches(2.2))
    tf_de = tb_de.text_frame
    tf_de.word_wrap = True
    p = tf_de.paragraphs[0]
    p.text = "[●]  DEFER (CUTOFF)"
    p.font.size = Pt(17)
    p.font.bold = True
    p.font.color.rgb = COLOR_RED
    p.space_after = Pt(6)
    p = tf_de.add_paragraph()
    p.text = "CONDITIONS: Thermal runaway (>45 deg C) or critical overload.\nACTION: Relay cutoff in <20 ms."
    p.font.size = Pt(9.5)
    p.font.color.rgb = COLOR_TEXT_MAIN

    if os.path.exists(p_relay):
        s6.shapes.add_picture(p_relay, Inches(8.8), Inches(3.8), width=Inches(3.4))

    add_card(s6, 0.8, 6.45, 11.733, 0.55, RGBColor(254, 242, 242), COLOR_RED)
    tb_saf = s6.shapes.add_textbox(Inches(1.0), Inches(6.52), Inches(11.3), Inches(0.4))
    tf_saf = tb_saf.text_frame
    p = tf_saf.paragraphs[0]
    p.text = "Safety Override: Independent electrical protection & predefined hardware safety limits always active."
    p.font.size = Pt(10.5)
    p.font.bold = True
    p.font.color.rgb = COLOR_RED
    p.alignment = PP_ALIGN.CENTER

    # =========================================================================
    # SLIDE 7: 06 · MONITORING DASHBOARD + LIVE VERCEL PREVIEW
    # =========================================================================
    s7 = prs.slides.add_slide(blank_layout)
    add_slide_header(s7, "06", "Monitoring Dashboard", "Real-time monitoring: complete control")

    kpis = [
        ("Total Bays", "4", COLOR_BLUE),
        ("Active Sessions", "4", COLOR_GREEN),
        ("Total Power", "7.5 kW", COLOR_ORANGE),
        ("System Alerts", "0", COLOR_TEAL)
    ]
    for idx, (label, val, col) in enumerate(kpis):
        left_x = 0.8 + idx * 3.0
        add_card(s7, left_x, 1.5, 2.75, 1.0, COLOR_CARD_BG, col)
        tb_k = s7.shapes.add_textbox(Inches(left_x + 0.15), Inches(1.55), Inches(2.45), Inches(0.85))
        tf_k = tb_k.text_frame
        p = tf_k.paragraphs[0]
        p.text = label.upper()
        p.font.size = Pt(9)
        p.font.bold = True
        p.font.color.rgb = COLOR_TEXT_MUTED
        p_val = tf_k.add_paragraph()
        p_val.text = val
        p_val.font.size = Pt(18)
        p_val.font.bold = True
        p_val.font.color.rgb = col

    # Table on Left
    add_card(s7, 0.8, 2.65, 6.5, 3.65)
    table_shape = s7.shapes.add_table(5, 6, Inches(0.95), Inches(2.8), Inches(6.2), Inches(3.3))
    table = table_shape.table
    table.columns[0].width = Inches(1.0)
    table.columns[1].width = Inches(1.0)
    table.columns[2].width = Inches(1.0)
    table.columns[3].width = Inches(1.0)
    table.columns[4].width = Inches(1.0)
    table.columns[5].width = Inches(1.2)

    tb_headers = ["Bay", "Power", "Volt", "Curr", "Temp", "Decision"]
    for c_idx, h in enumerate(tb_headers):
        cell = table.cell(0, c_idx)
        cell.fill.solid()
        cell.fill.fore_color.rgb = COLOR_NAVY
        p = cell.text_frame.paragraphs[0]
        p.text = h
        p.font.size = Pt(9.5)
        p.font.bold = True
        p.font.color.rgb = RGBColor(255, 255, 255)

    table_rows = [
        ("Bay 1", "3.2 kW", "230V", "14.1A", "28.5°C", "ALLOW"),
        ("Bay 2", "2.8 kW", "229V", "12.6A", "29.1°C", "ALLOW"),
        ("Bay 3", "1.5 kW", "231V", "6.8A", "31.3°C", "THROTTLE"),
        ("Bay 4", "0.0 kW", "0V", "0.0A", "0.0°C", "DEFER")
    ]
    for r_idx, r_data in enumerate(table_rows):
        for c_idx, val in enumerate(r_data):
            cell = table.cell(r_idx + 1, c_idx)
            cell.fill.solid()
            cell.fill.fore_color.rgb = RGBColor(248, 250, 252) if r_idx % 2 == 0 else RGBColor(255, 255, 255)
            p = cell.text_frame.paragraphs[0]
            p.text = val
            p.font.size = Pt(9)
            if c_idx == 5:
                p.font.bold = True
                p.font.color.rgb = COLOR_GREEN if val == "ALLOW" else (COLOR_ORANGE if val == "THROTTLE" else COLOR_RED)
            else:
                p.font.color.rgb = COLOR_TEXT_MAIN

    # Live Dashboard Screenshot on Right
    add_card(s7, 7.5, 2.65, 5.033, 3.65, RGBColor(255, 255, 255), COLOR_BLUE)
    tb_dp = s7.shapes.add_textbox(Inches(7.7), Inches(2.75), Inches(4.6), Inches(0.4))
    tf_dp = tb_dp.text_frame
    p = tf_dp.paragraphs[0]
    p.text = "LIVE VERCEL TELEMETRY PORTAL"
    p.font.size = Pt(10)
    p.font.bold = True
    p.font.color.rgb = COLOR_NAVY

    if os.path.exists(p_dashboard):
        s7.shapes.add_picture(p_dashboard, Inches(7.7), Inches(3.2), width=Inches(4.6))

    add_card(s7, 0.8, 6.45, 11.733, 0.55, RGBColor(241, 245, 249), COLOR_BORDER_STRONG)
    tb_n = s7.shapes.add_textbox(Inches(1.0), Inches(6.52), Inches(11.3), Inches(0.4))
    tf_n = tb_n.text_frame
    p = tf_n.paragraphs[0]
    p.text = "Live Web Platform: https://omni-transport-14.vercel.app/   |   Note: Real-time telemetry streaming over MQTT."
    p.font.size = Pt(10)
    p.font.bold = True
    p.font.color.rgb = COLOR_NAVY

    # =========================================================================
    # SLIDE 8: 07 · IMPLEMENTATION & VALIDATION + WOKWI DIAGRAM
    # =========================================================================
    s8 = prs.slides.add_slide(blank_layout)
    add_slide_header(s8, "07", "Implementation & Validation Plan", "From prototype to real-world impact")

    top_metrics = [
        ("< 200 ms", "Inference Latency (0.85 ms achieved)", COLOR_BLUE),
        ("~ 10 s", "Telemetry Interval (MQTT stream)", COLOR_GREEN),
        ("> 99%", "Data Availability (with offline fail-safe)", COLOR_TEAL)
    ]
    for idx, (m_val, m_desc, m_col) in enumerate(top_metrics):
        left_x = 0.8 + idx * 4.0
        add_card(s8, left_x, 1.5, 3.733, 0.95, COLOR_CARD_BG, m_col)
        tb_m = s8.shapes.add_textbox(Inches(left_x + 0.15), Inches(1.55), Inches(3.4), Inches(0.8))
        tf_m = tb_m.text_frame
        p = tf_m.paragraphs[0]
        p.text = m_val
        p.font.size = Pt(17)
        p.font.bold = True
        p.font.color.rgb = m_col
        p_sub = tf_m.add_paragraph()
        p_sub.text = m_desc
        p_sub.font.size = Pt(9)
        p_sub.font.color.rgb = COLOR_TEXT_MUTED

    # Key Test Cases
    add_card(s8, 0.8, 2.6, 5.7, 4.3)
    tb_tc = s8.shapes.add_textbox(Inches(1.0), Inches(2.75), Inches(5.3), Inches(4.0))
    tf_tc = tb_tc.text_frame
    tf_tc.word_wrap = True
    p = tf_tc.paragraphs[0]
    p.text = "Key Test Cases"
    p.font.size = Pt(14)
    p.font.bold = True
    p.font.color.rgb = COLOR_TEXT_MAIN
    p.space_after = Pt(10)
    for h, desc in [
        ("Sensor Readings", "Accuracy of ADC1 voltage D34, current D35, and DHT11 temp probe."),
        ("Decision Logic", "Dynamic ALLOW / THROTTLE / DEFER state verification under surge."),
        ("Communication", "MQTT telemetry streaming to ThingsBoard broker + Vercel dashboard."),
        ("Fault Handling", "Invalid data rejection, network loss tolerance, 50ms button debounce.")
    ]:
        p = tf_tc.add_paragraph()
        p.text = f"- {h}: {desc}"
        p.font.size = Pt(9.5)
        p.font.color.rgb = COLOR_TEXT_MAIN
        p.space_after = Pt(6)

    # Validation Environment with Wokwi Diagram
    add_card(s8, 6.8, 2.6, 5.733, 4.3)
    tb_ve = s8.shapes.add_textbox(Inches(7.0), Inches(2.75), Inches(5.3), Inches(1.3))
    tf_ve = tb_ve.text_frame
    tf_ve.word_wrap = True
    p = tf_ve.paragraphs[0]
    p.text = "Validation Environment & Simulation"
    p.font.size = Pt(14)
    p.font.bold = True
    p.font.color.rgb = COLOR_TEXT_MAIN
    p.space_after = Pt(4)
    p = tf_ve.add_paragraph()
    p.text = "Virtual simulation & breadboard validation of ESP32 circuit:"
    p.font.size = Pt(9.5)
    p.font.color.rgb = COLOR_TEXT_MUTED

    if os.path.exists(p_wokwi):
        s8.shapes.add_picture(p_wokwi, Inches(7.0), Inches(4.1), width=Inches(5.1))

    # =========================================================================
    # SLIDE 9: 08 · ENGINEERING ROADMAP + BATTERY SWAP PHOTO
    # =========================================================================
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
        add_card(s9, left_x, 1.5, c_w, 4.7, COLOR_CARD_BG, col)
        
        tb = s9.shapes.add_textbox(Inches(left_x + 0.12), Inches(1.65), Inches(c_w - 0.24), Inches(2.5))
        tf = tb.text_frame
        tf.word_wrap = True

        p = tf.paragraphs[0]
        p.text = f"{p_num}   [{badge}]"
        p.font.size = Pt(9)
        p.font.bold = True
        p.font.color.rgb = col
        
        p = tf.add_paragraph()
        p.text = p_title
        p.font.size = Pt(12)
        p.font.bold = True
        p.font.color.rgb = COLOR_TEXT_MAIN
        p.space_after = Pt(6)

        for b in bullets:
            p = tf.add_paragraph()
            p.text = f"- {b}"
            p.font.size = Pt(8.5)
            p.font.color.rgb = COLOR_TEXT_MUTED
            p.space_after = Pt(3)

        # In Phase 3, embed Battery Swapping photo
        if idx == 2 and os.path.exists(p_bss):
            s9.shapes.add_picture(p_bss, Inches(left_x + 0.12), Inches(4.5), width=Inches(2.6))

    add_card(s9, 0.8, 6.45, 11.733, 0.55, RGBColor(236, 253, 245), COLOR_GREEN)
    tb_g = s9.shapes.add_textbox(Inches(1.0), Inches(6.52), Inches(11.3), Inches(0.4))
    tf_g = tb_g.text_frame
    p = tf_g.paragraphs[0]
    p.text = "Goal: A scalable, safe and intelligent EV charging ecosystem."
    p.font.size = Pt(11)
    p.font.bold = True
    p.font.color.rgb = COLOR_GREEN
    p.alignment = PP_ALIGN.CENTER

    # =========================================================================
    # SLIDE 10: THANK YOU! + HARDWARE PHOTO & CREDENTIALS
    # =========================================================================
    s10 = prs.slides.add_slide(blank_layout)
    set_white_bg(s10)

    tb_ty = s10.shapes.add_textbox(Inches(0.8), Inches(0.6), Inches(11.733), Inches(1.3))
    tf_ty = tb_ty.text_frame
    p = tf_ty.paragraphs[0]
    p.text = "Thank You!"
    p.font.size = Pt(38)
    p.font.bold = True
    p.font.color.rgb = COLOR_TEXT_MAIN
    p.alignment = PP_ALIGN.CENTER

    p = tf_ty.add_paragraph()
    p.text = "Any Questions & Discussion Welcomed"
    p.font.size = Pt(15)
    p.font.color.rgb = COLOR_TEXT_MUTED
    p.alignment = PP_ALIGN.CENTER
    p.space_before = Pt(4)

    features = [
        ("[CHARGER]", "Smarter Charging"),
        ("[LEAF]", "Greener Future"),
        ("[CHIP]", "AI at the Edge")
    ]
    for idx, (icon, label) in enumerate(features):
        left_x = 2.2 + idx * 3.2
        add_card(s10, left_x, 2.1, 2.6, 1.4, RGBColor(236, 253, 245), COLOR_GREEN)
        tb_f = s10.shapes.add_textbox(Inches(left_x + 0.1), Inches(2.3), Inches(2.4), Inches(1.0))
        tf_f = tb_f.text_frame
        p = tf_f.paragraphs[0]
        p.text = icon
        p.font.size = Pt(15)
        p.font.bold = True
        p.font.color.rgb = COLOR_GREEN
        p.alignment = PP_ALIGN.CENTER
        p = tf_f.add_paragraph()
        p.text = label
        p.font.size = Pt(12)
        p.font.bold = True
        p.font.color.rgb = COLOR_TEXT_MAIN
        p.alignment = PP_ALIGN.CENTER

    # Credentials Card with Photo & Logo
    add_card(s10, 1.8, 3.8, 9.733, 2.9)
    
    # Photo on left
    if os.path.exists(p_esp32_setup):
        s10.shapes.add_picture(p_esp32_setup, Inches(2.0), Inches(4.0), width=Inches(1.8))

    tb_cred = s10.shapes.add_textbox(Inches(4.1), Inches(3.95), Inches(5.8), Inches(2.5))
    tf_cred = tb_cred.text_frame
    tf_cred.word_wrap = True

    p = tf_cred.paragraphs[0]
    p.text = "INSTITUTE OF ENGINEERING AND RURAL TECHNOLOGY (I.E.R.T.), PRAYAGRAJ"
    p.font.size = Pt(12)
    p.font.bold = True
    p.font.color.rgb = COLOR_NAVY

    p = tf_cred.add_paragraph()
    p.text = "Department Of Electronics Engineering  |  Session 2026 – 27  |  Affiliated to AKTU, Lucknow"
    p.font.size = Pt(10)
    p.font.color.rgb = COLOR_TEXT_MUTED
    p.space_after = Pt(8)

    p = tf_cred.add_paragraph()
    p.text = "TEAM: Kartikey Patel [2401100300033]  |  Rishabh Dubey [2401100300046]  |  Chandrashekhar Pandey [2401100300028]"
    p.font.size = Pt(10)
    p.font.bold = True
    p.font.color.rgb = COLOR_TEXT_MAIN

    p = tf_cred.add_paragraph()
    p.text = "PROJECT GUIDE: DR. C.P. SINGH"
    p.font.size = Pt(10.5)
    p.font.bold = True
    p.font.color.rgb = COLOR_BLUE
    p.space_before = Pt(4)

    p = tf_cred.add_paragraph()
    p.text = "Live Web Digital Twin: https://omni-transport-14.vercel.app/"
    p.font.size = Pt(9.5)
    p.font.bold = True
    p.font.color.rgb = COLOR_TEAL

    # Logo on right
    if os.path.exists(logo_path):
        s10.shapes.add_picture(logo_path, Inches(10.2), Inches(4.3), width=Inches(1.1))

    target_paths = [
        r"c:\Users\karti\Downloads\Canva_IERT_Mini_Project_Presentation.pptx",
        r"c:\Users\karti\Downloads\Web Development\first ai project\Canva_IERT_Mini_Project_Presentation.pptx"
    ]
    for p in target_paths:
        os.makedirs(os.path.dirname(p), exist_ok=True)
        prs.save(p)
        print(f"SUCCESS: Saved reference-matched PPTX with photos to {p}")

if __name__ == "__main__":
    build_pptx()
