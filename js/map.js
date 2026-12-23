// mapa estratégico: cores chapadas com contorno liso, água com espuma, nomes de reino, escudos com tropas e câmera
let blink=false,tick=0,tags=[],hov=-1,fx=null,B=null,HQ=null,cam=null; // cam: zoom no estado atacado antes da batalha
let oddsC={},aiShow=null,cele=null,evtDue=false,dayTint=[0,0,0,0]; // aiShow: reencenação dos ataques da IA; cele: festa de conquista
const revealAt=[];S.map((_,i)=>i).sort((a,b)=>S[b][3]-S[a][3]).forEach((s,k)=>revealAt[s]=k/N*1400); // abertura: as cores se espalham de norte a sul
let intro=null,rKey='';
const TOD=[['Manhã','☀',[255,190,120,.1]],['Dia','☀',[0,0,0,0]],['Tarde','☀',[255,130,40,.09]],['Noite','☾',[14,22,80,.42]]]; // ciclo do dia: um período por turno
function playAI(then){ // fim do turno: todos os ataques da IA correm ao mesmo tempo pelo mapa, depois o jogo segue
  if(!evts.length||!CFG.clash)return then();const s=aiShow={start:Date.now(),ev:evts.slice(0,30),dur:2300};
  if(evts.some(e=>e.was==me))sfx.lose();setTimeout(()=>{if(aiShow===s){aiShow=null;then()}},s.dur)}
let mfx=null;const RIM={}; // ícones de recurso para o modo economia
onMarch=(a,b)=>{const m=mfx={a,b,start:Date.now()};sfx.move();setTimeout(()=>{if(mfx===m)mfx=null},700)};
function zoomTo(from,to,then){const c=cam={from,to,start:Date.now(),dur:1100};sfx.move();
  setTimeout(()=>{if(cam===c){cam=null;then()}},c.dur)} // o fim vem por timer: rAF pausa em aba de fundo e travaria o jogo

// ---------- o desenho do mapa: uma vez por teatro, 5 pixels por casa, com margem de mar e países vizinhos ----------
const MX=130,MY=66,EW=W+2*MX,EH=H+2*MY,RW=EW*C,RH=EH*C,LX=MX*C,LY=MY*C; // casas de margem; tamanho do desenho; canto do Brasil dentro dele
const SAM=TKEY=='brasil'?[[-77.5,8.5],[-75.5,10.8],[-74.2,11.2],[-71.7,12.4],[-71.3,11],[-70,12.1],[-68.3,10.8],[-66,10.6],[-64.2,10.4],[-61.9,10.7],[-62.5,9.9],[-60.8,9.2],[-59.9,8.3],[-58.5,7.3],[-57.3,6],[-55.9,5.9],[-54,5.8],[-52.6,5.1],[-51.8,4.3],[-52,0],[-50,-5],[-45,-12],[-48,-22],[-52,-28],[-53.5,-33.6],[-54.2,-34.7],[-55.8,-34.9],[-57.2,-34.5],[-58.4,-34],[-57.4,-35.4],[-56.7,-36.4],[-57.6,-38.1],[-59,-38.7],[-62,-39],[-62.3,-40.7],[-65,-41],[-63.7,-42.5],[-65.3,-44.5],[-67.5,-46],[-65.8,-47.8],[-68,-50],[-69,-52],[-74,-52],[-75.5,-47],[-73.5,-42],[-73.6,-38],[-72,-34],[-71.5,-30],[-70.5,-25],[-70.2,-20],[-71.5,-17.5],[-75,-15.5],[-76.3,-13.8],[-78,-10.5],[-79.8,-7],[-81.2,-5.5],[-80.3,-3.4],[-79.8,-2.5],[-81,-1.2],[-80,.5],[-78.8,1.5],[-77.4,3.5],[-77.5,7]]:null; // contorno simples da América do Sul
const NBN=TH.NBL||[['VENEZUELA',-65.6,7.6],['COLÔMBIA',-73,3.4],['GUIANAS',-57.2,4.2],['PERU',-75.3,-10.6],['BOLÍVIA',-64.6,-17.4],['PARAGUAI',-58.6,-22.9],['ARGENTINA',-63.4,-30.4],['URUGUAI',-56,-32.7],['CHILE',-71,-29],['OCEANO ATLÂNTICO',-35.6,-22.6],['OCEANO PACÍFICO',-78.4,-19.6]];
const l2u=(lon,lat)=>[(lon-X0)/D*C,(Y0-lat)/D*C]; // longitude e latitude em unidades do mapa
const M_={}; // peças prontas: rótulo de cada pixel, distâncias, camadas de mar, vizinhos e terra
function chamfer(d,w,h){for(let y=0,k=0;y<h;y++)for(let i=0;i<w;i++,k++){let v=d[k];if(!v)continue;if(i&&d[k-1]+3<v)v=d[k-1]+3;if(y){if(d[k-w]+3<v)v=d[k-w]+3;if(i&&d[k-w-1]+4<v)v=d[k-w-1]+4;if(i<w-1&&d[k-w+1]+4<v)v=d[k-w+1]+4}d[k]=v}
  for(let y=h-1,k=w*h-1;y>=0;y--)for(let i=w-1;i>=0;i--,k--){let v=d[k];if(!v)continue;if(i<w-1&&d[k+1]+3<v)v=d[k+1]+3;if(y<h-1){if(d[k+w]+3<v)v=d[k+w]+3;if(i<w-1&&d[k+w+1]+4<v)v=d[k+w+1]+4;if(i&&d[k+w-1]+4<v)v=d[k+w-1]+4}d[k]=v}return d} // distância até o zero mais perto, em terços de pixel
