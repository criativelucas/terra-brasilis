// palácio do quartel em 3D: WebGL2 próprio, sem biblioteca. A cena sai em baixa resolução, ganha contorno e poucas cores, e é ampliada sem suavizar: 3D com cara de pixel art
const Q3=(()=>{
const F0=.7,RH=5.2,STEP=RH+.3,RX={bar:[0,0],gen:[1,0],tes:[2,0],war:[0,1],car:[1,1],dip:[2,1]}, // sala: coluna e andar
  rbox=k=>{const[c,f]=RX[k];return[-12+c*8,F0+f*STEP]},rid=k=>RX[k]?RX[k][1]*3+RX[k][0]:-1;
const PIN={cam:[-15.6,12.6,-3.2],gate:[0,4.7,19]}; // torre e portão
let gl,cvs,P={},ST=null,FG=[],vaoS,vboS,nS=0,vaoF,vboF,fbo,tC,tN,tD,sfb,sT,atl,atg,atT,atDirty=false,W=0,H=0,hov=null,view=null,cam=null,goal=null,mx=0,my=0,drag=0,dragOn=null,t0=0,tod=9,wx=0,ok=null,raf=0;
const hex=c=>typeof c=='string'?[1,3,5].map(i=>parseInt(c.slice(i,i+2),16)/255):c,mixc=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t);
// ---------- malha: triângulos com posição, normal, cor e material ----------
const sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],nrm=v=>{const l=Math.hypot(...v)||1;return v.map(q=>q/l)};
function quad(o,a,b,c,d,col,m=0,uv){const n=nrm(cross(sub(c,a),sub(d,b)));col=hex(col);
  [[a,0],[b,1],[c,2],[a,0],[c,2],[d,3]].forEach(([p,i])=>{const q=uv?[uv[i==0||i==3?0:2],uv[i<2?3:1],0]:col;o.push(p[0],p[1],p[2],n[0],n[1],n[2],q[0],q[1],q[2],m)})}
function box(o,x,y,z,w,h,d,col,m=0){const X=x+w,Y=y+h,Z=z+d;
  quad(o,[x,y,Z],[X,y,Z],[X,Y,Z],[x,Y,Z],col,m);quad(o,[X,y,z],[x,y,z],[x,Y,z],[X,Y,z],col,m);quad(o,[x,y,z],[x,y,Z],[x,Y,Z],[x,Y,z],col,m);
  quad(o,[X,y,Z],[X,y,z],[X,Y,z],[X,Y,Z],col,m);quad(o,[x,Y,Z],[X,Y,Z],[X,Y,z],[x,Y,z],col,m);quad(o,[x,y,z],[X,y,z],[X,y,Z],[x,y,Z],col,m)}
function cyl(o,x,y,z,r,h,col,{n=8,m=0,r2=r}={}){for(let k=0;k<n;k++){const a=k/n*6.2832,b=(k+1)/n*6.2832,A=[Math.sin(a),Math.cos(a)],B=[Math.sin(b),Math.cos(b)];
  quad(o,[x+A[0]*r,y,z+A[1]*r],[x+B[0]*r,y,z+B[1]*r],[x+B[0]*r2,y+h,z+B[1]*r2],[x+A[0]*r2,y+h,z+A[1]*r2],col,m);
  if(r2>.01)quad(o,[x,y+h,z],[x+A[0]*r2,y+h,z+A[1]*r2],[x+B[0]*r2,y+h,z+B[1]*r2],[x,y+h,z],col,m)}}
function ball(o,x,y,z,r,col,{m=0,sy=1,n=8,q=5}={}){const at=(i,j)=>{const a=i/n*6.2832,b=j/q*3.1416;return[x+Math.sin(a)*Math.sin(b)*r,y-Math.cos(b)*r*sy,z+Math.cos(a)*Math.sin(b)*r]};
  for(let i=0;i<n;i++)for(let j=0;j<q;j++){const a=at(i,j),b=at(i+1,j),c=at(i+1,j+1),d=at(i,j+1);j?quad(o,a,b,c,d,col,m):quad(o,d,a,c,d,col,m)}}
const pic=(o,x,y,z,w,h,uv,fr='#c9973a')=>{if(fr)box(o,x-.12,y-.12,z-.06,w+.24,h+.24,.08,fr);quad(o,[x,y,z+.04],[x+w,y,z+.04],[x+w,y+h,z+.04],[x,y+h,z+.04],'#ffffff',20,uv)}; // quadro com textura
// ---------- boneco: mesma cabeça e tamanho para todos; roupa e chapéu saem da ficha do líder ----------
const SKN={L:'#f0c39c',T:'#d39a68',B:'#a86e42',D:'#7a4d2e',I:'#bd7a48'},HRC={k:'#2a2020',b:'#5a3820',g:'#a8a8b0',w:'#efebe0'};
function figure([sk,hs,hc,bd,hat,cl,ex],coat,rifle){const o=[],s=SKN[sk]||SKN.T,h=HRC[hc]||HRC.k,dk='#1b1a2a',gold='#f0c040',fem=ex.includes('f');coat=coat||cl;
  if(fem)cyl(o,0,0,0,.44,.62,coat,{r2:.27});else{box(o,-.22,0,-.13,.19,.42,.27,'#e8e4da');box(o,.03,0,-.13,.19,.42,.27,'#e8e4da');box(o,-.23,0,-.15,.21,.17,.34,dk);box(o,.02,0,-.15,.21,.17,.34,dk)}
  cyl(o,0,.36,0,.34,.62,coat,{r2:.27});cyl(o,0,.5,0,.35,.09,'#4a3020');box(o,-.05,.58,.24,.1,.36,.08,gold);
  box(o,-.5,.46,-.11,.17,.48,.22,coat);box(o,.33,.46,-.11,.17,.48,.22,coat);box(o,-.49,.38,-.09,.15,.12,.18,s);box(o,.34,.38,-.09,.15,.12,.18,s);
  if(ex.includes('e')){box(o,-.55,.9,-.15,.27,.1,.3,gold);box(o,.28,.9,-.15,.27,.1,.3,gold)}
  if(ex.includes('r'))box(o,-.3,.92,-.28,.6,.12,.56,'#d0402f');if(ex.includes('c')||ex.includes('t'))box(o,-.14,.86,.18,.28,.16,.13,'#f4f2ea');
  ball(o,0,1.4,0,.46,s,{n:10,q:7});
  if(hs!='bald'){ball(o,0,1.5,-.1,.48,h,{n:10,q:7});if(hs=='tonsure')ball(o,0,1.86,-.06,.2,s)}else ball(o,0,1.3,-.14,.45,h,{sy:.6});
  if(hs=='long')box(o,-.4,.78,-.46,.8,.8,.24,h);if(hs=='bun')ball(o,0,2,-.16,.24,h);if(hs=='curly')for(const[a,b]of[[-.32,1.68],[.32,1.68],[0,1.92],[-.42,1.4],[.42,1.4]])ball(o,a,b,-.06,.22,h);
  if(hs=='wig')for(const a of[-.44,.44])ball(o,a,1.22,-.04,.18,h,{sy:1.5});
  box(o,-.24,1.33,.39,.1,.17,.07,dk);box(o,.14,1.33,.39,.1,.17,.07,dk);box(o,-.25,1.54,.38,.13,.05,.06,h);box(o,.12,1.54,.38,.13,.05,.06,h);
  if(/b/i.test(bd)){ball(o,0,1.12,.12,.34,h,{sy:.75});if(bd=='B')ball(o,0,.95,.2,.24,h,{sy:1.2})}if(bd.includes('m'))box(o,-.17,1.2,.4,.34,.07,.09,h);if(ex.includes('g'))box(o,-.28,1.38,.45,.56,.04,.03,dk);
  if(hat=='kepi'||hat=='shako'){const q=hat=='shako'?.62:.32;cyl(o,0,1.7,-.02,.43,q,coat,{n:10,r2:.4});cyl(o,0,1.7,-.02,.45,.09,dk,{n:10});box(o,-.3,1.68,.3,.6,.05,.3,dk);box(o,-.08,1.8,.38,.16,.18,.07,gold);if(q>.5)ball(o,0,1.7+q+.12,.2,.15,'#e0402f',{sy:1.6})}
  if(hat=='tricorn'){cyl(o,0,1.72,0,.7,.1,dk,{n:3});cyl(o,0,1.8,0,.4,.22,dk,{r2:.3});cyl(o,0,1.8,0,.6,.05,gold,{n:3})}
  if(hat=='wide'||hat=='straw'||hat=='plume'){const q={wide:'#6a4424',straw:'#e6c766',plume:'#4a3c30'}[hat];cyl(o,0,1.68,0,.74,.07,q,{n:12});cyl(o,0,1.74,0,.42,.3,q,{r2:.36});cyl(o,0,1.74,0,.44,.08,hat=='straw'?'#b03a2a':dk);if(hat=='plume')ball(o,.38,2.05,-.1,.2,'#e0402f',{sy:1.5})}
  if(hat=='cocar')for(let k=-4;k<5;k++){const a=k*.24,c=['#e0402f','#f0c040','#2f9a50','#3a70c8'][(k+8)%4],S=Math.sin(a),C=Math.cos(a);quad(o,[S*.4-.09*C,1.5+C*.35+.09*S,-.05],[S*.4+.09*C,1.5+C*.35-.09*S,-.05],[S*1-.02,1.5+C*.95,-.12],[S*1-.12*C,1.5+C*.95+.1*S,-.12],c)}
  if(hat=='cocar'||hat=='band')cyl(o,0,1.6,-.02,.48,.11,'#d0402f',{n:10});if(hat=='wrap'){ball(o,0,1.66,-.05,.5,'#f2efe6',{sy:.72,n:10});ball(o,.3,1.98,-.1,.16,'#f2efe6')}
  if(rifle){box(o,.4,.12,.12,.08,1.5,.08,'#7a4a28');box(o,.42,1.5,.14,.04,.5,.04,'#c8d2dc')}
  return o}
