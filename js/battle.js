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
  if(wonP&&!ld(1-ps)){gold[me]+=10;bCap=e;R.cap=1;hq.pris=[...(hq.pris||[]).filter(q=>q.f!=e),{f:e,t:turn}]} // general inimigo preso: resgate
  if(!ld(ps)){R.paid=Math.min(gold[me],8);gold[me]-=R.paid}
  if(won){xp[to]=[...xp[from]];for(let j=0;j<12;j++){const p=perk[from+'-'+j];if(p)perk[to+'-'+j]=[...p]}}
  if(won){burn[to]=turn;if(ps)lastLoss=turn;fort[to]=0;owner[to]=af;troops[to]=Math.max(1,a)}else{troops[to]=Math.max(1,d);
    troops[from]+=a}
  if(ps)say(won?`${S[af][4]} tomou ${S[to][0]} de você!`:`Você repeliu ${S[af][4]} em ${S[to][0]}`);
  else{say(won?`Você conquistou ${S[to][1]} de ${S[was][4]}`:a?`Recuo em ${S[to][1]}`:`Derrota em ${S[to][1]}`);
    if(won&&frontUse()){moved.delete(from);moved.delete(to)}else moved.add(from).add(to)}
  sel=to;B=null;check();tacOn=1;onFight(af,was,to,won);tacOn=0;
  setTimeout(()=>{if(!over&&!B){if($('screen').hidden)showBRes(R);else resQ=R}},1300); // se outra janela abriu (acontecimento, mensageiro), o resultado espera ela fechar // depois do painel de confronto
  ps?nextRaid():ui()}
let lastRes=null,resQ=null;
function showBRes(R){lastRes=R; /* resultado: estrelas e placar à esquerda; melhorias dos regimentos à direita, como ficha de evolução */
  const st=R.stars||0,PIC={mov:'boot',def:'shield',rev:'swords'},why=R.win?['','vitória','boa vitória: poucas perdas ou rapidez','vitória perfeita: poucas perdas e rapidez'][st]:'derrota não dá estrelas';
  const hero=leadOf(me),L_=`<div class="brl${hero?' hashero':''}">${hero?`<img class="bhero${R.win?'':' lost'}" src="${hero}" alt="${esc(S[me][4])}">`:''}<div class="brc">${starsH(st,!R.seen)}<p class="c">${KIND[R.kind][0]} de ${S[R.to][1]} · ${why}</p>
    <div class="vsr"><figure class="me"><img src="${face[me]}" alt=""><b>Você</b><span>−${R.l0}</span><small>suas perdas</small></figure><em>×</em>
      <figure class="them"><img src="${face[R.e]}" alt=""><b>${S[R.e][4]}</b><span>−${R.l1}</span><small>perdas do rival</small></figure></div>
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
function hudAt(e){const[px,py]=bPt(e);return(B.hud||[]).find(a=>px>=a.x&&py>=a.y&&px<a.x+a.w&&py<a.y+a.h)}
function hudAct(h,e){ /* fichas do placar, botões de velocidade e minimapa */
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
const ICON=new Map, icon=(type,f,mine,ldr)=>{const k=[type,f,mine,ldr].join(); // sprite como imagem para os painéis
  if(!ICON.has(k))ICON.set(k,sprite({type,ld:ldr,sk:L[f][0]},f,mine,0).toDataURL());return ICON.get(k)};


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