const BAY=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5].map(v=>(v+.5)/16-.5); // retícula 4x4: passa de um tom ao outro sem degradê liso
function buildMap(){if(M_.lab)return M_;
  const ext=new Int8Array(EW*EH),lab=new Int8Array(RW*RH),cl=(v,n)=>v<0?0:v>=n?n-1:v;
  for(let y=0;y<EH;y++)for(let i=0;i<EW;i++){const cx=i-MX,cy=y-MY,inn=cx>=0&&cy>=0&&cx<W&&cy<H;let v=cell[cl(cy,H)*W+cl(cx,W)];
    if(!inn&&v>=0)v=-2;if(SAM&&(!inn||v==-1))v=inPoly(X0+(cx+.5)*D,Y0-(cy+.5)*D,SAM)?-2:-1;ext[y*EW+i]=v}
  /* contorno liso: cada pixel fica com o rótulo que mais pesa entre as 16 casas em volta, com um leve tremor para a costa parecer desenhada à mão */
  const wt=new Float32Array(40),bs=t=>[(1-t)**3/6,(3*t*t*t-6*t*t+4)/6,(-3*t*t*t+3*t*t+3*t+1)/6,t*t*t/6],same=new Uint8Array(EW*EH);
  for(let y=1;y<EH-3;y++)for(let i=1;i<EW-3;i++){const v=ext[y*EW+i];let ok=1;for(let b=-1;b<4&&ok;b++)for(let a=-1;a<4;a++)if(ext[(y+b)*EW+i+a]!=v){ok=0;break}same[y*EW+i]=ok}
  for(let ry=0,k=0;ry<RH;ry++)for(let rx=0;rx<RW;rx++,k++){const u0=(rx+.5)/C-.5,v0=(ry+.5)/C-.5,ci=u0|0,cj=v0|0;
    if(same[cj*EW+ci]){lab[k]=ext[cj*EW+ci];continue}
    const u=u0+.3*Math.sin(v0*1.9+1.7*Math.sin(u0*1.1))+.17*Math.sin(v0*4.3+u0*2.7),v=v0+.3*Math.sin(u0*2.1+1.5*Math.sin(v0*1.2))+.17*Math.sin(u0*4.7-v0*2.9),i=Math.floor(u),j=Math.floor(v),A=bs(u-i),Q=bs(v-j);
    wt.fill(0);let best=-1,bw=-1;for(let b=0;b<4;b++)for(let a=0;a<4;a++){const l=ext[cl(j+b-1,EH)*EW+cl(i+a-1,EW)],w=wt[l+2]+=A[a]*Q[b];if(w>bw){bw=w;best=l}}lab[k]=best}
  M_.lab=lab;
  const dS=new Uint16Array(RW*RH);for(let k=0;k<dS.length;k++)dS[k]=lab[k]==-1?999:0;chamfer(dS,RW,RH);M_.dS=dS;
  /* terra: vizinho de outro rótulo a 1 ou 2 pixels (fronteiras), relevo suave e hachura do bioma */
  const n=SW*SH,L=M_.L=new Int8Array(n),nb=M_.nb=new Int8Array(n).fill(-9),lv=M_.lv=new Uint8Array(n).fill(9),sh=M_.sh=new Float32Array(n);
  const PT={ama:(a,b)=>(a*3+b*5)%11==0&&(a^b)%3,ser:(a,b)=>b%6==0&&(a+b*3)%14<4,cer:(a,b)=>a%7==(b%14<7?0:3)&&b%7==0,sud:(a,b)=>{const q=a%14,z=b%11;return z<4&&(q==3+z||q==3-z)},sul:(a,b)=>b%9<3&&Math.abs(a%12-6)==b%9,mata:(a,b)=>a%6==(b%12<6?0:3)&&b%6<2,pampa:(a,b)=>b%8==(a%16<8?0:1)&&a%8<5};
  for(let y=0,k=0;y<SH;y++)for(let i=0;i<SW;i++,k++){const s=L[k]=lab[(y+LY)*RW+i+LX];if(s<0)continue;
    for(let r=1;r<3&&lv[k]==9;r++)for(const[a,b]of[[r,0],[-r,0],[0,r],[0,-r]]){const t=lab[(y+LY+b)*RW+i+LX+a];if(t!=s){nb[k]=t;lv[k]=r;if(t==-1)break}}
    const e=Math.sin(i*.021+2*Math.sin(y*.013))+Math.sin(y*.027+1.6*Math.sin(i*.017))+.5*Math.sin(i*.061+y*.043);sh[k]=Math.round((e*.012+BAY[(y&3)*4+(i&3)]*.012)/.012)*.012-(PT[BOF[s]]?.(i,y)?.05:0)}
  /* mar: do azul-claro da costa ao azul fundo, em degraus reticulados */
  const RP=[[0,214,221,196],[5,180,199,177],[14,140,170,155],[30,106,140,130],[56,82,115,109],[92,66,95,92],[150,53,79,78]],px4=new Uint32Array(RW*RH),ramp=new Uint32Array(256);
  for(let q=0;q<256;q++){const d=q*.6;let j=RP.findIndex(r=>r[0]>d);if(j<0)j=RP.length;const A=RP[j-1],Q=RP[Math.min(j,RP.length-1)],f=Q==A?0:(d-A[0])/(Q[0]-A[0]),m=c=>A[c]+(Q[c]-A[c])*f;ramp[q]=255<<24|m(3)<<16|m(2)<<8|m(1)}
  for(let y=0,k=0;y<RH;y++)for(let i=0;i<RW;i++,k++){const w=7*Math.sin(i*.019+2.2*Math.sin(y*.011))+6*Math.sin(y*.023+1.8*Math.sin(i*.014)),d=Math.min(150,dS[k]/3*(1+w*.018)+w*.35*Math.min(1,dS[k]/90)),st=d<60?7:9;
    px4[k]=ramp[Math.max(0,Math.min(255,Math.round((d/.6)/st+BAY[(y&3)*4+(i&3)]*.9)*st))]}
  const put=(w,h,a)=>{const[c,g]=mk(w,h);g.putImageData(new ImageData(new Uint8ClampedArray(a.buffer),w,h),0,0);return c};M_.sea=put(RW,RH,px4);
  /* espuma: três linhas a distâncias diferentes da praia; acendem em sequência e parecem ondas chegando */
  M_.foam=[4,10,18].map((r,q)=>{const a=new Uint32Array(RW*RH);for(let y=0,k=0;y<RH;y++)for(let i=0;i<RW;i++,k++){const d=dS[k]/3;if(!d||d>30)continue;const w=1.8*Math.sin(i*.11+y*.07+q)+1.4*Math.sin(y*.13-i*.05+q*2);
    if(Math.abs(d+w-r)<(q?.62:.85)&&Math.sin(i*.09+q*2.1)+Math.sin(y*.1+q)>-.9+q*.35)a[k]=(230-q*50)<<24|0xffffff}return put(RW,RH,a)});
  {const a=new Uint32Array(RW*RH);for(let y=1,k=RW;y<RH-1;y++)for(let i=0;i<RW;i++,k++){if(lab[k]!=-2)continue;const e=Math.sin(i*.021+2*Math.sin(y*.013))+Math.sin(y*.027+1.6*Math.sin(i*.017)),co=[1,-1,RW,-RW,2,-2].some(o=>lab[k+o]==-1),m=co?.52:1+Math.round((e*.014+BAY[(y&3)*4+(i&3)]*.02)/.02)*.02,
      ed=Math.min(1,Math.min(i,y,RW-1-i,RH-1-y)/70+BAY[(y&3)*4+(i&3)]*.25);if(ed<=0)continue;a[k]=(255*Math.min(1,ed))<<24|138*m<<16|160*m<<8|168*m}M_.nbl=put(RW,RH,a)} // vizinhos: areia clara e apagada, somem na borda do desenho
  const[cc,cg]=mk(192,192),rn=(q=>()=>(q=q*16807%2147483647)/2147483647)(4217),CP=Array.from({length:30},(_,k)=>[(k%6+.1+rn()*.8)*32,((k/6|0)+.1+rn()*.8)*38.4]),im=cg.createImageData(192,192); /* rede de luz na água, em ladrilho que se repete */
  for(let y=0;y<192;y++)for(let i=0;i<192;i++){let a=1e9,b=1e9;for(const[p,q]of CP){let dx=Math.abs(p-i),dy=Math.abs(q-y);dx=Math.min(dx,192-dx);dy=Math.min(dy,192-dy);const d=Math.hypot(dx,dy*1.25)+1.5*Math.sin(i*.196+y*.131);if(d<a){b=a;a=d}else if(d<b)b=d}
    const o=(y*192+i)*4;im.data[o]=im.data[o+1]=im.data[o+2]=255;im.data[o+3]=b-a<1.6?255:b-a<3?110:0}cg.putImageData(im,0,0);M_.caus=cc;
  M_.ships=[];for(let q=0;q<4000&&M_.ships.length<6;q++){const i=LX-90+hash(q,5)%(SW+260),y=LY+20+hash(q,9)%(SH-40),d=dS[y*RW+i]/3;if(d>34&&d<80&&!M_.ships.some(s=>Math.hypot(s[0]-i+LX,s[1]-y+LY)<150))M_.ships.push([i-LX,y-LY,q%3])}
  M_.riv=RIOS.map(r=>r.flatMap(([a,b],k)=>{const p=l2u(a,b),q=r[k+1]&&l2u(...r[k+1]);if(!q)return[p];const n=Math.max(2,Math.hypot(q[0]-p[0],q[1]-p[1])/16|0),nx=(q[1]-p[1]),ny=-(q[0]-p[0]),ln=Math.hypot(nx,ny)||1;
    return Array.from({length:n},(_,j)=>{const t=j/n,w=j?((hash(k*31+j,r.length)%100)/50-1)*4.5:0;return[p[0]+(q[0]-p[0])*t+nx/ln*w,p[1]+(q[1]-p[1])*t+ny/ln*w]})}));
  return M_}

