// batalha tática: turno, IA de campo, cena de combate, desenho

function nextRaid(){
  const r=raids.shift();if(!r){closeTurn();ui();return turnStart()}
  if(duo&&r.hum!=null&&r.hum!=me&&duo.p.includes(r.hum)&&owner[r.to]==r.hum){ctxSave();ctxLoad(r.hum);
    note(`Defesa de ${S[me][4]}: o Jogador ${duo.p.indexOf(me)+1} assume o comando`)} // jogo a dois: troca para quem é atacado
  if(over||owner[r.to]!=me||owner[r.from]!=r.f||troops[r.from]<2)return nextRaid(); // situação mudou desde a ordem
  tactical(r.from,r.to,troops[r.from]-1,1);ui()}
function curtain(fn){if(CFG.calm){fn();return}const el=document.createElement('div');el.className='curt';
  el.innerHTML='<i></i><i></i>';document.body.appendChild(el);sfx.page(); /* portas de madeira fecham e abrem na entrada da batalha */
  setTimeout(()=>{fn();el.classList.add('open');setTimeout(()=>el.remove(),500)},380)}
tactical=(from,to,n,ps=0)=>zoomTo(from,to,()=>capTalk(from,to,()=>curtain(()=>{startBattle(from,to,n,ps);ui()}))); // ataque a capital abre com diálogo // câmera fecha no alvo, depois abre o campo
const startBattle=(from,to,n,ps)=>{tutEv('battle'); // ps: lado do jogador (0 ataca pela esquerda, 1 defende pela direita)
  const af=owner[from],was=owner[to],bio=BIO[BOF[to]],rnd=Math.random(),mf=mapOf(to),wetMap=bio.river||mf.f.includes('rio')||mf.f.includes('ilhas'),
    kind=fort[to]||to==was&&Math.random()<.35?'cerco':rnd<(wetMap?.5:.12)?'travessia':rnd>(bio.f>=18||mf.f.includes('selva')?.72:.9)?'emboscada':'campo';
  const kOf=tot=>Math.min(12,Math.max(1,Math.ceil(tot/3))),km=Math.max(kOf(n),kOf(troops[to])); /* o campo cresce com os exércitos: de 24x16 a 30x20 */
  GW=km>9?30:km>6?27:24;GH=km>9?20:km>6?18:16;MAXR=14+(GW>=30?4:GW>=27?2:0)+(kind=='cerco'?2:0);const T=genMap(bio,kind,to),a0=A0(),bg=bake(T,bio);
  B={from,to,n,ps,af,was,T,bg,bio,kind,fx:mf.f,mapName:mf.nome,brk:new Map,wc:GW-a0-4,rl:[0,0],pw:[null,null],vil:new Map,qt:new Map,qn:{},wx:BOF[to]=='ama'&&Math.random()<.5?'rain':BOF[to]=='ser'&&Math.random()<.5?'dry':null,units:[],round:1,selU:null,pops:[],fxs:[],parts:[],busy:false,hov:null,t0:Date.now(),nextBolt:Date.now()+2500,
    cam:{x:0,y:0,z:1,tx:0,ty:0,tz:1}};
  fit(); // o canvas volta à resolução da batalha antes de qualquer conta de câmera (o mapa usa a da tela retina)
  const OFF=[0,1,-1,2,-2,3,-3,4,-4,5,-5,6]; // da linha do meio para fora
  const side=(sd,tot)=>{const k=kOf(tot),f=sd?was:af,st=sd?to:from,E=ELITE[S[st][0]],TY=['inf','cav','ati','inf','cav','art','inf','ati','cav','inf','ati','art'],rb=RU[BOF[st]];
    if(rb)TY[rb[0]]=rb[1];
    for(let j=0;j<k;j++){const hp=Math.floor(tot/k)+(j<tot%k?1:0),back=UT[TY[j]][2]>1||!j?1:0, // atiradores, canhões e o comandante ficam uma coluna atrás
      u={side:sd,type:TY[j],el:E&&E[1]==CL(TY[j])?E:null,x:sd?GW-1-a0+back:a0-back,y:Math.max(0,Math.min(GH-1,(GH>>1)+OFF[j])),
        j,lv:lvl(xp[st][j]||0),mor:Math.min(100,85+5*lvl(xp[st][j]||0)+(!j?15:0)),hits:0,hp,hp0:hp,max:hp,moved:false,done:false,ld:!j,sk:j?'LTBDT'[(f+j)%5]:L[f][0],ph:j*.37};
      [u.x,u.y]=freeNear(u.x,u.y,true)||[u.x,u.y];B.units.push(u)}};
  side(0,n);side(1,troops[to]);
  B.forest=[];B.puddles=[];T.forEach((row,y)=>row.forEach((t,c)=>{const h=hash(c,y);if(t=='f')B.forest.push([c,y,h]);else if(t=='g'&&B.wx=='rain'&&h%6==0)B.puddles.push([c,y,h]);
    if(t=='v')B.vil.set(c+','+y,-1);if(t=='Q')B.qt.set(c+','+y,-1);if(t=='D'||t=='W'){const m=t=='D'?10+6*fort[to]+(to==was?4:0):8+4*fort[to];B.brk.set(c+','+y,{x:c,y,t,hp:m,max:m})} /* portões e trechos de muralha: cada um com vida */if(t=='P')B.pr={x:c,y}}));
  { /* objetivo extra em parte dos mapas: segurar duas vilas, levar o comandante à saída, tomar a ponte */
    const r=Math.random(),vs=[...B.vil.keys()].map(k=>k.split(',').map(Number)).filter(([c])=>c>GW/2).sort((p,q)=>q[0]-p[0]),br=[];
      T.forEach((row,y)=>row.forEach((t,c)=>{if(t=='b')br.push([c,y])}));
    const ob=kind=='campo'?(r<.3&&vs.length>=2?'vilas':r<.55?'saida':''):kind=='travessia'&&r<.6&&br.length?'ponte':'';
    if(ob){B.obj=ob;B.goals=ob=='vilas'?vs.slice(0,2):ob=='ponte'?[br.sort((p,q)=>Math.abs(p[1]-(GH>>1))-Math.abs(q[1]-(GH>>1)))[0]]:[[GW-1,T.findIndex(row=>row[GW-1]=='r')]]}}
  {const r=Math.random();if(r<.45&&kind!='emboscada')B.shift={r:4+(Math.random()*4|0),k:!B.wx&&(BOF[to]=='ama'||mf.f.includes('litoral')||mf.f.includes('rio'))&&r<.25?'rain':'night'}} /* tempo que muda no meio da batalha */
  camTo((GW-1)/2,(GH-1)/2,zMin());Object.assign(B.cam,{x:B.cam.tx,y:B.cam.ty,z:B.cam.tz}); // abre com o campo inteiro e depois aproxima das suas tropas
  banner(`${KIND[kind][0]}: ${ps?'defenda':'ataque'} ${S[to][1]}.`,ps?'#d0452f':'#e2a83c');
  B.prep=true; /* preparação: o jogador posiciona as tropas antes da rodada 1 */setTimeout(()=>{if(B&&!B.auto)showBrief()},700);
    setTimeout(()=>coach('prep','Arraste o campo para mover a câmera e use a roda para aproximar. Posicione as tropas nas casas azuis e comece.'),1600);
  const b0=B;setTimeout(()=>{if(B===b0)camTo(ps?GW-1-a0:a0,GH>>1,phoneUI()?1.35:1.15)},1300); /* no celular, casas maiores para o dedo */let lf=0;
    (function loop(t){if(B!==b0)return;requestAnimationFrame(loop);if(document.hidden||t-lf<1000/[15,40,60][CFG.q]-2)return;lf=t;drawBattle()})(performance.now())};
function bake(T,bio){ // fundo fixo do campo; refeito quando uma ponte queima
  const[bg,g]=mk(GW*CS,GH*CS);for(let y=0;y<GH;y++)for(let c=0;c<GW;c++)tile(g,T,c,y,bio);
  for(let y=0;y<GH;y++)for(let c=0;c<GW;c++)if(false&&'mfvWTDQKc'.includes(T[y][c])){const X=c*CS,Y=y*CS; // sombra projetada para sudeste
    g.fillStyle='rgba(10,20,50,.22)';g.beginPath();g.moveTo(X+6,Y+CS-5);g.lineTo(X+CS+2,Y+CS-5);g.lineTo(X+CS+16,Y+CS+9);
      g.lineTo(X+20,Y+CS+9);g.fill()}
  const lg=g.createLinearGradient(0,0,GW*CS,GH*CS);lg.addColorStop(0,'rgba(255,236,170,.24)');lg.addColorStop(.5,'rgba(255,255,255,0)');
    lg.addColorStop(1,'rgba(20,10,60,.3)');
  g.fillStyle=lg;g.fillRect(0,0,GW*CS,GH*CS); // sol de noroeste
  g.strokeStyle='rgba(0,0,0,.035)';g.lineWidth=1;for(let c=1;c<GW;c++)g.strokeRect(c*CS-.5,-1,0,GH*CS+2); // grade bem leve: as casas alternadas já marcam a contagem
    for(let y=1;y<GH;y++)g.strokeRect(-1,y*CS-.5,GW*CS+2,0);
  const[mc,mg]=mk(GW,GH),MC={r:'#c79a5e',b:'#8a5a2b',w:'#3a86cc',a:'#7ab0d8',f:'#2c6a34',m:'#6b6258',h:'#a2925c',v:'#efe2c0',Q:'#c0504a',W:'#555',T:'#444',D:'#8a5a2b',P:'#e2a83c',c:'#9fc84a',K:'#2f2f36',L:'#c99a5c',R:'#8d877b'}; // minimapa: uma casa por pixel
  for(let y=0;y<GH;y++)for(let c=0;c<GW;c++){mg.fillStyle=MC[T[y][c]]||bio.g[0];mg.fillRect(c,y,1,1)}bg.mini=mc;
  return bg}
let bCap=null; // general inimigo capturado na última batalha (pode ser libertado na tela de resultado)
function recruit(sd,x,y,hp,type){const f=sd?B.was:B.af,k=B.units.length; /* regimento novo numa casa livre */
  B.units.push({side:sd,type,el:null,x,y,j:-1,lv:0,hits:0,hp,hp0:hp,max:hp,moved:true,done:true,ld:false,sk:'LTBDT'[(f+k+2)%5],ph:k*.4});
  puff(OX+x*CS+CS/2,OY+y*CS+CS-10,'rgba(214,190,140,A)',12,80)}
function spawn(sd,n,tot){ // regimentos novos entram atrás da linha do próprio lado
  const a0=A0(),xs=sd?GW-a0:a0-1;let made=0;
  for(;made<n;made++){const c=freeNear(xs,GH>>1,true);if(!c)break;recruit(sd,c[0],c[1],Math.max(1,Math.floor(tot/n)+(made<tot%n?1:0)),made?'ati':'inf')}
  return made}
function usePower(sd){noSnap(); // poder único do líder, uma vez por batalha, conforme a vocação dele
  const f=sd?B.was:B.af,k=S[f][5]||'atk';B.pw[sd]={k,until:B.round+1};
  if(!B.auto)B.cut={f,k,start:Date.now()};sfx.cut();mood[f]={m:'angry',until:Date.now()+5000};
  if(k=='def')alive(sd).forEach(u=>{u.hp+=3;u.max=Math.max(u.max,u.hp);B.pops.push({x:u.x,y:u.y,txt:'+3',until:Date.now()+900})});
  if(k=='gold')alive(sd).forEach(u=>u.moved=u.done=false);
  if(k=='rec')spawn(sd,2,Math.max(4,Math.round(B.units.filter(u=>u.side==sd).reduce((s,u)=>s+u.hp0,0)*.25)));
  alive(sd).forEach(u=>puff(OX+u.x*CS+CS/2,OY+u.y*CS+CS/2,'rgba(200,140,255,A)',6,90))}
const bridgeNear=u=>[[1,0],[-1,0],[0,1],[0,-1]].map(([dx,dy])=>[u.x+dx,u.y+dy]).find(([a,b])=>B.T[b]?.[a]=='b'&&!B.units.some(v=>v.hp>0&&v.x==a&&v.y==b));
function burnBridge(u,[bx,by]){noSnap();B.T[by][bx]='w';B.L=null;B.dfc=null;B.bg=bake(B.T,B.bio);u.moved=u.done=true;
  banner('A ponte foi queimada!','#ff8a1e');sfx.hit();
  for(let k=0;k<4;k++)puff(OX+bx*CS+CS/2,OY+by*CS+CS/2,'rgba(255,'+(80+k*50)+',30,A)',10,100)}
// ---------- cerco: portões e muralha têm vida; canhões abrem brechas, a infantaria sobe com escadas, o defensor derruba escadas ----------
const brkAt=(x_,y_)=>B.brk?.get(x_+','+y_), breached=()=>B.T.some(r=>r.includes('R')||r.includes('L')), nLad=()=>B.T.reduce((a,r)=>a+r.filter(t=>t=='L').length,0);
const N4=u=>[[1,0],[-1,0],[0,1],[0,-1]].map(([dx,dy])=>[u.x+dx,u.y+dy]);
function breakFor(u){if(u.side!=0||!B.brk?.size)return null;let best=null; /* alvo de cerco ao alcance: portão primeiro, depois o trecho mais fraco */
  B.brk.forEach(b=>{if(b.hp>0&&inR(u,b)){const sc=(b.t=='D'?0:5)+b.hp/b.max;if(!best||sc<best.sc)best={b,sc}}});
    return best?.b||null}
function breakHit(a,g){noSnap();const m=a.type=='art'?(g.t=='W'?3:2.5):CL(a.type)=='cav'?(g.t=='W'?.2:.6):UT[a.type][2]>1?.3:(g.t=='W'?.4:1); // canhão derruba muralha; mosquete quase nada
  const d=Math.max(1,Math.round(a.hp*.5*UT[a.type][3]*m*(B.rl[a.side]==B.round?1.4:1)));g.hp=Math.max(0,g.hp-d);
    a.done=a.moved=true;a.hits++;a.atkT=Date.now();(B.rings=B.rings||[]).push({x:g.x,y:g.y,start:Date.now()});
  a.lunge={dx:Math.sign(g.x-a.x),dy:Math.sign(g.y-a.y),until:Date.now()+180};B.pops.push({x:g.x,y:g.y,txt:'-'+d,until:Date.now()+800});
    a.type=='art'?sfx.cannon():sfx.hit();B.shake=Date.now()+(a.type=='art'?260:160);
  B.fxs.push({a:[a.x,a.y],t:[g.x,g.y],shot:dist(a,g)>1,start:Date.now()});puff(OX+g.x*CS+CS/2,OY+g.y*CS+CS/2,'rgba(160,140,110,A)',14,140);
  if(!g.hp){B.T[g.y][g.x]='R';B.dfc=null;B.brk.delete(g.x+','+g.y);B.bg=bake(B.T,B.bio);banner(g.t=='D'?'O portão caiu!':'A muralha cedeu: brecha aberta!','#ff8a1e');
    for(let k=0;k<4;k++)puff(OX+g.x*CS+CS/2,OY+g.y*CS+CS/2,'rgba(214,190,140,A)',16,130)}}
const ladderSpot=u=>u.side==0&&B.kind=='cerco'&&CL(u.type)=='inf'&&u.type!='ati'?N4(u).find(([a,b])=>B.T[b]?.[a]=='W'):null; // infantaria encostada na muralha
const ladderNear=u=>u.side==1&&B.kind=='cerco'?N4(u).find(([a,b])=>B.T[b]?.[a]=='L'&&!B.units.some(v=>v.hp>0&&v.x==a&&v.y==b)):null; // defensor ao lado de escada vazia
function placeLadder(u,[lx,ly]){noSnap();B.T[ly][lx]='L';B.dfc=null;B.brk.delete(lx+','+ly);u.moved=u.done=true;
  B.bg=bake(B.T,B.bio);banner('Escada na muralha!','#e2a83c');sfx.hit();
  puff(OX+lx*CS+CS/2,OY+ly*CS+CS/2,'rgba(214,190,140,A)',10,90)}
function dropLadder(u,[lx,ly]){noSnap();const m=8+4*fort[B.to];B.T[ly][lx]='W';B.dfc=null;B.brk.set(lx+','+ly,{x:lx,y:ly,t:'W',hp:Math.ceil(m/2),max:m});
  u.moved=u.done=true;B.bg=bake(B.T,B.bio);
  banner('A escada foi derrubada!','#3f8fb0');sfx.hit();puff(OX+lx*CS+CS/2,OY+ly*CS+CS/2,'rgba(214,190,140,A)',10,90)}
function dfield(gx,gy,u){const k=[gx,gy,u.type=='can'?1:0,u.side,B.round].join();B.dfc=B.dfc||{};if(B.dfc[k])return B.dfc[k];
  /* distância de caminho até o alvo, contornando serra, rio e muralha */
  const D=new Float32Array(GW*GH).fill(1e9),q=[],ok=(a,b)=>a>=0&&b>=0&&a<GW&&b<GH&&pass(a,b,u),push=(a,b,d)=>{const i=b*GW+a;
    if(d<D[i]){D[i]=d;q.push([a,b,d])}};
  if(ok(gx,gy))push(gx,gy,0);else N4({x:gx,y:gy}).forEach(([a,b])=>{if(ok(a,b))push(a,b,1)});
  while(q.length){let bi=0;for(let i=1;i<q.length;i++)if(q[i][2]<q[bi][2])bi=i;const[x_,y_,d]=q.splice(bi,1)[0];
    if(d>D[y_*GW+x_])continue;
    for(const[a,b]of N4({x:x_,y:y_}))if(ok(a,b))push(a,b,d+stepCost(B.T[b][a],climb(a,b,x_,y_)))}
  return B.dfc[k]=D}
