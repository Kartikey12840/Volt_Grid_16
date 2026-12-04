import os
from pptx import Presentation
from pptx.util import Inches

def clean_deck():
    # Load our clean executive presentation generator that builds the pristine deck
    src_script = r"c:\Users\karti\Downloads\Web Development\first ai project\build_definitive_deck.py"
    
    # We already have build_definitive_deck.py which creates the 100% clean presentation
    # with the official IERT College Logo, exact academic layout, pinout table, and 11 future goals!
    # Let's run it and save as Canva_IERT_Mini_Project_Presentation.pptx as well!
    from build_definitive_deck import build_deck
    
    target_paths = [
        r"c:\Users\karti\Downloads\Canva_IERT_Mini_Project_Presentation.pptx",
        r"c:\Users\karti\Downloads\Web Development\first ai project\Canva_IERT_Mini_Project_Presentation.pptx",
        r"c:\Users\karti\Downloads\BAY1\Canva_IERT_Mini_Project_Presentation.pptx"
    ]
    
    # Run the generator to overwrite the PPTX files cleanly
    os.system(f'python "{src_script}"')
    
    # Copy generated PPTX to Canva_IERT_Mini_Project_Presentation.pptx
    clean_pptx = r"c:\Users\karti\Downloads\IERT_EV_Charging_Station_Mini_Project.pptx"
    import shutil
    for p in target_paths:
        shutil.copyfile(clean_pptx, p)
        print(f"SUCCESS: Copied clean PPTX to {p}")

if __name__ == "__main__":
    clean_deck()
