import os
from reportlab.lib.pagesizes import letter
from reportlab.lib import colors
from reportlab.platypus import (
    SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle, KeepTogether, PageBreak, HRFlowable
)
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.lib.units import inch

PDF_FILENAME = "EV_Charging_Smart_Grid_Presentation_Guide.pdf"

class NumberedCanvas:
    def __init__(self, canvas, doc):
        self.canvas = canvas
        self.doc = doc
        self.pages = []

    def showPage(self):
        self.pages.append(dict(self.canvas.__dict__))
        self._startPage()

    def save(self):
        num_pages = len(self.pages)
        for page in self.pages:
            self.canvas.__dict__.update(page)
            self.draw_page_decorations(num_pages)
            super(NumberedCanvas, self).showPage()
        super(NumberedCanvas, self).save()

def add_footer(canvas, doc):
    canvas.saveState()
    canvas.setFont('Helvetica', 8)
    canvas.setFillColor(colors.HexColor('#64748b'))
    
    # Header line
    if doc.page > 1:
        canvas.drawString(54, letter[1] - 36, "EV Charging Infrastructure & Smart Grid Management System — Presentation Guide")
        canvas.setStrokeColor(colors.HexColor('#e2e8f0'))
        canvas.setLineWidth(0.5)
        canvas.line(54, letter[1] - 42, letter[0] - 54, letter[1] - 42)
    
    # Footer line
    canvas.setStrokeColor(colors.HexColor('#e2e8f0'))
    canvas.setLineWidth(0.5)
    canvas.line(54, 45, letter[0] - 54, 45)
    
    canvas.drawString(54, 32, "Live Production: https://omni-transport-14.vercel.app/ • GitHub: https://github.com/Kartikey12840/Omni_Transport_14")
    canvas.drawRightString(letter[0] - 54, 32, f"Page {doc.page}")
    canvas.restoreState()

