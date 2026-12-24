// ---------- cena de combate: tela cheia, câmera que segue o golpe, cenário em camadas e tropas grandes em alta ----------
const CLASH=6600,CLSLOW=1.7,CLONE=.68,FA_=[.13,.37],FB_=[.6,.82]; // duração com revide; quanto golpe, fumaça e queda correm mais devagar que o relógio; fração usada sem revide; janelas do ataque e do revide, da saída ao impacto
/* clique ou espaço durante a cena: fecha na hora, sem perder o resultado */
function clashSkip(){if(!clashLeft())return false;const c=B.clash,n=Date.now();if(n-c.start>400&&(n-c.start)/c.dur<.95){c.s0=c.s1=1;c.start=n-c.dur*.95;c.until=n+c.dur*.05}return true}
const hx2=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)),mixc=(a,b,t)=>{const A=hx2(a),Bc=hx2(b);return`rgb(${A.map((v,i)=>Math.round(v+(Bc[i]-v)*t)).join(',')})`};
const BGI={},BGL=new Set(['ama','ser','cer','sud','sul','mata','pampa','cidade','pantanal','costa','serra','rio','ama2','ser2','cer2','sud2','sul2','mata2','pampa2']), /* cenários pintados que existem em assets/bg */
  bgImg=k=>{if(!k||!BGL.has(k))return null;let im=BGI[k];if(!im){im=BGI[k]=new Image();im.src=`assets/bg/${k}.png`}return im.complete&&im.naturalWidth?im:null},
  bgKey=u=>{const t=u&&B.T[u.y]?.[u.x],bk=BOF[B.to],has=k=>BGL.has(k); /* o cenário de cada golpe sai do chão onde está o defensor */
    if(B.kind=='cerco'||fxOn('cidade')||(t&&'WDTLRPK'.includes(t)))return'cidade';
    if(t=='v'||t=='Q')return has('vila')?'vila':bk;
    if(t&&'wba'.includes(t))return(fxOn('litoral')||fxOn('baia')||fxOn('ilhas'))&&has('costa')?'costa':(fxOn('pantanal')||fxOn('lagoas'))&&has('pantanal')?'pantanal':has('rio')?'rio':bk;
    if(t=='m')return B.bio.mesa?bk:has('serra')?'serra':bk;
    if(has(bk+'2')&&(t=='f'||hash(u.x,u.y)%3==0))return bk+'2'; // mata usa a segunda pintura do bioma; no aberto, uma casa em três também
    return bk};
