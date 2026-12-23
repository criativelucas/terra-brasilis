# Meio-corpo gerado (fundo magenta, 896x1200) -> arte de menu em pixel art: assets/hero/<id>.png (180x240, sem fundo).
# e o recorte grande da tela de escolha: assets/lead/<id>.webp (480x640, sem fundo).
# Uso: python3 tools/meiocorpo.py pasta_das_imagens   (cada arquivo se chama <id>.jpg/.png/.webp, o mesmo id de assets/faces)
# O fundo sai por preenchimento a partir da borda (roxo da roupa não some), a imagem cai para a grade de 180x240 com
# paleta de 48 cores e a franja rosada da borda é apagada. Precisa de Pillow.
import sys, os
from collections import deque
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
sys.path.insert(0, 'tools')
from sprites import defringe

W, H = 180, 240


def bg(p):  # magenta do fundo, com o ruído do JPEG
    r, g, b = p
    return r > 150 and b > 150 and r - g > 80 and b - g > 80


def big(src, dst, w=480, h=640):  # recorte grande: borda suave pela distância até o magenta, sem o rosado do fundo
    im = np.asarray(Image.open(src).convert('RGB').resize((w, h), Image.LANCZOS)).astype(np.float32); r, g, b = im[..., 0], im[..., 1], im[..., 2]
    m = np.minimum(r, b) - g; hard = (m > 80) & (r > 140) & (b > 140); seed = Image.fromarray((hard * 255).astype('uint8'))
    pad = Image.new('L', (w + 2, h + 2), 255); pad.paste(seed, (1, 1)); ImageDraw.floodfill(pad, (0, 0), 128); out = np.asarray(pad)[1:-1, 1:-1] == 128
    out |= (r > 200) & (b > 200) & (g < 80)  # bolsões presos entre braço e corpo
    near = np.asarray(Image.fromarray((out * 255).astype('uint8')).filter(ImageFilter.MaxFilter(5))) > 0
    a = np.where(out, 0, np.where(near, 1 - np.clip((m - 25) / 130, 0, 1), 1))
    fix = near & (m > 12); r = np.where(fix, np.minimum(r, g + 12), r); b = np.where(fix, np.minimum(b, g + 12), b)
    Image.fromarray(np.dstack([r, g, b, a * 255]).clip(0, 255).astype('uint8'), 'RGBA').save(dst, quality=84, method=6)


def trim(f):  # tira a margem vazia: a figura enche o quadro, com os pés na borda de baixo
    im = Image.open(f).convert('RGBA'); b = im.getchannel('A').point(lambda v: 255 if v > 40 else 0).getbbox()
    im.crop((b[0], b[1], b[2], im.height)).save(f, quality=84, method=6)


def proc(src, dst):
    im = Image.open(src).convert('RGB').resize((W, H), Image.BOX); px = im.load()
    seen = [[False] * W for _ in range(H)]; q = deque()
    for x in range(W):
        for y in (0, H - 1): q.append((x, y))
    for y in range(H):
        for x in (0, W - 1): q.append((x, y))
    while q:
        x, y = q.popleft()
        if seen[y][x] or not bg(px[x, y]): continue
        seen[y][x] = True
        for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
            u, v = x + dx, y + dy
            if 0 <= u < W and 0 <= v < H and not seen[v][u]: q.append((u, v))
    a = Image.new('L', (W, H), 0); ap = a.load()
    for y in range(H):  # bolsões de magenta puro presos entre braço e corpo também são fundo
        for x in range(W):
            r, g, b = px[x, y]; ap[x, y] = 0 if seen[y][x] or (r > 185 and b > 185 and g < 95) else 255
    out = im.quantize(colors=48, method=Image.Quantize.MEDIANCUT, dither=Image.Dither.NONE).convert('RGBA'); out.putalpha(a)
    defringe(defringe(out)).save(dst, optimize=True)


if __name__ == '__main__':
    if sys.argv[1] == 'vitoria':  # líder comemorando: python3 tools/meiocorpo.py vitoria pasta  -> assets/win/<id>.webp
        os.makedirs('assets/win', exist_ok=True)
        for f in sorted(os.listdir(sys.argv[2])):
            d = f'assets/win/{os.path.splitext(f)[0]}.webp'; big(os.path.join(sys.argv[2], f), d); trim(d)
        sys.exit()
    d = sys.argv[1]; os.makedirs('assets/hero', exist_ok=True); os.makedirs('assets/lead', exist_ok=True); n = 0
    for f in sorted(os.listdir(d)):
        k, ext = os.path.splitext(f)
        if ext.lower() not in ('.jpg', '.png', '.webp') or k.startswith('TITLE') or not os.path.exists(f'assets/faces/{k}.png'): continue
        proc(os.path.join(d, f), f'assets/hero/{k}.png'); big(os.path.join(d, f), f'assets/lead/{k}.webp'); n += 1
    print('meio-corpos:', n)
