# Folha gerada com 10 poses (2 linhas de 5, fundo magenta) -> folha de animação do jogo, com 15 quadros.
# Poses esperadas: parado, respirando, andar 1-4, preparo do golpe, golpe, ferido, caído.
# Uso: python3 tools/sprites10.py folha.jpg <tipo>    (tipo: inf cav ati art can jag lan ld)  [hd]
# Saída: assets/units/<tipo>.png (quadros de 78x72, pés na linha 70) e a entrada do tipo em assets/sprites.json.
# e a folha em alta da cena de combate: assets/units/hd/<tipo>.webp (as 10 poses, 4 vezes maiores: 312x288).
# O azul do uniforme continua azul: o jogo troca esse tom pela cor de cada facção. Precisa de Pillow.
import sys, json, os
import numpy as np
from PIL import Image, ImageFilter
sys.path.insert(0, 'tools')
from sprites import mask_of, defringe, shift, tilt, FW, FH, BASE

DUR = [650, 650, 95, 95, 95, 95, 150, 200, 140, 110, 130, 110, 110, 300, 600]
TAGS = {'parado': [0, 1], 'andar': [2, 5], 'golpe': [6, 8], 'dano': [9, 10], 'queda': [11, 14]}


def runs(prof, thr, gap):
    """trechos ocupados de um perfil, juntando buracos menores que gap"""
    out = []; s = None; last = -10**9
    for i, v in enumerate(prof):
        if v > thr:
            if s is None: s = i
            elif i - last > gap: out.append((s, last + 1)); s = i
            last = i
    if s is not None: out.append((s, last + 1))
    return out


def fit(rs, n, prof):
    rs = list(rs)
    while len(rs) > n:  # junta os dois vizinhos mais próximos (lança separada do cavaleiro, fumaça)
        k = min(range(len(rs) - 1), key=lambda i: rs[i + 1][0] - rs[i][1]); rs[k:k + 2] = [(rs[k][0], rs[k + 1][1])]
    while len(rs) < n:  # parte o trecho mais largo no vale mais vazio do meio dele
        k = max(range(len(rs)), key=lambda i: rs[i][1] - rs[i][0]); a, b = rs[k]; lo, hi = a + (b - a) // 4, b - (b - a) // 4
        c = min(range(lo, hi), key=lambda x: prof[x]); rs[k:k + 1] = [(a, c), (c, b)]
    return rs