function siegeGoal(u){if(u.x>B.wc||B.taken)return B.pr; /* para onde o atacante anda no cerco: brecha ou escada aberta, senão o trecho que ele consegue atacar */
  const ent=[];B.T.forEach((r,yy)=>r.forEach((t,xx)=>{if(t=='R'||t=='L')ent.push({x:xx,y:yy})}));
  const c=[...B.brk.values()].filter(b=>b.hp>0&&(u.type=='art'||CL(u.type)=='inf'||b.t=='D')).sort((p,q)=>dist(u,p)-dist(u,q))[0],e=ent.sort((p,q)=>dist(u,p)-dist(u,q))[0];
  if(e&&u.type!='art'&&(!c||dist(u,e)<=dist(u,c)+2))return e; /* entrada aberta perto: usa; longe: abre a sua (não se amontoam numa brecha só) */
  return c?{x:c.x,y:c.y,brk:1}:e||B.pr}
function prCheck(){if(B.pr&&!B.taken&&B.units.some(u=>u.side==0&&u.hp>0&&u.x==B.pr.x&&u.y==B.pr.y)){B.taken=true;
  banner('A praça foi tomada!','#e2a83c')}} // vale ao fim da vez do defensor
function roundEnd(){ // vilas: quem está nela toma a vila e cura 2
  rally();
  if(B.shift&&B.round==B.shift.r){const k=B.shift.k;B.shift=null;if(k=='rain'){B.wx='rain';banner('Começa a chover: tiros perdem alcance','#3f8fb0')}else{B.night=true;
    banner('A noite cai: só se vê perto das próprias tropas','#3f5fb0')}}
  B.vil.forEach((o,k)=>{const[gx,gy]=k.split(',').map(Number),u=B.units.find(v=>v.hp>0&&v.x==gx&&v.y==gy);if(!u)return;if(B.vil.get(k)!==u.side){B.pops.push({x:gx,y:gy,txt:'Vila tomada!',until:Date.now()+1100});if(u.side==B.ps)sfx.win()}B.vil.set(k,u.side);
    if(u.hp<u.max){const h=Math.min(2,u.max-u.hp);u.hp+=h;B.pops.push({x:gx,y:gy,txt:'+'+h,until:Date.now()+900})}});
  B.qt.forEach((o,k)=>{const[gx,gy]=k.split(',').map(Number),u=B.units.find(v=>v.hp>0&&v.x==gx&&v.y==gy); /* quartel: quem ocupa toma; o dono recruta a cada 2 rodadas, até 2 vezes */
    if(u&&o!==u.side){B.qt.set(k,o=u.side);B.pops.push({x:gx,y:gy,txt:'Quartel tomado!',until:Date.now()+1100});if(u.side==B.ps)sfx.win()}
    if(o>=0&&B.round%2==0&&(B.qn[k]||0)<2){const c=freeNear(gx,gy);if(c){B.qn[k]=(B.qn[k]||0)+1;recruit(o,c[0],c[1],3,'inf');B.pops.push({x:c[0],y:c[1],txt:'Recruta!',until:Date.now()+1100})}}});
  if(B.goals&&!B.taken&&B.goals.every(([gx,gy])=>B.obj=='vilas'?B.vil.get(gx+','+gy)===0:B.units.some(u=>u.side==0&&u.hp>0&&u.x==gx&&u.y==gy&&(B.obj!='saida'||u.ld)))){B.hold=(B.hold||0)+1;
    /* vilas e ponte: segurar por dois fins de rodada seguidos */
    if(B.hold>=(B.obj=='saida'?1:2)){B.taken=true;banner(OBJ[B.obj][3],'#e2a83c')}else banner(B.ps?'O inimigo tomou o objetivo: retome já!':'Objetivo tomado: segure mais uma rodada!',B.ps?'#d0452f':'#e2a83c')}
  else if(B.goals)B.hold=0}
function reinforce(){ // na 4ª rodada, um vizinho do defensor manda reforços
  if(B.rf)return;B.rf=-1;const nb=adj[B.to].filter(j=>owner[j]==B.was&&j!=B.from&&troops[j]>=4).sort((a,b)=>troops[b]-troops[a])[0];
    if(nb==null)return;
  const k=Math.min(4,troops[nb]-2);if(!spawn(1,2,k))return;troops[nb]-=k;B.rf=nb;banner(`Reforços chegam de ${S[nb][1]}!`,B.ps?'#3f8fb0':'#d0452f')}
function reach(u){ // casas alcançáveis: [x,y,chave da casa anterior,passos]; vau custa 2 e subir um nível do relevo, 1 a mais (o primeiro passo sempre vale)
  const mv=mvOf(u),best=new Map([[u.x+','+u.y,[u.x,u.y,null,0]]]),q=[[u.x,u.y,0]],occ=new Set(B.units.filter(v=>v.hp>0&&v!=u).map(v=>v.x+','+v.y));
  while(q.length){const[cx,cy,d]=q.shift();if(d>=mv)continue;
    [[1,0],[-1,0],[0,1],[0,-1]].forEach(([dx,dy])=>{const nx=cx+dx,ny=cy+dy,k=nx+','+ny;
      if(nx<0||ny<0||nx>=GW||ny>=GH||occ.has(k)||!pass(nx,ny,u)||B.T[cy][cx]=='T'&&nx<cx)return;const nd=d+stepCost(B.T[ny][nx],climb(nx,ny,cx,cy)); /* da torre não se desce para fora da muralha */
      if(nd>mv&&d>0||best.has(k)&&best.get(k)[3]<=nd)return;best.set(k,[nx,ny,cx+','+cy,nd]);if(!zoc(nx,ny,u))q.push([nx,ny,nd])})} /* zona de controle: ao encostar num inimigo, a marcha para */
  return[...best.values()]}
const banner=(t,col='#e2a83c')=>{if(B&&!B.auto)B.banner={t,col,start:Date.now()}}; // balão de aviso no meio do campo
const phase=(t,sub,mine)=>{if(B&&!B.auto){B.phase={t,sub,mine,start:Date.now()};B.banner=null;sfx.page()}}; // faixa de fase: atravessa a tela inteira
const puff=(px,py,col,n,spd)=>{if(!CFG.q)return;for(let i=0;i<n;i++){const an=Math.random()*6.28,v=spd*(.4+Math.random()*.6); // partículas: poeira, respingo, faísca
  B.parts.push({x:px,y:py,e:cellE(Math.floor(px/CS),Math.floor(py/CS)),vx:Math.cos(an)*v,vy:Math.sin(an)*v-spd*.4,g:spd*1.4,t:Date.now(),life:320+Math.random()*320,col,s:3+Math.random()*3|0})}};
const sleep=ms=>new Promise(r=>setTimeout(r,ms)), clashLeft=()=>B&&B.clash?Math.max(0,B.clash.until-Date.now()):0;
const STEP=210; // ms por casa andada
function walk(u,gx,gy,R){ // move na lógica já; o desenho percorre o caminho casa a casa
  const m=new Map(R.map(c=>[c[0]+','+c[1],c])),pts=[];let c=m.get(gx+','+gy);while(c){pts.unshift([c[0],c[1]]);
    c=m.get(c[2])}
  const step=STEP/(B.busy?bFast:1);if(gx!=u.x)u.fdir=Math.sign(gx-u.x);u.x=gx;u.y=gy;u.anim={pts,start:Date.now(),step};
    if(pts.length>1&&(u.type=='cav'||u.type=='lan'))sfx.hooves();const d=(pts.length-1)*step;B.lock=Date.now()+d;
    return d}
const quick=()=>B.auto||B.skip; // automático ou "pular": sem esperas nem cenas
function takeSnap(){B.snap=B.units.map(u=>[u,u.x,u.y,u.moved,u.done,u.fdir]);B.snapOk=true;B.grp=new Set} /* início da sua fase: dá para recomeçar enquanto ninguém atacou */
const noSnap=()=>{if(B)B.snapOk=false};
function restoreSnap(){if(!B?.snapOk||!B.snap)return;B.snap.forEach(([u,x_,y_,m,d,f])=>{u.x=x_;u.y=y_;u.moved=m;u.done=d;u.fdir=f;u.anim=null});
  B.selU=B.undo=null;B.grp=new Set;B.dfc=null;note('Rodada recomeçada: as tropas voltaram')}
const canRestore=()=>B?.snapOk&&B.snap?.some(([u,x_,y_])=>u.x!=x_||u.y!=y_);
function groupMove(gx,gy){const us=[...B.grp].filter(u=>u.hp>0&&!u.moved&&!u.done&&!u.flee);if(!us.length)return false;
  /* ordem em grupo: cada um vai para a casa mais perto do ponto marcado */
  const tgt={x:gx,y:gy};us.sort((a,b)=>dist(a,tgt)-dist(b,tgt));let moved=0,lastD=0;
  for(const u of us){const R=reach(u),DF=dfield(gx,gy,u),pd=c=>{const d=DF[c[1]*GW+c[0]];return d<1e8?d:99+Math.abs(c[0]-gx)+Math.abs(c[1]-gy)};
    const c=[...R].sort((p,q)=>pd(p)-pd(q))[0];if(!c||c[0]==u.x&&c[1]==u.y)continue;lastD=Math.max(lastD,walk(u,c[0],c[1],R));
      u.moved=true;moved++}
  B.grp=new Set;B.undo=null;if(moved){sfx.move();camTo(gx,gy)}return moved}
function shake(u,k){if(!k||u.hp<=0)return;u.mor=Math.max(0,(u.mor??100)-k); /* moral: cai com o dano, ao ver vizinho cair e ao ser cercado */
  if(!u.flee&&(u.mor<=30||u.mor<=50&&u.hp<=u.max/3)&&!u.ld){u.flee=1;coach('bmoral','Moral: a barra amarela embaixo da vida. Quem apanha muito, perde o comandante ou fica cercado foge e não obedece. Perto do comandante, a unidade se reagrupa.');
    u.done=u.moved=true;B.pops.push({x:u.x,y:u.y-.6,txt:'Em fuga!',until:Date.now()+1200})}}
function rally(){B.units.forEach(u=>{if(u.hp<=0)return;const ld=B.units.find(v=>v.side==u.side&&v.ld&&v.hp>0),near=ld&&dist(u,ld)<=3,vil=B.T[u.y][u.x]=='v'; /* fim da rodada: cercados perdem moral; perto do comandante ou numa vila, recuperam */
  if(surrounded(u)>=3)shake(u,20);else if(surrounded(u)==2)shake(u,6);else u.mor=Math.min(100,(u.mor??100)+(near?12:vil?8:4));
  if(u.flee&&u.mor>=45&&near){u.flee=0;B.pops.push({x:u.x,y:u.y-.6,txt:'Reagrupou!',until:Date.now()+1100})}})}
async function fleeAll(sd){for(const u of B.units.filter(v=>v.hp>0&&v.side==sd&&v.flee)){const R=reach(u),en=alive(1-sd);
  /* em fuga: corre para longe do inimigo e não ataca */
  const far=c=>Math.min(...en.map(e=>Math.abs(e.x-c[0])+Math.abs(e.y-c[1])))+(sd?c[0]:GW-c[0])*.3;const c=[...R].sort((p,q)=>far(q)-far(p))[0];
    if(c&&(c[0]!=u.x||c[1]!=u.y)){const d=walk(u,c[0],c[1],R);if(!quick())await sleep(Math.min(500,d+40))}u.done=u.moved=true}}
function hit(a,t,back){noSnap(); // aplica o dano na hora; a cena de combate é só a encenação do que já aconteceu
  const ha0=a.hp,ht0=t.hp,rl=roll(),crit=!back&&rl>1.18,d=Math.min(t.hp,Math.max(1,Math.round(est(a,t,back)*rl))),now=Date.now();
    t.hp-=d;
  if(crit&&!quick()){B.punch={x:t.x,y:t.y,start:now};B.shakeA=14;B.pops.push({x:t.x,y:t.y-.5,txt:'CRÍTICO!',until:now+1000,big:1})} /* golpe crítico: zoom rápido e tremor forte */a.hits++;
    a.atkT=t.hurtT=Date.now();(B.rings=B.rings||[]).push({x:t.x,y:t.y,start:Date.now()});
  a.lunge={dx:Math.sign(t.x-a.x),dy:Math.sign(t.y-a.y),until:Date.now()+180};t.flash=Date.now()+220;
  B.pops.push({x:t.x,y:t.y,txt:'-'+d,until:Date.now()+800,big:crit});sfx.strike(a.type,dist(a,t)>1);
  B.fxs.push({a:[a.x,a.y],t:[t.x,t.y],shot:dist(a,t)>1,start:Date.now()});puff(OX+t.x*CS+CS/2,OY+t.y*CS+CS/2-6,'rgba(255,230,120,A)',8,150);
    if(t.hp<=0)puff(OX+t.x*CS+CS/2,OY+t.y*CS+CS-10,'rgba(214,190,140,A)',10,60);if(t.hp<=0&&t.ld)banner(`O comandante de ${S[t.side?B.was:B.af][4]} caiu!`,t.side==B.ps?'#d0452f':'#e2a83c');
    B.shake=Date.now()+(crit?320:160);if(!crit)B.shakeA=8;if(t.hp<=0)t.dead=Date.now()+200;
  const ang=back?'frente':angleOf(a,t);if(!back&&ang!='frente'&&a.side==B.ps)coach('bflank','Flanco e retaguarda: atacar pelo lado dá +15% de dano e pelas costas +30%, e a moral do alvo cai mais. A ponta da seta da unidade mostra para onde ela está virada.');
    if(!back&&ang!='frente'&&!quick())B.pops.push({x:t.x,y:t.y-.35,txt:ang=='retaguarda'?'Pelas costas!':'Flanco!',until:now+900});
  shake(t,Math.round(d/Math.max(1,t.max)*85)+8+(ang=='retaguarda'?18:ang=='flanco'?8:0));if(t.hp<=0)B.units.forEach(v=>{if(v.hp>0&&v.side==t.side&&(t.ld||dist(v,t)<=2))shake(v,t.ld?40:15)});
  if(back)return d;
  a.done=true;const d1=t.hp>0&&!t.flee&&t.type!='art'&&dist(a,t)<=rgOf(t)?hit(t,a,true):0;
  if(CFG.clash&&!quick()){const dur=CLASH/(B.busy?bFast:1);B.clash={a,t,ha0,ht0,d0:d,d1,crit,ang,shot:dist(a,t)>1,start:Date.now(),until:Date.now()+dur,dur}}}
