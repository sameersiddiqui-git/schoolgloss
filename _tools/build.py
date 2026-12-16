"""Assemble every page of the School Gloss site from shared parts.

  python _tools/build.py            -> all pages (index.html, about.html, ...) at the repo root
  python _tools/build.py about shop -> only those pages

A page = an ordered list of section files (sections/<name>.html). For each section, css/sec-<name>.css and
js/sec-<name>.js are linked automatically when they exist. Shared parts (announcement, header, join, footer)
are the same files on every page, so the site stays consistent.
First-line comment "uses: 14-about" also links that section's css/js (for page variants).
In section HTML:  data-nav="about"  -> gets aria-current="page" on the about page.
                  {{page}}          -> current page id.
"""
import glob, os, re, sys, time, json
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, os.path.join(R, '_tools'))
from pages import PAGES, SITE  # noqa: E402

v = str(int(time.time()))
TOP = ['01-announcement', '02-header']
END = ['17-join', '18-footer']

def read(p):
    return open(os.path.join(R, p), encoding='utf-8').read().strip()

def build(pid, cfg):
    secs = TOP + cfg['sections'] + cfg.get('end', END)
    body, css, js = [], [], []
    for s in secs:
        f = os.path.join('sections', s + '.html')
        if not os.path.exists(os.path.join(R, f)):
            raise SystemExit(f'[{pid}] missing section {f}')
        src = read(f)
        body.append(src)
        m = re.search(r'uses:\s*([\w-]+(?:\s*,\s*[\w-]+)*)', src.split('\n', 1)[0])   # <!-- ... uses: 14-about, 07-hype -->
        for name in [s] + ([u.strip() for u in m.group(1).split(',')] if m else []):
            for kind, lst in (('css', css), ('js', js)):
                p = f'{kind}/sec-{name}.{kind}'
                if os.path.exists(os.path.join(R, p)) and p not in lst:
                    lst.append(p)
    # landmarks: announcement + header sit before <main>, the footer after it (screen readers can jump straight to content)
    n_top = len(TOP); has_foot = secs[-1] == '18-footer'
    top_html = '\n'.join(body[:n_top]); foot_html = body[-1] if has_foot else ''
    html = '\n'.join(body[n_top:len(body) - (1 if has_foot else 0)])
    # cache-bust local images too (CSS/JS already carry ?v=): a changed asset with the same name shows up without a hard refresh
    bust = lambda h: re.sub(r'((?:src|href)=")(assets/[^"?#]+)"', lambda m: f'{m.group(1)}{m.group(2)}?v={v}"', h)
    html, top_html, foot_html = bust(html), bust(top_html), bust(foot_html)
    nav = cfg.get('nav', pid)
    fix = lambda h: h.replace(f'data-nav="{nav}"', f'data-nav="{nav}" aria-current="page"').replace('{{page}}', pid)
    html, top_html, foot_html = fix(html), fix(top_html), fix(foot_html)
    tpl = read('_tools/page.tpl.html')
    title = cfg['title'] if pid == 'index' else f"{cfg['title']} · {SITE['name']}"
    out = (tpl.replace('{{title}}', title)
              .replace('{{desc}}', cfg['desc'])
              .replace('{{page}}', pid)
              .replace('<!--CSS-->', '\n'.join(f'<link rel="stylesheet" href="{p}?v={v}">' for p in css))
              .replace('<!--JS-->', '\n'.join(f'<script src="{p}?v={v}"></script>' for p in js))
              .replace('<!--TOP-->', top_html)
              .replace('<!--SECTIONS-->', html)
              .replace('<!--FOOT-->', foot_html)
              .replace('{{url}}', SITE['url'] + ('' if pid == 'index' else pid + '.html'))
              .replace('{{base}}', SITE['url'])
              .replace('{{v}}', v))
    leftover = re.findall(r'\{\{[a-z]+\}\}', out)
    if leftover:
        raise SystemExit(f'[{pid}] unfilled placeholders {set(leftover)}')
    open(os.path.join(R, pid + '.html'), 'w', encoding='utf-8', newline='\n').write(out + '\n')
    return len(secs)

only = sys.argv[1:]
for pid, cfg in PAGES.items():
    if only and pid not in only:
        continue
    print(f'built {pid}.html ({build(pid, cfg)} sections)')
