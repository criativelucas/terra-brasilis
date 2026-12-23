# Folha de objetos gerada (árvores, pedras, casas soltas em fundo magenta) -> tira de sprites do mapa de batalha.
# Uso: python3 tools/objects.py folha.jpg <nome> <altura>
# Acha cada objeto pelas manchas que não são magenta, em ordem de leitura, e reduz todos na mesma escala
# (o mais alto fica com <altura> px). Saída: assets/obj/<nome>.png e a lista de recortes em assets/obj/obj.json.
import sys, json, os
import numpy as np
from PIL import Image, ImageFilter
sys.path.insert(0, 'tools')
from sprites import defringe


def mask_of(im):  # fundo = magenta forte e a franja de 2 px em volta dele; flor roxa no meio da copa não some
    p = np.asarray(im).astype(int); m = np.minimum(p[..., 0], p[..., 2]) - p[..., 1]; hard = (m > 125) & (p[..., 0] > 150)
    near = np.asarray(Image.fromarray((hard * 255).astype('uint8')).filter(ImageFilter.MaxFilter(7))) > 0
    return Image.fromarray((~(hard | near & (m > 45)) * 255).astype('uint8'))


def blobs(m, k=4):
    W, H = m.size; sm = m.resize((W // k, H // k), Image.BOX).point(lambda v: 255 if v > 60 else 0); p = sm.load(); w, h = sm.size
    seen = [[0] * w for _ in range(h)]; out = []
    for y in range(h):
        for x in range(w):
            if not p[x, y] or seen[y][x]: continue
            st = [(x, y)]; seen[y][x] = 1; a, b, c, d, n = x, y, x, y, 0; me = []
            while st:
                i, j = st.pop(); n += 1; me.append((i, j)); a, b, c, d = min(a, i), min(b, j), max(c, i), max(d, j)
                for u, v in ((i + 1, j), (i - 1, j), (i, j + 1), (i, j - 1)):
                    if 0 <= u < w and 0 <= v < h and p[u, v] and not seen[v][u]: seen[v][u] = 1; st.append((u, v))
            out.append([a * k, b * k, (c + 1) * k, (d + 1) * k, n, me])
    big = max(o[4] for o in out); out = [o for o in out if o[4] > big * .04]
    # pedaços soltos (fumaça, folha) que encostam na caixa de outro objeto viram parte dele
    out.sort(key=lambda o: -o[4]); keep = []
    for o in out:
        host = o[4] < big * .2 and next((q for q in keep if o[0] < q[2] + 8 and o[2] > q[0] - 8 and o[1] < q[3] + 8 and o[3] > q[1] - 8), None)
        if host: host[0], host[1], host[2], host[3] = min(host[0], o[0]), min(host[1], o[1]), max(host[2], o[2]), max(host[3], o[3]); host[5] += o[5]
        else: keep.append(o)
    rows = sorted(keep, key=lambda o: o[3]); lines = []
    for o in rows:  # mesma linha quando as bases estão perto
        if lines and abs(lines[-1][-1][3] - o[3]) < (o[3] - o[1]) * .5: lines[-1].append(o)
        else: lines.append([o])
    return [o for ln in lines for o in sorted(ln, key=lambda o: o[0])]


def build(src, name, H):
    im = Image.open(src).convert('RGB'); m = mask_of(im); bs = blobs(m)
    s = H / max(o[3] - o[1] for o in bs); items = []
    whole = m
    for a, b, c, d, _, cells in bs:
        own = Image.new('L', (im.width // 4, im.height // 4), 0)  # só as manchas deste objeto: galho do vizinho que entra na caixa fica de fora
        for i in cells: own.putpixel(i, 255)
        m = Image.composite(whole, Image.new('L', im.size, 0), own.filter(ImageFilter.MaxFilter(3)).resize(im.size, Image.NEAREST))
        box = m.crop((a, b, c, d)).getbbox(); a, b, c, d = a + box[0], b + box[1], a + box[2], b + box[3]
        w, h = max(1, round((c - a) * s)), max(1, round((d - b) * s))
        rgb = im.crop((a, b, c, d)).resize((w, h), Image.BOX); al = m.crop((a, b, c, d)).resize((w, h), Image.BOX).point(lambda v: 255 if v > 128 else 0)
        items.append((rgb, al))
    Wt = sum(r.size[0] + 2 for r, _ in items); strip = Image.new('RGB', (Wt, H), (255, 0, 255)); alpha = Image.new('L', (Wt, H), 0); rects = []; x = 0
    for rgb, al in items:
        w, h = rgb.size; strip.paste(rgb, (x, H - h)); alpha.paste(al, (x, H - h)); rects.append([x, H - h, w, h]); x += w + 2
    q = strip.quantize(colors=48, method=Image.Quantize.MEDIANCUT, dither=Image.Dither.NONE).convert('RGBA'); q.putalpha(alpha)
    os.makedirs('assets/obj', exist_ok=True); 
    for x, y, w, h in rects:  # objeto roxo por dentro não passa pelo corte de franja
        f = q.crop((x, y, x + w, y + h)); p = np.asarray(f).astype(int); lilac = ((np.minimum(p[..., 0], p[..., 2]) - p[..., 1] > 30) & (p[..., 3] > 0)).sum() > .25 * (p[..., 3] > 0).sum()
        if not lilac: q.paste(defringe(f), (x, y))
    q.save(f'assets/obj/{name}.png', optimize=True)
    js = 'assets/obj/obj.json'; cfg = json.load(open(js)) if os.path.exists(js) else {}
    cfg[name] = rects; json.dump(cfg, open(js, 'w'), indent=0)
    return len(rects)


if __name__ == '__main__':
    print(sys.argv[2], build(sys.argv[1], sys.argv[2], int(sys.argv[3])))
