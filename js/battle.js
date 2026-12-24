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
    cam:{x:0,y:0,z:1,tx:0,ty:0,tz:1},form:fmOn(ps?was:af)};
  fit(); // o canvas volta à resolução da batalha antes de qualquer conta de câmera (o mapa usa a da tela retina)
  const OFF=[0,1,-1,2,-2,3,-3,4,-4,5,-5,6]; // da linha do meio para fora
  const side=(sd,tot)=>{const k=kOf(tot),f=sd?was:af,st=sd?to:from,E=ELITE[S[st][0]],TY=['inf','cav','ati','inf','cav','art','inf','ati','cav','inf','ati','art'],rb=RU[BOF[st]];
    if(rb)TY[rb[0]]=rb[1];
    for(let j=0;j<k;j++){const hp=Math.floor(tot/k)+(j<tot%k?1:0),back=UT[TY[j]][2]>1||!j?1:0, // atiradores, canhões e o comandante ficam uma coluna atrás
      u={side:sd,type:TY[j],el:E&&E[1]==CL(TY[j])?E:null,x:sd?GW-1-a0+back:a0-back,y:Math.max(0,Math.min(GH-1,(GH>>1)+OFF[j])),
        j,lv:lvl(xp[st][j]||0),mor:Math.min(100,85+5*lvl(xp[st][j]||0)+(!j?15:0)),hits:0,hp,hp0:hp,max:hp,moved:false,done:false,ld:!j,sk:j?'LTBDT'[(f+j)%5]:L[f][0],ph:j*.37};
      [u.x,u.y]=freeNear(u.x,u.y,true)||[u.x,u.y];B.units.push(u)}};
  side(0,n);side(1,troops[to]);
  if(B.form=='missa')B.units.forEach(u=>{if(u.side==ps)u.mor=Math.min(100,u.mor+20)});if(B.form=='fogo')B.units.forEach(u=>{if(u.side!=ps)u.hp=u.hp0=u.max=Math.max(1,Math.round(u.hp*.85))}); // formação do quartel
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
  setTimeout(clashWarm,900);
  const b0=B;setTimeout(()=>{if(B===b0)camTo(ps?GW-1-a0:a0,GH>>1,zDef())},1300); /* no celular, casas maiores para o dedo */let lf=0;
    (function loop(t){if(B!==b0)return;requestAnimationFrame(loop);if(document.hidden||t-lf<1000/[15,40,60][CFG.q]-2)return;lf=t;drawBattle()})(performance.now())};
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
function burnBridge(u,[bx,by]){noSnap();B.T[by][bx]='w';B.dfc=null;rebake(bx,by);u.moved=u.done=true;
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
  if(!g.hp){B.T[g.y][g.x]='R';B.dfc=null;B.brk.delete(g.x+','+g.y);rebake(g.x,g.y);banner(g.t=='D'?'O portão caiu!':'A muralha cedeu: brecha aberta!','#ff8a1e');
    for(let k=0;k<4;k++)puff(OX+g.x*CS+CS/2,OY+g.y*CS+CS/2,'rgba(214,190,140,A)',16,130)}}
const ladderSpot=u=>u.side==0&&B.kind=='cerco'&&CL(u.type)=='inf'&&u.type!='ati'?N4(u).find(([a,b])=>B.T[b]?.[a]=='W'):null; // infantaria encostada na muralha
const ladderNear=u=>u.side==1&&B.kind=='cerco'?N4(u).find(([a,b])=>B.T[b]?.[a]=='L'&&!B.units.some(v=>v.hp>0&&v.x==a&&v.y==b)):null; // defensor ao lado de escada vazia
function placeLadder(u,[lx,ly]){noSnap();B.T[ly][lx]='L';B.dfc=null;B.brk.delete(lx+','+ly);u.moved=u.done=true;
  rebake(lx,ly);banner('Escada na muralha!','#e2a83c');sfx.hit();
  puff(OX+lx*CS+CS/2,OY+ly*CS+CS/2,'rgba(214,190,140,A)',10,90)}
