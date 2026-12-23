// batalha vista de cima: chão pintado pixel a pixel, água animada, objetos em pé, soldados, marcas, luz e clima
const BM=6; // casas de paisagem em volta do campo, para ele não acabar num vazio
let NZ=null;
function noiseMap(){if(NZ)return NZ;const n=256,o=new Float32Array(n*n),R=seeded(4211);let amp=1,tot=0; /* ruído contínuo (o) e ruído solto (w), 256x256, emendam nas bordas */
  for(const c of[4,8,16,32,64]){const g=Float32Array.from({length:c*c},R),s=n/c;
    for(let y=0;y<n;y++){const fy=y/s,iy=fy|0,ty=fy-iy,uy=ty*ty*(3-2*ty),r0=iy*c,r1=((iy+1)%c)*c;for(let x_=0;x_<n;x_++){const fx=x_/s,ix=fx|0,tx=fx-ix,ux=tx*tx*(3-2*tx),i1=(ix+1)%c,a=g[r0+ix],d=g[r1+ix];
      o[y*n+x_]+=amp*((a+(g[r0+i1]-a)*ux)*(1-uy)+(d+(g[r1+i1]-d)*ux)*uy)}}
    tot+=amp;amp*=.55}
  for(let i=0;i<o.length;i++)o[i]/=tot;return NZ={o,w:Float32Array.from({length:n*n},R)}}
const TXD={},texData=k=>{if(TXD[k]||!imgOk(GTEX[k]))return TXD[k];const[c,g]=mk(192,192);g.drawImage(GTEX[k],0,0);return TXD[k]=g.getImageData(0,0,192,192).data};
/* cores de cada bioma: terra da estrada, areia da margem, água funda, parede de barranco [clara, escura] */
const BCOL={ama:{road:[172,122,74],sand:[132,104,64],water:'#2c7d9c',wall:[[134,92,56],[74,48,32]]},ser:{road:[222,182,116],sand:[232,204,142],water:'#3f93bd',wall:[[206,134,80],[128,72,44]]},
  cer:{road:[204,138,88],sand:[214,180,120],water:'#3a8fc4',wall:[[190,120,74],[112,66,42]]},sud:{road:[196,152,96],sand:[214,190,132],water:'#3a8dcb',wall:[[150,132,112],[86,72,62]]},
  sul:{road:[190,150,98],sand:[206,188,136],water:'#3f92cf',wall:[[146,136,118],[84,76,66]]},mata:{road:[190,142,88],sand:[222,198,140],water:'#2f93b8',wall:[[158,112,72],[90,60,42]]},
  pampa:{road:[200,164,108],sand:[214,196,142],water:'#4597d2',wall:[[164,136,98],[98,76,54]]}};
const rgb3=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));
function extCells(T,bio){ /* letras do campo mais a paisagem em volta: rios e estradas continuam, o resto vira mata e campo */
  const cw=GW+2*BM,ch=GH+2*BM,X=[],fp=Math.min(.78,bio.f/26);
  for(let y=0;y<ch;y++){const r=[];for(let c=0;c<cw;c++){const gx=c-BM,gy=y-BM,ix=Math.max(0,Math.min(GW-1,gx)),iy=Math.max(0,Math.min(GH-1,gy)),t=T[iy][ix];
    r.push(gx==ix&&gy==iy?t:'wab'.includes(t)?'w':t=='r'&&gy==iy?'r':(hash(gx+90,gy+70)%97)/97<fp?'f':'g')}X.push(r)}return X}
const MKS=['wba','a','rbD','f','c','vQP','m','h','3']; // máscaras: água, vau, estrada, mata, canavial, chão batido, pedra, morro, alto do morro
function bake(T,bio,old,at){ /* fundo do campo com margem; at=[x,y]: refaz só em volta de uma casa que mudou */
  const cw=GW+2*BM,ch=GH+2*BM,bg=old||mk(cw*CS,ch*CS)[0],g=bg.getContext('2d'),X=extCells(T,bio),Lv=levels(T),
    M=MKS.map(k=>{const a=new Float32Array(cw*ch);for(let y=0;y<ch;y++)for(let c=0;c<cw;c++){const l=Lv[y-BM]?.[c-BM],t=X[y][c];a[y*cw+c]=k=='3'?(t=='h'&&l>2?1:0):k.includes(t)?1:0}return a}),
    fl=new Uint16Array(cw*ch);
  for(let y=0;y<ch;y++)for(let c=0;c<cw;c++){let v=0;for(let dy=-1;dy<=2;dy++)for(let dx=-1;dx<=1;dx++){const i=(y+dy)*cw+c+dx;if(c+dx<0||c+dx>=cw||y+dy<0||y+dy>=ch)continue;for(let k=0;k<9;k++)if(M[k][i])v|=1<<k}fl[y*cw+c]=v}
  const c0=at?Math.max(0,at[0]+BM-2):0,c1=at?Math.min(cw,at[0]+BM+3):cw,y0=at?Math.max(0,at[1]+BM-3):0,y1=at?Math.min(ch,at[1]+BM+3):ch,id=new ImageData((c1-c0)*CS,(y1-y0)*CS);
  groundPixels(id,c0,y0,c1,y1,M,fl,bio,cw,ch);g.putImageData(id,c0*CS,y0*CS);
  g.save();g.beginPath();g.rect(c0*CS,y0*CS,(c1-c0)*CS,(y1-y0)*CS);g.clip();g.translate(BM*CS,BM*CS);g.imageSmoothingEnabled=false;
  for(let y=y0;y<y1;y++)for(let c=c0;c<c1;c++)groundDetail(g,X,c-BM,y-BM,X[y][c],bio,Lv);
  bg.obs=buildObjs(T,bio,Lv);bg.obs.forEach(o=>{if(o.sh)softSh(g,o.x+o.sh*.18,o.y-1,o.sh,o.sh*.26)});
  const Wd=GW*CS,Hd=GH*CS,B_=BM*CS; /* paisagem de fora: árvores paradas e um escurecido que cresce para longe */
  if(objOk(bio.tree))for(let y=-BM;y<GH+BM;y++)for(let c=-BM;c<GW+BM;c++){if(c>=0&&y>=0&&c<GW&&y<GH||y==GH||X[y+BM][c+BM]!='f')continue;
    treeSpots(c,y,bio).forEach(([tx,ty,i,s,f])=>{softSh(g,tx+4,ty-1,17,5);objDraw(g,bio.tree,i,tx,ty,s,f)})}
  const sh=(gx0,gy0,gx1,gy1,x_,y_,w,h)=>{const q=g.createLinearGradient(gx0,gy0,gx1,gy1);q.addColorStop(0,'rgba(8,14,24,.34)');q.addColorStop(1,'rgba(8,14,24,.8)');g.fillStyle=q;g.fillRect(x_,y_,w,h)};
  g.save();g.beginPath();g.rect(-B_,-B_,Wd+2*B_,Hd+2*B_);g.rect(0,Hd,Wd,-Hd);g.clip('evenodd');
  sh(0,0,-B_,0,-B_,-B_,B_,Hd+2*B_);sh(Wd,0,Wd+B_,0,Wd,-B_,B_,Hd+2*B_);sh(0,0,0,-B_,0,-B_,Wd,B_);sh(0,Hd,0,Hd+B_,0,Hd,Wd,B_);g.restore();
  g.strokeStyle='rgba(255,246,214,.35)';g.lineWidth=1;g.strokeRect(-.5,-.5,Wd+1,Hd+1);g.restore();
  bg.wet=X.some(r=>r.some(t=>'wab'.includes(t)));bg.water=BCOL[bio.key].water;
  const[mc,mg]=mk(GW*6,GH*6);mg.fillStyle=bg.water;mg.fillRect(0,0,GW*6,GH*6);mg.imageSmoothingEnabled=true;mg.imageSmoothingQuality='high';mg.drawImage(bg,B_,B_,Wd,Hd,0,0,GW*6,GH*6); /* minimapa: o próprio chão reduzido, com mata e construções por cima */
  T.forEach((r,y)=>r.forEach((t,c)=>{const k={f:'rgba(24,74,34,.8)',m:'#77706a',v:'#efe2c0',Q:'#c0504a',W:'#b8ad98',T:'#ddd2bb',D:'#8a5a2b',c:'#9fc84a',b:'#8a5a2b'}[t];if(k){mg.fillStyle=k;mg.fillRect(c*6+(t=='v'||t=='Q'?1:0),y*6+(t=='v'||t=='Q'?1:0),t=='v'||t=='Q'?4:6,t=='v'||t=='Q'?4:6)}}));bg.mini=mc;
  return bg}