// ---------- cores: a da facção, forte e com brilho parecido entre todas ----------
const FCOL={};
function fcol(f){const k=f+(CFG.cb?'c':'');if(FCOL[k])return FCOL[k];const h=hue(f),[r,g,b]=hsl2rgb(h/360,CFG.cb?.7:.38,.5),lum=(.3*r+.59*g+.11*b)/255,want=[.4,.46,.52][f%3],m=Math.pow(want/lum,.72),c=[r,g,b].map(v=>Math.min(238,v*m+(m>1?6:0)));return FCOL[k]=c}
const css=(c,m=1,a=1)=>`rgba(${c.map(v=>Math.min(255,v*m)|0).join()},${a})`;
/* pinta a terra com a cor de cada dono: borda interna mais escura, fronteira de país grossa, divisa de província fina, filete dourado no seu país */
function paintLand(own){const m=buildMap(),{L,nb,lv,sh}=m,n=SW*SH,[c,g]=mk(SW,SH),a=new Uint32Array(n),dO=m.dO||(m.dO=new Uint16Array(n));
  for(let k=0;k<n;k++){const s=L[k];dO[k]=s<0?0:lv[k]==1&&(nb[k]<0||own[nb[k]]!=own[s])?0:999}chamfer(dO,SW,SH);
  const P=S.map((_,f)=>fcol(f)),cb=CFG.cb;
  for(let y=0,k=0;y<SH;y++)for(let i=0;i<SW;i++,k++){const s=L[k];if(s<0)continue;const f=own?.[s]??-1,d=dO[k]/3;let[r,gg,b]=f<0?[214,204,176]:P[f],q=1+sh[k];
    const bd=BAY[(y&3)*4+(i&3)];
    if(lv[k]==1&&nb[k]>=0&&own[nb[k]]==f){if(s<nb[k])q*=.86} // divisa de província: um traço leve
    else if(lv[k]==1&&(nb[k]<0||s<nb[k])){r=r*.46+8;gg=gg*.46+8;b=b*.46+16;q=1} // fronteira e costa: um traço só, no tom da própria cor
    else{if(d<12)q*=.88+.12*Math.round((d/12+bd*.3)*4)/4;if(f==me&&d>=1.3&&d<2.6){r=r*.35+166;gg=gg*.35+144;b=b*.35+78;q=1}}
    if(cb&&f>=0&&lv[k]>1){const pt=f%6,A=i%10,Q=y%10;if(pt==1&&(A+Q)%10<3||pt==2&&A<4&&Q<4||pt==3&&A<2||pt==4&&(A-Q+10)%10<3||pt==5&&(A<2||Q<2))q*=.72} // modo daltônico: textura por facção além da cor
    a[k]=255<<24|Math.min(255,b*q)<<16|Math.min(255,gg*q)<<8|Math.min(255,r*q)}
  g.putImageData(new ImageData(new Uint8ClampedArray(a.buffer),SW,SH),0,0);
  g.globalCompositeOperation='source-atop';g.lineCap=g.lineJoin='round';[['rgba(8,34,46,.4)',4],['#8fbcc4',1.9]].forEach(([col,w])=>{g.strokeStyle=col;g.lineWidth=w;m.riv.forEach(r=>{g.beginPath();r.forEach((p,j)=>j?g.lineTo(...p):g.moveTo(...p));g.stroke()})});
  return c}
const PMK={};
function pmask(i){if(PMK[i])return PMK[i];const{L,lv}=buildMap();let a=1e9,b=1e9,c=-1,d=-1;for(let k=0;k<L.length;k++)if(L[k]==i){const X=k%SW,Y=k/SW|0;if(X<a)a=X;if(X>c)c=X;if(Y<b)b=Y;if(Y>d)d=Y}
  const w=c-a+1,h=d-b+1,F=new Uint32Array(w*h),O=new Uint32Array(w*h),is=(X,Y)=>X>=0&&Y>=0&&X<SW&&Y<SH&&L[Y*SW+X]==i;
  for(let y=0;y<h;y++)for(let q=0;q<w;q++){const X=a+q,Y=b+y;if(!is(X,Y))continue;F[y*w+q]=0xffffffff;if(lv[Y*SW+X]<3)O[y*w+q]=0xffffffff}
  const mk2=(D,col)=>{const[c1,g]=mk(w,h);g.putImageData(new ImageData(new Uint8ClampedArray(D.buffer),w,h),0,0);g.globalCompositeOperation='source-in';g.fillStyle=col;g.fillRect(0,0,w,h);return c1};
  return PMK[i]={x:a,y:b,w,h,lt:mk2(F,'#fff'),dk:mk2(F,'#0b1330'),ln:mk2(O,'#fff3b8'),rd:mk2(O,'#ff5a48'),bl:mk2(O,'#8fe0ff')}} // máscara do território: claro, escuro e contornos

// ---------- nomes dos reinos: o maior texto que cabe dentro da terra, longe do escudo da capital ----------
let NMS={r:[],p:[]},TBX=[]; // TBX: placas deste quadro, já afastadas
const LBF=TS=>`700 ${Math.round(TS*1.85)}px ${FNU}`,NMF=s=>`italic 800 ${s*1.14}px ${FTI}`; // letra dos números; letra dos nomes
function nameSpot(i,inS,max,caps){ /* i: de quem é o nome; inS(território) diz o que é terra dele */
  const seen=new Uint8Array(W*H);let big=[];for(let k0=0;k0<W*H;k0++){if(seen[k0]||cell[k0]<0||!inS(cell[k0]))continue;const st=[k0],me_=[];seen[k0]=1;while(st.length){const k=st.pop();me_.push(k);for(const o of[1,-1,W,-W]){const q=k+o;if(q>=0&&q<W*H&&!seen[q]&&cell[q]>=0&&inS(cell[q])){seen[q]=1;st.push(q)}}}if(me_.length>big.length)big=me_}
  if(big.length<20)return null;const I=new Uint16Array((W+1)*(H+1)),on=new Uint8Array(W*H);let mx=0,my=0;big.forEach(k=>{on[k]=1;mx+=k%W;my+=k/W|0});mx/=big.length;my/=big.length;
  for(let y=0;y<H;y++)for(let q=0,r=0;q<W;q++){r+=on[y*W+q];I[(y+1)*(W+1)+q+1]=I[y*(W+1)+q+1]+r}
  const t=S[i][1],ws=t.split(' '),opt=[[t]];if(ws.length>1){let bk=1,bd=1e9;for(let k=1;k<ws.length;k++){const d=Math.abs(ws.slice(0,k).join(' ').length-ws.slice(k).join(' ').length);if(d<bd){bd=d;bk=k}}opt.push([ws.slice(0,bk).join(' '),ws.slice(bk).join(' ')])}
  x.save();x.font=NMF(100);try{x.letterSpacing='2px'}catch{}const wd=opt.map(o=>Math.max(...o.map(l=>x.measureText(l).width))/100);x.restore();
  for(let s=max;s>=1.7;s*=.9)for(let o=0;o<opt.length;o++){const w=wd[o]*s+.8,h=s*(o?1.95:1.05)+.3,Wi=Math.ceil(w),Hi=Math.ceil(h);if(Wi>W||Hi>H)continue;let best=null,bs=1e9;
    for(let y=0;y+Hi<=H;y++)for(let q=0;q+Wi<=W;q++){const n=I[(y+Hi)*(W+1)+q+Wi]-I[y*(W+1)+q+Wi]-I[(y+Hi)*(W+1)+q]+I[y*(W+1)+q];if(n<Wi*Hi*.93)continue;
      if(caps.some(([a,b])=>a>q-6&&a<q+Wi+6&&b>y-2.6&&b<y+Hi+2.6))continue;const d=(q+Wi/2-mx)**2+2*(y+Hi/2-my)**2;if(d<bs){bs=d;best=[q+Wi/2,y+Hi/2]}}
    if(best)return{i,x:best[0]*C,y:best[1]*C,s:s*C,l:opt[o]}}
  return null}
