# -*- coding: utf-8 -*-
import os
import sys
from pptx import Presentation
from pptx.util import Inches, Pt
from pptx.dml.color import RGBColor
from pptx.enum.text import PP_ALIGN
from pptx.enum.shapes import MSO_SHAPE

def build_plain_academic_deck():
    prs = Presentation()
    prs.slide_width = Inches(13.333)
    prs.slide_height = Inches(7.5)
    blank_layout = prs.slide_layouts[6]

    # Formal Plain Academic Color Grading (Synopsis & College Standard)
    COLOR_BG = RGBColor(255, 255, 255)         # Pure Plain White
    COLOR_NAVY = RGBColor(15, 36, 68)          # #0F2444 - Official Deep AKTU Navy Blue
    COLOR_CARD = RGBColor(248, 250, 252)       # #F8FAFC - Clean Academic Off-White
    COLOR_BORDER = RGBColor(203, 213, 225)     # #CBD5E1 - Formal Muted Border
    COLOR_NAVY_BORDER = RGBColor(30, 58, 138)  # #1E3A8A - Navy Accent Border
    COLOR_TEXT_DARK = RGBColor(15, 23, 42)     # #0F172A - Deep Charcoal Text
    COLOR_TEXT_MUTED = RGBColor(71, 85, 105)   # #475569 - Secondary Muted Text
    COLOR_BLUE_ACCENT = RGBColor(2, 132, 199)  # #0284C7 - Crisp Accent Blue
    COLOR_GREEN_ACCENT = RGBColor(5, 150, 105) # #059669 - Academic Emerald
    COLOR_AMBER_ACCENT = RGBColor(217, 119, 6) # #D97706 - Academic Amber
    COLOR_RED_ACCENT = RGBColor(220, 38, 38)   # #DC2626 - Academic Crimson

    logo_path = r"c:\Users\karti\Downloads\iert_logo_clean.png"

    def set_plain_bg(slide):
        bg = slide.shapes.add_shape(MSO_SHAPE.RECTANGLE, 0, 0, Inches(13.333), Inches(7.5))
        bg.fill.solid()
        bg.fill.fore_color.rgb = COLOR_BG
        bg.line.fill.background()

    def add_page_header(slide, title_text, category_text="DEPARTMENT OF ELECTRONICS ENGINEERING | I.E.R.T. PRAYAGRAJ"):
        set_plain_bg(slide)

        # Formal Navy Top Ribbon
        top_bar = slide.shapes.add_shape(MSO_SHAPE.RECTANGLE, 0, 0, Inches(13.333), Inches(0.12))
        top_bar.fill.solid()
        top_bar.fill.fore_color.rgb = COLOR_NAVY
        top_bar.line.fill.background()

        # Category Badge
        badge = slide.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE, Inches(0.8), Inches(0.35), Inches(5.8), Inches(0.32))
        badge.fill.solid()
        badge.fill.fore_color.rgb = RGBColor(238, 242, 255)
        badge.line.color.rgb = COLOR_NAVY_BORDER
        badge.line.width = Pt(1)
        tf_b = badge.text_frame
        tf_b.margin_left = Inches(0.15)
        tf_b.margin_top = Inches(0.04)
        p_b = tf_b.paragraphs[0]
        p_b.text = category_text.upper()
        p_b.font.size = Pt(8.5)
        p_b.font.bold = True
        p_b.font.color.rgb = COLOR_NAVY
        p_b.font.name = "Segoe UI"

        # Official IERT Logo on top right
        if os.path.exists(logo_path):
            slide.shapes.add_picture(logo_path, Inches(12.0), Inches(0.30), width=Inches(0.75))

        # Main Title
        tb = slide.shapes.add_textbox(Inches(0.75), Inches(0.72), Inches(11.0), Inches(0.65))
        tf = tb.text_frame
        tf.word_wrap = True
        tf.margin_left = tf.margin_top = tf.margin_right = tf.margin_bottom = 0
        p = tf.paragraphs[0]
        p.text = title_text
        p.font.size = Pt(21)
        p.font.bold = True
        p.font.color.rgb = COLOR_NAVY
        p.font.name = "Segoe UI"

        # Separator Line
        bar = slide.shapes.add_shape(MSO_SHAPE.RECTANGLE, Inches(0.8), Inches(1.40), Inches(11.733), Inches(0.02))
        bar.fill.solid()
        bar.fill.fore_color.rgb = COLOR_BORDER
        bar.line.fill.background()

    def add_card(slide, left, top, width, height, title=None, border_color=COLOR_BORDER, fill_color=COLOR_CARD):
        card = slide.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE, Inches(left), Inches(top), Inches(width), Inches(height))
        card.fill.solid()
        card.fill.fore_color.rgb = fill_color
        card.line.color.rgb = border_color
        card.line.width = Pt(1.2)
        if title:
            tb = slide.shapes.add_textbox(Inches(left + 0.2), Inches(top + 0.15), Inches(width - 0.4), Inches(0.45))
            tf = tb.text_frame
            tf.word_wrap = True
            p = tf.paragraphs[0]
            p.text = title
            p.font.size = Pt(12)
            p.font.bold = True
            p.font.color.rgb = COLOR_NAVY
            p.font.name = "Segoe UI"
        return card

    # =========================================================================
    # SLIDE 1: TITLE SLIDE (Plain Color, Formal Academic Fit Page)
    # =========================================================================
    s1 = prs.slides.add_slide(blank_layout)
    set_plain_bg(s1)

    # Top Navy Bar
    top_bar = s1.shapes.add_shape(MSO_SHAPE.RECTANGLE, 0, 0, Inches(13.333), Inches(0.18))
    top_bar.fill.solid()
    top_bar.fill.fore_color.rgb = COLOR_NAVY
    top_bar.line.fill.background()

    # Category Pill
    pill = s1.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE, Inches(0.8), Inches(0.65), Inches(5.2), Inches(0.35))
    pill.fill.solid()
    pill.fill.fore_color.rgb = RGBColor(238, 242, 255)
    pill.line.color.rgb = COLOR_NAVY_BORDER
    pill.line.width = Pt(1)
    tf_p = pill.text_frame
    tf_p.margin_left = Inches(0.15)
    tf_p.margin_top = Inches(0.04)
    p_p = tf_p.paragraphs[0]
    p_p.text = "B.TECH MINI PROJECT PRESENTATION | SESSION 2026-2027"
    p_p.font.size = Pt(9)
    p_p.font.bold = True
    p_p.font.color.rgb = COLOR_NAVY
    p_p.font.name = "Segoe UI"

    # Main Project Title
    tb_title = s1.shapes.add_textbox(Inches(0.8), Inches(1.15), Inches(9.5), Inches(2.1))
    tf_title = tb_title.text_frame
    tf_title.word_wrap = True

    p0 = tf_title.paragraphs[0]
    p0.text = "Edge AI Based Smart EV Charging Station Optimizer"
    p0.font.size = Pt(28)
    p0.font.bold = True
    p0.font.color.rgb = COLOR_NAVY
    p0.font.name = "Segoe UI"
    p0.space_after = Pt(6)

    p1 = tf_title.add_paragraph()
    p1.text = "(Hardware Prototype with Cloud-Connected Edge AI Control)"
    p1.font.size = Pt(15)
    p1.font.bold = True
    p1.font.color.rgb = COLOR_BLUE_ACCENT
    p1.font.name = "Segoe UI"

    # Official IERT Logo (Large on right)
    if os.path.exists(logo_path):
        s1.shapes.add_picture(logo_path, Inches(10.7), Inches(0.90), width=Inches(1.85))

    # University Name Banner
    card_inst = add_card(s1, 0.8, 3.45, 11.733, 0.85, None, COLOR_NAVY_BORDER, RGBColor(241, 245, 249))
    tb_inst = s1.shapes.add_textbox(Inches(1.0), Inches(3.52), Inches(11.3), Inches(0.7))
    tf_inst = tb_inst.text_frame
    p_i = tf_inst.paragraphs[0]
    p_i.text = "INSTITUTE OF ENGINEERING AND RURAL TECHNOLOGY, PRAYAGRAJ"
    p_i.font.size = Pt(13)
    p_i.font.bold = True
    p_i.font.color.rgb = COLOR_NAVY
    p_i.font.name = "Segoe UI"
    p_i_sub = tf_inst.add_paragraph()
    p_i_sub.text = "Department Of Electronics Engineering  |  Affiliated to AKTU, Lucknow"
    p_i_sub.font.size = Pt(11)
    p_i_sub.font.color.rgb = COLOR_BLUE_ACCENT
    p_i_sub.font.name = "Segoe UI"

    # Team Members (Left Card - Full Page Fit)
    c_team = add_card(s1, 0.8, 4.45, 5.7, 2.3, "SUBMITTED BY (TEAM MEMBERS)", COLOR_BORDER)
    tb_team = s1.shapes.add_textbox(Inches(1.0), Inches(4.95), Inches(5.3), Inches(1.7))
    tf_team = tb_team.text_frame
    tf_team.word_wrap = True
    for m in [
        ("Kartikey Patel", "Roll No: 2401100300033"),
        ("Rishabh Dubey", "Roll No: 2401100300046"),
        ("Chandrashekhar Pandey", "Roll No: 2401100300028")
    ]:
        p = tf_team.add_paragraph() if tf_team.paragraphs[0].text else tf_team.paragraphs[0]
        p.text = "- " + m[0] + "  [" + m[1] + "]"
        p.font.size = Pt(11)
        p.font.bold = True
        p.font.color.rgb = COLOR_TEXT_DARK
        p.font.name = "Segoe UI"
        p.space_after = Pt(5)

    # Guidance (Right Card - Full Page Fit)
    c_guide = add_card(s1, 6.8, 4.45, 5.733, 2.3, "UNDER THE GUIDANCE OF", COLOR_BORDER)
    tb_guide = s1.shapes.add_textbox(Inches(7.0), Inches(4.95), Inches(5.3), Inches(1.7))
    tf_guide = tb_guide.text_frame
    tf_guide.word_wrap = True
    p_g = tf_guide.paragraphs[0]
    p_g.text = "DR. C.P. SINGH"
    p_g.font.size = Pt(14)
    p_g.font.bold = True
    p_g.font.color.rgb = COLOR_NAVY
    p_g.font.name = "Segoe UI"
    p_g.space_after = Pt(4)

    for g_line in [
        "Department of Electronics Engineering",
        "Institute of Engineering and Rural Technology (I.E.R.T.), Prayagraj",
        "Hardware Prototype Validated on ESP32 & ThingsBoard Cloud"
    ]:
        p = tf_guide.add_paragraph()
        p.text = g_line
        p.font.size = Pt(11)
        p.font.color.rgb = COLOR_TEXT_MUTED
        p.font.name = "Segoe UI"
        p.space_after = Pt(2)

    # Bottom Live Platform Badge
    tb_bot = s1.shapes.add_textbox(Inches(0.8), Inches(6.85), Inches(11.733), Inches(0.4))
    tf_bot = tb_bot.text_frame
    p_b = tf_bot.paragraphs[0]
    p_b.text = "Live Cloud Platform: https://omni-transport-14.vercel.app/   |   Department of Electronics Engineering"
    p_b.font.size = Pt(10)
    p_b.font.bold = True
    p_b.font.color.rgb = COLOR_NAVY
    p_b.alignment = PP_ALIGN.CENTER

    # =========================================================================
    # SLIDE 2: THE EV GRID CRISIS & NEED FOR EDGE AI (4 Full Grid Cards)
    # =========================================================================
    s2 = prs.slides.add_slide(blank_layout)
    add_page_header(s2, "1. Introduction & Problem Statement")

    cards_s2 = [
        ("01", "PEAK DEMAND SURGES", COLOR_RED_ACCENT, 
         "Uncoordinated simultaneous 16A-32A EV charging causes massive localized power spikes during evening return hours, overloading neighborhood distribution transformers."),
        ("02", "TRANSFORMER THERMAL STRESS", COLOR_AMBER_ACCENT, 
         "Sustained overcurrent draws cause core saturation, winding insulation breakdown, and frequent fuse blowouts or catastrophic transformer burnouts."),
        ("03", "CLOUD LATENCY GAP (1-2s)", COLOR_BLUE_ACCENT, 
         "Cloud-only optimization platforms suffer from 1-2 second network lag and fail during internet dropouts. Electrical grid faults require sub-20ms intervention."),
        ("04", "NEED FOR EDGE AI AUTONOMY", COLOR_GREEN_ACCENT, 
         "Local on-device machine learning executes in under 0.85 ms, providing 100% offline circuit protection and zero server streaming costs.")
    ]

    for idx, (num, h, col, desc) in enumerate(cards_s2):
        left_x = 0.8 + idx * 3.0
        add_card(s2, left_x, 1.6, 2.75, 5.3, None, col)
        
        tb_num = s2.shapes.add_textbox(Inches(left_x + 0.2), Inches(1.8), Inches(2.35), Inches(0.7))
        tf_num = tb_num.text_frame
        p_n = tf_num.paragraphs[0]
        p_n.text = num
        p_n.font.size = Pt(28)
        p_n.font.bold = True
        p_n.font.color.rgb = col
        p_n.font.name = "Segoe UI"

        tb_body = s2.shapes.add_textbox(Inches(left_x + 0.2), Inches(2.6), Inches(2.35), Inches(4.1))
        tf_b = tb_body.text_frame
        tf_b.word_wrap = True
        p_h = tf_b.paragraphs[0]
        p_h.text = h
        p_h.font.size = Pt(11.5)
        p_h.font.bold = True
        p_h.font.color.rgb = COLOR_NAVY
        p_h.font.name = "Segoe UI"
        p_h.space_after = Pt(10)

        p_d = tf_b.add_paragraph()
        p_d.text = desc
        p_d.font.size = Pt(10.5)
        p_d.font.color.rgb = COLOR_TEXT_MUTED
        p_d.font.name = "Segoe UI"
        p_d.line_spacing = 1.3

    # =========================================================================
    # SLIDE 3: OBJECTIVES & OPERATING MODES (Full Page Two-Column)
    # =========================================================================
    s3 = prs.slides.add_slide(blank_layout)
    add_page_header(s3, "2. Objectives & System Operating Modes")

    # Left: Core Objectives (5.7 inches wide)
    add_card(s3, 0.8, 1.6, 5.7, 5.3, "CORE PROJECT OBJECTIVES", COLOR_NAVY_BORDER)
    tb_obj = s3.shapes.add_textbox(Inches(1.0), Inches(2.2), Inches(5.3), Inches(4.5))
    tf_obj = tb_obj.text_frame
    tf_obj.word_wrap = True
    objs = [
        ("Working Hardware Prototype:", "Design and build a physical ESP32-based smart EV charging optimizer."),
        ("Multi-Sensor Sensing:", "Continuously monitor real-time grid line voltage, load current, and connector thermal conditions."),
        ("On-Device TinyML Inference:", "Execute transpiled machine learning models locally on the ESP32 in under 0.85 ms."),
        ("Cloud Telemetry & RPC:", "Stream deterministic 5-second MQTT telemetry to ThingsBoard Cloud while accepting remote RPC commands."),
        ("100% Offline Autonomy:", "Maintain continuous hardware circuit protection and dynamic load shedding even during network dropouts.")
    ]
    for h, b in objs:
        p = tf_obj.add_paragraph() if tf_obj.paragraphs[0].text else tf_obj.paragraphs[0]
        p.text = "- " + h + " " + b
        p.font.size = Pt(10.5)
        p.font.color.rgb = COLOR_TEXT_DARK
        p.font.name = "Segoe UI"
        p.space_after = Pt(8)

    # Right: 5 Operating Modes (5.733 inches wide)
    add_card(s3, 6.8, 1.6, 5.733, 5.3, "5 AUTONOMOUS OPERATING MODES", COLOR_GREEN_ACCENT)
    tb_mod = s3.shapes.add_textbox(Inches(7.0), Inches(2.2), Inches(5.3), Inches(4.5))
    tf_mod = tb_mod.text_frame
    tf_mod.word_wrap = True
    modes = [
        ("01 Monitoring Mode:", "Continuous sensor acquisition and live telemetry streaming to ThingsBoard Cloud dashboard."),
        ("02 Smart Optimization Mode:", "Edge AI automatically evaluates grid limits and commands Allow (100%), Throttle (50%), or Defer (0%)."),
        ("03 Manual Override Mode:", "Operator can manually override contactor relay states via ThingsBoard Cloud dashboard switches."),
        ("04 Alarm & Trip Mode:", "Instant overcurrent trip (>16A) or connector thermal runaway cutoff (>45 deg C)."),
        ("05 Safe Recovery Mode:", "System safely cools down, verifies sensor thresholds, and automatically resumes nominal operation.")
    ]
    for h, b in modes:
        p = tf_mod.add_paragraph() if tf_mod.paragraphs[0].text else tf_mod.paragraphs[0]
        p.text = "- " + h + " " + b
        p.font.size = Pt(10.5)
        p.font.color.rgb = COLOR_TEXT_DARK
        p.font.name = "Segoe UI"
        p.space_after = Pt(8)

    # =========================================================================
    # SLIDE 4: SYSTEM ARCHITECTURE & DATA PIPELINE
    # =========================================================================
    s4 = prs.slides.add_slide(blank_layout)
    add_page_header(s4, "3. System Architecture & 4-Stage Data Pipeline")

    stages = [
        ("STAGE 1: SENSING", COLOR_BLUE_ACCENT, [
            "Grid Voltage (Pin D34 / ADC1)",
            "EV Draw Current (Pin D35 / ADC1)",
            "DHT11 Thermal Probe (Pin D15)",
            "Start Plugin Button (Pin D32)",
            "Stop Plugout Button (Pin D33)",
            "50ms Software Debounce Filter"
        ]),
        ("STAGE 2: EDGE AI INFERENCE", COLOR_GREEN_ACCENT, [
            "6-Feature Input State Vector",
            "Logistic Arrival Regressor P(Arrival)",
            "Decision Tree Duration Regressor",
            "Commute Rush-Hour Multiplier (1.35x)",
            "Ambient Temp Range Loss Factor",
            "Sub-Millisecond Latency (<0.85 ms)"
        ]),
        ("STAGE 3: HARDWARE ACTUATION", COLOR_AMBER_ACCENT, [
            "5V Relay Contactor Module (Pin D26)",
            "Active-LOW Galvanic Optocoupler",
            "50% PWM Duty-Cycle Power Throttling",
            "Green LED (Station Free / Normal Allow)",
            "Red LED (Blink = Throttle, Solid = Trip)",
            "Instant Thermal Shutdown (>45 deg C)"
        ]),
        ("STAGE 4: CLOUD TELEMETRY", COLOR_NAVY_BORDER, [
            "ThingsBoard IoT Cloud Broker",
            "MQTT Telemetry (Port 1883 TCP)",
            "Deterministic 5-Second Cycle",
            "Real-Time Line Voltage & Current Gauges",
            "Thermal Time-Series Curve Display",
            "Bi-Directional Cloud RPC Commands"
        ])
    ]

    for idx, (s_title, s_col, s_bullets) in enumerate(stages):
        left_x = 0.8 + idx * 3.0
        add_card(s4, left_x, 1.6, 2.75, 4.3, s_title, s_col)
        tb = s4.shapes.add_textbox(Inches(left_x + 0.15), Inches(2.2), Inches(2.45), Inches(3.5))
        tf = tb.text_frame
        tf.word_wrap = True
        for bullet in s_bullets:
            p = tf.add_paragraph() if tf.paragraphs[0].text else tf.paragraphs[0]
            p.text = "-> " + bullet
            p.font.size = Pt(10.5)
            p.font.color.rgb = COLOR_TEXT_DARK
            p.font.name = "Segoe UI"
            p.space_after = Pt(6)

    # Bottom Flow Ribbon (Full Page Width)
    add_card(s4, 0.8, 6.05, 11.733, 0.95, None, COLOR_NAVY_BORDER, RGBColor(238, 242, 255))
    tb_flow = s4.shapes.add_textbox(Inches(1.0), Inches(6.15), Inches(11.3), Inches(0.7))
    tf_flow = tb_flow.text_frame
    p = tf_flow.paragraphs[0]
    p.text = "Data Pipeline: Sensors (D34/D35/D15)  -->  ESP32 Edge AI (<0.85 ms)  -->  Contactor & LED Safety Loop  -->  ThingsBoard MQTT (5s)"
    p.font.size = Pt(11)
    p.font.bold = True
    p.font.color.rgb = COLOR_NAVY
    p.font.name = "Segoe UI"

    # =========================================================================
    # SLIDE 5: HARDWARE & SOFTWARE SPECIFICATIONS (Full Page Fit)
    # =========================================================================
    s5 = prs.slides.add_slide(blank_layout)
    add_page_header(s5, "4. Hardware & Software Specifications")

    add_card(s5, 0.8, 1.6, 5.7, 5.3, "HARDWARE COMPONENTS & ENGINEERING", COLOR_NAVY_BORDER)
    tb_hw = s5.shapes.add_textbox(Inches(1.0), Inches(2.2), Inches(5.3), Inches(4.5))
    tf_hw = tb_hw.text_frame
    tf_hw.word_wrap = True
    hw_specs = [
        ("ESP32 DevKit V1:", "Dual-Core Xtensa LX6 @ 240MHz, 320KB internal SRAM, 3.3V logic running FreeRTOS."),
        ("Dedicated ADC1 Channels:", "Pins D34 (Voltage) and D35 (Current) placed exclusively on ADC1, completely eliminating WiFi radio RF interference."),
        ("5V Relay Contactor Module:", "Active-LOW contactor control (Pin D26) isolated via onboard PC817 optocoupler, quenching inductive flyback spikes."),
        ("DHT11 Thermal Sensor:", "Single-wire digital protocol (Pin D15) monitoring connector thermal runaway (0 - 50 deg C)."),
        ("Dual Status LEDs:", "Green (D18 Ready/Allow) and Red (D21 PWM Throttle / Thermal Cutoff).")
    ]
    for h, b in hw_specs:
        p = tf_hw.add_paragraph() if tf_hw.paragraphs[0].text else tf_hw.paragraphs[0]
        p.text = "- " + h + " " + b
        p.font.size = Pt(10.5)
        p.font.color.rgb = COLOR_TEXT_DARK
        p.font.name = "Segoe UI"
        p.space_after = Pt(8)

    add_card(s5, 6.8, 1.6, 5.733, 5.3, "SOFTWARE DEVELOPMENT STACK & PROTOCOLS", COLOR_BLUE_ACCENT)
    tb_sw = s5.shapes.add_textbox(Inches(7.0), Inches(2.2), Inches(5.3), Inches(4.5))
    tf_sw = tb_sw.text_frame
    tf_sw.word_wrap = True
    sw_specs = [
        ("VS Code + PlatformIO:", "Modern embedded C++ development environment with deterministic compiler flags and baud monitoring."),
        ("PubSubClient Library:", "Lightweight, deterministic MQTT client publishing 5-second telemetry payloads over TCP port 1883."),
        ("Adafruit DHT Library:", "Calibrated digital protocol reader for accurate connector thermal sampling."),
        ("ThingsBoard Community Cloud:", "Central cloud IoT broker hosting live telemetry gauges, historical thermal curves, and RPC control."),
        ("Live Web Operations Portal:", "Publicly accessible full digital twin deployed at https://omni-transport-14.vercel.app/")
    ]
    for h, b in sw_specs:
        p = tf_sw.add_paragraph() if tf_sw.paragraphs[0].text else tf_sw.paragraphs[0]
        p.text = "- " + h + " " + b
        p.font.size = Pt(10.5)
        p.font.color.rgb = COLOR_TEXT_DARK
        p.font.name = "Segoe UI"
        p.space_after = Pt(8)

    # =========================================================================
    # SLIDE 6: METHODOLOGY & TECHNICAL PIN MAPPING TABLE
    # =========================================================================
    s6 = prs.slides.add_slide(blank_layout)
    add_page_header(s6, "5. Methodology & GPIO Circuit Pin Mapping")

    # Full Width Table Card
    add_card(s6, 0.8, 1.6, 11.733, 4.0, "COMPLETE GPIO PIN MAPPING & ELECTRICAL SPECIFICATIONS", COLOR_NAVY_BORDER)
    
    # Table shape
    table_shape = s6.shapes.add_table(9, 4, Inches(1.0), Inches(2.15), Inches(11.333), Inches(3.2))
    table = table_shape.table
    table.columns[0].width = Inches(1.6)
    table.columns[1].width = Inches(2.6)
    table.columns[2].width = Inches(2.8)
    table.columns[3].width = Inches(4.333)

    headers = ["ESP32 Pin", "Component / Signal", "Electrical Specification", "Functional Role in EV Optimizer"]
    for c_idx, h in enumerate(headers):
        cell = table.cell(0, c_idx)
        cell.fill.solid()
        cell.fill.fore_color.rgb = COLOR_NAVY
        p = cell.text_frame.paragraphs[0]
        p.text = h
        p.font.size = Pt(10.5)
        p.font.bold = True
        p.font.color.rgb = RGBColor(255, 255, 255)
        p.font.name = "Segoe UI"

    rows_data = [
        ("GPIO 26", "5V Relay Contactor", "Active-LOW, Optocoupled PC817", "Main power contactor; isolates EV charger on fault"),
        ("GPIO 32", "Start Push Button", "INPUT_PULLUP, 50ms Debounce", "Initiates EV charging session on physical press"),
        ("GPIO 33", "Stop Push Button", "INPUT_PULLUP, 50ms Debounce", "Safely terminates session; opens relay before plugout"),
        ("GPIO 34", "Voltage Potentiometer", "ADC1_CH6 (12-bit, 0-3.3V)", "Simulates AC grid line voltage (0.0V - 250.0V AC)"),
        ("GPIO 35", "Current Potentiometer", "ADC1_CH7 (12-bit, 0-3.3V)", "Simulates EV load draw current (0.0A - 32.0A RMS)"),
        ("GPIO 15", "DHT11 Thermal Sensor", "Single-Wire Digital Protocol", "Monitors connector thermal runaway (0 - 50 deg C)"),
        ("GPIO 18", "Green Status LED", "Active-HIGH Digital Output", "Station Ready / Normal 100% Allow state indicator"),
        ("GPIO 21", "Red Status LED", "Active-HIGH Digital Output", "Blinking = 50% PWM Throttle; Solid = Thermal Trip")
    ]

    for r_idx, r_data in enumerate(rows_data):
        for c_idx, val in enumerate(r_data):
            cell = table.cell(r_idx + 1, c_idx)
            cell.fill.solid()
            cell.fill.fore_color.rgb = RGBColor(248, 250, 252) if r_idx % 2 == 0 else RGBColor(255, 255, 255)
            p = cell.text_frame.paragraphs[0]
            p.text = val
            p.font.size = Pt(9.5)
            p.font.color.rgb = COLOR_TEXT_DARK
            p.font.name = "Segoe UI"

    # Bottom 3 Principles Cards
    p_cards = [
        ("ADC1 Noise Immunity", "Dedicated ADC1 pins eliminate ESP32 WiFi radio interference.", COLOR_BLUE_ACCENT),
        ("Galvanic Optocoupler", "PC817 isolates 3.3V GPIO from 5V inductive relay coil spikes.", COLOR_AMBER_ACCENT),
        ("Non-Blocking millis()", "Zero delay() calls ensures safety loops execute continuously.", COLOR_GREEN_ACCENT)
    ]
    for idx, (h, desc, col) in enumerate(p_cards):
        left_x = 0.8 + idx * 4.0
        add_card(s6, left_x, 5.8, 3.733, 1.25, h, col)
        tb = s6.shapes.add_textbox(Inches(left_x + 0.15), Inches(6.25), Inches(3.4), Inches(0.7))
        tf = tb.text_frame
        tf.word_wrap = True
        p = tf.paragraphs[0]
        p.text = desc
        p.font.size = Pt(10)
        p.font.color.rgb = COLOR_TEXT_MUTED
        p.font.name = "Segoe UI"

    # =========================================================================
    # SLIDE 7: ON-DEVICE EDGE AI & OPTIMIZATION ENGINE
    # =========================================================================
    s7 = prs.slides.add_slide(blank_layout)
    add_page_header(s7, "6. On-Device Edge AI & Optimization Engine")

    add_card(s7, 0.8, 1.6, 5.7, 5.3, "TINYML MODELS & INFERENCE ENGINE", COLOR_NAVY_BORDER)
    tb_ai = s7.shapes.add_textbox(Inches(1.0), Inches(2.2), Inches(5.3), Inches(4.5))
    tf_ai = tb_ai.text_frame
    tf_ai.word_wrap = True
    ai_pts = [
        ("Transpiled Logistic Regression:", "Evaluates a 6-feature input state vector (Hour, DayOfWeek, AmbientTemp, GridVoltage, HistLoad, QueuedEVs) to predict vehicle arrival probability P(Arrival) in real time."),
        ("Commute Rush-Hour Multiplier:", "Applies a dynamic 1.35x scaling factor during weekday morning (08:00-10:00) and evening (17:00-20:00) peak rush hours."),
        ("Decision Tree Duration Regressor:", "Transpiled directly into native C++ code running inside the ESP32. Estimates remaining charging session duration in under 0.85 ms with zero dynamic heap allocations.")
    ]
    for h, b in ai_pts:
        p = tf_ai.add_paragraph() if tf_ai.paragraphs[0].text else tf_ai.paragraphs[0]
        p.text = "- " + h + " " + b
        p.font.size = Pt(10.5)
        p.font.color.rgb = COLOR_TEXT_DARK
        p.font.name = "Segoe UI"
        p.space_after = Pt(10)

    add_card(s7, 6.8, 1.6, 5.733, 5.3, "THREE-WAY DYNAMIC LOAD BALANCING", COLOR_GREEN_ACCENT)
    tb_st = s7.shapes.add_textbox(Inches(7.0), Inches(2.2), Inches(5.3), Inches(4.5))
    tf_st = tb_st.text_frame
    tf_st.word_wrap = True
    opt_states = [
        ("ALLOW (100% Power):", "Condition: Current < 16.0A and Temp < 45.0 deg C.\nAction: Contactor relay remains 100% closed. Green LED solid ON.\nResult: Nominal charging rate when substation headroom is available."),
        ("THROTTLE (50% PWM Duty Cycle):", "Condition: Current > 16.0A or station load exceeds transformer cap.\nAction: Contactor toggles at 50% PWM (1s ON, 1s OFF). Red LED flashes (500ms).\nResult: Sheds 50% of the load without abruptly disconnecting the vehicle."),
        ("DEFER (0% Thermal Cutoff):", "Condition: DHT11 Connector Temperature > 45.0 deg C.\nAction: Contactor de-energizes instantly (<20 ms). Red LED latches solid ON.\nResult: Complete electrical isolation protecting charging pins from thermal runaway.")
    ]
    for h, b in opt_states:
        p = tf_st.add_paragraph() if tf_st.paragraphs[0].text else tf_st.paragraphs[0]
        p.text = "- " + h + " " + b
        p.font.size = Pt(10)
        p.font.color.rgb = COLOR_TEXT_DARK
        p.font.name = "Segoe UI"
        p.space_after = Pt(8)

    # =========================================================================
    # SLIDE 8: HARDWARE TESTING & LIVE DEMONSTRATION
    # =========================================================================
    s8 = prs.slides.add_slide(blank_layout)
    add_page_header(s8, "7. Hardware Testing & Live Demonstration Results")

    add_card(s8, 0.8, 1.6, 6.4, 5.3, "5 VERIFIED HARDWARE OPERATING STATES", COLOR_NAVY_BORDER)
    tb_tests = s8.shapes.add_textbox(Inches(1.0), Inches(2.2), Inches(6.0), Inches(4.5))
    tf_tests = tb_tests.text_frame
    tf_tests.word_wrap = True
    test_lines = [
        ("1. Idle Standby (FREE):", "ESP32 powers on and connects to WiFi. Green LED solid ON, Relay OFF (0A draw). ThingsBoard displays bay status as 'FREE'."),
        ("2. Session Start (Button 1):", "User presses Start Button (D32). Debounce filters mechanical bounce. Relay clicks ON, Green LED stays ON, state changes to 'CHARGING', live power is computed (P = V x I)."),
        ("3. Overcurrent Throttle (>16A):", "Current potentiometer turned above 16.0A. System enters 'THROTTLE' state: Red LED blinks every 500ms, relay begins 50% PWM duty cycling (1s ON, 1s OFF)."),
        ("4. Thermal Cutoff (>45 deg C):", "Temperature exceeds 45.0 deg C. Relay instantly de-energizes in <20 ms (0% power), Red LED latches solid, state transitions to 'DEFER'."),
        ("5. Session Stop (Button 2):", "User presses Stop Button (D33). Relay de-energizes safely and station resets to 'FREE'.")
    ]
    for h, b in test_lines:
        p = tf_tests.add_paragraph() if tf_tests.paragraphs[0].text else tf_tests.paragraphs[0]
        p.text = "- " + h + " " + b
        p.font.size = Pt(10)
        p.font.color.rgb = COLOR_TEXT_DARK
        p.font.name = "Segoe UI"
        p.space_after = Pt(5)

    add_card(s8, 7.4, 1.6, 5.133, 5.3, "LIVE COM5 SERIAL CONSOLE (115200 BAUD)", COLOR_BLUE_ACCENT, RGBColor(15, 23, 42))
    tb_log = s8.shapes.add_textbox(Inches(7.6), Inches(2.2), Inches(4.7), Inches(4.5))
    tf_log = tb_log.text_frame
    tf_log.word_wrap = True
    log_text = (
        "[COM5 @ 115200 Baud]\n"
        "WiFi: CONNECTED (IP: 192.168.1.10)\n"
        "ThingsBoard MQTT: CONNECTED\n"
        "------------------------------\n"
        "Bay: BAY 1 | Status: CHARGING\n"
        "Voltage: 230.5 V\n"
        "Current: 12.4 A\n"
        "Active Power: 2,858.2 W\n"
        "Connector Temp: 24.6 deg C\n"
        "P(Arrival): 0.62 | Rem: 190 min\n"
        "Relay Contactor: ACTIVE (100%)\n"
        "MQTT Publish: SUCCESS (5s)\n"
        "------------------------------\n"
        ">> Overcurrent Simulated (>16A)\n"
        ">> Relay Duty Cycle: 50% PWM\n"
        ">> Red LED: BLINKING (500ms)\n"
        ">> Load Decision: THROTTLE"
    )
    p = tf_log.paragraphs[0]
    p.text = log_text
    p.font.size = Pt(9.5)
    p.font.color.rgb = RGBColor(56, 189, 248)
    p.font.name = "Consolas"

    # =========================================================================
    # SLIDE 9: FUTURE GOALS (11 POINTS ROADMAP)
    # =========================================================================
    s9 = prs.slides.add_slide(blank_layout)
    add_page_header(s9, "8. Future Goals & System Expansion (Based on 11 Project Points)")

    col_w = 3.7
    add_card(s9, 0.8, 1.6, col_w, 5.3, "1. MULTI-CAR POWER DISTRIBUTION", COLOR_NAVY_BORDER)
    tb1 = s9.shapes.add_textbox(Inches(1.0), Inches(2.2), Inches(3.3), Inches(4.5))
    tf1 = tb1.text_frame
    tf1.word_wrap = True
    c1_pts = [
        ("Multiple Cars at Station:", "Scale prototype from 1 bay to an 8-bay commercial charging plaza."),
        ("Dynamic Power Sharing:", "Intelligently balance substation power across all plugged-in vehicles based on battery State of Charge (SoC)."),
        ("Transformer Capacity Cap:", "Enforce maxStationLoadW ceiling so the station never exceeds local distribution transformer kVA limits."),
        ("Peak Demand Management:", "Shift high-power charging away from busy evening commute rush hours.")
    ]
    for h, b in c1_pts:
        p = tf1.add_paragraph() if tf1.paragraphs[0].text else tf1.paragraphs[0]
        p.text = "- " + h + " " + b
        p.font.size = Pt(10)
        p.font.color.rgb = COLOR_TEXT_DARK
        p.font.name = "Segoe UI"
        p.space_after = Pt(8)

    add_card(s9, 4.8, 1.6, col_w, 5.3, "2. BATTERY SWAPPING (BSS) & ESS", COLOR_GREEN_ACCENT)
    tb2 = s9.shapes.add_textbox(Inches(5.0), Inches(2.2), Inches(3.3), Inches(4.5))
    tf2 = tb2.text_frame
    tf2.word_wrap = True
    c2_pts = [
        ("Hybrid Station Concept:", "Allow users to either plug-in charge their EVs (20-40 min) or swap depleted battery packs (2 min)."),
        ("Battery State Tracking:", "Automated cabinet monitoring packs: Charged, Partially Charged, Discharged."),
        ("Swapped Bank as Grid ESS Buffer:", "Recharge depleted packs during cheap midnight off-peak hours; during evening peak hours, discharge the battery cabinet into EV chargers to buffer the grid!"),
        ("Commercial Fleet Turnaround:", "Eliminates downtime for delivery 2-wheelers and 3-wheelers.")
    ]
    for h, b in c2_pts:
        p = tf2.add_paragraph() if tf2.paragraphs[0].text else tf2.paragraphs[0]
        p.text = "- " + h + " " + b
        p.font.size = Pt(10)
        p.font.color.rgb = COLOR_TEXT_DARK
        p.font.name = "Segoe UI"
        p.space_after = Pt(8)

    add_card(s9, 8.8, 1.6, col_w, 5.3, "3. DRIVER APP & HARDWARE UPGRADE", COLOR_AMBER_ACCENT)
    tb3 = s9.shapes.add_textbox(Inches(9.0), Inches(2.2), Inches(3.3), Inches(4.6))
    tf3 = tb3.text_frame
    tf3.word_wrap = True
    c3_pts = [
        ("Smart Station Finder App:", "Mobile app guides drivers to stations with the shortest queues and lowest wait times."),
        ("Predictive Battery Probability:", "Displays live probability of finding a fully charged battery (e.g. '94% swap confidence')."),
        ("Commercial Hardware Upgrade:", "Replace potentiometer simulators with industrial Hall-effect current sensors (ACS712) and heavy-duty 32A AC contactors."),
        ("Solar PV Coupling:", "Direct DC solar canopy charging for swappable batteries.")
    ]
    for h, b in c3_pts:
        p = tf3.add_paragraph() if tf3.paragraphs[0].text else tf3.paragraphs[0]
        p.text = "- " + h + " " + b
        p.font.size = Pt(10)
        p.font.color.rgb = COLOR_TEXT_DARK
        p.font.name = "Segoe UI"
        p.space_after = Pt(8)

    # =========================================================================
    # SLIDE 10: CONCLUSION & DELIVERABLES (Full Page Fit)
    # =========================================================================
    s10 = prs.slides.add_slide(blank_layout)
    add_page_header(s10, "9. Conclusion & Project Deliverables")

    add_card(s10, 0.8, 1.6, 7.0, 5.3, "PRACTICAL DELIVERABLES & ACHIEVEMENTS", COLOR_NAVY_BORDER)
    tb_c = s10.shapes.add_textbox(Inches(1.0), Inches(2.2), Inches(6.6), Inches(4.5))
    tf_c = tb_c.text_frame
    tf_c.word_wrap = True
    deliverables = [
        ("Working Hardware Prototype:", "Successfully built and validated an autonomous EV charging controller using an ESP32 microcontroller."),
        ("Autonomous Closed-Loop Protection:", "Overcurrent (>16A) duty-cycle throttling and thermal runaway cutoff (>45 deg C) execute locally in <20 milliseconds."),
        ("Practical Circuit Engineering:", "Solved optocoupler isolation, ADC1 WiFi RF interference, and diagonal push-button contact issues."),
        ("IoT Cloud & Web Integration:", "Real-time ThingsBoard Cloud telemetry streaming over MQTT and live web platform deployed at https://omni-transport-14.vercel.app/.")
    ]
    for h, b in deliverables:
        p = tf_c.add_paragraph() if tf_c.paragraphs[0].text else tf_c.paragraphs[0]
        p.text = "- " + h + " " + b
        p.font.size = Pt(10.5)
        p.font.color.rgb = COLOR_TEXT_DARK
        p.font.name = "Segoe UI"
        p.space_after = Pt(8)

    # Right: Formal Acknowledgement & College Emblem
    add_card(s10, 8.0, 1.6, 4.533, 5.3, "DEPARTMENT ACKNOWLEDGEMENT", COLOR_GREEN_ACCENT)
    
    if os.path.exists(logo_path):
        s10.shapes.add_picture(logo_path, Inches(9.3), Inches(2.2), width=Inches(1.9))

    tb_ack = s10.shapes.add_textbox(Inches(8.2), Inches(4.3), Inches(4.1), Inches(2.4))
    tf_ack = tb_ack.text_frame
    tf_ack.word_wrap = True
    p = tf_ack.paragraphs[0]
    p.text = "Sincere gratitude to project guide DR. C.P. SINGH sir and the Department of Electronics Engineering, I.E.R.T. Prayagraj for their guidance."
    p.font.size = Pt(10.5)
    p.font.color.rgb = COLOR_TEXT_DARK
    p.font.name = "Segoe UI"
    p.space_after = Pt(8)

    p_viva = tf_ack.add_paragraph()
    p_viva.text = "✓ Prototype 100% Operational\n✓ Ready for Viva Voce Evaluation"
    p_viva.font.size = Pt(11)
    p_viva.font.bold = True
    p_viva.font.color.rgb = COLOR_GREEN_ACCENT

    # Save to all target paths
    target_paths = [
        r"c:\Users\karti\Downloads\Canva_IERT_Mini_Project_Presentation.pptx",
        r"c:\Users\karti\Downloads\Web Development\first ai project\Canva_IERT_Mini_Project_Presentation.pptx",
        r"c:\Users\karti\Downloads\BAY1\Canva_IERT_Mini_Project_Presentation.pptx",
        r"c:\Users\karti\Downloads\IERT_College_Mini_Project_Plain_Deck.pptx"
    ]
    for p in target_paths:
        os.makedirs(os.path.dirname(p), exist_ok=True)
        prs.save(p)
        print(f"SUCCESS: Saved plain academic PPTX to {p}")

if __name__ == "__main__":
    build_plain_academic_deck()