const rebake=(c,y)=>{B.L=null;B.th=null;bake(B.T,B.bio,B.bg,[c,y])};
const softSh=(g,X,Y,rx,ry)=>{g.fillStyle='rgba(8,18,26,.2)';g.beginPath();g.ellipse(X,Y,rx,ry,0,0,7);g.fill();g.beginPath();g.ellipse(X,Y,rx*.72,ry*.7,0,0,7);g.fill()};
function groundPixels(id,c0,y0,c1,y1,M,fl,bio,cw,ch){const p=id.data,IW=id.width,{o,w}=noiseMap(),tx=texData(bio.key),C=BCOL[bio.key],g0=rgb3(bio.g[0]),gd=rgb3(bio.gd),rock=bio.mc.map(rgb3),[wl,wd]=C.wall,O=BM*CS;
  let i0=0,fx=0,fy=0;const bl=m=>{const a=m[i0],b=m[i0+cw];return(a+(m[i0+1]-a)*fx)*(1-fy)+(b+(m[i0+cw+1]-b)*fx)*fy}, // valor suave da máscara no ponto (entre os centros das casas)
    at=(px_,py)=>{const n1=o[((py&255)<<8)|(px_&255)],n2=o[(((py+91)&255)<<8)|((px_+143)&255)],u=Math.max(0,Math.min(cw-1.001,(px_+O+(n1-.5)*46)/CS-.5)),v=Math.max(0,Math.min(ch-1.001,(py+O+(n2-.5)*46)/CS-.5)),iu=u|0,iv=v|0;i0=iv*cw+iu;fx=u-iu;fy=v-iv;if(iu>cw-2){i0--;fx=1}if(iv>ch-2){i0-=cw;fy=1}},
    hAt=(px_,py)=>{at(px_,py);return bl(M[7])>.5?bl(M[8])>.5?3:2:1};
  for(let cy=y0;cy<y1;cy++)for(let cx=c0;cx<c1;cx++){const f=fl[cy*cw+cx],hill=f&384;
    for(let qy=0;qy<CS;qy++)for(let qx=0;qx<CS;qx++){const X=(cx-BM)*CS+qx,Y=(cy-BM)*CS+qy;let L=1,g=Y,wall=0;
      if(hill)for(let l=3;l>1;l--){const e=(l-1)*STEPH;if(hAt(X,Y+e)>=l){L=l;g=Y+e;break}
        for(let d=1;d<=STEPH;d++)if(hAt(X,Y+e-d)>=l){wall=d;L=l;g=Y+e-d;break}if(wall)break}
      const wn=w[((g&255)<<8)|(X&255)],nn=o[(((g>>1)&255)<<8)|((X>>1)&255)];let r,gg,b,a=255,lum=1;
      if(wall){const k=wall/STEPH,cn=w[(((L*37)&255)<<8)|((X>>1)&255)],hang=2+(w[(9<<8)|(X&255)]*4.5|0); /* barranco: terra e pedra em colunas, capim caindo da borda, sombra no pé */
        if(wall<=hang){r=gd[0]*.82;gg=gd[1]*.82;b=gd[2]*.82;if(wall==hang)lum=.8}
        else{const q=Math.min(1,k*.75+(cn-.5)*.5);r=wl[0]+(wd[0]-wl[0])*q;gg=wl[1]+(wd[1]-wl[1])*q;b=wl[2]+(wd[2]-wl[2])*q;if(cn>.86)lum=.74;else if(wall%5==0)lum=.9;if(wall>STEPH-3)lum*=.78;lum*=.94+wn*.12}}
      else{if(tx){const ti=((((g%192)+192)%192)*192+((X%192)+192)%192)*4,m=.36;r=tx[ti]*(1-m)+g0[0]*m;gg=tx[ti+1]*(1-m)+g0[1]*m;b=tx[ti+2]*(1-m)+g0[2]*m}else{r=g0[0];gg=g0[1];b=g0[2];lum=.96+wn*.08}
        lum*=1.03+(nn-.5)*.5;if(((Math.floor(X/CS)+Math.floor(g/CS))&1))lum*=.968;else lum*=1.012; // manchas largas de luz; xadrez quase invisível para contar casas
        if(f&127){at(X,g);
          if(f&64){const v=bl(M[6]);if(v>.4+(wn-.5)*.16){const q=rock[wn>.5?0:1];r=r*.35+q[0]*.65;gg=gg*.35+q[1]*.65;b=b*.35+q[2]*.65;lum*=.9+nn*.2}}
          if(f&32){const v=bl(M[5]);if(v>.36+(wn-.5)*.22){const q=C.road;r=r*.3+q[0]*.7;gg=gg*.3+q[1]*.7;b=b*.3+q[2]*.7;if(wn>.965)lum*=1.14}}
          if(f&16){const v=bl(M[4]);if(v>.42+(wn-.5)*.12){const fu=g&7;r=132;gg=98;b=56;lum=(fu<2?.72:fu<4?.9:1.05)*(.94+wn*.12)}}
          if(f&8){const v=bl(M[3]);if(v>.34){const k=Math.min(.62,(v-.34)*2.4);r=r*(1-k)+20*k;gg=gg*(1-k)+58*k;b=b*(1-k)+30*k;if(wn>.93)lum*=1.3;else if(wn<.08)lum*=.7}}
          if(f&4){const v=bl(M[2]),t=.5+(wn-.5)*.13;if(v>t-.05&&v<=t)lum*=.8;else if(v>t){const q=C.road;r=q[0];gg=q[1];b=q[2];lum=.98+(nn-.5)*.34;if(v<t+.07)lum*=.84;if(wn>.975)lum*=1.2;else if(wn<.03)lum*=.76}}
          if(f&1){const v=bl(M[0]);if(v>.36&&v<=.5){const k=Math.min(1,(v-.36)*16),wt=v>.465?.76:1,q=C.sand;if(k>wn*.7){r=q[0]*wt;gg=q[1]*wt;b=q[2]*wt;lum=.96+(nn-.5)*.3;if(wn>.97)lum*=1.12}}
            else if(v>.5){const d=(v-.5)*2,ford=(f&2)?bl(M[1]):0;let near=0;at(X,g-7);if(bl(M[0])<.5)near=1;if(near){at(X,g-2);if(bl(M[0])<.5)near=2} /* água: furada (alfa) para a água animada aparecer por baixo */
              if(near==2){r=C.sand[0]*.5;gg=C.sand[1]*.46;b=C.sand[2]*.42;lum=1}
              else if(ford>.42+(wn-.5)*.2){r=176;gg=186;b=142;a=150;lum=.94+nn*.18;if(wn>.96){r=gg=b=236;a=190}}
              else if(d<.08+nn*.05){r=236;gg=248;b=250;a=wn>.8?70:205}
              else if(near){r=14;gg=52;b=74;a=120}
              else if(d<.34){r=132;gg=220;b=214;a=104}else if(d<.56){r=92;gg=188;b=214;a=54}else{r=gg=b=0;a=0}}}}
        if(L>1)lum*=L>2?1.16:1.08; // quanto mais alto, mais sol
        if(hill){if(L>1&&hAt(X,g+2)<L){lum*=1.22}else if(L>1&&hAt(X,g-2)<L)lum*=1.2;else if(L>1&&hAt(X-2,g)<L)lum*=1.14;else if(L>1&&hAt(X+2,g)<L)lum*=.8;
          if(L<3){if(hAt(X,g-6)>L)lum*=hAt(X,g-3)>L?.62:.76;else if(hAt(X-5,g-2)>L)lum*=.8}}}
      const k=((cy-y0)*CS+qy)*IW+(cx-c0)*CS+qx<<2;p[k]=r*lum;p[k+1]=gg*lum;p[k+2]=b*lum;p[k+3]=a}}}
function groundDetail(g,X,c,y,t,bio,Lv){ /* miudezas: capim, flores, pedrinhas, ponte, praça, escombros */
  const h=hash(c+40,y+40),x0=c*CS,y0=y*CS,inn=c>=0&&y>=0&&c<GW&&y<GH,e=inn&&t=='h'?((Lv[y]?.[c]||1)-1)*STEPH:0,q=(a,b,w,hh,col)=>{g.fillStyle=col;g.fillRect(x0+a,y0+b-e,w,hh)},k=bio.key;
  const tuft=(a,b)=>{q(a,b+2,1,3,bio.gd);q(a+1,b,1,5,bio.gl);q(a+2,b+1,1,4,bio.gd);q(a+3,b+3,1,2,bio.gl)};
  if(t=='g'||t=='h'){for(let i=0;i<3+h%3;i++){const v=hash(c*7+i+50,y*13+i+50);tuft(3+v%40,4+(v>>>6)%38)}
    if(h%4==0){const v=h>>>5,a=6+v%32,b=8+(v>>>5)%28,col=k=='ser'?['#f6e6c0','#e0b84a']:[['#fff','#ffd23f'],['#ff8fa3','#fff'],['#c9a0ff','#fff3b0'],['#ffd23f','#c0701a']][(v>>>9)%4]; /* moita de flores */
      for(let i=0;i<4;i++){const u=hash(v+i,i*7),fx=a+u%9,fy=b+(u>>>4)%7;q(fx,fy+1,1,3,bio.gd);q(fx-1,fy,3,1,col[0]);q(fx,fy-1,1,3,col[0]);q(fx,fy,1,1,col[1])}}
    if(h%7==3){const a=8+(h>>>4)%28,b=10+(h>>>9)%26;q(a,b+3,7,2,'rgba(0,0,0,.22)');q(a,b,6,4,'#8d877b');q(a+1,b-1,4,1,'#b9b3a6');q(a+1,b,2,1,'#d3cdc0');q(a+4,b+2,2,2,'#6d675d')}
    if(!inn&&objOk('moita')&&h%9==1){const i=k=='ser'?3:k=='cer'||k=='pampa'?(h&16?3:0):k=='ama'?(h&16?2:8):(h>>>4)%3;objDraw(g,'moita',i,x0+14+(h>>>6)%20,y0+22+(h>>>10)%18-e,.72,!!(h&64))}}
  if(t=='r'){for(let i=0;i<3;i++){const v=hash(c*5+i+50,y*3+i+50),a=6+v%36,b=14+(v>>>4)%20;q(a,b,2,1,'rgba(255,240,204,.5)');q(a,b+1,2,1,'rgba(70,40,16,.35)')}}
  if(t=='P'){for(let r=0;r<4;r++)for(let i=0;i<4;i++){const v=hash(c*4+i,y*4+r)%3,a=2+i*11,b=2+r*11;q(a,b,10,10,['#cfc3a6','#c4b798','#d8cdb2'][v]);q(a,b,10,1,'#ece2c8');q(a,b,1,10,'#e2d7bc');q(a,b+9,10,1,'#9c8f72')}}
  if(t=='a'){[[8,10],[24,18],[36,8],[14,30],[32,34],[4,22]].forEach(([a,b],i)=>{const v=hash(c+i,y*3)%5;q(a+v,b+3,8,2,'rgba(16,52,72,.4)');q(a+v,b,7,4,'#8f8b80');q(a+v+1,b-1,5,1,'#b7b2a5');q(a+v+1,b,3,1,'#dcd8cc')})}
  if(t=='b'){const v=c>0&&'wab'.includes(X[y+BM][c-1+BM]),z=c<GW-1&&'wab'.includes(X[y+BM][c+1+BM]),L=v?0:-9,R=z?CS:CS+9; /* ponte de tábuas com guarda-corpo */
    q(L,44,R-L,5,'rgba(8,36,56,.42)');q(L,9,R-L,34,'#7a5028');for(let a=L;a<R;a+=6){const u=hash(a+c*48,y)%3;q(a,10,5,32,['#a87842','#9a6c3a','#b5854c'][u]);q(a,10,5,1,'#d0a468');q(a,41,5,1,'#5e3c1c');if(u==1)q(a+2,18+(u*7),1,9,'#7d5429')}
    q(L,6,R-L,4,'#8a5a2b');q(L,6,R-L,1,'#c99a5c');q(L,41,R-L,5,'#8a5a2b');q(L,41,R-L,1,'#c99a5c');q(L,45,R-L,1,'#4a2c17');
    for(let a=L+2;a<R;a+=14){q(a,1,4,9,'#6b4524');q(a,1,4,1,'#c99a5c');q(a,36,4,12,'#6b4524');q(a,36,4,1,'#c99a5c')}}
  if(t=='R'){q(4,34,42,10,'rgba(20,14,10,.28)');[[4,14,15,10],[20,8,17,12],[34,18,11,9],[8,27,18,12],[27,29,16,12],[1,24,8,8],[18,20,10,8]].forEach(([a,b,w,hh],i)=>{q(a,b,w,hh,'#8d8272');q(a,b,w,2,'#c9bea8');q(a,b,2,hh,'#ada28e');q(a+w-2,b,2,hh,'#655c4e');q(a,b+hh-2,w,2,'#5a5144')})}
  if(t=='K'){q(2,30,44,12,'rgba(20,14,10,.3)');for(let i=0;i<5;i++){q(2+i*9,8,9,7,'#c8b07c');q(2+i*9,8,9,2,'#e6d3a2');q(2+i*9,13,9,2,'#8f7848')}}
}
const TMIX={jungle:[0,4,1,4,3,2,4,5],round:[0,5,3,0,5,4,0,1,5,0,2],twist:[0,2,1,5,2,0,3,4],pine:[0,1,4,2,0,1,3,4]}; // quanto cada árvore aparece na mata
const treeSpots=(c,y,bio)=>{const h=hash(c+31,y+17),k=bio.tree,mx=TMIX[k]||GOBJ[k].rs.map((_,i)=>i),n=mx.length,s=k=='jungle'?.86:k=='pine'?.8:k=='round'?.84:.9,j=i=>(hash(c*3+i+9,y*5+i+9)%9)-4; /* árvores da casa: posição do pé, qual recorte, tamanho, espelho */
  return[[c*CS+13+j(1),y*CS+20+j(2),mx[h%n],s,!!(h&8)],[c*CS+36+j(3),y*CS+33+j(4)*.6,mx[(h>>>3)%n],s*.95,!!(h&64)],...(k!='cactus'&&h%3==0?[[c*CS+11+j(5),y*CS+44,mx[(h>>>5)%n],s*.7,!!(h&16)]]:[])]};
