"""Mobile screenshot: renders the page inside a 390px iframe (headless Chrome won't shrink its window below ~500px).
  python _tools/mshot.py about.html _shots/about-390.png [width=390] [height=8000]
"""
import os, sys, subprocess, tempfile, pathlib, shutil
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
page, out = sys.argv[1], os.path.abspath(sys.argv[2])
w = int(sys.argv[3]) if len(sys.argv) > 3 else 390
h = int(sys.argv[4]) if len(sys.argv) > 4 else 8000
src = pathlib.Path(os.path.join(R, page)).as_uri() + '?static=1'
wrap = os.path.join(R, '_tools', '_m.html')
open(wrap, 'w').write(f'<!doctype html><body style="margin:0"><iframe src="{src}" style="border:0;width:{w}px;height:{h}px;display:block"></iframe>')
chrome = r'C:\Program Files\Google\Chrome\Application\chrome.exe'
prof = tempfile.mkdtemp(prefix='sgshot-')
subprocess.run([chrome, '--headless=new', '--disable-gpu', '--hide-scrollbars', '--no-first-run', f'--user-data-dir={prof}',
                '--allow-file-access-from-files', f'--window-size={max(w, 520)},{h}', '--virtual-time-budget=6000', f'--screenshot={out}', pathlib.Path(wrap).as_uri()],
               stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL, timeout=120)
shutil.rmtree(prof, ignore_errors=True); os.remove(wrap)
from PIL import Image
Image.open(out).crop((0, 0, w, h)).save(out)
print(out)