// ---------- textura: mapa, retratos dos generais, cartas e brasão num só quadro ----------
const AT={},cell=(k,a,b,w,h)=>AT[k]=[(a+.5)/1024,(b+.5)/512,(a+w-.5)/1024,(b+h-.5)/512];
cell('map',0,0,384,256);for(let i=0;i<6;i++)cell('card'+i,384+i*100,0,96,128);for(let i=0;i<6;i++)cell('gen'+i,384+i*100,136,96,96);cell('crest',0,264,120,144);cell('flag',130,264,180,120);
const put=(k,src,sy)=>{const[a,b,c,d]=AT[k],X=a*1024|0,Y=b*512|0,w=Math.round((c-a)*1024)+1,h=Math.round((d-b)*512)+1,go=im=>{atg.clearRect(X,Y,w,h);const iw=im.naturalWidth||im.width,ih=im.naturalHeight||im.height,r=Math.max(w/iw,h/ih);
    atg.save();atg.beginPath();atg.rect(X,Y,w,h);atg.clip();atg.drawImage(im,X+(w-iw*r)/2,Y+(sy??.5)*(h-ih*r),iw*r,ih*r);atg.restore();atDirty=true};
  if(typeof src!='string')return go(src);const im=new Image;im.onload=()=>go(im);im.src=src};