function buildObjs(T,bio,Lv){const L=[],k=bio.key,mato=k=='ama'||k=='mata',mesa=k=='cer'||k=='ser',add=(o,i,x_,y_,s,fl,ex)=>{const r=GOBJ[o]?.rs[i%GOBJ[o].rs.length];if(r)L.push({k:o,i:i%GOBJ[o].rs.length,x:Math.round(x_),y:Math.round(y_),s,fl,w:r[2]*s,h:r[3]*s,e:0,...ex})}; // tudo que fica em pé, com a base em (x,y)
  T.forEach((row,y)=>row.forEach((t,c)=>{const h=hash(c,y),X=c*CS,Y=y*CS,cx=X+CS/2;
    if(t=='f'&&objOk(bio.tree))treeSpots(c,y,bio).forEach(([tx,ty,i,s,f],n)=>add(bio.tree,i,tx,ty,s,f,{sh:15*s,sw:bio.tree=='cactus'?0:1,c,gy:y,ph:h%60/10+n}));
    if(t=='f'&&objOk('moita')&&h%3==1)add('moita',mato?(h&32?2:0):k=='ser'?3:h&32?1:0,X+38,Y+46,.62,!!(h&4),{c,gy:y});
    if(t=='g'&&h%9==1&&objOk('moita')){const i=k=='ser'?3:k=='cer'||k=='pampa'?(h&16?3:0):k=='ama'?(h&16?2:8):(h>>>4)%3;add('moita',i,X+14+(h>>>6)%20,Y+20+(h>>>10)%14,.72,!!(h&64),{sh:9,sw:1,c,gy:y,ph:h%60/10})}
    if(t=='m'){const i=mato?(h%3?1:2):mesa&&h%2?3:h%5==0?2:h%2;add('rock',i,cx+(h%5-2),Y+45,mesa&&i==3?1.02:1.1,!!(h&4),{sh:25,c,gy:y});if(h%4==1&&objOk('moita'))add('moita',4,X+8+(h>>>4)%30,Y+47,.8,false,{c,gy:y})}
    if(t=='h'&&h%5==0&&objOk('moita'))add('moita',h&16?4:5,X+10+(h>>>5)%26,Y+22,.8,!!(h&64),{e:(Lv[y][c]-1)*STEPH,c,gy:y});
    if(t=='v'){const wat=[[1,0],[-1,0],[0,1],[0,-1]].some(([a,b])=>'wa'.includes(T[y+b]?.[c+a]||'-')),ama=k=='ama';
      if(h%6==0)add('predio',0,cx,Y+33,.82,false,{sh:22,c,gy:y});else if(wat&&ama)add('predio',4,cx,Y+38,.84,!!(h&8),{sh:20,c,gy:y});else if(ama&&h%2||k=='ser'&&h%3==0)add('predio',3,cx,Y+36,.8,!!(h&8),{sh:24,c,gy:y,smoke:1});
      else add('casas',h>>>4,cx,Y+36,.88,!!(h&8),{sh:24,c,gy:y,smoke:h%2});
      if(objOk('campo')&&h%4<2)add('campo',[1,2,3,7][(h>>>7)%4],X+(h&2?8:42),Y+45,.6,false,{sh:7,c,gy:y})}
    if(t=='Q'){add('predio',1,cx,Y+36,.9,false,{sh:26,c,gy:y});add('campo',2,X+42,Y+45,.6,false,{sh:7,c,gy:y})}
    if(t=='c')for(let n=0;n<2;n++)L.push({cane:1,x:cx,y:Y+22+n*24,w:CS,h:36,e:0,c,gy:y,ph:h%60/10+n,v:(h>>n)%2});
    if('WDTLK'.includes(t))L.push({wall:t,x:cx,y:Y+CS-1,w:CS,h:CS+ELEV[t],e:0,c,gy:y,n:'WDTLR'.includes(T[y-1]?.[c]||'-'),s_:'WDTL'.includes(T[y+1]?.[c]||'-')})}));
  if(objOk('campo'))[[A0()-3,1],...(T.some(r=>r.includes('W'))?[]:[[GW-1-A0()+3,0]])].forEach(([c,L_])=>{[[-2,0],[2,1],[0,5],[-3,2],[3,3]].forEach(([dy,i],n)=>{const gy=(GH>>1)+dy*2,gx=c+(n%2?(L_?-1:1):0);if(T[gy]?.[gx]=='g')add('campo',i,gx*CS+24,gy*CS+38,i?.7:.95,!L_,{sh:i?9:20,c:gx,gy,fire:i==5})})}); /* acampamento de cada lado, atrás das linhas */
  return L.sort((a,b)=>a.y-b.y)}
/* construções da muralha desenhadas em código: topo com ameias e face de pedra */
const WSP={};
function wallSprite(o){const key=[o.wall,o.n?1:0,o.s_?1:0].join('');if(WSP[key])return WSP[key];const E=ELEV[o.wall],P=6,[c,g]=mk(CS+P*2,CS+E+P*2),q=(a,b,w,h,col)=>{g.fillStyle=col;g.fillRect(a+P,b+P,w,h)},t=o.wall;
  const stones=(y0,h)=>{q(0,y0,CS,h,'#8a7f6c');for(let r=0;r*6<h;r++)for(let k=-1;k<5;k++){const a=k*12+(r%2)*6,x0=Math.max(0,a),x1=Math.min(CS,a+11),v=hash(k+r*5,r)%3;if(x1>x0){const hh=Math.min(5,h-r*6);q(x0,y0+r*6,x1-x0,hh,['#a69a85','#9a8e79','#b2a690'][v]);q(x0,y0+r*6,x1-x0,1,'#cbbfa8')}}q(0,y0+h-3,CS,3,'rgba(30,20,12,.35)')};
  if(t=='K'){ /* bateria: canhão grande sobre plataforma */q(4,16,40,30,'#8f8470');q(4,16,40,2,'#cbbfa8');stones(38,14);q(12,20,22,9,'#2b2b33');q(12,20,22,2,'#6b6b78');q(30,18,14,12,'#2b2b33');q(42,19,4,10,'#14141a');q(12,28,8,9,'#5a3a1c');q(26,28,8,9,'#5a3a1c');q(14,30,4,4,'#8a5a2b');q(28,30,4,4,'#8a5a2b');return WSP[key]=c}
  if(!o.s_||t=='T')stones(CS,E);const top=t=='T'?['#b8ad98','#a99d87']:['#b0a48e','#a2967f'];
  q(0,0,CS,CS,top[0]);for(let r=0;r<4;r++)for(let k=0;k<4;k++){const v=hash(k,r*3+E)%3;q(k*12,r*12,11,11,v?top[1]:'#c0b5a0');q(k*12,r*12,11,1,'#cfc4ae')} // piso de pedra
  const mer=(a,b,w,h)=>{q(a,b+3,w,h,'#6d6353');q(a,b,w,h,'#c9bea8');q(a,b,w,2,'#ece3cf');q(a+w-2,b,2,h,'#958a75')};
  if(t=='T'){for(let k=0;k<4;k++)mer(k*13,-4,9,8);for(let k=0;k<3;k++){mer(-3,8+k*14,8,9);mer(CS-5,8+k*14,8,9)}for(let k=0;k<4;k++)mer(k*13,CS-6,9,8);q(14,12,20,20,'#6b4524');q(15,13,18,18,'#8a5a2b');for(let k=0;k<4;k++)q(15,13+k*5,18,1,'#5a3a1c');q(9,CS+8,5,9,'#22140c');q(34,CS+8,5,9,'#22140c')}
  else{for(let k=0;k<4;k++){mer(-2,k*12+1,8,8);mer(CS-6,k*12+1,8,8)}
    if(t=='D'){q(5,-2,CS-10,CS+4,'#7a2a1f');for(let r=0;r<9;r++){q(5,r*5.5-2|0,CS-10,3,r%2?'#b3503a':'#c25c42');q(5,(r*5.5-2|0)+3,CS-10,1,'#7a2a1f')}q(21,-2,6,CS+4,'#d88360');q(21,-2,2,CS+4,'#eeb090');q(5,-2,2,CS+4,'#d88360'); /* portão: casa de guarda com telhado de telha */
      q(8,CS-9,32,9,'#3a2413');for(let k=0;k<6;k++)q(9+k*5,CS-8,4,8,'#8a5a2b');q(9,CS-5,30,1,'#2b2b33')}
    if(t=='L'){for(let k=0;k<9;k++){q(-4,6+k*6,14,2,'#e0b478');q(-4,8+k*6,14,1,'#5a3a1c')}q(-5,2,3,CS+E-4,'#8a5a2b');q(8,2,3,CS+E-4,'#8a5a2b');q(-5,2,1,CS+E-4,'#c99a5c');q(8,2,1,CS+E-4,'#c99a5c')}}
  return WSP[key]=c}
let CNS=null;
function caneSprite(v){CNS=CNS||[0,1].map(z=>{const[c,g]=mk(CS+8,40);for(let i=0;i<13;i++){const u=hash(i+z*20,7),a=3+i*3.6+(u%3),h=24+u%11,G=['#7fae34','#94c23f','#6b9a2a'][u%3];g.fillStyle=G;g.fillRect(a,40-h,2,h);g.fillStyle='#4f7a1e';for(let k=6;k<h;k+=7)g.fillRect(a,40-k,2,1);g.fillStyle=u&8?'#b8dc5c':'#a6d04c';g.fillRect(a-3,40-h+2,3,1);g.fillRect(a-4,40-h+3,2,1);g.fillRect(a+2,40-h,3,1);g.fillRect(a+4,40-h+1,3,1);g.fillRect(a+1,40-h-3<0?0:40-h-3,1,4);if(u%4==0){g.fillStyle='#e8dcb8';g.fillRect(a,Math.max(0,40-h-4),2,4)}}return c});return CNS[v]}

/* água animada: cor do bioma, manchas fundas e fios de luz que deslizam */
const WTX={};
function waterTex(col){if(WTX[col])return WTX[col];const{o}=noiseMap(),n=256,[a,ag]=mk(n,n),[b,bg_]=mk(n,n),A=new ImageData(n,n),L=new ImageData(n,n);
  for(let y=0;y<n;y++)for(let c=0;c<n;c++){const i=(y*n+c)*4,v=o[((y*2)&255)*n+c],u=o[((y*2+60)&255)*n+((c+90)&255)];
    A.data[i]=6;A.data[i+1]=36;A.data[i+2]=70;A.data[i+3]=v>.56?70:v>.52?36:0;
    const r=Math.abs(u-.5);L.data[i]=226;L.data[i+1]=248;L.data[i+2]=255;L.data[i+3]=r<.006?170:r<.014?70:u>.66?26:0}
  ag.putImageData(A,0,0);bg_.putImageData(L,0,0);return WTX[col]=[a,b]}
