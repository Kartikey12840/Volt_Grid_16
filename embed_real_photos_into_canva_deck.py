import os
import sys
from pptx import Presentation
from pptx.util import Inches

def embed_real_photos():
    src_pptx = r"c:\Users\karti\Downloads\Web Development\first ai project\Canva_IERT_Mini_Project_Presentation.pptx"
    prs = Presentation(src_pptx)
    
    # Paths to REAL images and photos
    logo_path = r"c:\Users\karti\Downloads\iert_logo_clean.png"
    wokwi_path = r"c:\Users\karti\Downloads\Web Development\first ai project\extracted_assets\wokwi_diagram.png"
    wiring_path = r"c:\Users\karti\Downloads\Web Development\first ai project\extracted_assets\wiring_diagram.png"
    hardware_desk_photo = r"c:\Users\karti\Downloads\WhatsApp Image 2026-11-23 at 4.54.24 PM (1).jpeg"
    breadboard_photo = r"C:\Users\karti\.gemini\antigravity\brain\d3a73701-798f-4c3c-a7e0-50c23c2808f1\user_breadboard_overview.jpg"
    handwritten_notes_photo = r"C:\Users\karti\.gemini\antigravity\brain\d3a73701-798f-4c3c-a7e0-50c23c2808f1\.user_uploaded\media_1795543251883_8b758166.jpg"

    print("Checking real asset files:")
    for name, p in [
        ("IERT College Emblem", logo_path),
        ("Wokwi Simulation Diagram", wokwi_path),
        ("GPIO Wiring Diagram", wiring_path),
        ("Hardware Workbench Photo", hardware_desk_photo),
        ("Breadboard Hardware Photo", breadboard_photo),
        ("Handwritten 11 Goals Photo", handwritten_notes_photo)
    ]:
        print(f"  {name}: {'EXISTS' if os.path.exists(p) else 'MISSING'} ({p})")

    # Slide 1: Title Slide -> Add College Emblem on Right
    if os.path.exists(logo_path):
        s1 = prs.slides[0]
        s1.shapes.add_picture(logo_path, Inches(13.6), Inches(2.2), width=Inches(5.0))
        print("Slide 1: Added IERT College Emblem")

    # Slide 4: System Architecture -> Add Real Wokwi Simulation Diagram
    if os.path.exists(wokwi_path):
        s4 = prs.slides[3]
        s4.shapes.add_picture(wokwi_path, Inches(10.2), Inches(5.3), width=Inches(9.0))
        print("Slide 4: Added Real Wokwi Simulation Diagram")

    # Slide 5: Hardware & Software Requirements -> Add Real Breadboard & ESP32 Components Photo
    if os.path.exists(breadboard_photo):
        s5 = prs.slides[4]
        s5.shapes.add_picture(breadboard_photo, Inches(11.5), Inches(2.8), width=Inches(7.8))
        print("Slide 5: Added Real Breadboard Hardware Photo")

    # Slide 6: Methodology & GPIO Wiring Diagram -> Add Real Circuit Wiring Diagram
    if os.path.exists(wiring_path):
        s6 = prs.slides[5]
        s6.shapes.add_picture(wiring_path, Inches(0.8), Inches(3.2), width=Inches(10.5))
        print("Slide 6: Added Real GPIO Wiring Diagram")

    # Slide 8: Hardware Testing & Live Demo -> Add Real Hardware Workbench Photograph
    if os.path.exists(hardware_desk_photo):
        s8 = prs.slides[7]
        # Box is at pos=(0.75, 2.77), size=(9.55x7.96)
        s8.shapes.add_picture(hardware_desk_photo, Inches(0.85), Inches(2.85), width=Inches(9.35))
        print("Slide 8: Added Real Hardware Prototype Photograph")

    # Slide 9: Future Goals -> Add Real Handwritten Notes Photo (11 Points Roadmap)
    if os.path.exists(handwritten_notes_photo):
        s9 = prs.slides[8]
        s9.shapes.add_picture(handwritten_notes_photo, Inches(11.5), Inches(2.2), width=Inches(6.8))
        print("Slide 9: Added Real Handwritten Notes Photo")

    # Slide 10: Conclusion -> Add IERT Emblem
    if os.path.exists(logo_path):
        s10 = prs.slides[9]
        s10.shapes.add_picture(logo_path, Inches(12.5), Inches(2.5), width=Inches(5.5))
        print("Slide 10: Added IERT College Logo")

    # Save to target paths
    target_paths = [
        r"c:\Users\karti\Downloads\Canva_IERT_Mini_Project_Presentation.pptx",
        r"c:\Users\karti\Downloads\Web Development\first ai project\Canva_IERT_Mini_Project_Presentation.pptx",
        r"c:\Users\karti\Downloads\BAY1\Canva_IERT_Mini_Project_Presentation.pptx"
    ]
    for p in target_paths:
        os.makedirs(os.path.dirname(p), exist_ok=True)
        prs.save(p)
        print(f"SUCCESS: Saved updated PPTX with real photos to: {p}")

if __name__ == "__main__":
    embed_real_photos()
