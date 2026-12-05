import os
from reportlab.lib.pagesizes import letter
from reportlab.lib import colors
from reportlab.platypus import (
    SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle, PageBreak, HRFlowable, KeepTogether
)
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.lib.units import inch

PDF_FILENAME = "VoltGrid_AI_Complete_System_and_Pitch_Guide.pdf"


def add_header_footer(canvas, doc):
    canvas.saveState()
    w, h = letter
    canvas.setFont("Helvetica", 8)
    canvas.setFillColor(colors.HexColor("#64748b"))

    if doc.page > 1:
        canvas.drawString(50, h - 34, "VoltGrid AI — Complete System Explanation, Operator Demo & Commercial Pitch Guide")
        canvas.setStrokeColor(colors.HexColor("#e2e8f0"))
        canvas.setLineWidth(0.5)
        canvas.line(50, h - 40, w - 50, h - 40)

    canvas.setStrokeColor(colors.HexColor("#e2e8f0"))
    canvas.setLineWidth(0.5)
    canvas.line(50, 42, w - 50, 42)
    canvas.drawString(50, 29, "Live: https://voltgrid-smartgrid.vercel.app/  |  GitHub: Kartikey12840/Omni_Transport_14")
    canvas.drawRightString(w - 50, 29, f"Page {doc.page}")
    canvas.restoreState()


def build_styles():
    base = getSampleStyleSheet()
    return {
        "hero_title": ParagraphStyle(
            "hero_title", parent=base["Heading1"], fontName="Helvetica-Bold", fontSize=22,
            leading=27, textColor=colors.HexColor("#0f172a"), spaceAfter=6
        ),
        "hero_sub": ParagraphStyle(
            "hero_sub", parent=base["Normal"], fontName="Helvetica", fontSize=10.5,
            leading=15, textColor=colors.HexColor("#334155"), spaceAfter=12
        ),
        "h1": ParagraphStyle(
            "h1", parent=base["Heading1"], fontName="Helvetica-Bold", fontSize=14.5,
            leading=19, textColor=colors.HexColor("#1d4ed8"), spaceBefore=14, spaceAfter=6
        ),
        "h2": ParagraphStyle(
            "h2", parent=base["Heading2"], fontName="Helvetica-Bold", fontSize=11.5,
            leading=15, textColor=colors.HexColor("#0f172a"), spaceBefore=10, spaceAfter=4
        ),
        "body": ParagraphStyle(
            "body", parent=base["Normal"], fontName="Helvetica", fontSize=9.5,
            leading=13.5, textColor=colors.HexColor("#1e293b"), spaceAfter=5
        ),
        "bullet": ParagraphStyle(
            "bullet", parent=base["Normal"], fontName="Helvetica", fontSize=9.5,
            leading=13.5, textColor=colors.HexColor("#1e293b"), leftIndent=14, firstLineIndent=-8, spaceAfter=4
        ),
        "quote": ParagraphStyle(
            "quote", parent=base["Normal"], fontName="Helvetica-Oblique", fontSize=9.5,
            leading=13.5, textColor=colors.HexColor("#1e3a8a"), leftIndent=12, rightIndent=12,
            backColor=colors.HexColor("#eff6ff"), borderPadding=8, spaceBefore=6, spaceAfter=8
        ),
        "th": ParagraphStyle(
            "th", parent=base["Normal"], fontName="Helvetica-Bold", fontSize=8.5,
            leading=11, textColor=colors.white
        ),
        "td": ParagraphStyle(
            "td", parent=base["Normal"], fontName="Helvetica", fontSize=8.5,
            leading=11.5, textColor=colors.HexColor("#1e293b")
        ),
    }