function waterDraw(X,Y,W,H,now){const col=B.bg.water,[d,l]=waterTex(col),pat=(im,dx,dy)=>{const p=x.createPattern(im,'repeat');p.setTransform(new DOMMatrix([1,0,0,1,dx,dy]));x.fillStyle=p;x.fillRect(X,Y,W,H)},t=CFG.q?now/130|0:0;
  x.fillStyle=col;x.fillRect(X,Y,W,H);pat(d,(t*.35|0)%256,(t*.2|0)%256);pat(l,(t*.8|0)%256,(Math.sin(t*.09)*5|0));x.globalAlpha=.55;pat(l,(-t*.5|0)%256+70,120+(Math.sin(t*.07+2)*6|0));x.globalAlpha=1}
let CLD=null;
function cloudTex(){if(CLD)return CLD;const{o}=noiseMap(),n=256,[c,g]=mk(n,n),D=new ImageData(n,n);for(let i=0;i<n*n;i++){D.data[i*4]=10;D.data[i*4+1]=20;D.data[i*4+2]=44;D.data[i*4+3]=Math.max(0,Math.min(1,(o[i]-.55)*9))*255}g.putImageData(D,0,0);return CLD=c}
/* casas marcadas: lavagem de cor, filete fino e cantoneiras; cantos chanfrados como os da interface */
const oct=(g,X,Y,w,h,c)=>{g.beginPath();g.moveTo(X+c,Y);g.lineTo(X+w-c,Y);g.lineTo(X+w,Y+c);g.lineTo(X+w,Y+h-c);g.lineTo(X+w-c,Y+h);g.lineTo(X+c,Y+h);g.lineTo(X,Y+h-c);g.lineTo(X,Y+c);g.closePath()};
const MRK={};
function markTile(k){if(MRK[k])return MRK[k];const[f,e]={mv:['38,112,176','#bfe0f2'],at:['178,44,36','#f7bda9'],pk:['196,118,40','#f3d3a0'],zn:['30,122,150','#bfe9ea'],tg:['196,34,26','#ffe3d6'],gr:['190,150,50','#f7e7b0']}[k],[c,g]=mk(CS,CS),n=CS-1;
  const w=g.createRadialGradient(CS/2,CS/2,CS*.1,CS/2,CS/2,CS*.7);w.addColorStop(0,`rgba(${f},.4)`);w.addColorStop(1,`rgba(${f},.78)`);oct(g,1,1,CS-2,CS-2,4);g.fillStyle=w;g.fill();
  g.strokeStyle='rgba(17,18,14,.45)';g.lineWidth=1;oct(g,.5,.5,CS-1,CS-1,4);g.stroke();g.globalAlpha=.55;g.strokeStyle=e;oct(g,2.5,2.5,CS-5,CS-5,4);g.stroke();g.globalAlpha=1;g.lineWidth=2;
  for(const[a,b]of[[0,0],[1,0],[0,1],[1,1]]){const q=(t,o)=>t?n-o:o+1;g.beginPath();g.moveTo(q(a,13),q(b,2.5));g.lineTo(q(a,6),q(b,2.5));g.lineTo(q(a,2.5),q(b,6));g.lineTo(q(a,2.5),q(b,13));g.stroke()}return MRK[k]=c}
const cY=(gx,gy)=>gy*CS-cellE(gx,gy); // topo desenhado da casa
function animXY(u,now){const an=u.anim;if(!an)return[u.x,u.y,0,null]; /* posição na casa durante a marcha, com saída e chegada suaves e um balanço leve a cada passo */
  const L=an.pts.length-1,g=L>0?(now-an.start)/((an.step||STEP)*L):1;if(g>=1){u.anim=null;return[u.x,u.y,0,null]}
  const pos=L*(g*.5+.5*g*g*(3-2*g)),i=Math.min(L-1,Math.floor(pos)),[a,b]=an.pts[i],[c,d]=an.pts[i+1],fr=pos-i;
  return[a+(c-a)*fr,b+(d-b)*fr,Math.abs(Math.sin(pos*Math.PI*2))*2.5,c>a?1:c<a?-1:null]}
const uE=(vx,vy)=>{const ax=Math.floor(vx+1e-6),ay=Math.floor(vy+1e-6),fx=vx-ax,fy=vy-ay,e0=cellE(ax,ay);if(fx<.01&&fy<.01)return e0; /* chão sob a unidade em marcha: sobe e desce o degrau com um pulinho */
  const hz=fx>=.01,e1=hz?cellE(ax+1,ay):cellE(ax,ay+1),t=hz?fx:fy,k=Math.min(1,Math.max(0,(t-.25)/.5));return e0+(e1-e0)*k*k*(3-2*k)+(Math.abs(e1-e0)>2?Math.sin(Math.PI*t)*8:0)};
const teamC=u=>u.side==B.ps?['#2f7bea','#bfe0ff']:['#d63a2c','#ffc6b6'];
function drawUnit(u,now,mode=0){ // mode 0: corpo; 1: silhueta clara por cima (atrás de casa, muralha ou mata); 2: vida, moral e selos
  const an=u.anim,[vx,vy,hop,f0]=animXY(u,now),lu=u.lunge&&u.lunge.until>now,face=f0??((lu&&u.lunge.dx)||facing(u)),f=u.side?B.was:B.af,mine=u.side==B.ps,
    k=lu?Math.sin(Math.PI*(1-(u.lunge.until-now)/180))*14:0, /* avanço do golpe: vai e volta em curva */
    hurt=u.hurtT&&now-u.hurtT<260?Math.round(Math.sin((now-u.hurtT)/22)*2.4*(1-(now-u.hurtT)/260)):0,
    X=vx*CS+CS/2+(k&&u.lunge.dx*k)+hurt,Y=vy*CS+CS-7+(k&&u.lunge.dy*k)-uE(vx,vy),
    st=u.hp<=0?['queda',now-u.dead+200]:u.atkT&&now-u.atkT<animLen(u,'golpe')?['golpe',now-u.atkT]:an?['andar',now-an.start]:u.hurtT&&now-u.hurtT<animLen(u,'dano')?['dano',now-u.hurtT]:['parado',u.done?0:now+u.ph*1000]; // animação pela etiqueta
  if(mode==2)return unitBadge(u,now,X,Y,hop,f,mine);
  const sp=sprite(u,f,mine,animFr(u,st[0],st[1],k?4:an?2+Math.floor(now/110)%2:u.done?0:Math.floor(now/420+u.ph)%2));
  if(mode==0){
    if(an&&now-(u.dust||0)>90){u.dust=now;const tl=B.T[Math.round(vy)]?.[Math.round(vx)],wet=tl=='w'||tl=='a';puff(vx*CS+CS/2,vy*CS+CS-8,wet?'rgba(170,220,255,A)':'rgba(214,190,140,A)',wet?4:2,wet?70:30)} // poeira ou respingo
    if(u.hp>0){const[c1,c2]=teamC(u),can=mine&&!u.done&&!B.busy,p=can?(Math.sin(now/300+u.ph*3)+1)/2:0,tx=vx*CS+5,ty=vy*CS+6-uE(vx,vy),s=CS-10; /* chão da unidade: casa chanfrada na cor do lado */
      if(!an){x.globalAlpha=u.done&&mine?.3:.62;x.fillStyle=c1;oct(x,tx,ty,s,s,5);x.fill();x.globalAlpha=u.done&&mine?.35:.75+.25*p;x.strokeStyle=c2;x.lineWidth=1.2+p*.8;oct(x,tx+.5,ty+.5,s-1,s-1,5);x.stroke();x.globalAlpha=1}}
    const sw=(CL(u.type)=='cav'||u.type=='art'?19:13)-hop*.6;x.fillStyle='rgba(8,14,26,.38)';x.beginPath();x.ellipse(X-hurt,vy*CS+CS-11-uE(vx,vy)+(k&&u.lunge.dy*k),sw,4.6,0,0,7);x.fill()}
  const ql=animLen(u,'queda'),dead=u.hp<=0?Math.max(0,(now-u.dead-(ql?ql-200:0))/450):0;x.save();x.globalAlpha=(mode==1?.4:1)*(u.hp<=0?Math.max(0,1-dead):1);
  if(u.done&&!an&&u.hp>0&&mine&&!B.busy)x.filter='saturate(.25) brightness(.8)'; // já agiu
  x.translate(Math.round(X*2)/2,Math.round((Y+3-hop+(ql?0:dead*14))*2)/2);if(face<0)x.scale(-1,1);
  x.drawImage(sp,-39,-74,78,72);
  if(u.flash>now&&mode==0){x.globalCompositeOperation='lighter';x.drawImage(sp,-39,-74,78,72);x.drawImage(sp,-39,-74,78,72)}
  x.restore()}
function unitBadge(u,now,X,Y,hop,f,mine){ /* no pé da casa: placa com as tropas, barra de vida em gomos e fio de moral */
  const hY=Y-4,fr=Math.max(0,Math.min(1,u.hp/u.max)),bw=28,bx=Math.round(X-13),by=Math.round(hY),col=mine?'#4fa3ff':'#f2503c',dk=mine?'#17446b':'#6f1f18',m=Math.max(0,u.mor??100)/100;
  x.fillStyle='#11120e';x.fillRect(bx-2,by+2,bw+5,8);x.fillStyle='#5b5f49';x.fillRect(bx+1,by+4,bw,3);x.fillStyle=fr>.35?col:'#ffb02e';x.fillRect(bx+1,by+4,Math.max(1,Math.round(bw*fr)),3);x.fillStyle='rgba(255,255,255,.45)';x.fillRect(bx+1,by+4,Math.max(1,Math.round(bw*fr)),1);
  x.fillStyle='#10131f';for(let i=1;i<4;i++)x.fillRect(bx+1+i*7,by+4,1,3);
  x.fillStyle=m>.5?'#e6d28a':m>.3?'#f0963c':'#e8483a';x.fillRect(bx+1,by+8,Math.round(bw*m),1);
  const q=bx-13;[['#11120e',10.5],[u.ld?'#f0cf62':'#dfe6d8',9.3],[dk,7.9]].forEach(([c,r])=>{x.fillStyle=c;oct(x,q+7-r,by+6-r,r*2,r*2,r*.55);x.fill()}); /* comandante: placa de borda dourada */
  x.font=`700 ${u.hp>9?10.5:12}px ${FNU}`;x.textAlign='center';x.textBaseline='middle';x.fillStyle='#fff';x.fillText(u.hp,q+7,by+6.5);x.textBaseline='top';
  if(u.ld){const c=q+7,t=Y-38;x.fillStyle='#10131f';x.beginPath();x.moveTo(c-8,t-1);x.lineTo(c-3,t+2);x.lineTo(c,t-3);x.lineTo(c+3,t+2);x.lineTo(c+8,t-1);x.lineTo(c+6,t+7);x.lineTo(c-6,t+7);x.fill();x.fillStyle='#ffd257';x.beginPath();x.moveTo(c-6,t+1);x.lineTo(c-3,t+3.5);x.lineTo(c,t-1);x.lineTo(c+3,t+3.5);x.lineTo(c+6,t+1);x.lineTo(c+5,t+6);x.lineTo(c-5,t+6);x.fill()} // coroa do comandante
  for(let i=0;i<u.lv;i++){x.fillStyle='#10131f';x.fillRect(bx+bw-3-i*7,by-4,7,5);x.fillStyle='#ffd257';x.fillRect(bx+bw-2-i*7,by-3,5,1);x.fillRect(bx+bw-1-i*7,by-2,3,1);x.fillRect(bx+bw-i*7,by-1,1,1)} // divisas de nível
  if(u.el){x.fillStyle='#10131f';x.fillRect(bx+bw+4,by+2,8,8);x.fillStyle='#ffd257';x.fillRect(bx+bw+5,by+3,6,6);x.fillStyle='#a86a14';x.fillRect(bx+bw+7,by+5,2,2)}
  if(u.flee){const fx=X+14,fy=Y-44,w=Math.round(Math.sin(now/180));x.fillStyle='#3a2413';x.fillRect(fx,fy,2,20);x.fillStyle='#10131f';x.fillRect(fx+2,fy-1+w,13,9);x.fillStyle='#f6f2e6';x.fillRect(fx+2,fy+w,12,7)}} // bandeira branca: em fuga