// ---------- cena de combate: painel largo com cenário do lugar, os dois regimentos frente a frente, retratos e placar ----------
const CLASH=2900;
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
function drawClash(now){ // faixa de cinema: cenário, os dois regimentos, bustos nos cantos e o placar embaixo. Tempos: ataque .10–.34, revide .56–.80
  const c=B.clash,p=(now-c.start)/c.dur,cw=cvW(),ch=cvH();
  const L_=c.a.side==0?c.a:c.t,R_=L_==c.a?c.t:c.a; /* quem é do lado 0 fica à esquerda, como no mapa */
  const pw=cw,ph=Math.min(cw*.42,ch*.76),U=Math.min(pw/1200,ph/520),inA=Math.min(1,p/.07),outA=p>.93?Math.max(0,1-(p-.93)/.07):1,al=Math.min(inA,outA),
    op=1-(1-al)**3; /* a faixa abre do meio para fora e fecha no fim */
  const shk=(()=>{if(CFG.calm||!CFG.shake)return 0;for(const t of[.34,.80])if(p>t&&p<t+.06)return(c.crit&&t==.34?9:4)*U*(Math.floor(now/30)%2?1:-1);return 0})();
  x.save();x.fillStyle=`rgba(6,6,12,${.72*al})`;x.fillRect(0,0,cw,ch);
  const cy=ch*.5,ix=0,iw=pw,ih=ph,iy=cy-ph/2,vh=ph*op;
  x.beginPath();x.rect(0,cy-vh/2,cw,vh);x.clip();x.translate(shk,0);
  x.imageSmoothingEnabled=false;{const bg=clashBG(c.t),k=Math.max(iw/bg.width,ih/bg.height),bw=bg.width*k,bh=bg.height*k;x.drawImage(bg,ix+(iw-bw)/2,iy+(ih-bh)*(bg.width>400?1:.5),bw,bh)} // pintura alinhada pela base: o chão fica à vista, o céu é que corta
  if(B.wx=='rain'&&!CFG.calm){x.fillStyle='rgba(200,215,235,.45)';for(let k=0;k<110;k++){const rx=ix+((hash(k,3)%1000)/1000*iw+now*.9)%iw,ry=iy+((hash(5,k)%1000)/1000*ih+now*1.4)%ih;x.fillRect(rx,ry,2*U,12*U)}}
  const hb=ih*.25,hy=iy+ih-hb; // altura e topo da faixa do placar
  // os dois regimentos na clareira
  const gy=iy+ih*.66,sh=ih*.2,sw=sh*130/120,lx=ix+iw*.39,rx=ix+iw*.61,gap=rx-lx-sw*.85;
  const SL=[[0,0,1],[-.62,-.13,.92],[.5,-.19,.9],[-.18,-.3,.86],[-1.05,.05,.96]];
  const side=(u,anchor,dir)=>{const isA=u==c.a,f=u.side?B.was:B.af,mine=u.side==B.ps,s0=isA?.10:.56,hitT=isA?.34:.80,myHit=isA?.80:.34,
      acts=isA||c.d1>0,ranged=c.shot||u.type=='art',h0=isA?c.ha0:c.ht0,dmg=isA?c.d1:c.d0,hp=p>myHit?h0-dmg:h0,
      n0=h0>0?Math.min(5,Math.ceil(h0/2)):0,n1=hp>0?Math.min(5,Math.ceil(hp/2)):0;
    let off=0,fr=Math.floor(now/220)%2,st=['parado',now+u.ph*1000];
    if(acts&&p>s0&&p<hitT+.1){const q=(p-s0)/(hitT+.1-s0);
      if(ranged){fr=q>.6&&q<.9?4:0;st=q>.45?['golpe',(q-.45)/.55*animLen(u,'golpe')]:st;if(q>.62)off=-dir*Math.max(0,10-(q-.62)*44)*U}
      else{off=(q<.55?q/.55:Math.max(0,1-(q-.75)/.25))*gap*dir;fr=q<.55?2+Math.floor(now/80)%2:4;st=q<.55?['andar',now]:['golpe',(q-.55)/.45*animLen(u,'golpe')]}}
    const hurt=dmg>0&&p>myHit&&p<myHit+.1;if(dmg>0&&p>myHit&&p<myHit+.15)st=['dano',(p-myHit)*CLASH];if(dmg>0&&p>myHit&&p<myHit+.12)off-=dir*(Math.floor(now/40)%2?12:4)*U;
    SL.slice(0,n0).map((s,k)=>[s,k]).sort((a,b_)=>a[0][1]-b_[0][1]).forEach(([[sx,sy,ss],k])=>{const fallen=k>=n1&&p>myHit,fp=fallen?Math.min(1,(p-myHit)/.16):0,
        X=anchor+sx*sw*dir+off,Y=gy+sy*sh,W_=sw*ss,H_=sh*ss,ql=animLen(u,'queda'),sp=sprite(u,f,mine,fallen?animFr(u,'queda',(p-myHit)*CLASH,0):animFr(u,st[0],st[1],fr));
      x.fillStyle='rgba(0,0,0,.3)';x.beginPath();x.ellipse(X,Y-2*U,W_*.32,H_*.06,0,0,7);x.fill();
      x.save();x.globalAlpha=1-fp*.75;x.translate(X,Y);x.rotate(ql?0:-fp*dir*1.45);x.scale(dir,1);x.drawImage(sp,-W_/2,-H_,W_,H_);
      if(hurt&&!fallen&&!CFG.calm){x.globalCompositeOperation='lighter';x.drawImage(sp,-W_/2,-H_,W_,H_)}x.restore();
      const t1=s0+(hitT-s0)*.6;
      if(acts&&ranged&&!fallen&&p>t1&&p<t1+(hitT-s0)*.2){x.fillStyle='#ffd23f';x.fillRect(X+dir*W_*.45-8*U,Y-H_*.6,16*U,16*U);x.fillStyle='#fff';x.fillRect(X+dir*W_*.45-4*U,Y-H_*.6+4*U,8*U,8*U)} // clarão do disparo
      if(acts&&ranged&&p>t1&&p<hitT+.16){const q=(p-t1)/(hitT+.16-t1);x.fillStyle=`rgba(230,230,230,${.6*(1-q)})`;x.fillRect(X+dir*(W_*.45+q*40*U)-14*U,Y-H_*.66-q*40*U,26*U+q*18*U,18*U+q*14*U)}});
    return{u,f,mine,h0,hp,dmg,myHit,isA}};
  const SLd=side(L_,lx,1),SRd=side(R_,rx,-1);
  // projétil, golpe e estilhaço no alvo
  [[c.a,c.t,.10,.34,true],[c.t,c.a,.56,.80,c.d1>0]].forEach(([au,tu,s0,hitT,go])=>{if(!go)return;
    const ranged=c.shot||au.type=='art',ax=au==L_?lx+sw*.4:rx-sw*.4,tx=tu==L_?lx:rx,y=gy-sh*.5,t1=s0+(hitT-s0)*.65;
    if(ranged&&p>t1&&p<hitT){const q=(p-t1)/(hitT-t1),X=ax+(tx-ax)*q,Y=y-(au.type=='art'?Math.sin(q*Math.PI)*sh*.9:0);
      if(au.type=='art'){x.fillStyle='#22140c';x.beginPath();x.arc(X,Y,9*U,0,7);x.fill();x.fillStyle='#8a8a94';x.fillRect(X-3*U,Y-4*U,3*U,3*U)}
      else{x.strokeStyle='#fff3c0';x.lineWidth=4*U;x.beginPath();x.moveTo(X,Y);x.lineTo(X-(tx-ax)*.08,Y);x.stroke()}}
    if(p>hitT&&p<hitT+.12){const q=(p-hitT)/.12;x.save();
      if(ranged){x.fillStyle=`rgba(255,200,80,${1-q})`;x.beginPath();x.arc(tx,y,12*U+q*60*U,0,7);x.fill()}
      else{x.strokeStyle=`rgba(255,255,255,${1-q})`;x.lineWidth=8*U;x.beginPath();x.arc(tx,y,sh*.55,-2.6+q*1.8,-1.2+q*1.8);x.stroke();x.lineWidth=5*U;x.beginPath();x.arc(tx,y+10*U,sh*.42,-2.2+q*1.8,-.8+q*1.8);x.stroke()}
      for(let i=0;i<12;i++){const an=i*.524,r=20*U+q*80*U;x.fillStyle=i%2?'#ffd23f':'#fff';x.fillRect(tx+Math.cos(an)*r-3*U,y+Math.sin(an)*r-3*U,6*U,6*U)}x.restore()}});
  // números de dano sobre quem apanhou
  [SLd,SRd].forEach((s,k)=>{if(!(s.dmg>0&&p>s.myHit))return;const q=p-s.myHit,X=k?rx:lx,Y=gy-sh*1.2-q*90*U,z=q<.04?1.7-q/.04*.7:1;
    x.save();x.translate(X,Y);x.scale(z,z);x.textAlign='center';x.textBaseline='middle';x.lineJoin='round';x.font=`400 ${Math.round(54*U)}px "Lilita One",sans-serif`;
    x.lineWidth=9*U;x.strokeStyle='#14101c';x.strokeText(s.dmg,0,4*U);x.strokeText(s.dmg,0,0);x.fillStyle='#fff8e6';x.fillText(s.dmg,0,0);
    if(s.isA===false&&c.crit){x.font=`400 ${Math.round(24*U)}px "Lilita One",sans-serif`;x.lineWidth=6*U;x.strokeText('CRÍTICO!',0,-44*U);x.fillStyle='#ff8a5c';x.fillText('CRÍTICO!',0,-44*U)}
    if(!s.hp&&q>.1){x.font=`400 ${Math.round(22*U)}px "Lilita One",sans-serif`;x.lineWidth=6*U;x.strokeText('DERROTADO',0,48*U);x.fillStyle='#ff6a4c';x.fillText('DERROTADO',0,48*U)}x.restore()});
  // placar: faixa escura com fio claro, bustos grandes nos cantos, nome, vida e o confronto no meio
  x.fillStyle='rgba(12,12,24,.8)';x.fillRect(ix,hy,iw,hb);x.fillStyle='rgba(232,220,192,.55)';x.fillRect(ix,hy,iw,2*U);
  const slide=Math.max(0,1-p/.12),bs=ih*.62,bot=iy+ih;
  [[SLd,1],[SRd,-1]].forEach(([s,dir])=>{const f=s.f,bu=BUST[f]||fhd[f],bxc=(dir>0?ix+bs*.42:ix+iw-bs*.42)-dir*slide*bs*.6;
    if(bu){x.save();x.translate(bxc,bot);x.scale(BUST[f]?dir:-dir,1);x.imageSmoothingEnabled=false;x.drawImage(bu,-bs/2,-bs,bs,bs);x.restore()}});
  const fs=n=>`400 ${Math.round(n*U)}px "Lilita One",sans-serif`,txt=(t,X,Y,al_,col,sz,ow=5)=>{x.font=fs(sz);x.textAlign=al_;x.lineJoin='round';x.lineWidth=ow*U;x.strokeStyle='#0c0a14';x.strokeText(t,X,Y);x.fillStyle=col;x.fillText(t,X,Y)};
  x.textBaseline='middle';
  [[SLd,1],[SRd,-1]].forEach(([s,dir])=>{const u=s.u,inner=dir>0?ix+bs*.82:ix+iw-bs*.82,outer=dir>0?ix+iw*.37:ix+iw*.63,a0=dir>0?'left':'right',a1=dir>0?'right':'left',
      shown=p>s.myHit?Math.max(s.hp,s.h0-s.dmg*Math.min(1,(p-s.myHit)/.1)):s.h0,y1=hy+hb*.27,y2=hy+hb*.56,y3=hy+hb*.8,bw=Math.abs(outer-inner);
    txt(nmOf(u),inner,y1,a0,'#fff8e6',26);
    txt('VIDA',inner,y2,a0,'#e8c88a',16,4);txt(`${Math.max(0,Math.ceil(shown))}/${u.max}`,outer,y2,a1,s.dmg&&p>s.myHit?'#ff9a7a':'#fff8e6',24);
    const bx0=Math.min(inner,outer),bh=10*U;x.fillStyle='#0c0a14';x.fillRect(bx0-2*U,y3-bh/2-2*U,bw+4*U,bh+4*U);x.fillStyle='#3a2830';x.fillRect(bx0,y3-bh/2,bw,bh);
    const fw=bw*Math.max(0,shown)/u.max,fx=dir>0?bx0:bx0+bw-fw;x.fillStyle=s.mine?'#4f9ae6':'#e0483a';x.fillRect(fx,y3-bh/2,fw,bh);x.fillStyle='rgba(255,255,255,.35)';x.fillRect(fx,y3-bh/2,fw,3*U)});
  const ex_=(u,o,isA)=>isA||c.d1>0?Math.max(1,Math.round(est(u,o,!isA))):null,dv=u=>Math.round((tdef(B.T[u.y]?.[u.x])-1)*100),
    rows=[['DANO',ex_(L_,R_,L_==c.a),ex_(R_,L_,R_==c.a)],['CRÍT',L_==c.a?'20%':'—',R_==c.a?'20%':'—'],['DEF',(dv(L_)>=0?'+':'')+dv(L_)+'%',(dv(R_)>=0?'+':'')+dv(R_)+'%']];
  rows.forEach(([lb,a,b_],k)=>{const yy=hy+hb*(.25+k*.25),cx=ix+iw/2;txt(lb,cx,yy,'center','#e8c88a',17,4);
    txt(a??'—',cx-iw*.055,yy,'right',a==null?'#8a8296':'#fff8e6',22);txt(b_??'—',cx+iw*.055,yy,'left',b_==null?'#8a8296':'#fff8e6',22)});
  if(c.ang&&c.ang!='frente'){const t=c.ang=='retaguarda'?'PELAS COSTAS +30%':'PELO FLANCO +15%';x.font=fs(20);const w=x.measureText(t).width+40*U,yy=iy+30*U;
    x.fillStyle='rgba(12,12,24,.8)';x.fillRect(ix+iw/2-w/2,yy-17*U,w,34*U);x.fillStyle='#e0483a';x.fillRect(ix+iw/2-w/2,yy+15*U,w,2*U);txt(t,ix+iw/2,yy,'center','#ffd9a0',20)}
  x.restore();
  // bordas da faixa: fio claro, fio escuro, fio claro (fora do recorte, acompanham a abertura)
  if(vh>4){x.save();[[cy-vh/2,-1],[cy+vh/2,1]].forEach(([yy,d])=>{x.fillStyle='#14101c';x.fillRect(0,yy-(d>0?0:6*U),cw,6*U);x.fillStyle='#e8dcc0';x.fillRect(0,yy+(d>0?1:-3)*U,cw,2*U);x.fillRect(0,yy+(d>0?4:-6)*U,cw,1*U)});x.restore()}}
async function aiSide(sd,ms){
  const b0=B,ldr=B.units.find(u=>u.side==sd&&u.ld),pk=S[sd?B.was:B.af][5],press=()=>B.round>=4||ldr.hp<ldr.max/2||(B.round>=2&&total(sd)<total(1-sd)),wait=()=>sleep(quick()?0:ms*SPD[CFG.speed]/bFast+clashLeft());
  if(!B.pw[sd]&&sd!=B.ps&&pk!='gold'&&press()){usePower(sd);await sleep(quick()?60:1750/bFast);if(B!==b0)return}
  if(!B.rl[sd]&&sd!=B.ps&&(B.round>=3||ldr.hp<ldr.max/2||(B.round>=2&&total(sd)<total(1-sd)))){B.rl[sd]=B.round; // a IA usa o brado quando aperta
    B.pops.push({x:ldr.x,y:ldr.y,txt:'BRADO!',until:Date.now()+1100});sfx.win();await sleep(quick()?0:500/bFast);
      if(B!==b0)return}
  await fleeAll(sd);if(B!==b0)return;
  for(const u of alive(sd)){
    if(B!==b0||bOver())return;if(u.flee)continue;
    const late=B.round>=MAXR-5,pri=p=>dist(u,p)*(late&&p.ld?.4:.9)-(beats(u,p)?1.5:0)-(p.ld?(late?6:3):0)-(est(u,p)>=p.hp?3:0)-(1-p.hp/p.max)*2,t=alive(1-sd).sort((p,q)=>pri(p)-pri(q))[0];
      if(u.hp<=0||!t)continue; // prefere quem ela vence e o comandante
    if(!quick()&&seen(u)&&camFrame(u,t)){await sleep(650/bFast);if(B!==b0)return} /* a câmera vai até a ação */
    const gl=sd==0&&B.goals&&!B.taken&&(B.obj=='saida'?u.ld:u.j%2==0||u.j<0)?B.goals.map(([gx,gy])=>({x:gx,y:gy})).sort((p,q)=>dist(u,p)-dist(u,q))[0]:null; // parte do ataque corre para o objetivo
    const br=sd==1&&B.kind=='travessia'&&!inR(u,t)?bridgeNear(u):null;
    if(br&&alive(0).some(e=>e.x<br[0])){burnBridge(u,br);await wait();continue} // defensor corta a passagem
    if(sd==0&&B.kind=='cerco'&&!inR(u,t)){const ls=ladderSpot(u),bk=breakFor(u); /* atacante: escada se ainda não há entrada, senão golpeia portão ou muralha */
      if(ls&&nLad()<3&&(!breached()||Math.random()<.5)){placeLadder(u,ls);await wait();continue}if(bk){breakHit(u,bk);
        await wait();continue}}
    if(sd==1&&!inR(u,t)){const ln=ladderNear(u);if(ln){dropLadder(u,ln);await wait();continue}} // defensor derruba a escada
    if(u.ld&&u.hp<u.max*.6&&alive(1-sd).some(e=>dist(u,e)<=3)&&!(inR(u,t)&&est(u,t)>=t.hp)){ /* comandante ferido recua para longe e para o abrigo */
      const R=reach(u),safe=c=>Math.min(...alive(1-sd).map(e=>Math.abs(e.x-c[0])+Math.abs(e.y-c[1])))+('fvh'.includes(B.T[c[1]][c[0]])?1:0),c=[...R].sort((p,q)=>safe(q)-safe(p))[0];
      const d=walk(u,c[0],c[1],R);await sleep(quick()?40:d+80);if(B!==b0)return;if(inR(u,t))hit(u,t);
        await wait();continue}
    const goal=sd==0&&B.kind=='cerco'&&!inR(u,t)&&siegeGoal(u)||(gl&&!(inR(u,t)&&!u.ld)?gl:t),rg=rgOf(u),DF=dfield(goal.x,goal.y,u),pd=c=>{const d=DF[c[1]*GW+c[0]];
      return d<1e8?d:Math.abs(c[0]-goal.x)+Math.abs(c[1]-goal.y)+30},far=c=>{const tl=B.T[c[1]][c[0]];return Math.abs(pd(c)-(rg>1&&(goal==t||goal.brk)?Math.min(rg,3):1))-('fvhTKc'.includes(tl)?.9:0)-(tl=='v'&&B.vil.get(c[0]+','+c[1])!==sd||tl=='Q'&&B.qt.get(c[0]+','+c[1])!==sd?1.2:0)+(rg>1?alive(1-sd).filter(e=>rgOf(e)<2&&Math.abs(e.x-c[0])+Math.abs(e.y-c[1])<=2).length*.7:0)}; // fica à distância de tiro e busca abrigo
    if(!inR(u,t)||goal==gl&&u.ld){if(!u.ld||dist(u,t)<=4||goal==gl){ // comandante só se mexe com o inimigo perto, ou rumo à saída
     const R=reach(u),pr=sd==0&&(B.pr&&breached()?R.find(c=>c[0]==B.pr.x&&c[1]==B.pr.y):gl&&R.find(c=>c[0]==gl.x&&c[1]==gl.y)),c=pr||[...R].sort((p,q)=>far(p)-far(q))[0]; // corre para a praça ou o objetivo se puder
      const d=walk(u,c[0],c[1],R);await sleep(quick()?40:d+80);if(B!==b0)return}} // no automático não espera a caminhada
    if(inR(u,t))hit(u,t);else if(sd==0&&B.kind=='cerco'){const ls=ladderSpot(u),bk=breakFor(u);if(ls&&nLad()<3&&(!breached()||Math.random()<.5))placeLadder(u,ls);
      else if(bk)breakHit(u,bk)}
    await wait()}
  if(!B.pw[sd]&&sd!=B.ps&&pk=='gold'&&press()&&B===b0&&!bOver()){usePower(sd);await sleep(quick()?60:1750/bFast);
    if(B===b0)return aiSide(sd,ms)}}