def cells(im, m):
    W, H = m.size; px = m.load()
    rowp = [sum(1 for x in range(0, W, 2) if px[x, y]) for y in range(H)]
    bands = fit([r for r in runs(rowp, 2, 12) if r[1] - r[0] > H // 12], 2, rowp)
    out = []
    for y0, y1 in bands:
        colp = [sum(1 for y in range(y0, y1, 2) if px[x, y]) for x in range(W)]
        for x0, x1 in fit([r for r in runs(colp, 1, 6) if r[1] - r[0] > 4], 5, colp):
            box = m.crop((x0, y0, x1, y1)).getbbox()
            out.append((x0 + box[0], y0 + box[1], x0 + box[2], y0 + box[3]))
    return out


# pixels da folha para cada pixel do jogo: medido pela largura do rosto, para toda tropa ter a cabeça do mesmo tamanho
ESC = {'inf': .188, 'ati': .17, 'jag': .166, 'ld': .184, 'cav': .218, 'lan': .218, 'art': .215, 'can': .218}


def meas(al, kind=''):
    """centro do tronco (parte de cima da figura) e pé de trás (canto esquerdo embaixo)"""
    p = al.load(); w, h = al.size
    if kind in ('art', 'can'):  # canhão e canoa: quem fica parado é a roda ou o casco
        a, b = (.86, 1) if kind == 'art' else (.7, .9)
        lo = [x for y in range(int(h * a), int(h * b)) for x in range(w) if p[x, y]]
        return (max(lo) - 24 if kind == 'art' else (min(lo) + max(lo)) / 2), min(lo)
    top = [x for y in range(0, int(h * .65)) for x in range(w) if p[x, y]]
    bot = [x for y in range(int(h * .85), h) for x in range(w) if p[x, y]]
    return (sum(top) / len(top) if top else w / 2), (min(bot) if bot else 0)


def cut(im):
    """tira o magenta com borda suave, sem franja rosada"""
    c = np.asarray(im).astype(np.float32); r, g, b = c[..., 0], c[..., 1], c[..., 2]; m = np.minimum(r, b) - g
    hard = (m > 80) & (r > 130) & (b > 130); near = np.asarray(Image.fromarray((hard * 255).astype('uint8')).filter(ImageFilter.MaxFilter(7))) > 0
    a = np.where(hard, 0, np.where(near, 1 - np.clip((m - 20) / 90, 0, 1), 1)); fix = m > 10
    r = np.where(fix, np.minimum(r, g + 10), r); b = np.where(fix, np.minimum(b, g + 10), b)
    return Image.fromarray(np.dstack([r, g, b, a * 255]).clip(0, 255).astype('uint8'), 'RGBA')


def hd(im, bx, dxs, kind, k=4):
    """as mesmas 10 poses nos mesmos lugares, k vezes maiores"""
    s = ESC[kind] * k; full = cut(im); st = Image.new('RGBA', (FW * k * 10, FH * k), (0, 0, 0, 0))
    for i, (b, dx) in enumerate(zip(bx, dxs)):
        f = full.crop(b); f = f.resize((round(f.width * s), round(f.height * s)), Image.LANCZOS)
        fr = Image.new('RGBA', (FW * k, FH * k), (0, 0, 0, 0)); fr.paste(f, (dx * k, BASE * k - f.height)); st.paste(fr, (i * FW * k, 0))
    os.makedirs('assets/units/hd', exist_ok=True); st.save(f'assets/units/hd/{kind}.webp', quality=88, method=6)


def build(src, kind, so_hd=False):
    im = Image.open(src).convert('RGB'); m = mask_of(im); bx = cells(im, m); dxs = []
    assert len(bx) == 10, len(bx)
    raw = [(im.crop(b), m.crop(b)) for b in bx]
    s = ESC[kind]
    frs = []; idle_back = None
    for i, (rgb, al) in enumerate(raw):
        w, h = rgb.size; nw, nh = max(1, round(w * s)), max(1, round(h * s))
        r2 = rgb.resize((nw, nh), Image.BOX); a2 = al.resize((nw, nh), Image.BOX).point(lambda v: 255 if v > 128 else 0)
        cx, back = meas(a2, kind)
        if i == 0: dx = round(FW / 2 - cx); idle_back = back + dx
        elif i == 7 and kind not in ('art', 'can'): dx = round(idle_back - back)          # golpe: o pé de trás fica onde estava, o corpo avança
        elif i == 9: dx = round((FW - nw) / 2)              # caído: centrado
        else: dx = round(FW / 2 - cx)
        fr = Image.new('RGBA', (FW, FH), (0, 0, 0, 0)); p = r2.convert('RGBA'); p.putalpha(a2)
        fr.alpha_composite(p, (dx, BASE - nh)); frs.append(fr); dxs.append(dx)
    hd(im, bx, dxs, kind)
    if so_hd: return
    strip = Image.new('RGB', (FW * 10, FH), (255, 0, 255))
    for i, f in enumerate(frs): strip.paste(f.convert('RGB'), (i * FW, 0), f)
    q = strip.quantize(colors=48, method=Image.Quantize.MEDIANCUT, dither=Image.Dither.NONE).convert('RGB')
    P = []
    for i, f in enumerate(frs):
        c = q.crop((i * FW, 0, (i + 1) * FW, FH)).convert('RGBA'); c.putalpha(f.getchannel('A')); c = defringe(c); px = c.load()
        for y in range(FH):  # sobra de magenta presa entre raios da roda, rédeas e dedos
            for x in range(FW):
                r, g, b, a = px[x, y]
                if a and min(r, b) - g > 26 and abs(r - b) < 70: px[x, y] = (58, 36, 30, 255)
        P.append(c)
    I0, I1, W1, W2, W3, W4, WU, ST, HU, FA = P
    if kind == 'can': I0 = shift(I1, 0, 1)  # parado: sempre ajoelhado, só sobe e desce com a água
    mid = shift(HU, 0, 2) if kind in ('cav', 'lan', 'can', 'art') else tilt(HU, 35, .95)  # canoa e cavalo não giram: afundam e caem
    seq = [I0, I1, W1, W2, W3, W4, WU, ST, shift(ST, 2, 0), HU, shift(HU, -2, 0), HU, mid, FA, FA]
    st = Image.new('RGBA', (FW * len(seq), FH), (0, 0, 0, 0))
    for i, f in enumerate(seq): st.alpha_composite(f, (i * FW, 0))
    st.save(f'assets/units/{kind}.png', optimize=True)
    cfg = json.load(open('assets/sprites.json'))
    cfg['units'][kind] = {'src': f'assets/units/{kind}.png', 'frames': len(seq), 'dur': DUR, 'tags': TAGS}
    json.dump(cfg, open('assets/sprites.json', 'w'), ensure_ascii=False, indent=1)


if __name__ == '__main__':
    build(sys.argv[1], sys.argv[2], 'hd' in sys.argv)  # terceiro argumento hd: só a folha em alta
