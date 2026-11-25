from pptx import Presentation

prs = Presentation(r"c:\Users\karti\Downloads\IERT_EV_Charging_Station_Mini_Project.pptx")
print("Total slides:", len(prs.slides))
for i, s in enumerate(prs.slides):
    t = " ".join(sh.text_frame.text for sh in s.shapes if sh.has_text_frame)
    corrupted = [c for c in ['â', '€', '¢', 'Â'] if c in t]
    print(f"Slide {i+1}: length={len(t)}, corrupted={corrupted}")
    if i == 0:
        print("  Title preview:", t[:120])