async function bEnd(auto){
  if(B.busy)return;B.prep=false;const b0=B;B.busy=true;B.selU=B.undo=null;B.auto=!!auto;ui();
  await sleep(Math.max(clashLeft(),(B.lock||0)-Date.now(),0)+150);if(B!==b0)return;
  do{if(auto)await aiSide(B.ps,140);
    if(B!==b0)return;
    if(B.ps==1)prCheck();
    if(!bOver()){if(!auto){phase('Fase do inimigo',`${S[B.ps?B.af:B.was][4]} · rodada ${B.round}`,false);
      await sleep(1150/bFast);if(B!==b0)return}
      await aiSide(1-B.ps,auto?140:320)}
    if(B!==b0)return;
    if(B.ps==0)prCheck();roundEnd();
    [0,1].forEach(s=>{if(rout(s)&&!B.routed){B.routed=1;banner(`O exército de ${S[s?B.was:B.af][4]} debandou!`,s==B.ps?'#d0452f':'#e2a83c')}});
    B.round++;B.units.forEach(u=>u.moved=u.done=false);B.skip=false;if(!bOver()){await fleeAll(B.ps);
      if(B!==b0)return;if(!auto)takeSnap()}if(!auto&&!bOver())phase('Sua fase',`Rodada ${Math.min(B.round,MAXR)} de ${MAXR}`,true);
      if(B.round==4&&!bOver())reinforce()}while(auto&&!bOver());
  B.busy=false;bOver()?bFinish():ui()}
function bFinish(){document.body.classList.remove('clashing');tutEv('bdone');closeCmd();const stg=$('stage');stg.classList.remove('fade');void stg.offsetWidth;
  stg.classList.add('fade');
  const{from,to,n,was,af,ps,kind}=B,a=total(0),d=total(1),won=(B.taken||!ld(1)||rout(1))&&ld(0)&&!rout(0),e=ps?af:was,wonP=ps?!won:won; // won = atacante venceu
  const loss=sd=>Math.max(0,B.units.filter(u=>u.side==sd).reduce((s,u)=>s+u.hp0,0)-total(sd)),lvUp=[],
    best=B.units.filter(u=>u.side==ps&&u.hits).sort((p,q)=>q.hits-p.hits)[0],vg=vgTot(ps),
    R={perks:[],to,kind,e,win:wonP,l0:loss(ps),l1:loss(1-ps),vg,lv:lvUp,best:best&&`${nmOf(best)}${best.ld?' (comandante)':''}, ${best.hits} golpe${best.hits>1?'s':''}`};
  {const h0=B.units.filter(u=>u.side==ps).reduce((s,u)=>s+u.hp0,0);R.stars=wonP?1+(R.l0<=h0*.3)+(B.round<=Math.ceil(MAXR*.5)):0;
    /* calibrado com batalhas automáticas: 3 estrelas em ~1 de cada 5 vitórias */stats.stars=(stats.stars||0)+R.stars;
    if(R.stars==3)stats.perf=(stats.perf||0)+1} // estrelas: vencer, perder pouco, vencer rápido
  {const tot=B.units.reduce((s,u)=>s+u.hp0,0);if(!stats.bigB||tot>stats.bigB.n)stats.bigB={n:tot,st:to,turn};
    if(best){const hn=nmOf(best);(stats.heroes=stats.heroes||{})[hn]=(stats.heroes[hn]||0)+best.hits}} // números da campanha
  if(wonP){const r=R.stars>=3?(Math.random()<.35?'l':'r'):R.stars>=2?'r':Math.random()<.4?'c':'';if(r){R.card=pickR(r);
    giveCard(R.card,'Espólio da batalha',true)} // espólio: carta melhor quanto mais estrelas
    if(B.kind=='cerco'&&!ps)stats.sieges=(stats.sieges||0)+1;if(ps)stats.defs=(stats.defs||0)+1}
  troops[from]-=n;
  // experiência: regimento que sobreviveu ganha 1, mais 1 se acertou golpes, mais 1 se o lado venceu
  for(const sd of[0,1]){const st=sd?to:from,win=sd?!won:won;B.units.filter(u=>u.side==sd&&u.j>=0).forEach(u=>{if(u.hp>0){xp[st][u.j]=(xp[st][u.j]||0)+1+(u.hits>0)+win;if(sd==ps&&lvl(xp[st][u.j])>u.lv){lvUp.push(`${nmOf(u)} nível ${lvl(xp[st][u.j])}`);R.perks.push({st:sd==0&&won?to:st,j:u.j,n:nmOf(u),type:u.type})}}})}
  gold[me]+=vg;bCap=null;
  if(wonP&&!ld(1-ps)){gold[me]+=10;bCap=e;R.cap=1} // general inimigo preso: resgate
  if(!ld(ps)){R.paid=Math.min(gold[me],8);gold[me]-=R.paid}
  if(won){xp[to]=[...xp[from]];for(let j=0;j<12;j++){const p=perk[from+'-'+j];if(p)perk[to+'-'+j]=[...p]}}
  if(won){burn[to]=turn;if(ps)lastLoss=turn;fort[to]=0;owner[to]=af;troops[to]=Math.max(1,a)}else{troops[to]=Math.max(1,d);
    troops[from]+=a}
  if(ps)say(won?`${S[af][4]} tomou ${S[to][0]} de você!`:`Você repeliu ${S[af][4]} em ${S[to][0]}`);
  else{say(won?`Você conquistou ${S[to][1]} de ${S[was][4]}`:a?`Recuo em ${S[to][1]}`:`Derrota em ${S[to][1]}`);
    moved.add(from).add(to)}
  sel=to;B=null;check();tacOn=1;onFight(af,was,to,won);tacOn=0;
  setTimeout(()=>{if(!over&&!B){if($('screen').hidden)showBRes(R);else resQ=R}},1300); // se outra janela abriu (acontecimento, mensageiro), o resultado espera ela fechar // depois do painel de confronto
  ps?nextRaid():ui()}
let lastRes=null,resQ=null;
function showBRes(R){lastRes=R; /* resultado: estrelas e placar à esquerda; melhorias dos regimentos à direita, como ficha de evolução */
  const st=R.stars||0,PIC={mov:'boot',def:'shield',rev:'swords'},why=R.win?['','vitória','boa vitória: poucas perdas ou rapidez','vitória perfeita: poucas perdas e rapidez'][st]:'derrota não dá estrelas';
  const hero=heroOf(me),L_=`<div class="brl${hero?' hashero':''}">${hero?`<img class="bhero${R.win?'':' lost'}" src="${hero}" alt="${esc(S[me][4])}">`:''}<div class="brc">${starsH(st,!R.seen)}<p class="c">${KIND[R.kind][0]} de ${S[R.to][1]} · ${why}</p>
    <div class="vsr"><figure class="me"><img src="${face[me]}" alt=""><b>Você</b><span>−${R.l0}</span><small>suas perdas</small></figure><em>×</em>
      <figure class="them"><img src="${face[R.e]}" alt=""><b>${S[R.e][4]}</b><span>−${R.l1}</span><small>perdas dele</small></figure></div>
    <div class="chips c">${R.vg?`<span>${I('coin')}Vilas tomadas +${R.vg} ouro</span>`:''}${R.best?`<span>${I('star')}Destaque: ${R.best}</span>`:''}${R.lv.map(l=>`<span>${I('up')}${l}</span>`).join('')}</div>
    ${R.card?`<div class="spoil"><span>Espólio da batalha</span>${cardHTML(R.card,'mini2')}</div>`:''}
</div></div>`, /* o meio-corpo do seu líder ao lado das estrelas; na derrota, apagado */
    CAP=`${R.cap?`<div class="box safe"><b>${I('check')}${S[R.e][4]} foi capturado</b><p>Resgate de 10 ouro recebido.</p><button data-s="bfree">Libertar e firmar pacto<small>devolve os 10 ouro · pacto de 4 turnos</small></button>${R.conv?'':`<button data-s="bconv">Convidar a mudar de lado<small>~${Math.round(Math.min(.95,Math.max(.05,.3+gs(me)[2]/300-(strength(R.e)>strength(me)?.15:0)))*100)}% de chance · traz um ${TW1} vizinho</small></button>`}</div>`:''}
    ${R.paid!=null?`<div class="box threat"><b>${I('warn')}Seu comandante foi capturado</b><p>Resgate pago: ${R.paid} ouro.</p></div>`:''}`,
    R_=R.perks.length||R.cap||R.paid!=null?`<div class="brr">${R.perks.length?`<h3>Melhoria de regimento</h3><p class="hint">Escolha uma melhoria para cada regimento que subiu de nível.</p>${R.perks.map((p,k)=>{const lv=lvl(xp[p.st]?.[p.j]||0);
      return`<div class="upg"><figure><img src="${icon(p.type||'inf',me,true,false)}" alt=""><figcaption>${p.n}</figcaption><span class="lvp" aria-label="nível ${lv}">${[1,2,3].map(q=>`<i class="${q<=lv?'on':''}"></i>`).join('')}</span></figure>
        <div class="upo">${PERKS.map(([id,nm,d])=>{const on=perk[p.st+'-'+p.j]?.includes(id);return`<button data-s="perk-${k}-${id}" class="${on?'on':''}" ${on?'disabled':''} data-help="${d}"><span class="sq">${I(PIC[id])}</span><b>${nm}</b><small>${d}</small></button>`}).join('')}</div></div>`}).join('')}`:''}${CAP}</div>`:'';
  scr(`<h2 class="big${R.win?'':' lost'}">${R.win?'VITÓRIA':'DERROTA'}</h2><div class="bres${R_?' two':''}">${L_}${R_}</div><div class="bresf"><button data-s="close" class="end">Continuar</button></div>`);
    if(R_)$('card').classList.add('wide');
  if(!R.seen&&!CFG.calm)for(let k=0;k<st;k++)setTimeout(()=>sfx.coin(k*3),380+k*220);R.seen=1}
function playBattleCard(id,t){noSnap();const c=CARDS[id],k_=cardLv(id)-1;(B.lvc=B.lvc||{})[id]=k_;cmd-=c[2];
  hand.splice(hand.indexOf(id),1);banner(`Carta: ${c[0]}.`,'#3f8fb0');sfx.win(); // cartas de batalha
  if(id=='embosc')B.amb=B.round;
  if(id=='carga')B.chg=B.round;
  if(id=='missa')alive(B.ps).forEach(u=>{u.mor=Math.min(100,(u.mor??100)+25+10*k_);if(u.flee){u.flee=0;u.done=u.moved=false}B.pops.push({x:u.x,y:u.y-.6,txt:'+moral',until:Date.now()+900})});
  if(id=='polvora')B.pol=B.round;
  if(id=='lanceiros')B.lan=B.round;
  if(id=='barricada')B.bar=B.round;
  stats.cards=(stats.cards||0)+1;if(cardUsed(id)=='guerra')alive(B.ps).forEach(u=>{u.hp++;u.max=Math.max(u.max,u.hp)}); // combo de batalha: +1 tropa em cada unidade
  if(id=='reforco')alive(B.ps).forEach(u=>{u.hp+=2+k_;u.max=Math.max(u.max,u.hp);B.pops.push({x:u.x,y:u.y,txt:'+2',until:Date.now()+900})});
  if(id=='fogo'){const d=Math.max(1,Math.round(t.hp*(.4+.1*k_)));t.hp-=d;t.flash=Date.now()+300;B.pops.push({x:t.x,y:t.y,txt:'-'+d,until:Date.now()+900});
    for(let k=0;k<3;k++)puff(OX+t.x*CS+CS/2,OY+t.y*CS+CS/2,'rgba(255,'+(90+k*60)+',30,A)',8,90);sfx.hit();
      if(t.hp<=0)t.dead=Date.now()+200;
    if(bOver()){B.busy=true;setTimeout(()=>B&&bFinish(),900)}}}
function hudAt(e){const[px,py]=bPt(e);return(B.hud||[]).find(a=>px>=a.x&&py>=a.y&&px<a.x+a.w&&py<a.y+a.h)}
function hudAct(h,e){ /* fichas do placar, botões de velocidade e minimapa */
  if(h.snd){toggleSnd('vol');sfx.tick();return}
  if(h.spd){bFast=h.spd;try{localStorage.setItem('tb-fast',bFast)}catch{}sfx.tick();return}
  if(h.skip){if(B.busy){B.skip=true;B.clash=null;sfx.tick()}return}
  if(h.mini){const[px,py]=bPt(e);camTo((px-h.x)/h.w*GW-.5,(py-h.y)/h.h*GH-.5);return}
  const u=h.u;if(!u||u.hp<=0)return;camTo(u.x,u.y);if(B.busy||B.prep)return;
  if(u.side==B.ps&&!u.done){B.selU=u;B.peek=null;sfx.sel();closeCmd()}else if(u.side!=B.ps&&seen(u)){B.selU=null;
    B.peek=u;sfx.sel()}ui()}
function bClick(e){
  const hh=hudAt(e);if(hh)return hudAct(hh,e);
  if(B.busy||clashLeft()||B.lock>Date.now())return;
  const[gx,gy]=bCell(e),b0=B;let R;
  if(B.prep){const pu=B.units.find(v=>v.hp>0&&v.x==gx&&v.y==gy),ps0=B.selU; /* preparação: troca de lugar ou leva para uma casa da zona */
    if(pu&&pu.side==B.ps){if(ps0&&ps0!==pu){const ax=ps0.x,ay=ps0.y;ps0.x=pu.x;ps0.y=pu.y;pu.x=ax;pu.y=ay;
      B.selU=null;sfx.move()}else{B.selU=pu==ps0?null:pu;sfx.sel()}}
    else if(ps0&&!pu&&gx>=0&&gy>=0&&gx<GW&&gy<GH&&inZone([gx,gy])&&pass(gx,gy,ps0)){ps0.x=gx;ps0.y=gy;
      B.selU=null;sfx.move()}
    return ui()}
  if(B.aim){const u=B.units.find(v=>v.hp>0&&v.side!=B.ps&&v.x==gx&&v.y==gy&&seen(v));if(u)playBattleCard(B.aim,u);
    else note('Ataque de fogo cancelado: clique numa unidade inimiga');B.aim=null;return ui()}
  const u=B.units.find(v=>v.hp>0&&v.x==gx&&v.y==gy&&seen(v)),s=B.selU;
  closeCmd();B.grp=B.grp||new Set;
  if(e.shiftKey&&u&&u.side==B.ps&&!u.done&&!u.flee){B.grp.has(u)?B.grp.delete(u):B.grp.add(u);if(s&&s!==u&&!s.moved)B.grp.add(s);
    B.selU=null;sfx.sel();return ui()} /* Shift: junta ou tira do grupo */
  if(B.grp.size&&!u&&gx>=0&&gy>=0&&gx<GW&&gy<GH){if(!groupMove(gx,gy))note('Nenhuma unidade do grupo pode andar agora');
    return ui()}
  if(B.grp.size&&u&&u.side==B.ps)B.grp=new Set;
  if(u&&u.side==B.ps){if(u==s&&!u.done){battleCmd(u);return ui()}B.selU=u.done?null:u;B.peek=null;sfx.sel();
    camFrame(u)}
  else if(s&&u&&inR(s,u)){hit(s,u);B.selU=B.undo=null}
  else if(s&&!u&&brkAt(gx,gy)?.hp>0&&s.side==0&&!s.done&&inR(s,brkAt(gx,gy))){breakHit(s,brkAt(gx,gy));
    B.selU=B.undo=null}
  else if(s&&!u&&!s.moved&&(R=reach(s)).some(c=>c[0]==gx&&c[1]==gy)){B.undo={u:s,x:s.x,y:s.y};const wd=walk(s,gx,gy,R);
    s.moved=true;sfx.move();tutEv('bmove');camFrame(s);
    setTimeout(()=>{if(B===b0&&B.selU===s&&!s.done&&!B.busy)battleCmd(s)},wd+60)} // depois de andar, o menu de comando abre ao lado
  else if(s&&!u&&!s.done&&gx>=0&&gy>=0&&gx<GW&&gy<GH){const t=B.T[gy][gx],why=s.moved?'Esta unidade já andou: ataque um alvo vermelho ou escolha Esperar no menu.':!pass(gx,gy,s)?`${TN[t].split(':')[0]}: não dá para entrar nesta casa.`:`Longe demais: ${nmOf(s)} anda ${mvOf(s)} casas por rodada.`;
    /* movimento inválido: X vermelho e o motivo */
    B.bad={x:gx,y:gy,until:Date.now()+700,why};help(why);beep(180,.08,'square')}
  else{B.selU=null;B.peek=u&&B.peek!=u?u:null;if(u)sfx.sel()} // inimigo fora de alcance: espia o movimento dele
  if(bOver()){B.busy=true;setTimeout(()=>B===b0&&bFinish(),700+clashLeft())}
  else if(alive(B.ps).every(v=>v.done))return bEnd(); // todas as unidades agiram: a rodada passa sozinha para o inimigo
  ui()}
function animXY(u,now){const an=u.anim;if(!an)return[u.x,u.y,0,null]; /* posição na casa durante a marcha, com saída e chegada suaves e um balanço leve a cada passo */
  const L=an.pts.length-1,g=L>0?(now-an.start)/((an.step||STEP)*L):1;if(g>=1){u.anim=null;return[u.x,u.y,0,null]}
  const pos=L*(g*.5+.5*g*g*(3-2*g)),i=Math.min(L-1,Math.floor(pos)),[a,b]=an.pts[i],[c,d]=an.pts[i+1],fr=pos-i,sd=(c-a)-(d-b); // na tela, x leva para a direita e y para a esquerda
  return[a+(c-a)*fr,b+(d-b)*fr,Math.abs(Math.sin(pos*Math.PI*2))*2.5,sd>0?1:sd<0?-1:null]}
