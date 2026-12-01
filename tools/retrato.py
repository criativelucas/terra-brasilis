# Retrato gerado (PNG grande, fundo magenta #FF00FF) -> busto 96x96 em pixel art para assets/faces.
# Uso: python3 tools/retrato.py entrada.png assets/faces/<id>.png "Nome do Líder" ["Outro nome" ...]
# Fundo magenta vira transparente, a imagem cai para a grade de 96 px com paleta de 40 cores, a franja magenta
# da borda some, e o nome (ou nomes) entra em assets/sprites.json -> portraits. Precisa de Pillow.
import sys,json
from PIL import Image
def proc(src,dst,N=96,colors=40):
    im=Image.open(src).convert('RGB');W,H=im.size;px=im.load();mask=Image.new('L',(W,H),0);mk=mask.load()
    for y in range(H):
        for x in range(W):
            r,g,b=px[x,y];mk[x,y]=0 if (r>150 and b>150 and g<110 and abs(r-b)<90) else 255
    small=im.resize((N,N),Image.BOX);a=mask.resize((N,N),Image.BOX).point(lambda v:255 if v>140 else 0)
    out=small.quantize(colors=colors,method=Image.Quantize.MEDIANCUT,dither=Image.Dither.NONE).convert('RGBA');out.putalpha(a);p=out.load()
    for _ in range(2):
        kill=[(x,y) for y in range(N) for x in range(N) if p[x,y][3] and p[x,y][0]-p[x,y][1]>45 and p[x,y][2]-p[x,y][1]>45
              and any(not(0<=x+dx<N and 0<=y+dy<N) or p[x+dx,y+dy][3]==0 for dx,dy in((1,0),(-1,0),(0,1),(0,-1)))]
        for x,y in kill:p[x,y]=(0,0,0,0)
    out.save(dst,optimize=True)
if __name__=='__main__':
    src,dst,*names=sys.argv[1:];proc(src,dst)
    m=json.load(open('assets/sprites.json'));[m['portraits'].__setitem__(n,dst) for n in names]
    json.dump(m,open('assets/sprites.json','w'),ensure_ascii=False,indent=1)