// ---------- cena parada: palácio, salas, pátio ----------
function build(){const o=[];FG=[];const fc=fcol(me).map(v=>v/255),fd=mixc(fc,[.05,.07,.2],.45),own=owner.map((f,i)=>f==me?i:-1).filter(i=>i>=0),wht='#f6efdc',gold='#e8b53e',wood='#7d4a28',dwood='#4f2d1c',red='#b8382e';
  const F=(dna,x,y,z,r=0,ex={})=>FG.push({m:figure(dna,ex.coat,ex.rifle),x,y,z,r,ph:FG.length*1.7,...ex}),L_=i=>L[i]||L[0],SOL=['T','n','k','','shako','#3a5fc0','e'],coat='#'+fc.map(v=>Math.round(v*235).toString(16).padStart(2,'0')).join('');
  // chão, caminho e lago ao longe
  quad(o,[-90,0,44],[90,0,44],[90,0,-34],[-90,0,-34],'#5f9e3e',4);quad(o,[-2.3,.03,26],[2.3,.03,26],[2.3,.03,1],[-2.3,.03,1],'#d8c49a',14);
  cyl(o,0,-.02,11,5.4,.06,'#d8c49a',{n:20,m:14});quad(o,[-19,.02,5.4],[19,.02,5.4],[19,.02,2.6],[-19,.02,2.6],'#d8c49a',14);
  cyl(o,0,0,11,2.5,.62,'#cfc8ba',{n:14});cyl(o,0,.5,11,2.15,.14,'#4cb4e0',{n:14,m:6});cyl(o,0,.5,11,.34,1.5,'#cfc8ba');cyl(o,0,1.9,11,.4,.3,'#cfc8ba',{r2:1.05,n:12});cyl(o,0,2.14,11,.95,.1,'#7fd4f0',{n:12,m:6});ball(o,0,2.6,11,.3,'#cfc8ba');
  // corpo do palácio
  box(o,-13,0,-8,26,F0,8.9,'#a89f90',3);for(let k=0;k<3;k++)box(o,-2.6-k*.25,0,.9+k*.45,5.2+k*.5,F0-.02-(k+1)*.17,.5,'#d9d1c0');
  box(o,-12.4,F0,-7.5,24.8,STEP*2,.45,wht);box(o,-12.45,F0,-7.5,.45,STEP*2,7.55,wht);box(o,12,F0,-7.5,.45,STEP*2,7.55,wht);
  box(o,-12.4,F0+RH,-7.1,24.8,.3,7.15,wood);box(o,-12.7,F0+RH-.06,.02,25.4,.42,.34,wht);box(o,-12.7,F0+RH+.3,.02,25.4,.08,.4,gold);
  for(const X of[-4,4])box(o,X-.16,F0,-7.1,.32,STEP*2-.1,7.1,wht);
  for(const X of[-12.22,-4,4,12.22])for(const f of[0,1]){const y=F0+f*STEP+(f?.08:0);box(o,X-.42,y,-.02,.84,.34,.72,wht);cyl(o,X,y+.34,.34,.3,RH-.86,'#fffaf0',{n:10});box(o,X-.42,y+RH-.54,-.02,.84,.32,.72,wht);box(o,X-.46,y+RH-.26,-.04,.92,.1,.78,gold)}
  for(let X=-11.6;X<12;X+=.66){if(Math.abs(X+4)<.5||Math.abs(X-4)<.5)continue;box(o,X-.06,F0+STEP+.08,.2,.12,.56,.12,wht)}box(o,-12.1,F0+STEP+.62,.14,24.2,.12,.24,wht);
  // telhado de barro, frontão com brasão e bandeira
  const RY=F0+STEP*2,E=[-13.5,13.5,-8.5,1.3];box(o,-13,RY-.12,-8,26,.42,9,wht);box(o,-13.2,RY+.24,-8.2,26.4,.12,9.4,gold);
  {const y=RY+.34,Y=RY+3.7,z=-3.6;quad(o,[E[0],y,E[3]],[E[1],y,E[3]],[8.6,Y,z],[-8.6,Y,z],'#cf5a30',1);quad(o,[E[1],y,E[2]],[E[0],y,E[2]],[-8.6,Y,z],[8.6,Y,z],'#cf5a30',1);
    quad(o,[E[0],y,E[2]],[E[0],y,E[3]],[-8.6,Y,z],[-8.6,Y,z],'#c04e28',1);quad(o,[E[1],y,E[3]],[E[1],y,E[2]],[8.6,Y,z],[8.6,Y,z],'#c04e28',1);box(o,-8.7,Y-.1,z-.16,17.4,.24,.32,'#a03f20');
    const g=1.5,T=RY+3.5;quad(o,[-4.6,y-.1,g],[4.6,y-.1,g],[0,T,g],[0,T,g],wht);quad(o,[-5.1,y-.15,g+.25],[0,T+.25,g+.25],[0,T+.25,z],[-5.1,y-.15,z],'#d8643a',1);quad(o,[0,T+.25,g+.25],[5.1,y-.15,g+.25],[5.1,y-.15,z],[0,T+.25,z],'#d8643a',1);
    quad(o,[-5.1,y-.2,g+.27],[-4.5,y-.2,g+.27],[0,T-.1,g+.27],[0,T+.3,g+.27],gold);quad(o,[4.5,y-.2,g+.27],[5.1,y-.2,g+.27],[0,T+.3,g+.27],[0,T-.1,g+.27],gold);box(o,-4.7,y-.2,g-.2,9.4,.3,.5,gold);
    quad(o,[-.95,y+.3,g+.05],[.95,y+.3,g+.05],[.95,y+2.5,g+.05],[-.95,y+2.5,g+.05],'#ffffff',20,AT.crest)}
  const flag=(x,y,z,h,w,fh=w*.62,c=fc)=>{cyl(o,x,y,z,.07,h,'#e8dcc0',{n:5});ball(o,x,y+h+.08,z,.14,gold,{n:6,q:4});const n=7,Y=y+h-fh-.1;for(let k=0;k<n;k++){const a=x+w*k/n,b=x+w*(k+1)/n,wv=t=>9+t/n*.9,s=o.length;quad(o,[a,Y,z],[b,Y,z],[b,Y+fh,z],[a,Y+fh,z],k>1&&k<4?wht:c,9);for(let v=0;v<6;v++)o[s+v*10+9]=wv(k+(v==1||v==2||v==4?1:0))}};
  flag(0,RY+3.6,-1,3.6,3.2);flag(-12.2,RY+.4,.6,2.6,1.7);flag(12.2,RY+.4,.6,2.6,1.7);
  // torre do sino, à esquerda
  {const x=-17.6,z=-7.4,h=13.2;box(o,x-.3,0,z-.3,4.6,1,4.6,'#a89f90',3);box(o,x,1,z,4,h-1,4,wht);for(const y of[5.4,9.4,h-.2])box(o,x-.18,y,z-.18,4.36,.3,4.36,y>12?gold:'#e4d8bc');
    for(const y of[2.4,6.6,10.2]){box(o,x+1.35,y,z+3.96,1.3,2,.12,'#3a5a8a');box(o,x+1.5,y+.12,z+4.02,1,1.7,.1,'#ffc45e',15);box(o,x+3.96,y,z+1.35,.12,2,1.3,'#3a5a8a')}
    for(const[a,b]of[[0,0],[3.4,0],[0,3.4],[3.4,3.4]])box(o,x+a,h+.1,z+b,.6,2.5,.6,wht);cyl(o,x+2,h+1,z+2,.75,.95,'#d9a23a',{r2:.36});ball(o,x+2,h+.95,z+2,.2,'#8a5a1c');box(o,x-.2,h+2.5,z-.2,4.4,.35,4.4,gold);
    cyl(o,x+2,h+2.85,z+2,2.1,1,'#3f74b8',{n:10,r2:1.7,m:16});cyl(o,x+2,h+3.85,z+2,1.7,.9,'#3f74b8',{n:10,r2:.5,m:16});cyl(o,x+2,h+4.7,z+2,.3,.7,wht);box(o,x+1.94,h+5.4,z+1.94,.12,1.1,.12,gold);box(o,x+1.66,h+5.95,z+1.94,.68,.12,.12,gold)}
  // ala direita: capela baixa e muro
  box(o,14,0,-7,6,.7,5,'#a89f90',3);box(o,14.2,.7,-6.8,5.6,3.8,4.6,wht);quad(o,[13.7,4.4,-1.8],[20.3,4.4,-1.8],[20.3,6.6,-4.5],[13.7,6.6,-4.5],'#cf5a30',1);quad(o,[20.3,4.4,-7.2],[13.7,4.4,-7.2],[13.7,6.6,-4.5],[20.3,6.6,-4.5],'#cf5a30',1);quad(o,[14.2,4.5,-6.8],[14.2,4.5,-2.2],[14.2,6.5,-4.5],[14.2,6.5,-4.5],wht);quad(o,[19.8,4.5,-2.2],[19.8,4.5,-6.8],[19.8,6.5,-4.5],[19.8,6.5,-4.5],wht);
  for(const a of[15,17.9]){box(o,a,1.6,-2.24,1.2,1.9,.1,'#3a5a8a');box(o,a+.14,1.74,-2.18,.92,1.6,.08,'#ffc45e',15)}box(o,16.45,.7,-2.24,1.2,2.7,.12,dwood,2);
  for(const s of[-1,1]){box(o,s<0?-24:3.2,0,19,20.8,1.15,.5,'#cbbfa6',3);box(o,s<0?-24:3.1,1.15,18.9,20.9,.16,.7,wht);box(o,s*3-.55,0,18.6,1.1,3.1,1.2,wht);box(o,s*3-.7,3.1,18.45,1.4,.22,1.5,gold);box(o,s*3-.28,3.32,18.95,.56,.6,.56,'#ffd67a',5);box(o,s*3-.36,3.92,18.87,.72,.14,.72,'#26304a')}
  // jardim: palmeiras, moitas, lampiões, canhões
  const palm=(x,z,h,s)=>{let X=x;for(let k=0;k<7;k++){cyl(o,X,k*h/7,z,.3-k*.018,h/7+.05,k%2?'#a07a4c':'#8a6640',{n:6});X+=s*.03*k}for(let k=0;k<9;k++){const a=k/9*6.283+x,dx=Math.sin(a),dz=Math.cos(a);let p=[X,h,z],w=.12;for(let j=1;j<5;j++){const r=j*.72,q=[X+dx*r,h+.62-j*j*.17+.16*j,z+dz*r],W2=j<3?.42:j<4?.3:.03,nx=dz,nz=-dx;
      quad(o,[p[0]-nx*w,p[1],p[2]-nz*w],[p[0]+nx*w,p[1],p[2]+nz*w],[q[0]+nx*W2,q[1],q[2]+nz*W2],[q[0]-nx*W2,q[1],q[2]-nz*W2],j%2?'#3f9a3c':'#4fae44',8);p=q;w=W2}}for(const a of[0,2,4])ball(o,X+Math.sin(a)*.3,h-.25,z+Math.cos(a)*.3,.2,'#7a5228',{n:5,q:4})};
  palm(-15.6,12.4,7.2,1);palm(15.8,12,7.8,-1);palm(-20.5,9,8.6,-1);palm(21.5,7,7.8,1);palm(-22,-3,9,1);palm(24,-6,8.4,-1);palm(16.8,16.4,6.6,1);palm(-16.4,16.6,6.8,-1);
  const bush=(x,z,r,c)=>{ball(o,x,r*.55,z,r,'#3f8f3a',{m:8,sy:.8});for(let k=0;k<5;k++)ball(o,x+Math.sin(k*2.2)*r*.75,r*.75+(k%2)*.16,z+Math.cos(k*2.2)*r*.7,.12,c,{n:5,q:3})};
  [[-5,6.6,'#f0506a'],[5,6.6,'#f0506a'],[-7.6,6.6,'#ffd23a'],[7.6,6.6,'#ffd23a'],[-10.4,6.6,'#f6f0ff'],[10.4,6.6,'#f6f0ff'],[-6.6,15.4,'#ffd23a'],[6.6,15.4,'#f0506a'],[-13.6,12,'#f0506a'],[14,11,'#ffd23a']].forEach(([a,b,c],i)=>bush(a,b,.8+(i%3)*.12,c));
  for(const[a,b]of LAMP){cyl(o,a,0,b,.3,.3,'#26304a',{n:6});cyl(o,a,.3,b,.09,2.5,'#26304a',{n:5});box(o,a-.24,2.8,b-.24,.48,.6,.48,'#ffd67a',5);cyl(o,a,3.4,b,.4,.3,'#26304a',{n:4,r2:.06})}
  for(const s of[-1,1]){const x=s*8.4;box(o,x-.5,.3,9,1,.36,1.6,wood);for(const a of[-.62,.48])cyl(o,x+a+.07,.45,9.6,.5,.14,dwood);cyl(o,x,.62,8.9,.01,.01,dk0);for(let k=0;k<6;k++)box(o,x-.24+k*.006,.74+k*.05,9.3+k*.34,.48-k*.012,.44-k*.02,.36,'#3b4258');for(const[a,b,c]of[[0,0,0],[.5,0,0],[.25,0,.4],[.25,.4,.16]])ball(o,x+s*1.4+a,.25+b,9.4+c,.25,'#2e3448',{n:6,q:4})}
  // ---------- as seis salas ----------
  const room=(k,wall,floor,fm,ceil,fn)=>{const[x,y]=rbox(k),R=(a,b,c,w,h,d,col,m)=>box(o,x+a,y+b,-7+c,w,h,d,col,m);R(.16,0,0,7.68,.08,7,floor,fm);R(.16,0,0,7.68,RH,.06,wall,7);R(.16,0,0,.05,RH,6.9,wall,7);R(7.79,0,0,.05,RH,6.9,wall,7);
    R(.16,0,.06,7.68,.9,.08,ceil,2);R(.2,0,.1,.06,.9,6.8,ceil,2);R(7.74,0,.1,.06,.9,6.8,ceil,2);R(.16,.9,.06,7.68,.1,.12,gold);R(.16,RH-.35,.06,7.68,.35,.2,ceil);for(const c of[1.4,3.8,6.2])R(.16,RH-.3,c,7.68,.3,.3,ceil,2);fn(R,x,y,-7)};
  const win=(R,a,b,w=1.5,h=2.4)=>{R(a-.16,b-.16,.04,w+.32,h+.32,.14,wht);R(a,b,.1,w,h,.12,'#ffffff',10);R(a+w/2-.04,b,.2,.08,h,.05,wht);R(a,b+h*.55,.2,w,.08,.05,wht)},
    curt=(R,a,b,w,h,c)=>{R(a-.5,b-.3,.2,.5,h+.5,.2,c,7);R(a+w,b-.3,.2,.5,h+.5,.2,c,7);R(a-.6,b+h+.1,.2,w+1.2,.34,.26,c)},
    lamp=(x,y,z)=>{cyl(o,x,y+RH-1.1,z,.04,1.1,gold,{n:4});cyl(o,x,y+RH-1.3,z,.75,.1,gold,{n:10});for(let k=0;k<6;k++){const a=k*1.047;box(o,x+Math.sin(a)*.66-.06,y+RH-1.2,z+Math.cos(a)*.66-.06,.12,.26,.12,'#ffe9a8',5)}},
    chair=(R,a,c,col,bk)=>{R(a,0,c,.85,.5,.8,dwood);R(a+.04,.5,c+.04,.77,.12,.72,col);R(a,.5,bk?c+.66:c,.85,1.15,.14,dwood);R(a+.1,.66,bk?c+.62:c+.04,.65,.86,.14,col)},
    shelf=(R,a,w,h)=>{R(a,0,.1,w,h,.62,dwood,2);R(a+.1,.14,.66,w-.2,h-.28,.1,'#8a5a30',13)};
  room('war','#33508f','#8f5a30',2,dwood,(R,x,y,z)=>{shelf(R,.4,1.5,3.7);win(R,6,1.7,1.2,2.3);curt(R,6,1.7,1.2,2.3,red);pic(o,x+2.35,y+1.55,z+.24,2.95,2.35,AT.map);
    R(1.9,0,2.6,4.2,.12,2.6,dwood);for(const[a,c]of[[2.1,2.8],[5.6,2.8],[2.1,4.7],[5.6,4.7]])R(a,0,c,.26,1,.26,dwood);R(1.8,1,2.5,4.4,.18,2.8,wood,2);quad(o,[x+2,y+1.2,z+5.15],[x+6,y+1.2,z+5.15],[x+6,y+1.2,z+2.65],[x+2,y+1.2,z+2.65],'#ffffff',20,AT.map);
    for(const[a,c,q]of[[3,3.3,0],[3.7,4.1,0],[4.4,3.5,1],[5.1,4.4,1],[4.9,3.1,1]]){cyl(o,x+a,y+1.2,z+c,.09,.5,q?red:coat,{n:6,r2:.04});R(a,1.52,c-.02,.3,.2,.04,q?red:coat)}
    DOC.forEach(([id],k)=>{if(hq.doc[id]){R(.3,RH-3.3+0,1.2+k*1.7,.08,2.2,1.1,[red,'#2f7a4a',gold][k]);R(.24,RH-1.1,1.1+k*1.7,.14,.14,1.3,gold)}});lamp(x+4,y,z+3.4);
    F(L_(posts.mil>=0?posts.mil:me),x+4,y+.08,z+1.7,0,posts.mil>=0?{}:{coat});F(SOL,x+1.1,y+.08,z+4,1.2,{coat,rifle:1});F(SOL,x+7,y+.08,z+5.4,-.7,{coat,rifle:1})});
  room('car','#8f2f3c','#a8683a',2,dwood,(R,x,y,z)=>{win(R,3.1,1.3,1.8,2.9);curt(R,3.1,1.3,1.8,2.9,fd);for(const[k,a]of[[0,.55],[1,1.6],[2,5.55],[3,6.6]])pic(o,x+a,y+1.95,z+.2,.84,1.12,AT['card'+k]);R(1.4,.08,1.5,5.2,.04,4.6,red);R(1.6,.1,1.7,4.8,.03,4.2,gold);R(1.75,.11,1.85,4.5,.03,3.9,red);
    chair(R,3.55,1.5,red);R(3.5,1.6,1.44,.95,.4,.2,gold);R(1.9,0,3.2,4.2,1.02,1.5,wood,2);R(1.76,1.02,3.06,4.48,.14,1.78,dwood);for(const a of[2.2,4.7])R(a,.2,4.66,1.1,.6,.08,gold);R(2.1,.18,4.66,3.8,.05,.08,gold);
    for(let k=0;k<4;k++){const a=x+2.7+k*.62;quad(o,[a,y+1.2,z+4.6],[a+.5,y+1.2,z+4.6],[a+.5,y+1.2,z+3.9],[a,y+1.2,z+3.9],'#ffffff',20,AT['card'+k])}R(5.4,1.16,3.4,.3,.5,.3,gold);R(5.46,1.66,3.46,.18,.26,.18,'#ffe9a8',5);R(2.1,1.16,3.3,.5,.3,.4,'#3a5a8a');
    cyl(o,x+.9,y+.08,z+5.6,.4,.6,'#c8642f',{r2:.5});ball(o,x+.9,y+1.2,z+5.6,.6,'#3f8f3a',{m:8,sy:1.2});cyl(o,x+7.1,y+.08,z+5.6,.4,.6,'#c8642f',{r2:.5});ball(o,x+7.1,y+1.2,z+5.6,.6,'#3f8f3a',{m:8,sy:1.2});lamp(x+4,y,z+4);F(L_(me),x+4,y+.5,z+2.5,0,{})});
  room('dip','#2f7a68','#b98a52',12,dwood,(R,x,y,z)=>{win(R,1.1,1.6);curt(R,1.1,1.6,1.5,2.4,gold);shelf(R,5.9,1.6,3.7);const nb=[...new Set(own.flatMap(i=>adj[i]).map(j=>owner[j]))].filter(f=>f!=me).slice(0,4);
    nb.forEach((f,k)=>{const c=fcol(f).map(v=>v/255),X=x+3.2+k*.62;cyl(o,X,y+.08,z+.7,.04,3.7,gold,{n:4});R(3.24+k*.62,2.2,.68,.46,1.5,.06,c)});
    cyl(o,x+4,y+.08,z+3.7,.3,.9,dwood,{r2:.2});cyl(o,x+4,y+.96,z+3.7,1.5,.16,wood,{n:14});R(3.5,1.14,3.3,.9,.04,.7,'#fff6dc');R(4.6,1.14,3.9,.16,.3,.16,dk0);chair(R,1.5,3.3,'#2f6a9a');chair(R,5.7,3.3,red);cyl(o,x+6.9,y+.08,z+5.7,.34,1,dwood,{r2:.12});ball(o,x+6.9,y+1.6,z+5.7,.56,'#3f8fd0',{m:17,n:12,q:8});lamp(x+4,y,z+3.7);
    F(L_(posts.dip>=0?posts.dip:me),x+2.4,y+.08,z+4.6,1.1,posts.dip>=0?{}:{coat});if(nb.length)F(L_(nb[0]),x+5.6,y+.08,z+4.7,-1.1)});
  room('bar','#9c9484','#8a8478',12,'#6a5a44',(R,x,y,z)=>{const tl=['inf','cav','ati','art'].map(t=>hq.tech[t]||0),n=tl.reduce((a,b)=>a+b,0);R(.3,0,.3,2.2,.5,3.2,wood);R(.4,.5,.4,2,.22,3,'#e8e2d2');R(.4,.6,.4,2,.2,.7,'#ffffff');R(.3,2,.3,2.2,.16,3.2,wood);R(.4,2.16,.4,2,.22,3,coat);for(const[a,c]of[[.3,.3],[2.34,.3],[.3,3.34],[2.34,3.34]])R(a,0,c,.16,3,.16,dwood);
    R(3.1,.6,.2,2.6,2.6,.12,dwood,2);for(let k=0;k<6;k++){R(3.3+k*.4,.7,.36,.09,2.2,.09,'#7a4a28');R(3.31+k*.4,2.7,.37,.06,.7,.06,'#dfe6ee')}R(3,1.1,.3,2.8,.12,.24,wood);R(3,2.3,.3,2.8,.12,.24,wood);
    for(const[a,c]of[[6.5,.9],[7.2,1.5],[6.4,1.8]]){cyl(o,x+a,y+.08,z+c,.42,1,'#8a5a30',{n:9});cyl(o,x+a,y+.3,z+c,.45,.1,'#3b4258',{n:9});cyl(o,x+a,y+.78,z+c,.45,.1,'#3b4258',{n:9})}
    cyl(o,x+6.9,y+.08,z+4.2,.1,1.7,wood);cyl(o,x+6.9,y+.8,z+4.2,.42,.9,'#d9b56a',{r2:.38});ball(o,x+6.9,y+1.95,z+4.2,.32,'#d9b56a');R(6.1,1.3,4.1,1.6,.14,.14,wood);R(6.72,1.05,4.6,.36,.36,.05,red);
    if(tl[3]){R(.6,.36,4.5,1.1,.3,1.7,wood);for(let k=0;k<5;k++)R(.85,.66+k*.05,4.4+k*.42,.6,.5,.44,'#3b4258')}lamp(x+4,y,z+3.6);const m=Math.min(6,2+Math.ceil(n/2));for(let k=0;k<m;k++)F([['T','B','L','D','I'][k%5],'n','k',k%3==1?'m':'','shako','#3a5fc0','e'],x+3.1+(k%3)*1.15,y+.08,z+2.9+(k/3|0)*1.5,.1*(k%3-1),{coat,rifle:1})});
  room('gen','#d9c69a','#c9a56a',12,dwood,(R,x,y,z)=>{const G=[me,...own.filter(i=>i!=me).sort((a,b)=>Object.values(posts).includes(b)-Object.values(posts).includes(a)||gs(b)[0]-gs(a)[0])];R(2.9,.08,.3,2.2,.05,6.7,red);R(2.8,.08,.3,.1,.07,6.7,gold);R(5.1,.08,.3,.1,.07,6.7,gold);
    for(let k=0;k<5;k++){if(G[k]==null)break;put('gen'+k,face[G[k]]);pic(o,x+[3.4,2.05,4.85,.7,6.2][k],y+[2.3,2.4,2.4,2.4,2.4][k],z+.2,k?1.05:1.2,k?1.05:1.2,AT['gen'+k])}
    for(const a of[.55,7.45]){cyl(o,x+a,y+.08,z+4.6,.26,RH-.3,'#f6efdc',{n:10});cyl(o,x+a,y+.08,z+4.6,.4,.4,gold,{n:10})}R(3.1,.08,.5,1.8,.4,1.5,'#d9d1c0');R(3.5,.48,.6,1,.6,.8,dwood);R(3.56,1.08,.66,.88,.1,.7,red);R(3.5,1.08,.5,1,1.5,.16,gold);R(3.6,1.2,.62,.8,1.2,.08,red);lamp(x+4,y,z+3.4);
    [[4,.5,1.7,0],[2.1,.08,2.8,.35],[5.9,.08,2.8,-.35],[1.5,.08,4.7,.5],[6.5,.08,4.7,-.5],[2.6,.08,5.6,.3]].forEach(([a,b,c,r],k)=>{if(G[k]!=null)F(L_(G[k]),x+a,y+b,z+c,r)});
    (hq.pris||[]).slice(0,1).forEach(q=>{for(let k=0;k<7;k++)cyl(o,x+6+k*.3,y+.08,z+2,.045,3.4,'#3b4258',{n:4});R(5.9,3.4,1.95,2,.12,.12,'#3b4258');F(L_(q.f),x+6.8,y+.08,z+1.2,0)})});
  room('tes','#b07c34','#7a4a2c',2,'#3f2418',(R,x,y,z)=>{const g=gold_();R(2.7,.2,.1,2.6,3,.24,'#6f7890');ball(o,x+4,y+1.75,z+.3,1.25,'#98a4bc',{n:14,q:8,sy:1});cyl(o,x+4,y+1.7,z+1.5,.01,.01,gold);R(3.92,.95,1.42,.16,1.6,.16,gold);R(3.2,1.67,1.42,1.6,.16,.16,gold);
    shelf(R,.4,1.9,3.8);R(6,0,.1,1.7,3.6,.7,dwood,2);for(let r=0;r<4;r++)for(let k=0;k<4;k++)if(r*4+k<Math.min(16,2+g/4))R(6.14+k*.38,.3+r*.84,.5,.32,.24,.4,'#ffcf4a',11);
    const pile=Math.min(3.2,.7+g/22);cyl(o,x+6.2,y+.08,z+3.9,pile*.46,pile*.42,'#ffcf4a',{n:10,m:11,r2:.12});for(let k=0;k<Math.min(9,g/7);k++)cyl(o,x+4.9+(k%3)*.42,y+.08,z+4.9+(k/3|0)*.44,.18,.2+((k*7)%5)*.16,'#ffcf4a',{n:8,m:11});
    R(.8,0,3,2.6,.95,1.2,wood,2);R(.7,.95,2.9,2.8,.12,1.4,dwood);R(1,1.07,3.2,.9,.06,.7,'#fff6dc');R(2.5,1.07,3.4,.5,.06,.5,gold);R(2.72,1.1,3.62,.06,.8,.06,gold);R(2.3,1.8,3.62,.9,.05,.06,gold);
    R(.6,0,5.2,1.5,.7,.95,wood);R(.55,.62,5.15,1.6,.12,1.05,gold);R(.7,.7,5.3,1.3,.2,.75,'#ffcf4a',11);R(.6,.7,5.1,1.5,.8,.14,wood);lamp(x+4,y,z+3.6);F(posts.com>=0?L_(posts.com):['L','n','g','','','#4a4a6a','cg'],x+2.1,y+.08,z+2.3,.1,{})});
  // guardas e passantes do pátio
  F(SOL,-3.4,0,17,0,{coat,rifle:1});F(SOL,3.4,0,17,0,{coat,rifle:1});F(SOL,-3.5,0,2.4,0,{coat,rifle:1});F(SOL,3.5,0,2.4,0,{coat,rifle:1});F(SOL,-16,0,4,1.57,{coat,rifle:1,walk:[-16,-6,4]});F(SOL,16,0,4,-1.57,{coat,rifle:1,walk:[16,6,4.2]});
  F(['D','n','k','','straw','#e8e2d2',''],-7,0,13.6,.8,{walk:[-7,-11,13.6]});F(['B','bun','k','','','#c8503f','f'],6.4,0,13.8,-.8,{walk:[6.4,10,13.8]});
  // envia para a placa
  nS=o.length/10;gl.bindBuffer(gl.ARRAY_BUFFER,vboS);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(o),gl.STATIC_DRAW);const f=[];FG.forEach(q=>{q.at=f.length/10;q.n=q.m.length/10;for(const v of q.m)f.push(v);q.m=null});
  gl.bindBuffer(gl.ARRAY_BUFFER,vboF);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(f),gl.STATIC_DRAW);
  // quadros: mapa atual, cartas da mão, brasão
  {const c=mapPic();c&&put('map',c)}[0,1,2,3].forEach(k=>put('card'+k,`assets/cards/${(hand[k]||['bandeira','grito','levas','fortal'][k])}.webp`));{const im=new Image;im.onload=()=>put('crest',im);im.src=crest(me)}}