const UK=1.45,UKY=Math.round(70*(UK-1)); // tamanho dos soldados no campo e quanto a vida sobe por isso
const uE=(vx,vy)=>{const ax=Math.floor(vx+1e-6),ay=Math.floor(vy+1e-6),fx=vx-ax,fy=vy-ay,e0=cellE(ax,ay);if(fx<.01&&fy<.01)return e0; /* chão sob a unidade em marcha: sobe e desce o degrau com um pulinho */
  const hz=fx>=.01,e1=hz?cellE(ax+1,ay):cellE(ax,ay+1),t=hz?fx:fy,k=Math.min(1,Math.max(0,(t-.25)/.5));return e0+(e1-e0)*k*k*(3-2*k)+(Math.abs(e1-e0)>2?Math.sin(Math.PI*t)*9:0)};
function drawUnit(u,now,mode=0){ // mode 0: corpo; 1: silhueta clara por cima (atrás de morro ou mata); 2: vida, moral e selos
  const an=u.anim;let[vx,vy,hop,f0]=animXY(u,now),face=f0??(u.side?-1:1);
  const f=u.side?B.was:B.af,mine=u.side==B.ps,k=u.lunge&&u.lunge.until>now?Math.sin(Math.PI*(1-(u.lunge.until-now)/180))*12:0, /* avanço do golpe: vai e volta em curva */
    px_=OX+vx*CS+(k&&u.lunge.dx*k),py=OY+vy*CS+(k&&u.lunge.dy*k),
    st=u.hp<=0?['queda',now-u.dead+200]:u.atkT&&now-u.atkT<animLen(u,'golpe')?['golpe',now-u.atkT]:u.anim?['andar',now-u.anim.start]:u.hurtT&&now-u.hurtT<animLen(u,'dano')?['dano',now-u.hurtT]:['parado',u.done?0:now+u.ph*1000], // animação pela etiqueta
    sp=sprite(u,f,mine,animFr(u,st[0],st[1],k?4:u.anim?2+Math.floor(now/110)%2:u.done?0:Math.floor(now/420+u.ph)%2));
  {const[ix,iy]=isoP(px_+CS/2,py+CS/2);x.translate(ix-(px_+CS/2),iy-(py+CS-6)-uE(vx,vy))} // em pé sobre o centro do losango, na altura do chão (morro, muralha, torre)
  if(mode==2)return unitBadge(u,now,px_,py,hop,f,mine);
  if(mode==0&&an&&now-(u.dust||0)>90){u.dust=now;const tl=B.T[Math.round(vy)]?.[Math.round(vx)],wet=tl=='w'||tl=='b';
    puff(px_+CS/2,py+CS-8,wet?'rgba(150,205,255,A)':'rgba(214,190,140,A)',wet?4:2,wet?70:30)} // poeira ou respingo
  if(mode==0){const fc=`hsl(${hue(f)},${mine?70:55}%,${CFG.cb?35:45}%)`,bx_=px_+CS/2,by_=py+CS-8,dw=26-hop/3,dh=9.5,
    dia=(w,h,dy=0)=>{x.beginPath();x.moveTo(bx_-w,by_+dy);x.lineTo(bx_,by_+dy-h);x.lineTo(bx_+w,by_+dy);
      x.lineTo(bx_,by_+dy+h);x.closePath()}; /* losango na cor do lado embaixo da unidade */
    x.fillStyle='rgba(0,0,0,.32)';dia(dw,dh,2);x.fill();
    if(u.hp>0){x.globalAlpha=.55;x.fillStyle=fc;dia(dw,dh);x.fill();x.globalAlpha=1;x.strokeStyle=mine?'#a8c8ff':'#ff9c86';
      x.lineWidth=2;dia(dw,dh);x.stroke()}
    if(mine&&!u.done&&u.hp>0&&!B.busy&&!B.prep){const p=(Math.sin(now/260+u.ph*3)+1)/2;x.strokeStyle=`rgba(255,240,170,${.35+.55*p})`;
      x.lineWidth=2;dia(dw+3+p*2,dh+1+p);x.stroke()}}
  const ql=animLen(u,'queda'),dead=u.hp<=0?Math.max(0,(now-u.dead-(ql?ql-200:0))/450):0;x.save();x.globalAlpha=(mode==1?.42:1)*(u.hp<=0?Math.max(0,1-dead):u.done&&!u.anim&&!('filter' in x)?.6:1);
    if(u.done&&!u.anim&&u.hp>0&&'filter' in x)x.filter='saturate(.2) brightness(.85)'; // com animação de queda, só some depois de cair
  x.translate(px_+CS/2,py+CS-4-hop+(ql?0:dead*14));if(face<0)x.scale(-1,1); // pés no chão; a figura cresce a partir deles (UK)
  x.drawImage(sp,-39*UK,-70*UK,78*UK,72*UK);
  if(u.flash>now&&mode==0){x.globalCompositeOperation='lighter';x.drawImage(sp,-39*UK,-70*UK,78*UK,72*UK);x.globalCompositeOperation='source-over'}
  x.restore()}
function unitBadge(u,now,px_,py,hop,f,mine){ /* em cima da unidade: losango com as tropas e barra de vida na cor do lado, moral num fio embaixo */
  if(u.ld){const bx=px_+CS/2-9,by=py-52-hop-UKY;x.fillStyle='#22140c';x.fillRect(bx-2,by-2,22,22);x.fillStyle='#ffd23f';
    x.fillRect(bx-1,by-1,20,20);smoothDraw(x,fcv[f],bx,by,18,18)} // comandante: retrato do líder acima da barra
  {const fr=Math.min(1,u.hp/u.max),bw=30,bx=px_+CS/2-bw/2+8,hy=py-30-hop-UKY,dx=bx-9,dy=hy+5,r=11,col=mine?'#4f9ae6':'#e8463a',gem=mine?'#24467f':'#86251d',m=Math.max(0,u.mor??100)/100,
      dia=(k)=>{x.beginPath();x.moveTo(dx,dy-k);x.lineTo(dx+k,dy);x.lineTo(dx,dy+k);x.lineTo(dx-k,dy);x.fill()};
    x.save();x.fillStyle='#14101c';x.beginPath();x.roundRect(bx-2,hy,bw+4,10,5);x.fill();x.fillStyle='#2a2238';x.beginPath();x.roundRect(bx,hy+2,bw,5,2.5);x.fill();
    if(fr>0){x.fillStyle=col;x.beginPath();x.roundRect(bx,hy+2,Math.max(3,bw*fr),5,2.5);x.fill();x.fillStyle='rgba(255,255,255,.4)';x.fillRect(bx+1,hy+2.5,Math.max(1,bw*fr-2),1)}
    x.fillStyle=m>.5?'#e2c26a':m>.3?'#e08a3a':'#d0452f';x.fillRect(bx+1,hy+8,Math.max(0,(bw-2)*m),1.5); // moral
    x.fillStyle='#14101c';dia(r+2);x.fillStyle='#e8cf8a';dia(r);x.fillStyle=gem;dia(r-2.5);x.fillStyle='rgba(255,255,255,.18)';x.beginPath();x.moveTo(dx,dy-r+2.5);x.lineTo(dx+r-2.5,dy);x.lineTo(dx-r+2.5,dy);x.fill();
    x.font=`400 ${u.hp>9?11:12.5}px "Lilita One",sans-serif`;x.textAlign='center';x.textBaseline='middle';x.lineJoin='round';x.lineWidth=3;x.strokeStyle='#14101c';x.strokeText(u.hp,dx,dy+.5);x.fillStyle='#fff';x.fillText(u.hp,dx,dy+.5);x.restore()}
  if(u.flee){const fx=px_+CS-10,fy=py-6-hop-UKY;x.fillStyle='#3a2413';x.fillRect(fx,fy,2,18);x.fillStyle='#f6f2e6';
    x.fillRect(fx+2,fy+Math.round(Math.sin(now/180)),11,7);x.strokeStyle='#3a2413';x.lineWidth=1;x.strokeRect(fx+2.5,fy+.5+Math.round(Math.sin(now/180)),10,6)} // bandeira branca: em fuga
  if(u.el){x.fillStyle='#22140c';x.fillRect(px_+CS-12,py+CS-24,9,9);x.fillStyle='#ffd23f';x.fillRect(px_+CS-11,py+CS-23,7,7)} // selo de elite
  for(let k=0;k<u.lv;k++){const cx_=u.side?px_+CS-8:px_+6,cy_=py+CS-26-k*5;x.fillStyle='#22140c';x.fillRect(cx_-4,cy_-1,9,5);
    x.fillStyle='#ffd23f';x.fillRect(cx_-3,cy_,3,2);x.fillRect(cx_,cy_+1,1,2);x.fillRect(cx_+1,cy_,3,2)}} // divisas de nível
function faceCols(){const k=B.bio.key;if(faceCols.k===k)return faceCols.v;const m=B.bio.mc;faceCols.k=k; /* cores do paredão no bioma: terra, pedra, água, madeira */
  return faceCols.v={earth:[mixc(m[0],'#8a5e36',.55),mixc(m[1],'#3c2614',.6)],rock:[mixc(m[0],'#7a5a3a',.4),mixc(m[1],'#33241a',.45)],stone:['#a39886','#766d5e'],water:['#3d80bd','#2a649c'],wood:['#8a5a2e','#5e3c1c'],lip:mixc(B.bio.g[1],'#1c3a10',.25),road:'#a97f47'}}
function isoCell(gx,gy,EG,ovs,fog,FC){x.save();x.setTransform(B.cm); /* coluna da casa: paredões da frente até o vizinho mais baixo, topo na altura dela e as marcas do chão */
  const k=gy*GW+gx,e=EG[k],t=B.T[gy][gx],W0=gx*CS,H0=gy*CS,eL=gy+1<GH?EG[k+GW]:Math.min(e,0),eR=gx+1<GW?EG[k+1]:Math.min(e,0), /* na borda do campo, o bloco de terra já desenha o que fica abaixo do chão */
    kind='WDLTKR'.includes(t)?'stone':t=='w'||t=='a'?'water':t=='b'?'wood':t=='m'?'rock':'earth',tint=[B.night&&'rgba(8,14,46,.38)',fog&&(B.night?'rgba(4,8,26,.5)':'rgba(6,12,24,.5)')].filter(Boolean);
  const face=(A,Bq,e2,col)=>{const[ax,ay]=isoP(...A),[bx,by]=isoP(...Bq),h=e-e2,poly=()=>{x.beginPath();x.moveTo(ax-.5,ay-e);x.lineTo(bx+.5,by-e);x.lineTo(bx+.5,by-e2);x.lineTo(ax-.5,ay-e2)};
    x.fillStyle=col;poly();x.fill();x.lineWidth=1;
    if(kind=='stone'){x.strokeStyle='rgba(40,30,20,.3)';for(let q=6;q<h;q+=6){x.beginPath();x.moveTo(ax,ay-e+q);x.lineTo(bx,by-e+q);x.stroke()}}
    else if(kind!='water'){x.strokeStyle='rgba(0,0,0,.14)';for(let q=8;q<h-1;q+=8){x.beginPath();x.moveTo(ax,ay-e+q);x.lineTo(bx,by-e+q);x.stroke()} // estratos da terra
      if(kind=='rock'){for(let i=0;i<4;i++){const v=hash(gx*13+i,gy*7+(ax<bx?3:9)),f=.12+(v%76)/100,l=6+(v>>4)%Math.max(1,h-10),y0=(v>>9)%Math.max(1,h-l); /* rachas e quinas da pedra */
        x.fillStyle='rgba(20,16,12,.28)';x.fillRect(ax+(bx-ax)*f,ay+(by-ay)*f-e+y0,1.5,l);x.fillStyle='rgba(255,255,255,.14)';x.fillRect(ax+(bx-ax)*f+1.5,ay+(by-ay)*f-e+y0,1,l*.7)}}
      if(kind=='earth'){x.fillStyle=t=='r'?FC.road:FC.lip;x.beginPath();x.moveTo(ax-.5,ay-e);x.lineTo(bx+.5,by-e);x.lineTo(bx+.5,by-e+4);x.lineTo(ax-.5,ay-e+4);x.fill(); /* capim pendendo da borda */
        for(let i=1;i<6;i++){const f=i/6,hh=hash(gx*7+i,gy*5+(ax<bx?1:2))%5;if(hh<2)continue;x.fillRect(ax+(bx-ax)*f-1,ay+(by-ay)*f-e+3,2,hh)}}}
    x.fillStyle='rgba(0,0,0,.16)';x.beginPath();x.moveTo(ax-.5,ay-e2-Math.min(6,h));x.lineTo(bx+.5,by-e2-Math.min(6,h));x.lineTo(bx+.5,by-e2);x.lineTo(ax-.5,ay-e2);x.fill(); // sombra no pé do degrau
    tint.forEach(c=>{x.fillStyle=c;poly();x.fill()})};
  const C=FC[kind];if(eL<e)face([W0,H0+CS],[W0+CS,H0+CS],eL,C[0]);if(eR<e)face([W0+CS,H0+CS],[W0+CS,H0],eR,C[1]);
  x.translate(0,-e);x.transform(IA,IB,-IA,IB,GH*CS*IA,ITOP);
  {const o=.6,sx=Math.max(0,W0-o),sy=Math.max(0,H0-o),sw=Math.min(GW*CS,W0+CS+o)-sx,sh=Math.min(GH*CS,H0+CS+o)-sy;x.drawImage(B.bg,sx,sy,sw,sh,sx,sy,sw,sh)} // um tico maior: sem fresta entre casas
  const lv=lvAt(gx,gy);if(t=='m'){x.fillStyle=mixc(B.bio.mc[0],'#000000',.1);x.globalAlpha=.3;x.fillRect(W0,H0,CS,CS);x.globalAlpha=1}
  else if(lv>=2){x.fillStyle=lv>2?'rgba(255,244,196,.16)':'rgba(255,244,196,.08)';x.fillRect(W0,H0,CS,CS)} // quanto mais alto, mais sol
  if(e>0&&(eL<e||eR<e)){x.strokeStyle=kind=='stone'?'rgba(255,250,230,.3)':'rgba(255,252,220,.45)';x.lineWidth=2;x.beginPath(); /* quina clara no alto do degrau */
    if(eL<e){x.moveTo(W0,H0+CS-1);x.lineTo(W0+CS,H0+CS-1)}if(eR<e){x.moveTo(W0+CS-1,H0+CS);x.lineTo(W0+CS-1,H0)}x.stroke()}
  if(kind=='stone'){x.strokeStyle='rgba(255,250,230,.22)';x.lineWidth=2;x.strokeRect(W0+1,H0+1,CS-2,CS-2)}
  ovs?.forEach(f=>f());
  tint.forEach(c=>{x.fillStyle=c;x.fillRect(W0,H0,CS,CS)});x.restore()}
function isoProp(gx,gy,t,e,now){x.save();x.setTransform(B.cm);const[X,Y0]=isoP(gx*CS+CS/2,gy*CS+CS/2),Y=Y0-e,k=B.bio.key,hh=hash(gx,gy); /* pedra da serra, pedrinha no morro, casa e quartel em pé no centro da casa */
  if((t=='m'||t=='h')&&objOk('rock')){const mesa=k=='cer'||k=='ser',mato=k=='ama'||k=='mata',i=t=='h'?(mato?5:4):mato?(hh%3?4:5):mesa&&hh%2?3:hh%5==0?2:hh%2,o=GOBJ.rock.rs[i];
    objDraw(x,'rock',i,X+(t=='h'?(hh%3-1)*8:0),Y+CS*(t=='h'?.22:.3),(t=='h'?CS*.42:CS*1.15)/o[2],hh%3==0)}
  else if((t=='v'||t=='Q')&&objOk('vila')){const i=t=='Q'?4:hh%6==0?3:hh%3,o=GOBJ.vila.rs[i];objDraw(x,'vila',i,X,Y+CS*.28,CS*1.15/o[2],t=='v'&&hh%2==0)}
  x.restore()}
function isoTrees(gx,gy,h,e,now){x.save();x.setTransform(B.cm);const tk=B.bio.tree,n=GOBJ[tk].rs.length,s=tk=='jungle'||tk=='pine'?.8:tk=='cactus'?.85:.9,sw=CFG.q?Math.round(Math.sin(now/650+gx*.9+gy*1.7)*1.4):0; /* três árvores por casa de mata, a de trás primeiro */
  [[.22,.3,h%n,s,h&8],[.78,.34,(h>>3)%n,s*.92,h&64],[.5,.78,(h>>4)%n,s*1.05,h&16]].forEach(([fx,fy,i,sc,fl])=>{const[X,Y]=isoP((gx+fx)*CS,(gy+fy)*CS);objDraw(x,tk,i,X+sw,Y+6-e,sc,fl)});x.restore()}