def build_pdf():
    doc = SimpleDocTemplate(
        PDF_FILENAME,
        pagesize=letter,
        leftMargin=54,
        rightMargin=54,
        topMargin=54,
        bottomMargin=54
    )

    styles = getSampleStyleSheet()

    # Custom styles
    title_style = ParagraphStyle(
        'DocTitle',
        parent=styles['Heading1'],
        fontName='Helvetica-Bold',
        fontSize=22,
        leading=26,
        textColor=colors.HexColor('#0f172a'),
        spaceAfter=4
    )
    subtitle_style = ParagraphStyle(
        'DocSubtitle',
        parent=styles['Normal'],
        fontName='Helvetica',
        fontSize=11,
        leading=15,
        textColor=colors.HexColor('#475569'),
        spaceAfter=15
    )
    badge_style = ParagraphStyle(
        'BadgeText',
        parent=styles['Normal'],
        fontName='Helvetica-Bold',
        fontSize=9,
        leading=12,
        textColor=colors.HexColor('#1d4ed8')
    )
    h1_style = ParagraphStyle(
        'SectionH1',
        parent=styles['Heading2'],
        fontName='Helvetica-Bold',
        fontSize=14,
        leading=18,
        textColor=colors.HexColor('#1e293b'),
        spaceBefore=14,
        spaceAfter=8,
        keepWithNext=True
    )
    h2_style = ParagraphStyle(
        'SectionH2',
        parent=styles['Heading3'],
        fontName='Helvetica-Bold',
        fontSize=11,
        leading=15,
        textColor=colors.HexColor('#2563eb'),
        spaceBefore=10,
        spaceAfter=4,
        keepWithNext=True
    )
    body_style = ParagraphStyle(
        'Body',
        parent=styles['Normal'],
        fontName='Helvetica',
        fontSize=9.5,
        leading=14,
        textColor=colors.HexColor('#334155'),
        spaceAfter=6
    )
    body_bold = ParagraphStyle(
        'BodyBold',
        parent=body_style,
        fontName='Helvetica-Bold',
        textColor=colors.HexColor('#0f172a')
    )
    speech_box_style = ParagraphStyle(
        'SpeechBoxText',
        parent=styles['Normal'],
        fontName='Helvetica-Oblique',
        fontSize=9.5,
        leading=14,
        textColor=colors.HexColor('#0f172a')
    )
    code_style = ParagraphStyle(
        'CodeSnippet',
        parent=styles['Normal'],
        fontName='Courier',
        fontSize=8.5,
        leading=11,
        textColor=colors.HexColor('#0f172a')
    )

    story = []

    # Title Banner Box
    meta_table = Table([
        [
            Paragraph("<b>COLLEGE PRESENTATION GUIDE & DEFENSE MANUAL</b>", badge_style),
            Paragraph("<font color='#64748b'>Academic Year 2024–2026</font>", ParagraphStyle('R', parent=body_style, alignment=2))
        ]
    ], colWidths=[350, 154])
    meta_table.setStyle(TableStyle([
        ('VALIGN', (0,0), (-1,-1), 'MIDDLE'),
        ('BOTTOMPADDING', (0,0), (-1,-1), 0),
        ('TOPPADDING', (0,0), (-1,-1), 0),
    ]))
    story.append(meta_table)
    story.append(Spacer(1, 8))

    story.append(Paragraph("EV Charging Infrastructure & Smart Grid Management System", title_style))
    story.append(Paragraph("Geospatial Site Optimization • Real-Time IoT Hardware Telemetry • Battery Swapping (BSS) • Multi-Vehicle Load Balancing", subtitle_style))
    story.append(HRFlowable(width="100%", thickness=1.5, color=colors.HexColor('#2563eb'), spaceAfter=14))

    # Live Links Card
    links_data = [
        [
            Paragraph("<b>🌐 Live Production Web App:</b> <font color='#2563eb'><u>https://omni-transport-14.vercel.app/</u></font>", body_style),
            Paragraph("<b>📦 GitHub Repository:</b> <font color='#2563eb'><u>https://github.com/Kartikey12840/Omni_Transport_14</u></font>", body_style)
        ]
    ]
    t_links = Table(links_data, colWidths=[270, 234])
    t_links.setStyle(TableStyle([
        ('BACKGROUND', (0,0), (-1,-1), colors.HexColor('#f1f5f9')),
        ('BOX', (0,0), (-1,-1), 1, colors.HexColor('#cbd5e1')),
        ('PADDING', (0,0), (-1,-1), 7),
        ('VALIGN', (0,0), (-1,-1), 'MIDDLE'),
    ]))
    story.append(t_links)
    story.append(Spacer(1, 12))

    # SECTION 1: 30-SECOND ELEVATOR PITCH
    story.append(Paragraph("1. Executive Summary & Opening Speech (30-Second Pitch)", h1_style))
    speech_text = """
    <b>Opening Speech Script (Memorize or Read Aloud):</b><br/>
    <i>"Respected teachers and evaluators, good morning. Today, I am presenting our project: <b>EV Charging Infrastructure & Smart Grid Management System</b>.<br/><br/>
    As Electric Vehicles grow rapidly in India, two major challenges arise:<br/>
    1. <b>Blind Placement:</b> Fast-charging stations are often built without analyzing local traffic demand or electrical substation headroom.<br/>
    2. <b>Grid Overload:</b> Multiple EVs charging simultaneously cause severe transformer spikes and thermal trips.<br/><br/>
    Our system delivers a complete hardware-software solution: it runs a <b>Greedy Maximum Coverage Algorithm</b> across urban transport nodes, dynamically <b>balances power among multiple plugged-in cars</b> to protect local transformers, models a modular <b>Battery Swapping Station (BSS)</b> for commercial fleets, and streams live <b>IoT hardware telemetry over ThingsBoard Cloud</b> with automated 60°C thermal emergency cutoff."</i>
    """
    t_speech = Table([[Paragraph(speech_text, speech_box_style)]], colWidths=[504])
    t_speech.setStyle(TableStyle([
        ('BACKGROUND', (0,0), (-1,-1), colors.HexColor('#eff6ff')),
        ('BOX', (0,0), (-1,-1), 1.5, colors.HexColor('#3b82f6')),
        ('PADDING', (0,0), (-1,-1), 10),
    ]))
    story.append(t_speech)
    story.append(Spacer(1, 14))

    # SECTION 2: TAB-BY-TAB WALKTHROUGH
    story.append(Paragraph("2. Tab-by-Tab Live Demonstration Walkthrough", h1_style))
    story.append(Paragraph("Follow this exact sequence while navigating the live website on projector:", body_style))

    demo_steps = [
        ("Tab 1: 📍 Interactive Map & Placement", [
            "<b>Action:</b> Show the interactive Google Map (Bengaluru / Mumbai / Delhi NCR). Click budget button <b>3</b>, then switch to <b>Satellite</b> and <b>Live Traffic</b>.",
            "<b>Explanation:</b> 'We have 12 operational green stations (⚡) and 8 candidate locations. If capital budget allows only 3 stations, the algorithm selects the optimal top 3 (Whitefield, Indiranagar, Electronic City) with blue coverage rings, maximizing urban coverage with zero grid overload.'"
        ]),
        ("Tab 2: 📋 All Locations Directory", [
            "<b>Action:</b> Scroll through the candidate site rankings and existing station inventory.",
            "<b>Explanation:</b> 'Provides full transparency: each site shows its composite suitability score (/100), grid feeder headroom, and recommended configuration (e.g., 4x 120kW Dual Gun DC fast chargers).'"
        ]),
        ("Tab 3: ⚙️ IoT Hardware Telemetry & Remote Breaker", [
            "<b>Action:</b> Point out the live telemetry meters. Click <b>'Try Demo Live Stream'</b> to show live needle fluctuations.",
            "<b>Explanation:</b> 'This tab connects our physical IoT hardware via ThingsBoard Cloud (Device Token: <THINGSBOARD_BAY1_TOKEN>). It monitors live Potentiometer Voltage (400V DC), Current Load (Amperes), and Temperature. If temperature exceeds 60°C, the safety breaker automatically trips to TRIPPED status.'"
        ]),
        ("Tab 4: 🔄 Battery Swapping Station (BSS) Inventory", [
            "<b>Action:</b> Highlight the 20-slot modular rack and 92% availability probability.",
            "<b>Explanation:</b> 'Fast charging takes 30-45 minutes. For delivery riders and 3-wheelers, battery swapping takes under 3 minutes. Our rack tracks 14 Charged, 4 Recharging, and 2 Discharged packs with real-time rush hour curve analysis.'"
        ]),
        ("Tab 5: 🚗 Dynamic Power Balancer (Multi-Vehicle)", [
            "<b>Action:</b> Show 3 plugged-in vehicles (Nexon EV at 25%, MG ZS at 62%, Ioniq 5 at 84%) sharing 180 kW.",
            "<b>Explanation:</b> 'Dynamic Load Balancing: The car at 25% battery receives maximum Constant Current power (60kW). The car at 84% battery has entered Constant Voltage trickle charging and is throttled to 33kW. Total grid draw never exceeds the 180kW transformer capacity.'"
        ]),
        ("Tab 6: 📊 Coverage & Reports", [
            "<b>Action:</b> Show the +13.4% coverage lift and click <b>Download CSV</b> or <b>Print Report</b>.",
            "<b>Explanation:</b> 'Demonstrates quantitative proof: the 3 selected stations increase network coverage to 96.5% and capture 88.5% of total city demand, generating downloadable audit reports.'"
        ])
    ]

    for title, items in demo_steps:
        content = [Paragraph(f"<b>{title}</b>", h2_style)]
        for item in items:
            content.append(Paragraph(f"• {item}", body_style))
        content.append(Spacer(1, 4))
        story.append(KeepTogether(content))

    story.append(Spacer(1, 8))

    # SECTION 3: HARDWARE IMPLEMENTATION
    story.append(Paragraph("3. Physical Hardware & ThingsBoard IoT Telemetry Setup", h1_style))
    story.append(Paragraph("The hardware component proves practical electrical and embedded engineering:", body_style))

    hw_table_data = [
        ["Hardware Component", "Sensor / Circuit Role", "Pin / Interface", "ThingsBoard Key"],
        ["Potentiometer", "Simulates / regulates DC bus voltage (200V–480V)", "Analog Pin (A0 / GPIO 34)", "voltage"],
        ["Current Sensor (ACS712 / CT)", "Measures active vehicle charging load (Amperes)", "Analog Pin (A1 / GPIO 35)", "current"],
        ["Temperature Sensor (LM35 / DHT)", "Monitors transformer / charger heat (Cutoff at 60°C)", "Digital Pin (GPIO 4)", "temperature"],
        ["5V Relay Module", "Emergency power breaker cutoff switch", "Digital Output (GPIO 2)", "status"],
        ["ESP32 / NodeMCU", "Microcontroller with Wi-Fi transmitting to Cloud", "Wi-Fi (802.11 b/g/n)", "HTTP / MQTT"]
    ]
    t_hw = Table([[Paragraph(c, body_bold) if r==0 else Paragraph(c, body_style) for c in row] for r, row in enumerate(hw_table_data)], colWidths=[120, 164, 110, 110])
    t_hw.setStyle(TableStyle([
        ('BACKGROUND', (0,0), (-1,0), colors.HexColor('#e2e8f0')),
        ('GRID', (0,0), (-1,-1), 0.5, colors.HexColor('#cbd5e1')),
        ('PADDING', (0,0), (-1,-1), 5),
        ('VALIGN', (0,0), (-1,-1), 'MIDDLE'),
    ]))
    story.append(t_hw)
    story.append(Spacer(1, 10))

    # Firmware Snippet Box
    fw_code = """
    // Firmware Telemetry Snippet (ESP32 / Arduino C++)
    String payload = "{\\"voltage\\":" + String(potVoltage) + 
                     ",\\"temperature\\":" + String(tempC) + 
                     ",\\"current\\":" + String(currentAmps) + "}";
    http.begin("https://thingsboard.cloud/api/v1/<THINGSBOARD_BAY1_TOKEN>/attributes");
    http.addHeader("Content-Type", "application/json");
    int httpResponseCode = http.POST(payload);
    """
    t_code = Table([[Paragraph("<b>Microcontroller Telemetry Code (C++ / Arduino IDE)</b>", body_bold)], [Paragraph(fw_code, code_style)]], colWidths=[504])
    t_code.setStyle(TableStyle([
        ('BACKGROUND', (0,0), (-1,0), colors.HexColor('#f8fafc')),
        ('BACKGROUND', (0,1), (-1,1), colors.HexColor('#1e293b')),
        ('TEXTCOLOR', (0,1), (-1,1), colors.white),
        ('BOX', (0,0), (-1,-1), 1, colors.HexColor('#94a3b8')),
        ('PADDING', (0,0), (-1,-1), 6),
    ]))
    story.append(KeepTogether(t_code))
    story.append(Spacer(1, 12))

    # SECTION 4: TEACHER VIVA DEFENSE Q&A
    story.append(Paragraph("4. Teacher Viva Defense Q&A (Winning Technical Answers)", h1_style))
    story.append(Paragraph("Be prepared for these exact questions during your project viva:", body_style))

    qa_list = [
        ("Q1: What optimization algorithm did you use, and why not simple distance-based selection?",
         "<b>Answer:</b> We used the <b>Greedy Maximum Coverage Algorithm</b>. Distance-based selection clusters stations together and ignores power grid feasibility. Our algorithm calculates multi-criteria utility: Traffic Demand (35%), Grid Headroom (25%), Land Cost (15%), and Commercial Footfall (25%). Each station selected subtracts its coverage radius from the remaining demand space to avoid redundant overlapping investments."),

        ("Q2: How does the Dynamic Power Balancer prevent transformer overload?",
         "<b>Answer:</b> If a station has a 180 kW grid feeder and three 60kW+ vehicles plug in, uncoordinated draw would exceed 200 kW. Our algorithm allocates power based on each car's Battery Management System (BMS) stage. Cars below 80% SoC receive high Constant Current (CC) power, while cars above 80% transition to Constant Voltage (CV) trickle charge, freeing up headroom for other vehicles while keeping total power strictly ≤ 180 kW."),

        ("Q3: Why combine Battery Swapping (BSS) with Fast Charging in the same project?",
         "<b>Answer:</b> Electric 4-wheelers use high-power fast charging (CCS2 standard, 30–60 mins), whereas commercial 2-wheelers and 3-wheelers (Zomato/Swiggy delivery fleets and auto-rickshaws) cannot afford 45-minute downtimes. Combining DC fast charging with an automated 2-minute battery swapping rack serves both private passenger and commercial commercial fleets, doubling station revenue density."),

        ("Q4: How does ThingsBoard Cloud integrate with your web portal?",
         "<b>Answer:</b> The hardware device pushes sensor telemetry (voltage, current, temperature) to ThingsBoard Cloud via HTTP REST/MQTT using a unique Device Access Token (<THINGSBOARD_BAY1_TOKEN>). The React web frontend polls ThingsBoard APIs asynchronously, updating the live gauges in real time and providing automatic safety trip triggers if temperatures exceed 60°C.")
    ]

    for q, a in qa_list:
        card = [
            Paragraph(f"<b>{q}</b>", ParagraphStyle('Q', parent=body_bold, textColor=colors.HexColor('#1e40af'))),
            Spacer(1, 2),
            Paragraph(a, body_style),
            Spacer(1, 6)
        ]
        story.append(KeepTogether(card))

    story.append(Spacer(1, 10))
    story.append(Paragraph("<b>Good luck with your college presentation today!</b>", ParagraphStyle('End', parent=body_bold, alignment=1, fontSize=11, textColor=colors.HexColor('#059669'))))

    doc.build(story, onFirstPage=add_footer, onLaterPages=add_footer)
    print("Successfully generated:", PDF_FILENAME)

if __name__ == '__main__':
    build_pdf()