def make_table(st, headers, rows, col_widths):
    data = [[Paragraph(h, st["th"]) for h in headers]]
    for r in rows:
        data.append([Paragraph(str(c), st["td"]) for c in r])
    tbl = Table(data, colWidths=col_widths, repeatRows=1)
    tbl.setStyle(TableStyle([
        ("BACKGROUND", (0, 0), (-1, 0), colors.HexColor("#1e3a8a")),
        ("ROWBACKGROUNDS", (0, 1), (-1, -1), [colors.white, colors.HexColor("#f8fafc")]),
        ("GRID", (0, 0), (-1, -1), 0.5, colors.HexColor("#cbd5e1")),
        ("VALIGN", (0, 0), (-1, -1), "TOP"),
        ("TOPPADDING", (0, 0), (-1, -1), 5),
        ("BOTTOMPADDING", (0, 0), (-1, -1), 5),
        ("LEFTPADDING", (0, 0), (-1, -1), 6),
        ("RIGHTPADDING", (0, 0), (-1, -1), 6),
    ]))
    return tbl


def b(text):
    return f"• {text}"


def generate_pdf(out_path=PDF_FILENAME):
    st = build_styles()
    doc = SimpleDocTemplate(
        out_path,
        pagesize=letter,
        leftMargin=50,
        rightMargin=50,
        topMargin=52,
        bottomMargin=52,
        title="VoltGrid AI — Complete System, Demo & Pitch Guide",
        author="Kartikey Patel"
    )

    story = []

    # --- COVER / OVERVIEW ---
    story.append(Paragraph("VoltGrid AI — Complete Website Guide &amp; Commercial Pitch Playbook", st["hero_title"]))
    story.append(Paragraph(
        "<b>Full-Stack EV Charging Siting, Edge-AI Load Balancing, Live IoT Telemetry &amp; Battery Swapping Platform</b><br/>"
        "Live Website: <b>https://voltgrid-smartgrid.vercel.app/</b>  |  "
        "GitHub: <b>github.com/Kartikey12840/Omni_Transport_14</b>",
        st["hero_sub"]
    ))
    story.append(HRFlowable(width="100%", thickness=1.5, color=colors.HexColor("#2563eb"), spaceAfter=10))

    story.append(Paragraph(
        "VoltGrid AI solves two critical bottlenecks in urban EV infrastructure: (1) choosing high-ROI charging locations "
        "using a Greedy Maximum Coverage Location Problem (MCLP) model instead of guesswork, and (2) preventing local "
        "transformer overloads by dynamically throttling multi-bay fast chargers via Edge-AI + ThingsBoard IoT.",
        st["body"]
    ))

    story.append(make_table(
        st,
        ["Layer", "Technology Stack", "Verified Production Role"],
        [
            ["Frontend", "React 18, Vite 5, Tailwind CSS, Leaflet.js", "6-tab Operator Dashboard, Interactive Maps, Admin & AI Drawer"],
            ["Backend API", "8 Vercel Serverless Functions (/api/*)", "Auth, Telemetry Proxy, BSS Locking, Scenarios, Gemini Proxy"],
            ["Database", "Supabase PostgreSQL (voltgrid-ai, ap-south-1)", "10 RLS-protected tables + atomic reserve_bss_slot() RPC"],
            ["IoT Edge", "ESP32 (Bay 1 COM5) + Wokwi (Bay 2) + ThingsBoard", "Live V/A/W/°C streaming, 48°C/60°C cutoff, 3,000W load cap"],
            ["AI Co-Pilot", "Google @google/genai (3.8-flash / 3.5-flash-lite)", "Grounded ROI, grid headroom, and hardware fault diagnostics"],
        ],
        [1.1 * inch, 2.5 * inch, 3.5 * inch]
    ))
    story.append(Spacer(1, 10))

    # --- PART 1: EVERY PART OF THE WEBSITE ---
    story.append(Paragraph("PART 1: Complete Explanation of Every Part of the Website", st["h1"]))

    story.append(Paragraph("1. Top Platform Header &amp; Shared Controls", st["h2"]))
    for line in [
        "<b>City Selector (Bengaluru, Mumbai, Delhi NCR):</b> Fetches live city coordinates, existing hubs, candidate sites, and demand polygons from PostgreSQL via <i>GET /api/cities?id=&lt;cityId&gt;</i>.",
        "<b>AI Assistant Drawer:</b> Sends user questions to <i>POST /api/ai</i>, injecting the active optimization plan plus latest Bay 1 &amp; Bay 2 telemetry snapshots and hardware alerts from PostgreSQL.",
        "<b>Save Plan &amp; Scenarios:</b> Opens an in-app modal to store optimization scenarios in PostgreSQL (<i>POST /api/scenarios</i>) and copy a shareable <i>?scenario=&lt;uuid&gt;</i> link.",
        "<b>Sign In &amp; Admin Console:</b> Supports credentialed login, registration, and a passwordless non-admin <i>City Planner Workspace</i> demo (<i>POST /api/auth?action=demo</i>). Admins unlock the Admin directory and physical hardware relay controls."
    ]:
        story.append(Paragraph(b(line), st["bullet"]))

    story.append(Paragraph("2. The 6 Core Operator Dashboard Tabs", st["h2"]))
    story.append(make_table(
        st,
        ["Tab", "Key Capabilities", "How It Works Under the Hood"],
        [
            [
                "1. Interactive Map &amp; Placement",
                "Station Budget (1–8), 4 Optimization Goals, 5-Factor Breakdown, Road/Dark/Satellite/Traffic maps + OSM auto-fallback.",
                "Greedy MCLP optimizer (optimizer.js) penalizes <2.5 km overlap, caps reach at 98.5%, parses exact DC + AC plug counts, and keeps Leaflet popups open on click."
            ],
            [
                "2. All Locations Directory",
                "Search corridors/operators, filter All vs Top N vs Remaining, inspect Haversine distance to nearest charger, jump to map.",
                "Combines PostgreSQL candidate &amp; operational tables; click 'View on Map' focuses Leaflet directly on the site."
            ],
            [
                "3. IoT Hardware Telemetry",
                "Live Bay 1 &amp; Bay 2 V/A/W/°C cards, Warn 48°C / Cutoff 60°C, Admin-only START/STOP/CUTOFF, Bay 1/2 Power Trend chart.",
                "/api/telemetry hides ThingsBoard tokens server-side, logs DB snapshots (10s throttle), raises deduplicated alerts, and restricts relays to Admin role."
            ],
            [
                "4. Battery Swapping (BSS)",
                "20-slot live rack (Charged / Recharging / Empty), real-time Swap Probability %, vehicle reservation &amp; 2-min swap completion.",
                "/api/bss runs PostgreSQL SELECT ... FOR UPDATE (reserve_bss_slot) to prevent double-booking, auto-expires >15m holds, and queues swapped packs."
            ],
            [
                "5. Dynamic Power Balancer",
                "Live 2-Bay Edge-AI comparison against 3,000 W cap, CC (<80% SoC) vs CV (>=80% SoC) throttling, Admin SoC sync.",
                "Prioritizes low-SoC EVs for full current while tapering high-SoC EVs to avoid feeder trips without transformer upgrades."
            ],
            [
                "6. Coverage &amp; Reports",
                "Network Coverage %, Demand Served %, DC+AC Plugs, Daily Sessions, CSV Export, Printable PDF Plan.",
                "csvSafeCell() neutralizes Excel formula injection; printScenarioReport() escapes HTML safely before triggering browser print."
            ],
        ],
        [1.4 * inch, 2.8 * inch, 2.9 * inch]
    ))
    story.append(Spacer(1, 8))

    story.append(Paragraph("3. Backend APIs, Database Schema &amp; Security Controls", st["h2"]))
    for line in [
        "<b>8 Serverless Endpoints:</b> <i>/api/health</i>, <i>/api/auth</i>, <i>/api/admin</i>, <i>/api/cities</i>, <i>/api/scenarios</i>, <i>/api/telemetry</i>, <i>/api/bss</i>, and <i>/api/ai</i> (consolidated within Vercel Hobby's 12-function limit).",
        "<b>10 PostgreSQL Tables (RLS Enabled):</b> <i>profiles</i>, <i>cities</i>, <i>stations</i>, <i>demand_zones</i>, <i>scenarios</i>, <i>telemetry_logs</i>, <i>hardware_alerts</i>, <i>bss_slots</i>, <i>bss_reservations</i>, and <i>activity_logs</i> (0 Supabase DB advisor warnings).",
        "<b>Defense-in-Depth Security:</b> Salted <i>scrypt</i> password hashes; HMAC-SHA256 JWT in <i>HttpOnly; Secure; SameSite=Lax</i> cookies; strict <i>401/403</i> RBAC on Admin &amp; ESP32 relays; CSRF <i>Origin</i> verification; <i>64 KB</i> body cap (<i>413</i>); UUID validation (<i>400</i>); rate limiting (<i>429</i>); <i>CSP / HSTS / X-Frame-Options: DENY / nosniff</i> headers; and HTML/CSV sanitization."
    ]:
        story.append(Paragraph(b(line), st["bullet"]))

    story.append(PageBreak())

    # --- PART 2: LIVE CUSTOMER DEMO SCRIPT ---
    story.append(Paragraph("PART 2: How to Present &amp; Demo the Website to EV Station Operators", st["h1"]))
    story.append(Paragraph(
        "Follow this <b>5-minute live walkthrough</b> on <b>https://voltgrid-smartgrid.vercel.app/</b> when pitching a station operator, fuel pump owner, or fleet manager:",
        st["body"]
    ))

    demo_steps = [
        ("Minute 1 — The Hook (Tab 1: Map &amp; Placement)",
         "\"Most EV station operators lose money in year one for two reasons: they install chargers in the wrong location, or they spend Rs. 15–25 Lakhs upgrading transformers. VoltGrid AI solves both.\"",
         "Change Budget from 3 to 5, click #1 Marathahalli Junction on the map to open the white popup and 5-Factor Breakdown, and highlight the 2.5 km void-fill circles and exact +14 DC / +8 AC plug recommendation."),
        ("Minute 2 — Audit &amp; Investor Reports (Tabs 2 &amp; 6)",
         "\"Your planning team or bank gets an audit-ready expansion plan in one click.\"",
         "Search 'Marathahalli' in All Locations Directory, click 'View on Map', then open Coverage &amp; Reports and show Download CSV and Print PDF Report."),
        ("Minute 3 — Live IoT Protection (Tab 3: IoT Hardware Telemetry)",
         "\"Every bay is protected second-by-second. If heat hits 48°C warning or 60°C cutoff—or total load exceeds the feeder cap—we trip safely before hardware burns out.\"",
         "Click Connect Live Bays, point to Bay 1 &amp; Bay 2 live metrics, Power Load Trend chart, and the Admin-Only locked Circuit Breaker panel."),
        ("Minute 4 — Save Transformer Upgrades (Tab 5: Dynamic Power Balancer)",
         "\"When Bay 1 has a car at 50% battery and Bay 2 is at 90%, our Edge AI prioritizes the 50% car and throttles the 90% car so you serve more EVs on a smaller connection.\"",
         "Show the 2,438 W / 3,000 W SAFE bar and CC Fast-Charge vs CV Taper priority score."),
        ("Minute 5 — Fleet Swapping &amp; AI Co-Pilot (Tab 4 BSS + AI Assistant)",
         "\"For 2W/3W delivery fleets, drivers reserve a charged battery pack in advance and finish swapping in 2 minutes—and your operator can ask our AI anything about ROI or faults.\"",
         "Sign in with Quick Demo (City Planner), reserve &amp; complete a green BSS slot, then ask AI Assistant: 'What is the grid load impact for Marathahalli?'"),
    ]
    for title, quote, action in demo_steps:
        story.append(KeepTogether([
            Paragraph(title, st["h2"]),
            Paragraph(quote, st["quote"]),
            Paragraph(f"<b>What to click:</b> {action}", st["body"]),
        ]))

    # --- PART 3: REAL-WORLD BUSINESS PITCH ---
    story.append(Paragraph("PART 3: Real-World Commercial Pitch &amp; Business Roadmap", st["h1"]))

    story.append(Paragraph("1. Value Proposition in Real Money (Why Operators Buy)", st["h2"]))
    story.append(make_table(
        st,
        ["Operator Pain Point", "Typical Real-World Cost", "How VoltGrid AI Solves It"],
        [
            ["Wrong Charger Location", "Rs. 15–35 Lakhs wasted CapEx in low-traffic zones", "AI 5-factor siting targets verified demand deserts with minimal 2.5 km overlap."],
            ["DISCOM Transformer Upgrade", "Rs. 8–20 Lakhs + 3–6 months approval delay", "Edge-AI dynamic load sharing runs multiple fast bays within existing kVA limits."],
            ["Thermal Burnout &amp; Downtime", "20–30% lost charger uptime &amp; repair costs", "24/7 telemetry logging + automated 48°C warning &amp; 60°C emergency cutoff relays."],
            ["Slow 45-Min Fleet Queues", "Lost 2W/3W delivery fleet contracts", "20-slot BSS reservation engine enables 2-minute battery swaps with zero double-booking."],
        ],
        [1.7 * inch, 2.1 * inch, 3.3 * inch]
    ))
    story.append(Spacer(1, 8))

    story.append(Paragraph("2. Commercial Pricing Model (Revenue Streams)", st["h2"]))
    story.append(make_table(
        st,
        ["Product Tier", "Target Buyer", "Deliverable", "Suggested Pricing (India)"],
        [
            ["1. AI Siting Feasibility Pack", "New CPOs / Petrol Pumps", "City demand study, top site rankings &amp; PDF ROI pack", "Rs. 15,000 – Rs. 50,000 one-time"],
            ["2. Edge-AI Hardware Kit", "Station Owners / Malls", "Industrial MCU gateway + CT clamps + temp + relay box", "Rs. 8,000 – Rs. 18,000 per hub"],
            ["3. VoltGrid Cloud SaaS", "Active Station Operators", "Live monitoring, cutoff alerts, load balancer, BSS, AI", "Rs. 999 – Rs. 2,499 / bay / month"],
        ],
        [1.6 * inch, 1.5 * inch, 2.3 * inch, 1.7 * inch]
    ))
    story.append(Spacer(1, 8))

    story.append(Paragraph("3. Prototype-to-Commercial Upgrade Roadmap", st["h2"]))
    for line in [
        "<b>1. Industrial Protocol (OCPP 1.6J / 2.0.1):</b> Replace custom ESP32 wiring on commercial DC chargers with OCPP WebSocket integration so VoltGrid manages ABB, Delta, Exicom, and Tata chargers out of the box, paired with DIN-rail Modbus RS-485 meters.",
        "<b>2. UPI / Razorpay Billing &amp; WhatsApp Alerts:</b> Connect UPI checkout directly to <i>energyWh × tariffRateINR</i> and BSS swap fees, plus instant Telegram/WhatsApp alerts on 48°C/60°C thermal events.",
        "<b>3. 24/7 ThingsBoard Webhook:</b> Point a ThingsBoard Rule Chain REST node to <i>POST https://voltgrid-smartgrid.vercel.app/api/telemetry?action=webhook</i> using <i>X-TB-Webhook-Secret</i> for continuous logging even with zero browser tabs open."
    ]:
        story.append(Paragraph(b(line), st["bullet"]))

    story.append(Paragraph("4. Handling Tough Customer &amp; Technical Objections", st["h2"]))
    for line in [
        "<b>\"Our charger OEM already gives us an app.\"</b> — OEM apps only monitor their own brand, cannot tell you where to expand next, do not coordinate mixed chargers + battery swap racks, and lack an AI technician.",
        "<b>\"What if internet drops at our station?\"</b> — Load balancing and 60°C cutoff safety execute locally on the Edge microcontroller in milliseconds; the cloud dashboard handles analytics, history, and remote supervision.",
        "<b>\"How do we prevent hackers from shutting off our chargers?\"</b> — All IoT tokens stay server-side, relay controls enforce <i>scrypt</i> + <i>HttpOnly</i> Admin-only RBAC (verified 401/403), and every command is recorded in an immutable audit log."
    ]:
        story.append(Paragraph(b(line), st["bullet"]))

    doc.build(story, onFirstPage=add_header_footer, onLaterPages=add_header_footer)
    print(f"Generated {out_path} ({os.path.getsize(out_path)} bytes)")


if __name__ == "__main__":
    generate_pdf()