function drawBattle(){
  x.setTransform(RS,0,0,RS,0,0); /* a batalha pensa em pixels de tela e desenha em RS vezes mais (retina nítida) */
  const now=Date.now(),s=B.selU,ps=B.ps,cw=cvW();
  {const bgr=x.createRadialGradient(cw/2,cvH()*.4,40,cw/2,cvH()*.4,cvW()*.8);bgr.addColorStop(0,mixc(B.bio.gd,'#0c0a07',.55));bgr.addColorStop(1,mixc(B.bio.gd,'#0c0a07',.82)); /* fora do campo: o chão do bioma escurecido, não preto */
    x.fillStyle=bgr;x.fillRect(0,0,cw,cvH())}x.textBaseline='top';
  const ent=Math.min(1,(now-B.t0)/550),es=1+.3*Math.pow(1-ent,2); // entrada: o campo cresce e clareia
  x.save();if(es>1){x.translate(cw/2,cvH()/2);x.scale(es,es);x.translate(-cw/2,-cvH()/2)}
  B.hud=[];
  camStep(now);x.save();x.beginPath();x.rect(VX,VY,VW,VH);x.clip();x.fillStyle='#120c10';x.fillRect(VX,VY,VW,VH);const T0=x.getTransform();
    /* janela da câmera */
  {const c=B.cam;let z=c.z,cx=c.x,cy=c.y;if(B.punch){const p=(now-B.punch.start)/320;if(p>=1)B.punch=null;
    else{const[wx,wy]=isoP((B.punch.x+.5)*CS,(B.punch.y+.5)*CS),sx=(wx-cx)*z,sy=(wy-cy)*z;z*=1+.14*Math.sin(Math.PI*p);
    cx=wx-sx/z;cy=wy-sy/z}} // crítico: zoom rápido no alvo
    x.translate(VX,VY);x.scale(z,z);x.translate(-cx,-cy);if(B.shake>now&&CFG.shake&&!CFG.calm){const a=B.shakeA||8;
      x.translate((Math.random()-.5)*a,(Math.random()-.5)*a)}}
  B.cm=x.getTransform(); // matriz da câmera: o que fica em pé é desenhado nela; o chão, nela mais a projeção isométrica
  /* relevo: altura de cada casa. As casas com degrau por perto (morro, água, muralha) viram colunas desenhadas na ordem de profundidade;
     as marcas no chão dessas casas (alcance, cursor, caminho) esperam o topo da coluna para sair na altura certa */
  const EG=new Float32Array(GW*GH),RG=new Uint8Array(GW*GH);for(let gy=0;gy<GH;gy++)for(let gx=0;gx<GW;gx++)EG[gy*GW+gx]=cellE(gx,gy);
  for(let gy=0;gy<GH;gy++)for(let gx=0;gx<GW;gx++)if(EG[gy*GW+gx])for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){const a=gx+dx,b=gy+dy;if(a>=0&&b>=0&&a<GW&&b<GH)RG[b*GW+a]=1}
  const OV=new Map,ov=(gx,gy,f)=>{if(gx<0||gy<0||gx>=GW||gy>=GH)return;const k=gy*GW+gx;if(!RG[k])return f();let a=OV.get(k);if(!a)OV.set(k,a=[]);a.push(f)};
  const FC=faceCols();
  {const N=isoP(0,0),E=isoP(GW*CS,0),S=isoP(GW*CS,GH*CS),W=isoP(0,GH*CS),D=46,pl=(p,c)=>{x.fillStyle=c;x.beginPath();p.forEach((q,i)=>i?x.lineTo(...q):x.moveTo(...q));x.fill()}; /* o campo é um bloco de terra: duas faces aparecem embaixo */
    pl([W,S,[S[0],S[1]+D],[W[0],W[1]+D]],FC.earth[0]);pl([S,E,[E[0],E[1]+D],[S[0],S[1]+D]],FC.earth[1]);
    for(let k=7;k<D;k+=7){x.strokeStyle='rgba(0,0,0,.13)';x.lineWidth=1;x.beginPath();x.moveTo(W[0],W[1]+k);x.lineTo(S[0],S[1]+k);x.lineTo(E[0],E[1]+k);x.stroke()}
    pl([W,S,[S[0],S[1]+4],[W[0],W[1]+4]],FC.lip);pl([S,E,[E[0],E[1]+4],[S[0],S[1]+4]],FC.lip)}
  x.transform(IA,IB,-IA,IB,GH*CS*IA,ITOP);
  x.drawImage(B.bg,OX,OY);
  B.puddles.forEach(([gx,gy,h])=>ov(gx,gy,()=>{const X=OX+gx*CS+14+h%18,Y=OY+gy*CS+28+h%12,q=((now+h)%1100)/1100;x.fillStyle='rgba(90,150,220,.38)';x.beginPath();x.ellipse(X,Y,11+h%6,4,0,0,7);x.fill();
    x.strokeStyle=`rgba(220,235,255,${.7*(1-q)})`;x.lineWidth=1;x.beginPath();x.ellipse(X,Y,2+q*9,1+q*3,0,0,7);x.stroke()}));
  const wt=now/260|0; // marolas
  for(let gy=0;gy<GH;gy++)for(let gx=0;gx<GW;gx++)if(B.T[gy][gx]=='w')ov(gx,gy,()=>{const h=hash(gx,gy);x.fillStyle='#8fc7ea';
    x.fillRect(OX+gx*CS+6+(h+wt)%30,OY+gy*CS+12+h%8,12,3);x.fillRect(OX+gx*CS+6+(h*7+wt*2)%30,OY+gy*CS+34+h%10,9,3)});
  B.brk.forEach(g=>{const X=OX+g.x*CS,Y=OY+g.y*CS; /* portão ou muralha ao alcance da unidade escolhida: contorno vermelho */
    if(s&&s.side==0&&!s.done&&inR(s,g))ov(g.x,g.y,()=>{x.strokeStyle='#ff3b30';x.lineWidth=3;x.strokeRect(X+1.5,Y+1.5,CS-3,CS-3)})});
  (B.goals||[]).forEach(([gx,gy])=>ov(gx,gy,()=>{const p=(Math.sin(now/240)+1)/2; /* objetivo: casa dourada pulsando; a estrela sai depois, em pé */
    x.strokeStyle=`rgba(255,214,90,${.5+.5*p})`;x.lineWidth=3;x.setLineDash([6,4]);x.strokeRect(gx*CS+3,gy*CS+3,CS-6,CS-6);x.setLineDash([]);
    if(B.obj=='saida'){const X=gx*CS+CS/2,Y=gy*CS+CS/2;x.font=FONT(7);x.textAlign='center';x.lineWidth=4;x.strokeStyle='#1a1220';x.strokeText('SAÍDA',X,Y+8);x.fillStyle='#ffd23f';x.fillText('SAÍDA',X,Y+8)}}));
  if(B.night){x.fillStyle='rgba(8,14,46,.38)';x.fillRect(OX,OY,GW*CS,GH*CS)} // noite caindo
  let FOG=null;if(sight()){const mine=alive(ps),sr=sight();FOG=new Uint8Array(GW*GH);x.fillStyle=B.night?'rgba(4,8,26,.5)':'rgba(6,12,24,.5)'; // neblina ou escuro: só se vê perto das suas tropas
    for(let gy=0;gy<GH;gy++)for(let gx=0;gx<GW;gx++)if(!mine.some(v=>Math.abs(v.x-gx)+Math.abs(v.y-gy)<=sr)){FOG[gy*GW+gx]=1;x.fillRect(OX+gx*CS,OY+gy*CS,CS,CS)}}
  const cellBox=(gx,gy,fill)=>{x.fillStyle=fill;x.fillRect(OX+gx*CS+1,OY+gy*CS+1,CS-2,CS-2)};
  const R=s&&!s.moved&&!B.prep?reach(s):[];
  if(B.prep){const p=(Math.sin(now/420)+1)/2;for(let gy=0;gy<GH;gy++)for(let gx=0;gx<GW;gx++)if(inZone([gx,gy])&&pass(gx,gy,s))ov(gx,gy,()=>{cellBox(gx,gy,`rgba(120,200,255,${.26+.1*p})`);
      x.strokeStyle='rgba(200,236,255,.9)';x.lineWidth=2;x.strokeRect(OX+gx*CS+3,OY+gy*CS+3,CS-6,CS-6)}); /* casas de posicionar: azul-claro brilhando */
    if(s)ov(s.x,s.y,()=>{x.strokeStyle='#fff';x.lineWidth=3;x.strokeRect(OX+s.x*CS+1.5,OY+s.y*CS+1.5,CS-3,CS-3)})}
  {const pul=.08*Math.sin(now/300);R.forEach(([gx,gy])=>{if(gx==s.x&&gy==s.y)return;ov(gx,gy,()=>{x.fillStyle=`rgba(64,148,255,${.5+pul})`;x.fillRect(OX+gx*CS+3,OY+gy*CS+3,CS-6,CS-6);
    x.strokeStyle='rgba(210,236,255,.9)';x.lineWidth=2;x.strokeRect(OX+gx*CS+4,OY+gy*CS+4,CS-8,CS-8)})})} /* andar: losango azul cheio com borda clara, respirando devagar */
  if(s&&!B.prep&&!s.done){const base=R.length?R:[[s.x,s.y]],mv=new Set(base.map(c=>c[0]+','+c[1])),rg=rgOf(s),at=new Set;
    /* onde ela pode atacar depois de andar */
    base.forEach(([cx,cy])=>{for(let dx=-rg;dx<=rg;dx++)for(let dy=-rg+Math.abs(dx);dy<=rg-Math.abs(dx);dy++){const ax=cx+dx,ay=cy+dy;if(ax>=0&&ay>=0&&ax<GW&&ay<GH&&!mv.has(ax+','+ay))at.add(ax+','+ay)}});
    at.forEach(k=>{const[gx,gy]=k.split(',').map(Number);ov(gx,gy,()=>{x.fillStyle='rgba(222,72,40,.55)';x.fillRect(OX+gx*CS+3,OY+gy*CS+3,CS-6,CS-6);
      x.strokeStyle='rgba(255,196,170,.7)';x.lineWidth=2;x.strokeRect(OX+gx*CS+4,OY+gy*CS+4,CS-8,CS-8)})})} /* atacar: losango vermelho-terra cheio */
  if(B.threatOn&&!B.prep){const key=B.round+'|'+B.units.map(u=>u.hp>0?u.x+','+u.y:'').join(';'); /* mapa de ameaça: casas que o inimigo alcança na próxima rodada */
    if(B.thrK!==key){B.thrK=key;const S_=new Map;alive(1-ps).filter(v=>seen(v)&&!v.flee).forEach(v=>{const rg=rgOf(v),mn=v.type=='art'?2:1;reach(v).forEach(([cx,cy])=>{for(let dx=-rg;dx<=rg;dx++)for(let dy=-rg+Math.abs(dx);dy<=rg-Math.abs(dx);dy++){if(Math.abs(dx)+Math.abs(dy)<mn)continue;const k=(cx+dx)+','+(cy+dy);S_.set(k,(S_.get(k)||0)+1)}})});
      B.thr=S_}
    B.thr.forEach((n,k)=>{const[gx,gy]=k.split(',').map(Number);ov(gx,gy,()=>{x.fillStyle=`rgba(208,60,40,${Math.min(.42,.12+n*.07)})`;x.fillRect(OX+gx*CS,OY+gy*CS,CS,CS)})})}
  (B.grp||[]).forEach(u=>{if(u.hp<=0)return;ov(u.x,u.y,()=>{const p=(Math.sin(now/220)+1)/2;x.strokeStyle=`rgba(255,214,90,${.6+.4*p})`;x.lineWidth=3;x.setLineDash([6,4]);x.strokeRect(OX+u.x*CS+3,OY+u.y*CS+3,CS-6,CS-6);x.setLineDash([])})}); // unidades do grupo
  const pk=B.peek&&B.peek.hp>0?B.peek:null;
  if(pk){const PR=reach(pk),rg=rgOf(pk),key=new Set(PR.map(c=>c[0]+','+c[1])); // laranja: onde o inimigo chega; contorno: onde ele alcança atirando ou golpeando
    for(let gy=0;gy<GH;gy++)for(let gx=0;gx<GW;gx++)if(!key.has(gx+','+gy)&&PR.some(c=>Math.abs(c[0]-gx)+Math.abs(c[1]-gy)<=rg))ov(gx,gy,()=>{x.strokeStyle='rgba(255,90,40,.55)';
      x.lineWidth=2;x.setLineDash([4,4]);x.strokeRect(OX+gx*CS+3,OY+gy*CS+3,CS-6,CS-6);x.setLineDash([])});
    PR.forEach(([gx,gy])=>ov(gx,gy,()=>{cellBox(gx,gy,'rgba(255,140,30,.38)');x.strokeStyle='#ff8a1e';x.lineWidth=2;x.strokeRect(OX+gx*CS+1,OY+gy*CS+1,CS-2,CS-2)}));
    ov(pk.x,pk.y,()=>{x.strokeStyle='#fff';x.lineWidth=3;x.strokeRect(OX+pk.x*CS+1.5,OY+pk.y*CS+1.5,CS-3,CS-3)})}
  if(s&&!B.prep){alive(1-ps).filter(f=>inR(s,f)&&seen(f)).forEach(f=>ov(f.x,f.y,()=>{x.fillStyle='rgba(230,60,40,.55)';x.fillRect(OX+f.x*CS+2,OY+f.y*CS+2,CS-4,CS-4);
      x.strokeStyle='#ffd0c4';x.lineWidth=3;x.strokeRect(OX+f.x*CS+3,OY+f.y*CS+3,CS-6,CS-6)}));
    ov(s.x,s.y,()=>{const q=(Math.sin(now/180)+1)*1.5,X0=OX+s.x*CS,Y0=OY+s.y*CS,L=13,cb=(X,Y,dx,dy)=>{x.beginPath();
      x.moveTo(X+dx*L,Y);x.lineTo(X,Y);x.lineTo(X,Y+dy*L);x.stroke()}; /* cursor de cantos que pulsa em volta da unidade escolhida */
      x.lineCap='square';for(const[col,w]of[['#14101c',7],['#f6f4ee',3.5]]){x.strokeStyle=col;x.lineWidth=w;
        cb(X0-q,Y0-q,1,1);cb(X0+CS+q,Y0-q,-1,1);cb(X0-q,Y0+CS+q,1,-1);cb(X0+CS+q,Y0+CS+q,-1,-1)}x.lineCap='butt'})}
  let aimT=null;const hv=B.hov&&!B.busy&&B.hov[0]>=0&&B.hov[1]>=0&&B.hov[0]<GW&&B.hov[1]<GH?B.hov:null;
  if(hv&&R.length){ // seta do caminho até a casa sob o cursor: cada casa desenha o seu pedaço, na altura dela
    const m=new Map(R.map(c=>[c[0]+','+c[1],c]));let c=m.get(hv.join());
    if(c&&c[2]){const cs=[];while(c){cs.unshift([c[0],c[1]]);c=m.get(c[2])}const C=i=>[OX+cs[i][0]*CS+CS/2,OY+cs[i][1]*CS+CS/2],n=cs.length;
      cs.forEach(([gx,gy],i)=>ov(gx,gy,()=>{const p=C(i),pts=[];let head=null;if(i>0){const q=C(i-1);pts.push([(p[0]+q[0])/2,(p[1]+q[1])/2])}
        if(i<n-1){const q=C(i+1);pts.push(p,[(p[0]+q[0])/2,(p[1]+q[1])/2])}else{const q=C(i-1),dx=Math.sign(p[0]-q[0]),dy=Math.sign(p[1]-q[1]);pts.push([p[0]-dx*12,p[1]-dy*12]);head=[p[0],p[1],dx,dy]}
        [['#14101c',18,24],['#8fd8f4',12,18],['#f0fcff',4,8]].forEach(([col,w,hd])=>{x.strokeStyle=x.fillStyle=col;x.lineWidth=w;x.lineJoin='miter';x.lineCap='butt';
          x.beginPath();pts.forEach((q,j)=>j?x.lineTo(...q):x.moveTo(...q));x.stroke();
          if(head){const[ex,ey,dx,dy]=head;x.beginPath();x.moveTo(ex+dx*(hd-6),ey+dy*(hd-6));x.lineTo(ex-dx*12-dy*hd*.8,ey-dy*12+dx*hd*.8);x.lineTo(ex-dx*12+dy*hd*.8,ey-dy*12-dx*hd*.8);x.fill()}})}))}}
  if(hv){const[hx,hy]=hv,t=B.units.find(v=>v.hp>0&&v.side!=ps&&v.x==hx&&v.y==hy&&seen(v));if(s&&t&&inR(s,t)&&!B.busy)aimT=t;
    ov(hx,hy,()=>{const X=OX+hx*CS,Y=OY+hy*CS,n=12;
      [['#14101c',5,-1],['#f6f4ee',3,0]].forEach(([col,t,o])=>{x.fillStyle=col;[[0,0,1,1],[CS,0,-1,1],[0,CS,1,-1],[CS,CS,-1,-1]].forEach(([a,b,sx,sy])=>{x.fillRect(X+a+o*sx,Y+b+o*sy,(n+1)*sx,t*sy);x.fillRect(X+a+o*sx,Y+b+o*sy,t*sx,(n+1)*sy)})}); /* cursor: cantos brancos com contorno */
      if(aimT){const cx_=X+CS/2,cy_=Y+CS/2,r=CS*.62,a0=now/500;x.strokeStyle='#1a1220';x.lineWidth=6;x.beginPath(); // mira girando em volta do alvo
          x.arc(cx_,cy_,r,0,7);x.stroke();x.strokeStyle='#ff3b30';x.lineWidth=3;x.beginPath();x.arc(cx_,cy_,r,0,7);
          x.stroke();
        for(let i=0;i<4;i++){const an=a0+i*Math.PI/2;x.lineWidth=4;x.beginPath();x.moveTo(cx_+Math.cos(an)*(r-9),cy_+Math.sin(an)*(r-9));
          x.lineTo(cx_+Math.cos(an)*(r+9),cy_+Math.sin(an)*(r+9));x.stroke()}}})}
  if(B.bad&&B.bad.until>now)ov(B.bad.x,B.bad.y,()=>{const X=OX+B.bad.x*CS,Y=OY+B.bad.y*CS,a=(B.bad.until-now)/700;x.strokeStyle=`rgba(255,60,40,${a})`;
    x.lineWidth=5;x.beginPath();x.moveTo(X+12,Y+12);x.lineTo(X+CS-12,Y+CS-12);x.moveTo(X+CS-12,Y+12);x.lineTo(X+12,Y+CS-12);
    x.stroke()});
  B.rings=(B.rings||[]).filter(r=>now-r.start<420);B.rings.forEach(r=>ov(r.x,r.y,()=>{const p=(now-r.start)/420,X=OX+r.x*CS+CS/2,Y=OY+r.y*CS+CS-10; // anel de impacto no chão e faíscas
    x.strokeStyle=`rgba(255,240,200,${1-p})`;x.lineWidth=1+3*(1-p);x.beginPath();x.ellipse(X,Y,8+p*30,3+p*11,0,0,7);x.stroke();
    for(let i=0;i<8;i++){const an=i*.785,r2=10+p*34;x.fillStyle=i%2?'#ffd23f':'#fff';x.fillRect(X+Math.cos(an)*r2-2,Y-16+Math.sin(an)*r2*.6-2,4,4)}}));
  {const L_=[],c=B.cam,vw=VW/c.z,vh=VH/c.z,vis=(gx,gy)=>{const[X,Y]=isoP(gx*CS+CS/2,gy*CS+CS/2);return X>c.x-120&&X<c.x+vw+120&&Y>c.y-100&&Y<c.y+vh+180}; // fora da câmera não desenha
    for(let gy=0;gy<GH;gy++)for(let gx=0;gx<GW;gx++){const k=gy*GW+gx,t=B.T[gy][gx];if(!vis(gx,gy))continue;
      if(RG[k])L_.push([gx+gy,()=>isoCell(gx,gy,EG,OV.get(k),FOG&&FOG[k],FC)]);
      if('mvQ'.includes(t)||t=='h'&&hash(gx,gy)%5==0)L_.push([gx+gy+.1,()=>isoProp(gx,gy,t,EG[k],now)])}
    if(objOk(B.bio.tree))B.forest.forEach(([gx,gy,h])=>{if(vis(gx,gy))L_.push([gx+gy+.2,()=>isoTrees(gx,gy,h,EG[gy*GW+gx],now)])});
    const US=B.units.filter(u=>(u.hp>0||u.dead>now-450-animLen(u,'queda'))&&seen(u));
    US.forEach(u=>{const[vx,vy]=animXY(u,now);L_.push([vx+vy+.5,()=>{x.save();x.setTransform(B.cm);drawUnit(u,now,0);x.restore()}])});
    L_.sort((a,b)=>a[0]-b[0]).forEach(e=>e[1]());
    x.save();x.setTransform(B.cm);
    US.forEach(u=>{if(u.hp<=0)return;const[vx,vy]=animXY(u,now),gx=Math.round(vx),gy=Math.round(vy),e=cellE(gx,gy); /* atrás de morro, muralha, mata ou casa: silhueta por cima */
      if([[1,0],[0,1],[1,1],[2,1],[1,2]].some(([dx,dy])=>{const a=gx+dx,b=gy+dy;return a<GW&&b<GH&&(cellE(a,b)>e+4||'fvQm'.includes(B.T[b][a]))})){x.save();drawUnit(u,now,1);x.restore()}});
    US.forEach(u=>{if(u.hp>0){x.save();drawUnit(u,now,2);x.restore()}}); // vida e moral por cima de tudo
    x.restore()}
  x.save();x.setTransform(B.cm); /* bandeiras, estrelas de objetivo e barras de muralha, por cima de tudo que fica em pé */
  B.vil.forEach((o,k)=>{if(o<0)return;const[gx,gy]=k.split(',').map(Number),[X,Y0]=isoP(gx*CS+CS/2,gy*CS+CS/2),Y=Y0-cellE(gx,gy);x.fillStyle='#3a2413';x.fillRect(X+16,Y-50,2,20);x.fillStyle=`hsl(${hue(o?B.was:B.af)},75%,50%)`;x.fillRect(X+18,Y-50+Math.round(Math.sin(now/220+gx)),11,8)});
  B.qt.forEach((o,k)=>{if(o<0)return;const[gx,gy]=k.split(',').map(Number),[X,Y0]=isoP(gx*CS+CS/2,gy*CS+CS/2),Y=Y0-cellE(gx,gy);x.fillStyle='#3a2413';x.fillRect(X+18,Y-56,2,22);x.fillStyle=`hsl(${hue(o?B.was:B.af)},75%,50%)`;x.fillRect(X+20,Y-56+Math.round(Math.sin(now/220+gx)),12,8)});
  if(B.pr){const[X,Y0]=isoP(B.pr.x*CS+CS/2,B.pr.y*CS+CS/2),Y=Y0-cellE(B.pr.x,B.pr.y);x.fillStyle='#3a2413';x.fillRect(X-1,Y-46,3,44);x.fillStyle=`hsl(${hue(B.taken?B.af:B.was)},75%,50%)`;x.fillRect(X+2,Y-46+Math.round(Math.sin(now/200)),18,12)}
  (B.goals||[]).forEach(([gx,gy])=>{const[X,Y0]=isoP(gx*CS+CS/2,gy*CS+CS/2),p=(Math.sin(now/240)+1)/2,sy=Y0-cellE(gx,gy)-CS*.9-p*3;
    x.fillStyle='#22140c';x.beginPath();for(let i=0;i<10;i++){const r=i%2?6:13,an=-Math.PI/2+i*Math.PI/5;x.lineTo(X+Math.cos(an)*(r+2),sy+Math.sin(an)*(r+2))}x.fill();
    x.fillStyle='#ffd23f';x.beginPath();for(let i=0;i<10;i++){const r=i%2?5:11,an=-Math.PI/2+i*Math.PI/5;x.lineTo(X+Math.cos(an)*r,sy+Math.sin(an)*r)}x.fill()});
  B.brk.forEach(g=>{if(g.hp>=g.max)return;const[X,Y]=isoP(g.x*CS+CS/2,g.y*CS+CS/2),h=cellE(g.x,g.y);x.fillStyle='#22140c';x.fillRect(X-22,Y-h-30,44,7);x.fillStyle=g.t=='D'?'#d0452f':'#e2a83c';x.fillRect(X-21,Y-h-29,42*g.hp/g.max,5)});
  if(s&&s.hp>0&&!s.anim){const bob=Math.round(Math.sin(now/180)*3),[ax,ay0]=isoP(s.x*CS+CS/2,s.y*CS+CS/2),ay=ay0-cellE(s.x,s.y)-(s.ld?100:80)-UKY+bob; /* seta sobre a unidade escolhida */
    x.fillStyle='#1a1220';x.beginPath();x.moveTo(ax-10,ay-2);x.lineTo(ax+10,ay-2);x.lineTo(ax,ay+10);x.fill();
    x.fillStyle='#ffd23f';x.beginPath();x.moveTo(ax-6,ay);x.lineTo(ax+6,ay);x.lineTo(ax,ay+6);x.fill()}
  B.parts=B.parts.filter(q=>now-q.t<q.life);B.parts.forEach(q=>{const dt=(now-q.t)/1000,[X,Y]=isoP(q.x+q.vx*dt,q.y+q.vy*dt+q.g*dt*dt);x.fillStyle=q.col.replace('A',(1-(now-q.t)/q.life).toFixed(2));x.fillRect(X,Y-(q.e||0),q.s,q.s)});
  B.fxs=B.fxs.filter(f=>now-f.start<320);
  B.fxs.forEach(f=>{const p=(now-f.start)/320,[ax,a0]=isoP(f.a[0]*CS+CS/2,f.a[1]*CS+CS/2),[tx,t0]=isoP(f.t[0]*CS+CS/2,f.t[1]*CS+CS/2),ay=a0-cellE(f.a[0],f.a[1])-26,ty=t0-cellE(f.t[0],f.t[1])-26; // golpe: tiro riscado ou corte, e estilhaço no alvo
    if(f.shot){const q=Math.min(1,p*2.2),q0=Math.max(0,q-.35);x.strokeStyle='#fff3c0';x.lineWidth=4;x.beginPath();x.moveTo(ax+(tx-ax)*q0,ay+(ty-ay)*q0);x.lineTo(ax+(tx-ax)*q,ay+(ty-ay)*q);x.stroke();
      if(p<.3){x.fillStyle='#ffd23f';x.fillRect(ax-7,ay-7,14,14);x.fillStyle='rgba(230,230,230,.7)';x.fillRect(ax-12,ay-22-p*40,16,12)}}
    else if(p<.6){x.strokeStyle='#fff';x.lineWidth=5;x.beginPath();x.arc(tx,ty,24,-2.2+p*3,-.9+p*3);x.stroke()}
    if(p>.3){const r=(p-.3)*46;x.fillStyle=p<.7?'#fff':'#ffd23f';for(let i=0;i<8;i++)x.fillRect(tx+Math.cos(i*.785)*r-3,ty+Math.sin(i*.785)*r-3,6,6)}});
  if(B.cardDrag)cardAimDraw(now);
  x.restore();
  x.setTransform(T0); /* tempo e luz: chuva, raio, calor e período do dia cobrem a janela inteira da câmera */
  if(B.wx=='rain'){x.strokeStyle='rgba(200,225,255,.6)';x.lineWidth=2;x.beginPath(); // chuva forte, respingos e raios
    for(let i=0;i<(CFG.q?150:50);i++){const rx=(i*137+now/2.2)%VW,ry=(i*89+now/1.1)%VH;x.moveTo(VX+rx,VY+ry);
      x.lineTo(VX+rx-4,VY+ry+14)}x.stroke();
    for(let i=0;i<14;i++){const h=hash(i,now/300|0),q=(now%300)/300;x.strokeStyle=`rgba(220,235,255,${.6*(1-q)})`;
      x.lineWidth=1;x.beginPath();x.ellipse(VX+h%VW,VY+(h>>>9)%VH,2+q*6,1+q*2,0,0,7);x.stroke()}
    if(now>B.nextBolt){B.bolt=now;B.nextBolt=now+4500+Math.random()*5000;B.boltX=VX+Math.random()*VW;
      sfx.thunder()}
    if(B.bolt&&now-B.bolt<260&&!CFG.calm){const a=1-(now-B.bolt)/260;x.fillStyle=`rgba(255,255,255,${.45*a})`;
      x.fillRect(VX,VY,VW,VH);
      x.strokeStyle=`rgba(255,255,220,${a})`;x.lineWidth=3;x.beginPath();let lx=B.boltX,ly=VY;x.moveTo(lx,ly);
        for(let k=0;k<8;k++){lx+=hash(k,B.bolt%99991)%40-20;ly+=VH/10;x.lineTo(lx,ly)}x.stroke()}}
  if(B.wx=='dry'){const g2=x.createLinearGradient(0,VY,0,VY+VH);g2.addColorStop(0,'rgba(255,170,60,.22)');
    g2.addColorStop(1,'rgba(255,120,30,.05)');x.fillStyle=g2;x.fillRect(VX,VY,VW,VH);
    const t=(now/5200)%1,dx=VX+t*VW,dy=VY+VH*.6+Math.sin(t*12)*40;for(let k=0;k<12;k++){const a=now/110+k;
      x.fillStyle='rgba(222,184,112,.4)';x.fillRect(dx+Math.cos(a)*(4+k*2.2),dy-k*5,4,4)}} // redemoinho
  {const tg=TOD[turn%4][2];if(tg[3]){x.fillStyle=`rgba(${tg[0]},${tg[1]},${tg[2]},${tg[3]*.6})`;x.fillRect(VX,VY,VW,VH)}} // período do dia também na batalha
  x.restore(); /* fim do mundo; daqui para baixo, na tela */
  B.pops=B.pops.filter(p=>p.until>now);x.textAlign='center';x.lineJoin='round'; // números de dano grandes, com contorno e um pulo ao surgir
  B.pops.forEach(p=>{const age=now-p.until+(p.txt.length>4?1100:800),[sx,sy0]=toScreen(p.x*CS+CS/2,p.y*CS+14,cellE(p.x,p.y)),sy=sy0-age/22,dmg=p.txt[0]=='-',heal=p.txt[0]=='+',
    sc=age<140?1.6-.6*age/140:1;if(!inView(sx,sy0))return;x.save();x.translate(sx,sy);x.scale(sc,sc);x.font=`400 ${Math.round((p.big?17:dmg?14:heal?11:9)*1.85)}px "Lilita One","Alegreya Sans",sans-serif`; /* letra gorda do tema, com sombra escura embaixo */
    x.lineWidth=p.big?8:6;x.strokeStyle='#2a160d';x.strokeText(p.txt,0,3);x.strokeText(p.txt,0,0);x.fillStyle=p.big?'#ff6a3c':dmg?'#ffd23f':heal?'#8fe88a':'#fff3c0';x.fillText(p.txt,0,0);x.restore()});
  const hx=VX||16;teamBar(0,hx,now);teamBar(1,cw-hx-262,now); // placar dos dois lados: líder e uma ficha por unidade
  lac(x,cw/2-118,8,236,94,12);scriptT(x,`Rodada ${Math.min(B.round,MAXR)} de ${MAXR}`,cw/2,14,21,'center',214); /* rodada e limite numa linha só: sem número solto que encavala com a letra larga */ // placa central da rodada, no estilo da placa de turno
  const hc=B.hov&&B.T[B.hov[1]]?.[B.hov[0]],hu=hc&&B.units.find(v=>v.hp>0&&v.x==B.hov[0]&&v.y==B.hov[1]&&seen(v));
  x.textAlign='center';x.font=FONT(9);x.fillStyle='#f3e7cf';x.fillText(S[B.to][1],cw/2,48,220);
  x.font=FONT(7.5);x.fillStyle='#d9c8a8';x.fillText(hc?TN[hc]+(hu?` · ${nmOf(hu)} ${hu.hp}`:''):KIND[B.kind][0]+' · '+B.bio.nome+(B.wx=='rain'?' · chuva':B.wx=='dry'?' · seca':''),cw/2,73,222);
    /* placar e placa da rodada por cima do campo */
  if(aimT)foreChip(s,aimT);
  if(!B.prep&&B.busy&&!B.auto)speedBtns(now); /* velocidade só aparece no turno do inimigo; a tecla F também troca */if(miniOn)miniDraw();
  if(B.banner){const Tb=now-B.banner.start;if(Tb>1500)B.banner=null;else{ // balão de pergaminho no meio do campo, com a setinha de continuar
    const a=Math.max(0,Math.min(1,Tb/160,(1500-Tb)/220)),t=B.banner.t,hasF=B.banner.f!=null;x.font=FONT(13);
    const w=Math.min(VW-40,Math.max(360,x.measureText(t).width+(hasF?150:96))),h=74,bx=cw/2-w/2,by=VY+VH/2-h/2+(1-a)*10;
    x.save();x.globalAlpha=a;x.fillStyle='rgba(20,12,14,.22)';x.fillRect(VX,VY,VW,VH);lac(x,bx,by,w,h,14);
      x.strokeStyle='rgba(226,168,60,.7)';x.lineWidth=2;rr(x,bx+1,by+1,w-2,h-2,13);x.stroke();
    if(hasF){x.fillStyle='#3b2618';x.fillRect(bx+13,by+8,60,58);x.fillStyle='#d8b878';x.fillRect(bx+14,by+9,58,56);
      smoothDraw(x,fcv[B.banner.f],bx+17,by+11,52,52)} // retrato do líder no poder
    else{x.fillStyle='#3b2618';x.beginPath();x.arc(bx+30,by+h/2,9,0,7);x.fill();x.fillStyle=B.banner.col;
      x.beginPath();x.arc(bx+30,by+h/2,7,0,7);x.fill();x.fillStyle='rgba(255,255,255,.55)';x.fillRect(bx+26,by+h/2-5,3,3)} // gema na cor do aviso
    x.font=FONT(13);x.textAlign='center';x.fillStyle='#f3e7cf';x.fillText(t,bx+w/2+(hasF?34:12),by+h/2-13,w-(hasF?110:70));
    const ay=by+h-22+Math.round(Math.sin(now/150)*2);x.fillStyle='#e2a83c';x.beginPath();x.moveTo(bx+w-30,ay);
      x.lineTo(bx+w-16,ay);x.lineTo(bx+w-23,ay+8);x.fill();x.restore()}}
  if(B.phase)phaseDraw(now);
  x.restore();
  if(B.cut){const T=now-B.cut.start;if(T>1700)B.cut=null;else{ // entrada do líder: campo escurece, faixa diagonal na cor da facção, rosto grande entra pela direita
    const a=Math.min(1,T/200,(1700-T)/250),sl=T<260?1-T/260:T>1450?-(T-1450)/250:0,f=B.cut.f,ch=cvH(),cy=ch/2+20,h0=180,top=cy-h0/2;
    x.save();x.fillStyle=`rgba(12,6,10,${.62*a})`;x.fillRect(0,0,cw,ch);x.globalAlpha=a;
    x.fillStyle='#1a1220';x.beginPath();x.moveTo(-20,top+34);x.lineTo(cw+20,top-6);x.lineTo(cw+20,top+h0+6);
      x.lineTo(-20,top+h0+46);x.fill();
    x.fillStyle=`hsl(${hue(f)},62%,36%)`;x.beginPath();x.moveTo(-20,top+40);x.lineTo(cw+20,top);x.lineTo(cw+20,top+h0);
      x.lineTo(-20,top+h0+40);x.fill();
    x.fillStyle='rgba(255,255,255,.14)';for(let i=0;i<16;i++){const yy=top+16+(i*41)%(h0+10),ln=70+(i*53)%170;
      x.fillRect((i*131+T*1.8)%(cw+260)-260,yy,ln,2)} // linhas de velocidade
    const px_=cw-290+sl*420;x.imageSmoothingEnabled=false;x.fillStyle='#1a1220';x.fillRect(px_-7,cy-132,262,262);
      x.fillStyle='#d8b878';x.fillRect(px_-4,cy-129,256,256);x.drawImage(fcv[f],px_,cy-125,248,248);
    scriptT(x,POW[B.cut.k][0]+'!',56-sl*360,cy-46,58,'left');x.textAlign='left';x.font=FONT(11);x.fillStyle='#f3e7cf';
      x.fillText(S[f][4],62-sl*360,cy+24);
    x.font=FONT(8);x.fillStyle='#e8dcc0';x.fillText(POW[B.cut.k][1],62-sl*360,cy+52,cw-380);x.restore()}}
  {const on=!!(B.clash&&now<B.clash.until);if(on)drawClash(now);if(on!=document.body.classList.contains('clashing'))document.body.classList.toggle('clashing',on)} // na luta, os painéis da tela somem
  if(ent<1){x.fillStyle=`rgba(0,0,0,${1-ent})`;x.fillRect(0,0,cw,cvH())}x.setTransform(1,0,0,1,0,0)}
