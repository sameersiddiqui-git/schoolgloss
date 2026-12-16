"""Headless Chrome screenshot of a local page (file://, no server needed).

  python _tools/shot.py preview-03.html out.png 1440 2000          -> static mode (all reveals shown, animations frozen)
  python _tools/shot.py index.html out.png 1440 900 --live         -> live mode (as a visitor sees the first screen)
Width/height = browser window size. Static mode appends ?static=1 (see base.js).
"""
import os, subprocess, sys, tempfile, pathlib, shutil
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
page, out = sys.argv[1], os.path.abspath(sys.argv[2])
w, h = (sys.argv[3] if len(sys.argv) > 3 else '1440'), (sys.argv[4] if len(sys.argv) > 4 else '2000')
url = pathlib.Path(os.path.join(R, page)).as_uri() + ('' if '--live' in sys.argv else '?static=1')
chrome = r'C:\Program Files\Google\Chrome\Application\chrome.exe'
prof = tempfile.mkdtemp(prefix='sgshot-')
subprocess.run([chrome, '--headless=new', '--disable-gpu', '--hide-scrollbars', '--no-first-run', f'--user-data-dir={prof}',
                f'--window-size={w},{h}', '--virtual-time-budget=6000', f'--screenshot={out}', url],
               stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL, timeout=120)
shutil.rmtree(prof, ignore_errors=True)  # temp Chrome profile made above
print(out if os.path.exists(out) else 'FAILED')