function objPaint(o,now,a){const g=GOBJ[o.k],[sx,sy,w,h]=g.rs[o.i],W=Math.round(w*o.s),H=Math.round(h*o.s),X=Math.round(o.x-W/2),Y=Math.round(o.y-H-o.e),dx=o.sw&&CFG.q?Math.round(Math.sin(now/700+o.ph)*1.2+Math.sin(now/1900+o.x*.01)*.9):0; /* objeto em pé: o tronco fica parado, a copa balança */
  x.globalAlpha=a;x.save();if(o.fl){x.translate(o.x*2,0);x.scale(-1,1)}
  if(dx){const c=Math.round(h*.62),C=Math.round(H*.62),d=o.fl?-dx:dx;x.drawImage(g.im,sx,sy+c,w,h-c,X,Y+C,W,H-C);x.drawImage(g.im,sx,sy,w,c+1,X+d,Y,W,C+1)}else x.drawImage(g.im,sx,sy,w,h,X,Y,W,H);x.restore();x.globalAlpha=1;
  if(o.smoke&&CFG.q&&B.wx!='rain')for(let i=0;i<4;i++){const p=((now/2600+i/4+o.x*.013)%1),s=2+p*5|0;x.fillStyle=`rgba(232,232,240,${.42*(1-p)})`;x.fillRect(o.x+W*.22+Math.sin(p*5+i)*4+p*10|0,Y-2-p*26|0,s,s)} // chaminé
  if(o.fire){const t=now/90|0;for(let i=0;i<5;i++){const v=hash(i,t)%7;x.fillStyle=['#ffd23f','#ff8a1e','#fff3b0','#ff5a1e','#ffb02e'][i];x.fillRect(o.x-4+i*2-1|0,o.y-9-v,2,3+v)}}}
const flagDraw=(X,Y,col,now,w=13,h=9,pole=24)=>{x.fillStyle='#1c120c';x.fillRect(X-1,Y,3,pole);x.fillStyle='#8a5a2b';x.fillRect(X,Y,1,pole);for(let i=0;i<w;i++){const d=Math.round(Math.sin(now/170-i*.55+X)*i/w*2);x.fillStyle='#1c120c';x.fillRect(X+2+i,Y+d,1,h+2);x.fillStyle=col;x.fillRect(X+2+i,Y+1+d,1,h);x.fillStyle='rgba(255,255,255,.28)';x.fillRect(X+2+i,Y+1+d,1,2)}}; // bandeira ao vento, coluna por coluna
const sideC=sd=>`hsl(${hue(sd?B.was:B.af)},74%,48%)`;
function shadeDraw(now,X,Y,W,H){ /* noite e neblina: escuro macio, com clarões nas tropas, fogueiras e casas */
  const sr=sight(),nt=B.night||turn%4==3;if(!sr&&!nt)return;const cw=(GW+2*BM)*2,ch=(GH+2*BM)*2;if(!B.shd||B.shd.width!=cw)B.shd=mk(cw,ch)[0];const g=B.shd.getContext('2d'),D=g.createImageData(cw,ch),
    base=nt?(sr?.72:.46):.5,col=nt?[6,10,40]:[12,20,30],L=[];B.units.forEach(u=>{if(u.hp>0&&(u.side==B.ps||!sr&&seen(u))){const[a,b]=animXY(u,now);L.push([a+.5,b+.5,sr?sr+.6:2.4,1])}});
  if(nt)B.bg.obs.forEach(o=>{if(o.fire)L.push([o.x/CS,o.y/CS-.3,2.6+Math.sin(now/90+o.x)*.12,1]);else if(o.smoke||o.k=='predio')L.push([o.x/CS,o.y/CS-.4,1.5,.7])});
  for(let j=0;j<ch;j++)for(let i=0;i<cw;i++){const px_=i/2-BM+.25,py=j/2-BM+.25;let k=0;for(const l of L){const dx=Math.abs(px_-l[0]),dy=Math.abs(py-l[1]);if(dx>l[2]||dy>l[2])continue;const d=sr?dx+dy:Math.hypot(dx,dy);const v=l[3]*Math.min(1,Math.max(0,(l[2]-d)/(sr?.8:l[2]*.8)));if(v>k)k=v}
    const q=(j*cw+i)*4;D.data[q]=col[0];D.data[q+1]=col[1];D.data[q+2]=col[2];D.data[q+3]=base*(1-k*(sr?.92:.8))*255}
  g.putImageData(D,0,0);x.imageSmoothingEnabled=true;x.imageSmoothingQuality='high';x.drawImage(B.shd,-BM*CS,-BM*CS,(GW+2*BM)*CS,(GH+2*BM)*CS);x.imageSmoothingEnabled=false;
  if(nt&&CFG.q){x.globalCompositeOperation='lighter';L.forEach(([a,b,r,s],i)=>{if(s==1&&i<alive(B.ps).length+alive(1-B.ps).length&&!B.bg.obs.some(o=>o.fire&&Math.abs(o.x/CS-a)<.1))return;const q=x.createRadialGradient(a*CS,b*CS,2,a*CS,b*CS,r*CS*.8);q.addColorStop(0,'rgba(255,170,70,.34)');q.addColorStop(1,'rgba(255,120,30,0)');x.fillStyle=q;x.fillRect((a-r)*CS,(b-r)*CS,2*r*CS,2*r*CS)});x.globalCompositeOperation='source-over';
    for(let i=0;i<26;i++){const p=(now/4200+i*.37)%1,fx=((hash(i,3)%1000)/1000*GW+Math.sin(now/1300+i)*.6)*CS,fy=((hash(i,8)%1000)/1000*GH-Math.sin(p*6)*.4)*CS,a=Math.max(0,Math.sin(p*Math.PI*2));if(fx<X||fx>X+W||fy<Y||fy>Y+H||!a)continue;x.fillStyle=`rgba(214,255,120,${a*.9})`;x.fillRect(fx|0,fy|0,2,2);x.fillStyle=`rgba(180,255,90,${a*.18})`;x.fillRect((fx|0)-3,(fy|0)-3,8,8)}}} // vaga-lumes
function reachSets(s){const R=!s.moved&&!B.prep?reach(s):[],base=R.length?R:[[s.x,s.y]],mv=new Set(base.map(c=>c[0]+','+c[1])),rg=rgOf(s),at=new Set,mn=s.type=='art'?2:1; /* onde ela anda e o que pode atacar depois de andar */
  base.forEach(([cx,cy])=>{for(let dx=-rg;dx<=rg;dx++)for(let dy=-rg+Math.abs(dx);dy<=rg-Math.abs(dx);dy++){const ax=cx+dx,ay=cy+dy;if(Math.abs(dx)+Math.abs(dy)>=mn&&ax>=0&&ay>=0&&ax<GW&&ay<GH&&!mv.has(ax+','+ay))at.add(ax+','+ay)}});return{R,at}}
