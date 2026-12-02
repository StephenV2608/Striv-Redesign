# Captures real 1920x1080 app states from the browser preview (live striv.tv data).
import sys, time
from playwright.sync_api import sync_playwright

BASE = "http://localhost:8765/index.html?shot=1"
SHOTS = {
    "home0": "",
    "home1": "keys=right",
    "home2": "keys=right,right",
    "popup": "keys=right,right,ok",
    "videos0": "keys=down",
    "videos1": "keys=down,right",
    "videos2": "keys=down,right,right",
    "school": "school=milford",
    "school_b": "school=milford&keys=right",
    "schedule": "tab=1",
    "schools0": "tab=2",
    "schools1": "tab=2&keys=right",
    "schools2": "tab=2&keys=right,right",
}
out = sys.argv[1] if len(sys.argv) > 1 else "stills"
with sync_playwright() as p:
    b = p.chromium.launch(channel="chrome", headless=True)
    for name, q in SHOTS.items():
        pg = b.new_page(viewport={"width": 1920, "height": 1080})
        pg.goto(f"{BASE}&{q}")
        pg.wait_for_function("document.title === 'READY'", timeout=60000)
        time.sleep(0.6)
        pg.screenshot(path=f"{out}/{name}.png")
        print("  ", name)
        pg.close()
    b.close()
