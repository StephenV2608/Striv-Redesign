# Renders comp/index.html frame by frame (pure function of time) with system Chrome.
#   python render.py stills 0.5 2.0 ...   -> work/chk/<t>.jpg
#   python render.py video                -> work/video_noaudio.mp4
import os, subprocess, sys
from playwright.sync_api import sync_playwright
import imageio_ffmpeg

HERE = os.path.dirname(os.path.abspath(__file__))
FPS, DUR = 30, 23.5
URL = "file://" + os.path.join(HERE, "comp", "index.html")

def open_page(p):
    b = p.chromium.launch(channel="chrome", headless=True, args=["--allow-file-access-from-files", "--force-color-profile=srgb"])
    pg = b.new_page(viewport={"width": 1920, "height": 1080}, device_scale_factor=1)
    pg.goto(URL)
    pg.wait_for_function("window.READY === true", timeout=30000)
    return b, pg

with sync_playwright() as p:
    b, pg = open_page(p)
    if sys.argv[1] == "stills":
        os.makedirs(f"{HERE}/chk", exist_ok=True)
        for t in sys.argv[2:]:
            pg.evaluate(f"render({float(t)})")
            pg.screenshot(path=f"{HERE}/chk/{float(t):05.2f}.jpg", type="jpeg", quality=85)
        print("stills done")
    else:
        ff = subprocess.Popen([imageio_ffmpeg.get_ffmpeg_exe(), "-y", "-loglevel", "error", "-f", "image2pipe",
                               "-framerate", str(FPS), "-i", "-", "-c:v", "libx264", "-preset", "medium", "-crf", "17",
                               "-pix_fmt", "yuv420p", f"{HERE}/video_noaudio.mp4"], stdin=subprocess.PIPE)
        n = round(FPS * DUR)
        for i in range(n):
            pg.evaluate(f"render({i / FPS})")
            ff.stdin.write(pg.screenshot(type="png"))
            if i % 60 == 0:
                print(f"  frame {i}/{n}", flush=True)
        ff.stdin.close(); ff.wait()
        print("video done", n, "frames")
    b.close()