function drawBattle(){
  x.setTransform(RS,0,0,RS,0,0); /* a batalha pensa em pixels de tela e desenha em RS vezes mais (retina nítida) */
  const now=Date.now(),s=B.selU,ps=B.ps,cw=cvW(),ch=cvH();{const c=B.clash,q=c?(now-c.start)/c.dur:0;if(q>.06&&q<.93&&document.body.classList.contains('clashing')){drawClash(now);x.setTransform(1,0,0,1,0,0);return}} /* cena aberta cobre tudo: o campo nem é desenhado */
  x.fillStyle='#0a1018';x.fillRect(0,0,cw,ch);x.textBaseline='top';
  const ent=Math.min(1,(now-B.t0)/550),es=1+.3*Math.pow(1-ent,2); // entrada: o campo cresce e clareia
  x.save();if(es>1){x.translate(cw/2,ch/2);x.scale(es,es);x.translate(-cw/2,-ch/2)}
  B.hud=[];camStep(now);x.save();x.beginPath();x.rect(VX,VY,VW,VH);x.clip();const T0=x.getTransform();
  {const c=B.cam;let z=c.z,cx=c.x,cy=c.y;if(B.punch){const p=(now-B.punch.start)/320;if(p>=1)B.punch=null; // crítico: zoom rápido no alvo
      else{const wx=(B.punch.x+.5)*CS,wy=(B.punch.y+.5)*CS,sx=(wx-cx)*z,sy=(wy-cy)*z;z*=1+.14*Math.sin(Math.PI*p);cx=wx-sx/z;cy=wy-sy/z}}
    const q=z*RS;let sx=0,sy=0;if(B.shake>now&&CFG.shake&&!CFG.calm){const a=B.shakeA||8;sx=(Math.random()-.5)*a;sy=(Math.random()-.5)*a}
    x.translate(VX,VY);x.scale(z,z);x.translate(-Math.round((cx+sx)*q)/q,-Math.round((cy+sy)*q)/q); /* câmera presa ao pixel do canvas: o chão não treme ao deslizar */
    x.imageSmoothingEnabled=q<1.4}
  const c=B.cam,X0=c.x-12,Y0=c.y-12,W0=VW/c.z+24,H0=VH/c.z+24,vis=(a,b,m=90)=>a>X0-m&&a<X0+W0+m&&b>Y0-m&&b<Y0+H0+m,O_=BM*CS,smo=x.imageSmoothingEnabled;
  if(B.bg.wet)waterDraw(Math.max(X0,-O_),Math.max(Y0,-O_),Math.min(W0,GW*CS+2*O_),Math.min(H0,GH*CS+2*O_),now);
  x.drawImage(B.bg,-O_,-O_);
  if(B.bg.wet&&CFG.q)for(let i=0;i<40;i++){const v=hash(i,now/900|0),a=v%GW,b=(v>>>7)%GH,p=(now%900)/900;if(B.T[b][a]!='w')continue;const X=a*CS+6+(v>>>12)%36,Y=b*CS+6+(v>>>17)%36,r=p<.5?p*4|0:(1-p)*4|0;x.fillStyle='#fff';x.fillRect(X,Y,1,1);x.fillRect(X-r,Y,2*r+1,1);x.fillRect(X,Y-r,1,2*r+1)} // brilhos na água
  B.puddles.forEach(([gx,gy,h])=>{const X=gx*CS+14+h%18,Y=gy*CS+28+h%12,q=((now+h)%1100)/1100;x.fillStyle='rgba(90,150,220,.38)';x.beginPath();x.ellipse(X,Y,11+h%6,4,0,0,7);x.fill();x.strokeStyle=`rgba(220,235,255,${.7*(1-q)})`;x.lineWidth=1;x.beginPath();x.ellipse(X,Y,2+q*9,1+q*3,0,0,7);x.stroke()});
  /* marcas do chão: sobre muralha e torre, saem depois da construção (a lista desenha por profundidade) */
  const L_=[],ov=(gx,gy,f)=>{if(gx<0||gy<0||gx>=GW||gy>=GH)return;'WDTLK'.includes(B.T[gy][gx])?L_.push([gy*CS+CS-.6,f]):f()},mark=(k,gx,gy,a=1)=>ov(gx,gy,()=>{x.globalAlpha=a;x.drawImage(markTile(k),gx*CS,cY(gx,gy));x.globalAlpha=1}),lit=new Set,MQ=[],mq=(k,gx,gy,a)=>MQ.push([gy,k,gx,a]);
  x.strokeStyle='rgba(12,24,20,.13)';x.lineWidth=1;x.beginPath();for(let a=1;a<GW;a++){x.moveTo(a*CS,0);x.lineTo(a*CS,GH*CS)}for(let b=1;b<GH;b++){x.moveTo(0,b*CS);x.lineTo(GW*CS,b*CS)}x.stroke(); // grade discreta
  const pul=.9+.1*Math.sin(now/300);let RSs=null;
  if(B.prep)for(let gy=0;gy<GH;gy++)for(let gx=0;gx<GW;gx++)if(inZone([gx,gy])&&pass(gx,gy,s))mark('zn',gx,gy,pul*.85);
  if(B.threatOn&&!B.prep){const key=B.round+'|'+B.units.map(u=>u.hp>0?u.x+','+u.y:'').join(';'); /* mapa de ameaça: casas que o inimigo alcança na próxima rodada */
    if(B.thrK!==key){B.thrK=key;const S_=new Map;alive(1-ps).filter(v=>seen(v)&&!v.flee).forEach(v=>{const q=reachSets(v);[...q.R.map(r=>r[0]+','+r[1]),...q.at].forEach(k=>S_.set(k,(S_.get(k)||0)+1))});B.thr=S_}
    B.thr.forEach((n,k)=>{const[gx,gy]=k.split(',').map(Number);ov(gx,gy,()=>{x.fillStyle=`rgba(208,40,30,${Math.min(.46,.14+n*.07)})`;x.fillRect(gx*CS,cY(gx,gy),CS,CS)})})}
  if(s&&!B.prep&&!s.done){const key=[s.x,s.y,s.moved,B.round,B.units.map(u=>u.hp>0?u.x*99+u.y:0).join()].join();if(B.rsK!==key||B.rsU!==s){B.rsK=key;B.rsU=s;B.rs=reachSets(s)}RSs=B.rs;
    RSs.at.forEach(k=>{const[gx,gy]=k.split(',').map(Number);if(B.T[gy][gx]!='m')mq('at',gx,gy,pul*(s.moved?.8:.62))});RSs.R.forEach(([gx,gy])=>{if(gx!=s.x||gy!=s.y){mq('mv',gx,gy,pul);lit.add(gx+','+gy)}})}
  const R=RSs?.R||[];
  (B.grp||[]).forEach(u=>{if(u.hp>0)mark('gr',u.x,u.y,pul)});
  const pk=B.peek&&B.peek.hp>0?B.peek:null;if(pk){const q=reachSets(pk);q.at.forEach(k=>{const[gx,gy]=k.split(',').map(Number);mq('at',gx,gy,.42)});q.R.forEach(([gx,gy])=>mq('pk',gx,gy,pul))} // laranja: onde o inimigo chega; vermelho: onde ele ataca
  MQ.sort((a,b)=>a[0]-b[0]).forEach(([gy,k,gx,a])=>mark(k,gx,gy,a));
  const brks=s&&!B.prep&&!s.done&&s.side==0?[...B.brk.values()].filter(b=>b.hp>0&&inR(s,b)):[];
  if(s&&!B.prep&&!s.done){alive(1-ps).filter(f=>inR(s,f)&&seen(f)).forEach(f=>mark('tg',f.x,f.y,pul));brks.forEach(b=>mark('tg',b.x,b.y,.6*pul))}
  (B.goals||[]).forEach(([gx,gy])=>ov(gx,gy,()=>{const p=(Math.sin(now/260)+1)/2;x.strokeStyle=`rgba(240,207,98,${.55+.45*p})`;x.lineWidth=2.5;oct(x,gx*CS+3,cY(gx,gy)+3,CS-6,CS-6,5);x.stroke()}));
  let aimT=null;const hv=B.hov&&!B.busy&&B.T[B.hov[1]]?.[B.hov[0]]?B.hov:null,hu=hv&&B.units.find(v=>v.hp>0&&v.x==hv[0]&&v.y==hv[1]&&seen(v));if(s&&hu&&hu.side!=ps&&inR(s,hu)&&!s.done)aimT=hu;
  B.rings=(B.rings||[]).filter(r=>now-r.start<420);B.rings.forEach(r=>{const p=(now-r.start)/420,X=r.x*CS+CS/2,Y=cY(r.x,r.y)+CS-8;x.strokeStyle=`rgba(255,240,200,${1-p})`;x.lineWidth=1+3*(1-p);x.beginPath();x.ellipse(X,Y,8+p*26,3+p*11,0,0,7);x.stroke()}); // anel de impacto no chão
  /* tudo que fica em pé, do fundo para a frente */
  const US=B.units.filter(u=>(u.hp>0||u.dead>now-450-animLen(u,'queda'))&&seen(u)),UP=US.map(u=>{const[a,b]=animXY(u,now);return[u,a*CS+CS/2,b*CS+CS-8,a,b]});
  B.bg.obs.forEach(o=>{if(!vis(o.x,o.y-o.h/2,o.h))return;if(o.wall){const im=wallSprite(o);L_.push([o.y,()=>x.drawImage(im,o.c*CS-6,o.gy*CS-ELEV[o.wall]-6)]);return}
    if(o.cane){const sw=CFG.q?Math.round(Math.sin(now/600+o.ph)*1.3):0;L_.push([o.y,()=>x.drawImage(caneSprite(o.v),o.c*CS-4+sw,o.y-36)]);return}
    let a=1;if(o.h>34){for(const[u,ux,uy]of UP)if(u.hp>0&&uy<o.y&&uy>o.y-o.h+4&&Math.abs(ux-o.x)<o.w/2+8){a=.36;break}if(a==1&&(lit.has(o.c+','+o.gy)||lit.has(o.c+','+(o.gy-1))))a=.72;if(hv&&o.sw&&(hv[0]==o.c&&(hv[1]==o.gy||hv[1]==o.gy-1)))a=Math.min(a,.5)} // copa some um pouco quando cobre alguém ou uma casa marcada
    L_.push([o.y,()=>objPaint(o,now,a)])});
  UP.forEach(([u,ux,uy,a,b])=>L_.push(['WDTLK'.includes(B.T[Math.round(b)]?.[Math.round(a)])?b*CS+CS-.4:uy,()=>drawUnit(u,now,0)]));
  L_.sort((a,b)=>a[0]-b[0]).forEach(e=>e[1]());
  UP.forEach(([u,ux,uy,a,b])=>{const gx=Math.round(a),gy=Math.round(b)+1,t=B.T[gy]?.[gx];if(u.hp>0&&t&&('WDTL'.includes(t)||cellE(gx,gy)>cellE(gx,gy-1)+16||'vQ'.includes(t)))drawUnit(u,now,1)}); /* atrás de muralha ou casa: silhueta por cima */
  if(CFG.q&&B.wx!='rain'&&!B.night&&turn%4!=3){const p=x.createPattern(cloudTex(),'repeat');p.setTransform(new DOMMatrix([5,0,0,4,now/90%1280,now/260%1024]));x.imageSmoothingEnabled=true;x.globalAlpha=.17;x.fillStyle=p;x.fillRect(X0,Y0,W0,H0);x.globalAlpha=1;x.imageSmoothingEnabled=smo} // sombra das nuvens passando
  shadeDraw(now,X0,Y0,W0,H0);x.imageSmoothingEnabled=smo;
  /* por cima do escuro: caminho, cursor, alvo, bandeiras, vida */
  if(hv&&R.length){const m=new Map(R.map(c=>[c[0]+','+c[1],c]));let q=m.get(hv.join());if(q&&q[2]){const cs=[];while(q){cs.unshift([q[0]*CS+CS/2,cY(q[0],q[1])+CS/2]);q=m.get(q[2])} // seta do caminho até a casa sob o cursor
      const n=cs.length,[ex,ey]=cs[n-1],[fx,fy]=cs[n-2],dx=Math.sign(ex-fx),dy=Math.abs(ey-fy)>8&&!dx?Math.sign(ey-fy):0,D=-(now/40)%16;x.lineJoin='round';
      [['rgba(10,18,40,.75)',13,17],['#ffffff',8,13]].forEach(([col,w,h])=>{x.strokeStyle=x.fillStyle=col;x.lineWidth=w;x.beginPath();cs.forEach((p,i)=>{let[a,b]=p;if(!i){a+=Math.sign(cs[1][0]-a)*16;b+=cs[1][0]==p[0]?Math.sign(cs[1][1]-b)*16:0}if(i==n-1){a-=dx*10;b-=dy*10}i?x.lineTo(a,b):x.moveTo(a,b)});x.stroke();
        x.beginPath();x.moveTo(ex+dx*h,ey+dy*h);x.lineTo(ex-dx*8-dy*h,ey-dy*8+dx*h);x.lineTo(ex-dx*8+dy*h,ey-dy*8-dx*h);x.fill()});
      x.strokeStyle='#3f97ff';x.lineWidth=4;x.setLineDash([8,8]);x.lineDashOffset=D;x.beginPath();cs.forEach(([a,b],i)=>{if(i==n-1){a-=dx*10;b-=dy*10}i?x.lineTo(a,b):x.moveTo(a,b)});x.stroke();x.setLineDash([])}}
  if(s&&s.hp>0&&!s.anim){const q=Math.sin(now/170)*2.2,X=s.x*CS+CS/2,Y=cY(s.x,s.y)+CS/2,d=CS/2+5+q; /* setas brancas nos quatro lados da unidade escolhida */
    [[0,-1],[1,0],[0,1],[-1,0]].forEach(([a,b])=>{const cx=X+a*d,cy=Y+b*d;[['#10131f',4.5],['#fff',2.6]].forEach(([col,w])=>{x.strokeStyle=col;x.lineWidth=w;x.lineCap='round';x.lineJoin='round';x.beginPath();x.moveTo(cx-a*4-b*7,cy-b*4-a*7);x.lineTo(cx+a*2,cy+b*2);x.lineTo(cx-a*4+b*7,cy-b*4+a*7);x.stroke()})});x.lineCap='butt'}
  if(hv&&!(s&&hu===s)){const X=hv[0]*CS,Y=cY(hv[0],hv[1]),n=11,q=aimT?Math.sin(now/120)*2:0; /* cursor: cantos claros com contorno; vermelho quando é alvo */
    [['#10131f',5,1],[aimT?'#ff5a46':'#fff',3,0]].forEach(([col,t,o])=>{x.fillStyle=col;[[0,0,1,1],[CS,0,-1,1],[0,CS,1,-1],[CS,CS,-1,-1]].forEach(([a,b,sx,sy])=>{const px_=X+a-(o+q)*sx,py=Y+b-(o+q)*sy;x.fillRect(px_,py,(n+o*2)*sx,t*sy);x.fillRect(px_,py,t*sx,(n+o*2)*sy)})})}
  if(B.bad&&B.bad.until>now){const X=B.bad.x*CS,Y=cY(B.bad.x,B.bad.y),a=(B.bad.until-now)/700;x.strokeStyle=`rgba(255,60,40,${a})`;x.lineWidth=5;x.lineCap='round';x.beginPath();x.moveTo(X+13,Y+13);x.lineTo(X+CS-13,Y+CS-13);x.moveTo(X+CS-13,Y+13);x.lineTo(X+13,Y+CS-13);x.stroke();x.lineCap='butt'}
  B.vil.forEach((o,k)=>{if(o<0)return;const[gx,gy]=k.split(',').map(Number);flagDraw(gx*CS+CS-10,gy*CS-34,sideC(o),now)});B.qt.forEach((o,k)=>{if(o<0)return;const[gx,gy]=k.split(',').map(Number);flagDraw(gx*CS+6,gy*CS-40,sideC(o),now)});
  if(B.pr)flagDraw(B.pr.x*CS+CS/2,B.pr.y*CS-30,sideC(B.taken?0:1),now,20,13,56);
  (B.goals||[]).forEach(([gx,gy])=>{const p=(Math.sin(now/240)+1)/2,X=gx*CS+CS/2,sy=cY(gx,gy)-22-p*4;for(const[col,r0,r1]of[['#10131f',14,7.5],['#ffd23f',11,5.2]]){x.fillStyle=col;x.beginPath();for(let i=0;i<10;i++){const r=i%2?r1:r0,an=-Math.PI/2+i*Math.PI/5;x.lineTo(X+Math.cos(an)*r,sy+Math.sin(an)*r)}x.fill()}});
  B.brk.forEach(g=>{const hot=brks.includes(g);if(g.hp>=g.max&&!hot)return;const X=g.x*CS+CS/2,Y=cY(g.x,g.y)-8;x.fillStyle='#11120e';x.fillRect(X-21,Y-2,42,8);x.fillStyle='#5b5f49';x.fillRect(X-19,Y,38,4);x.fillStyle=g.t=='D'?'#ff8a3c':'#ffd23f';x.fillRect(X-19,Y,38*g.hp/g.max,4)});
  if(!B.shot)UP.forEach(([u])=>{if(u.hp>0)drawUnit(u,now,2)}); // vida e moral por cima de tudo
  B.parts=B.parts.filter(q=>now-q.t<q.life);B.parts.forEach(q=>{const dt=(now-q.t)/1000;x.fillStyle=q.col.replace('A',(1-(now-q.t)/q.life).toFixed(2));x.fillRect(q.x+q.vx*dt|0,q.y+q.vy*dt+q.g*dt*dt-(q.e||0)|0,q.s,q.s)});
  B.fxs=B.fxs.filter(f=>now-f.start<360);B.fxs.forEach(f=>{const p=(now-f.start)/360,ax=f.a[0]*CS+CS/2,ay=cY(...f.a)+CS/2-6,tx=f.t[0]*CS+CS/2,ty=cY(...f.t)+CS/2-4,an=Math.atan2(ty-ay,tx-ax); // golpe: clarão, bala e fumaça, ou corte em meia-lua
    if(f.shot){const q=Math.min(1,p*2.2),q0=Math.max(0,q-.28);x.lineCap='round';[['rgba(255,170,60,.5)',7],['#fff6d0',3]].forEach(([c1,w])=>{x.strokeStyle=c1;x.lineWidth=w;x.beginPath();x.moveTo(ax+(tx-ax)*q0,ay+(ty-ay)*q0);x.lineTo(ax+(tx-ax)*q,ay+(ty-ay)*q);x.stroke()});x.lineCap='butt';
      const mx=ax+Math.cos(an)*18,my=ay+Math.sin(an)*18;if(p<.22){x.fillStyle='#fff3b0';for(let i=0;i<8;i++)x.fillRect(mx+Math.cos(i*.785)*9-2,my+Math.sin(i*.785)*9-2,5,5);x.fillStyle='#fff';x.fillRect(mx-5,my-5,10,10)}for(let i=0;i<5;i++){x.fillStyle=`rgba(236,236,244,${.6*(1-p)})`;x.fillRect(mx+Math.cos(an)*(p*22+i*5)-4|0,my+Math.sin(an)*(p*12)-p*18-i*2|0,8-i,8-i)}}
    else if(p<.55){const a0=an-1.7+p*5.4;[['rgba(140,210,255,.5)',11],['#fff',5]].forEach(([c1,w])=>{x.strokeStyle=c1;x.lineWidth=w*(1-p);x.beginPath();x.arc(tx,ty,21,a0-1.5,a0);x.stroke()})}
    if(p>.3){const r=(p-.3)*42;for(let i=0;i<8;i++){x.fillStyle=i%2?'#ffd23f':'#fff';x.fillRect(tx+Math.cos(i*.785)*r-2|0,ty+Math.sin(i*.785)*r-2|0,5,5)}}});
  if(CFG.q&&B.wx!='rain'&&!B.night&&turn%4!=3){const T=now/16000,k=T|0,p=T-k,dy=(hash(k,5)%100)/100;if(p<.55)for(let i=0;i<5;i++){const bx=-120+p/.55*(GW*CS+260)-Math.abs(i-2)*17,by=(dy*GH+Math.sin(p*9)*.4)*CS+(i-2)*13,w=Math.sin(now/110+i)>0?1:-1;x.fillStyle='rgba(8,16,30,.2)';x.fillRect(bx-4|0,by+58|0,9,2);x.fillStyle='#f6f6f2';x.fillRect(bx-1|0,by|0,3,2);x.fillRect(bx-5|0,by-w|0,4,2);x.fillRect(bx+2|0,by-w|0,4,2);x.fillStyle='#2b2b33';x.fillRect(bx-6|0,by-w*2|0,2,1);x.fillRect(bx+6|0,by-w*2|0,2,1)}} // garças em bando, com sombra
  x.setTransform(T0);x.imageSmoothingEnabled=false;wxDraw(now);x.restore(); /* fim do mundo; daqui para baixo, na tela */
  if(B.shot){x.restore();return}
  B.pops=B.pops.filter(p=>p.until>now);x.textAlign='center';x.lineJoin='round'; // números de dano grandes, com contorno e um pulo ao surgir
  B.pops.forEach(p=>{const age=now-p.until+(p.txt.length>4?1100:800),[sx,sy0]=toScreen(p.x*CS+CS/2,p.y*CS-4,cellE(p.x,p.y)),sy=sy0-age/20,dmg=p.txt[0]=='-',heal=p.txt[0]=='+',sc=age<140?1.7-.7*age/140:1;if(!inView(sx,sy0))return;x.save();x.translate(sx,sy);x.scale(sc,sc);x.font=dmg||heal||p.big?`italic 800 ${Math.round((p.big?17:dmg?15:12)*2.3)}px ${FTI}`:`700 16px ${FT}`;
    x.lineWidth=p.big?6:4.5;x.strokeStyle='#12140f';x.strokeText(p.txt,0,3);x.strokeText(p.txt,0,0);x.fillStyle=p.big?'#ff7a4e':dmg?'#ffe08a':heal?'#a8e6a0':'#fff8e6';x.fillText(p.txt,0,0);x.restore()});
  if(aimT)dmgTag(s,aimT);if(miniOn&&!phoneUI())miniDraw();
  if(B.banner){const Tb=now-B.banner.start;if(Tb>1700)B.banner=null;else{const a=Math.max(0,Math.min(1,Tb/160,(1700-Tb)/240)),t=B.banner.t,cy=VY+VH*.32,h=54; // faixa de aviso: tira escura que esmaece nas pontas, filetes na cor do aviso
    x.font=`italic 800 32px ${FTI}`;const w=Math.min(cw,Math.max(560,x.measureText(t).width+260))*(.7+.3*a),g=x.createLinearGradient(cw/2-w/2,0,cw/2+w/2,0);[[0,0],[.2,.88],[.8,.88],[1,0]].forEach(([q,v])=>g.addColorStop(q,`rgba(18,19,15,${v})`));
    x.save();x.globalAlpha=a;x.fillStyle=g;x.fillRect(cw/2-w/2,cy-h/2,w,h);const l=x.createLinearGradient(cw/2-w/2,0,cw/2+w/2,0);l.addColorStop(0,'rgba(0,0,0,0)');l.addColorStop(.5,B.banner.col);l.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=l;x.fillRect(cw/2-w/2,cy-h/2,w,2);x.fillRect(cw/2-w/2,cy+h/2-2,w,2);
    x.fillStyle='#fbf3dc';x.fillText(t,cw/2,cy-17,w-60);x.restore()}}
  if(B.phase)phaseDraw(now);x.restore();
  if(B.cut)cutDraw(now,cw,ch);
  {const on=!!(B.clash&&now<B.clash.until);if(on)drawClash(now);if(on!=document.body.classList.contains('clashing'))document.body.classList.toggle('clashing',on)} // na luta, os painéis da tela somem
  if(ent<1){x.fillStyle=`rgba(0,0,0,${1-ent})`;x.fillRect(0,0,cw,ch)}x.setTransform(1,0,0,1,0,0)}
