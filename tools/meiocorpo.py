# Meio-corpo gerado (fundo magenta, 896x1200) -> arte de menu em pixel art: assets/hero/<id>.png (180x240, sem fundo).
# Uso: python3 tools/meiocorpo.py pasta_das_imagens   (cada arquivo se chama <id>.jpg/.png/.webp, o mesmo id de assets/faces)
# O fundo sai por preenchimento a partir da borda (roxo da roupa não some), a imagem cai para a grade de 180x240 com
# paleta de 48 cores e a franja rosada da borda é apagada. Precisa de Pillow.
import sys, os
from collections import deque
from PIL import Image
sys.path.insert(0, 'tools')
from sprites import defringe

W, H = 180, 240


def bg(p):  # magenta do fundo, com o ruído do JPEG
    r, g, b = p
    return r > 150 and b > 150 and r - g > 80 and b - g > 80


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
    d = sys.argv[1]; os.makedirs('assets/hero', exist_ok=True); n = 0
    for f in sorted(os.listdir(d)):
        k, ext = os.path.splitext(f)
        if ext.lower() not in ('.jpg', '.png', '.webp') or k.startswith('TITLE') or not os.path.exists(f'assets/faces/{k}.png'): continue
        proc(os.path.join(d, f), f'assets/hero/{k}.png'); n += 1
    print('meio-corpos:', n)
