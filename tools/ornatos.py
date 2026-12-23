#!/usr/bin/env python3
"""Gera as texturas e molduras da interface em assets/ui (grão, moldura, faixas de pincel, fios gastos).
Uso: python3 tools/ornatos.py    (precisa de Pillow e numpy; tudo é desenhado aqui, nada vem de fora)"""
import math, os
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
OUT = os.path.join(os.path.dirname(__file__), '..', 'assets', 'ui')
rng = np.random.default_rng(1822)

def noise(w, h, cx, cy, wrap=True):
    """ruído suave de valor, com cx por cy células; emenda nas bordas"""
    g = rng.random((cy, cx)).astype('f4')
    g = np.pad(g, 2, mode='wrap' if wrap else 'edge')
    k = Image.fromarray(g).resize((round(w * (cx + 4) / cx), round(h * (cy + 4) / cy)), Image.BICUBIC)
    a = np.asarray(k); x = round(2 * w / cx); y = round(2 * h / cy)
    return a[y:y + h, x:x + w]

def save(name, rgb, a, q=None):
    im = np.dstack([np.broadcast_to(np.asarray(rgb, 'f4'), a.shape + (3,)) if np.ndim(rgb) == 1 else rgb, np.clip(a, 0, 1) * 255])
    Image.fromarray(np.clip(im, 0, 255).astype('u1')).save(os.path.join(OUT, name), **({'quality': q, 'alpha_quality': 80} if q else {'lossless': True}), method=6)

# grão: pinceladas largas e pontinhos, claro e escuro sobre transparente (serve em qualquer cor)
S = 512
v = .34 * noise(S, S, 3, 4) + .3 * noise(S, S, 6, 22) + .22 * noise(S, S, 14, 70) + .14 * noise(S, S, 60, 80)
v = (v - v.mean()) / v.std()
f = noise(S, S, 256, 256) - .5
d = v * .03 + f * .035
rgb = np.where(d[..., None] > 0, np.array([190, 222, 205.]), np.array([0, 8, 10.]))
save('grao.webp', rgb, np.minimum(.2, np.abs(d) * 1.25), 45)

# ---------- moldura de janela: linha externa gasta, linha interna fina, cantos com grega marajoara e leque de palmeira ----------
K, C, M = 4, 112, 400                       # desenha 4x maior; canto e miolo em pixels finais (2 por pixel de tela)
W = 2 * C + M
im = Image.new('L', (W * K, W * K), 0); dr = ImageDraw.Draw(im)
def L(p, w, v=255): dr.line([(x * K, y * K) for x, y in p], fill=v, width=round(w * K), joint='curve')
def corner():
    q = Image.new('L', (C * K, C * K), 0); g = ImageDraw.Draw(q)
    l = lambda p, w, v=255: g.line([(x * K, y * K) for x, y in p], fill=v, width=round(w * K), joint='curve')
    # linha interna faz degrau no canto
    l([(112, 17), (62, 17), (62, 27), (27, 27), (27, 62), (17, 62), (17, 112)], 2, 215)
    # grega: dois ganchos em espiral quadrada
    l([(56, 17), (17, 17), (17, 56)], 2, 190)
    l([(50, 23), (50, 36), (38, 36), (38, 31), (44, 31)], 1.8, 175)
    l([(23, 50), (36, 50), (36, 38), (31, 38), (31, 44)], 1.8, 175)
    # leque de palmeira saindo do canto
    for i in range(9):
        a = math.radians(4 + i * 82 / 8); r0, r1 = 17, 34 if i % 2 else 41
        x0, y0 = 38 + r0 * math.cos(a), 38 + r0 * math.sin(a); x1, y1 = 38 + r1 * math.cos(a), 38 + r1 * math.sin(a)
        l([(x0, y0), (x1, y1)], 1.7, 120)
        for s in (-1, 1):
            b = a + s * .1; l([(38 + (r1 - 7) * math.cos(b), 38 + (r1 - 7) * math.sin(b)), (x1, y1)], 1.3, 105)
    g.arc([(38 - 14) * K, (38 - 14) * K, (38 + 14) * K, (38 + 14) * K], 0, 90, fill=130, width=round(1.7 * K))
    return q
c = corner()
for x, y, t in [(0, 0, None), (1, 0, Image.FLIP_LEFT_RIGHT), (0, 1, Image.FLIP_TOP_BOTTOM), (1, 1, Image.ROTATE_180)]:
    im.paste(c.transpose(t) if t is not None else c, (x * (W - C) * K, y * (W - C) * K))