function dropLadder(u,[lx,ly]){noSnap();const m=8+4*fort[B.to];B.T[ly][lx]='W';B.dfc=null;B.brk.set(lx+','+ly,{x:lx,y:ly,t:'W',hp:Math.ceil(m/2),max:m});
  u.moved=u.done=true;rebake(lx,ly);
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
const sleep=ms=>new Promise(r=>setTimeout(r,ms)), clashLeft=()=>B&&B.clash?Math.max(0,B.clash.until-Date.now()):0,
  clashOver=async()=>{while(clashLeft())await sleep(Math.min(100,clashLeft()))}; // espera a cena acabar, mesmo se o jogador a encurtar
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
  if(crit&&!quick()){B.punch={x:t.x,y:t.y,start:now};B.shakeA=14;B.pops.push({x:t.x,y:t.y-.5,txt:'Crítico!',until:now+1000,big:1})} /* golpe crítico: zoom rápido e tremor forte */a.hits++;
    a.atkT=t.hurtT=Date.now();(B.rings=B.rings||[]).push({x:t.x,y:t.y,start:Date.now()});
  a.lunge={dx:Math.sign(t.x-a.x),dy:Math.sign(t.y-a.y),until:Date.now()+180};t.flash=Date.now()+220;
  B.pops.push({x:t.x,y:t.y,txt:'-'+d,until:Date.now()+800,big:crit});if(!CFG.clash||quick())sfx.strike(a.type,dist(a,t)>1); /* com a cena ligada, o som sai na hora do golpe (js/clash.js) */
  B.fxs.push({a:[a.x,a.y],t:[t.x,t.y],shot:dist(a,t)>1,start:Date.now()});puff(OX+t.x*CS+CS/2,OY+t.y*CS+CS/2-6,'rgba(255,230,120,A)',8,150);
    if(t.hp<=0)puff(OX+t.x*CS+CS/2,OY+t.y*CS+CS-10,'rgba(214,190,140,A)',10,60);if(t.hp<=0&&t.ld)banner(`O comandante de ${S[t.side?B.was:B.af][4]} caiu!`,t.side==B.ps?'#d0452f':'#e2a83c');
    B.shake=Date.now()+(crit?320:160);if(!crit)B.shakeA=8;if(t.hp<=0)t.dead=Date.now()+200;
  const ang=back?'frente':angleOf(a,t);if(a.side==B.ps){const c=B.ct=B.ct||{fl:0,re:0,cr:0};c.cr+=crit;c.fl+=ang=='flanco';c.re+=ang=='retaguarda'}
  if(!back&&ang!='frente'&&a.side==B.ps)coach('bflank','Flanco e retaguarda: atacar pelo lado dá +15% de dano e pelas costas +30%, e a moral do alvo cai mais. A ponta da seta da unidade mostra para onde ela está virada.');
    if(!back&&ang!='frente'&&!quick())B.pops.push({x:t.x,y:t.y-.35,txt:ang=='retaguarda'?'Pelas costas!':'Flanco!',until:now+900});
  shake(t,Math.round(d/Math.max(1,t.max)*85)+8+(ang=='retaguarda'?18:ang=='flanco'?8:0));if(t.hp<=0)B.units.forEach(v=>{if(v.hp>0&&v.side==t.side&&(t.ld||dist(v,t)<=2))shake(v,t.ld?40:15)});
  if(back)return d;
  a.done=true;const d1=t.hp>0&&!t.flee&&t.type!='art'&&dist(a,t)<=rgOf(t)?hit(t,a,true):0;
  if(CFG.clash&&!quick()){const dur=CLASH*(d1>0?1:CLONE)/(B.busy?bFast**.38:1);B.clash={a,t,ha0,ht0,d0:d,d1,crit,ang,shot:dist(a,t)>1,start:Date.now(),until:Date.now()+dur,dur}}}