function clashBG(u){ /* cenário da cena de combate: a pintura do lugar, com noite e chuva por cima; sem ela, o desenhado em código (céu em faixas, serras, mata e clareira) */
  const bk=bgKey(u),im=bgImg(bk),key=[B.to,B.kind,B.night?1:0,B.wx||'',bk,im?1:0].join();B.cbgs=B.cbgs||{};if(B.cbgs[key])return B.cbgs[key];
  if(im){const[c,g]=mk(im.width,im.height);g.drawImage(im,0,0);
    if(B.night){g.fillStyle='rgba(8,14,46,.52)';g.fillRect(0,0,c.width,c.height);g.fillStyle='rgba(255,230,170,.06)';g.fillRect(0,c.height*.55,c.width,c.height*.45)}
    else if(B.wx=='rain'){g.fillStyle='rgba(60,72,88,.38)';g.fillRect(0,0,c.width,c.height)}
    return B.cbgs[key]=c}
  const W=480,H=210,[c,g]=mk(W,H),bio=B.bio,sd=strSeed(B.mapName||bio.nome)%997,hz=Math.round(H*.5),stone=B.kind=='cerco'||fxOn('cidade'),
    sk=B.night?['#0b1430','#3a4a7a']:B.wx=='rain'?['#5d6c7c','#b4bfc9']:['#3f7cc4','#f1e2bd'],R=(a,b,w,h,col)=>{g.fillStyle=col;g.fillRect(a,b,w,h)};
  const N=9;for(let k=0;k<N;k++){const y0=Math.round(hz*k/N),y1=Math.round(hz*(k+1)/N);R(0,y0,W,y1-y0+1,mixc(sk[0],sk[1],k/(N-1))); // céu: faixas com pontilhado na emenda
    if(k<N-1){g.fillStyle=mixc(sk[0],sk[1],(k+1)/(N-1));for(let x_=k%2;x_<W;x_+=2)g.fillRect(x_,y1-1,1,1);for(let x_=k%2+1;x_<W;x_+=4)g.fillRect(x_,y1-2,1,1)}}
  if(B.night){for(let k=0;k<90;k++)R(hash(k,sd)%W,hash(sd,k)%(hz-24),1,1,k%5?'#c9d6f0':'#fff');R(380,24,12,12,'#f6e7b0');R(385,22,11,11,mixc(sk[0],sk[1],.1))}
  else if(B.wx!='rain'){R(70,30,16,16,'#fff6cf');R(68,32,20,12,'#fff6cf');R(72,28,12,20,'#fff6cf')}
  for(let k=0;k<6;k++){const cx=hash(k,sd+3)%W,cy=12+hash(sd,k+9)%(hz*.45|0),cw_=30+hash(k,9)%40,top=B.night?'rgba(170,190,230,.2)':B.wx=='rain'?'#7d8b99':'#fbf6ea',bot=B.night?'rgba(120,140,190,.15)':B.wx=='rain'?'#66737f':'#d9d2c4';
    R(cx,cy,cw_,6,top);R(cx+6,cy-5,cw_-14,5,top);R(cx+12,cy-8,cw_-26,3,top);R(cx+3,cy+6,cw_-6,2,bot)}
  const ridge=(x_,base,amp,f,s)=>base-amp*(.55*Math.sin(x_*f+s)+.3*Math.sin(x_*f*2.3+s*1.7)+.15*Math.sin(x_*f*5.1+s*.3));
  const amp=5+bio.m*1.8,layer=(base,a,f,s,col,top)=>{for(let x_=0;x_<W;x_++){const y=Math.round(ridge(x_,base,a,f,s));R(x_,y,1,hz-y+3,col);R(x_,y,1,1,top)}};
  layer(hz-30,amp*1.25,.017,sd,mixc(bio.mc[1],sk[1],.68),mixc(bio.mc[0],sk[1],.55)); // serras: quanto mais longe, mais apagadas pelo ar
  layer(hz-18,amp*.95,.026,sd*1.4,mixc(bio.mc[1],sk[1],.45),mixc(bio.mc[0],sk[1],.35));
  layer(hz-8,amp*.6,.041,sd*1.9,mixc(bio.mc[1],sk[1],.22),mixc(bio.mc[2],sk[1],.18));
  const water=fxOn('rio')||fxOn('baia')||fxOn('litoral')||fxOn('ilhas')||fxOn('lagoas')||fxOn('pantanal');
  if(water){R(0,hz-6,W,9,B.night?'#1d3f6a':'#4f9fd6');for(let k=0;k<30;k++)R(hash(k,sd+5)%W,hz-5+hash(sd,k)%7,4+k%4,1,'rgba(255,255,255,.55)')}
  if(stone){const wy=hz-34; /* muralha da cidade ao fundo, com torres, porta e telhados */
    for(let k=0;k<11;k++){const hx=6+k*44+hash(k,sd)%14;R(hx,wy-10-hash(sd,k)%8,20,12,'#b8553e');R(hx+2,wy-12-hash(sd,k)%8,16,3,'#d0704e');R(hx,wy-1-hash(sd,k)%8,20,2,'#8e3b2a')}
    R(0,wy,W,34,'#9d968a');for(let y=wy+4;y<hz;y+=6)for(let x_=(y/6%2)*6;x_<W;x_+=12)R(x_,y,1,5,'#857e73');R(0,wy,W,1,'#c9c2b4');R(0,hz-4,W,4,'rgba(0,0,0,.15)');
    for(let x_=0;x_<W;x_+=10)R(x_,wy-4,6,4,'#9d968a');[70,228,386].forEach(t=>{R(t,wy-24,26,58,'#a8a194');R(t,wy-24,26,2,'#cfc8ba');R(t+20,wy-24,6,58,'rgba(0,0,0,.12)');for(let k=0;k<4;k++)R(t+k*7,wy-29,4,5,'#a8a194');R(t+10,wy-12,6,9,'#3a2e24')});
    R(222,hz-18,36,18,'#4a3424');R(224,hz-16,32,16,'#6b4a30');R(239,hz-16,2,16,'#4a3424')}
  else{const dk=mixc(bio.gd,'#0c1018',.45),md=mixc(bio.gd,sk[1],.15); /* mata em silhueta atrás das árvores do bioma */
    for(let x_=0;x_<W;x_++){const y=Math.round(hz-14-6*Math.abs(Math.sin(x_*.09+sd))-4*Math.abs(Math.sin(x_*.23+sd*.7)));R(x_,y,1,hz-y+6,dk);if(hash(x_,sd)%5==0)R(x_,y,1,1,md)}
    const u=1.8,q=(a,b,w,h,col)=>{g.fillStyle=col;g.fillRect(Math.round(a*u),Math.round(b*u),Math.max(1,Math.ceil(w*u)),Math.max(1,Math.ceil(h*u)))};
    const n=Math.round(7+bio.f*.8);for(let k=0;k<n;k++){const a=(hash(k,sd+11)%(W/u))-4,b=hz/u-7+(hash(sd,k+3)%3)*.6;tree(q,bio.tree,a,b,k)}}
  const gr=stone?['#8f877b','#857d71']:bio.g,gd=stone?'#6f685e':bio.gd,gl=stone?'#b3ab9d':bio.gl; // chão: base, manchas, clareira no meio e tufos
  R(0,hz+4,W,H-hz-4,gr[0]);for(let k=0;k<160;k++){const y=hz+6+hash(k,sd+7)%(H-hz-6),x_=hash(sd,k+21)%W;R(x_,y,6+k%9,2,k%3?gr[1]:mixc(gr[0],gd,.4))}
  const cy0=hz+(H-hz)*.42,ry=(H-hz)*.3,rx=W*.36,cl=stone?'#a39b8e':mixc(gr[0],'#e9d9a6',.35); /* clareira onde os regimentos se enfrentam: elipse em degraus de pixel */
  for(let y=-ry;y<=ry;y+=2){const w=Math.round(rx*Math.sqrt(1-(y/ry)**2));R(W/2-w,Math.round(cy0+y),w*2,2,cl)}
  for(let y=-ry;y<=ry;y+=2){const w=Math.round(rx*Math.sqrt(1-(y/ry)**2));for(let s of[-1,1])for(let k=0;k<w*.12;k+=2)R(W/2+s*(w-k)-1,Math.round(cy0+y),1,2,mixc(cl,gr[0],.5))}
  if(stone){for(let k=-14;k<=14;k++){const x0=W/2+k*6,x1=W/2+k*46;g.strokeStyle='rgba(60,52,44,.3)';g.lineWidth=1;g.beginPath();g.moveTo(x0,hz+4);g.lineTo(x1,H);g.stroke()}}
  else for(let k=0;k<110;k++){const y=hz+6+((hash(k,sd+7)%1000)/1000)**.7*(H-hz-8),s=1+Math.round((y-hz)/(H-hz)*2),x_=hash(sd,k+21)%W;
    R(x_,y-s*2,1,s*2,gd);R(x_-s,y-s,1,s,gd);R(x_+s,y-s,1,s,gd);R(x_+1,y-s*2,1,1,gl)} // tufos de capim em V
  R(0,hz+4,W,1,'rgba(0,0,0,.18)');
  for(let k=0;k<14;k++){const a=k/13;g.fillStyle=`rgba(8,10,20,${.22*(1-a)})`;g.fillRect(k*2,0,2,H);g.fillRect(W-k*2-2,0,2,H)} // escurece as bordas
  if(B.night)R(0,0,W,H,'rgba(10,20,60,.32)');else if(B.wx!='rain')R(0,0,W,hz,'rgba(255,200,120,.06)');
  return B.cbgs[key]=c}
const HDI={},HDS=new Map,TIM={},hdImg=k=>{const im=HDI[k]||(HDI[k]=Object.assign(new Image(),{src:`assets/units/hd/${k}.webp`}));return imgOk(im)?im:null};
function hdSheet(u,f,mine){ /* folha em alta (10 poses de 312x288) com a farda na cor da facção; nula enquanto a imagem não chega */
  const k=u.ld?'ld':u.type,key=[k,hue(f),mine].join();if(HDS.has(key))return HDS.get(key);const im=hdImg(k);if(!im)return null;
  const[c,g]=mk(im.width,im.height);g.drawImage(im,0,0);const d=g.getImageData(0,0,c.width,c.height),p=d.data,H=hue(f)/360,Sa=mine?.78:.52;
  for(let i=0;i<p.length;i+=4){if(!p[i+3]||p[i+2]<=p[i]||p[i+2]<p[i+1])continue;const[h,s,l]=rgb2hsl(p[i],p[i+1],p[i+2]);if(h>.53&&h<.74&&s>.3){const q=hsl2rgb(H,Sa*Math.min(1,s+.2),l);p[i]=q[0];p[i+1]=q[1];p[i+2]=q[2]}}
  g.putImageData(d,0,0);const P=[];for(let i=0;i<10;i++){const[q,h]=mk(312,288);h.drawImage(c,-i*312,0);P.push(q)}HDS.set(key,P);return P} // uma tela por pose: fica na placa de vídeo e desenha rápido