const ICON=new Map, icon=(type,f,mine,ldr)=>{const k=[type,f,mine,ldr].join(); // sprite como imagem para os painéis
  if(!ICON.has(k))ICON.set(k,sprite({type,ld:ldr,sk:L[f][0]},f,mine,0).toDataURL());return ICON.get(k)};


// ---------- placar no topo: uma faixa por lado com o líder e uma ficha clicável por unidade ----------
function teamBar(sd,X,now){const f=sd?B.was:B.af,mine=sd==B.ps,W=262,L=!sd,al=L?'left':'right',hid=B.kind=='emboscada'&&!mine,col=mine?'#4f8fff':'#e0483a';
  lac(x,X,8,W,96,12);x.fillStyle=col;x.fillRect(X+10,10,W-20,3);
  const su=[B.selU,B.peek].find(u=>u&&u.hp>0&&u.side==sd&&seen(u));
  {/* a ficha da unidade fica no painel lateral; o placar mostra o líder */const px_=L?X+10:X+W-54;x.fillStyle='#140c0e';
    x.fillRect(px_-2,17,48,48);x.fillStyle=mine?'#e2a83c':'#9c7a44';x.fillRect(px_-1,18,46,46);smoothDraw(x,fcv[f],px_,19,44,44);
    const tx=L?X+62:X+W-62;scriptT(x,(mine?'Você · ':'')+(sd?'Defensor':'Atacante'),tx,15,16,al,W-72);
      x.textAlign=al;x.font=FONT(7.5);x.fillStyle='#f3e7cf';x.fillText(S[f][4],tx,36,W-72);
    x.fillStyle='#d9c8a8';x.fillText((hid?'?':total(sd)+(total(sd)==1?' tropa · ':' tropas · ')+alive(sd).length+(alive(sd).length==1?' unidade':' unidades')),tx,50,W-72)}
  const us=B.units.filter(u=>u.side==sd&&(u.j>=0||u.hp>0)),n=us.length,cw_=Math.min(24,Math.floor((W-14)/Math.max(1,n))),y0=70;
  us.forEach((u,k)=>{const cx_=L?X+7+k*cw_:X+W-7-(k+1)*cw_,dead=u.hp<=0,unk=hid&&!seen(u),on=u==B.selU||u==B.peek;
    x.fillStyle=dead?'#241c20':mine?'#1f2f5a':'#4a1e1a';x.fillRect(cx_+1,y0,cw_-2,30);
    if(!dead&&!unk){const sp=sprite(u,f,mine,0),sh=(cw_-2)*72/78;x.save();if(u.done&&mine&&!B.busy)x.globalAlpha=.4;
      if(L)x.drawImage(sp,cx_+1,y0+1,cw_-2,sh);else{x.translate(cx_+cw_-1,0);x.scale(-1,1);x.drawImage(sp,0,y0+1,cw_-2,sh)}x.restore();
      x.fillStyle='#1a1220';x.fillRect(cx_+2,y0+24,cw_-4,5);x.fillStyle=col;x.fillRect(cx_+2,y0+25,(cw_-4)*Math.min(1,u.hp/u.max),3);if(u.ld){x.fillStyle='#ffd23f';x.fillRect(cx_+2,y0+2,4,4)}}
    else if(dead){x.strokeStyle='#8a3a30';x.lineWidth=2;x.beginPath();x.moveTo(cx_+5,y0+6);x.lineTo(cx_+cw_-5,y0+22);x.moveTo(cx_+cw_-5,y0+6);x.lineTo(cx_+5,y0+22);x.stroke()}
    else{x.font=FONT(8);x.textAlign='center';x.fillStyle='#d9c8a8';x.fillText('?',cx_+cw_/2,y0+6)}
    if(on){x.strokeStyle='#ffd23f';x.lineWidth=2;x.strokeRect(cx_+1,y0,cw_-2,30)}
    if(!dead&&!unk)B.hud.push({x:cx_,y:y0,w:cw_,h:30,u})})}