L([(C, 17), (W - C, 17)], 2, 215); L([(C, W - 17), (W - C, W - 17)], 2, 215); L([(17, C), (17, W - C)], 2, 215); L([(W - 17, C), (W - 17, W - C)], 2, 215)
thin = np.asarray(im.resize((W, W), Image.LANCZOS)).astype('f4') / 255
yy, xx = np.mgrid[0:W, 0:W]; e = np.minimum(np.minimum(xx, W - 1 - xx), np.minimum(yy, W - 1 - yy)).astype('f4')
n1 = noise(W, W, 78, 78); n2 = noise(W, W, 200, 200)
thick = np.clip(6.2 - np.abs(e - 5) * 2.2, 0, 1) * np.clip((n1 * .7 + n2 * .5 - .3) * 5, .12, 1)   # linha grossa com falhas
a = np.maximum(thick * .8, thin * (.62 + .38 * n1))
col = np.array([142, 166, 154.]) + (n1[..., None] - .5) * 46
save('moldura.webp', col, a)

# ---------- fios gastos: ouro e claro ----------
def fio(name, rgb, w=900, h=14, t=4.4):
    y = np.arange(h)[:, None] - (h - 1) / 2; x = np.arange(w)[None]
    j = (noise(w, h, 70, 1) - .5) * 1.6; k = noise(w, h, 150, 3); z = noise(w, h, 420, 7)
    a = np.clip(t / 2 + .5 - np.abs(y - j) + (k - .5) * 3.4, 0, 1) * np.clip((z + k * .7 - .42) * 4, .25, 1)
    c = np.array(rgb, 'f4') + (z[..., None] - .5) * 60
    save(name, c, a)
fio('fio-ouro.webp', [196, 164, 88]); fio('fio-claro.webp', [208, 214, 190], t=5)