const dk0='#1b1a2a',gold_=()=>gold[me],LAMP=[[-6.2,8.6],[6.2,8.6],[-4.4,15.6],[4.4,15.6]];
/* mapa pintado dos territórios, para a parede e a mesa da Sala de Guerra */
function mapPic(){try{const[c,g]=mk(384,256);g.fillStyle='#4f9ad0';g.fillRect(0,0,384,256);const k=owner.map((f,i)=>pmask(i)),x0=Math.min(...k.map(q=>q.x)),y0=Math.min(...k.map(q=>q.y)),x1=Math.max(...k.map(q=>q.x+q.dk.width)),y1=Math.max(...k.map(q=>q.y+q.dk.height)),r=Math.min(372/(x1-x0),244/(y1-y0)),ox=(384-(x1-x0)*r)/2,oy=(256-(y1-y0)*r)/2;
  k.forEach((q,i)=>{const[a,b]=mk(q.dk.width,q.dk.height);b.drawImage(q.dk,0,0);b.globalCompositeOperation='source-in';b.fillStyle=css(fcol(owner[i]),i%2?1.05:.94);b.fillRect(0,0,a.width,a.height);g.drawImage(a,ox+(q.x-x0)*r,oy+(q.y-y0)*r,a.width*r,a.height*r)});return c}catch{return null}}