function layNames(){const cp=S.map((_,i)=>px(i).map(v=>v/C));NMS={r:[],p:[]};S.forEach((_,f)=>{const own=owner.map((o,i)=>o==f?i:-1).filter(i=>i>=0);if(!own.length)return;const r=nameSpot(f,s=>owner[s]==f,3.4,cp);if(r)NMS.r.push({...r,f,n:own.length})});}
const PNM={},provName=i=>i in PNM?PNM[i]:PNM[i]=nameSpot(i,s=>s==i,3.4,S.map((_,j)=>px(j).map(v=>v/C)));
const nameSz=()=>11.5*Math.min(1.5,(MC.z/MC.fz)**.45),nameFits=(q,z)=>q.s*z>=nameSz()*.8; // todos os nomes no mesmo tamanho; onde não cabe, fica a sigla na placa
function nameDraw(q,z,col,ol,al,ls=.03){if(!nameFits(q,z)||al<=0)return;const s=nameSz(),X=cvW()/2+(q.x*PS-MC.cx)*MC.z;let Y=cvH()/2+(q.y*PS-MC.cy)*MC.z;if(X<-300||Y<-80||X>cvW()+300||Y>cvH()+80)return;
  {const w=Math.max(...q.l.map(l=>l.length))*s*.27,h=s*.5*q.l.length;TBX.forEach(t=>{const y=t.y+t.dy;if(X+w<t.x||X-w>t.x+t.w||Y+h<y||Y-h>y+t.h)return;Y=Y<y+t.h/2?y-h-1:y+t.h+h+1})} // nome sai de baixo da placa
  x.save();x.globalAlpha=al;x.font=NMF(s);try{x.letterSpacing=s*ls+'px'}catch{}x.textAlign='center';x.textBaseline='middle';x.lineJoin='round';x.lineWidth=Math.max(2.5,s*.16);x.strokeStyle=ol;x.fillStyle=col;
  q.l.forEach((l,k)=>{const y=Y+(k-(q.l.length-1)/2)*s*.92+s*.04;x.strokeText(l,X+s*ls/2,y);x.fillText(l,X+s*ls/2,y)});x.restore()}
function seaName(t,lon,lat,z){const[u,v]=l2u(lon,lat),land=!/OCEANO|BAÍA|MAR /.test(t),tilt=t.includes('ATLÂNTICO')&&TKEY=='brasil'?-.95:-.12,X=cvW()/2+(u*PS-MC.cx)*MC.z,Y=cvH()/2+(v*PS-MC.cy)*MC.z;t=tr(t);x.save();x.textAlign='center';x.textBaseline='middle';x.lineJoin='round';
  if(land){x.font=`italic 400 ${Math.max(11,16*z)}px ${FT}`;try{x.letterSpacing=3*z+'px'}catch{}x.fillStyle='rgba(52,46,30,.72)';x.fillText(t[0]+t.slice(1).toLowerCase(),X,Y)}
  else{const s=Math.max(17,36*z),tt=t.toLowerCase().replace(/(^|\s)(?!d[aeo]s?\s)\S/g,c=>c.toUpperCase()),R=s*15;x.font=`italic 400 ${s}px ${FT}`;const wd=[...tt].map(c=>x.measureText(c).width+s*.09),W_=wd.reduce((a,b)=>a+b,0);let a=-W_/2/R; // nome do mar em arco, itálica clara de carta náutica
    x.translate(X,Y);x.rotate(tilt);[...tt].forEach((c,k)=>{a+=wd[k]/2/R;x.save();x.translate(Math.sin(a)*R,R-Math.cos(a)*R);x.rotate(a);x.fillStyle='rgba(220,232,222,.5)';x.fillText(c,0,0);x.restore();a+=wd[k]/2/R})}
  x.restore()}

// ---------- rotas, navio e escudos ----------
const rq=(a,b,t)=>{const[ax,ay]=proj(...px(a)),[bx,by]=proj(...px(b)),k=.16,mx=(ax+bx)/2-(by-ay)*k,my=(ay+by)/2+(bx-ax)*k-Math.hypot(bx-ax,by-ay)*.1;return[(1-t)**2*ax+2*t*(1-t)*mx+t*t*bx,(1-t)**2*ay+2*t*(1-t)*my+t*t*by]}; // ponto t da curva entre duas capitais
function route(a,b,col,prog=1){ /* seta de marcha: curva cheia que afina na origem, com traços correndo por dentro */
  const n=22,P=[];for(let k=0;k<=n;k++)P.push(rq(a,b,k/n*prog));const e=P[n],q=P[n-2],an=Math.atan2(e[1]-q[1],e[0]-q[0]);x.save();x.lineCap='round';x.lineJoin='round';
  [['#11120e',11],[col,7]].forEach(([c,w],k)=>{x.fillStyle=c;x.beginPath();P.forEach((p,i)=>{const o=P[Math.min(n,i+1)],r=P[Math.max(0,i-1)],h=Math.atan2(o[1]-r[1],o[0]-r[0])+Math.PI/2,s=w/2*(.35+.65*i/n);x[i?'lineTo':'moveTo'](p[0]+Math.cos(h)*s,p[1]+Math.sin(h)*s)});
    for(let i=n;i>=0;i--){const p=P[i],o=P[Math.min(n,i+1)],r=P[Math.max(0,i-1)],h=Math.atan2(o[1]-r[1],o[0]-r[0])+Math.PI/2,s=-w/2*(.35+.65*i/n);x.lineTo(p[0]+Math.cos(h)*s,p[1]+Math.sin(h)*s)}x.fill();
    const s=k?13:17;x.beginPath();x.moveTo(e[0]+Math.cos(an)*s,e[1]+Math.sin(an)*s);x.lineTo(e[0]+Math.cos(an+2.3)*s,e[1]+Math.sin(an+2.3)*s);x.lineTo(e[0]+Math.cos(an-2.3)*s,e[1]+Math.sin(an-2.3)*s);x.fill()});
  x.strokeStyle='rgba(255,255,255,.75)';x.lineWidth=2;x.setLineDash([7,11]);x.lineDashOffset=-Date.now()/35;x.beginPath();P.slice(2,n-1).forEach((p,i)=>i?x.lineTo(...p):x.moveTo(...p));x.stroke();x.restore()}
let SHP=null;
function ship(X,Y,k,flip,s){if(!SHP){const[c,g]=mk(30,30),r=(a,b,w,h,col)=>{g.fillStyle=col;g.fillRect(a,b,w,h)}; /* nau de três mastros, desenhada uma vez */
    [[8,3,17],[15,1,19],[22,5,15]].forEach(([a,b,h])=>r(a,b,1,h,'#4a3018'));[[4,6,8,6],[10,3,10,8],[18,8,8,5],[5,13,7,5],[11,12,9,7]].forEach(([a,b,w,h])=>{r(a,b,w,h,'#f3ead4');r(a,b,w,1,'#fffdf4');r(a+w-2,b+1,2,h-1,'#d6c8a6');r(a,b+h-1,w,1,'#bfae88')});r(13,5,4,3,'#c23a30');r(14,14,3,3,'#c23a30');
    r(3,20,24,2,'#8a5a2b');r(3,20,24,1,'#b98a50');r(4,22,22,2,'#6b4320');r(6,24,18,2,'#4a2c14');r(0,18,4,2,'#8a5a2b');r(25,17,3,3,'#8a5a2b');for(let a=7;a<24;a+=4)r(a,22,2,1,'#1a1208');r(15,0,5,2,'#2f9e56');SHP=c}
  x.save();x.translate(Math.round(X),Math.round(Y));x.fillStyle='rgba(255,255,255,.55)';const t=Date.now()/420+k*2;for(let q=0;q<3;q++){const w=(8+q*5)*s;x.fillRect((flip?1:-1)*(8+q*7)*s-w/2,(10+q*1.4+Math.sin(t+q)*.6)*s,w,Math.max(1,s*.8))}
  if(flip)x.scale(-1,1);x.rotate(Math.sin(t*.7)*.035);x.drawImage(SHP,-15*s,-16*s,30*s,30*s);x.restore()}