function clashWarm(){ /* durante o posicionamento: pinta as folhas e ensaia a cena por baixo do campo, para o primeiro golpe não engasgar */
  const b0=B,rep=sd=>[...new Map(B.units.filter(u=>u.side==sd).map(u=>[u.ld?'ld':u.type,u])).values()],A=rep(0),D=rep(1),L=[...A,...D],Q=[];if(!CFG.clash||!A.length||!D.length)return;
  for(let i=0;i<Math.max(A.length,D.length);i++)for(const p of[.15,.33,.39])Q.push([A[i%A.length],D[i%D.length],p]);
  {const seen_={};B.T.forEach((r,y)=>r.forEach((_,x_)=>{const k=bgKey({x:x_,y});if(!seen_[k]){seen_[k]=1;Q.push([A[0],{...D[0],x:x_,y},.2])}}))} // um ensaio por cenário deste campo
  let n=0;(function go(){if(B!==b0||n++>400)return;if(L.length){const u=L[0];if(hdSheet(u,u.side?B.was:B.af,u.side==B.ps))L.shift()}
    else if(Q.length&&!B.clash&&!B.cut&&!document.hidden){const[a,t,p]=Q.shift(),now=Date.now();B.clash={a,t,ha0:a.hp,ht0:t.hp,d0:1,d1:1,crit:p>.35,ang:'frente',shot:false,s0:1,s1:1,start:now-p*CLASH,until:now,dur:CLASH};x.save();x.setTransform(RS,0,0,RS,0,0);try{drawClash(now)}finally{x.restore();B.clash=null}drawBattle()}
    if(L.length||Q.length)setTimeout(go,60)})()}
const PUF={},puf=col=>PUF[col]||(PUF[col]=(()=>{const[c,h]=mk(64,64),g=h.createRadialGradient(32,29,3,32,32,32);g.addColorStop(0,`rgba(${col},1)`);g.addColorStop(.6,`rgba(${col},.55)`);g.addColorStop(1,`rgba(${col},0)`);h.fillStyle=g;h.fillRect(0,0,64,64);return c})()); // bolinha macia de poeira, fumaça ou luz
const LOW=[0,1,2,3,4,5,6,7,9,14],E3=t=>1-(1-Math.min(1,Math.max(0,t)))**3,SS=t=>(t=Math.min(1,Math.max(0,t)))*t*(3-2*t),C01=t=>Math.min(1,Math.max(0,t)),HZ=(a,b)=>(hash(a,b)%1000)/1000;
const ROWF=r=>r<.35?.3:r<.7?.3+(r-.35)/.35*.32:r<.84?.62+(r-.7)/.14*.38:1+(r-.84)/.16*.28; // quanto cada linha do cenário acompanha a câmera: céu quase parado, chão da frente mais rápido
const FEET=.84; // linha do cenário onde as tropas pisam
function bigBG(c){if(c.big)return c.big;const[b,g]=mk(c.width*3,c.height*3);g.imageSmoothingEnabled=false;g.drawImage(c,0,0,b.width,b.height);return c.big=b}
function foreG(cw,ch){ /* plantas bem perto da câmera, escuras e fora de foco, nos cantos: passam mais rápido que tudo */
  const k=objOk(B.bio.tree)?B.bio.tree:'moita',key=[k,cw,ch,B.kind].join();if(B.fgc?.key==key)return B.fgc;if(!objOk(k)||!objOk('moita'))return null;
  const q=5,W=Math.round(cw*2/q),H=Math.round(ch*.62/q),[c,g]=mk(W,H),st=B.kind=='cerco'||fxOn('cidade');
  for(let i=0;i<14;i++){const s=i%2?1:-1,d=HZ(i,7),X=W/2+s*(W*(.215+.17*d)),t=!st&&i<8;objDraw(g,t?k:'moita',i,X,H+4+HZ(i,3)*10,(t?H/70*(.8+.5*HZ(i,5)):H/60*(.6+.5*HZ(i,9))),i%3==0)}
  g.globalCompositeOperation='source-atop';g.fillStyle=B.night?'rgba(6,10,22,.9)':'rgba(18,22,14,.84)';g.fillRect(0,0,W,H);const[m,h]=mk(W/3|0,H/3|0);h.drawImage(c,0,0,m.width,m.height);g.clearRect(0,0,W,H);g.imageSmoothingEnabled=true;g.drawImage(m,0,0,W,H);c.key=key;c.q=q;return B.fgc=c} // reduz e amplia: desfoca em qualquer navegador
/* movimento de quem ataca. q: 0 na saída, 1 no impacto; devolve deslocamento para a frente, altura, giro, esticada e pose */
function actPose(q,ms,ranged,art,mount,H,gap){
  const o={dx:0,dy:0,rot:0,sx:1,sy:1,fr:0,run:0};if(q<=0||q>=2)return null;
  if(ranged){if(q<.55){const e=SS(q/.3);o.fr=6;o.sy=1-.03*e;o.sx=1+.02*e;o.dx=-H*.02*e}
    else if(q<1.45){const e=q-.55,r=Math.exp(-e*7);o.fr=7;o.dx=-H*(art?.16:.09)*r*Math.min(1,e*30);o.rot=-(art?.05:.09)*r;o.sx=1-.05*r}
    else{const e=SS((q-1.45)/.5);o.fr=e<.5?6:0}return o}
  if(q<.22){const e=SS(q/.22);o.fr=mount?2:3;o.dx=-H*.12*e;o.sy=1-.09*e;o.sx=1+.07*e;o.rot=-.07*e} // toma impulso
  else if(q<.84){const e=(q-.22)/.62;o.fr=2+Math.floor(ms/(mount?75:62))%4;o.run=1;o.dx=-H*.12+(gap+H*.12)*(e**1.7);o.dy=-Math.abs(Math.sin(ms/62*Math.PI/2))*H*(mount?.035:.03);o.rot=(mount?.05:.13)*Math.min(1,e*3);o.sx=1+.05*e} // corre
  else if(q<1){const e=(q-.84)/.16;o.fr=6;o.dx=gap;o.dy=-Math.sin(e*Math.PI)*H*(mount?.1:.07);o.rot=-.12*(1-e);o.sy=1.06} // ergue a arma
  else if(q<1.3){const e=(q-1)/.3,r=Math.exp(-e*4);o.fr=7;o.dx=gap+H*.09*E3(e*3);o.sx=1+.12*r;o.sy=1-.06*r;o.rot=.07*r} // golpe
  else{const e=(q-1.3)/.7,s=SS(e);o.fr=mount?2+Math.floor(ms/90)%4:e<.85?3:0;o.dx=(gap+H*.09)*(1-s);o.dy=mount?0:-Math.sin(Math.PI*C01(e/.85))*H*.24;o.rot=mount?0:-.1*Math.sin(Math.PI*e);o.run=mount?1:0} // salta de volta
  return o}
