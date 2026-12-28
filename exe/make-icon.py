# 画 exe 的图标：一小块切下来的地，左边是岸，右边是水，上面一棵树  →  exe/icon.ico
#   python exe/make-icon.py（要装 Pillow）
from pathlib import Path
from PIL import Image, ImageDraw
def draw(n, k=4):
    N = n * k; im = Image.new('RGBA', (N, N)); d = ImageDraw.Draw(im); s = N / 9.2; ox, oy = N * .5, N * .47
    p = lambda x, y, z: (ox + (x - y) * s * .866, oy + (x + y) * s * .5 - z * s)
    def cube(x, y, z, c):
        f = lambda m: tuple(min(255, int(v * m)) for v in c) + (255,)
        d.polygon([p(x, y, z + 1), p(x + 1, y, z + 1), p(x + 1, y + 1, z + 1), p(x, y + 1, z + 1)], fill=f(1.08))
        d.polygon([p(x, y + 1, z + 1), p(x + 1, y + 1, z + 1), p(x + 1, y + 1, z), p(x, y + 1, z)], fill=f(.82))
        d.polygon([p(x + 1, y, z + 1), p(x + 1, y + 1, z + 1), p(x + 1, y + 1, z), p(x + 1, y, z)], fill=f(.62))
    R = range(-2, 3); soil, sand, moss, sea, foam, wood, leaf = (126, 90, 62), (214, 184, 126), (150, 168, 74), (62, 152, 178), (228, 244, 244), (110, 74, 50), (76, 168, 48)
    B = {(x, y, -2): soil for x in R for y in R}
    for x in R:
        for y in R: B[x, y, -1] = moss if x < 0 else sand if x < 1 or (x == 1 and y > 0) else foam if (x, y) in ((2, -1), (1, -2)) else sea
    B[-1, 0, 0] = B[-1, 0, 1] = wood; B[1, 2, 0] = (232, 96, 78)
    for x in range(-2, 1):
        for y in range(-1, 2): B[x, y, 2] = leaf
    B[-1, 0, 3] = B[-2, 0, 3] = B[-1, 1, 3] = (102, 194, 62)
    for (x, y, z), c in sorted(B.items(), key=lambda b: (b[0][2], b[0][0] + b[0][1])): cube(x, y, z, c)
    return im.resize((n, n), Image.LANCZOS)
S = [256, 64, 48, 32, 24, 16]; L = [draw(n) for n in S]; out = Path(__file__).with_name('icon.ico')
L[0].save(out, sizes=[(n, n) for n in S], append_images=L[1:]); print(out, out.stat().st_size)