function shield(X,Y,h,f,rim,x=cv.getContext('2d')){const w=h*.84;x.save();x.translate(X,Y);const P=q=>{x.beginPath();x.moveTo(-w/2-q,-h/2-q);x.lineTo(w/2+q,-h/2-q);x.lineTo(w/2+q,h*.08);x.quadraticCurveTo(w/2+q,h*.36+q*.5,0,h/2+q*1.3);x.quadraticCurveTo(-w/2-q,h*.36+q*.5,-w/2-q,h*.08);x.closePath()}; // brasão da facção
  P(3);x.fillStyle='#11120e';x.fill();P(1.4);x.fillStyle=rim;x.fill();P(0);const c=fcol(f),g=x.createLinearGradient(0,-h/2,0,h/2);g.addColorStop(0,css(c,1.12));g.addColorStop(1,css(c,.62));x.fillStyle=g;x.fill();x.save();x.clip();x.fillStyle='rgba(255,255,255,.2)';x.fillRect(-w/2,-h/2,w/2,h);x.restore();
  const s=Math.max(1,Math.round(h/12));emblem(x,Math.round(-3.5*s)+.5,Math.round(-3.5*s-h*.04)+1,f,'rgba(8,14,40,.45)',s);emblem(x,Math.round(-3.5*s),Math.round(-3.5*s-h*.04),f,'#fff',s);x.restore()}
const CRS={},crest=f=>{const k=f+(CFG.cb?'c':'');if(!CRS[k]){const[c,g]=mk(96,112);shield(48,54,88,f,'#e0bd62',g);CRS[k]=c.toDataURL()}return CRS[k]}; // brasão como imagem, para os menus
/* placa de cada território: brasão, sigla quando o nome não coube na terra, e o número */
const TGH=()=>picking()?30:CFG.big?27:23;
function tagText(i){if(picking())return['',''];const mv=CFG.mv||'trp',nm=NMS.r.find(q=>q.f==owner[i]),z=MC.z*PS,pn=nm?.n>1?provName(i):nm;return[pn&&nameFits(pn,z)&&(nm.n<2||MC.z/MC.fz>1.5)?'':S[i][0],mv=='trp'?''+troops[i]:mv=='eco'?'+'+inc(i):'']}
function tagBox(i){const H_=TGH(),[ab,nu]=tagText(i),[fx_,fy]=proj(...px(i)),dg=owner[i]==me&&danger(i),ex=(fort[i]?fort[i]*10+2:0)+(dg?17:0)+(port[i]?14:0)+((CFG.mv=='eco'&&resOf(i))?H_-2:0);x.font=`400 ${H_*.52}px ${FT}`;const wa=ab?x.measureText(ab).width+5:0;x.font=LBF(H_*.42);const wn=nu?x.measureText(nu).width+4:0,sw=H_*.95,w=Math.round(sw+wa+wn+ex+(wa+wn+ex?6:0)),zr=MC.z/MC.fz;
  return{i,ab,nu,wa,wn,sw,dg,w,h:H_,x:Math.round(fx_-w/2),y:Math.round(fy-H_/2+(picking()?0:Math.max(0,Math.min(1,(zr-1.5)*3)))*(zr*4+H_/2+3)),X:fx_,Y:fy,dy:0}}
function labelOffsets(L){ /* placas que se tocam se afastam na vertical */
  for(let it=0;it<14;it++){let mv=false;for(let a=0;a<L.length;a++)for(let b=a+1;b<L.length;b++){const A=L[a],Q=L[b];if(A.x>=Q.x+Q.w+3||Q.x>=A.x+A.w+3)continue;const ay=A.y+A.dy,qy=Q.y+Q.dy,ov=Math.min(ay,qy)+A.h+5-Math.max(ay,qy);if(ov<=0)continue;const up=ay<=qy?A:Q,dn=up==A?Q:A;up.dy=Math.max(-46,up.dy-ov/2);dn.dy=Math.min(46,dn.dy+ov/2);mv=true}if(!mv)break}
  return L}
function tagDraw(t,now){const{i,w,h}=t,X=t.x,Y=Math.round(t.y+t.dy),mine=owner[i]==me,hot=i==sel||i==hov,done=mine&&moved.has(i),rim=mine?'#f0cf62':'#dfe6d8',wide=w>t.sw+4;
  if(Math.abs(t.dy)>9){x.strokeStyle='rgba(17,18,14,.7)';x.lineWidth=2;x.beginPath();x.moveTo(t.X,t.Y);x.lineTo(X+w/2,Y+h/2);x.stroke();x.fillStyle='#11120e';x.fillRect(t.X-3,t.Y-3,6,6);x.fillStyle='#fff';x.fillRect(t.X-1.5,t.Y-1.5,3,3)}
  if(wide){const a=X+t.sw/2,W_=w-t.sw/2,P=(q,c,o=0)=>{x.fillStyle=c;x.beginPath();x.moveTo(a,Y+1.5+q+o);x.lineTo(a+W_-q*.5,Y+1.5+q+o);x.lineTo(a+W_+7-q*1.3,Y+h/2+o);x.lineTo(a+W_-q*.5,Y+h-1.5-q+o);x.lineTo(a,Y+h-1.5-q+o);x.fill()};P(0,'rgba(13,14,11,.4)',3);P(0,hot?'#fff3b8':mine?'#e6c767':'#a9bfae');P(1.2,hot?'#5d5c40':mine?'#3b3e30':'#1f211a')}
  shield(X+t.sw/2,Y+h/2,h*(wide?1.1:1.2),owner[i],hot?'#fff3b8':rim);
  let q=X+t.sw+4;x.textBaseline='middle';x.textAlign='left';if(t.ab){x.font=`400 ${h*.52}px ${FT}`;x.fillStyle='#f1e9d3';x.fillText(t.ab,q,Y+h/2+1);q+=t.wa}
  if(t.nu){x.font=LBF(h*.42);x.fillStyle=done?'#8d9c92':mine?'#f7e7b0':'#fff';x.fillText(t.nu,q,Y+h/2+1);q+=t.wn}
  for(let k=0;k<fort[i];k++){const y=Y+h/2-4;x.fillStyle='#f0cf62';x.fillRect(q,y+2,8,6);x.fillRect(q,y-1,2,3);x.fillRect(q+3,y-1,2,3);x.fillRect(q+6,y-1,2,3);x.fillStyle='#1f211a';x.fillRect(q+3,y+5,2,3);q+=10}
  if(port[i]){const a=q+5,y=Y+h/2-6;x.fillStyle='#9fd8ff';x.fillRect(a-1,y,2,11);x.fillRect(a-3,y+2,6,2);x.fillRect(a-5,y+9,10,2);x.fillRect(a-5,y+7,2,2);x.fillRect(a+3,y+7,2,2);q+=14}
  if(CFG.mv=='eco'&&resOf(i)){const r=resOf(i),im=RIM[r]||(RIM[r]=Object.assign(new Image(),{src:pxIcon('r_'+r)}));if(im.complete){x.imageSmoothingEnabled=false;x.drawImage(im,q,Y+2,h-5,h-5)}q+=h-2}
  if(t.dg){const y=Y+h/2-7,on=CFG.calm||Math.floor(now/400)%2;x.fillStyle=on?'#ff4b3a':'#b3312a';x.beginPath();x.moveTo(q+7,y);x.lineTo(q+14,y+13);x.lineTo(q,y+13);x.fill();x.fillStyle='#fff';x.fillRect(q+6,y+4,2,5);x.fillRect(q+6,y+10,2,2)}
  if(safeT(i)){const p=CFG.calm?1:.65+.35*Math.sin(now/420);x.strokeStyle=`rgba(255,216,106,${p})`;x.lineWidth=2.5;x.beginPath();x.roundRect(X-5,Y-4,w+10,h+8,8);x.stroke();x.fillStyle='#f0cf62';for(const[u,v]of[[X-7,Y-6],[X+w+3,Y-6],[X-7,Y+h+2],[X+w+3,Y+h+2]])x.fillRect(u,v,5,5)} // fortaleza ou trégua: moldura dourada, ninguém toma
  x.textBaseline='top';tags.push([X-2,Y-3,w+4,h+7,i])}
