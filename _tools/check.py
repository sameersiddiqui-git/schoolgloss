"""Site checks: broken local links/assets in built pages + css, and assets nobody references.
  python _tools/check.py
"""
import glob, os, re
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
os.chdir(R)
pages = sorted(glob.glob('*.html'))
bad, used = [], set()
for p in pages:
    s = open(p, encoding='utf-8').read()
    for m in re.findall(r'(?:href|src)="([^"#?:]+)(?:[?#][^"]*)?"', s):
        if m.startswith(('http', 'mailto', 'tel', '//')):
            continue
        used.add(os.path.normpath(m))
        if not os.path.exists(m):
            bad.append((p, m))
    for m in re.findall(r'href="#([\w-]+)"', s):
        if f'id="{m}"' not in s and m not in ('top', 'main'):
            bad.append((p, '#' + m))
    for m in re.findall(r'href="([\w-]+\.html)#([\w-]+)"', s):
        if os.path.exists(m[0]) and f'id="{m[1]}"' not in open(m[0], encoding='utf-8').read():
            bad.append((p, f'{m[0]}#{m[1]} (missing id)'))
for c in glob.glob('css/*.css') + glob.glob('js/*.js'):
    s = open(c, encoding='utf-8').read()
    for m in re.findall(r'(?:url\(|["\'])(\.\./)?(assets/[^)"\'?]+)', s):
        used.add(os.path.normpath(m[1]))
        if not os.path.exists(m[1]):
            bad.append((c, m[1]))
unused = [a for a in glob.glob('assets/**/*.*', recursive=True) if os.path.normpath(a) not in used]
print('pages:', len(pages))
print('BROKEN:', len(bad)); [print('  ', b) for b in bad]
print('UNUSED assets:', len(unused)); [print('  ', u) for u in unused]