// ---------- programas da placa ----------
const HD='#version 300 es\nprecision highp float;precision highp int;precision highp sampler2D;\n',
VS=HD+`layout(location=0) in vec3 p;layout(location=1) in vec3 n;layout(location=2) in vec3 c;layout(location=3) in float m;uniform mat4 uVP,uSM;uniform vec4 uO;uniform float uT,uB;out vec3 wp,vn,vc,sp;flat out float vm;
void main(){vec3 q=p;q.y*=1.+uB;q.xz*=1.-uB*.6;float s=sin(uO.w),k=cos(uO.w);q=vec3(k*q.x+s*q.z,q.y,-s*q.x+k*q.z)+uO.xyz;vec3 N=vec3(k*n.x+s*n.z,n.y,-s*n.x+k*n.z);
 if(m>8.99&&m<9.95){float a=(m-9.)/.9;q.z+=sin(q.x*1.9-uT*4.2)*.42*a;q.y-=a*a*.35-sin(q.x*1.4-uT*3.)*.1*a;N=normalize(vec3(-cos(q.x*1.9-uT*4.2)*.7*a,0.,1.));}
 if(m==8.){q.x+=sin(uT*1.4+q.z*.7)*.035*q.y;}
 wp=q;vn=N;vc=c;vm=floor(m+.001);vec4 S=uSM*vec4(q,1.);sp=S.xyz*.5+.5;gl_Position=uVP*vec4(q,1.);}`,
FS=HD+`in vec3 wp,vn,vc,sp;flat in float vm;layout(location=0) out vec4 o0;layout(location=1) out vec4 o1;uniform sampler2D uAt,uSh;uniform vec3 uSun,uSunC,uAmb,uSkT,uSkB;uniform float uT,uN,uWet,uHot,uFoc,uFl;uniform vec2 uL[4];
float h2(vec2 p){p=fract(p*vec2(.1031,.1130));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x*37.);}
const int B4[16]=int[16](0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5);float bay(vec2 p){ivec2 q=ivec2(p)&3;return float(B4[q.y*4+q.x])/16.;}
void main(){vec3 N=normalize(vn);if(!gl_FrontFacing)N=-N;vec3 a=abs(N),q=(floor(wp*12.)+.5)/12.;vec2 uv=a.y>.6?q.xz:a.x>a.z?q.zy:q.xy;vec3 c=vc;int m=int(vm+.5);float em=0.;
 bool in_=wp.x>-12.05&&wp.x<12.05&&wp.z>-7.1&&wp.z<.04&&wp.y>.6&&wp.y<11.62;
 if(m==20){vec4 t=texture(uAt,vc.xy);if(t.a<.5)discard;c=t.rgb;}
 else if(m==1){float u=a.x>a.z?wp.z:wp.x,r=floor(wp.y*3.2),w=fract(u*1.5+.5*mod(r,2.));c*=.78+.34*sin(w*3.14159);c*=.92+.16*h2(vec2(floor(u*1.5+.5*mod(r,2.)),r));if(fract(wp.y*3.2)<.2)c*=.72;}
 else if(m==2){float u=a.y>.6?uv.y*1.7:uv.y*2.2,b=floor(u);c*=.88+.22*h2(vec2(b,3.));if(fract(u)<.1)c*=.66;if(h2(vec2(floor(uv.x*2.),floor(uv.y*12.)))>.86)c*=.9;}
 else if(m==3){float r=floor(uv.y*2.),X=uv.x*.95+.5*mod(r,2.);c*=.86+.26*h2(vec2(floor(X),r));if(fract(uv.y*2.)<.12||fract(X)<.07)c*=.72;}
 else if(m==4){float g=h2(floor(wp.xz*.55)),f=h2(floor(wp.xz*6.));c*=.9+.16*g;if(f>.9)c*=1.16;if(f<.09)c*=.84;if(h2(floor(wp.xz*4.)+7.)>.992)c=vec3(1.,.93,.6);if(wp.z<-14.||abs(wp.x)>32.)c=mix(c,vec3(.3,.55,.3),.3);}
 else if(m==5){em=.35+.65*uN;}
 else if(m==15){em=.15+.85*uN;c=mix(vec3(.34,.5,.72),vc,uN);}
 else if(m==6){float w=sin(q.x*3.+uT*2.)+sin(q.z*4.-uT*1.6);c=mix(c,vec3(1.),w>1.35?.6:w>.9?.22:0.);em=.12;}
 else if(m==7){vec2 g=uv*1.25;vec2 f=abs(fract(g)-.5);if(f.x+f.y<.16)c*=1.18;if(fract(uv.x*1.25+.5)<.08)c*=.92;}
 else if(m==8){float f=h2(floor(wp.xy*5.)+floor(wp.z*5.));c*=.84+.34*f;}
 else if(m==10){float t=clamp((wp.y-floor((wp.y-.7)/5.5)*5.5-2.2)/2.6,0.,1.);c=mix(uSkB,uSkT,t);em=.75;if(uN>.6&&h2(floor(wp.xy*8.))>.965)c=vec3(1.);}
 else if(m==11){float s=h2(floor(wp.xy*9.)+floor(wp.z*9.)+floor(uT*3.)*.37);c*=.74+.34*h2(floor(wp.xz*9.)+floor(wp.y*9.));if(s>.965)c=vec3(1.,1.,.86);em=.12;}
 else if(m==12){vec2 g=floor(uv*1.1);if(mod(g.x+g.y,2.)<1.)c*=.84;if(fract(uv.x*1.1)<.06||fract(uv.y*1.1)<.06)c*=.9;}
 else if(m==13){float r=floor(uv.y*1.5),k=floor(uv.x*6.);float t=h2(vec2(k,r));c=t<.25?vec3(.72,.22,.18):t<.5?vec3(.2,.34,.62):t<.7?vec3(.2,.46,.32):t<.88?vec3(.82,.62,.24):vec3(.28,.16,.1);if(fract(uv.x*6.)<.16)c*=.6;if(fract(uv.y*1.5)<.12)c=vec3(.34,.2,.12);else if(fract(uv.y*1.5)>.72+.2*t)c=vec3(.16,.09,.06);}
 else if(m==14){vec2 g=wp.xz*1.5;g.x+=.5*mod(floor(g.y),2.);c*=.88+.2*h2(floor(g));vec2 f=fract(g);if(f.x<.1||f.y<.12)c*=.8;}
 else if(m==16){vec2 g=floor(vec2(atan(wp.x+15.6,wp.z+5.4)*5.,wp.y*3.));if(mod(g.x+g.y,2.)<1.)c=mix(c,vec3(1.),.7);}
 else if(m==17){if(h2(floor(vec2(atan(wp.x-10.9,wp.z+1.3)*2.4,wp.y*3.4)))>.55)c=vec3(.36,.66,.3);}
 float bias=.0018,sh=1.;if(sp.x>0.&&sp.x<1.&&sp.y>0.&&sp.y<1.&&sp.z<1.)sh=texture(uSh,sp.xy).r+bias<sp.z?0.:1.;
 vec3 L=uAmb*(.68+.24*N.y+.1*N.z)+uSunC*.66*max(dot(N,uSun),0.)*sh;
 if(in_){float cl=clamp(floor((wp.x+12.)/8.),0.,2.),rw=step(6.05,wp.y),id=rw*3.+cl;vec3 d=vec3(-8.+8.*cl,rw>.5?9.9:4.5,-3.2)-wp;float at=1./(1.+dot(d,d)*.055);
  L=L*.86+vec3(1.,.8,.52)*(.42+.62*uN)*(.4+.6*max(dot(N,normalize(d)),0.))*at*1.5;if(abs(uHot-id)<.5)L*=1.22;if(uFoc>-.5&&abs(uFoc-id)>.5)L*=.45;}
 else{for(int i=0;i<4;i++){vec3 d=vec3(uL[i].x,3.,uL[i].y)-wp;L+=vec3(1.,.72,.36)*uN*1.1/(1.+dot(d,d)*.16);}if(wp.z>0.)L+=vec3(1.,.7,.38)*uN*.42*exp(-wp.z*.2)*step(abs(wp.x),13.);if(uFoc>-.5)L*=.62;
  if(uWet>0.&&N.y>.7){c*=.84;float p=h2(floor(wp.xz*.7));if(p>.62&&m!=6){c=mix(c,uSkB,.34);}}}
 L+=uFl*.9;float l=max(L.r,max(L.g,L.b)),st=9.,ql=(floor(l*st+.5+(bay(gl_FragCoord.xy)-.5)*.3))/st;L*=mix(1.,ql/max(l,.01),.7);
 vec3 r=mix(c*L,c*(1.+.25*uN),em);o0=vec4(r,em);o1=vec4(N*.5+.5,1.);}`,