function hurtPose(e,dead,mount,H){ /* quem apanha: recua, balança e volta; se cai, voa para trás e quica no chão */
  const o={dx:0,dy:0,rot:0,sx:1,sy:1,fr:8};if(!dead){if(e>620)return null;const k=(1-Math.exp(-e/45))*Math.exp(-Math.max(0,e-140)/170);o.dx=-H*.2*k;o.rot=-.16*k;o.sx=1-.07*Math.exp(-e/70);o.sy=1+.05*Math.exp(-e/70);if(e>470)o.fr=0;return o}
  const t=e/520,b=t>1?Math.max(0,Math.sin((t-1)*Math.PI/.45))*(t<1.45?1:0):0;o.dx=-H*.5*E3(t);o.dy=t<1?-Math.sin(Math.PI*t)*H*(mount?.12:.34):-b*H*.05;
  if(t<1)o.rot=-(mount?.3:1.25)*t;else{o.fr=9;o.sy=1-.12*Math.exp(-(t-1)*9)}return o}
function drawClash(now){
  const c=B.clash,k0=c.d1>0?1:CLONE,raw=(now-c.start)/c.dur,p=raw*k0,TL=CLASH/CLSLOW,cw=cvW(),ch=cvH(),calm=CFG.calm,ms=p*TL,EV=[[c.a,c.t,FA_,c.d0,1],[c.t,c.a,FB_,c.d1,0]].filter(e=>e[4]||c.d1>0);
  const L_=c.a.side==0?c.a:c.t,R_=L_==c.a?c.t:c.a,sg=u=>u==L_?-1:1,op=E3(raw/.05)*(1-C01((raw-.95)/.05)**2);
  // tempo da cena: congela um instante no impacto e recupera logo depois
  let w=p;for(const[, ,F,,at]of EV){const h=F[1],d=calm?0:c.crit&&at?.036:.02,r=.12;if(p>h&&p<h+r)w=p<h+d?h+.0005:h+(p-h-d)*r/(r-d)}
  const T=now/1000,hb=Math.round(Math.max(116,Math.min(150,ch*.15))),U=Math.min(cw/1440,ch/860),VH_=ch-hb;
  const bg=bigBG(clashBG(c.t)),bw=Math.max(cw*1.26,VH_*1.16*bg.width/bg.height),bh=bw*bg.height/bg.width,by=VH_+8-bh,FY=by+bh*FEET,Hf=ch*.44,A=cw*.2,PY=FY-Hf*.34;
  const mount=u=>!u.ld&&(u.type=='cav'||u.type=='lan'),rng=u=>!u.ld&&['art','ati','jag','can'].includes(u.type)||c.shot, /* quem tem arma de fogo ou arco atira, mesmo de perto */gap=u=>A*2-Hf*(mount(u)?.86:.62);
  // câmera: abre larga, fecha em quem ataca, corre com ele e bate junto no alvo
  const s1=sg(c.a),s2=-s1,sh=rng(c.a),sr=rng(c.t),K=[[0,0,1],[.12,s1*.10,1.12],[.23,s1*.11,sh?1.3:1.2],[.31,sh?s1*.09:s1*.02,sh?1.3:1.22],[FA_[1],s2*.11,c.crit?1.5:1.38],c.t.hp<=0?[.5,s2*.17,1.2]:[.5,s2*.09,1.3]];
  if(c.d1>0)K.push([.59,s2*.10,1.18],[.69,s2*.11,sr?1.3:1.2],[.76,sr?s2*.09:s2*.02,1.22],[FB_[1],s1*.11,1.38],[.92,s1*(c.a.hp<=0?.16:.05),1.16],[1,0,1]);else K.push(c.t.hp<=0?[.6,s2*.17,1.24]:[.6,s2*.06,1.14],[CLONE,0,1.02]);
  let cx=0,z=1;{let i=0;while(i<K.length-2&&w>K[i+1][0])i++;const a=K[i],b=K[i+1],e=SS((w-a[0])/(b[0]-a[0]));cx=a[1]+(b[1]-a[1])*e;z=a[2]+(b[2]-a[2])*e}
  if(calm){cx=0;z=1.06}else{cx+=Math.sin(T*.9)*.004;z+=Math.sin(T*.7)*.006}
  cx*=cw;{const lim=Math.max(0,(bw/2-cw/2/z)/1.3-6);cx=Math.max(-lim,Math.min(lim,cx))}
  let qx=0,qy=0,roll_=0;if(!calm&&CFG.shake)for(const[a,,F,,at]of EV){const e=(p-F[1])*TL;if(e>0&&e<420){const m=(c.crit&&at?22:12)*U*Math.exp(-e/110);qx+=Math.sin(e*.11)*m;qy+=Math.cos(e*.143)*m*.7;roll_+=sg(a)*-.012*Math.exp(-e/120)*(c.crit&&at?1.6:1)*Math.cos(e*.05)}}
  EV.forEach(([a,,F],i)=>{const r=rng(a),t0=F[0]+(F[1]-F[0])*(r?.55:1);if(!c['s'+i]&&p>=t0){c['s'+i]=1;sfx.strike(a.type,r)}}); // som na hora do golpe
  x.save();const vh=ch*op;x.fillStyle=`rgba(10,11,8,${.8*op})`;x.fillRect(0,0,cw,ch);x.beginPath();x.rect(0,(ch-vh)/2,cw,vh);x.clip();
  x.save();x.beginPath();x.rect(0,0,cw,VH_+2);x.clip();x.translate(cw/2+qx,PY+qy);x.rotate(roll_);x.scale(z,z);x.translate(0,-PY);x.imageSmoothingEnabled=false;
  {const st=(r0,r1)=>{const f=ROWF((r0+r1)/2),sy=Math.round(r0*bg.height),sh_=Math.max(1,Math.round(r1*bg.height)-sy);x.drawImage(bg,0,sy,bg.width,sh_,-bw/2-cx*f,by+r0*bh,bw,(r1-r0)*bh+1.2)};
    st(0,.35);for(let r=.35;r<.999;r+=.0125)st(r,Math.min(1,r+.0125))} // cada linha do chão desliza no seu ritmo: dá a perspectiva
  const wx_=(X,r)=>X-cx*ROWF(r),rowY=r=>by+bh*r;
  // névoa clara sobre o fundo, para as tropas saltarem
  {const g=x.createLinearGradient(0,rowY(.5),0,rowY(.8));g.addColorStop(0,'rgba(255,240,210,0)');g.addColorStop(.6,B.night?'rgba(90,110,170,.16)':'rgba(255,240,210,.2)');g.addColorStop(1,'rgba(255,240,210,0)');x.fillStyle=g;x.fillRect(-bw,rowY(.5),bw*2,bh*.3)}
  // o resto do exército ao longe, em duas fileiras de cada lado
  for(const u of[L_,R_]){const d=-sg(u),f=u.side?B.was:B.af,mine=u.side==B.ps,v={type:u.ld||u.type=='art'||u.type=='can'?'inf':u.type,sk:u.sk,ph:0},n=CFG.q?9:4;
    for(let i=n-1;i>=0;i--){const r=.735+(i%2)*.022,H=Hf*(.25+(i%2)*.04),X=wx_(-d*(A*.95+cw*(.05+i*.043)+HZ(i,u.side)*12),r),run=EV.some(([a,,F])=>a==u&&w>F[0]&&w<F[1]+.08),fr=animFr(v,run?'andar':'parado',now+i*173,0),hop=run?Math.abs(Math.sin(T*9+i))*4*U:0;
      x.save();x.globalAlpha=.86;x.translate(X,rowY(r)-hop);x.scale(d,1);x.drawImage(sprite(v,f,mine,fr),-H*.54,-H*.97,H*1.083,H);x.restore()}}
  const Wf=Hf*312/288,put=(u,fr,X,Y,H,d,o,al=1,wh=0)=>{const f=u.side?B.was:B.af,mine=u.side==B.ps,s=hdSheet(u,f,mine),W=H*312/288;x.save();x.globalAlpha*=al;x.translate(X,Y);x.scale(d,1);x.rotate(o.rot||0);x.scale(o.sx||1,o.sy||1);x.imageSmoothingEnabled=!!s;x.imageSmoothingQuality='medium';
    const dr=()=>s?x.drawImage(s[fr],-W/2,-H*.972,W,H):x.drawImage(sprite(u,f,mine,-1-LOW[fr]),-W/2,-H*.972,W,H);dr();if(wh){x.globalCompositeOperation='lighter';x.globalAlpha=al*wh;dr();dr()}x.restore()};
  const shadow=(X,Y,H,al=.34)=>{x.fillStyle=`rgba(10,10,6,${al})`;x.beginPath();x.ellipse(X,Y,H*.3,H*.05,0,0,7);x.fill()},
    puff_=(X,Y,r,a,col)=>{if(a<=0||r<=0)return;const o=x.globalAlpha,sm=x.imageSmoothingEnabled;x.globalAlpha=o*Math.min(1,a);x.imageSmoothingEnabled=true;x.drawImage(puf(col),X-r,Y-r,r*2,r*2);x.globalAlpha=o;x.imageSmoothingEnabled=sm},
    dustC=B.kind=='cerco'||fxOn('cidade')?'196,186,168':B.wx=='rain'?'150,140,120':'216,190,146';
  // postos do regimento: o da frente grande no plano da câmera, os outros recuados para o fundo
  const POS=[[0,0,1],[-.74,-.17,.78],[-.2,-.27,.68],[-1.22,-.24,.7],[-.72,-.38,.58]],FX=[],INF={};
  const side=u=>{const d=-sg(u),ia=EV.findIndex(e=>e[0]==u),ih=EV.findIndex(e=>e[1]==u),E=EV[ia],Hh=EV[ih],isA=u==c.a,h0=isA?c.ha0:c.ht0,dmg=isA?c.d1:c.d0,hitT=isA?FB_[1]:FA_[1],on=dmg>0&&p>=hitT,hp=on?h0-dmg:h0,
      n0=Math.max(1,Math.min(5,Math.ceil(h0/2))),n1=on?(hp>0?Math.min(n0,Math.ceil(hp/2)):0):n0,r=rng(u),mt=mount(u),back=c.ang=='retaguarda'&&!isA&&p<FA_[1]+.05;
    INF[u==L_?'l':'r']={u,h0,hp,dmg,on,hitT,isA};
    for(let k=n0-1;k>=0;k--){const v=k&&u.ld?{...u,ld:false,type:'inf'}:u,[px,py,ps]=POS[k],H=Hf*ps,row=FEET+py*Hf/bh*.42,X0=wx_(sg(u)*A+px*Hf*.62*d,row),Y=rowY(row),fell=on&&k>=n1,lag=k*.016,dd=back?-d:d;
      let o=null,q=-1;if(E){q=(w-lag-E[2][0])/(E[2][1]-E[2][0]);if(!(fell))o=actPose(q,ms+k*70,r,u.type=='art',mt,H,gap(u)*(k?.8:1))}
      let hu=0;if(on&&dmg>0){const e=(w-hitT)*TL-k*45;if(e>=0&&(k==0||fell||e<500)){const hz=hurtPose(e,fell,mt||u.type=='can'||u.type=='art',H);if(hz){o=hz;hu=e;if(fell)o.dead=1}}}
      if(!o){const b=Math.sin(T*2.6+k*1.7+(u.ph||0)*6);o={dx:0,dy:0,rot:b*.006,sx:1-b*.006,sy:1+b*.014,fr:Math.floor(T*1.5+k*.6)%2}} // parado: respira
      const X=X0+o.dx*d,g=1+Math.min(0,o.dy)/H;
      if(u.type=='can'){x.fillStyle='rgba(58,128,150,.75)';x.beginPath();x.ellipse(X0,Y+H*.01,H*.62,H*.085,0,0,7);x.fill();x.strokeStyle='rgba(225,245,250,.6)';x.lineWidth=1.6;for(let i=0;i<3;i++){const e=(T*.5+i/3)%1;x.globalAlpha=1-e;x.beginPath();x.ellipse(X0,Y+H*.01,H*(.34+.3*e),H*(.045+.04*e),0,0,7);x.stroke()}x.globalAlpha=1} // canoa sempre na água
      else shadow(X,Y+2,H*(.7+.3*g),(o.fr==9?.22:.36)*(k?.8:1));
      if(o.run&&!calm)for(let j=3;j>0;j--){const a=actPose(q-j*.045,ms-j*36,r,0,mt,H,gap(u)*(k?.8:1));if(a?.run)put(v,a.fr,X0+a.dx*d,Y+a.dy,H,dd,a,.2-j*.045)} // rastro da corrida
      put(v,o.fr,X,Y+o.dy,H,dd,o,1,hu>0&&hu<90&&!calm?.5*(1-hu/90)+.1:0);
      if(!r&&E&&!calm&&q>.2&&q<1.5)for(let j=0;j<9;j++){const qj=.24+j*.068,e=(q-qj)/.6;if(e<=0||e>=1)continue;const a=actPose(qj,0,0,0,mt,H,gap(u)*(k?.8:1));puff_(X0+a.dx*d-d*H*(.12+.14*e),Y-H*(.02+.09*e)-HZ(j,k)*H*.04,H*(.05+.13*e)*(mt?1.35:1),.5*(1-e),dustC)} // poeira das passadas
      if(o.dead&&hu>500){const e=(hu-500)/520;for(let j=0;j<6&&e<1;j++)puff_(X+(j-2.5)*H*.13*(1+e),Y-H*.03-e*H*.05,H*(.07+.12*e),.5*(1-e),dustC)}
      if(r&&E&&q>.55&&q<2.2&&!fell){const e=(q-.55)*(E[2][1]-E[2][0])*TL,ar=u.type=='art',bow=u.type=='can',mx=X+d*H*(ar?.5:.44),my=Y-H*(ar?.3:.36);if(!bow)FX.push(()=>{ // clarão e fumaça do disparo
        if(e<110){const a=1-e/110,R=H*(ar?.42:.24)*(.6+.4*a);x.save();x.globalCompositeOperation='lighter';puff_(mx,my,R*1.6,.8*a,'255,180,70');x.translate(mx,my);x.fillStyle=`rgba(255,244,196,${a})`;x.beginPath();for(let i=0;i<14;i++){const an=i/14*6.283,l=R*(i%2?.3:.6+.4*HZ(i,k));x.lineTo(Math.cos(an)*l*(Math.cos(an)*d>0?1.5:.5),Math.sin(an)*l*.6)}x.fill();x.restore()}
        for(let j=0;j<(ar?9:6);j++){const s=e/(700+j*130);if(s<1)puff_(mx+d*H*(.06+E3(s)*(.12+j*.05)),my-H*(.02+.2*s*HZ(j,k+2)),H*(.05+.15*E3(s))*(ar?1.5:1),.55*(1-s),'236,232,222')}})}
    }};
  const first=c.a==L_?[R_,L_]:[L_,R_],front=p<.5?first:[...first].reverse();front.forEach(side); // quem está agindo passa pela frente
  FX.forEach(f=>f());
  // projéteis, golpe, faíscas, onda de choque e detritos
  EV.forEach(([a,t,F,dmg,at])=>{const q=(w-F[0])/(F[1]-F[0]),d=-sg(a),r=rng(a),X=wx_(sg(t)*A,FEET),Y=FY-Hf*.36,art=!a.ld&&a.type=='art',bow=!a.ld&&a.type=='can',crit=c.crit&&at;
    if(r&&q>.57&&q<1){const e=(q-.57)/.43,x0=wx_(sg(a)*A,FEET)+d*Hf*.5,y0=FY-Hf*(art?.3:.36),n=Math.max(1,Math.min(5,Math.ceil((at?c.ha0:c.ht0)/2)));
      if(art){const bx=x0+(X-x0)*e,by_=y0-Math.sin(e*Math.PI)*Hf*.55;for(let j=1;j<8;j++){const f=e-j*.035;if(f>0)puff_(x0+(X-x0)*f,y0-Math.sin(f*Math.PI)*Hf*.55,Hf*(.035+j*.006),.34-j*.04,'220,214,204')}x.fillStyle='#191714';x.beginPath();x.arc(bx,by_,Hf*.05,0,7);x.fill();x.fillStyle='#777268';x.beginPath();x.arc(bx-Hf*.015,by_-Hf*.018,Hf*.016,0,7);x.fill()}
      else for(let j=0;j<n;j++){const f=C01(e*1.12-j*.03),bx=x0+(X-x0)*f,yy=y0+(HZ(j,at)-.5)*Hf*.2-(bow?Math.sin(f*Math.PI)*Hf*.1:0);if(f<=0||f>=1)continue;const l=Hf*(bow?.34:.6)*Math.min(1,f*3),g=x.createLinearGradient(bx-d*l,0,bx,0);g.addColorStop(0,'rgba(255,240,190,0)');g.addColorStop(1,bow?'#e8d8b0':'#fff6d0');x.strokeStyle=g;x.lineWidth=(bow?3.4:4.5)*U;x.beginPath();x.moveTo(bx-d*l,yy);x.lineTo(bx,yy);x.stroke();if(bow){x.fillStyle='#dfe3e0';x.beginPath();x.moveTo(bx+d*Hf*.05,yy);x.lineTo(bx-d*4,yy-5*U);x.lineTo(bx-d*4,yy+5*U);x.fill()}}}
    const e=(p-F[1])*TL;if(e<0||e>900||dmg<=0)return;
    if(!r&&e<230){const k=E3(e/130),al=1-C01((e-90)/140),R=Hf*(crit?.62:.5);x.save();x.translate(X-d*Hf*.06,Y+Hf*.02);x.scale(d,1);x.rotate(-.5);const a0=-2.3,a1=a0+2.9*k,at_=Math.max(a0,a1-1.9);x.globalAlpha=al;x.globalCompositeOperation='lighter';
      for(const[wd,col]of[[1,'rgba(255,214,120,.55)'],[.55,'#fffbe8']]){x.fillStyle=col;x.beginPath();for(let i=0;i<=16;i++){const an=at_+(a1-at_)*i/16;x.lineTo(Math.cos(an)*R,Math.sin(an)*R*.8)}for(let i=16;i>=0;i--){const f=i/16,an=at_+(a1-at_)*f,rr=R-Hf*.17*wd*Math.sin(f*Math.PI*.92);x.lineTo(Math.cos(an)*rr,Math.sin(an)*rr*.8)}x.fill()}x.restore()} // risco da lâmina, fino nas pontas
    x.save();x.globalCompositeOperation='lighter';if(e<150){const s=1-e/150,R=Hf*(crit?.44:.3)*(1.25-s*.4);puff_(X,Y,R*1.4,.6*s,'255,190,90');x.translate(X,Y);x.rotate(.35);x.fillStyle=`rgba(255,252,236,${s})`;x.beginPath();for(let i=0;i<16;i++){const an=i/16*6.283,l=i%2?R*.17:R*(i%4?.62:1);x.lineTo(Math.cos(an)*l,Math.sin(an)*l)}x.fill()}x.restore();
    if(e<360){const s=e/360;x.strokeStyle=`rgba(255,240,205,${.8*(1-s)})`;x.lineWidth=(1-s)*9*U+1;x.beginPath();x.ellipse(X,FY-2,Hf*(.2+.75*E3(s)),Hf*(.04+.13*E3(s)),0,0,7);x.stroke()} // onda no chão
    if(!calm){const n=crit?30:18;x.lineCap='round';for(let i=0;i<n;i++){const an=(HZ(i,at+4)-.5)*2.5+(d>0?0:Math.PI),v=Hf*(1.1+2.3*HZ(i,at+9)),s=e/1000,dr=Math.exp(-s*3.2),px=X+Math.cos(an)*v*(1-dr)/3.2,py=Y+Math.sin(an)*v*(1-dr)/3.2+Hf*1.1*s*s,l=C01(1-e/(340+300*HZ(i,2)));if(l<=0)continue;const tx=Math.cos(an)*v*dr*.03,ty=(Math.sin(an)*v*dr+Hf*2.2*s)*.03;x.strokeStyle=i%3?`rgba(255,205,96,${l})`:`rgba(255,250,232,${l})`;x.lineWidth=(1.4+3*HZ(i,6))*U*l+.5;x.beginPath();x.moveTo(px-tx,py-ty);x.lineTo(px+tx,py+ty);x.stroke()}
      for(let i=0;i<(art?22:9);i++){const v=HZ(i,at+14),s=e/1000,px=X+(HZ(i,3)-.5)*Hf*(.4+2.2*s),py=FY-Hf*(1.5+1.3*v)*s+Hf*2.6*s*s;if(py>FY+2||e>800)continue;x.save();x.translate(px,py);x.rotate(s*9*(v-.4));x.fillStyle=i%2?'#5a4830':'#8a7450';const z_=(3+6*v)*U*(art?1.5:1);x.fillRect(-z_/2,-z_/2,z_,z_*.7);x.restore()}} // torrões de chão
    if(art)for(let j=0;j<12;j++){const s=e/(620+j*24);if(s<1)puff_(X+(HZ(j,1)-.5)*Hf*(.5+.7*E3(s)),Y+Hf*.2-HZ(j,5)*Hf*.6*E3(s),Hf*(.1+.24*E3(s)),.7*(1-s),j<4&&s<.4?'255,170,70':'120,110,98')}});
  // ar da cena: poeira de luz, brasas à noite, chuva em dois planos
  if(!calm&&CFG.q){if(B.wx!='rain'){for(let i=0;i<26;i++){const dp=.6+1.1*HZ(i,31),X=((HZ(i,11)*2-1)*bw*.6+T*(8+14*HZ(i,8))-cx*dp+bw*2)%(bw*1.2)-bw*.6,Y=FY-HZ(i,5)*Hf*1.7+Math.sin(T*.8+i)*9;x.fillStyle=B.night?`rgba(255,190,90,${.25+.35*Math.abs(Math.sin(T*1.7+i))})`:`rgba(255,246,214,${.16+.3*Math.abs(Math.sin(T*.9+i))})`;const r=(1+2.2*HZ(i,21))*dp*U;x.beginPath();x.arc(X,Y,r,0,7);x.fill()}}}
  x.restore();
  {const g=foreG(cw,ch);if(g){const f=1.9,W=g.width*g.q,H=g.height*g.q,zz=1+(z-1)*1.7;x.save();x.beginPath();x.rect(0,0,cw,VH_+2);x.clip();x.imageSmoothingEnabled=true;x.translate(cw/2+qx*1.6-cx*f,VH_+6+qy*1.4);x.scale(zz,zz);x.drawImage(g,-W/2,-H+10*U+(z-1)*H*.25,W,H);x.restore()}}
  if(B.wx=='rain'&&!calm)for(const[n,l,v,a]of[[70,16,.9,.3],[34,34,1.5,.42]]){x.strokeStyle=`rgba(206,222,238,${a})`;x.lineWidth=l/15;x.beginPath();for(let i=0;i<n;i++){const X=(HZ(i,n)*cw*1.2-now*v*.22-cx*l/20)%(cw*1.2),Y=(HZ(n,i)*VH_+now*v)%VH_,q=X<0?X+cw*1.2:X;x.moveTo(q,Y);x.lineTo(q-l*.24,Y+l)}x.stroke()}
  // luz: bordas escuras, clarão no impacto, riscos de velocidade na corrida
  {const g=x.createRadialGradient(cw/2,VH_*.55,VH_*.45,cw/2,VH_*.55,cw*.72);g.addColorStop(0,'rgba(8,9,6,0)');g.addColorStop(1,'rgba(8,9,6,.58)');x.fillStyle=g;x.fillRect(0,0,cw,VH_+2)}
  if(!calm)EV.forEach(([a,,F,dmg,at])=>{const q=(w-F[0])/(F[1]-F[0]),d=-sg(a),e=(p-F[1])*TL;
    if(!rng(a)&&q>.3&&q<1||rng(a)&&q>.6&&q<1){const al=Math.sin(Math.PI*C01((q-.3)/.7));for(let i=0;i<26;i++){const l=cw*(.08+.2*HZ(i,2)),y=VH_*HZ(i,13),b=Math.abs(y/VH_-.5)*2,X=((HZ(i,4)*cw*1.5-d*now*(1.6+HZ(i,7)*1.5))%(cw*1.5)+cw*1.5)%(cw*1.5)-cw*.25;x.fillStyle=`rgba(255,250,232,${.34*al*b})`;x.fillRect(X,y,l,(1+2*HZ(i,9))*U)}}
    if(dmg>0&&e>=0&&e<(c.crit&&at?120:70)){x.fillStyle=`rgba(255,250,235,${(c.crit&&at?.55:.32)*(1-e/(c.crit&&at?120:70))})`;x.fillRect(0,0,cw,VH_+2)}
    if(c.crit&&at&&e>=0&&e<420){const X=cw/2+(sg(a)*-A-cx)*z,Y=PY-Hf*.02,s=1-e/420;x.save();x.translate(X,Y);x.fillStyle=`rgba(255,248,224,${.5*s})`;for(let i=0;i<34;i++){const an=i/34*6.283+HZ(i,1)*.12,r0=Hf*(.75+.4*HZ(i,3))*(1+.5*(1-s)),wd=.012+.02*HZ(i,5);x.beginPath();x.moveTo(Math.cos(an)*r0,Math.sin(an)*r0);x.lineTo(Math.cos(an-wd)*cw,Math.sin(an-wd)*cw);x.lineTo(Math.cos(an+wd)*cw,Math.sin(an+wd)*cw);x.fill()}x.restore()}}); // crítico: riscos que convergem no alvo
  const F_=(n,w_=800,it='italic ')=>`${it}${w_} ${Math.round(n*U)}px ${FTI}`,tx=(t,X,Y,al,col,font,ow=5)=>{x.font=font;x.textAlign=al;x.textBaseline='middle';x.lineJoin='round';if(ow){x.lineWidth=ow*U;x.strokeStyle='#14150f';x.strokeText(t,X,Y+1.5*U);x.strokeText(t,X,Y)}x.fillStyle=col;x.fillText(t,X,Y)};
  // números de dano: batem grandes, assentam e sobem
  Object.values(INF).forEach(s=>{if(!s.on||s.dmg<=0)return;const e=(p-s.hitT)*TL;if(e>1050)return;const b=C01(e/170),k=e<170?2.1-1.1*E3(b)-.12*Math.sin(b*Math.PI):1,X=cw/2+(sg(s.u)*A-cx)*z+sg(s.u)*20*U,Y=PY-Hf*.44*z-46*U*E3(e/900),cr=c.crit&&!s.isA;
    x.save();x.globalAlpha=1-C01((e-800)/250);x.translate(X,Y);x.scale(k,k);x.rotate(-.05);tx(s.dmg,0,0,'center',cr?'#ffd257':'#fffaf0',F_(cr?132:104),13);if(cr)tx('Crítico!',0,-88*U,'center','#ff9a58',F_(48),9);if(s.hp<=0&&e>420)tx('Derrotado',0,78*U,'center','#ff8468',F_(42),8);x.restore()});
  // placar: cada lado some para o centro na cor do time, retrato saindo por cima
  {const y0=ch-hb,sl=1-E3((raw-.02)/.1);x.fillStyle='#1b1d16';x.fillRect(0,y0,cw,hb);
    [[INF.l,1],[INF.r,-1]].forEach(([s,d])=>{const u=s.u,mine=u.side==B.ps,f=u.side?B.was:B.af,X=v=>d>0?v:cw-v,W=cw*.42,g=x.createLinearGradient(X(0),0,X(W),0),col=mine?[['#2f638f',0],['rgba(35,76,112,.85)',.45],['rgba(29,64,100,0)',1]]:[['#8c3d31',0],['rgba(103,38,32,.85)',.45],['rgba(77,26,23,0)',1]];col.forEach(([k,v])=>g.addColorStop(v,k));x.fillStyle=g;x.fillRect(d>0?0:cw-W,y0,W,hb);
      const im=u.ld?leadIm(f):(()=>{const k=u.type+f,src=!TIM[k]&&troopArt(u.type,f);if(src)TIM[k]=Object.assign(new Image(),{src});return imgOk(TIM[k])?TIM[k]:null})(),PH=hb*1.72,on=p>=s.hitT&&s.dmg>0,e=(p-s.hitT)*TL,sk=on&&e<260&&!calm?Math.sin(e*.12)*7*U*(1-e/260):0,pw=PH*.75;
      if(im){x.save();x.beginPath();x.rect(0,0,cw,ch);x.clip();x.translate(X(pw*.56-sl*pw)+sk,ch);x.scale(d,1);x.imageSmoothingEnabled=true;x.imageSmoothingQuality='high';const w_=PH*im.width/im.height;x.shadowColor='rgba(10,10,6,.6)';x.shadowBlur=10;x.drawImage(im,-w_/2,-PH*1.0+PH*.06,w_,PH);x.restore()}
      const a0=d>0?'left':'right',a1=d>0?'right':'left',xi=X(pw*1.06+8*U),xo=X(cw*.385),yN=y0+hb*.27,yB=y0+hb*.7,v=on?s.h0-s.dmg*E3((e-60)/300):s.h0,gh=on?s.h0-s.dmg*SS((e-420)/420):s.h0,L=Math.abs(xo-xi),bx=Math.min(xi,xo),bH=17*U,m=u.max;
      tx(nmOf(u),xi,yN,a0,'#fffaf0',F_(31,800,''),5);tx(`${Math.max(0,Math.round(v))}/${m}`,xo,yN+2*U,a1,on&&e<900?'#ffb08c':'#fffaf0',`700 ${Math.round(25*U)}px ${FNU}`,5);
      x.fillStyle='#0f100c';x.fillRect(bx-3,yB-bH/2-3,L+6,bH+6);x.strokeStyle=mine?'#a8c8de':'#e8b9a8';x.lineWidth=1;x.strokeRect(bx-3.5,yB-bH/2-3.5,L+7,bH+7);
      const bar=(n,c_)=>{const W_=L*C01(n/m);x.fillStyle=c_;x.fillRect(d>0?bx:bx+L-W_,yB-bH/2,W_,bH)};bar(gh,'#ffe2a8');{const q=x.createLinearGradient(0,yB-bH/2,0,yB+bH/2);(mine?['#8ccbf5','#3f86c4','#2b6397']:['#f59a84','#cf4a38','#96301f']).forEach((k,i)=>q.addColorStop(i/2,k));bar(v,q)}
      x.fillStyle='rgba(12,13,9,.6)';for(let i=1;i<m;i++)x.fillRect(bx+L*i/m-1,yB-bH/2,2,bH)}); // uma marca por ponto de vida
    const ex_=(u,o,isA)=>isA||c.d1>0?Math.max(1,Math.round(est(u,o,!isA))):null,dv=u=>{const v=Math.round((tdef(B.T[u.y]?.[u.x])-1)*100);return(v>=0?'+':'')+v+'%'},
      rows=[['Dano',c.x0??(c.x0=ex_(L_,R_,L_==c.a)),c.x1??(c.x1=ex_(R_,L_,R_==c.a))],['Crítico',L_==c.a?'20%':'—',R_==c.a?'20%':'—'],['Defesa',dv(L_),dv(R_)]];
    rows.forEach(([lb,a,b],k)=>{const yy=y0+hb*(.24+k*.27);tx(lb,cw/2,yy,'center','#c9c2a4',`400 ${Math.round(17*U)}px ${FT}`,0);tx(a??'—',cw/2-58*U,yy,'right','#fffaf0',`700 ${Math.round(22*U)}px ${FNU}`,0);tx(b??'—',cw/2+58*U,yy,'left','#fffaf0',`700 ${Math.round(22*U)}px ${FNU}`,0)});
    const g=x.createLinearGradient(0,0,cw,0);[[0,'#e0bd62'],[.5,'rgba(224,189,98,.35)'],[1,'#e0bd62']].forEach(([k,v])=>g.addColorStop(k,v));x.fillStyle=g;x.fillRect(hb*1.32,y0,cw-hb*2.64,2)}
  tx('Clique para pular',cw-24*U,30*U,'right',`rgba(255,250,240,${.75*C01((raw-.1)/.08)})`,`400 ${Math.round(17*U)}px ${FT}`,0);
  if(c.ang&&c.ang!='frente'){const t=c.ang=='retaguarda'?'Pelas costas +30%':'Pelo flanco +15%',a=E3((raw-.06)/.08),y=44*U+(1-a)*-40,W=460*U,g=x.createLinearGradient(cw/2-W/2,0,cw/2+W/2,0);[[0,0],[.25,.8],[.75,.8],[1,0]].forEach(([k,v])=>g.addColorStop(k,`rgba(103,38,32,${v})`));x.globalAlpha=a;x.fillStyle=g;x.fillRect(cw/2-W/2,y-22*U,W,44*U);tx(t,cw/2,y,'center','#ffe2b8',F_(28,700),4);x.globalAlpha=1}
  x.restore();
  if(vh<ch-2&&vh>4){x.fillStyle='#e0bd62';x.fillRect(0,(ch-vh)/2-2,cw,3);x.fillRect(0,(ch+vh)/2-1,cw,3)}}