function town(i,X,Y,al){if(al<=0||!GOBJ.predio||!objOk('predio')||!objOk('casas'))return;const s=MC.z/MC.fz*.34,F=Math.round; /* capital de perto: igreja ou quartel e casas, que crescem com as tropas */
  x.save();x.globalAlpha=al;x.fillStyle='rgba(8,14,34,.25)';x.beginPath();x.ellipse(X,Y+2,46*s,11*s,0,0,7);x.fill();const n=Math.min(3,1+(troops[i]/8|0));if(n>1)objDraw(x,'casas',i,X-34*s,Y+6*s,s);if(n>2)objDraw(x,'casas',i+2,X+36*s,Y+4*s,s);objDraw(x,'predio',fort[i]?1:0,X,Y+8*s,s);x.restore()}

let LAND=null,OLD=null,SPRD=[],lastOwn=null; // terra pintada; pintura anterior; [território, início] das cores que se espalham
function render(now){const key=[owner.join(),me,CFG.cb].join('|');if(key==rKey&&LAND)return;const ch=lastOwn?owner.map((o,i)=>o!=lastOwn[i]?i:-1).filter(i=>i>=0):[];
  if(!LAND&&intro||ch.length&&!CFG.calm){OLD=LAND||paintLand(owner.map(()=>-1));SPRD=LAND?ch.map((i,k)=>[i,now+Math.min(k,12)*60]):S.map((_,i)=>[i,now+revealAt[i]])}
  rKey=key;LAND=paintLand(owner);lastOwn=[...owner];layNames()}