# ---------- faixas de pincel: ponta esquerda reta, bordas rasgadas, ponta direita inclinada ----------
def faixa(name, top, bot, w=1000, h=132, slant=34, alpha=.95, both=False):
    x = np.arange(w)[None].repeat(h, 0).astype('f4'); y = np.arange(h)[:, None].repeat(w, 1).astype('f4')
    def rasgo(m, big):                                # contorno rasgado: onda larga, dente miúdo e falhas soltas
        r = (noise(m, 1, max(6, m // 60), 1)[0] - .5) * big + (noise(m, 1, m // 7, 1)[0] - .5) * 3.4 + (noise(m, 1, m // 3, 1)[0] - .5) * 2.6
        g = noise(m, 1, m // 5, 1)[0]; return r + np.where(g > .86, (g - .86) * 34, 0)
    up = 6 + rasgo(w, 5); dn = h - 7 - rasgo(w, 6); side = -rasgo(h, 12)
    right = w - 14 - slant * (y / h) + side[:, None]
    a = np.clip(y - up[None], 0, 1.6) * np.clip(dn[None] - y, 0, 1.6) * np.clip(right - x, 0, 1.6) / 4.1
    if both: a = a * np.clip(x - (14 + slant * (1 - y / h) + side[::-1, None]), 0, 1.6) / 1.6
    a = np.clip(a * 1.4, 0, 1)
    dry = noise(w, h, 24, 66, False); edge = np.minimum(np.minimum(y - up[None], dn[None] - y), right - x)
    a *= np.where(edge < 13, np.clip(.45 + dry * 1.3 + edge / 26, 0, 1), 1)      # cerdas falhando perto da borda
    t = (y / h)[..., None]; c = np.array(top, 'f4') * (1 - t) + np.array(bot, 'f4') * t
    c = c + (noise(w, h, 9, 26, False)[..., None] - .5) * 18 + (noise(w, h, 60, 50, False)[..., None] - .5) * 10
    lit = np.clip(1 - np.abs(edge - 5) / 3.5, 0, 1) * np.clip((noise(w, h, 90, 6, False) - .5) * 3.2, 0, 1)     # filete claro gasto
    c = c * (1 - lit[..., None] * .5) + np.array([222, 214, 186.]) * lit[..., None] * .5
    save(name, c, a * alpha, 82)
faixa('faixa-preta.webp', (44, 38, 33), (22, 19, 17))
faixa('faixa-verde.webp', (22, 50, 52), (10, 29, 32))
faixa('faixa-azul.webp', (38, 96, 140), (15, 44, 78))
faixa('faixa-rubra.webp', (158, 46, 36), (84, 18, 18))
faixa('faixa-ouro.webp', (232, 198, 112), (188, 140, 58))
faixa('faixa-oliva.webp', (116, 112, 84), (74, 74, 56), both=True)

# ---------- desenhos em SVG: ramo de café (vitória e títulos), esfera armilar (marca d'água), pena (linha escolhida) ----------
def svg(name, w, h, body): open(os.path.join(OUT, name), 'w').write(f"<svg xmlns='http://www.w3.org/2000/svg' width='{w}' height='{h}' viewBox='0 0 {w} {h}'>{body}</svg>")
N = lambda v: f'{v:.1f}'.rstrip('0').rstrip('.')
def folha(x, y, a, l, w):                              # folha com nervura: ponta em (x,y)+l na direção a
    c, s = math.cos(a), math.sin(a); P = lambda u, v: f'{N(x + u * c - v * s)} {N(y + u * s + v * c)}'
    return f"M{P(0,0)}C{P(l*.25,-w)} {P(l*.7,-w*.9)} {P(l,0)}C{P(l*.7,w*.55)} {P(l*.3,w*.6)} {P(0,0)}Z"
def ramo():                                            # metade direita; a esquerda é espelho
    pts = [(14 + 150 * t, 58 - 34 * math.sin(t * 2.5) + 10 * t) for t in [i / 40 for i in range(41)]]
    lv = ''; be = ''
    for i, t in enumerate([.1, .24, .38, .52, .66, .79, .9]):
        k = int(t * 40); x, y = pts[k]; x2, y2 = pts[k + 1]; a = math.atan2(y2 - y, x2 - x); r = 30 * (1 - t * .5)
        lv += folha(x, y, a - .75, r, r * .3) + folha(x, y, a + .8, r * .86, r * .28)
        if i in (1, 2, 4): be += f"<circle cx='{N(x + 5)}' cy='{N(y + 9)}' r='3.6'/><circle cx='{N(x + 11)}' cy='{N(y + 5)}' r='3'/>"
    x, y = pts[-1]; lv += folha(x, y, .5, 20, 5)
    st = 'M' + 'L'.join(f'{N(a)} {N(b)}' for a, b in pts[::2])
    return f"<path d='{lv}' fill='url(#o)'/><path d='{st}' fill='none' stroke='url(#o)' stroke-width='2.4' stroke-linecap='round'/><g fill='#f6dd8c'>{be}</g><path d='M10 74c26 16 58 14 78 0 12-9 24-4 22 5-2 7-12 6-12-1' fill='none' stroke='url(#o)' stroke-width='3' stroke-linecap='round'/>"
leque = ''.join(folha(190, 66, math.radians(-90 + d), 44 - abs(d) * .2, 5) for d in (-66, -44, -22, 0, 22, 44, 66))
svg('ramo.svg', 380, 96, f"<defs><linearGradient id='o' gradientUnits='userSpaceOnUse' x1='0' y1='10' x2='0' y2='90'><stop stop-color='#fbeaa6'/><stop offset='.5' stop-color='#dcb452'/><stop offset='1' stop-color='#a87a28'/></linearGradient></defs><path d='{leque}' fill='url(#o)'/><circle cx='190' cy='70' r='6.5' fill='#f6dd8c'/><g transform='translate(190 0)'>{ramo()}</g><g transform='translate(190 0) scale(-1 1)'>{ramo()}</g>")
ell = lambda rx, ry, r=0, w=1.6: f"<ellipse cx='120' cy='120' rx='{rx}' ry='{ry}' transform='rotate({r} 120 120)' stroke-width='{w}'/>"
tk = ''.join(f"M{N(120+104*math.cos(i*math.pi/36))} {N(120+104*math.sin(i*math.pi/36))}L{N(120+(98 if i%6 else 92)*math.cos(i*math.pi/36))} {N(120+(98 if i%6 else 92)*math.sin(i*math.pi/36))}" for i in range(72))
svg('esfera.svg', 240, 240, f"<g fill='none' stroke='#9fbcae'>{ell(116,116,0,2)}{ell(104,104)}{ell(86,86,0,2)}{ell(86,30,-23)}{ell(86,22,-23)}{ell(30,86,-23)}{ell(62,86,-23)}{ell(86,12,24,2)}{ell(86,4,24)}<path d='{tk}' stroke-width='1.4'/><path d='M74 14L166 226M88 46a86 86 0 0 1 64 148' stroke-width='2'/></g><g fill='#9fbcae'><circle cx='120' cy='120' r='7'/><path d='M120 0l5 12-5 12-5-12zM120 216l5 12-5 12-5-12zM0 120l12-5 12 5-12 5zM216 120l12-5 12 5-12 5z'/></g>")
svg('pena.svg', 40, 28, "<defs><linearGradient id='p' x1='0' y1='0' x2='1' y2='1'><stop stop-color='#fff3b8'/><stop offset='.5' stop-color='#f2c84a'/><stop offset='1' stop-color='#b9791f'/></linearGradient></defs><path d='M39 23.500L30 21.500C22 23 12 20 6 12 4.500 9 3 5 2 1 9 1.500 17 3.500 22.500 8.500 27 12.500 29.500 16 31.500 19.500Z' fill='url(#p)' stroke='#2a1c08' stroke-width='1.500' stroke-linejoin='round'/><path d='M3.500 2.500C11 11 20 17 31 21M10 8l1-5M15 12.500l3-6M9.500 9.500L6 11M15 14l-3 4M21 17l-2 4M21 16l3.500-5' fill='none' stroke='#8a5a1c' stroke-width='1' stroke-linecap='round'/>")
for f in sorted(os.listdir(OUT)):
    print(f, os.path.getsize(os.path.join(OUT, f)) // 1024, 'KB')
