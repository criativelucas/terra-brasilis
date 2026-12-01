# Textura de chão gerada -> ladrilho de 192 px que se repete sem emenda (assets/tex/<bioma>.png).
# Uso: python3 tools/textura.py textura.jpg <bioma> [giro_de_matiz_graus saturação brilho]
# A emenda some trocando a borda pela versão deslocada meio ladrilho, escolhida pixel a pixel com ruído (sem borrão).
# O giro de matiz serve para derivar um bioma de outro (ex.: pampa mais verde vira campo de serra). Precisa de Pillow.
import sys, os, math, random
from PIL import Image, ImageChops
src, name = sys.argv[1], sys.argv[2]; hue, sat, val = (float(v) for v in (sys.argv[3:6] if len(sys.argv) > 5 else (0, 1, 1)))
N = 192
im = Image.open(src).convert('RGB').resize((N, N), Image.BOX)
if hue or sat != 1 or val != 1:
    h, s, v = im.convert('HSV').split()
    h = h.point(lambda x: int(x + hue / 360 * 255) % 256); s = s.point(lambda x: min(255, int(x * sat))); v = v.point(lambda x: min(255, int(x * val)))
    im = Image.merge('HSV', (h, s, v)).convert('RGB')
rolled = ImageChops.offset(im, N // 2, N // 2); out = im.copy(); p, q, o = im.load(), rolled.load(), out.load(); rnd = random.Random(7)
for y in range(N):
    for x in range(N):
        w = min(math.sin(math.pi * (x + .5) / N), math.sin(math.pi * (y + .5) / N))  # 1 no meio, 0 na borda
        if w < rnd.random() * .9 + .05: o[x, y] = q[x, y]
out = out.quantize(colors=32, method=Image.Quantize.MEDIANCUT, dither=Image.Dither.NONE).convert('RGB')
os.makedirs('assets/tex', exist_ok=True); out.save(f'assets/tex/{name}.png', optimize=True)
