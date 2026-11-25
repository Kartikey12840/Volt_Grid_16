import os
from reportlab.lib.pagesizes import landscape, letter
from reportlab.lib import colors
from reportlab.platypus import (
    SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle, KeepTogether, PageBreak, Image, HRFlowable
)
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.lib.units import inch

PDF_DECK_FILENAME = "EV_Charging_Smart_Grid_Pitch_Deck.pdf"

# 16:9 Widescreen Page Dimensions (13.33 x 7.5 inches)
SLIDE_WIDTH = 13.333 * inch
SLIDE_HEIGHT = 7.5 * inch

def add_slide_decorations(canvas, doc):
    canvas.saveState()
    # Dark Slate Background (#0f172a)
    canvas.setFillColor(colors.HexColor('#0f172a'))
    canvas.rect(0, 0, SLIDE_WIDTH, SLIDE_HEIGHT, stroke=0, fill=1)
    
    # Bottom Footer
    canvas.setStrokeColor(colors.HexColor('#1e293b'))
    canvas.setLineWidth(1)
    canvas.line(0.8 * inch, 0.6 * inch, SLIDE_WIDTH - 0.8 * inch, 0.6 * inch)
    
    canvas.setFont('Helvetica', 9)
    canvas.setFillColor(colors.HexColor('#94a3b8'))
    canvas.drawString(0.8 * inch, 0.38 * inch, "🌐 Live Production: https://omni-transport-14.vercel.app/   •   📦 GitHub: https://github.com/Kartikey12840/Omni_Transport_14")
    canvas.drawRightString(SLIDE_WIDTH - 0.8 * inch, 0.38 * inch, f"Slide {doc.page} of 12")
    canvas.restoreState()

