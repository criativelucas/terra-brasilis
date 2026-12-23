# Rosto pequeno de cada líder (assets/faces/<id>.png), recortado do meio-corpo em assets/lead: o mesmo personagem em todo o jogo.
# Uso: python3 tools/rosto.py [pasta de saída]
import glob, os, sys
import numpy as np
from PIL import Image
OUT = sys.argv[1] if len(sys.argv) > 1 else 'assets/faces'
N = 144
ALTO = 'BA AM ca-MAU ca-MAN ca-SAN ba-PRN fa-DES fa-RGR ma-AGM sa-CAC eq-NAT'.split()  # chapéu ou cocar alto: recorte maior, para o queixo caber
for f in sorted(glob.glob('assets/lead/*.webp')):
    k = os.path.basename(f)[:-5]
    im = Image.open(f).convert('RGBA')
    a = np.array(im)[..., 3] > 100
    top = int(np.argmax(a.sum(1) > 6))
    cx, s, y = float(np.median(np.nonzero(a[top:top + 210])[1])), 372 if k in ALTO else 300, top - 10
    x0 = int(cx - s / 2)
    c = Image.new('RGBA', (s, s))
    c.paste(im.crop((x0, max(0, y), x0 + s, y + s)), (0, max(0, -y)))
    c.resize((N, N), Image.LANCZOS).quantize(160, method=Image.Quantize.FASTOCTREE).save(f'{OUT}/{k}.png', optimize=True)
