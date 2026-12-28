import sys, os
from PIL import Image, ImageDraw, ImageFont
d, out, *a = sys.argv[1:]; L = [(a[i], a[i+1]) for i in range(0, len(a), 2)]; n = len(L); cols = 1 if n == 1 else 2 if n <= 4 else 3; W = 960 if n == 1 else 860 if cols == 2 else 640
f = ImageFont.truetype('C:/Windows/Fonts/msyh.ttc', 18); T = []
for p, t in L:
    im = Image.open(os.path.join(d, p)); im = im.resize((W, round(im.height * W / im.width)), Image.LANCZOS); g = ImageDraw.Draw(im); b = g.textbbox((6, 4), t, font=f); g.rectangle((0, 0, b[2] + 8, b[3] + 6), fill=(0, 0, 0)); g.text((6, 4), t, font=f, fill=(255, 255, 255)); T.append(im)
h = T[0].height; rows = (n + cols - 1) // cols; S = Image.new('RGB', (W * cols, h * rows))
for i, im in enumerate(T): S.paste(im, (i % cols * W, i // cols * h))
S.save(os.path.join(d, out), quality=86); print('图', os.path.join(d, out), S.size)