function unitRow(u,X,sd){ /* ficha da unidade escolhida no alto da faixa do lado dela */
  const L=!sd,f=u.side?B.was:B.af,mine=u.side==B.ps,W=262,al=L?'left':'right',ix_=L?X+8:X+W-56;
  x.fillStyle='#2e2a3a';x.fillRect(ix_,16,48,50);x.fillStyle=`hsl(${hue(f)},60%,40%)`;x.fillRect(ix_,62,48,4);
  x.save();if(L)x.drawImage(sprite(u,f,mine,0),ix_,18,48,44);else{x.translate(ix_+48,0);x.scale(-1,1);
    x.drawImage(sprite(u,f,mine,0),0,18,48,44)}x.restore();
  const tx=L?X+62:X+W-62,bw=W-74,bx=L?tx:tx-bw;scriptT(x,nmOf(u)+(u.ld?' ★':''),tx,14,15,al,bw);
  x.fillStyle='#1a1220';x.fillRect(bx-1,35,bw+2,12);x.fillStyle='#5a2a22';x.fillRect(bx,36,bw,10);x.fillStyle=mine?'#6f9fff':'#e0583f';
    x.fillRect(bx,36,bw*u.hp/u.max,10);
  x.font=FONT(6.5);x.fillStyle='#fff';x.textAlign='center';x.fillText(`${u.hp}/${u.max}`,bx+bw/2,34.5);
  x.textAlign=al;x.font=FONT(7);x.fillStyle='#f3e7cf';x.fillText(`Anda ${mvOf(u)} · Alcance ${rgOf(u)}${u.lv?' · nível '+u.lv:''}${u.done&&mine?' · já agiu':''}`,tx,50,bw)}
function skull(X,Y,k=2){const P=['.#####.','#######','#..#..#','#######','.##.##.','.#.#.#.'];
  [['#1a1220',1],['#1a1220',-1],['#f3e7cf',0]].forEach(([c,o])=>{x.fillStyle=c;P.forEach((r,j)=>[...r].forEach((ch,i)=>{if(ch=='#')x.fillRect(X+i*k+o,Y+j*k+Math.abs(o),k,k)}))})}
function foreChip(s,t){ /* prévia colada no alvo: quanto tira, vida antes → depois, caveira se derruba e o revide */
  const d0=Math.min(t.hp,Math.max(1,Math.round(est(s,t)))),left=t.hp-d0,d1=left>0&&t.type!='art'&&dist(s,t)<=rgOf(t)?Math.min(s.hp,Math.max(1,Math.round(est({...t,hp:left},s,true)))):0,
    kill=left<=0,pct=Math.round(d0/t.hp*100),fs=s.side?B.was:B.af,ft=t.side?B.was:B.af,[sx,sy]=toScreen(t.x*CS+CS/2,t.y*CS,cellE(t.x,t.y)),w=200,h=d1?78:54;
  let bx=Math.max(VX+4,Math.min(VX+VW-w-4,sx-w/2)),by=sy-h-40,below=by<VY+4;if(below)by=toScreen(0,(t.y+1)*CS,cellE(t.x,t.y))[1]+10;
  lac(x,bx,by,w,h,10);x.fillStyle='#140c0e';const tx_=Math.max(bx+14,Math.min(bx+w-14,sx));x.beginPath();
    if(below){x.moveTo(tx_-9,by+1);x.lineTo(tx_+9,by+1);x.lineTo(tx_,by-9)}else{x.moveTo(tx_-9,by+h-1);x.lineTo(tx_+9,by+h-1);
    x.lineTo(tx_,by+h+9)}x.fill();
  x.fillStyle='#2e2a3a';x.fillRect(bx+6,by+6,42,42);x.save();x.translate(bx+48,0);x.scale(-1,1);x.drawImage(sprite(t,ft,t.side==B.ps,0),0,by+8,42,39);
    x.restore();
  x.textAlign='left';x.lineJoin='round';x.font=FONT(14);const big=kill?'ABATE':`-${pct}%`;x.lineWidth=6;
    x.strokeStyle='#1a1220';x.strokeText(big,bx+56,by+7);x.fillStyle=kill?'#ff6a3c':'#ffd23f';x.fillText(big,bx+56,by+7);
  {const ag=angleOf(s,t),tags=[...(beats(s,t)?['vantagem']:[]),...(ag!='frente'?[ag=='retaguarda'?'pelas costas +30%':'flanco +15%']:[]),...(t.flee?['em fuga +30%']:[])];
    /* de onde vem o golpe */
    if(kill)skull(bx+w-24,by+9);x.font=FONT(6.5);x.fillStyle='#8fe88a';x.textAlign='right';tags.slice(0,2).forEach((tg,k)=>x.fillText(tg,bx+w-(kill?30:8),by+6+k*11));
      x.textAlign='left'}
  x.font=FONT(8);x.fillStyle='#f3e7cf';x.fillText(`${nmOf(t)}  ${t.hp} → `,bx+56,by+30,w-90);const lw=Math.min(w-90,x.measureText(`${nmOf(t)}  ${t.hp} → `).width);
    x.fillStyle=kill?'#ff6a3c':'#ffb3a6';x.fillText(''+left,bx+56+lw,by+30);
  if(d1){x.fillStyle='rgba(255,255,255,.15)';x.fillRect(bx+8,by+52,w-16,1);x.drawImage(sprite(s,fs,s.side==B.ps,0),bx+8,by+54,22,20);
    x.font=FONT(7.5);x.fillStyle='#d9c8a8';x.fillText(`Revide −${d1}: você ${s.hp} → `,bx+34,by+57,w-60);
      const rw=Math.min(w-60,x.measureText(`Revide −${d1}: você ${s.hp} → `).width);x.fillStyle=s.hp-d1<=0?'#ff6a3c':'#ffb3a6';
      x.fillText(''+(s.hp-d1),bx+34+rw,by+57)}}
const SNDI=new Image();
function speedBtns(){ /* velocidade do turno inimigo, pular e som: botões em relevo como o resto da interface */
  const items=[[1,{spd:1}],[2,{spd:2}],[3,{spd:4}],...(B.busy&&!B.auto?[['Pular',{skip:1}]]:[]),['snd',{snd:1}]],H=30,Y=106,wOf=t=>t=='snd'?36:typeof t=='number'?22+t*9:62,
    tw=items.reduce((a,[t])=>a+wOf(t)+6,0)-6;let X=Math.round(cvW()/2-tw/2+52);const X0=X;
  x.save();x.textAlign='center';x.textBaseline='middle';x.imageSmoothingEnabled=false;if(!SNDI.src)SNDI.src=pxIcon('spk');
  for(const[t,a]of items){const w=wOf(t),on=a.spd==bFast,mute=a.snd&&!CFG.vol,top=a.skip?['#e0604c','#8e2219']:on?['#f2cf6a','#a8731e']:['#56658e','#1f2740']; /* azul do tema; o ativo, dourado */
    x.fillStyle='#141a2b';rr(x,X,Y+3,w,H,8);x.fill();x.fillStyle='#d8bb78';rr(x,X,Y,w,H,8);x.fill(); /* contorno dourado e base em relevo */
    const g=x.createLinearGradient(0,Y,0,Y+H);g.addColorStop(0,top[0]);g.addColorStop(1,top[1]);x.fillStyle=g;
      rr(x,X+2,Y+2,w-4,H-4,6);x.fill();x.fillStyle='rgba(255,255,255,.22)';x.fillRect(X+6,Y+3,w-12,2);
    x.fillStyle=on?'#2a1a08':a.skip?'#fff6d8':'#f3ead4';
    if(typeof t=='number')for(let k=0;k<t;k++){const tx=X+w/2-t*4.5+k*9;x.beginPath();x.moveTo(tx,Y+9);
      x.lineTo(tx+9,Y+15);x.lineTo(tx,Y+21);x.closePath();x.fill()} /* setas de avanço: x1, x2, x4 */
    else if(t=='snd'){if(SNDI.complete)x.drawImage(SNDI,X+w/2-10,Y+5,20,20);if(mute){x.strokeStyle='#ff3b30';
      x.lineWidth=3;x.beginPath();x.moveTo(X+8,Y+H-8);x.lineTo(X+w-8,Y+8);x.stroke()}}
    else{x.font='400 15px "Lilita One",sans-serif';x.fillText(t,X+w/2,Y+H/2+1)}
    B.hud.push({x:X,y:Y,w,h:H,...a});X+=w+6}
  x.textAlign='right';x.font='400 14px "Lilita One","Alegreya Sans",sans-serif';x.lineJoin='round';x.lineWidth=4;
    x.strokeStyle='#2a160d';x.strokeText('Turno inimigo',X0-8,Y+H/2);x.fillStyle='#fff3cf';x.fillText('Turno inimigo',X0-8,Y+H/2);
    x.restore()}
let miniOn=true;
function miniDraw(){const mm=B.bg.mini,k=Math.min(150/GW,96/GH),w=GW*k,h=GH*k,X=VX+VW-w-(VX?8:20),Y=VX?VY+VH-h-8:118,c=B.cam; // minimapa no alto, à direita: embaixo ficam os comandos
  /* minimapa: terreno, unidades, objetivos e o quadro da câmera */
  x.fillStyle='rgba(20,12,14,.85)';x.fillRect(X-4,Y-4,w+8,h+8);x.imageSmoothingEnabled=false;x.globalAlpha=.9;
    x.drawImage(mm,X,Y,w,h);x.globalAlpha=1;
  (B.goals||[]).forEach(([gx,gy])=>{x.fillStyle='#ffd23f';x.fillRect(X+gx*k-1,Y+gy*k-1,k+2,k+2)});
  B.units.forEach(u=>{if(u.hp<=0||!seen(u))return;x.fillStyle='#1a1220';x.fillRect(X+u.x*k+k/2-3,Y+u.y*k+k/2-3,6,6);x.fillStyle=u.side==B.ps?'#6fb0ff':'#ff5a48';x.fillRect(X+u.x*k+k/2-2,Y+u.y*k+k/2-2,4,4)});
  {const cr=[[VX,VY],[VX+VW,VY],[VX+VW,VY+VH],[VX,VY+VH]].map(([sx,sy])=>{const[wx,wy]=unP(c.x+(sx-VX)/c.z,c.y+(sy-VY)/c.z);return[X+wx/CS*k,Y+wy/CS*k]});
    x.save();x.beginPath();x.rect(X,Y,w,h);x.clip();x.strokeStyle='#fff';x.lineWidth=1.5;x.beginPath();cr.forEach((p,i)=>i?x.lineTo(...p):x.moveTo(...p));x.closePath();x.stroke();x.restore()}
  B.hud.push({x:X,y:Y,w,h,mini:1})}
function phaseDraw(now){const P=B.phase,T=now-P.start,D=1300,cw=cvW();if(T>D){B.phase=null;return} /* faixa de fase: entra pela esquerda, para, sai pela direita */
  const e=t=>1-Math.pow(1-t,3),inn=Math.min(1,T/220),out=T>D-280?(T-D+280)/280:0,off=(1-e(inn))*-cw+e(out)*cw,cy=VY+VH/2,h=92;
  x.save();x.fillStyle=`rgba(10,6,12,${.4*inn*(1-out)})`;x.fillRect(VX,VY,VW,VH);x.translate(off,0);
  x.fillStyle='#1a1220';x.beginPath();x.moveTo(-60,cy-h/2+8);x.lineTo(cw+60,cy-h/2-12);x.lineTo(cw+60,cy+h/2-4);
    x.lineTo(-60,cy+h/2+16);x.fill();
  x.fillStyle=P.mine?'#2f5fc0':'#b0362a';x.beginPath();x.moveTo(-60,cy-h/2+14);x.lineTo(cw+60,cy-h/2-6);
    x.lineTo(cw+60,cy+h/2-10);x.lineTo(-60,cy+h/2+10);x.fill();
  x.fillStyle='rgba(255,255,255,.16)';for(let i=0;i<14;i++){const yy=cy-h/2+12+(i*29)%(h-16),ln=60+(i*53)%160;
    x.fillRect((i*131+T*2.2)%(cw+240)-240,yy,ln,2)}
  scriptT(x,P.t,cw/2,cy-36,46,'center');x.font=FONT(8.5);x.textAlign='center';x.fillStyle='#f3e7cf';x.fillText(P.sub,cw/2,cy+20);
    x.restore()}
function cardAimDraw(now){const c=CARDS[B.cardDrag.id],p=(Math.sin(now/180)+1)/2,foe=c[3]=='foe',h=B.cardDrag.cell;
  /* carta sendo arrastada: alvos possíveis acesos */
  (foe?alive(1-B.ps).filter(seen):alive(B.ps)).forEach(u=>{x.save();gndAt(u.x,u.y);x.strokeStyle=foe?`rgba(255,120,40,${.5+.5*p})`:`rgba(120,200,255,${.5+.5*p})`;x.lineWidth=3;x.strokeRect(u.x*CS+2,u.y*CS+2,CS-4,CS-4);x.restore()});
  if(h&&h[0]>=0){x.save();gndAt(h[0],h[1]);x.fillStyle='rgba(255,214,90,.28)';x.fillRect(h[0]*CS,h[1]*CS,CS,CS);x.restore()}}
const gndAt=(gx,gy)=>{x.setTransform(B.cm);x.translate(0,-cellE(gx,gy));x.transform(IA,IB,-IA,IB,GH*CS*IA,ITOP)}; // chão da casa na altura dela
