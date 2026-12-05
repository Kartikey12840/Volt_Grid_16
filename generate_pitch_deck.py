import os
from pptx import Presentation
from pptx.util import Inches, Pt
from pptx.enum.text import PP_ALIGN
from pptx.dml.color import RGBColor
from pptx.enum.shapes import MSO_SHAPE

PPTX_FILENAME = "EV_Charging_Smart_Grid_Pitch_Deck.pptx"

def create_deck():
    prs = Presentation()
    prs.slide_width = Inches(13.333)
    prs.slide_height = Inches(7.5)

    blank_layout = prs.slide_layouts[6]

    # Color Palette
    C_NAVY_DARK = RGBColor(15, 23, 42)      # #0f172a
    C_NAVY_CARD = RGBColor(30, 41, 59)      # #1e293b
    C_BLUE = RGBColor(37, 99, 235)          # #2563eb
    C_BLUE_LIGHT = RGBColor(96, 165, 250)   # #60a5fa
    C_EMERALD = RGBColor(5, 150, 105)       # #059669
    C_AMBER = RGBColor(217, 119, 6)         # #d97706
    C_WHITE = RGBColor(255, 255, 255)
    C_SLATE_300 = RGBColor(203, 213, 225)
    C_SLATE_400 = RGBColor(148, 163, 184)

    def set_slide_background(slide, color):
        background = slide.background
        fill = background.fill
        fill.solid()
        fill.fore_color.rgb = color

    def add_header(slide, title_text, category="EV CHARGING INFRASTRUCTURE & SMART GRID MANAGEMENT SYSTEM"):
        # Category pill
        cat_box = slide.shapes.add_textbox(Inches(0.8), Inches(0.5), Inches(11.7), Inches(0.4))
        tf_c = cat_box.text_frame
        tf_c.word_wrap = True
        p_c = tf_c.paragraphs[0]
        p_c.text = category.upper()
        p_c.font.size = Pt(10)
        p_c.font.bold = True
        p_c.font.color.rgb = C_BLUE_LIGHT

        # Main Title
        title_box = slide.shapes.add_textbox(Inches(0.8), Inches(0.85), Inches(11.7), Inches(0.7))
        tf_t = title_box.text_frame
        tf_t.word_wrap = True
        p_t = tf_t.paragraphs[0]
        p_t.text = title_text
        p_t.font.size = Pt(24)
        p_t.font.bold = True
        p_t.font.color.rgb = C_WHITE

    def add_footer(slide):
        foot_box = slide.shapes.add_textbox(Inches(0.8), Inches(6.9), Inches(11.7), Inches(0.4))
        tf = foot_box.text_frame
        p = tf.paragraphs[0]
        p.text = "Live Demo: https://omni-transport-14.vercel.app/ • GitHub: https://github.com/Kartikey12840/Omni_Transport_14"
        p.font.size = Pt(9)
        p.font.color.rgb = C_SLATE_400

    def add_card(slide, left, top, width, height, bg_color=C_NAVY_CARD, border_color=None):
        shape = slide.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE, left, top, width, height)
        shape.fill.solid()
        shape.fill.fore_color.rgb = bg_color
        if border_color:
            shape.line.color.rgb = border_color
            shape.line.width = Pt(1.5)
        else:
            shape.line.fill.background()
        return shape

    # =========================================================================
    # SLIDE 1: TITLE SLIDE
    # =========================================================================
    s1 = prs.slides.add_slide(blank_layout)
    set_slide_background(s1, C_NAVY_DARK)

    # Accent decorative bar
    bar = s1.shapes.add_shape(MSO_SHAPE.RECTANGLE, Inches(0.8), Inches(1.2), Inches(0.15), Inches(4.5))
    bar.fill.solid()
    bar.fill.fore_color.rgb = C_BLUE
    bar.line.fill.background()

    # Title Box
    tbox = s1.shapes.add_textbox(Inches(1.2), Inches(1.2), Inches(11.2), Inches(3.2))
    tf1 = tbox.text_frame
    tf1.word_wrap = True

    p0 = tf1.paragraphs[0]
    p0.text = "COLLEGE MINI-PROJECT PRESENTATION • 2024–2026"
    p0.font.size = Pt(12)
    p0.font.bold = True
    p0.font.color.rgb = C_BLUE_LIGHT
    p0.space_after = Pt(10)

    p1 = tf1.add_paragraph()
    p1.text = "EV Charging Infrastructure &\nSmart Grid Management System"
    p1.font.size = Pt(36)
    p1.font.bold = True
    p1.font.color.rgb = C_WHITE
    p1.space_after = Pt(14)

    p2 = tf1.add_paragraph()
    p2.text = "Geospatial Site Optimization • Real-Time IoT Telemetry • Battery Swapping (BSS) • Multi-Vehicle Load Balancing"
    p2.font.size = Pt(14)
    p2.font.color.rgb = C_SLATE_300

    # Links Box
    lbox = s1.shapes.add_textbox(Inches(1.2), Inches(5.0), Inches(11.2), Inches(1.5))
    tfl = lbox.text_frame
    pl1 = tfl.paragraphs[0]
    pl1.text = "🌐 Production Web App: https://omni-transport-14.vercel.app/"
    pl1.font.size = Pt(12)
    pl1.font.bold = True
    pl1.font.color.rgb = C_EMERALD
    pl1.space_after = Pt(4)

    pl2 = tfl.add_paragraph()
    pl2.text = "📦 GitHub Source: https://github.com/Kartikey12840/Omni_Transport_14"
    pl2.font.size = Pt(11)
    pl2.font.color.rgb = C_SLATE_400

    # Add College Logo if exists
    if os.path.exists("extracted_assets/iert_logo_clean.png"):
        s1.shapes.add_picture("extracted_assets/iert_logo_clean.png", Inches(10.5), Inches(0.8), width=Inches(2.0))

    # =========================================================================
    # SLIDE 2: PROBLEM STATEMENT & MOTIVATION
    # =========================================================================
    s2 = prs.slides.add_slide(blank_layout)
    set_slide_background(s2, C_NAVY_DARK)
    add_header(s2, "Urban EV Bottlenecks & Grid Vulnerabilities", "PROBLEM STATEMENT")
    add_footer(s2)

    col_data_s2 = [
        ("Problem 1: Blind Placement",
         "Charging stations are installed without geospatial modeling, creating demand congestion in certain zones and zero coverage in critical travel corridors.",
         C_AMBER),
        ("Problem 2: Grid Transformer Spikes",
         "Uncoordinated EV fast charging causes simultaneous peak demand, triggering local substation overloads, voltage sags, and thermal trips.",
         RGBColor(239, 68, 68)),
        ("Problem 3: Long Turnaround Times",
         "Fast charging takes 30-45 minutes. Commercial delivery fleets (2W/3W) cannot afford high downtime, demanding fast battery swapping solutions.",
         C_BLUE_LIGHT)
    ]

    for i, (title, desc, color) in enumerate(col_data_s2):
        left = Inches(0.8 + i * 3.95)
        add_card(s2, left, Inches(1.8), Inches(3.8), Inches(4.7), C_NAVY_CARD, color)
        
        box = s2.shapes.add_textbox(left + Inches(0.25), Inches(2.0), Inches(3.3), Inches(4.3))
        tf = box.text_frame
        tf.word_wrap = True
        
        p = tf.paragraphs[0]
        p.text = title
        p.font.size = Pt(16)
        p.font.bold = True
        p.font.color.rgb = color
        p.space_after = Pt(14)
        
        p_d = tf.add_paragraph()
        p_d.text = desc
        p_d.font.size = Pt(12)
        p_d.font.color.rgb = C_SLATE_300
        p_d.space_after = Pt(14)

    # =========================================================================
    # SLIDE 3: SYSTEM ARCHITECTURE & 4 PILLARS
    # =========================================================================
    s3 = prs.slides.add_slide(blank_layout)
    set_slide_background(s3, C_NAVY_DARK)
    add_header(s3, "End-to-End System Architecture (4 Core Pillars)", "PROPOSED SOLUTION")
    add_footer(s3)

    pillars = [
        ("Pillar 1: Geospatial AI Optimizer", "Greedy Maximum Coverage Algorithm evaluating 8 Candidate Expansion Sites across Bengaluru with live Google Maps integration.", C_BLUE),
        ("Pillar 2: ThingsBoard IoT Telemetry", "Real-time streaming from physical sensors (Potentiometer Voltage, Current Sensor, Temperature) with 60°C emergency cutoff breaker.", C_EMERALD),
        ("Pillar 3: Modular Battery Swapping (BSS)", "20-slot smart battery swapping rack with 92% availability probability and 24-hour peak rush curve modeling.", C_AMBER),
        ("Pillar 4: Dynamic Power Balancer", "Real-time algorithmic sharing of a 180 kW transformer supply across 3 plugged-in EVs based on individual battery SoC%.", RGBColor(168, 85, 247))
    ]

    for i, (title, desc, color) in enumerate(pillars):
        row = i // 2
        col = i % 2
        left = Inches(0.8 + col * 5.95)
        top = Inches(1.8 + row * 2.45)
        
        add_card(s3, left, top, Inches(5.8), Inches(2.25), C_NAVY_CARD, color)
        box = s3.shapes.add_textbox(left + Inches(0.3), top + Inches(0.2), Inches(5.2), Inches(1.85))
        tf = box.text_frame
        tf.word_wrap = True
        
        p = tf.paragraphs[0]
        p.text = title
        p.font.size = Pt(15)
        p.font.bold = True
        p.font.color.rgb = color
        p.space_after = Pt(8)
        
        p_d = tf.add_paragraph()
        p_d.text = desc
        p_d.font.size = Pt(11)
        p_d.font.color.rgb = C_SLATE_300

    # =========================================================================
    # SLIDE 4: GEOSPATIAL OPTIMIZATION ALGORITHM
    # =========================================================================
    s4 = prs.slides.add_slide(blank_layout)
    set_slide_background(s4, C_NAVY_DARK)
    add_header(s4, "Greedy Maximum Coverage Station Placement", "ALGORITHM & MATHEMATICS")
    add_footer(s4)

    # Left Card: Algorithm Explanation
    add_card(s4, Inches(0.8), Inches(1.8), Inches(6.0), Inches(4.7), C_NAVY_CARD)
    box_l = s4.shapes.add_textbox(Inches(1.05), Inches(2.0), Inches(5.5), Inches(4.3))
    tf_l = box_l.text_frame
    tf_l.word_wrap = True

    p = tf_l.paragraphs[0]
    p.text = "How the Algorithm Works:"
    p.font.size = Pt(16)
    p.font.bold = True
    p.font.color.rgb = C_BLUE_LIGHT
    p.space_after = Pt(10)

    steps_text = [
        "1. Candidate Space: 8 strategic hubs in Bengaluru evaluated against 12 existing operational stations.",
        "2. Multi-Criteria Scoring Function: Evaluates Traffic Demand (35%), Grid Capacity (25%), Land Cost (15%), and Commercial Footfall (25%).",
        "3. Iterative Greedy Selection: At each step, selects the location that delivers the maximum marginal coverage lift within a 2.5 km service radius.",
        "4. Overlap Elimination: Previously covered areas are discounted to eliminate wasteful redundant infrastructure.",
        "5. Dynamic Budget Scaling: Users can select [1 to 8] stations dynamically on the live web portal."
    ]
    for s in steps_text:
        p_s = tf_l.add_paragraph()
        p_s.text = s
        p_s.font.size = Pt(11)
        p_s.font.color.rgb = C_SLATE_300
        p_s.space_after = Pt(6)

    # Right Card: Top Selected Stations Table
    add_card(s4, Inches(7.1), Inches(1.8), Inches(5.4), Inches(4.7), C_NAVY_CARD, C_BLUE)
    box_r = s4.shapes.add_textbox(Inches(7.35), Inches(2.0), Inches(4.9), Inches(4.3))
    tf_r = box_r.text_frame
    tf_r.word_wrap = True

    p = tf_r.paragraphs[0]
    p.text = "Top Selected Sites (Budget = 3):"
    p.font.size = Pt(16)
    p.font.bold = True
    p.font.color.rgb = C_WHITE
    p.space_after = Pt(12)

    sites = [
        ("Rank #1: Whitefield Tech Corridor", "Score: 91/100 • Grid Headroom: 88/100", "+5.2% Coverage Lift • 4x 120kW Dual Hub"),
        ("Rank #2: Indiranagar 100ft Hub", "Score: 88/100 • Grid Headroom: 82/100", "+4.6% Coverage Lift • 4x 120kW Dual Hub"),
        ("Rank #3: Electronic City Gate 1", "Score: 86/100 • Grid Headroom: 90/100", "+3.6% Coverage Lift • 4x 120kW Dual Hub")
    ]
    for title, m1, m2 in sites:
        p1 = tf_r.add_paragraph()
        p1.text = title
        p1.font.size = Pt(12)
        p1.font.bold = True
        p1.font.color.rgb = C_EMERALD
        
        p2 = tf_r.add_paragraph()
        p2.text = f"{m1}\n{m2}"
        p2.font.size = Pt(10)
        p2.font.color.rgb = C_SLATE_300
        p2.space_after = Pt(8)

    # =========================================================================
    # SLIDE 5: THINGSBOARD IOT HARDWARE TELEMETRY
    # =========================================================================
    s5 = prs.slides.add_slide(blank_layout)
    set_slide_background(s5, C_NAVY_DARK)
    add_header(s5, "Real-Time IoT Hardware Telemetry & Cloud Integration", "HARDWARE IMPLEMENTATION")
    add_footer(s5)

    hw_cards = [
        ("Potentiometer Voltage", "Simulates or regulates DC bus voltage (200V–480V). Transmits voltage telemetry to cloud in real time.", "415 V Nominal", C_BLUE),
        ("Current Load Meter", "Monitors active vehicle current draw (Amperes). Tracks total DC load to prevent circuit overcurrent.", "Up to 400 A", C_EMERALD),
        ("Temperature Sensor", "Monitors charger cabinet heat. Features a 48°C Warning and an automatic 60°C Emergency Cutoff trip.", "60°C Trip Cutoff", C_AMBER),
        ("ThingsBoard Cloud", "Authenticated via Device Token (<THINGSBOARD_BAY1_TOKEN>) with asynchronous REST/MQTT JSON polling.", "Token Verified", RGBColor(168, 85, 247))
    ]

    for i, (title, desc, stat, color) in enumerate(hw_cards):
        left = Inches(0.8 + i * 2.95)
        add_card(s5, left, Inches(1.8), Inches(2.8), Inches(4.7), C_NAVY_CARD, color)
        
        box = s5.shapes.add_textbox(left + Inches(0.2), Inches(2.0), Inches(2.4), Inches(4.3))
        tf = box.text_frame
        tf.word_wrap = True
        
        p = tf.paragraphs[0]
        p.text = title
        p.font.size = Pt(14)
        p.font.bold = True
        p.font.color.rgb = color
        p.space_after = Pt(12)
        
        p_stat = tf.add_paragraph()
        p_stat.text = stat
        p_stat.font.size = Pt(18)
        p_stat.font.bold = True
        p_stat.font.color.rgb = C_WHITE
        p_stat.space_after = Pt(12)
        
        p_d = tf.add_paragraph()
        p_d.text = desc
        p_d.font.size = Pt(11)
        p_d.font.color.rgb = C_SLATE_300

    # =========================================================================
    # SLIDE 6: HARDWARE CIRCUIT & WIRING IMPLEMENTATION
    # =========================================================================
    s6 = prs.slides.add_slide(blank_layout)
    set_slide_background(s6, C_NAVY_DARK)
    add_header(s6, "Physical Hardware Circuit & Microcontroller Pinout", "EMBEDDED ENGINEERING")
    add_footer(s6)

    # Left: Wiring Diagram Image if exists
    if os.path.exists("extracted_assets/wiring_diagram.png"):
        s6.shapes.add_picture("extracted_assets/wiring_diagram.png", Inches(0.8), Inches(1.8), width=Inches(6.0))
    elif os.path.exists("extracted_assets/wokwi_diagram.png"):
        s6.shapes.add_picture("extracted_assets/wokwi_diagram.png", Inches(0.8), Inches(1.8), width=Inches(6.0))
    else:
        add_card(s6, Inches(0.8), Inches(1.8), Inches(6.0), Inches(4.7), C_NAVY_CARD)

    # Right: Pinout Breakdown Card
    add_card(s6, Inches(7.1), Inches(1.8), Inches(5.4), Inches(4.7), C_NAVY_CARD)
    box = s6.shapes.add_textbox(Inches(7.35), Inches(2.0), Inches(4.9), Inches(4.3))
    tf = box.text_frame
    tf.word_wrap = True

    p = tf.paragraphs[0]
    p.text = "Microcontroller Pinout & Wiring Table:"
    p.font.size = Pt(16)
    p.font.bold = True
    p.font.color.rgb = C_BLUE_LIGHT
    p.space_after = Pt(12)

    pinout = [
        ("ESP32 / Arduino MCU", "802.11 b/g/n Wi-Fi client publishing to ThingsBoard API"),
        ("Potentiometer (Voltage)", "Wiper connected to Analog Pin A0 (ADC1 / GPIO 34)"),
        ("ACS712 Current Sensor", "VOUT connected to Analog Pin A1 (ADC1 / GPIO 35)"),
        ("LM35 / DHT Sensor", "Signal connected to Digital Pin GPIO 4"),
        ("5V Relay Circuit", "IN connected to GPIO 2 (Trips power on emergency cutoff)"),
        ("ThingsBoard Token", "Configured in firmware: <THINGSBOARD_BAY1_TOKEN>")
    ]
    for comp, desc in pinout:
        p1 = tf.add_paragraph()
        p1.text = f"• {comp}: {desc}"
        p1.font.size = Pt(11)
        p1.font.color.rgb = C_SLATE_300
        p1.space_after = Pt(6)

    # =========================================================================
    # SLIDE 7: BATTERY SWAPPING STATION (BSS) INVENTORY
    # =========================================================================
    s7 = prs.slides.add_slide(blank_layout)
    set_slide_background(s7, C_NAVY_DARK)
    add_header(s7, "Battery Swapping Station (BSS) & Availability Probability", "URBAN FLEET MANAGEMENT")
    add_footer(s7)

    # Card 1: 20-Pack Modular Inventory
    add_card(s7, Inches(0.8), Inches(1.8), Inches(5.8), Inches(4.7), C_NAVY_CARD, C_EMERALD)
    box_l = s7.shapes.add_textbox(Inches(1.05), Inches(2.0), Inches(5.3), Inches(4.3))
    tf_l = box_l.text_frame
    tf_l.word_wrap = True

    p = tf_l.paragraphs[0]
    p.text = "20-Slot Modular Battery Rack State:"
    p.font.size = Pt(16)
    p.font.bold = True
    p.font.color.rgb = C_EMERALD
    p.space_after = Pt(12)

    bss_stats = [
        ("Fully Charged Packs", "14 Packs (Ready for swap in < 3 mins)", C_EMERALD),
        ("Recharging Packs", "4 Packs (Charging at standard 4.5kW rate)", C_AMBER),
        ("Discharged Packs", "2 Packs (Awaiting available charging slot)", RGBColor(239, 68, 68)),
        ("Current Swap Probability", "92% (High availability index)", C_BLUE_LIGHT),
        ("Average Driver Swap Time", "2 minutes (vs 45 mins fast charging)", C_WHITE)
    ]
    for title, val, color in bss_stats:
        p1 = tf_l.add_paragraph()
        p1.text = title
        p1.font.size = Pt(11)
        p1.font.bold = True
        p1.font.color.rgb = color
        
        p2 = tf_l.add_paragraph()
        p2.text = val
        p2.font.size = Pt(10)
        p2.font.color.rgb = C_SLATE_300
        p2.space_after = Pt(6)

    # Card 2: Strategic Advantage
    add_card(s7, Inches(6.9), Inches(1.8), Inches(5.6), Inches(4.7), C_NAVY_CARD)
    box_r = s7.shapes.add_textbox(Inches(7.15), Inches(2.0), Inches(5.1), Inches(4.3))
    tf_r = box_r.text_frame
    tf_r.word_wrap = True

    p = tf_r.paragraphs[0]
    p.text = "Why Swapping is Critical for India:"
    p.font.size = Pt(16)
    p.font.bold = True
    p.font.color.rgb = C_BLUE_LIGHT
    p.space_after = Pt(12)

    reasons = [
        "1. Commercial Fleets: Zomato, Swiggy, and auto-rickshaws lose money waiting 45 minutes to charge.",
        "2. Off-Peak Grid Balancing: Discharged packs can recharge slowly during nighttime off-peak tariff hours.",
        "3. Prolonged Battery Life: Swapping racks charge batteries in temperature-controlled bays, preventing battery degradation.",
        "4. Revenue Density: Stations serve 5x more vehicles per hour compared to traditional plug-in chargers alone."
    ]
    for r in reasons:
        p_r = tf_r.add_paragraph()
        p_r.text = r
        p_r.font.size = Pt(11)
        p_r.font.color.rgb = C_SLATE_300
        p_r.space_after = Pt(8)

    # =========================================================================
    # SLIDE 8: DYNAMIC MULTI-CAR POWER BALANCER
    # =========================================================================
    s8 = prs.slides.add_slide(blank_layout)
    set_slide_background(s8, C_NAVY_DARK)
    add_header(s8, "Dynamic Power Balancing Across Multiple EVs", "SMART GRID OPTIMIZATION")
    add_footer(s8)

    # 3 Cars Scenario Cards
    cars = [
        ("Vehicle #1: Nexon EV", "Battery: 25% (Constant Current Stage)", "Allocated: 60 kW (Max BMS Rate)", "Priority: HIGH (Fast ramp-up in CC stage)", C_EMERALD),
        ("Vehicle #2: MG ZS EV", "Battery: 62% (Constant Current Stage)", "Allocated: 57 kW (Balanced Rate)", "Priority: NORMAL (Mid-cycle charging)", C_BLUE_LIGHT),
        ("Vehicle #3: Ioniq 5", "Battery: 84% (Constant Voltage Stage)", "Allocated: 33 kW (Tapered Rate)", "Priority: LOW (CV taper stage limits draw)", C_AMBER)
    ]

    for i, (name, bat, alloc, prio, color) in enumerate(cars):
        left = Inches(0.8 + i * 3.95)
        add_card(s8, left, Inches(1.8), Inches(3.8), Inches(3.5), C_NAVY_CARD, color)
        
        box = s8.shapes.add_textbox(left + Inches(0.2), Inches(2.0), Inches(3.4), Inches(3.1))
        tf = box.text_frame
        tf.word_wrap = True
        
        p = tf.paragraphs[0]
        p.text = name
        p.font.size = Pt(15)
        p.font.bold = True
        p.font.color.rgb = color
        p.space_after = Pt(8)
        
        for text in [bat, alloc, prio]:
            p_t = tf.add_paragraph()
            p_t.text = text
            p_t.font.size = Pt(11)
            p_t.font.color.rgb = C_SLATE_300
            p_t.space_after = Pt(4)

    # Bottom Summary Bar
    add_card(s8, Inches(0.8), Inches(5.6), Inches(11.7), Inches(1.1), C_NAVY_CARD)
    bbox = s8.shapes.add_textbox(Inches(1.1), Inches(5.75), Inches(11.1), Inches(0.8))
    tfe = bbox.text_frame
    pe = tfe.paragraphs[0]
    pe.text = "⚡ Total Grid Power Supply: 180 kW | Total Allocated: 150 kW (83.3% Grid Load) | Unallocated Reserve: 30 kW\nResult: 100% Protection Against Transformer Fusing & Zero Peak Demand Surcharges."
    pe.font.size = Pt(12)
    pe.font.bold = True
    pe.font.color.rgb = C_WHITE

    # =========================================================================
    # SLIDE 9: RESULTS & INFRASTRUCTURE IMPACT
    # =========================================================================
    s9 = prs.slides.add_slide(blank_layout)
    set_slide_background(s9, C_NAVY_DARK)
    add_header(s9, "Infrastructure Coverage Lift & City Demographics", "RESULTS & IMPACT")
    add_footer(s9)

    metrics = [
        ("96.5%", "Total Network Coverage", "+13.4% Coverage Lift over baseline", C_EMERALD),
        ("88.5%", "Urban Demand Served", "+12.8% Additional EV Travel Captured", C_BLUE_LIGHT),
        ("24 Plugs", "New 120kW+ Fast Chargers", "Across top 3 candidate stations", C_WHITE),
        ("~114 Sessions", "Daily Fast Charging Sessions", "38 sessions / day / station average", C_AMBER)
    ]

    for i, (val, title, sub, color) in enumerate(metrics):
        left = Inches(0.8 + i * 2.95)
        add_card(s9, left, Inches(1.8), Inches(2.8), Inches(3.2), C_NAVY_CARD, color)
        
        box = s9.shapes.add_textbox(left + Inches(0.2), Inches(2.0), Inches(2.4), Inches(2.8))
        tf = box.text_frame
        tf.word_wrap = True
        
        p = tf.paragraphs[0]
        p.text = val
        p.font.size = Pt(32)
        p.font.bold = True
        p.font.color.rgb = color
        p.space_after = Pt(8)
        
        p1 = tf.add_paragraph()
        p1.text = title
        p1.font.size = Pt(12)
        p1.font.bold = True
        p1.font.color.rgb = C_WHITE
        p1.space_after = Pt(4)
        
        p2 = tf.add_paragraph()
        p2.text = sub
        p2.font.size = Pt(10)
        p2.font.color.rgb = C_SLATE_300

    # Bottom Audit Card
    add_card(s9, Inches(0.8), Inches(5.3), Inches(11.7), Inches(1.4), C_NAVY_CARD)
    box_audit = s9.shapes.add_textbox(Inches(1.1), Inches(5.45), Inches(11.1), Inches(1.1))
    tf_a = box_audit.text_frame
    pa = tf_a.paragraphs[0]
    pa.text = "Audit & Compliance Reporting:"
    pa.font.size = Pt(13)
    pa.font.bold = True
    pa.font.color.rgb = C_BLUE_LIGHT
    pa.space_after = Pt(4)

    pa2 = tf_a.add_paragraph()
    pa2.text = "One-click export tools implemented on the portal: 'Download Scenario CSV' exports station rankings, GPS coordinates, and grid scores; 'Print Scenario Report' generates a printable PDF audit for municipal planners."
    pa2.font.size = Pt(11)
    pa2.font.color.rgb = C_SLATE_300

    # =========================================================================
    # SLIDE 10: VIVA DEFENSE & EVALUATOR QUESTIONS
    # =========================================================================
    s10 = prs.slides.add_slide(blank_layout)
    set_slide_background(s10, C_NAVY_DARK)
    add_header(s10, "Viva Defense & Technical Q&A Guide", "EVALUATOR QUESTIONS")
    add_footer(s10)

    qa_deck = [
        ("Q: Why Greedy Maximum Coverage over K-Means clustering?",
         "A: K-Means clusters purely by spatial centroids and ignores electric grid feasibility. Greedy Maximum Coverage incorporates multi-criteria constraints (grid headroom, traffic density) and subtracts already-covered demand to prevent redundancy."),
        ("Q: How does the system handle real-time emergency trip?",
         "A: The temperature sensor trips at 60°C. Microcontroller firmware triggers a physical 5V relay cutoff and transmits status 'TRIPPED' to ThingsBoard Cloud, locking software sliders and alerting operators."),
        ("Q: What prevents multiple cars from exceeding transformer rating?",
         "A: Our dynamic allocator prioritizes low-SoC vehicles in Constant Current (CC) mode while tapering power for high-SoC vehicles in Constant Voltage (CV) mode, ensuring total kW never exceeds transformer capacity.")
    ]

    for i, (q, a) in enumerate(qa_deck):
        top = Inches(1.8 + i * 1.6)
        add_card(s10, Inches(0.8), top, Inches(11.7), Inches(1.45), C_NAVY_CARD)
        
        box = s10.shapes.add_textbox(Inches(1.1), top + Inches(0.12), Inches(11.1), Inches(1.2))
        tf = box.text_frame
        tf.word_wrap = True
        
        p = tf.paragraphs[0]
        p.text = q
        p.font.size = Pt(12)
        p.font.bold = True
        p.font.color.rgb = C_EMERALD
        p.space_after = Pt(3)
        
        p_a = tf.add_paragraph()
        p_a.text = a
        p_a.font.size = Pt(10.5)
        p_a.font.color.rgb = C_SLATE_300

    # =========================================================================
    # SLIDE 11: CONCLUSION & LIVE DEMO
    # =========================================================================
    s11 = prs.slides.add_slide(blank_layout)
    set_slide_background(s11, C_NAVY_DARK)
    add_header(s11, "Conclusion & Live Demonstration", "PROJECT WRAP-UP")
    add_footer(s11)

    add_card(s11, Inches(0.8), Inches(1.8), Inches(11.7), Inches(4.7), C_NAVY_CARD, C_BLUE)
    box_c = s11.shapes.add_textbox(Inches(1.2), Inches(2.1), Inches(10.9), Inches(4.1))
    tf_c = box_c.text_frame
    tf_c.word_wrap = True

    p = tf_c.paragraphs[0]
    p.text = "Key Project Takeaways:"
    p.font.size = Pt(20)
    p.font.bold = True
    p.font.color.rgb = C_WHITE
    p.space_after = Pt(14)

    takeaways = [
        "✔ Geospatial AI: Scientifically identifies highest-ROI charging station locations with zero grid overload.",
        "✔ IoT Cloud Integration: Connected to ThingsBoard Cloud with live potentiometer, current, and temperature telemetry.",
        "✔ Safety First: Automatic 60°C thermal breaker cutoff protects high-voltage DC hardware from failure.",
        "✔ Urban Fleet Support: Modular 20-slot Battery Swapping Station (BSS) achieves 92% availability for 2W/3W fleets.",
        "✔ Live & Production Verified: Deployed live on Vercel with responsive Google Maps and full audit export."
    ]
    for t in takeaways:
        p_t = tf_c.add_paragraph()
        p_t.text = t
        p_t.font.size = Pt(13)
        p_t.font.color.rgb = C_SLATE_300
        p_t.space_after = Pt(8)

    p_end = tf_c.add_paragraph()
    p_end.text = "\nThank You! We invite your questions and are ready for the live demonstration on: https://omni-transport-14.vercel.app/"
    p_end.font.size = Pt(13)
    p_end.font.bold = True
    p_end.font.color.rgb = C_EMERALD

    prs.save(PPTX_FILENAME)
    print("Successfully generated:", PPTX_FILENAME)

if __name__ == '__main__':
    create_deck()