function draw(){
  if(B||HQ||!owner)return; // nada a desenhar antes do jogo iniciar
  x.setTransform(RS,0,0,RS,0,0); // desenha em pixels de tela; o canvas tem RS vezes mais pixels
  const now=Date.now(),m=buildMap();render(now);tick=now/90;x.textAlign='left';mapStep(now);const cw=cvW(),ch=cvH(),zr=MC.z/MC.fz,z=MC.z*PS,anim=!CFG.calm&&CFG.q;
  x.fillStyle='#3c5955';x.fillRect(0,0,cw,ch);
  const camOn=cam;if(camOn){const p=Math.min(1,(now-cam.start)/cam.dur),e=1-Math.pow(1-Math.min(1,p*1.8),3),[tx,ty]=proj(...px(cam.to));
    x.save();x.translate(cw/2,ch/2);x.scale(1+.8*e,1+.8*e);x.translate(-(cw/2+(tx-cw/2)*e),-(ch/2+(ty-ch/2)*e))}
  const sx=u=>cw/2+(u*PS-MC.cx)*MC.z,sy=v=>ch/2+(v*PS-MC.cy)*MC.z,blit=(c,u,v)=>x.drawImage(c,sx(u),sy(v),c.width*z,c.height*z);
  x.imageSmoothingEnabled=z*RS<1.5;x.imageSmoothingQuality='high';
  blit(m.sea,-LX,-LY);
  {const p=x.createPattern(m.caus,'repeat');x.save();[[1.5,.055,1],[2.3,.04,-1]].forEach(([k,a,d],q)=>{const t=anim?now/90*d:0;p.setTransform(new DOMMatrix([k*z,0,0,k*z*.8,sx(0)+t*(.5+q*.2)%(192*k)*z,sy(0)+Math.sin(now/2600+q)*5*z*(anim?1:0)]));x.globalAlpha=a;x.fillStyle=p;x.fillRect(0,0,cw,ch)});x.restore()} // rede de luz na água; o resto da divisão mantém o número pequeno (Date.now() inteiro perde precisão e vira faixa)
  m.foam.forEach((f,k)=>{const t=anim?Math.max(0,Math.sin(now/1500+k*2.1)):.6-k*.2;if(t>.02){x.globalAlpha=t*.8;blit(f,-LX,-LY)}});x.globalAlpha=1;
  if(anim)for(let k=0;k<34;k++){const h=Math.imul(k+1,2654435761)>>>0,u=h%RW,v=(h>>>9)%RH,p=(now/2600+k*.37)%1;if(m.lab[v*RW+u]!=-1||m.dS[v*RW+u]<60)continue;const a=Math.sin(p*Math.PI),X=sx(u-LX)+p*6*z,Y=sy(v-LY);x.globalAlpha=a*.75;x.fillStyle='#eafaff';x.fillRect(X,Y,7*z,1.4*z);x.fillRect(X+5*z,Y-1.6*z,6*z,1.4*z);x.fillRect(X+10*z,Y,5*z,1.4*z)} // cristas de onda
  x.globalAlpha=1;NBN.forEach(([n,lo,la])=>/OCEANO|BAÍA/.test(n)&&seaName(n,lo,la,z));
  [...SEA,...portLinks].forEach(([a,b])=>{const[ax,ay]=proj(...px(a)),[bx,by]=proj(...px(b));x.strokeStyle='rgba(241,233,211,.6)';x.lineWidth=2;x.lineCap='round';x.setLineDash([1,8]);x.lineDashOffset=anim?-now/120:0; // rotas marítimas
    x.beginPath();x.moveTo(ax,ay);x.quadraticCurveTo((ax+bx)/2+110*z,(ay+by)/2,bx,by);x.stroke();x.setLineDash([]);x.lineCap='butt'});
  if(CFG.q)m.ships.forEach(([u,v,q],k)=>{const w=now/(9000+q*2500)+k*2;ship(sx(u+Math.sin(w)*26),sy(v+Math.sin(w*2.3)*3),k,Math.cos(w)<0,Math.max(.8,Math.min(1.7,z*.85)))});
  x.imageSmoothingEnabled=z*RS<1.5;blit(m.nbl,-LX,-LY);NBN.forEach(([n,lo,la])=>!/OCEANO|BAÍA/.test(n)&&seaName(n,lo,la,z));
  // terra: a cor nova se espalha a partir da capital quando o território muda de dono
  x.imageSmoothingEnabled=z*RS<1.5;SPRD=SPRD.filter(([i,t])=>now-t<900);if(SPRD.length&&OLD){blit(OLD,0,0);const S_=new Set(SPRD.map(q=>q[0]));
      x.save();x.beginPath();S.forEach((_,i)=>{const q=pmask(i);if(!S_.has(i))x.rect(sx(q.x),sy(q.y),q.w*z,q.h*z)});x.restore();
      SPRD.forEach(([i,t])=>{const p=Math.max(0,Math.min(1,(now-t)/850)),q=pmask(i),[a,b]=px(i),r=(1-(1-p)**2)*Math.hypot(q.w,q.h)*z;if(!p)return;x.save();x.beginPath();x.arc(sx(a),sy(b),r,0,7);x.clip();x.drawImage(LAND,q.x,q.y,q.w,q.h,sx(q.x),sy(q.y),q.w*z,q.h*z);x.restore()})}
  else{OLD=null;blit(LAND,0,0)}
  const tgt=marching?adj[sel]:[],pul=CFG.calm?.8:.62+.38*Math.sin(now/330),pm=(i,k,a)=>{const q=pmask(i);x.globalAlpha=a;blit(q[k],q.x,q.y)};
  if(picking())S.forEach((_,i)=>owner[i]==pickI?(pm(i,'lt',.1),pm(i,'ln',.6+.4*pul)):pm(i,'dk',.34)); // escolha de nação: só a terra dela acesa
  if(marching)S.forEach((_,i)=>{if(i!=sel&&!tgt.includes(i))pm(i,'dk',.42)}); // alvos possíveis ficam acesos, o resto escurece
  tgt.forEach(i=>{pm(i,'lt',.12+.14*pul);pm(i,owner[i]==me?'bl':'rd',.95)});
  if(fx&&now<fx.until)pm(fx.s,'lt',(now/90|0)%2?.7:.15);
  if(hov>=0&&hov!=sel){pm(hov,'lt',.16);pm(hov,'ln',.75)}if(sel>=0){pm(sel,'lt',.1);pm(sel,'ln',.6+.4*pul)}x.globalAlpha=1;
  if(TKEY=='farrapos'&&CFG.q)for(let k=0;k<4;k++){x.fillStyle='rgba(240,246,250,.13)';const X=((now/90+k*260)%(cw+300))-250,Y=ch*(.25+k*.17);x.beginPath();x.ellipse(X,Y,190,17,0,0,7);x.fill()} // neblina do pampa
  if(CFG.q&&typeof cloudTex=='function'){const p=x.createPattern(cloudTex(),'repeat');p.setTransform(new DOMMatrix([4.2*z,0,0,3.2*z,sx(0)+(anim?now/80:0)%(1075*z),sy(0)+(anim?now/300:0)%(819*z)]));x.save();x.imageSmoothingEnabled=true;x.globalAlpha=.09;x.fillStyle=p;x.fillRect(0,0,cw,ch);x.restore()} // sombra das nuvens passando
  {const tg=TOD[turn%4][2];dayTint=dayTint.map((v,k)=>v+(tg[k]-v)*.04); // período do dia
    if(dayTint[3]>.005){x.fillStyle=`rgba(${dayTint[0]|0},${dayTint[1]|0},${dayTint[2]|0},${dayTint[3]})`;x.fillRect(0,0,cw,ch)}
    if(dayTint[3]>.25&&dayTint[2]>40){const a=Math.min(1,(dayTint[3]-.25)*6);x.save();x.globalCompositeOperation='lighter';S.forEach((_,i)=>{const[X,Y]=proj(...px(i));for(let k=0;k<5;k++){const h=hash(i,k),r=(k?9:26)*z,u=X+(k?(h%70-35)*z:0),v=Y+(k?((h>>7)%50-25)*z:0),g=x.createRadialGradient(u,v,0,u,v,r);g.addColorStop(0,`rgba(255,206,110,${(k?.75:.6)*a})`);g.addColorStop(1,'rgba(255,170,60,0)');x.fillStyle=g;x.fillRect(u-r,v-r,2*r,2*r)}});x.restore()}} // luzes das vilas à noite
  S.forEach((_,i)=>{const[X,Y]=proj(...px(i));if(!picking())town(i,X,Y,Math.min(1,(zr-1.5)*3));
    if(burn[i]>=turn-1){for(let k=0;k<3;k++){const fl=CFG.calm?k:Math.floor(now/90+k*3)%3;x.fillStyle=['#ff5a1e','#ffb030','#ffe27a'][(k+fl)%3];x.fillRect(X+14+k*4,Y-2-fl*2-k%2*2,4,7+fl*2)} // fogo e fumaça
      for(let k=0;k<4;k++){const q=(now/1700+k/4)%1,s=5+q*11;x.fillStyle=`rgba(70,70,80,${.5*(1-q)})`;x.fillRect(X+18-s/2+Math.sin(q*6+k)*5,Y-6-q*50,s,s)}}});
  // nomes: o reino de longe; de perto, cada província (todos iguais)
  TBX=labelOffsets(S.map((_,i)=>tagBox(i)));
  NMS.r.forEach(q=>{const c=fcol(q.f),al=q.n>1?Math.max(0,Math.min(1,(2-zr)/.4)):1;nameDraw(q,z,'#fffaf0',css(c,.2,.92),al*(marching?.55:1))});
  if(zr>1.5)NMS.r.forEach(q=>{if(q.n<2)return;const a=Math.min(1,(zr-1.5)/.35);owner.forEach((o,i)=>{if(o!=q.f)return;const p=provName(i);if(p)nameDraw(p,z,'#fffaf0',css(fcol(o),.2,.85),a)})});
  x.textBaseline='top';x.textAlign='left';tags=[];
  if(marching)adj[sel].forEach(j=>route(sel,j,owner[j]==me?'#5ab8f2':'#f0503e',.88)); // rotas agora; a chance de cada uma vai depois das placas
  TBX.sort((a,b)=>a.y-b.y).forEach(t=>{if(!SPRD.some(([i,s])=>i==t.i&&now<s+250))tagDraw(t,now)});
  if(marching){const odd=[];adj[sel].forEach(j=>{const o=oddsC[j];if(!o)return; /* chance de vitória: anda pela rota até achar um ponto que não cubra placa nem outra chance */
      const t=`${Math.round(o[0]*100)}%`,col=o[0]>.65?'#2f9a4e':o[0]>.35?'#c08a1c':'#c23a30';x.font=LBF(9.5);const w=Math.ceil(x.measureText(t).width)+14,
        hit=(mx,my)=>[...tags,...odd].some(([X,Y,W,H])=>mx+w/2+2>X&&mx-w/2-2<X+W&&my+12>Y&&my-12<Y+H);
      let[mx,my]=rq(sel,j,.55);for(const f of[.55,.45,.65,.38,.72,.3,.8]){const[qx,qy]=rq(sel,j,f);if(!hit(qx,qy)){mx=qx;my=qy;break}}
      odd.push([mx-w/2-2,my-12,w+4,24]);for(const[q,c]of[[2,'#efe6cf'],[.6,'#11120e'],[-1,col]]){x.fillStyle=c;x.beginPath();x.moveTo(mx-w/2-8-q,my);x.lineTo(mx-w/2-q,my-11-q);x.lineTo(mx+w/2+q,my-11-q);x.lineTo(mx+w/2+8+q,my);x.lineTo(mx+w/2+q,my+11+q);x.lineTo(mx-w/2-q,my+11+q);x.fill()};x.fillStyle='#fff';x.textAlign='center';x.textBaseline='middle';x.fillText(t,mx,my+1);x.textAlign='left';x.textBaseline='top'})}
  if(mfx){const p=(now-mfx.start)/700,[ax,ay]=proj(...px(mfx.a)),[bx,by]=proj(...px(mfx.b)),sp=sprite({type:'inf',sk:'T'},me,true,Math.floor(now/90)%2); // tropa marchando entre estados seus
    if(p<1)x.drawImage(sp,ax+(bx-ax)*p-26,ay+(by-ay)*p-44-Math.abs(Math.sin(p*18))*5,52,48)}
  if(aiShow){const T=now-aiShow.start,dur=aiShow.dur;
    aiShow.ev.forEach((e,k)=>{const p=Math.max(0,Math.min(1,(T-k*55)/1200)),vs=e.was==me,col=vs?'#ff2a2a':`hsl(${hue(e.f)},80%,62%)`;if(!p)return;
      route(e.a,e.b,col,p*.92);const[ax,ay]=proj(...px(e.a)),[tx,ty]=proj(...px(e.b));
      if(p<1){const sp=sprite({type:'cav',sk:L[e.f][0]},e.f,false,2+Math.floor(now/110)%2);x.save();x.translate(ax+(tx-ax)*p,ay+(ty-ay)*p-34);if(tx<ax)x.scale(-1,1);x.drawImage(sp,-26,-8,52,48);x.restore()}
      else if(e.won){x.strokeStyle=col;x.lineWidth=3;x.beginPath();x.arc(tx,ty-6,10+(T/70)%16,0,7);x.stroke()}
      if(vs&&p>=1){x.fillStyle='#ff2a2a';x.font=FONT(16);x.textAlign='center';x.fillText('!',tx,ty-52);x.textAlign='left'}});
    const sl=T<300?(T/300-1)*cw:T>dur-300?(T-dur+300)/300*cw:0,by=ch>700?92:22;x.fillStyle='rgba(18,19,15,.88)';
      x.fillRect(sl,by,cw,46);x.fillStyle='#b9994c';x.fillRect(sl,by,cw,1);x.fillRect(sl,by+45,cw,1);
    x.font=`italic 800 28px ${FTI}`;x.fillStyle='#f5dd92';x.textAlign='center';x.fillText(`Turno dos rivais: ${aiShow.ev.length} ataque${aiShow.ev.length>1?'s':''}`,cw/2+sl,by+9);
      x.textAlign='left';x.font=FONT(8)}
  if(cele){const T=now-cele.start;if(T>cele.dur)cele=null;else{const[tx,ty]=proj(...px(cele.i)),rise=Math.min(1,T/700),fy=ty-30-50*rise; // bandeira subindo e confete
    x.fillStyle='#22140c';x.fillRect(tx-1,fy,3,50*rise+30);x.fillStyle=`hsl(${hue(me)},85%,55%)`;x.fillRect(tx+2,fy,28,17);
      x.fillStyle='#ffd23f';x.fillRect(tx+11,fy+4,9,9);
    if(!CFG.calm)for(let k=0;k<cele.n;k++){const h=Math.imul(k+7,2654435761)>>>0,t=T/1000,cx_=h%cw+Math.sin(t*3+k)*14,cy_=-30-(h>>>10)%160+t*(150+(h>>>20)%170);
      if(cy_>-10&&cy_<ch+10){x.fillStyle=['#ffd23f','#ff5a48','#52c8d6','#74d05c','#fff'][k%5];x.fillRect(cx_,cy_,(k%3)+3,(k%2)+3)}}}}
  if(camOn){route(camOn.from,camOn.to,'#ff4a3a',Math.min(1,(now-camOn.start)/camOn.dur*1.5));x.restore()}
  if(CFG.q){const t=(now/17000)%1,bx=-80+t*(cw+170),by=110+Math.sin(t*9)*22,fl=Math.floor(now/170)%2; // revoada
    x.fillStyle='#fff';[[0,0],[-12,-7],[-12,7],[-24,-14],[-24,14]].forEach(([ox,oy])=>{const X=bx+ox,Y=by+oy;if(fl){x.fillRect(X-8,Y,6,2);x.fillRect(X+2,Y,6,2);x.fillRect(X-2,Y+2,4,2)}else{x.fillRect(X-8,Y-4,2,4);x.fillRect(X+6,Y-4,2,4);x.fillRect(X-6,Y,12,2)}})}
  const vg=x.createRadialGradient(cw/2,ch/2,Math.min(cw,ch)*.5,cw/2,ch/2,Math.max(cw,ch)*.72);vg.addColorStop(0,'rgba(8,20,54,0)');vg.addColorStop(1,'rgba(8,20,54,.34)');x.fillStyle=vg;x.fillRect(0,0,cw,ch);x.setTransform(1,0,0,1,0,0)}
