# -*- coding: utf-8 -*-
import os
import sys
from pptx import Presentation
from pptx.util import Inches, Pt
from pptx.dml.color import RGBColor
from pptx.enum.text import PP_ALIGN
from pptx.enum.shapes import MSO_SHAPE

def build_deck():
    prs = Presentation()
    prs.slide_width = Inches(13.333)
    prs.slide_height = Inches(7.5)
    blank_layout = prs.slide_layouts[6]

    # Sleek Modern Dark Tech Palette (Matching DAHb28v8A0Y)
    COLOR_BG = RGBColor(11, 15, 25)          # #0B0F19 - Deep Futuristic Slate/Navy
    COLOR_CARD = RGBColor(21, 29, 46)        # #151D2E - Sleek Card Background
    COLOR_BORDER = RGBColor(35, 49, 78)      # #23314E - Subtle Card Border
    COLOR_CYAN = RGBColor(6, 182, 212)       # #06B6D4 - Electric Cyan
    COLOR_GREEN = RGBColor(16, 185, 129)     # #10B981 - Emerald Green
    COLOR_AMBER = RGBColor(245, 158, 11)     # #F59E0B - Amber Orange
    COLOR_RED = RGBColor(239, 68, 68)        # #EF4444 - Crimson Red
    COLOR_WHITE = RGBColor(255, 255, 255)    # Pure White Titles
    COLOR_MUTED = RGBColor(148, 163, 184)    # #94A3B8 - Slate 400 Body Text
    COLOR_HIGHLIGHT = RGBColor(56, 189, 248) # #38BDF8 - Sky Blue Accents

    logo_path = r"C:\Users\karti\Downloads\iert_logo_clean.png"

    def set_dark_bg(slide):
        bg = slide.shapes.add_shape(MSO_SHAPE.RECTANGLE, 0, 0, Inches(13.333), Inches(7.5))
        bg.fill.solid()
        bg.fill.fore_color.rgb = COLOR_BG
        bg.line.fill.background()

    def add_page_header(slide, title_text, category_text="DEPARTMENT OF ELECTRONICS ENGINEERING | I.E.R.T. PRAYAGRAJ"):
        set_dark_bg(slide)

        # Header Badge
        badge = slide.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE, Inches(0.8), Inches(0.38), Inches(5.8), Inches(0.32))
        badge.fill.solid()
        badge.fill.fore_color.rgb = RGBColor(17, 28, 48)
        badge.line.color.rgb = COLOR_CYAN
        badge.line.width = Pt(1)
        tf_b = badge.text_frame
        tf_b.margin_left = Inches(0.15)
        tf_b.margin_top = Inches(0.04)
        p_b = tf_b.paragraphs[0]
        p_b.text = category_text.upper()
        p_b.font.size = Pt(8.5)
        p_b.font.bold = True
        p_b.font.color.rgb = COLOR_CYAN
        p_b.font.name = "Segoe UI"

        # Small IERT Logo in top-right
        if os.path.exists(logo_path):
            slide.shapes.add_picture(logo_path, Inches(11.9), Inches(0.35), width=Inches(0.75))

        # Main slide title
        tb = slide.shapes.add_textbox(Inches(0.75), Inches(0.74), Inches(11.0), Inches(0.65))
        tf = tb.text_frame
        tf.word_wrap = True
        tf.margin_left = tf.margin_top = tf.margin_right = tf.margin_bottom = 0
        p = tf.paragraphs[0]
        p.text = title_text
        p.font.size = Pt(22)
        p.font.bold = True
        p.font.color.rgb = COLOR_WHITE
        p.font.name = "Segoe UI"

        # Sleek accent line
        bar = slide.shapes.add_shape(MSO_SHAPE.RECTANGLE, Inches(0.8), Inches(1.42), Inches(11.733), Inches(0.02))
        bar.fill.solid()
        bar.fill.fore_color.rgb = COLOR_BORDER
        bar.line.fill.background()

    def add_card(slide, left, top, width, height, title=None, border_color=COLOR_BORDER):
        card = slide.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE, Inches(left), Inches(top), Inches(width), Inches(height))
        card.fill.solid()
        card.fill.fore_color.rgb = COLOR_CARD
        card.line.color.rgb = border_color
        card.line.width = Pt(1.5)
        if title:
            tb = slide.shapes.add_textbox(Inches(left + 0.2), Inches(top + 0.15), Inches(width - 0.4), Inches(0.45))
            tf = tb.text_frame
            tf.word_wrap = True
            p = tf.paragraphs[0]
            p.text = title
            p.font.size = Pt(12)
            p.font.bold = True
            p.font.color.rgb = COLOR_HIGHLIGHT
            p.font.name = "Segoe UI"
        return card

    # =========================================================================
    # SLIDE 1: TITLE SLIDE (Sleek Dark Tech + IERT College Credentials)
    # =========================================================================
    s1 = prs.slides.add_slide(blank_layout)
    set_dark_bg(s1)

    top_bar = s1.shapes.add_shape(MSO_SHAPE.RECTANGLE, Inches(0.8), Inches(0.55), Inches(11.733), Inches(0.06))
    top_bar.fill.solid()
    top_bar.fill.fore_color.rgb = COLOR_CYAN
    top_bar.line.fill.background()

    pill = s1.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE, Inches(0.8), Inches(0.8), Inches(5.2), Inches(0.35))
    pill.fill.solid()
    pill.fill.fore_color.rgb = RGBColor(17, 28, 48)
    pill.line.color.rgb = COLOR_CYAN
    pill.line.width = Pt(1)
    tf_p = pill.text_frame
    tf_p.margin_left = Inches(0.15)
    tf_p.margin_top = Inches(0.04)
    p_p = tf_p.paragraphs[0]
    p_p.text = "B.TECH MINI PROJECT PRESENTATION | SESSION 2026-2027"
    p_p.font.size = Pt(9)
    p_p.font.bold = True
    p_p.font.color.rgb = COLOR_CYAN
    p_p.font.name = "Segoe UI"

    tb_title = s1.shapes.add_textbox(Inches(0.8), Inches(1.3), Inches(9.6), Inches(2.1))
    tf_title = tb_title.text_frame
    tf_title.word_wrap = True

    p0 = tf_title.paragraphs[0]
    p0.text = "Edge AI Based Smart EV Charging Station Optimizer"
    p0.font.size = Pt(28)
    p0.font.bold = True
    p0.font.color.rgb = COLOR_WHITE
    p0.font.name = "Segoe UI"
    p0.space_after = Pt(8)

    p1 = tf_title.add_paragraph()
    p1.text = "(Hardware Prototype with Cloud-Connected Edge AI Control)"
    p1.font.size = Pt(15)
    p1.font.color.rgb = COLOR_CYAN
    p1.font.name = "Segoe UI"

    if os.path.exists(logo_path):
        s1.shapes.add_picture(logo_path, Inches(10.7), Inches(0.95), width=Inches(1.8))

    card_inst = add_card(s1, 0.8, 3.55, 11.733, 0.78, None, COLOR_CYAN)
    tb_inst = s1.shapes.add_textbox(Inches(1.0), Inches(3.62), Inches(11.3), Inches(0.65))
    tf_inst = tb_inst.text_frame
    p_i = tf_inst.paragraphs[0]
    p_i.text = "INSTITUTE OF ENGINEERING AND RURAL TECHNOLOGY, PRAYAGRAJ"
    p_i.font.size = Pt(13)
    p_i.font.bold = True
    p_i.font.color.rgb = COLOR_WHITE
    p_i.font.name = "Segoe UI"
    p_i_sub = tf_inst.add_paragraph()
    p_i_sub.text = "Department Of Electronics Engineering  |  Affiliated to AKTU, Lucknow"
    p_i_sub.font.size = Pt(11)
    p_i_sub.font.color.rgb = COLOR_CYAN
    p_i_sub.font.name = "Segoe UI"

    # Team Members (Left Card)
    c_team = add_card(s1, 0.8, 4.5, 5.7, 2.5, "SUBMITTED BY (TEAM MEMBERS)", COLOR_BORDER)
    tb_team = s1.shapes.add_textbox(Inches(1.0), Inches(5.05), Inches(5.3), Inches(1.8))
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
        p.font.color.rgb = COLOR_WHITE
        p.font.name = "Segoe UI"
        p.space_after = Pt(6)

    # Guidance (Right Card)
    c_guide = add_card(s1, 6.8, 4.5, 5.733, 2.5, "UNDER THE GUIDANCE OF", COLOR_BORDER)
    tb_guide = s1.shapes.add_textbox(Inches(7.0), Inches(5.05), Inches(5.3), Inches(1.8))
    tf_guide = tb_guide.text_frame
    tf_guide.word_wrap = True
    p_g = tf_guide.paragraphs[0]
    p_g.text = "DR. C.P. SINGH"
    p_g.font.size = Pt(14)
    p_g.font.bold = True
    p_g.font.color.rgb = COLOR_CYAN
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
        p.font.color.rgb = COLOR_MUTED
        p.font.name = "Segoe UI"
        p.space_after = Pt(3)

    s1.notes_slide.notes_text_frame.text = (
        "Good morning respected guide Dr. C.P. Singh sir and evaluators. We are team members Kartikey Patel, Rishabh Dubey, "
        "and Chandrashekhar Pandey from the Department of Electronics Engineering, I.E.R.T. Prayagraj. Today we present our B.Tech "
        "Mini Project: Edge AI Based Smart EV Charging Station Optimizer."
    )

    # =========================================================================
    # SLIDE 2: THE EV GRID CRISIS (4 Numbered Impact Cards 01-04)
    # =========================================================================
    s2 = prs.slides.add_slide(blank_layout)
    add_page_header(s2, "The EV Grid Crisis & The Need for Edge AI")

    cards_s2 = [
        ("01", "PEAK DEMAND SURGES", COLOR_RED, 
         "Uncoordinated simultaneous 16A-32A EV charging causes massive localized power spikes during evening return hours, overloading neighborhood transformers."),
        ("02", "TRANSFORMER THERMAL STRESS", COLOR_AMBER, 
         "Sustained overcurrent draws cause core saturation, winding insulation breakdown, and frequent fuse blowouts or catastrophic transformer burnouts."),
        ("03", "LONG DRIVER QUEUES", COLOR_CYAN, 
         "Drivers arrive blindly without knowing station bay availability or charging duration, leading to long queues, range anxiety, and wasted dwell time."),
        ("04", "CLOUD LATENCY GAP", COLOR_GREEN, 
         "Cloud-only optimization suffers from 500ms to 2000ms network lag and fails during network outages. Electrical grid faults require sub-20ms intervention.")
    ]

    for idx, (num, h, col, desc) in enumerate(cards_s2):
        left_x = 0.8 + idx * 3.0
        add_card(s2, left_x, 1.6, 2.75, 5.2, None, col)
        
        tb_num = s2.shapes.add_textbox(Inches(left_x + 0.2), Inches(1.8), Inches(2.35), Inches(0.8))
        tf_num = tb_num.text_frame
        p_n = tf_num.paragraphs[0]
        p_n.text = num
        p_n.font.size = Pt(32)
        p_n.font.bold = True
        p_n.font.color.rgb = col
        p_n.font.name = "Segoe UI"

        tb_body = s2.shapes.add_textbox(Inches(left_x + 0.2), Inches(2.7), Inches(2.35), Inches(3.8))
        tf_b = tb_body.text_frame
        tf_b.word_wrap = True
        p_h = tf_b.paragraphs[0]
        p_h.text = h
        p_h.font.size = Pt(12)
        p_h.font.bold = True
        p_h.font.color.rgb = COLOR_WHITE
        p_h.font.name = "Segoe UI"
        p_h.space_after = Pt(10)

        p_d = tf_b.add_paragraph()
        p_d.text = desc
        p_d.font.size = Pt(10.5)
        p_d.font.color.rgb = COLOR_MUTED
        p_d.font.name = "Segoe UI"
        p_d.line_spacing = 1.25

    # =========================================================================
    # SLIDE 3: THE EDGE AI BREAKTHROUGH (4 Solution Pillars 01-04)
    # =========================================================================
    s3 = prs.slides.add_slide(blank_layout)
    add_page_header(s3, "The Edge AI Breakthrough & Autonomous Protection")

    cards_s3 = [
        ("01", "SUB-MILLISECOND INFERENCE", COLOR_CYAN,
         "On-device Machine Learning (TinyML) executes directly inside the ESP32 microcontroller in under 0.85 ms, reacting to electrical spikes instantly."),
        ("02", "100% OFFLINE AUTONOMY", COLOR_GREEN,
         "Local decision engine continues monitoring current, evaluating limits, and protecting hardware even if WiFi or cloud connectivity completely drops."),
        ("03", "DYNAMIC PWM LOAD SHEDDING", COLOR_AMBER,
         "50% duty-cycle contactor PWM throttling (1s ON / 1s OFF) sheds load smoothly without abruptly disconnecting vehicles or stranding drivers."),
        ("04", "ZERO CLOUD DEPENDENCY COSTS", COLOR_HIGHLIGHT,
         "Decentralized processing eliminates expensive server streaming costs. Microcontroller only publishes 5-second summaries to ThingsBoard Cloud.")
    ]

    for idx, (num, h, col, desc) in enumerate(cards_s3):
        left_x = 0.8 + idx * 3.0
        add_card(s3, left_x, 1.6, 2.75, 5.2, None, col)

        tb_num = s3.shapes.add_textbox(Inches(left_x + 0.2), Inches(1.8), Inches(2.35), Inches(0.8))
        tf_num = tb_num.text_frame
        p_n = tf_num.paragraphs[0]
        p_n.text = num
        p_n.font.size = Pt(32)
        p_n.font.bold = True
        p_n.font.color.rgb = col
        p_n.font.name = "Segoe UI"

        tb_body = s3.shapes.add_textbox(Inches(left_x + 0.2), Inches(2.7), Inches(2.35), Inches(3.8))
        tf_b = tb_body.text_frame
        tf_b.word_wrap = True
        p_h = tf_b.paragraphs[0]
        p_h.text = h
        p_h.font.size = Pt(12)
        p_h.font.bold = True
        p_h.font.color.rgb = COLOR_WHITE
        p_h.font.name = "Segoe UI"
        p_h.space_after = Pt(10)

        p_d = tf_b.add_paragraph()
        p_d.text = desc
        p_d.font.size = Pt(10.5)
        p_d.font.color.rgb = COLOR_MUTED
        p_d.font.name = "Segoe UI"
        p_d.line_spacing = 1.25

    # =========================================================================
    # SLIDE 4: SYSTEM ARCHITECTURE & DATA PIPELINE
    # =========================================================================
    s4 = prs.slides.add_slide(blank_layout)
    add_page_header(s4, "System Architecture & 4-Stage Data Pipeline")

    stages = [
        ("STAGE 1: SENSING", COLOR_CYAN, [
            "Grid Voltage (Pin D34 / ADC1)",
            "EV Draw Current (Pin D35 / ADC1)",
            "DHT11 Thermal Probe (Pin D15)",
            "Start Plugin Button (Pin D32)",
            "Stop Plugout Button (Pin D33)",
            "50ms Software Debounce Filter"
        ]),
        ("STAGE 2: EDGE AI INFERENCE", COLOR_GREEN, [
            "6-Feature Input State Vector",
            "Logistic Arrival Regressor P(Arrival)",
            "Decision Tree Duration Regressor",
            "Commute Rush-Hour Multiplier (1.35x)",
            "Ambient Temp Range Loss Factor",
            "Sub-Millisecond Execution (<0.85 ms)"
        ]),
        ("STAGE 3: HARDWARE ACTUATION", COLOR_AMBER, [
            "5V Relay Contactor Module (Pin D26)",
            "Active-LOW Galvanic Optocoupler",
            "50% PWM Duty-Cycle Power Throttling",
            "Green LED (Station Free / Normal Allow)",
            "Red LED (Blink = Throttle, Solid = Trip)",
            "Instant Thermal Shutdown (>45 deg C)"
        ]),
        ("STAGE 4: CLOUD TELEMETRY", COLOR_HIGHLIGHT, [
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
            p.font.color.rgb = COLOR_WHITE
            p.font.name = "Segoe UI"
            p.space_after = Pt(6)

    # Bottom Flow Ribbon
    add_card(s4, 0.8, 6.05, 11.733, 0.95, None, COLOR_CYAN)
    tb_flow = s4.shapes.add_textbox(Inches(1.0), Inches(6.15), Inches(11.3), Inches(0.7))
    tf_flow = tb_flow.text_frame
    p = tf_flow.paragraphs[0]
    p.text = "Data Pipeline: Sensors (D34/D35/D15)  -->  ESP32 Edge AI Inference (<0.85 ms)  -->  Contactor & LED Safety Loop  -->  ThingsBoard MQTT (5s)"
    p.font.size = Pt(11)
    p.font.bold = True
    p.font.color.rgb = COLOR_CYAN
    p.font.name = "Segoe UI"

    # =========================================================================
    # SLIDE 5: HARDWARE IMPLEMENTATION (How It Was Built)
    # =========================================================================
    s5 = prs.slides.add_slide(blank_layout)
    add_page_header(s5, "Hardware Implementation: How the Project Was Built")

    # Left: Pinout Mapping Table
    add_card(s5, 0.8, 1.6, 6.8, 5.3, "CIRCUIT PIN MAPPING & COMPONENT ROLES", COLOR_CYAN)
    tb_t = s5.shapes.add_textbox(Inches(1.0), Inches(2.2), Inches(6.4), Inches(4.5))
    tf_t = tb_t.text_frame
    tf_t.word_wrap = True
    table_lines = [
        ("ESP32 DevKit V1:", "Dual-Core Xtensa LX6 @ 240MHz, 320KB SRAM, 3.3V Logic"),
        ("5V Relay Module (D26):", "Power contactor control (Active-LOW, Optocoupled isolation)"),
        ("Start Button (D32):", "Session plugin trigger (INPUT_PULLUP, 50ms software debounce)"),
        ("Stop Button (D33):", "Session plugout trigger (INPUT_PULLUP, 50ms software debounce)"),
        ("Voltage Pot (D34):", "ADC1_CH6 (12-bit), simulates grid line voltage (0.0V - 250.0V AC)"),
        ("Current Pot (D35):", "ADC1_CH7 (12-bit), simulates EV draw current (0.0A - 32.0A RMS)"),
        ("DHT11 Sensor (D15):", "Single-wire digital protocol, connector temperature (0 - 50 deg C)"),
        ("Dual Status LEDs:", "Green (D18 Ready/Normal) & Red (D21 Overcurrent/Thermal Trip)")
    ]
    for lbl, val in table_lines:
        p = tf_t.add_paragraph() if tf_t.paragraphs[0].text else tf_t.paragraphs[0]
        p.text = "- " + lbl + " " + val
        p.font.size = Pt(10.5)
        p.font.color.rgb = COLOR_WHITE
        p.font.name = "Segoe UI"
        p.space_after = Pt(4)

    # Right: Circuit Engineering Highlights
    add_card(s5, 7.8, 1.6, 4.733, 2.55, "SIGNAL INTEGRITY & ADC SELECTION", COLOR_GREEN)
    tb_r1 = s5.shapes.add_textbox(Inches(8.0), Inches(2.15), Inches(4.3), Inches(1.9))
    tf_r1 = tb_r1.text_frame
    tf_r1.word_wrap = True
    for text in [
        "- Dedicated ADC1 Channels: Pins D34 and D35 are on ADC1. ADC2 conflicts with ESP32 WiFi transmissions. ADC1 ensures jitter-free analog reads.",
        "- Optical Isolation: An onboard PC817 optocoupler isolates the ESP32 3.3V GPIO from the 5V relay coil, quenching inductive spikes."
    ]:
        p = tf_r1.add_paragraph() if tf_r1.paragraphs[0].text else tf_r1.paragraphs[0]
        p.text = text
        p.font.size = Pt(10.5)
        p.font.color.rgb = COLOR_MUTED
        p.font.name = "Segoe UI"
        p.space_after = Pt(4)

    add_card(s5, 7.8, 4.35, 4.733, 2.55, "SWITCH DEBOUNCE & RELAY LOGIC", COLOR_AMBER)
    tb_r2 = s5.shapes.add_textbox(Inches(8.0), Inches(4.9), Inches(4.3), Inches(1.9))
    tf_r2 = tb_r2.text_frame
    tf_r2.word_wrap = True
    for text in [
        "- Diagonal Push-Button Wiring: Wires connected diagonally (Top-Left to D32/D33, Bottom-Right to GND), bridging the internal contact dome reliably.",
        "- Active-LOW Fail-Safe Logic: digitalWrite(D26, LOW) closes the contactor. Keeps the relay safely OFF during ESP32 boot resets.",
        "- Non-Blocking millis() Timers: Replaced blocking delay() calls to keep safety loops running continuously."
    ]:
        p = tf_r2.add_paragraph() if tf_r2.paragraphs[0].text else tf_r2.paragraphs[0]
        p.text = text
        p.font.size = Pt(10.5)
        p.font.color.rgb = COLOR_MUTED
        p.font.name = "Segoe UI"
        p.space_after = Pt(4)

    # =========================================================================
    # SLIDE 6: PERFORMANCE BY THE NUMBERS (4 Big Stat Cards)
    # =========================================================================
    s6 = prs.slides.add_slide(blank_layout)
    add_page_header(s6, "Hardware Performance by the Numbers")

    stats = [
        ("240", "MHz", "DUAL-CORE LX6 SPEED", COLOR_CYAN,
         "Xtensa 32-bit dual-core processor executes concurrent FreeRTOS tasks: Core 0 handles WiFi & MQTT; Core 1 executes real-time sensor loops and ML inference."),
        ("< 0.85", "ms", "TINYML INFERENCE LATENCY", COLOR_GREEN,
         "Transpiled C++ models execute in sub-millisecond time on-device with zero dynamic heap allocations (malloc/new), completely immune to memory fragmentation crashes."),
        ("45", "KB", "ULTRA-LOW RAM FOOTPRINT", COLOR_AMBER,
         "Occupies only 14% of the ESP32's 320 KB internal SRAM, leaving over 275 KB of headroom for FreeRTOS network buffers and MQTT packet queues."),
        ("20", "ms", "SAFETY ISOLATION SPEED", COLOR_RED,
         "Overcurrent (>16A) and thermal runaway (>45 deg C) threshold breaches cut the contactor relay in under 20 milliseconds, protecting transformers and connectors.")
    ]

    for idx, (big_num, unit, h, col, desc) in enumerate(stats):
        left_x = 0.8 + idx * 3.0
        add_card(s6, left_x, 1.6, 2.75, 5.2, None, col)

        tb_stat = s6.shapes.add_textbox(Inches(left_x + 0.15), Inches(1.8), Inches(2.45), Inches(1.1))
        tf_s = tb_stat.text_frame
        p_s = tf_s.paragraphs[0]
        p_s.text = big_num
        p_s.font.size = Pt(38)
        p_s.font.bold = True
        p_s.font.color.rgb = col
        p_s.font.name = "Segoe UI"

        p_u = tf_s.add_paragraph()
        p_u.text = unit
        p_u.font.size = Pt(14)
        p_u.font.bold = True
        p_u.font.color.rgb = COLOR_WHITE
        p_u.font.name = "Segoe UI"

        tb_body = s6.shapes.add_textbox(Inches(left_x + 0.15), Inches(3.1), Inches(2.45), Inches(3.4))
        tf_b = tb_body.text_frame
        tf_b.word_wrap = True
        p_h = tf_b.paragraphs[0]
        p_h.text = h
        p_h.font.size = Pt(11.5)
        p_h.font.bold = True
        p_h.font.color.rgb = COLOR_WHITE
        p_h.font.name = "Segoe UI"
        p_h.space_after = Pt(8)

        p_d = tf_b.add_paragraph()
        p_d.text = desc
        p_d.font.size = Pt(10)
        p_d.font.color.rgb = COLOR_MUTED
        p_d.font.name = "Segoe UI"
        p_d.line_spacing = 1.25

    # =========================================================================
    # SLIDE 7: DYNAMIC LOAD BALANCING & THREE-WAY OPTIMIZATION
    # =========================================================================
    s7 = prs.slides.add_slide(blank_layout)
    add_page_header(s7, "Dynamic Load Balancing & Three-Way Optimization")

    states = [
        ("01", "ALLOW (100% POWER)", COLOR_GREEN,
         "Condition: Current < 16.0A and Temp < 45.0 deg C.\nAction: Contactor relay remains 100% closed. Green LED is solid ON.\nResult: Normal high-efficiency charging when grid headroom is nominal."),
        ("02", "THROTTLE (50% PWM DUTY CYCLE)", COLOR_AMBER,
         "Condition: Current > 16.0A or station load exceeds transformer cap.\nAction: Contactor toggles at 50% PWM (1s ON, 1s OFF). Red LED blinks (500ms).\nResult: Sheds 50% of the load without abruptly disconnecting the vehicle."),
        ("03", "DEFER (0% THERMAL CUTOFF)", COLOR_RED,
         "Condition: DHT11 Connector Temperature > 45.0 deg C.\nAction: Contactor de-energizes instantly (0% power). Red LED turns solid ON.\nResult: Complete electrical isolation protecting charging pins from thermal runaway."),
        ("04", "FAIR-SHARE PRIORITIZATION", COLOR_CYAN,
         "Departure Fast-Track: Vehicles near completion (<10 mins remaining) receive 100% power to clear the bay immediately.\nArrival Load Shedding: Newly connected vehicles absorb the throttle to protect grid transformers.")
    ]

    for idx, (num, h, col, desc) in enumerate(states):
        left_x = 0.8 + idx * 3.0
        add_card(s7, left_x, 1.6, 2.75, 5.2, None, col)

        tb_num = s7.shapes.add_textbox(Inches(left_x + 0.2), Inches(1.8), Inches(2.35), Inches(0.8))
        tf_num = tb_num.text_frame
        p_n = tf_num.paragraphs[0]
        p_n.text = num
        p_n.font.size = Pt(32)
        p_n.font.bold = True
        p_n.font.color.rgb = col
        p_n.font.name = "Segoe UI"

        tb_body = s7.shapes.add_textbox(Inches(left_x + 0.2), Inches(2.7), Inches(2.35), Inches(3.8))
        tf_b = tb_body.text_frame
        tf_b.word_wrap = True
        p_h = tf_b.paragraphs[0]
        p_h.text = h
        p_h.font.size = Pt(11.5)
        p_h.font.bold = True
        p_h.font.color.rgb = COLOR_WHITE
        p_h.font.name = "Segoe UI"
        p_h.space_after = Pt(10)

        p_d = tf_b.add_paragraph()
        p_d.text = desc
        p_d.font.size = Pt(10)
        p_d.font.color.rgb = COLOR_MUTED
        p_d.font.name = "Segoe UI"
        p_d.line_spacing = 1.25

    # =========================================================================
    # SLIDE 8: HARDWARE TESTING & LIVE DEMONSTRATION
    # =========================================================================
    s8 = prs.slides.add_slide(blank_layout)
    add_page_header(s8, "Hardware Testing & Live Demonstration Results")

    # Left: 5 Verified Hardware States
    add_card(s8, 0.8, 1.6, 6.8, 5.3, "5 VERIFIED HARDWARE OPERATING STATES", COLOR_CYAN)
    tb_tests = s8.shapes.add_textbox(Inches(1.0), Inches(2.2), Inches(6.4), Inches(4.5))
    tf_tests = tb_tests.text_frame
    tf_tests.word_wrap = True
    test_lines = [
        ("1. Idle Standby (FREE):", "ESP32 powers on and connects to WiFi. Green LED solid ON, Relay is OFF (0A draw). ThingsBoard displays bay status as 'FREE'."),
        ("2. Session Start (Button 1):", "User presses Start Button (D32). Debounce filters mechanical bounce. Relay clicks ON, Green LED stays ON, state changes to 'CHARGING', live power is computed (P = V x I)."),
        ("3. Overcurrent Throttle (>16A):", "Current potentiometer turned above 16.0A. System enters 'THROTTLE' state: Red LED blinks every 500ms, relay begins 50% PWM duty cycling (1s ON, 1s OFF)."),
        ("4. Thermal Cutoff (>45 deg C):", "Temperature exceeds 45.0 deg C. Relay instantly de-energizes (0% power delivery), Red LED turns solid ON, state transitions to 'DEFER'."),
        ("5. Session Stop (Button 2):", "User presses Stop Button (D33). Relay de-energizes safely and station resets to 'FREE'.")
    ]
    for h, b in test_lines:
        p = tf_tests.add_paragraph() if tf_tests.paragraphs[0].text else tf_tests.paragraphs[0]
        p.text = "- " + h + " " + b
        p.font.size = Pt(10.5)
        p.font.color.rgb = COLOR_WHITE
        p.font.name = "Segoe UI"
        p.space_after = Pt(4)

    # Right: Live Serial Log Capture
    add_card(s8, 7.8, 1.6, 4.733, 5.3, "LIVE COM5 SERIAL TELEMETRY LOG", COLOR_GREEN)
    tb_log = s8.shapes.add_textbox(Inches(8.0), Inches(2.2), Inches(4.3), Inches(4.5))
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
    p.font.color.rgb = COLOR_CYAN
    p.font.name = "Consolas"

    # =========================================================================
    # SLIDE 9: FUTURE GOALS (11 POINTS FROM HANDWRITTEN NOTES)
    # =========================================================================
    s9 = prs.slides.add_slide(blank_layout)
    add_page_header(s9, "Future Goals & System Expansion (Based on 11 Project Points)")

    col_w = 3.7
    add_card(s9, 0.8, 1.6, col_w, 5.3, "1. MULTI-CAR POWER DISTRIBUTION", COLOR_CYAN)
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
        p.font.color.rgb = COLOR_WHITE
        p.font.name = "Segoe UI"
        p.space_after = Pt(8)

    add_card(s9, 4.8, 1.6, col_w, 5.3, "2. BATTERY SWAPPING (BSS) & ESS", COLOR_GREEN)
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
        p.font.color.rgb = COLOR_WHITE
        p.font.name = "Segoe UI"
        p.space_after = Pt(8)

    add_card(s9, 8.8, 1.6, col_w, 5.3, "3. DRIVER APP & HARDWARE UPGRADE", COLOR_AMBER)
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
        p.font.color.rgb = COLOR_WHITE
        p.font.name = "Segoe UI"
        p.space_after = Pt(8)

    s9.notes_slide.notes_text_frame.text = (
        "This slide covers our future expansion roadmap based on the eleven vision points we designed. While our current mini "
        "project implements a working 1-bay controller, our future goal is to expand this into a multi-bay plaza with dynamic power "
        "sharing across multiple cars. We also plan to integrate an automated Battery Swapping Station where stored batteries double "
        "as an Energy Storage System to buffer the grid during peak hours, connected to a driver mobile application."
    )

    # =========================================================================
    # SLIDE 10: CONCLUSION & PROJECT DEFENSE Q/A
    # =========================================================================
    s10 = prs.slides.add_slide(blank_layout)
    add_page_header(s10, "Conclusion & Project Defense Q/A")

    add_card(s10, 0.8, 1.6, 5.7, 5.3, "PROJECT DELIVERABLES & IMPACT", COLOR_CYAN)
    tb_c = s10.shapes.add_textbox(Inches(1.0), Inches(2.2), Inches(5.3), Inches(4.5))
    tf_c = tb_c.text_frame
    tf_c.word_wrap = True
    for h, b in [
        ("Working Hardware Prototype:", "Successfully built and demonstrated a functioning EV charging controller using an ESP32 microcontroller."),
        ("Autonomous Closed-Loop Protection:", "Overcurrent (>16A) duty-cycle throttling and thermal runaway cutoff (>45 deg C) execute locally in milliseconds."),
        ("Practical Circuit Engineering:", "Solved optocoupler isolation, ADC1 WiFi RF interference, and diagonal push-button contact issues."),
        ("IoT Cloud Integration:", "Real-time ThingsBoard Cloud telemetry streaming over MQTT every 5 seconds.")
    ]:
        p = tf_c.add_paragraph() if tf_c.paragraphs[0].text else tf_c.paragraphs[0]
        p.text = "- " + h + " " + b
        p.font.size = Pt(10.5)
        p.font.color.rgb = COLOR_WHITE
        p.font.name = "Segoe UI"
        p.space_after = Pt(8)

    add_card(s10, 6.8, 1.6, 5.733, 5.3, "KEY LEARNINGS & ACKNOWLEDGEMENT", COLOR_GREEN)
    tb_l = s10.shapes.add_textbox(Inches(7.0), Inches(2.2), Inches(5.3), Inches(4.5))
    tf_l = tb_l.text_frame
    tf_l.word_wrap = True
    for h, b in [
        ("Embedded Systems Programming:", "Mastered non-blocking millis() state machines and FreeRTOS timer scheduling on ESP32."),
        ("Sensor Interfacing & Calibration:", "Calibrated 12-bit ADC channels for analog voltage/current simulation and digital DHT11 protocol."),
        ("IoT Protocols & Security:", "Gained hands-on experience with MQTT publish/subscribe, token authentication, and cloud RPC control."),
        ("Department Acknowledgement:", "Grateful to Dr. C.P. Singh sir and the Department of Electronics Engineering, I.E.R.T. Prayagraj for guidance.")
    ]:
        p = tf_l.add_paragraph() if tf_l.paragraphs[0].text else tf_l.paragraphs[0]
        p.text = "- " + h + " " + b
        p.font.size = Pt(10.5)
        p.font.color.rgb = COLOR_WHITE
        p.font.name = "Segoe UI"
        p.space_after = Pt(6)

    # Save to all target paths
    target_paths = [
        r"c:\Users\karti\Downloads\IERT_EV_Charging_Station_Mini_Project.pptx",
        r"c:\Users\karti\Downloads\Web Development\first ai project\Smart_EV_Charging_Station_IERT_Executive.pptx",
        r"c:\Users\karti\Downloads\BAY1\IERT_EV_Charging_Station_Mini_Project.pptx"
    ]
    for p in target_paths:
        os.makedirs(os.path.dirname(p), exist_ok=True)
        prs.save(p)
        print(f"SUCCESS: Saved definitive presentation to {p}")

if __name__ == "__main__":
    build_deck()