SVS=HD+`layout(location=0) in vec3 p;layout(location=3) in float m;uniform mat4 uSM;uniform vec4 uO;void main(){float s=sin(uO.w),k=cos(uO.w);vec3 q=vec3(k*p.x+s*p.z,p.y,-s*p.x+k*p.z)+uO.xyz;gl_Position=uSM*vec4(q,1.);}`,SFS=HD+'out vec4 o;void main(){o=vec4(1.);}',
RVS=HD+`uniform mat4 uVP;uniform float uT,uK;out float al;float h(float n){return fract(sin(n*91.345)*47453.5453);}void main(){float i=float(gl_VertexID/2),e=float(gl_VertexID&1);vec3 b=vec3(h(i)*52.-26.,0.,h(i+.37)*22.+.8);if(h(i+.9)>.72)b.z=-9.-h(i)*14.;
 float y=mod(h(i+.71)*24.-uT*(19.+4.*h(i)),24.);b.y=y+e*.85;b.x+=y*.1+e*.09;al=e;gl_Position=uVP*vec4(b,1.);}`,RFS=HD+'in float al;layout(location=0) out vec4 o0;void main(){o0=vec4(.78,.88,1.,.3+.35*al);}',
GVS=HD+`uniform mat4 uVP;uniform vec4 uG;uniform float uAs;out vec2 v;void main(){vec2 q=vec2(gl_VertexID==1||gl_VertexID>=4?1.:-1.,gl_VertexID==2||gl_VertexID==3||gl_VertexID==5?1.:-1.);if(gl_VertexID==4)q=vec2(1.,-1.);if(gl_VertexID==0)q=vec2(-1.,-1.);v=q;vec4 p=uVP*vec4(uG.xyz,1.);p.xy+=q*uG.w*vec2(uAs,1.)*3.6;gl_Position=p;}`,
GFS=HD+'in vec2 v;uniform float uN;layout(location=0) out vec4 o0;void main(){float d=length(v);float g=max(0.,1.-d);g=floor(g*g*7.)/7.;o0=vec4(vec3(1.,.72,.36)*g*uN*.55,1.);}',
PVS=HD+'out vec2 v;void main(){v=vec2(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.);gl_Position=vec4(v,0.,1.);}',
PFS=HD+`in vec2 v;out vec4 o;uniform sampler2D uC,uNr,uD;uniform vec3 uSkT,uSkB,uSun,uFog;uniform vec4 uCm;uniform float uT,uN,uAs,uTf,uSx,uRain,uFl;
float h2(vec2 p){p=fract(p*vec2(.1031,.1130));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x*37.);}float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
const int B4[16]=int[16](0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5);float bay(ivec2 q){q&=3;return float(B4[q.y*4+q.x])/16.;}uniform float uNe;float ln(ivec2 p){float d=texelFetch(uD,p,0).r;return 2.*400.*uNe/(400.+uNe-(d*2.-1.)*(400.-uNe));}
float hill(float x,float s){return .5*sin(x*2.1+s)+.3*sin(x*5.3+s*2.)+.16*sin(x*11.+s*3.);}
void main(){ivec2 p=ivec2(gl_FragCoord.xy),sz=textureSize(uC,0);float dr=texelFetch(uD,p,0).r;vec3 c;float b=bay(p);
 if(dr>=1.){vec2 r=vec2((v.x-uSx)*uTf*uAs,v.y*uTf);float az=uCm.x+atan(r.x),e=-uCm.y+r.y;float t=clamp(e*2.6+.06,0.,1.);t=floor(t*14.+b)/14.;c=mix(uSkB,uSkT,t);
  if(uN>.35&&e>.02){vec2 g=floor(vec2(az,e)*190.);if(h2(g)>.9945)c+=vec3(.9)*(uN-.3)*(.6+.4*sin(uT*2.+g.x));}
  vec2 sd=vec2(atan(uSun.x,uSun.z)*-.35+.1,uSun.y*.42);float sr=length(vec2(az,e)-vec2(-sd.x*.8,sd.y));if(uRain<.5){if(sr<.034)c=mix(vec3(1.,.93,.66),vec3(.94,.96,1.),uN);else if(sr<.052)c=mix(c,vec3(1.,.9,.7),.3);}
  float cl=vn(vec2(az*7.+uT*.012,e*20.))*.6+vn(vec2(az*17.+uT*.02,e*44.))*.4;cl-=.12*abs(e-.16)*8.;if(e>.015&&cl>.6-.22*uRain){vec3 k=mix(vec3(1.),uSkB,.25+.35*uN+.3*uRain);c=mix(c,cl>.68-.22*uRain?k:mix(uSkT,k,.6),.9);}
  float h1=.05+.03*hill(az*1.6,1.)+.085*exp(-pow((az-.42)*13.,2.))+.05*exp(-pow((az-.56)*9.,2.)),h3=.022+.018*hill(az*2.6,4.)+.06*exp(-pow((az+.5)*8.,2.));
  if(e<h1)c=mix(mix(vec3(.3,.5,.62),uSkB,.55),vec3(.1,.14,.3),uN*.7);if(e<h3)c=mix(mix(vec3(.2,.44,.42),uSkB,.25),vec3(.07,.12,.24),uN*.75);
  if(e<.004){float w=h2(floor(vec2(az*60.+uT*.4,e*260.)));c=mix(mix(vec3(.2,.52,.76),uSkB,.3),vec3(.08,.14,.34),uN*.8);if(w>.93)c+=.16;}c+=uFl*.35;}
 else{c=texelFetch(uC,p,0).rgb;float d=ln(p);vec3 n=texelFetch(uNr,p,0).xyz*2.-1.;float dk=0.,li=0.;ivec2 D[4]=ivec2[4](ivec2(1,0),ivec2(-1,0),ivec2(0,1),ivec2(0,-1));
  for(int i=0;i<4;i++){ivec2 q=clamp(p+D[i],ivec2(0),sz-1);float dn=ln(q);if(dn-d>.02*d+.12)dk=1.;else if(i==0||i==2){vec3 m=texelFetch(uNr,q,0).xyz*2.-1.;if(dot(n,m)<.72&&abs(dn-d)<.35)li=1.;}}
  if(dk>0.)c*=.42;else if(li>0.)c=c*1.14+.02;float f=clamp((d-62.)/90.,0.,.75);c=mix(c,uFog,f);if(uRain>.5)c=mix(c,uFog,clamp((d-14.)/170.,0.,.2));}
 float g=dot(c,vec3(.3,.59,.11));c=mix(vec3(g),c,1.06);c=floor(c*30.+.5+(b-.5)*.35)/30.;o=vec4(c,1.);}`;
