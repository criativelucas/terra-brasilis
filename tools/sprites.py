# Folha gerada (4 poses lado a lado em fundo magenta: parado, andando, golpe, ferido) -> folha de animação do jogo.
# Uso: python3 tools/sprites.py folha.jpg <tipo>      (tipo: inf cav ati art can jag lan ld)
# Saída: assets/units/<tipo>.png com quadros de 78x72 e a mesma contagem e etiquetas de assets/sprites.json.
# O azul do uniforme continua azul: o jogo troca esse tom pela cor de cada facção. Precisa de Pillow.
import sys, json
from PIL import Image

FW, FH, BASE = 78, 72, 70  # quadro e linha dos pés


def mask_of(im):
    px = im.load(); W, H = im.size; m = Image.new('L', (W, H), 0); mk = m.load()
    for y in range(H):
        for x in range(W):
            r, g, b = px[x, y]
            mk[x, y] = 0 if (r > 120 and b > 120 and r - g > 55 and b - g > 55) else 255  # magenta e a franja rosada
    return m


def split4(m):
    """corta as 4 poses nos vales de coluna mais vazios perto de cada quarto da largura"""
    W, H = m.size; px = m.load()
    col = [sum(1 for y in range(0, H, 2) if px[x, y]) for x in range(W)]
    cuts = [0]
    for k in (1, 2, 3):
        c = W * k // 4; lo, hi = c - W // 10, c + W // 10
        cuts.append(min(range(lo, hi), key=lambda x: (col[x], abs(x - c))))
    cuts.append(W)
    return [(cuts[i], cuts[i + 1]) for i in range(4)]


def frames(src, kind):
    im = Image.open(src).convert('RGB'); m = mask_of(im); out = []
    for a, b in split4(m):
        box = m.crop((a, 0, b, m.height)).getbbox()
        x0, y0, x1, y1 = box[0] + a, box[1], box[2] + a, box[3]
        rgb = im.crop((x0, y0, x1, y1)); al = m.crop((x0, y0, x1, y1))
        # centro dos pés: média das colunas ocupadas nas linhas de baixo
        ap = al.load(); w, h = al.size; xs = [x for y in range(int(h * .85), h) for x in range(w) if ap[x, y]]
        feet = sum(xs) / len(xs) if xs else w / 2
        out.append((rgb, al, feet))
    idle = out[0]
    hmax = max(f[1].size[1] for f in out); wid = idle[1].size[0]
    s = min(62 / hmax, 74 / wid)  # mesma escala nas quatro poses
    res = []
    for rgb, al, feet in out:
        w, h = rgb.size; nw, nh = max(1, round(w * s)), max(1, round(h * s))
        r2 = rgb.resize((nw, nh), Image.BOX); a2 = al.resize((nw, nh), Image.BOX).point(lambda v: 255 if v > 128 else 0)
        fr = Image.new('RGBA', (FW, FH), (0, 0, 0, 0)); p = r2.convert('RGBA'); p.putalpha(a2)
        fr.alpha_composite(p, (round(FW / 2 - feet * s), BASE - nh))
        res.append(fr)
    return res


def quant(frs, n=40):
    """uma paleta só para as quatro poses, sem pontilhado"""
    strip = Image.new('RGB', (FW * len(frs), FH), (255, 0, 255))
    for i, f in enumerate(frs): strip.paste(f.convert('RGB'), (i * FW, 0), f)
    q = strip.quantize(colors=n, method=Image.Quantize.MEDIANCUT, dither=Image.Dither.NONE).convert('RGB')
    out = []
    for i, f in enumerate(frs):
        c = q.crop((i * FW, 0, (i + 1) * FW, FH)).convert('RGBA'); c.putalpha(f.getchannel('A')); out.append(c)
    return out


def defringe(f):
    """tira da borda os pixels rosados que sobraram do fundo"""
    p = f.load(); W, H = f.size
    for _ in range(2):
        kill = [(x, y) for y in range(H) for x in range(W) if p[x, y][3] and p[x, y][0] - p[x, y][1] > 40 and p[x, y][2] - p[x, y][1] > 40
                and any(not (0 <= x + dx < W and 0 <= y + dy < H) or p[x + dx, y + dy][3] == 0 for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)))]
        for x, y in kill: p[x, y] = (0, 0, 0, 0)
    return f


def shift(f, dx=0, dy=0):
    g = Image.new('RGBA', f.size, (0, 0, 0, 0)); g.alpha_composite(f, (dx, dy)); return g


def tilt(f, deg, fade=1.0):
    """cai para trás girando em torno dos pés"""
    g = f.rotate(deg, resample=Image.NEAREST, center=(FW / 2, BASE), translate=(deg / 90 * 24, -deg / 90 * 12))  # gira nos pés e escorrega para dentro do quadro
    if fade < 1: g.putalpha(g.getchannel('A').point(lambda v: int(v * fade)))
    return g


def sheet(kind, src):
    I, Wk, A, Hu = [defringe(f) for f in quant(frames(src, kind))]
    cfg = json.load(open('assets/sprites.json'))['units'][kind]; n = cfg['frames']
    seq = [I, shift(I, 0, 1), I, shift(I, 0, 1),            # parado: respiração
           Wk, shift(Wk, 0, -1), I, shift(Wk, 0, -1),        # andar
           I, Wk, A, shift(A, 2, 0), A,                      # golpe
           Hu, shift(Hu, -2, 0)]                             # dano
    if kind in ('art', 'can'): fall = [tilt(Hu, 0, .7), tilt(Hu, 0, .4), tilt(Hu, 0, .1)]
    elif kind in ('cav', 'lan'): fall = [tilt(Hu, 12), tilt(Hu, 30, .7), tilt(Hu, 45, .35)]
    else: fall = [tilt(Hu, 20), tilt(Hu, 45), tilt(Hu, 70), tilt(Hu, 88)]
    seq += fall[:n - len(seq)]
    assert len(seq) == n, (kind, len(seq), n)
    st = Image.new('RGBA', (FW * n, FH), (0, 0, 0, 0))
    for i, f in enumerate(seq): st.alpha_composite(f, (i * FW, 0))
    st.save(f'assets/units/{kind}.png', optimize=True)
    return st


if __name__ == '__main__':
    sheet(sys.argv[2], sys.argv[1])