function wxDraw(now){ /* tempo e luz: chuva, raio, calor e período do dia cobrem a janela inteira da câmera */
  if(B.wx=='rain'){x.fillStyle='rgba(20,36,66,.2)';x.fillRect(VX,VY,VW,VH);x.strokeStyle='rgba(206,228,255,.55)';x.lineWidth=2;x.beginPath();
    for(let i=0;i<(CFG.q?170:50);i++){const rx=(i*137+now/2.2)%VW,ry=(i*89+now/1.1)%VH;x.moveTo(VX+rx,VY+ry);x.lineTo(VX+rx-4,VY+ry+14)}x.stroke();
    for(let i=0;i<18;i++){const h=hash(i,now/300|0),q=(now%300)/300;x.strokeStyle=`rgba(220,235,255,${.6*(1-q)})`;x.lineWidth=1.5;x.beginPath();x.ellipse(VX+h%VW,VY+(h>>>9)%VH,2+q*7,1+q*3,0,0,7);x.stroke()}
    if(now>B.nextBolt){B.bolt=now;B.nextBolt=now+4500+Math.random()*5000;B.boltX=VX+Math.random()*VW;sfx.thunder()}
    if(B.bolt&&now-B.bolt<260&&!CFG.calm){const a=1-(now-B.bolt)/260;x.fillStyle=`rgba(255,255,255,${.4*a})`;x.fillRect(VX,VY,VW,VH)}}
  if(B.wx=='dry'){const g2=x.createLinearGradient(0,VY,0,VY+VH);g2.addColorStop(0,'rgba(255,170,60,.2)');g2.addColorStop(1,'rgba(255,120,30,.05)');x.fillStyle=g2;x.fillRect(VX,VY,VW,VH);
    const t=(now/5200)%1,dx=VX+t*VW,dy=VY+VH*.6+Math.sin(t*12)*40;for(let k=0;k<16;k++){const a=now/110+k;x.fillStyle='rgba(222,184,112,.45)';x.fillRect(dx+Math.cos(a)*(4+k*2.2),dy-k*5,5,5)}} // redemoinho
  const tg=TOD[turn%4][2];if(tg[3]&&turn%4!=3){x.fillStyle=`rgba(${tg[0]},${tg[1]},${tg[2]},${tg[3]*.55})`;x.fillRect(VX,VY,VW,VH)}
  const v=x.createRadialGradient(cvW()/2,cvH()*.48,cvH()*.42,cvW()/2,cvH()*.48,cvW()*.68);v.addColorStop(0,'rgba(6,12,26,0)');v.addColorStop(1,'rgba(6,12,26,.42)');x.fillStyle=v;x.fillRect(VX,VY,VW,VH)}