async function aiSide(sd,ms){
  const b0=B,ldr=B.units.find(u=>u.side==sd&&u.ld),pk=S[sd?B.was:B.af][5],press=()=>B.round>=4||ldr.hp<ldr.max/2||(B.round>=2&&total(sd)<total(1-sd)),wait=async()=>{await clashOver();await sleep(!B||quick()?0:ms*SPD[CFG.speed]/bFast)};
  if(!B.pw[sd]&&sd!=B.ps&&pk!='gold'&&press()){usePower(sd);await sleep(quick()?60:1750/bFast);if(B!==b0)return}
  if(!B.rl[sd]&&sd!=B.ps&&(B.round>=3||ldr.hp<ldr.max/2||(B.round>=2&&total(sd)<total(1-sd)))){B.rl[sd]=B.round; // a IA usa o brado quando aperta
    B.pops.push({x:ldr.x,y:ldr.y,txt:'Brado!',until:Date.now()+1100});sfx.win();await sleep(quick()?0:500/bFast);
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
  await clashOver();if(B!==b0)return;await sleep(Math.max((B.lock||0)-Date.now(),0)+150);if(B!==b0)return;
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
  if(wonP&&!ld(1-ps)){gold[me]+=10;bCap=e;R.cap=1;hq.pris=[...(hq.pris||[]).filter(q=>q.f!=e),{f:e,t:turn}]} // general inimigo preso: resgate
  if(!ld(ps)){R.paid=Math.min(gold[me],8);gold[me]-=R.paid}
  if(won){xp[to]=[...xp[from]];for(let j=0;j<12;j++){const p=perk[from+'-'+j];if(p)perk[to+'-'+j]=[...p]}}
  if(won){burn[to]=turn;if(ps)lastLoss=turn;fort[to]=0;owner[to]=af;troops[to]=Math.max(1,a)}else{troops[to]=Math.max(1,d);
    troops[from]+=a}
  if(ps)say(won?`${S[af][4]} tomou ${S[to][0]} de você!`:`Você repeliu ${S[af][4]} em ${S[to][0]}`);
  else{say(won?`Você conquistou ${S[to][1]} de ${S[was][4]}`:a?`Recuo em ${S[to][1]}`:`Derrota em ${S[to][1]}`);
    if(won&&frontUse()){moved.delete(from);moved.delete(to)}else moved.add(from).add(to)}
  achBattle(R);sel=to;B=null;check();tacOn=1;onFight(af,was,to,won);tacOn=0;
  setTimeout(()=>{if(!over&&!B){if($('screen').hidden)showBRes(R);else resQ=R}},1300); // se outra janela abriu (acontecimento, mensageiro), o resultado espera ela fechar // depois do painel de confronto
  ps?nextRaid():ui()}
let lastRes=null,resQ=null;
const winOf=i=>leadOf(i)?.replace('/lead/','/win/')||null; // o líder comemorando
function resScr(win,h,cls=''){const im=win?winOf(me):leadOf(me);scr(`${im?`<div class="rhero${win?'':' lost'}" style="--h:${Math.round(hue(me)%360)}"><img src="${im}" alt="${esc(S[me][4])}"></div>`:''}<div class="rmain">${h}</div>`);$('card').classList.add('res',...(cls?[cls]:[]))} // resultado: o líder ocupa a esquerda inteira e sai por cima da moldura
function showBRes(R){lastRes=R; /* resultado: estrelas e placar à esquerda; melhorias dos regimentos à direita, como ficha de evolução */
  const st=R.stars||0,PIC={mov:'boot',def:'shield',rev:'swords'},why=R.win?['','vitória','boa vitória: poucas perdas ou rapidez','vitória perfeita: poucas perdas e rapidez'][st]:'derrota não dá estrelas';
  const L_=`<div class="brl">${starsH(st,!R.seen)}<p class="c">${KIND[R.kind][0]} de ${S[R.to][1]} · ${why}</p>
    <div class="vsr"><figure class="me"><img src="${face[me]}" alt=""><b>Você</b><span>−${R.l0}</span><small>suas perdas</small></figure><em>×</em>
      <figure class="them"><img src="${face[R.e]}" alt=""><b>${S[R.e][4]}</b><span>−${R.l1}</span><small>perdas do rival</small></figure></div></div>`,
    CH_=`<div class="chips c">${R.vg?`<span>${I('coin')}Vilas tomadas +${R.vg} ouro</span>`:''}${R.best?`<span>${I('star')}Destaque: ${R.best}</span>`:''}${R.lv.map(l=>`<span>${I('up')}${l}</span>`).join('')}</div>`,
    SP_=R.card?`<div class="spoil"><h3>Espólio da batalha</h3>${cardHTML(R.card,'mini2')}</div>`:'',
    CAP=`${R.cap?`<div class="box safe"><b>${I('check')}${S[R.e][4]} foi capturado</b><p>Resgate de 10 ouro recebido.</p><button data-s="bfree">Libertar e firmar pacto<small>devolve os 10 ouro · pacto de 4 turnos</small></button>${R.conv?'':`<button data-s="bconv">Convidar a mudar de lado<small>~${Math.round(Math.min(.95,Math.max(.05,.3+gs(me)[2]/300-(strength(R.e)>strength(me)?.15:0)))*100)}% de chance · traz um ${TW1} vizinho</small></button>`}</div>`:''}
    ${R.paid!=null?`<div class="box threat"><b>${I('warn')}Seu comandante foi capturado</b><p>Resgate pago: ${R.paid} ouro.</p></div>`:''}`,
    R_=R.perks.length||R.cap||R.paid!=null?`<div class="brr">${R.perks.length?`<h3>Melhoria de regimento</h3><p class="hint">Escolha uma melhoria para cada regimento que subiu de nível.</p>${R.perks.map((p,k)=>{const lv=lvl(xp[p.st]?.[p.j]||0);
      return`<div class="upg"><figure><img src="${icon(p.type||'inf',me,true,false)}" alt=""><figcaption>${p.n}</figcaption><span class="lvp" aria-label="nível ${lv}">${[1,2,3].map(q=>`<i class="${q<=lv?'on':''}"></i>`).join('')}</span></figure>
        <div class="upo">${PERKS.map(([id,nm,d])=>{const on=perk[p.st+'-'+p.j]?.includes(id);return`<button data-s="perk-${k}-${id}" class="${on?'on':''}" ${on?'disabled':''} data-help="${d}"><span class="sq">${I(PIC[id])}</span><b>${nm}</b><small>${d}</small></button>`}).join('')}</div></div>`}).join('')}`:''}${CAP}</div>`:'';
  resScr(R.win,`<h2 class="big${R.win?'':' lost'}">${R.win?'Vitória':'Derrota'}</h2>${L_}${SP_&&!R_?'':CH_}${SP_||R_?`<div class="bres${SP_&&R_?' two':''}${SP_&&!R_?' solo':''}">${SP_}${R_||CH_}</div>`:''}<div class="bresf"><button data-s="close" class="end">Continuar</button></div>`);
  if(!R.seen&&!CFG.calm)for(let k=0;k<st;k++)setTimeout(()=>sfx.coin(k*3),380+k*220);R.seen=1}
function hudAt(e){const[px,py]=bPt(e);return(B.hud||[]).find(a=>px>=a.x&&py>=a.y&&px<a.x+a.w&&py<a.y+a.h)}
function hudAct(h,e){ /* fichas do placar, botões de velocidade e minimapa */
  if(h.mini){const[px,py]=bPt(e);camTo((px-h.x)/h.w*GW-.5,(py-h.y)/h.h*GH-.5);return}
  const u=h.u;if(!u||u.hp<=0)return;camTo(u.x,u.y);if(B.busy||B.prep)return;
  if(u.side==B.ps&&!u.done){B.selU=u;B.peek=null;sfx.sel();closeCmd()}else if(u.side!=B.ps&&seen(u)){B.selU=null;
    B.peek=u;sfx.sel()}ui()}
function bClick(e){
  if(clashSkip())return;
  const hh=hudAt(e);if(hh)return hudAct(hh,e);
  if(B.busy||clashLeft()||B.lock>Date.now())return;
  const[gx,gy]=bCell(e),b0=B;let R;
  if(B.prep){const pu=B.units.find(v=>v.hp>0&&v.x==gx&&v.y==gy),ps0=B.selU; /* preparação: troca de lugar ou leva para uma casa da zona */
    if(pu&&pu.side==B.ps){if(ps0&&ps0!==pu){const ax=ps0.x,ay=ps0.y;ps0.x=pu.x;ps0.y=pu.y;pu.x=ax;pu.y=ay;
      B.selU=null;sfx.move()}else{B.selU=pu==ps0?null:pu;sfx.sel()}}
    else if(ps0&&!pu&&gx>=0&&gy>=0&&gx<GW&&gy<GH&&inZone([gx,gy])&&pass(gx,gy,ps0)){ps0.x=gx;ps0.y=gy;
      B.selU=null;sfx.move()}
    return ui()}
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
  if(bOver()){B.busy=true;clashOver().then(()=>setTimeout(()=>B===b0&&bFinish(),700))}
  else if(alive(B.ps).every(v=>v.done))return bEnd(); // todas as unidades agiram: a rodada passa sozinha para o inimigo
  ui()}
const ICON=new Map, icon=(type,f,mine,ldr)=>{const k=[type,f,mine,ldr].join(); // sprite como imagem para os painéis
  if(!ICON.has(k))ICON.set(k,sprite({type,ld:ldr,sk:L[f][0]},f,mine,0).toDataURL());return ICON.get(k)};


function phaseDraw(now){const P=B.phase,T=now-P.start,D=1300,cw=cvW();if(T>D){B.phase=null;return} /* faixa de fase: entra pela esquerda, para, sai pela direita */
  const e=t=>1-Math.pow(1-t,3),inn=Math.min(1,T/220),out=T>D-280?(T-D+280)/280:0,off=(1-e(inn))*-cw+e(out)*cw,cy=VY+VH/2,h=92;
  x.save();x.fillStyle=`rgba(10,6,12,${.4*inn*(1-out)})`;x.fillRect(VX,VY,VW,VH);x.translate(off,0);
  x.fillStyle='#e8dcc0';x.beginPath();x.moveTo(-60,cy-h/2+8);x.lineTo(cw+60,cy-h/2-12);x.lineTo(cw+60,cy+h/2-4);
    x.lineTo(-60,cy+h/2+16);x.fill();
  x.fillStyle=P.mine?'#1d5a86':'#8e2f25';x.beginPath();x.moveTo(-60,cy-h/2+14);x.lineTo(cw+60,cy-h/2-6);
    x.lineTo(cw+60,cy+h/2-10);x.lineTo(-60,cy+h/2+10);x.fill();
  x.fillStyle='rgba(255,255,255,.08)';for(let i=0;i<14;i++){const yy=cy-h/2+12+(i*29)%(h-16),ln=60+(i*53)%160;
    x.fillRect((i*131+T*2.2)%(cw+240)-240,yy,ln,2)}
  scriptT(x,P.t,cw/2,cy-36,46,'center');x.font=FONT(8.5);x.textAlign='center';x.fillStyle='#f3e7cf';x.fillText(P.sub,cw/2,cy+20);
    x.restore()}
