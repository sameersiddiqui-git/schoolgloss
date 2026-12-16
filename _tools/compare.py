"""Side-by-side slices: Figma reference (left) vs rendered page (right).
  python _tools/compare.py _ref/landing_full.png _shots/index.png _shots/cmp-index 6
"""
import sys
from PIL import Image, ImageChops
ref, shot, out, n = sys.argv[1], sys.argv[2], sys.argv[3], int(sys.argv[4])
a = Image.open(ref).convert('RGB'); b = Image.open(shot).convert('RGB')
# trim trailing blank rows of the shot
bg = Image.new('RGB', b.size, b.getpixel((b.width - 1, b.height - 1)))
bbox = ImageChops.difference(b, bg).getbbox()
if bbox: b = b.crop((0, 0, b.width, bbox[3]))
W = 560
a = a.resize((W, int(a.height * W / a.width))); b = b.resize((W, int(b.height * W / b.width)))
print('ref h', a.height, 'shot h', b.height, '(at 560w)')
H = max(a.height, b.height); s = -(-H // n)
for i in range(n):
    c = Image.new('RGB', (W * 2 + 20, s), 'white')
    c.paste(a.crop((0, i * s, W, min(a.height, (i + 1) * s))), (0, 0))
    c.paste(b.crop((0, i * s, W, min(b.height, (i + 1) * s))), (W + 20, 0))
    c.save(f'{out}-{i}.png')