function forecast(s,t){const d0=Math.min(t.hp,Math.max(1,Math.round(est(s,t)))),left=t.hp-d0,d1=left>0&&!t.flee&&t.type!='art'&&dist(s,t)<=rgOf(t)?Math.min(s.hp,Math.max(1,Math.round(est({...t,hp:left},s,true)))):0,ag=angleOf(s,t);
  return{d0,left,d1,tags:[...(beats(s,t)?['Vantagem +50%']:beats(t,s)?['Desvantagem no revide']:[]),...(ag!='frente'?[ag=='retaguarda'?'Pelas costas +30%':'Flanco +15%']:[]),...(lvAt(s.x,s.y)>Math.max(1,lvAt(t.x,t.y))?['Terreno alto']:[]),...(t.flee?['Em fuga']:[])]}}
function dmgTag(s,t){const f=forecast(s,t),kill=f.left<=0,[sx,sy]=toScreen(t.x*CS+CS/2,t.y*CS-30,cellE(t.x,t.y)),txt=kill?'Abate!':'-'+f.d0,w=kill?92:66,h=34,X=Math.round(sx-w/2),Y=Math.round(sy-h-6-Math.sin(Date.now()/200)*2); /* etiqueta sobre o alvo: quanto o golpe tira */
  const P=(q,c)=>{x.fillStyle=c;x.beginPath();x.moveTo(X-10+q,Y+h/2);x.lineTo(X+q*.6,Y+q);x.lineTo(X+w-q*.6,Y+q);x.lineTo(X+w+10-q,Y+h/2);x.lineTo(X+w-q*.6,Y+h-q);x.lineTo(X+q*.6,Y+h-q);x.fill()};x.fillStyle='#a9bfae';x.beginPath();x.moveTo(sx-7,Y+h-1);x.lineTo(sx+7,Y+h-1);x.lineTo(sx,Y+h+8);x.fill();P(0,kill?'#f3c9b4':'#a9bfae');P(1.5,kill?'#8e2f25':'#1f211a');
  x.font=`italic 800 ${kill?24:28}px ${FTI}`;x.textAlign='center';x.textBaseline='middle';x.fillStyle=kill?'#fff':'#ffe08a';x.fillText(txt,sx,Y+h/2+1);x.textBaseline='top'}
let miniOn=true;
const miniR=()=>{const k=Math.min(168/GW,112/GH);return{k,w:GW*k,h:GH*k,X:cvW()-GW*k-24,Y:72}};
function miniDraw(){const{k,w,h,X,Y}=miniR(),c=B.cam; /* minimapa: o chão em miniatura, tropas, objetivos e o quadro da câmera */
  x.fillStyle='#11120e';x.fillRect(X-6,Y-6,w+12,h+12);x.strokeStyle='#a9bfae';x.lineWidth=1;x.strokeRect(X-4.5,Y-4.5,w+9,h+9);x.strokeStyle='#b9994c';x.strokeRect(X-1.5,Y-1.5,w+3,h+3);x.imageSmoothingEnabled=true;x.drawImage(B.bg.mini,X,Y,w,h);x.imageSmoothingEnabled=false;
  (B.goals||[]).forEach(([gx,gy])=>{x.fillStyle='#10131f';x.fillRect(X+gx*k-1,Y+gy*k-1,k+2,k+2);x.fillStyle='#ffd23f';x.fillRect(X+gx*k,Y+gy*k,k,k)});
  B.units.forEach(u=>{if(u.hp<=0||!seen(u))return;const r=u.ld?4:3;x.fillStyle='#10131f';x.fillRect(X+u.x*k+k/2-r-1,Y+u.y*k+k/2-r-1,r*2+2,r*2+2);x.fillStyle=u.side==B.ps?'#5cb0ff':'#ff5a48';x.fillRect(X+u.x*k+k/2-r,Y+u.y*k+k/2-r,r*2,r*2)});
  x.save();x.beginPath();x.rect(X,Y,w,h);x.clip();x.strokeStyle='#fff';x.lineWidth=2;x.strokeRect(X+c.x/CS*k+1,Y+c.y/CS*k+1,VW/c.z/CS*k-2,VH/c.z/CS*k-2);x.restore();B.hud.push({x:X,y:Y,w,h,mini:1})}
const LDI={},leadIm=f=>{const s=leadOf(f);if(!s)return null;const im=LDI[s]||(LDI[s]=Object.assign(new Image(),{src:s}));return imgOk(im)?im:null}; // meio-corpo grande do líder, para desenhar no campo
const inkOf=(f,col)=>{const k=f+col;if(inkOf.c[k])return inkOf.c[k];const im=leadIm(f);if(!im)return null;const[c,g]=mk(im.width,im.height);g.drawImage(im,0,0);g.globalCompositeOperation='source-in';g.fillStyle=col;g.fillRect(0,0,c.width,c.height);return inkOf.c[k]=c};inkOf.c={}; // só a silhueta, numa cor
function cutDraw(now,cw,ch){const T=now-B.cut.start,DUR=1900;if(T>DUR){B.cut=null;return} /* poder do líder: faixa reta que abre no meio da tela, líder saindo por cima dela e o nome do poder no centro */
  const f=B.cut.f,mine=f==(B.ps?B.was:B.af),dir=mine?1:-1,eo=t=>1-(1-Math.min(1,Math.max(0,t)))**3,op=eo(T/220),out=eo((T-DUR+260)/260),al=1-out,h=Math.round(218*op*(1-out)),cy=Math.round(ch*.5),top=cy-h/2,H_=hue(f);
  x.save();x.fillStyle=`rgba(14,15,11,${.6*op*al})`;x.fillRect(0,0,cw,ch);if(h<4){x.restore();return}
  x.save();x.beginPath();x.rect(0,top,cw,h);x.clip();const g=x.createLinearGradient(0,0,cw,0);g.addColorStop(mine?0:1,`hsl(${H_},46%,40%)`);g.addColorStop(.5,`hsl(${H_},40%,24%)`);g.addColorStop(mine?1:0,`hsl(${H_},42%,14%)`);x.fillStyle=g;x.fillRect(0,top,cw,h);
  const lx=mine?cw*.17:cw*.83;x.translate(lx,cy);x.rotate(CFG.calm?0:T/5200);x.fillStyle='rgba(255,240,200,.1)';for(let k=0;k<18;k++){x.rotate(Math.PI/9);x.beginPath();x.moveTo(0,0);x.lineTo(cw,-46);x.lineTo(cw,46);x.fill()}x.restore(); // raios atrás do líder
  x.save();x.beginPath();x.rect(0,top,cw,h);x.clip();x.fillStyle='rgba(255,250,235,.13)';if(!CFG.calm)for(let k=0;k<14;k++){const w=120+k*53%220,y=top+8+k*47%(h||1);x.fillRect(mine?(k*197+T*1.5)%(cw+w)-w:cw-(k*197+T*1.5)%(cw+w),y,w,k%3?1:2)}x.restore();
  for(const[y,d]of[[top,1],[top+h,-1]]){x.fillStyle='#14150f';x.fillRect(0,y-4,cw,8);x.fillStyle='#e2bf62';x.fillRect(0,y-2,cw,3);x.fillStyle='rgba(226,191,98,.55)';x.fillRect(0,y+d*8,cw,1)}
  const im=leadIm(f)||BUST[f],s=eo((T-60)/320),H=Math.min(ch*.62,470),w=im?H*im.width/im.height:0,X=lx-dir*(1-s)*cw*.35-dir*out*cw*.3; // o líder entra pelo lado dele; pés presos na faixa, cabeça para fora
  if(im){x.save();x.beginPath();x.rect(0,0,cw,top+h-3);x.clip();x.globalAlpha=al;x.imageSmoothingEnabled=true;x.translate(X,top+h+H*.16);x.scale(dir,1);const k=inkOf(f,'#e2bf62'),d=inkOf(f,'#14150f');d&&x.drawImage(d,-w/2-20,-H+6,w,H);k&&x.drawImage(k,-w/2-11,-H+2,w,H);x.drawImage(im,-w/2,-H,w,H);x.restore()}
  const q=eo((T-240)/200),z=1.55-.55*q,mx=cw/2; // o nome bate no centro da tela
  if(q>0){x.save();x.globalAlpha=q*al;x.translate(mx,cy-14);x.scale(z,z);x.textBaseline='top';scriptT(x,POW[B.cut.k][0]+'!',0,-62,84);x.restore();
    x.save();x.globalAlpha=eo((T-420)/220)*al;x.textAlign='center';x.textBaseline='alphabetic';const wl=Math.min(300,cw*.2)*eo((T-380)/320);x.fillStyle='#e2bf62';x.fillRect(mx-wl,cy+24,wl*2,1.5);x.font=`700 20px ${FT}`;x.fillStyle='#fffaea';x.fillText(S[f][4],mx,cy+52);x.font=`400 15.5px ${FT}`;x.fillStyle='#ece4cc';x.fillText(POW[B.cut.k][1],mx,cy+78,cw*.5);x.restore()}
  x.restore()}
