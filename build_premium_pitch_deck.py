import os
from pptx import Presentation
from pptx.util import Inches, Pt
from pptx.enum.text import PP_ALIGN
from pptx.dml.color import RGBColor
from pptx.enum.shapes import MSO_SHAPE

PPTX_FILENAME = "EV_Charging_Smart_Grid_Pitch_Deck.pptx"

def create_fitted_deck():
    prs = Presentation()
    prs.slide_width = Inches(13.333)
    prs.slide_height = Inches(7.5)

    blank_layout = prs.slide_layouts[6]

    # Professional Modern Tech Palette
    C_BG_DARK    = RGBColor(15, 23, 42)     # #0f172a
    C_CARD_BG    = RGBColor(30, 41, 59)     # #1e293b
    C_CARD_INNER = RGBColor(24, 34, 49)
    C_BLUE       = RGBColor(37, 99, 235)    # #2563eb
    C_CYAN       = RGBColor(6, 182, 212)    # #06b6d4
    C_EMERALD    = RGBColor(16, 185, 129)   # #10b981
    C_AMBER      = RGBColor(245, 158, 11)   # #f59e0b
    C_ROSE       = RGBColor(244, 63, 94)    # #f43f5e
    C_PURPLE     = RGBColor(168, 85, 247)   # #a855f7
    C_WHITE      = RGBColor(255, 255, 255)
    C_SLATE_300  = RGBColor(203, 213, 225)
    C_SLATE_400  = RGBColor(148, 163, 184)

    def set_bg(slide):
        background = slide.background
        fill = background.fill
        fill.solid()
        fill.fore_color.rgb = C_BG_DARK

    def add_card(slide, left, top, width, height, bg_color=C_CARD_BG, border_color=None):
        shape = slide.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE, left, top, width, height)
        shape.fill.solid()
        shape.fill.fore_color.rgb = bg_color
        if border_color:
            shape.line.color.rgb = border_color
            shape.line.width = Pt(1.5)
        else:
            shape.line.fill.background()
        return shape

    def add_header(slide, title_text, category="EV CHARGING INFRASTRUCTURE & SMART GRID MANAGEMENT SYSTEM"):
        # Category Pill
        pill = slide.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE, Inches(0.8), Inches(0.35), Inches(3.6), Inches(0.28))
        pill.fill.solid()
        pill.fill.fore_color.rgb = C_CARD_BG
        pill.line.color.rgb = C_BLUE
        pill.line.width = Pt(1.0)
        tf_p = pill.text_frame
        p_p = tf_p.paragraphs[0]
        p_p.text = "⚡  " + category.upper()
        p_p.font.size = Pt(8.5)
        p_p.font.bold = True
        p_p.font.color.rgb = C_CYAN
        p_p.alignment = PP_ALIGN.CENTER

        # Main Title
        title_box = slide.shapes.add_textbox(Inches(0.8), Inches(0.68), Inches(11.733), Inches(0.65))
        tf_t = title_box.text_frame
        tf_t.word_wrap = True
        p_t = tf_t.paragraphs[0]
        p_t.text = title_text
        p_t.font.size = Pt(22)
        p_t.font.bold = True
        p_t.font.color.rgb = C_WHITE

    def add_footer(slide):
        foot_box = slide.shapes.add_textbox(Inches(0.8), Inches(6.65), Inches(11.733), Inches(0.3))
        tf = foot_box.text_frame
        p = tf.paragraphs[0]
        p.text = "🌐 Live Production: https://omni-transport-14.vercel.app/   •   📦 GitHub: https://github.com/Kartikey12840/Omni_Transport_14"
        p.font.size = Pt(9)
        p.font.color.rgb = C_SLATE_400

    # =========================================================================
    # SLIDE 1: TITLE SLIDE (HERO)
    # =========================================================================
    s1 = prs.slides.add_slide(blank_layout)
    set_bg(s1)

    # Frame Card
    add_card(s1, Inches(0.8), Inches(0.7), Inches(11.733), Inches(5.8), C_CARD_BG, C_BLUE)

    # Left Accent Bar
    lbar = s1.shapes.add_shape(MSO_SHAPE.RECTANGLE, Inches(1.2), Inches(1.1), Inches(0.15), Inches(4.8))
    lbar.fill.solid()
    lbar.fill.fore_color.rgb = C_BLUE
    lbar.line.fill.background()

    tbox = s1.shapes.add_textbox(Inches(1.5), Inches(1.1), Inches(9.0), Inches(3.2))
    tf1 = tbox.text_frame
    tf1.word_wrap = True

    p0 = tf1.paragraphs[0]
    p0.text = "COLLEGE MINI-PROJECT DEFENSE & EVALUATION • 2024–2026"
    p0.font.size = Pt(11)
    p0.font.bold = True
    p0.font.color.rgb = C_CYAN
    p0.space_after = Pt(8)

    p1 = tf1.add_paragraph()
    p1.text = "EV Charging Infrastructure &\nSmart Grid Management System"
    p1.font.size = Pt(32)
    p1.font.bold = True
    p1.font.color.rgb = C_WHITE
    p1.space_after = Pt(10)

    p2 = tf1.add_paragraph()
    p2.text = "AI Geospatial Site Optimization  •  ThingsBoard IoT Cloud Telemetry\nModular Battery Swapping (BSS)  •  Multi-Car Dynamic Power Balancer"
    p2.font.size = Pt(12)
    p2.font.color.rgb = C_SLATE_300

    # 4 Quick Badges
    badge_data = [
        ("Live Web App", "omni-transport-14.vercel.app", C_EMERALD),
        ("IoT Cloud Engine", "ThingsBoard Cloud", C_PURPLE),
        ("Optimization Model", "Greedy Max Coverage", C_CYAN),
        ("Safety Hardware", "60°C Auto Cutoff", C_AMBER)
    ]
    for i, (k, v, col) in enumerate(badge_data):
        b_left = Inches(1.5 + i * 2.5)
        add_card(s1, b_left, Inches(4.7), Inches(2.35), Inches(0.85), C_CARD_INNER, col)
        bbox = s1.shapes.add_textbox(b_left + Inches(0.1), Inches(4.75), Inches(2.15), Inches(0.75))
        btf = bbox.text_frame
        btf.word_wrap = True
        bp1 = btf.paragraphs[0]
        bp1.text = k.upper()
        bp1.font.size = Pt(8)
        bp1.font.bold = True
        bp1.font.color.rgb = C_SLATE_400
        bp2 = btf.add_paragraph()
        bp2.text = v
        bp2.font.size = Pt(10)
        bp2.font.bold = True
        bp2.font.color.rgb = col

    if os.path.exists("extracted_assets/iert_logo_clean.png"):
        s1.shapes.add_picture("extracted_assets/iert_logo_clean.png", Inches(10.8), Inches(1.1), width=Inches(1.4))

    # =========================================================================
    # SLIDE 2: PROBLEM STATEMENT
    # =========================================================================
    s2 = prs.slides.add_slide(blank_layout)
    set_bg(s2)
    add_header(s2, "The Dual Challenge: Urban Range Anxiety vs. Grid Stress", "PROBLEM STATEMENT")
    add_footer(s2)

    problems = [
        ("1. Uncoordinated Station Placement",
         "Charging stations are installed without geospatial modeling of traffic density or electrical grid feeder capacity, causing redundant clusters in certain areas and charging deserts across vital travel routes.",
         "High Capital Risk", C_AMBER),
        ("2. Transformer Spikes & Overloads",
         "Multiple EVs plugging in simultaneously create massive peak demand spikes. A single 120kW fast charger equals the load of 40 Indian households, causing feeder trips, overheating, and transformer failure without dynamic balancing.",
         "Grid Instability", C_ROSE),
        ("3. Unacceptable Fleet Downtime",
         "Fast charging takes 30 to 45 minutes. Commercial two-wheeler and three-wheeler delivery riders (Zomato, Swiggy, auto-rickshaws) lose earnings during long wait queues, demanding high-speed 2-minute battery swapping.",
         "Lost Revenue", C_CYAN)
    ]

    for i, (title, desc, tag, color) in enumerate(problems):
        left = Inches(0.8 + i * 3.95)
        add_card(s2, left, Inches(1.5), Inches(3.8), Inches(4.9), C_CARD_BG, color)
        
        tag_box = s2.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE, left + Inches(0.25), Inches(1.7), Inches(2.2), Inches(0.32))
        tag_box.fill.solid()
        tag_box.fill.fore_color.rgb = color
        tag_box.line.fill.background()
        tf_tag = tag_box.text_frame
        pt = tf_tag.paragraphs[0]
        pt.text = tag.upper()
        pt.font.size = Pt(8.5)
        pt.font.bold = True
        pt.font.color.rgb = C_WHITE
        pt.alignment = PP_ALIGN.CENTER
        
        box = s2.shapes.add_textbox(left + Inches(0.25), Inches(2.15), Inches(3.3), Inches(4.0))
        tf = box.text_frame
        tf.word_wrap = True
        
        p = tf.paragraphs[0]
        p.text = title
        p.font.size = Pt(14)
        p.font.bold = True
        p.font.color.rgb = C_WHITE
        p.space_after = Pt(10)
        
        p_d = tf.add_paragraph()
        p_d.text = desc
        p_d.font.size = Pt(10.5)
        p_d.font.color.rgb = C_SLATE_300

    # =========================================================================
    # SLIDE 3: SYSTEM ARCHITECTURE
    # =========================================================================
    s3 = prs.slides.add_slide(blank_layout)
    set_bg(s3)
    add_header(s3, "Comprehensive System Architecture (4 Unified Pillars)", "SYSTEM ARCHITECTURE")
    add_footer(s3)

    pillars = [
        ("Pillar 1: Geospatial Optimization Engine",
         "• Greedy Maximum Coverage algorithm\n• 8 Candidate Expansion Locations evaluated\n• Dynamic budget scaling [1 to 8 stations]\n• Live Google Maps Roadmap/Satellite/Traffic",
         C_BLUE),
        ("Pillar 2: ThingsBoard IoT Telemetry",
         "• Live potentiometer bus voltage (400V DC)\n• ACS712 DC current sensor tracking load\n• Automated 60°C emergency thermal cutoff\n• Token-authenticated ThingsBoard API sync",
         C_EMERALD),
        ("Pillar 3: Modular Battery Swapping (BSS)",
         "• 20-slot smart battery swapping rack\n• 14 Charged, 4 Recharging, 2 Discharged\n• 92% instantaneous swap probability\n• 2-minute turnaround vs. 45-min charging",
         C_AMBER),
        ("Pillar 4: Dynamic Power Balancer",
         "• Algorithmic 180 kW transformer sharing\n• Constant Current (CC) vs. Voltage (CV) stages\n• Dynamically throttles high-SoC vehicles\n• 100% protection against substation trips",
         C_PURPLE)
    ]

    for i, (title, desc, color) in enumerate(pillars):
        row = i // 2
        col = i % 2
        left = Inches(0.8 + col * 5.95)
        top = Inches(1.5 + row * 2.5)
        
        add_card(s3, left, top, Inches(5.8), Inches(2.35), C_CARD_BG, color)
        box = s3.shapes.add_textbox(left + Inches(0.25), top + Inches(0.18), Inches(5.3), Inches(2.0))
        tf = box.text_frame
        tf.word_wrap = True
        
        p = tf.paragraphs[0]
        p.text = title
        p.font.size = Pt(13.5)
        p.font.bold = True
        p.font.color.rgb = color
        p.space_after = Pt(6)
        
        p_d = tf.add_paragraph()
        p_d.text = desc
        p_d.font.size = Pt(10.5)
        p_d.font.color.rgb = C_SLATE_300

    # =========================================================================
    # SLIDE 4: GEOSPATIAL MAP & GREEDY ALGORITHM
    # =========================================================================
    s4 = prs.slides.add_slide(blank_layout)
    set_bg(s4)
    add_header(s4, "AI Geospatial Site Optimization with Google Maps", "ALGORITHM & UI")
    add_footer(s4)

    # Left: Scaled Image to fit perfectly (h <= 3.8 inches)
    if os.path.exists("extracted_assets/screenshot_map.png"):
        s4.shapes.add_picture("extracted_assets/screenshot_map.png", Inches(0.8), Inches(1.5), width=Inches(5.8), height=Inches(3.8))
    else:
        add_card(s4, Inches(0.8), Inches(1.5), Inches(5.8), Inches(3.8), C_CARD_BG)

    # Right: Algorithm Details
    add_card(s4, Inches(6.8), Inches(1.5), Inches(5.733), Inches(4.9), C_CARD_BG, C_BLUE)
    box = s4.shapes.add_textbox(Inches(7.05), Inches(1.7), Inches(5.2), Inches(4.5))
    tf = box.text_frame
    tf.word_wrap = True

    p = tf.paragraphs[0]
    p.text = "Greedy Maximum Coverage Algorithm:"
    p.font.size = Pt(14)
    p.font.bold = True
    p.font.color.rgb = C_CYAN
    p.space_after = Pt(8)

    algo_points = [
        "• Objective: Maximize total covered traffic demand subject to budget constraint K stations.",
        "• Utility Scoring Function:\n  Utility = 0.35×Demand + 0.25×Grid + 0.25×Commercial + 0.15×LandCost",
        "• Spatial Service Buffer: 2.5 km service radius per hub.",
        "• Redundancy Discounting: Covered zones are discounted in subsequent iterations to prevent station cannibalization.",
        "• Live Budget Selector [1 to 8]: Instantly re-optimizes live on screen when clicking budget buttons."
    ]
    for pt in algo_points:
        p_pt = tf.add_paragraph()
        p_pt.text = pt
        p_pt.font.size = Pt(10)
        p_pt.font.color.rgb = C_SLATE_300
        p_pt.space_after = Pt(5)

    # Bottom Callout for Top 3 Sites
    add_card(s4, Inches(0.8), Inches(5.5), Inches(5.8), Inches(0.9), C_CARD_INNER, C_EMERALD)
    bbox = s4.shapes.add_textbox(Inches(0.9), Inches(5.55), Inches(5.6), Inches(0.8))
    btf = bbox.text_frame
    btf.word_wrap = True
    bp = btf.paragraphs[0]
    bp.text = "Top 3 Optimal Locations:\n#1 Whitefield (+5.2%) • #2 Indiranagar (+4.6%) • #3 Electronic City (+3.6%)"
    bp.font.size = Pt(9.5)
    bp.font.bold = True
    bp.font.color.rgb = C_WHITE

    # =========================================================================
    # SLIDE 5: CANDIDATE LOCATIONS DIRECTORY
    # =========================================================================
    s5 = prs.slides.add_slide(blank_layout)
    set_bg(s5)
    add_header(s5, "Candidate Expansion Locations & Engineering Audit", "SITE DIRECTORY")
    add_footer(s5)

    add_card(s5, Inches(0.8), Inches(1.5), Inches(11.733), Inches(4.9), C_CARD_BG)
    box = s5.shapes.add_textbox(Inches(1.0), Inches(1.65), Inches(11.3), Inches(4.6))
    tf = box.text_frame
    tf.word_wrap = True

    p = tf.paragraphs[0]
    p.text = "Bengaluru Top 8 Candidate Expansion Sites Evaluation Matrix:"
    p.font.size = Pt(14)
    p.font.bold = True
    p.font.color.rgb = C_CYAN
    p.space_after = Pt(8)

    sites_table = [
        ("Rank #1: Whitefield Tech Corridor", "Score: 91/100", "Grid Headroom: 88%", "Coverage Lift: +5.2%", "4x 120kW Dual Gun Hub (CCS2)", C_EMERALD),
        ("Rank #2: Indiranagar 100ft Road", "Score: 88/100", "Grid Headroom: 82%", "Coverage Lift: +4.6%", "4x 120kW Dual Gun Hub (CCS2)", C_EMERALD),
        ("Rank #3: Electronic City Gate 1", "Score: 86/100", "Grid Headroom: 90%", "Coverage Lift: +3.6%", "4x 120kW Dual Gun Hub (CCS2)", C_EMERALD),
        ("Rank #4: Silk Board Junction", "Score: 82/100", "Grid Headroom: 75%", "Coverage Lift: +3.1%", "6x 120kW Fast Charging Hub", C_BLUE),
        ("Rank #5: Hebbal Flyover Corridor", "Score: 80/100", "Grid Headroom: 78%", "Coverage Lift: +2.9%", "4x 120kW Fast Charging Hub", C_BLUE),
        ("Rank #6: Koramangala 80ft Road", "Score: 78/100", "Grid Headroom: 70%", "Coverage Lift: +2.4%", "2x 60kW Destination Hub", C_SLATE_400),
        ("Rank #7: Yelahanka New Town Hub", "Score: 76/100", "Grid Headroom: 84%", "Coverage Lift: +2.1%", "4x 120kW Fast Charging Hub", C_SLATE_400),
        ("Rank #8: Jayanagar 4th Block Hub", "Score: 74/100", "Grid Headroom: 68%", "Coverage Lift: +1.8%", "2x 60kW Destination Hub", C_SLATE_400),
    ]

    for name, score, grid, lift, config, col in sites_table:
        p_row = tf.add_paragraph()
        p_row.text = f"• {name}  |  {score}  |  {grid}  |  {lift}  |  {config}"
        p_row.font.size = Pt(10)
        p_row.font.bold = (col == C_EMERALD)
        p_row.font.color.rgb = col
        p_row.space_after = Pt(3)

    # =========================================================================
    # SLIDE 6: THINGSBOARD IOT TELEMETRY
    # =========================================================================
    s6 = prs.slides.add_slide(blank_layout)
    set_bg(s6)
    add_header(s6, "Station IoT Hardware Telemetry & Cloud Integration", "EMBEDDED HARDWARE")
    add_footer(s6)

    # Left: Scaled IoT Screenshot
    if os.path.exists("extracted_assets/screenshot_iot.png"):
        s6.shapes.add_picture("extracted_assets/screenshot_iot.png", Inches(0.8), Inches(1.5), width=Inches(5.8), height=Inches(3.8))
    else:
        add_card(s6, Inches(0.8), Inches(1.5), Inches(5.8), Inches(3.8), C_CARD_BG)

    # Right: Telemetry Features Card
    add_card(s6, Inches(6.8), Inches(1.5), Inches(5.733), Inches(4.9), C_CARD_BG, C_PURPLE)
    box = s6.shapes.add_textbox(Inches(7.05), Inches(1.7), Inches(5.2), Inches(4.5))
    tf = box.text_frame
    tf.word_wrap = True

    p = tf.paragraphs[0]
    p.text = "IoT Cloud Telemetry Pipeline:"
    p.font.size = Pt(14)
    p.font.bold = True
    p.font.color.rgb = C_PURPLE
    p.space_after = Pt(8)

    iot_pts = [
        "• ThingsBoard Cloud Platform:\n  Authenticated via Device Access Token\n  (<THINGSBOARD_BAY1_TOKEN>) with 2.5s polling.",
        "• Potentiometer Voltage (415V Nominal):\n  Simulates & regulates 3-phase DC bus voltage.",
        "• Current Meter (DC Load Amperes):\n  Monitors real-time draw across all charging guns.",
        "• Temperature Sensor (°C):\n  Calibrated with a 48°C Warning threshold and an automatic 60°C Emergency Cutoff trip.",
        "• Remote Safety Circuit Breaker:\n  START, STOP, and EMERGENCY CUTOFF relay commands for immediate station isolation."
    ]
    for pt in iot_pts:
        p_pt = tf.add_paragraph()
        p_pt.text = pt
        p_pt.font.size = Pt(10)
        p_pt.font.color.rgb = C_SLATE_300
        p_pt.space_after = Pt(5)

    # Bottom status card on left
    add_card(s6, Inches(0.8), Inches(5.5), Inches(5.8), Inches(0.9), C_CARD_INNER, C_PURPLE)
    bbox6 = s6.shapes.add_textbox(Inches(0.9), Inches(5.55), Inches(5.6), Inches(0.8))
    b6tf = bbox6.text_frame
    b6tf.word_wrap = True
    b6p = b6tf.paragraphs[0]
    b6p.text = "🟢 LIVE THINGSBOARD STATUS: Connected to https://thingsboard.cloud\nDevice Token: <THINGSBOARD_BAY1_TOKEN> • Emergency Cutoff: 60°C Relay Trip"
    b6p.font.size = Pt(9)
    b6p.font.bold = True
    b6p.font.color.rgb = C_WHITE

    # =========================================================================
    # SLIDE 7: CIRCUIT DIAGRAM & PINOUT
    # =========================================================================
    s7 = prs.slides.add_slide(blank_layout)
    set_bg(s7)
    add_header(s7, "Physical Hardware Circuit & Microcontroller Pinout", "CIRCUIT IMPLEMENTATION")
    add_footer(s7)

    # Left: Scaled Circuit Diagram
    if os.path.exists("extracted_assets/wiring_diagram.png"):
        s7.shapes.add_picture("extracted_assets/wiring_diagram.png", Inches(0.8), Inches(1.5), width=Inches(5.8), height=Inches(3.8))
    elif os.path.exists("extracted_assets/wokwi_diagram.png"):
        s7.shapes.add_picture("extracted_assets/wokwi_diagram.png", Inches(0.8), Inches(1.5), width=Inches(5.8), height=Inches(3.8))
    else:
        add_card(s7, Inches(0.8), Inches(1.5), Inches(5.8), Inches(3.8), C_CARD_BG)

    # Right: Pinout Table
    add_card(s7, Inches(6.8), Inches(1.5), Inches(5.733), Inches(4.9), C_CARD_BG)
    box = s7.shapes.add_textbox(Inches(7.05), Inches(1.7), Inches(5.2), Inches(4.5))
    tf = box.text_frame
    tf.word_wrap = True

    p = tf.paragraphs[0]
    p.text = "Microcontroller Wiring & Pinout Table:"
    p.font.size = Pt(14)
    p.font.bold = True
    p.font.color.rgb = C_CYAN
    p.space_after = Pt(8)

    pinouts = [
        ("ESP32 Microcontroller", "Wi-Fi HTTP client publishing JSON payloads"),
        ("Potentiometer (Voltage)", "Wiper connected to Analog Pin A0 (ADC1 / GPIO 34)"),
        ("ACS712 Current Sensor", "Analog Out connected to Analog Pin A1 (ADC1 / GPIO 35)"),
        ("LM35 Temperature Sensor", "Signal pin connected to Digital Pin GPIO 4"),
        ("5V Relay Circuit Breaker", "Control pin connected to Digital Pin GPIO 2"),
        ("ThingsBoard REST API", "POST /api/v1/<THINGSBOARD_BAY1_TOKEN>/attributes")
    ]
    for comp, desc in pinouts:
        p1 = tf.add_paragraph()
        p1.text = f"• {comp}:"
        p1.font.size = Pt(10.5)
        p1.font.bold = True
        p1.font.color.rgb = C_WHITE
        p2 = tf.add_paragraph()
        p2.text = f"  {desc}"
        p2.font.size = Pt(9.5)
        p2.font.color.rgb = C_SLATE_300
        p2.space_after = Pt(3)

    # Bottom circuit note on left
    add_card(s7, Inches(0.8), Inches(5.5), Inches(5.8), Inches(0.9), C_CARD_INNER, C_BLUE)
    bbox7 = s7.shapes.add_textbox(Inches(0.9), Inches(5.55), Inches(5.6), Inches(0.8))
    b7tf = bbox7.text_frame
    b7tf.word_wrap = True
    b7p = b7tf.paragraphs[0]
    b7p.text = "Hardware Architecture: Safe low-voltage prototype simulating\n400V DC high-power EV charging infrastructure with physical emergency trip."
    b7p.font.size = Pt(9)
    b7p.font.color.rgb = C_WHITE

    # =========================================================================
    # SLIDE 8: BATTERY SWAPPING STATION (BSS)
    # =========================================================================
    s8 = prs.slides.add_slide(blank_layout)
    set_bg(s8)
    add_header(s8, "Battery Swapping Station (BSS) & Availability Probability", "URBAN MOBILITY")
    add_footer(s8)

    bss_cards = [
        ("14 Charged Packs", "70% of Capacity", "Ready for instantaneous battery swap in under 2 minutes.", C_EMERALD),
        ("4 Recharging Packs", "20% of Capacity", "Recharging at standard 4.5 kW thermal-safe rate.", C_AMBER),
        ("2 Discharged Packs", "10% of Capacity", "Queued for next charging bay as slots free up.", C_ROSE)
    ]
    for i, (val, sub, desc, col) in enumerate(bss_cards):
        left = Inches(0.8 + i * 3.95)
        add_card(s8, left, Inches(1.5), Inches(3.8), Inches(2.3), C_CARD_BG, col)
        box = s8.shapes.add_textbox(left + Inches(0.2), Inches(1.65), Inches(3.4), Inches(2.0))
        tf = box.text_frame
        tf.word_wrap = True
        
        p = tf.paragraphs[0]
        p.text = val
        p.font.size = Pt(18)
        p.font.bold = True
        p.font.color.rgb = col
        p.space_after = Pt(4)
        
        p1 = tf.add_paragraph()
        p1.text = sub
        p1.font.size = Pt(10.5)
        p1.font.bold = True
        p1.font.color.rgb = C_WHITE
        p1.space_after = Pt(4)
        
        p2 = tf.add_paragraph()
        p2.text = desc
        p2.font.size = Pt(9.5)
        p2.font.color.rgb = C_SLATE_300

    # Bottom Swapping Advantages Card
    add_card(s8, Inches(0.8), Inches(4.0), Inches(11.733), Inches(2.4), C_CARD_BG)
    box_b = s8.shapes.add_textbox(Inches(1.0), Inches(4.15), Inches(11.3), Inches(2.1))
    tf_b = box_b.text_frame
    tf_b.word_wrap = True

    p = tf_b.paragraphs[0]
    p.text = "⚡ Strategic Swapping Advantages for Indian Commercial Fleets:"
    p.font.size = Pt(13)
    p.font.bold = True
    p.font.color.rgb = C_CYAN
    p.space_after = Pt(6)

    adv_text = (
        "• 92% Instantaneous Swap Probability: Drivers have a 92% statistical guarantee of receiving a fully charged pack upon arrival.\n"
        "• Zero Queuing Latency: Swap completes in < 2 minutes compared to 45 minutes of fast charging, saving delivery fleets hours of lost productivity.\n"
        "• Grid-Friendly Recharging: Recharging takes place in controlled bays, enabling off-peak nighttime charging under discounted solar/wind tariffs."
    )
    p_adv = tf_b.add_paragraph()
    p_adv.text = adv_text
    p_adv.font.size = Pt(10.5)
    p_adv.font.color.rgb = C_SLATE_300

    # =========================================================================
    # SLIDE 9: DYNAMIC MULTI-CAR POWER BALANCER
    # =========================================================================
    s9 = prs.slides.add_slide(blank_layout)
    set_bg(s9)
    add_header(s9, "Dynamic Power Balancing Across Multiple Plugged-in EVs", "SMART GRID BALANCING")
    add_footer(s9)

    cars = [
        ("Car #1: Tata Nexon EV", "Battery SoC: 25%", "Constant Current (CC) Mode", "Allocated: 60 kW (Max BMS)", "Priority: HIGH (Rapid Ramp-Up)", C_EMERALD),
        ("Car #2: MG ZS EV", "Battery SoC: 62%", "Constant Current (CC) Mode", "Allocated: 57 kW (Balanced)", "Priority: MEDIUM (Mid-Cycle)", C_CYAN),
        ("Car #3: Hyundai Ioniq 5", "Battery SoC: 84%", "Constant Voltage (CV) Mode", "Allocated: 33 kW (Tapered)", "Priority: LOW (Trickle Charging)", C_AMBER)
    ]

    for i, (name, soc, mode, alloc, prio, col) in enumerate(cars):
        left = Inches(0.8 + i * 3.95)
        add_card(s9, left, Inches(1.5), Inches(3.8), Inches(3.3), C_CARD_BG, col)
        box = s9.shapes.add_textbox(left + Inches(0.2), Inches(1.65), Inches(3.4), Inches(3.0))
        tf = box.text_frame
        tf.word_wrap = True
        
        p = tf.paragraphs[0]
        p.text = name
        p.font.size = Pt(14)
        p.font.bold = True
        p.font.color.rgb = col
        p.space_after = Pt(6)
        
        for t, is_bold in [(soc, True), (mode, False), (alloc, True), (prio, False)]:
            p_t = tf.add_paragraph()
            p_t.text = t
            p_t.font.size = Pt(10.5)
            p_t.font.bold = is_bold
            p_t.font.color.rgb = C_WHITE if is_bold else C_SLATE_300
            p_t.space_after = Pt(3)

    # Bottom Grid Status Bar (Clean spacing)
    add_card(s9, Inches(0.8), Inches(5.0), Inches(11.733), Inches(1.4), C_CARD_BG)
    bbox = s9.shapes.add_textbox(Inches(1.0), Inches(5.15), Inches(11.3), Inches(1.1))
    tf_g = bbox.text_frame
    tf_g.word_wrap = True
    pg = tf_g.paragraphs[0]
    pg.text = "⚡ Transformer Feeder Capacity: 180 kW  |  Total Active Draw: 150 kW (83.3% Load)  |  Safety Reserve: 30 kW"
    pg.font.size = Pt(12)
    pg.font.bold = True
    pg.font.color.rgb = C_CYAN
    pg.space_after = Pt(4)

    pg2 = tf_g.add_paragraph()
    pg2.text = "Mathematical Outcome: Prevents transformer fuse burnout, mitigates harmonic distortion, and eliminates peak grid penalty surcharges."
    pg2.font.size = Pt(10.5)
    pg2.font.color.rgb = C_WHITE

    # =========================================================================
    # SLIDE 10: RESULTS & IMPACT
    # =========================================================================
    s10 = prs.slides.add_slide(blank_layout)
    set_bg(s10)
    add_header(s10, "Quantitative Infrastructure Impact & Network Coverage Lift", "RESULTS & IMPACT")
    add_footer(s10)

    res_metrics = [
        ("+13.4%", "Coverage Lift", "Expands urban reach from 83.1% to 96.5% across Bengaluru.", C_EMERALD),
        ("+12.8%", "Demand Captured", "Increases city EV travel demand captured to 88.5%.", C_CYAN),
        ("24 Plugs", "Target Fast Plugs", "Dual-gun 120kW+ fast chargers across top 3 stations.", C_WHITE),
        ("~114", "Daily Sessions", "Estimated 38 fast-charge sessions per station daily.", C_AMBER)
    ]

    for i, (stat, title, desc, col) in enumerate(res_metrics):
        left = Inches(0.8 + i * 2.95)
        add_card(s10, left, Inches(1.5), Inches(2.8), Inches(2.8), C_CARD_BG, col)
        box = s10.shapes.add_textbox(left + Inches(0.15), Inches(1.65), Inches(2.5), Inches(2.5))
        tf = box.text_frame
        tf.word_wrap = True
        
        p = tf.paragraphs[0]
        p.text = stat
        p.font.size = Pt(28)
        p.font.bold = True
        p.font.color.rgb = col
        p.space_after = Pt(4)
        
        p1 = tf.add_paragraph()
        p1.text = title
        p1.font.size = Pt(11.5)
        p1.font.bold = True
        p1.font.color.rgb = C_WHITE
        p1.space_after = Pt(4)
        
        p2 = tf.add_paragraph()
        p2.text = desc
        p2.font.size = Pt(9.5)
        p2.font.color.rgb = C_SLATE_300

    # Bottom Audit Feature Card
    add_card(s10, Inches(0.8), Inches(4.5), Inches(11.733), Inches(1.9), C_CARD_BG)
    box_a = s10.shapes.add_textbox(Inches(1.0), Inches(4.65), Inches(11.3), Inches(1.6))
    tf_a = box_a.text_frame
    tf_a.word_wrap = True
    pa1 = tf_a.paragraphs[0]
    pa1.text = "Audit & Governance Compliance:"
    pa1.font.size = Pt(13)
    pa1.font.bold = True
    pa1.font.color.rgb = C_CYAN
    pa1.space_after = Pt(4)

    pa2 = tf_a.add_paragraph()
    pa2.text = "The platform includes built-in compliance tools: 'Download Scenario CSV' exports station rankings, GPS coordinates, and grid feeder capacities for municipal planning; 'Print Scenario Report' generates an instant executive audit document."
    pa2.font.size = Pt(10.5)
    pa2.font.color.rgb = C_SLATE_300

    # =========================================================================
    # SLIDE 11: VIVA DEFENSE & EXAMINER Q&A
    # =========================================================================
    s11 = prs.slides.add_slide(blank_layout)
    set_bg(s11)
    add_header(s11, "Viva Defense & Examiner Technical Questions", "VIVA DEFENSE")
    add_footer(s11)

    viva_qa = [
        ("Q: Why Greedy Maximum Coverage instead of K-Means clustering?",
         "A: K-Means clusters purely by geometric distance, completely ignoring electrical substation capacity and traffic demand. Our algorithm incorporates multi-criteria weights (grid headroom, traffic, land) and eliminates overlap by discounting already covered demand."),
        ("Q: How does the IoT hardware trigger emergency cutoff?",
         "A: When the temperature sensor detects >= 60°C, the microcontroller immediately de-energizes the 5V relay module and transmits status 'TRIPPED' to ThingsBoard Cloud, locking software controls and isolating the chargers."),
        ("Q: How do you prevent multiple fast-charging cars from tripping the local transformer?",
         "A: By reading each car's Battery Management System (BMS) stage. Cars in early Constant Current (CC) mode get peak power, while cars in late Constant Voltage (CV) mode taper down, ensuring total draw never exceeds 180 kW.")
    ]

    for i, (q, a) in enumerate(viva_qa):
        top = Inches(1.5 + i * 1.6)
        add_card(s11, Inches(0.8), top, Inches(11.733), Inches(1.45), C_CARD_BG)
        box = s11.shapes.add_textbox(Inches(1.0), top + Inches(0.12), Inches(11.3), Inches(1.2))
        tf = box.text_frame
        tf.word_wrap = True
        
        p = tf.paragraphs[0]
        p.text = q
        p.font.size = Pt(11.5)
        p.font.bold = True
        p.font.color.rgb = C_EMERALD
        p.space_after = Pt(3)
        
        p_a = tf.add_paragraph()
        p_a.text = a
        p_a.font.size = Pt(10)
        p_a.font.color.rgb = C_SLATE_300

    # =========================================================================
    # SLIDE 12: CONCLUSION
    # =========================================================================
    s12 = prs.slides.add_slide(blank_layout)
    set_bg(s12)
    add_header(s12, "Summary & Live Demonstration Invitation", "CONCLUSION")
    add_footer(s12)

    add_card(s12, Inches(0.8), Inches(1.5), Inches(11.733), Inches(4.9), C_CARD_BG, C_BLUE)
    box_end = s12.shapes.add_textbox(Inches(1.1), Inches(1.75), Inches(11.1), Inches(4.4))
    tf_e = box_end.text_frame
    tf_e.word_wrap = True

    pe1 = tf_e.paragraphs[0]
    pe1.text = "Project Achievements & Innovations:"
    pe1.font.size = Pt(17)
    pe1.font.bold = True
    pe1.font.color.rgb = C_WHITE
    pe1.space_after = Pt(10)

    concl_points = [
        "✔ End-to-End Decision Support: Seamlessly bridges civil transport planning, electrical grid engineering, and IoT embedded safety.",
        "✔ Live ThingsBoard Cloud IoT: Telemetry stream from physical hardware with 60°C thermal protection.",
        "✔ Urban Fleet Compatibility: Dual-mode architecture combining fast plug-in charging with 2-minute battery swapping.",
        "✔ Production Verified: Deployed live on Vercel at https://omni-transport-14.vercel.app/ with 0 console errors."
    ]
    for pt in concl_points:
        p_pt = tf_e.add_paragraph()
        p_pt.text = pt
        p_pt.font.size = Pt(11.5)
        p_pt.font.color.rgb = C_SLATE_300
        p_pt.space_after = Pt(6)

    pe_last = tf_e.add_paragraph()
    pe_last.text = "\nThank You! We invite your questions and welcome you to experience the live demonstration."
    pe_last.font.size = Pt(12)
    pe_last.font.bold = True
    pe_last.font.color.rgb = C_EMERALD

    prs.save(PPTX_FILENAME)
    print("Successfully generated fitted pitch deck:", PPTX_FILENAME)

if __name__ == '__main__':
    create_fitted_deck()