def build_pdf_deck():
    doc = SimpleDocTemplate(
        PDF_DECK_FILENAME,
        pagesize=(SLIDE_WIDTH, SLIDE_HEIGHT),
        leftMargin=0.8 * inch,
        rightMargin=0.8 * inch,
        topMargin=0.6 * inch,
        bottomMargin=0.8 * inch
    )

    styles = getSampleStyleSheet()

    cat_style = ParagraphStyle(
        'CategoryPill',
        parent=styles['Normal'],
        fontName='Helvetica-Bold',
        fontSize=9,
        leading=12,
        textColor=colors.HexColor('#06b6d4')
    )
    slide_title_style = ParagraphStyle(
        'SlideTitle',
        parent=styles['Heading1'],
        fontName='Helvetica-Bold',
        fontSize=22,
        leading=26,
        textColor=colors.white,
        spaceAfter=12
    )
    hero_title = ParagraphStyle(
        'HeroTitle',
        parent=styles['Heading1'],
        fontName='Helvetica-Bold',
        fontSize=32,
        leading=38,
        textColor=colors.white,
        spaceAfter=10
    )
    hero_sub = ParagraphStyle(
        'HeroSub',
        parent=styles['Normal'],
        fontName='Helvetica',
        fontSize=12,
        leading=16,
        textColor=colors.HexColor('#cbd5e1')
    )
    card_h = ParagraphStyle(
        'CardH',
        parent=styles['Heading2'],
        fontName='Helvetica-Bold',
        fontSize=13,
        leading=16,
        textColor=colors.white,
        spaceAfter=6
    )
    card_p = ParagraphStyle(
        'CardP',
        parent=styles['Normal'],
        fontName='Helvetica',
        fontSize=9.5,
        leading=13.5,
        textColor=colors.HexColor('#cbd5e1')
    )
    stat_val = ParagraphStyle(
        'StatVal',
        parent=styles['Normal'],
        fontName='Helvetica-Bold',
        fontSize=24,
        leading=28,
        textColor=colors.HexColor('#10b981')
    )

    story = []

    # -------------------------------------------------------------------------
    # SLIDE 1: TITLE SLIDE
    # -------------------------------------------------------------------------
    story.append(Spacer(1, 0.3 * inch))
    story.append(Paragraph("<b>⚡ COLLEGE MINI-PROJECT EVALUATION • 2024–2026</b>", cat_style))
    story.append(Spacer(1, 0.1 * inch))
    story.append(Paragraph("EV Charging Infrastructure & Smart Grid Management System", hero_title))
    story.append(Paragraph("Geospatial Site Optimization  •  ThingsBoard IoT Cloud Telemetry  •  Modular Battery Swapping  •  Multi-Car Load Balancer", hero_sub))
    story.append(Spacer(1, 0.35 * inch))

    badges = [
        [
            Paragraph("<b>PRODUCTION WEB APP</b><br/><font color='#10b981' size='10'>omni-transport-14.vercel.app</font>", card_p),
            Paragraph("<b>IOT CLOUD TELEMETRY</b><br/><font color='#a855f7' size='10'>ThingsBoard IoT Cloud</font>", card_p),
            Paragraph("<b>OPTIMIZATION MODEL</b><br/><font color='#06b6d4' size='10'>Greedy Maximum Coverage</font>", card_p),
            Paragraph("<b>SAFETY HARDWARE</b><br/><font color='#f59e0b' size='10'>60°C Auto Cutoff Breaker</font>", card_p),
        ]
    ]
    t_badges = Table(badges, colWidths=[2.8 * inch, 2.8 * inch, 2.8 * inch, 2.8 * inch])
    t_badges.setStyle(TableStyle([
        ('BACKGROUND', (0,0), (-1,-1), colors.HexColor('#1e293b')),
        ('BOX', (0,0), (-1,-1), 1, colors.HexColor('#334155')),
        ('PADDING', (0,0), (-1,-1), 10),
        ('VALIGN', (0,0), (-1,-1), 'MIDDLE'),
    ]))
    story.append(t_badges)
    story.append(PageBreak())

    # -------------------------------------------------------------------------
    # SLIDE 2: PROBLEM STATEMENT
    # -------------------------------------------------------------------------
    story.append(Paragraph("<b>⚡ PROBLEM STATEMENT</b>", cat_style))
    story.append(Paragraph("Urban Range Anxiety vs. Electric Grid Instability", slide_title_style))

    p_data = [
        [
            Paragraph("<font color='#f59e0b'><b>1. Uncoordinated Station Placement</b></font><br/><br/>Fast chargers are installed without spatial traffic modeling, causing severe congestion in select pockets and vast charging deserts across vital daily commuting corridors.", card_p),
            Paragraph("<font color='#f43f5e'><b>2. Transformer Spikes & Overloads</b></font><br/><br/>Simultaneous EV fast charging creates massive peak demand. A single 120kW charger draws power equal to 40 homes, causing local feeder trips and transformer burnout without dynamic balancing.", card_p),
            Paragraph("<font color='#06b6d4'><b>3. Commercial Fleet Turnaround</b></font><br/><br/>Fast charging takes 30 to 45 minutes. Commercial delivery riders (2W/3W fleets) lose crucial daily earnings waiting in queues, demanding rapid 2-minute battery swapping.", card_p),
        ]
    ]
    t_prob = Table(p_data, colWidths=[3.7 * inch, 3.7 * inch, 3.7 * inch])
    t_prob.setStyle(TableStyle([
        ('BACKGROUND', (0,0), (-1,-1), colors.HexColor('#1e293b')),
        ('BOX', (0,0), (-1,-1), 1, colors.HexColor('#334155')),
        ('PADDING', (0,0), (-1,-1), 16),
        ('VALIGN', (0,0), (-1,-1), 'TOP'),
    ]))
    story.append(t_prob)
    story.append(PageBreak())

    # -------------------------------------------------------------------------
    # SLIDE 3: SYSTEM ARCHITECTURE
    # -------------------------------------------------------------------------
    story.append(Paragraph("<b>⚡ SYSTEM ARCHITECTURE</b>", cat_style))
    story.append(Paragraph("Comprehensive Solution Architecture (4 Core Pillars)", slide_title_style))

    arch_data = [
        [
            Paragraph("<font color='#3b82f6'><b>Pillar 1: Geospatial Optimization</b></font><br/><br/>• Greedy Maximum Coverage algorithm<br/>• 8 Candidate expansion sites analyzed<br/>• Budget selector [1 to 8 stations]<br/>• Google Roadmap, Satellite & Traffic views", card_p),
            Paragraph("<font color='#10b981'><b>Pillar 2: ThingsBoard IoT Telemetry</b></font><br/><br/>• Live potentiometer DC voltage (400V)<br/>• ACS712 current sensor load meter<br/>• Automated 60°C emergency thermal trip<br/>• Remote START/STOP/CUTOFF relay breakers", card_p),
        ],
        [
            Paragraph("<font color='#f59e0b'><b>Pillar 3: Modular Battery Swapping</b></font><br/><br/>• 20-slot modular rack (14 Charged, 4 Recharging)<br/>• 92% instantaneous swap probability<br/>• Turnaround time &lt; 2 mins vs. 45-min charging<br/>• Off-peak night recharging schedule", card_p),
            Paragraph("<font color='#a855f7'><b>Pillar 4: Dynamic Power Balancer</b></font><br/><br/>• Smart allocation of 180 kW transformer supply<br/>• Constant Current (CC) vs. Voltage (CV) stages<br/>• Throttles high-SoC cars; boosts low-SoC cars<br/>• 100% protection against substation trips", card_p),
        ]
    ]
    t_arch = Table(arch_data, colWidths=[5.6 * inch, 5.6 * inch])
    t_arch.setStyle(TableStyle([
        ('BACKGROUND', (0,0), (-1,-1), colors.HexColor('#1e293b')),
        ('BOX', (0,0), (-1,-1), 1, colors.HexColor('#334155')),
        ('PADDING', (0,0), (-1,-1), 14),
        ('VALIGN', (0,0), (-1,-1), 'TOP'),
    ]))
    story.append(t_arch)
    story.append(PageBreak())

    # -------------------------------------------------------------------------
    # SLIDE 4: GEOSPATIAL MAP & GREEDY ALGORITHM
    # -------------------------------------------------------------------------
    story.append(Paragraph("<b>⚡ ALGORITHM & SPATIAL MAPPING</b>", cat_style))
    story.append(Paragraph("Greedy Maximum Coverage Algorithm with Google Maps", slide_title_style))

    map_img_flow = Paragraph("<font color='#64748b'>Map Visualization</font>", card_p)
    if os.path.exists("extracted_assets/screenshot_map.png"):
        map_img_flow = Image("extracted_assets/screenshot_map.png", width=5.6 * inch, height=4.2 * inch)

    map_text = Paragraph("""
    <b>Mathematical Formulation:</b><br/>
    Maximize total unserved traffic demand covered by <i>K</i> stations subject to electrical substation capacity constraints.<br/><br/>
    <font color='#06b6d4'><b>Utility Function = 0.35×Demand + 0.25×Grid + 0.25×Commercial + 0.15×LandCost</b></font><br/><br/>
    • <b>2.5 km Service Radius:</b> Spatial buffer modeled around each hub.<br/>
    • <b>Redundancy Discounting:</b> Covered demand is discounted in subsequent greedy iterations to prevent station cannibalization.<br/>
    • <b>Top 3 Selected Sites:</b><br/>
    &nbsp;&nbsp;1. Whitefield Tech Corridor (+5.2% Lift • 91/100 Score)<br/>
    &nbsp;&nbsp;2. Indiranagar 100ft Road (+4.6% Lift • 88/100 Score)<br/>
    &nbsp;&nbsp;3. Electronic City Gate 1 (+3.6% Lift • 86/100 Score)<br/>
    • <b>Live Budget Scaling:</b> Select [1 to 8] stations on live portal.
    """, card_p)

    t_map = Table([[map_img_flow, map_text]], colWidths=[5.8 * inch, 5.5 * inch])
    t_map.setStyle(TableStyle([
        ('BACKGROUND', (0,0), (-1,-1), colors.HexColor('#1e293b')),
        ('BOX', (0,0), (-1,-1), 1, colors.HexColor('#334155')),
        ('PADDING', (0,0), (-1,-1), 12),
        ('VALIGN', (0,0), (-1,-1), 'MIDDLE'),
    ]))
    story.append(t_map)
    story.append(PageBreak())

    # -------------------------------------------------------------------------
    # SLIDE 5: CANDIDATE SITES DIRECTORY
    # -------------------------------------------------------------------------
    story.append(Paragraph("<b>⚡ SITE DIRECTORY</b>", cat_style))
    story.append(Paragraph("Bengaluru 8 Candidate Expansion Locations Audit", slide_title_style))

    tbl_rows = [
        ["Rank & Site Name", "Suitability", "Grid Headroom", "Coverage Lift", "Recommended Configuration"],
        ["#1 Whitefield Tech Corridor", "91 / 100", "88% (High)", "+5.2%", "4x 120kW Dual-Gun DC Fast Hub"],
        ["#2 Indiranagar 100ft Road", "88 / 100", "82% (Stable)", "+4.6%", "4x 120kW Dual-Gun DC Fast Hub"],
        ["#3 Electronic City Gate 1", "86 / 100", "90% (Industrial)", "+3.6%", "4x 120kW Dual-Gun DC Fast Hub"],
        ["#4 Silk Board Junction", "82 / 100", "75% (Moderate)", "+3.1%", "6x 120kW Fast Charging Hub"],
        ["#5 Hebbal Flyover Corridor", "80 / 100", "78% (Highway)", "+2.9%", "4x 120kW Fast Charging Hub"],
        ["#6 Koramangala 80ft Road", "78 / 100", "70% (Urban)", "+2.4%", "2x 60kW Destination Hub"],
        ["#7 Yelahanka New Town Hub", "76 / 100", "84% (North)", "+2.1%", "4x 120kW Fast Charging Hub"],
        ["#8 Jayanagar 4th Block Hub", "74 / 100", "68% (Residential)", "+1.8%", "2x 60kW Destination Hub"]
    ]
    t_dir = Table([[Paragraph(f"<b>{c}</b>" if r==0 else c, card_p) for c in row] for r, row in enumerate(tbl_rows)], colWidths=[2.8 * inch, 1.4 * inch, 1.8 * inch, 1.4 * inch, 3.8 * inch])
    t_dir.setStyle(TableStyle([
        ('BACKGROUND', (0,0), (-1,0), colors.HexColor('#0f172a')),
        ('BACKGROUND', (0,1), (-1,3), colors.HexColor('#132a42')),
        ('BACKGROUND', (0,4), (-1,-1), colors.HexColor('#1e293b')),
        ('GRID', (0,0), (-1,-1), 0.5, colors.HexColor('#334155')),
        ('PADDING', (0,0), (-1,-1), 6),
        ('VALIGN', (0,0), (-1,-1), 'MIDDLE'),
    ]))
    story.append(t_dir)
    story.append(PageBreak())

    # -------------------------------------------------------------------------
    # SLIDE 6: THINGSBOARD IOT TELEMETRY
    # -------------------------------------------------------------------------
    story.append(Paragraph("<b>⚡ EMBEDDED IOT HARDWARE</b>", cat_style))
    story.append(Paragraph("Station IoT Hardware Telemetry & Cloud Integration", slide_title_style))

    iot_img_flow = Paragraph("<font color='#64748b'>IoT Dials View</font>", card_p)
    if os.path.exists("extracted_assets/screenshot_iot.png"):
        iot_img_flow = Image("extracted_assets/screenshot_iot.png", width=5.6 * inch, height=4.2 * inch)

    iot_text = Paragraph("""
    <b>ThingsBoard Cloud Telemetry Pipeline:</b><br/>
    Direct device communication authenticated via Device Access Token:<br/>
    <font color='#a855f7'><b>Token: FyGsRJonylOniqGvDEDT</b></font> (ThingsBoard Cloud)<br/><br/>
    • <b>Potentiometer Bus Voltage:</b> Regulates DC bus voltage (200V–480V, 415V Nominal).<br/>
    • <b>Current Load Meter:</b> Monitors real-time DC Amperes drawn across all vehicle charging guns.<br/>
    • <b>Temperature Sensor & 60°C Cutoff:</b> Station heat monitored in real time. Normal operations up to 48°C; automatic thermal trip de-energizes breakers at 60°C.<br/>
    • <b>Physical Relay Circuit Breakers:</b> Remote commands for START, STOP, and EMERGENCY CUTOFF isolation.<br/>
    • <b>Simulated Stream Mode:</b> Live needle oscillation mode for offline examination demonstrations.
    """, card_p)

    t_iot = Table([[iot_img_flow, iot_text]], colWidths=[5.8 * inch, 5.5 * inch])
    t_iot.setStyle(TableStyle([
        ('BACKGROUND', (0,0), (-1,-1), colors.HexColor('#1e293b')),
        ('BOX', (0,0), (-1,-1), 1, colors.HexColor('#334155')),
        ('PADDING', (0,0), (-1,-1), 12),
        ('VALIGN', (0,0), (-1,-1), 'MIDDLE'),
    ]))
    story.append(t_iot)
    story.append(PageBreak())

    # -------------------------------------------------------------------------
    # SLIDE 7: CIRCUIT DIAGRAM & PINOUT
    # -------------------------------------------------------------------------
    story.append(Paragraph("<b>⚡ CIRCUIT IMPLEMENTATION</b>", cat_style))
    story.append(Paragraph("Physical Hardware Circuit & Microcontroller Pinout", slide_title_style))

    circ_img_flow = Paragraph("<font color='#64748b'>Circuit Diagram</font>", card_p)
    if os.path.exists("extracted_assets/wiring_diagram.png"):
        circ_img_flow = Image("extracted_assets/wiring_diagram.png", width=5.6 * inch, height=4.2 * inch)

    circ_text = Paragraph("""
    <b>Microcontroller Wiring & Pinout Table:</b><br/><br/>
    • <b>ESP32 / Arduino Microcontroller:</b> 802.11 b/g/n Wi-Fi client transmitting JSON over HTTP POST.<br/><br/>
    • <b>Potentiometer (Voltage Control):</b> Wiper connected to Analog Pin A0 (ADC1 / GPIO 34).<br/><br/>
    • <b>ACS712 Current Sensor:</b> Analog Out connected to Analog Pin A1 (ADC1 / GPIO 35).<br/><br/>
    • <b>LM35 / DHT Temperature Sensor:</b> Vout signal connected to Digital Pin GPIO 4.<br/><br/>
    • <b>5V Relay Module (Safety Cutoff):</b> Control pin connected to Digital Pin GPIO 2 (De-energizes system on emergency trip).<br/><br/>
    • <b>Firmware Protocol:</b> Arduino C++ REST client publishing every 2.5s to ThingsBoard endpoint.
    """, card_p)

    t_circ = Table([[circ_img_flow, circ_text]], colWidths=[5.8 * inch, 5.5 * inch])
    t_circ.setStyle(TableStyle([
        ('BACKGROUND', (0,0), (-1,-1), colors.HexColor('#1e293b')),
        ('BOX', (0,0), (-1,-1), 1, colors.HexColor('#334155')),
        ('PADDING', (0,0), (-1,-1), 12),
        ('VALIGN', (0,0), (-1,-1), 'MIDDLE'),
    ]))
    story.append(t_circ)
    story.append(PageBreak())

    # -------------------------------------------------------------------------
    # SLIDE 8: BATTERY SWAPPING STATION (BSS)
    # -------------------------------------------------------------------------
    story.append(Paragraph("<b>⚡ URBAN MOBILITY</b>", cat_style))
    story.append(Paragraph("Modular Battery Swapping Station (BSS) Management", slide_title_style))

    bss_boxes = [
        [
            Paragraph("<font color='#10b981'><b>14 Charged Packs</b></font><br/><b>70% of Capacity</b><br/><br/>Ready for instantaneous battery swap in under 2 minutes.", card_p),
            Paragraph("<font color='#f59e0b'><b>4 Recharging Packs</b></font><br/><b>20% of Capacity</b><br/><br/>Recharging in thermal bays at standard 4.5 kW rate.", card_p),
            Paragraph("<font color='#f43f5e'><b>2 Discharged Packs</b></font><br/><b>10% of Capacity</b><br/><br/>Awaiting open charging slot as packs complete cycle.", card_p),
        ]
    ]
    t_bss_b = Table(bss_boxes, colWidths=[3.7 * inch, 3.7 * inch, 3.7 * inch])
    t_bss_b.setStyle(TableStyle([
        ('BACKGROUND', (0,0), (-1,-1), colors.HexColor('#1e293b')),
        ('BOX', (0,0), (-1,-1), 1, colors.HexColor('#334155')),
        ('PADDING', (0,0), (-1,-1), 14),
        ('VALIGN', (0,0), (-1,-1), 'TOP'),
    ]))
    story.append(t_bss_b)
    story.append(Spacer(1, 0.2 * inch))

    bss_adv = Paragraph("""
    <b>⚡ Why Swapping is Critical for Indian Cities:</b><br/>
    • <b>92% Swap Availability Index:</b> Statistical queuing model calculates real-time probability of an arriving driver securing a fresh battery pack without delay.<br/>
    • <b>Zero Driver Downtime:</b> Commercial fleets (Zomato, Swiggy, Zepto, auto-rickshaws) swap depleted batteries in under 2 minutes vs. 45-min fast charging, saving hours of productive working time.<br/>
    • <b>Controlled Off-Peak Recharging:</b> Swapped batteries recharge in climate-controlled station bays overnight during low-tariff hours, smoothing out peak municipal grid strain.
    """, card_p)
    t_adv = Table([[bss_adv]], colWidths=[11.4 * inch])
    t_adv.setStyle(TableStyle([
        ('BACKGROUND', (0,0), (-1,-1), colors.HexColor('#1e293b')),
        ('BOX', (0,0), (-1,-1), 1, colors.HexColor('#334155')),
        ('PADDING', (0,0), (-1,-1), 12),
    ]))
    story.append(t_adv)
    story.append(PageBreak())

    # -------------------------------------------------------------------------
    # SLIDE 9: DYNAMIC MULTI-CAR POWER BALANCER
    # -------------------------------------------------------------------------
    story.append(Paragraph("<b>⚡ SMART GRID LOAD BALANCING</b>", cat_style))
    story.append(Paragraph("Dynamic Power Balancing Across Multiple Plugged-in EVs", slide_title_style))

    cars_data = [
        [
            Paragraph("<font color='#10b981'><b>Car #1: Tata Nexon EV</b></font><br/><b>SoC: 25% • Constant Current (CC)</b><br/><br/><font color='#10b981' size='11'><b>Allocated: 60 kW (Max BMS)</b></font><br/><br/>Deeply discharged battery receives peak charge rate to ramp up state of charge quickly.", card_p),
            Paragraph("<font color='#06b6d4'><b>Car #2: MG ZS EV</b></font><br/><b>SoC: 62% • Constant Current (CC)</b><br/><br/><font color='#06b6d4' size='11'><b>Allocated: 57 kW (Balanced)</b></font><br/><br/>Mid-cycle charging receives balanced power without creating feeder harmonics.", card_p),
            Paragraph("<font color='#f59e0b'><b>Car #3: Hyundai Ioniq 5</b></font><br/><b>SoC: 84% • Constant Voltage (CV)</b><br/><br/><font color='#f59e0b' size='11'><b>Allocated: 33 kW (Tapered)</b></font><br/><br/>Battery exceeds 80%; charging enters trickle stage, freeing capacity for Car #1.", card_p),
        ]
    ]
    t_cars = Table(cars_data, colWidths=[3.7 * inch, 3.7 * inch, 3.7 * inch])
    t_cars.setStyle(TableStyle([
        ('BACKGROUND', (0,0), (-1,-1), colors.HexColor('#1e293b')),
        ('BOX', (0,0), (-1,-1), 1, colors.HexColor('#334155')),
        ('PADDING', (0,0), (-1,-1), 14),
        ('VALIGN', (0,0), (-1,-1), 'TOP'),
    ]))
    story.append(t_cars)
    story.append(Spacer(1, 0.2 * inch))

    grid_summary = Paragraph("""
    <b>⚡ Transformer Feeder Capacity: 180 kW  |  Total Active Draw: 150 kW (83.3% Load)  |  Safety Headroom: 30 kW</b><br/>
    <b>Outcome:</b> 100% protection against substation transformer fuse burnout and peak-demand penalty surcharges.
    """, card_p)
    t_grid = Table([[grid_summary]], colWidths=[11.4 * inch])
    t_grid.setStyle(TableStyle([
        ('BACKGROUND', (0,0), (-1,-1), colors.HexColor('#1e293b')),
        ('BOX', (0,0), (-1,-1), 1, colors.HexColor('#3b82f6')),
        ('PADDING', (0,0), (-1,-1), 10),
    ]))
    story.append(t_grid)
    story.append(PageBreak())

    # -------------------------------------------------------------------------
    # SLIDE 10: RESULTS & CITY IMPACT
    # -------------------------------------------------------------------------
    story.append(Paragraph("<b>⚡ RESULTS & VERIFICATION</b>", cat_style))
    story.append(Paragraph("Quantitative Infrastructure Impact & Network Coverage Lift", slide_title_style))

    res_boxes = [
        [
            Paragraph("<font color='#10b981' size='20'><b>+13.4%</b></font><br/><b>Coverage Lift</b><br/><br/>Expands urban reach from 83.1% to 96.5% across Bengaluru.", card_p),
            Paragraph("<font color='#06b6d4' size='20'><b>+12.8%</b></font><br/><b>Demand Served</b><br/><br/>Captures 88.5% of total city EV travel demand.", card_p),
            Paragraph("<font color='#ffffff' size='20'><b>24 Plugs</b></font><br/><b>Target Fast Plugs</b><br/><br/>Dual-gun 120kW+ fast chargers across top 3 stations.", card_p),
            Paragraph("<font color='#f59e0b' size='20'><b>~114</b></font><br/><b>Daily Sessions</b><br/><br/>Estimated 38 fast-charge sessions per station daily.", card_p),
        ]
    ]
    t_res = Table(res_boxes, colWidths=[2.8 * inch, 2.8 * inch, 2.8 * inch, 2.8 * inch])
    t_res.setStyle(TableStyle([
        ('BACKGROUND', (0,0), (-1,-1), colors.HexColor('#1e293b')),
        ('BOX', (0,0), (-1,-1), 1, colors.HexColor('#334155')),
        ('PADDING', (0,0), (-1,-1), 14),
        ('VALIGN', (0,0), (-1,-1), 'TOP'),
    ]))
    story.append(t_res)
    story.append(Spacer(1, 0.2 * inch))

    audit_box = Paragraph("""
    <b>Audit & Governance Export Ready:</b> Built-in export tools on the live portal allow municipal planners to generate audit documentation: <b>'Download Scenario CSV'</b> exports full site rankings and feeder ratings; <b>'Print Scenario Report'</b> generates executive audit PDFs.
    """, card_p)
    t_audit = Table([[audit_box]], colWidths=[11.4 * inch])
    t_audit.setStyle(TableStyle([
        ('BACKGROUND', (0,0), (-1,-1), colors.HexColor('#1e293b')),
        ('BOX', (0,0), (-1,-1), 1, colors.HexColor('#334155')),
        ('PADDING', (0,0), (-1,-1), 10),
    ]))
    story.append(t_audit)
    story.append(PageBreak())

    # -------------------------------------------------------------------------
    # SLIDE 11: VIVA DEFENSE Q&A
    # -------------------------------------------------------------------------
    story.append(Paragraph("<b>⚡ VIVA DEFENSE</b>", cat_style))
    story.append(Paragraph("Examiner Technical Questions & Model Answers", slide_title_style))

    viva_cards = [
        [Paragraph("<font color='#10b981'><b>Q1: Why Greedy Maximum Coverage instead of K-Means clustering?</b></font><br/><br/><b>Answer:</b> K-Means clusters purely by geometric distance, completely ignoring electrical substation capacity and traffic demand. Our algorithm incorporates multi-criteria weights (grid headroom, traffic, land) and eliminates overlap by discounting already covered demand.", card_p)],
        [Paragraph("<font color='#10b981'><b>Q2: How does the IoT hardware trigger emergency cutoff?</b></font><br/><br/><b>Answer:</b> When the temperature sensor detects &gt;= 60°C, the microcontroller immediately de-energizes the 5V relay module and transmits status 'TRIPPED' to ThingsBoard Cloud, locking software controls and isolating the chargers.", card_p)],
        [Paragraph("<font color='#10b981'><b>Q3: How do you prevent multiple fast-charging cars from tripping the local transformer?</b></font><br/><br/><b>Answer:</b> By reading each car's Battery Management System (BMS) stage. Cars in early Constant Current (CC) mode get peak power, while cars in late Constant Voltage (CV) mode taper down, ensuring total draw never exceeds 180 kW.", card_p)]
    ]
    t_viva = Table(viva_cards, colWidths=[11.4 * inch])
    t_viva.setStyle(TableStyle([
        ('BACKGROUND', (0,0), (-1,-1), colors.HexColor('#1e293b')),
        ('BOX', (0,0), (-1,-1), 1, colors.HexColor('#334155')),
        ('PADDING', (0,0), (-1,-1), 8),
        ('VALIGN', (0,0), (-1,-1), 'MIDDLE'),
    ]))
    story.append(t_viva)
    story.append(PageBreak())

    # -------------------------------------------------------------------------
    # SLIDE 12: CONCLUSION
    # -------------------------------------------------------------------------
    story.append(Paragraph("<b>⚡ CONCLUSION</b>", cat_style))
    story.append(Paragraph("Project Summary & Live Demonstration", slide_title_style))

    concl_box = Paragraph("""
    <b>Project Takeaways & System Innovations:</b><br/><br/>
    ✔ <b>End-to-End Decision Support:</b> Bridges civil urban transport planning, electrical grid engineering, and IoT embedded safety.<br/><br/>
    ✔ <b>Live ThingsBoard Cloud IoT:</b> Telemetry stream from physical hardware with 60°C thermal protection.<br/><br/>
    ✔ <b>Dual Mobility Architecture:</b> Combines high-power DC fast charging with 2-minute battery swapping.<br/><br/>
    ✔ <b>Production Deployed:</b> Live at <b>https://omni-transport-14.vercel.app/</b> with 0 console errors.<br/><br/>
    <font color='#10b981' size='12'><b>Thank You! We invite your questions and welcome you to experience the live demonstration.</b></font>
    """, card_p)
    t_concl = Table([[concl_box]], colWidths=[11.4 * inch])
    t_concl.setStyle(TableStyle([
        ('BACKGROUND', (0,0), (-1,-1), colors.HexColor('#1e293b')),
        ('BOX', (0,0), (-1,-1), 1.5, colors.HexColor('#2563eb')),
        ('PADDING', (0,0), (-1,-1), 16),
    ]))
    story.append(t_concl)

    doc.build(story, onFirstPage=add_slide_decorations, onLaterPages=add_slide_decorations)
    print("Successfully generated:", PDF_DECK_FILENAME)

if __name__ == '__main__':
    build_pdf_deck()