// ---------- contas de câmera ----------
const mul=(a,b)=>{const o=new Float32Array(16);for(let i=0;i<4;i++)for(let j=0;j<4;j++)for(let k=0;k<4;k++)o[i*4+j]+=b[i*4+k]*a[k*4+j];return o},
  persp=(f,a,n,z,sx)=>new Float32Array([f/a,0,0,0,0,f,0,0,-sx,0,(z+n)/(n-z),-1,0,0,2*z*n/(n-z),0]),
  ortho=(r,t,n,f)=>new Float32Array([1/r,0,0,0,0,1/t,0,0,0,0,-2/(f-n),0,0,0,-(f+n)/(f-n),1]),
  look=(e,t)=>{const z=nrm(sub(e,t)),x=nrm(cross([0,1,0],z)),y=cross(z,x);return new Float32Array([x[0],y[0],z[0],0,x[1],y[1],z[1],0,x[2],y[2],z[2],0,-(x[0]*e[0]+x[1]*e[1]+x[2]*e[2]),-(y[0]*e[0]+y[1]*e[1]+y[2]*e[2]),-(z[0]*e[0]+z[1]*e[1]+z[2]*e[2]),1])};
const FOV=.46,smooth=t=>t*t*(3-2*t);
/* visões: palácio inteiro, ou uma sala encostada na parte da tela que o painel deixa livre */
function viewOf(k){const a=W/H;if(!k||!RX[k])return{t:[-1.2,7.6,0],d:Math.max(61,98/a),yaw:0,pit:.095,sx:0};
  const[x,y]=rbox(k),free=panelFree(),w=8.6/free,d=Math.max(w/(2*Math.tan(FOV/2)*a),6.6/(2*Math.tan(FOV/2)))+2;return{t:[x+4,y+2.5,-2.6],d,yaw:.1,pit:.13,sx:-(1-free)}}
const panelFree=()=>{const r=document.getElementById('room');return r&&!r.hidden&&r.offsetWidth?Math.max(.24,1-(r.offsetWidth+20)/innerWidth):.4};
function go(k,fast){view=k||null;goal={from:cam&&{...cam},to:null,at:performance.now(),ms:fast||CFG.calm||!cam?1:cam.k&&k?820:680,k};if(!k)drag=0}
function camera(now){const V=viewOf(view),mvx=view||CFG.calm?0:mx*.1,mvy=view||CFG.calm?0:my*.03,to={...V,yaw:V.yaw+mvx+drag,pit:V.pit+mvy,k:view};if(!goal?.from){cam=to;return}
  const p=Math.min(1,(now-goal.at)/goal.ms),e=smooth(p),A=goal.from,arc=A.k&&view&&A.k!=view?Math.sin(p*3.1416)*9:0;if(p>=1){const s=cam&&!CFG.calm?.14:1;cam={t:to.t,d:cam.d+(to.d-cam.d)*s,yaw:cam.yaw+(to.yaw-cam.yaw)*s,pit:cam.pit+(to.pit-cam.pit)*s,sx:cam.sx+(to.sx-cam.sx)*s,k:view};return}
  cam={t:A.t.map((v,i)=>v+(to.t[i]-v)*e),d:A.d+(to.d-A.d)*e+arc,yaw:A.yaw+(to.yaw-A.yaw)*e,pit:A.pit+(to.pit-A.pit)*e,sx:A.sx+(to.sx-A.sx)*e,k:view}}
/* dentro da sala, o plano de corte avança e tira o jardim da frente */
const near=()=>{const w=viewOf(null).d,q=Math.max(0,Math.min(1,(w-cam.d)/(w-24)));return 1+(cam.d-5.2-1)*q**3};
let VPm=null,eye=null;
function proj3(p){if(!VPm)return null;const v=[0,1,3].map(i=>VPm[i]*p[0]+VPm[4+i]*p[1]+VPm[8+i]*p[2]+VPm[12+i]);return v[2]>0?[(v[0]/v[2]*.5+.5)*innerWidth,(.5-v[1]/v[2]*.5)*innerHeight]:null}
/* sala sob o cursor: cruza o raio com a frente aberta do palácio */
function pickR(cx,cy){if(!cam||!eye)return null;const nx=cx/innerWidth*2-1-cam.sx,ny=1-cy/innerHeight*2,T=Math.tan(FOV/2),z=nrm(sub(eye,cam.t)),r=nrm(cross([0,1,0],z)),u=cross(z,r),a=W/H,dir=[0,1,2].map(i=>-z[i]+r[i]*nx*T*a+u[i]*ny*T),at=q=>{const s=(q-eye[2])/dir[2];return[eye[0]+dir[0]*s,eye[1]+dir[1]*s]};
  let[X,Y]=at(0);for(const k in RX){const[a_,b_]=rbox(k);if(X>a_&&X<a_+8&&Y>b_&&Y<b_+RH)return k}[X,Y]=at(-3.4);if(X>-18&&X<-13.4&&Y>0&&Y<19)return'cam';[X,Y]=at(19);return Math.abs(X)<3.6&&Y>0&&Y<4.2?'gate':null}
// ---------- céu, hora e tempo ----------
const KEY=[[0,'#0d1440','#2c3d78','#5c6cb0','#3f4f8c',1],[5,'#1c2a66','#6a5a9a','#6a70ac','#4a4a80',.85],[6.6,'#4f78bc','#ffbd92','#98909e','#ff9a64',.25],[9,'#3a8ede','#cdeaf6','#98a2b4','#ffe6b8',0],[15,'#2f86da','#c4e8f8','#9aa4b8','#fff0cc',0],[17.6,'#5a5aa8','#ffa466','#93849a','#ff8a4a',.2],[19.2,'#26276a','#c0607a','#6c6aa4','#7a5a8c',.8],[20.6,'#0d1440','#2c3d78','#5c6cb0','#3f4f8c',1],[24,'#0d1440','#2c3d78','#5c6cb0','#3f4f8c',1]];
function light(){let i=0;while(KEY[i+1][0]<tod)i++;const A=KEY[i],B=KEY[i+1],t=(tod-A[0])/(B[0]-A[0]),m=k=>mixc(hex(A[k]),hex(B[k]),t),r=wx>1?1:wx?.3:0,G=(c,g,s)=>mixc(c,hex(g).map(v=>v*(1-.72*N)),s*r);const N=A[5]+(B[5]-A[5])*t;
  const day=tod>5.8&&tod<19.4,a=day?(tod-5.8)/13.6*3.1416:((tod+24-19.4)%24)/10.4*3.1416;return{n:Math.max(N,r*.4),T:G(m(1),'#5a6b84',.85),B:G(m(2),'#a4b0bf',.8),amb:m(3).map(v=>v*(1-.06*r)),sun:m(4).map(v=>v*(1-.86*r)*(day?1:.8)),dir:nrm([Math.cos(a)*-.85,.34+.7*Math.sin(a),.62])}}
const wxName=()=>['céu limpo','nublado','chuva','temporal'][wx],clock=()=>`${String(tod|0).padStart(2,'0')}h`,partOf=()=>tod<5.6||tod>=19.4?'Noite':tod<8?'Amanhecer':tod<12?'Manhã':tod<17?'Tarde':'Entardecer';
// ---------- partida, quadro a quadro ----------
const sh=(t,s)=>{const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))throw new Error('quartel 3D: '+gl.getShaderInfoLog(o));return o},
  prog=(v,f)=>{const p=gl.createProgram();gl.attachShader(p,sh(gl.VERTEX_SHADER,v));gl.attachShader(p,sh(gl.FRAGMENT_SHADER,f));gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw new Error('quartel 3D: '+gl.getProgramInfoLog(p));const U={};for(let i=0,n=gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);i<n;i++){const k=gl.getActiveUniform(p,i).name.replace('[0]','');U[k]=gl.getUniformLocation(p,k)}return{p,U}},
  tex=(w,h,i,f,t,flt)=>{const o=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,o);gl.texImage2D(gl.TEXTURE_2D,0,i,w,h,0,f,t,null);for(const k of[gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(gl.TEXTURE_2D,k,flt||gl.NEAREST);for(const k of[gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,k,gl.CLAMP_TO_EDGE);return o};
const SHN=1536;
function init(){cvs=document.createElement('canvas');cvs.id='hq3';gl=cvs.getContext('webgl2',{antialias:false,alpha:false,powerPreference:'high-performance'});if(!gl)return false;
  P.m=prog(VS,FS);P.s=prog(SVS,SFS);P.r=prog(RVS,RFS);P.g=prog(GVS,GFS);P.p=prog(PVS,PFS);
  const vao=b=>{const v=gl.createVertexArray();gl.bindVertexArray(v);gl.bindBuffer(gl.ARRAY_BUFFER,b);[[0,3,0],[1,3,12],[2,3,24],[3,1,36]].forEach(([l,n,o])=>{gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,n,gl.FLOAT,false,40,o)});return v};
  vboS=gl.createBuffer();vboF=gl.createBuffer();vaoS=vao(vboS);vaoF=vao(vboF);P.v=gl.createVertexArray();
  sT=tex(SHN,SHN,gl.DEPTH_COMPONENT24,gl.DEPTH_COMPONENT,gl.UNSIGNED_INT);sfb=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,sfb);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.TEXTURE_2D,sT,0);gl.drawBuffers([gl.NONE]);gl.readBuffer(gl.NONE);
  [atl,atg]=mk(1024,512);atT=tex(1024,512,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,gl.LINEAR);cvs.addEventListener('webglcontextlost',e=>{e.preventDefault();ok=null;P={};cvs.remove()});
  cvs.addEventListener('mousemove',e=>{mx=e.clientX/innerWidth*2-1;my=e.clientY/innerHeight*2-1;if(dragOn){drag=Math.max(-.62,Math.min(.62,dragOn.d-(e.clientX-dragOn.x)*.004));if(Math.abs(e.clientX-dragOn.x)>5)dragOn.mv=1;return}hover(view?null:pickR(e.clientX,e.clientY))});
  cvs.addEventListener('mousedown',e=>{if(!view)dragOn={x:e.clientX,d:drag}});addEventListener('mouseup',()=>setTimeout(()=>dragOn=null));cvs.addEventListener('mouseleave',()=>hover(null));
  cvs.addEventListener('click',e=>{if(dragOn?.mv)return;const k=pickR(e.clientX,e.clientY);if(!view&&k)enterRoom(k);else if(view&&k!=view)leaveRoom()});
  cvs.addEventListener('wheel',e=>{e.preventDefault();if(e.deltaY<0&&!view){const k=pickR(e.clientX,e.clientY);if(k&&RX[k])enterRoom(k)}else if(e.deltaY>0&&view)leaveRoom()},{passive:false});return true}