function pick(e){const r=cv.getBoundingClientRect(),mx=(e.clientX-r.left)*cvW()/r.width,my=(e.clientY-r.top)*cvH()/r.height;
  const tag=tags.findLast(([bx,by,w,h])=>mx>=bx&&mx<=bx+w&&my>=by&&my<=by+h);if(tag)return tag[4];
  const[u,v]=unproj(mx,my).map(Math.floor);return u>=0&&u<SW&&v>=0&&v<SH?Math.max(-1,buildMap().L[v*SW+u]):-1}

// ---------- câmera do mapa: arrastar, zoom, foco no estado ----------
let MBB=null;
function mapBox(){if(MBB)return MBB;let a=1e9,b=1e9,c=-1e9,d=-1e9; // caixa do Brasil na cena
  for(let k=0;k<cell.length;k+=2)if(cell[k]>=0){const p=proj0((k%W+.5)*C,((k/W|0)+.5)*C);a=Math.min(a,p[0]);
    b=Math.min(b,p[1]);c=Math.max(c,p[0]);d=Math.max(d,p[1])}
  return MBB=[a-8,b-14,c+8,d+12]}
const floatUI=()=>document.body.classList.contains('mapv'),phoneUI=()=>innerWidth<=900;
const compactUI=()=>innerWidth<1200||innerHeight<720,mapPad=()=>(picking()?[30,90,Math.min(620,innerWidth*.42),210]:phoneUI()?[8,104,8,sel>=0||empOpen?110+innerHeight*.42:160]:!floatUI()?[4,4,4,4]:compactUI()?[16,80,350,118]:[24,96,430,140]);// esquerda, topo, direita, base (pixels de tela): espaço dos painéis flutuantes
function mapClamp(){const[a,b,c,d]=mapBox();MC.tz=Math.max(MC.fz*.8,Math.min(MC.fz*4,MC.tz));MC.tx=Math.max(a,Math.min(c,MC.tx));
  MC.ty=Math.max(b,Math.min(d,MC.ty))}
function mapFit(snap){const[a,b,c,d]=mapBox(),[L,T,R,Bm]=mapPad(),z=Math.min((cvW()-L-R)/(c-a),(cvH()-T-Bm)/(d-b));
  MC.fz=MC.tz=z;MC.tx=(a+c)/2-(L-R)/2/z;MC.ty=(b+d)/2-(T-Bm)/2/z;if(snap)Object.assign(MC,{cx:MC.tx,cy:MC.ty,z})}
function mapRefit(){const r=MC.ok?MC.tz/MC.fz:1,tx=MC.tx,ty=MC.ty;mapFit(true);if(MC.ok){MC.tz=MC.z=MC.fz*r;
  MC.tx=MC.cx=tx;MC.ty=MC.cy=ty;mapClamp()}MC.ok=1} // novo tamanho de janela: mantém o zoom e o ponto olhado
function mapStep(now){const k=Math.min(1,(now-(MC.t||now))/120);MC.t=now;MC.cx+=(MC.tx-MC.cx)*k;MC.cy+=(MC.ty-MC.cy)*k;
  MC.z+=(MC.tz-MC.z)*k;
  if(Math.abs(MC.tz-MC.z)<MC.z*.002)MC.z=MC.tz}
function mapZoom(f,px_=cvW()/2,py=cvH()/2){const wx=MC.tx+(px_-cvW()/2)/MC.tz,wy=MC.ty+(py-cvH()/2)/MC.tz;
  MC.tz*=f;mapClamp();MC.tx=wx-(px_-cvW()/2)/MC.tz;MC.ty=wy-(py-cvH()/2)/MC.tz;mapClamp()}
function mapSee(i,force,z){const p=proj0(...px(i)),[L,T,R,Bm]=mapPad();if(z)MC.tz=Math.max(MC.tz,z*MC.fz);
  /* leva a câmera ao estado se ele estiver fora da área livre */
  const sx=cvW()/2+(p[0]-MC.tx)*MC.tz,sy=cvH()/2+(p[1]-MC.ty)*MC.tz;
  if(force||z||sx<L+60||sx>cvW()-R-60||sy<T+60||sy>cvH()-Bm-40){MC.tx=p[0]-(L-R)/2/MC.tz;MC.ty=p[1]-(T-Bm)/2/MC.tz;
    mapClamp()}}

function mapShow(L_,fill=.5,zx=3.2){let a=1e9,b=1e9,c=-1e9,d=-1e9;buildMap();L_.forEach(i=>{const q=pmask(i);a=Math.min(a,q.x);b=Math.min(b,q.y);c=Math.max(c,q.x+q.w);d=Math.max(d,q.y+q.h)}); // enquadra uma lista de territórios
  const[L,T,R,Bm]=mapPad();MC.tz=Math.max(MC.fz,Math.min((cvW()-L-R)*fill/(c-a)/PS,(cvH()-T-Bm)*fill/(d-b)/PS,MC.fz*zx));MC.tx=(a+c)/2*PS-(L-R)/2/MC.tz;MC.ty=(b+d)/2*PS-(T-Bm)/2/MC.tz;mapClamp()}
const picking=()=>document.body.classList.contains('picking'); // tela de escolha de nação, por cima do mapa vivo

let lastAct=Date.now();['pointermove','pointerdown','keydown','wheel'].forEach(ev=>addEventListener(ev,()=>lastAct=Date.now(),{passive:true}));
const mapIdle=()=>Date.now()-lastAct>3000&&!aiShow&&!cele&&!mfx&&!cam&&!intro&&Math.abs(MC.tz-MC.z)<1e-3&&Math.abs(MC.tx-MC.cx)<.05&&Math.abs(MC.ty-MC.cy)<.05; // parado: o mapa anima mais devagar