function hover(k){if(k==hov)return;hov=k;cvs.style.cursor=k?'pointer':'';if(k)sfx.tick();document.querySelectorAll('#hqL button').forEach(b=>b.classList.toggle('hot',b.dataset.r==k))}
function size(){const px=innerWidth>=1900?3:innerWidth>=1200?2:1.6,w=Math.ceil(innerWidth/px),h=Math.ceil(innerHeight/px);if(w==W&&h==H)return;W=w;H=h;cvs.width=w;cvs.height=h;for(const t of[tC,tN,tD])t&&gl.deleteTexture(t);
  tC=tex(w,h,gl.RGBA8,gl.RGBA,gl.UNSIGNED_BYTE);tN=tex(w,h,gl.RGBA8,gl.RGBA,gl.UNSIGNED_BYTE);tD=tex(w,h,gl.DEPTH_COMPONENT24,gl.DEPTH_COMPONENT,gl.UNSIGNED_INT);fbo=fbo||gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,fbo);
  gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,tC,0);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT1,gl.TEXTURE_2D,tN,0);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.TEXTURE_2D,tD,0)}
let fl=0,nextFl=0;
function frame(now){const T=(now-t0)/1000,dt=Math.min(.1,(now-(frame.l||now))/1000);frame.l=now;if(!CFG.calm)tod=(tod+dt*24/200)%24;size();camera(now);const L=light(),cy=Math.cos(cam.pit),as=W/H;
  eye=[cam.t[0]+Math.sin(cam.yaw)*cy*cam.d,cam.t[1]+Math.sin(cam.pit)*cam.d,cam.t[2]+Math.cos(cam.yaw)*cy*cam.d];VPm=mul(persp(1/Math.tan(FOV/2),as,near(),400,cam.sx),look(eye,cam.t));
  const lc=[0,5,3],SM=mul(ortho(27,21,1,90),look([lc[0]+L.dir[0]*42,lc[1]+L.dir[1]*42,lc[2]+L.dir[2]*42],lc));if(wx>2&&now>nextFl){fl=1;nextFl=now+4000+Math.random()*9000}fl*=.86;
  if(atDirty){atDirty=false;gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,atT);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,atl)}
  gl.enable(gl.DEPTH_TEST);gl.disable(gl.BLEND);gl.depthMask(true);
  const place=(U,g)=>{let x_=g.x,r=g.r,b=CFG.calm?0:Math.sin(T*2.1+g.ph)*.016;if(g.walk&&!CFG.calm){const[a,c]=g.walk,l=Math.abs(c-a),p=(T*.9+g.ph*3)%(l*2),q=p<l?p:l*2-p;x_=a+(c-a)*q/l;r=(p<l)==(c>a)?1.57:-1.57;b=Math.abs(Math.sin(T*7))*.05}gl.uniform4f(U.uO,x_,g.y+(g.walk?b:0),g.z,r);if(U.uB)gl.uniform1f(U.uB,g.walk?0:b);gl.drawArrays(gl.TRIANGLES,g.at,g.n)},
    all=(U)=>{gl.bindVertexArray(vaoS);gl.uniform4f(U.uO,0,0,0,0);if(U.uB)gl.uniform1f(U.uB,0);gl.drawArrays(gl.TRIANGLES,0,nS);gl.bindVertexArray(vaoF);FG.forEach(g=>place(U,g))};
  gl.bindFramebuffer(gl.FRAMEBUFFER,sfb);gl.viewport(0,0,SHN,SHN);gl.clear(gl.DEPTH_BUFFER_BIT);gl.useProgram(P.s.p);gl.uniformMatrix4fv(P.s.U.uSM,false,SM);all(P.s.U);
  gl.bindFramebuffer(gl.FRAMEBUFFER,fbo);gl.drawBuffers([gl.COLOR_ATTACHMENT0,gl.COLOR_ATTACHMENT1]);gl.viewport(0,0,W,H);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
  {const U=P.m.U;gl.useProgram(P.m.p);gl.uniformMatrix4fv(U.uVP,false,VPm);gl.uniformMatrix4fv(U.uSM,false,SM);gl.uniform1f(U.uT,T);gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,atT);gl.uniform1i(U.uAt,0);gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,sT);gl.uniform1i(U.uSh,1);
    gl.uniform3fv(U.uSun,L.dir);gl.uniform3fv(U.uSunC,L.sun);gl.uniform3fv(U.uAmb,L.amb);gl.uniform3fv(U.uSkT,L.T);gl.uniform3fv(U.uSkB,L.B);gl.uniform1f(U.uN,L.n);gl.uniform1f(U.uWet,wx>1?1:0);gl.uniform1f(U.uHot,rid(hov));gl.uniform1f(U.uFoc,view?rid(view):-1);gl.uniform1f(U.uFl,fl);gl.uniform2fv(U.uL,LAMP.flat());all(U)}
  gl.drawBuffers([gl.COLOR_ATTACHMENT0,gl.NONE]);gl.depthMask(false);gl.enable(gl.BLEND);gl.bindVertexArray(P.v);
  if(wx>1){gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);gl.useProgram(P.r.p);gl.uniformMatrix4fv(P.r.U.uVP,false,VPm);gl.uniform1f(P.r.U.uT,CFG.calm?0:T);gl.drawArrays(gl.LINES,0,wx>2?1800:1100)}
  if(L.n>.15){gl.blendFunc(gl.ONE,gl.ONE);gl.useProgram(P.g.p);const U=P.g.U;gl.uniformMatrix4fv(U.uVP,false,VPm);gl.uniform1f(U.uN,L.n);gl.uniform1f(U.uAs,1/as);[...LAMP.map(([a,b])=>[a,3.1,b,1]),[-3,3.6,19.3,1],[3,3.6,19.3,1]].forEach(g=>{gl.uniform4fv(U.uG,g);gl.drawArrays(gl.TRIANGLES,0,6)})}
  gl.depthMask(true);gl.disable(gl.BLEND);gl.disable(gl.DEPTH_TEST);gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.viewport(0,0,W,H);
  {const U=P.p.U;gl.useProgram(P.p.p);[[tC,U.uC],[tN,U.uNr],[tD,U.uD]].forEach(([t,u],i)=>{gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,t);gl.uniform1i(u,i)});gl.uniform3fv(U.uSkT,L.T);gl.uniform3fv(U.uSkB,L.B);gl.uniform3fv(U.uSun,L.dir);gl.uniform3fv(U.uFog,L.B);gl.uniform4f(U.uCm,-cam.yaw,cam.pit,0,0);gl.uniform1f(U.uT,T);gl.uniform1f(U.uN,L.n);gl.uniform1f(U.uAs,as);gl.uniform1f(U.uTf,Math.tan(FOV/2));gl.uniform1f(U.uSx,cam.sx);gl.uniform1f(U.uRain,wx>1?1:0);gl.uniform1f(U.uFl,fl);gl.uniform1f(U.uNe,near());gl.drawArrays(gl.TRIANGLES,0,3)}
  labels()}
function labels(){document.querySelectorAll('#hqL button').forEach(b=>{const k=b.dataset.r,p=RX[k]?[rbox(k)[0]+4,rbox(k)[1]+RH-.62,.4]:PIN[k],s=proj3(p);if(s)b.style.transform=`translate(-50%,-50%) translate(${s[0].toFixed(1)}px,${s[1].toFixed(1)}px)`})}
function open(){if(ok==null)try{ok=init()}catch(e){console.warn(e);ok=false}wx=[0,0,1,2,0,3,1,2][hash(turn,me+5)%8];tod=(7+turn*5.5)%24;t0=performance.now();hov=null;view=null;drag=0;cam=null;W=0;
  if(!ok)return false;document.getElementById('stage').insertBefore(cvs,document.getElementById('tip'));build();go(null);cam={...viewOf(null),d:74,pit:.3,k:null};goal={from:{...cam},at:t0,ms:CFG.calm?1:1300};cancelAnimationFrame(raf);let lf=0;
  (function loop(t){if(!HQ)return;raf=requestAnimationFrame(loop);if(document.hidden||t-lf<1000/[20,40,60][CFG.q]-2)return;lf=t;frame(t)})(t0);return true}
return{open,go,rebuild:()=>{if(ok&&HQ)build()},close:()=>{cancelAnimationFrame(raf);cvs?.remove()},info:()=>[partOf(),clock(),wxName(),wx],set:(h,w)=>{tod=h;if(w!=null)wx=w},get view(){return view},get ok(){return ok},hover}})();
