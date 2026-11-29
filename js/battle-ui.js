// Interface da batalha: o campo usa somente a área livre entre o placar e os controles.
function battleHeader(){
  const side=sd=>{const f=sd?B.was:B.af,mine=sd==B.ps,hidden=B.kind=='emboscada'&&!mine;
    return `<div class="battle-side ${mine?'mine':'foe'}"><img src="${face[f]}" alt=""><div><small>${mine?'Você':'Inimigo'} · ${sd?'Defensor':'Atacante'}</small><b>${S[f][4]}</b><span>${hidden?'?':total(sd)} tropas · ${hidden?'?':alive(sd).length} unidades</span></div></div>`};
  $('hud').innerHTML=`<div id="battleHeader">${side(B.ps)}<div class="battle-phase"><b id="battlePhase" role="status" aria-live="polite"></b><span>${S[B.to][1]} · <span id="battleRound"></span></span><small id="battleGoal"></small></div>${side(1-B.ps)}</div>`;
  battleResize.disconnect();battleResize.observe($('battleHeader'));battleResize.observe(document.querySelector('aside'));
  syncBattleHeader();
}
function syncBattleHeader(){
  if(!B||!$('battleHeader'))return;
  const phase=B.prep?'Preparação':B.auto?'Batalha automática':B.busy?'Fase inimiga':'Sua fase';
  const goal=B.kind=='cerco'?(B.ps?'Proteja a praça':breached()?'Ocupe a praça':'Abra caminho até a praça'):
    B.goals&&!B.taken?OBJ[B.obj][B.ps?2:1]+(!B.ps?' ou derrote o comandante':''):
    B.ps?'Resista até a última rodada':'Derrote o comandante inimigo';
  const set=(id,t)=>{const el=$(id),v=tr(t);if(el.textContent!==v)el.textContent=v};
  set('battlePhase',phase);set('battleRound',`Rodada ${Math.min(B.round,MAXR)} de ${MAXR}`);set('battleGoal',goal);
  document.querySelectorAll('#battleHeader .battle-side').forEach((el,i)=>{const sd=i?1-B.ps:B.ps,hid=B.kind=='emboscada'&&sd!=B.ps,t=tr(`${hid?'?':total(sd)} tropas · ${hid?'?':alive(sd).length} unidades`);if(el.querySelector('span').textContent!==t)el.querySelector('span').textContent=t});
}
function battleLayout(){
  if(!B||!$('battleHeader'))return;
  const h=$('battleHeader').getBoundingClientRect(),p=document.querySelector('aside').getBoundingClientRect(),sx=cv.width/innerWidth,sy=cv.height/innerHeight;
  const dockRight=innerWidth>900||(innerWidth>innerHeight&&innerHeight<=540);
  const left=8,top=h.bottom+8,right=dockRight?p.left-10:innerWidth-8,bottom=dockRight?innerHeight-(innerWidth>900?48:8):p.top-8;
  const next=[left*sx,top*sy,Math.max(80,right-left)*sx,Math.max(80,bottom-top)*sy];
  if(next.some((n,i)=>Math.abs(n-[VX,VY,VW,VH][i])>.5)){
    [VX,VY,VW,VH]=next;camClamp(B.cam);
  }
  document.body.style.setProperty('--battle-top',`${h.bottom+8}px`);
  document.body.style.setProperty('--battle-field-width',`${Math.max(80,right-left)}px`);
}
// Observa também mudanças de fonte/idioma e de altura do painel, sem medir a cada quadro.
const battleResize=new ResizeObserver(()=>battleLayout());


function formationReset(){
  if(!B?.prep||B.busy)return;
  for(const {u,x,y} of B.formation)Object.assign(u,{x,y});
  B.selU=null;ui();camTo(B.ps?GW-1-A0():A0(),GH/2);
}
function formationAuto(){
  if(!B?.prep||B.busy)return;
  // Começa de uma formação válida; trocar apenas se ambas as unidades puderem ocupar as casas.
  for(const {u,x,y} of B.formation)Object.assign(u,{x,y});
  const units=alive(B.ps),rear=u=>u.ld?2:rgOf(u)>1?1:0,front=u=>B.ps?-u.x:u.x;
  for(let k=0;k<units.length;k++)for(const a of units)for(const b of units){
    if(rear(a)>rear(b)&&front(a)>front(b)&&inZone([a.x,a.y])&&inZone([b.x,b.y])&&pass(b.x,b.y,a)&&pass(a.x,a.y,b)){
      const {x,y}=a;a.x=b.x;a.y=b.y;b.x=x;b.y=y;
    }
  }
  B.selU=null;ui();camTo(B.ps?GW-1-A0():A0(),GH/2);
}
function validBattleTarget(){const a=B?.selU,t=B?.target;return !!(a&&t&&!B.prep&&!B.busy&&!a.done&&a.hp>0&&t.hp>0&&a.side==B.ps&&t.side!=B.ps&&seen(t)&&inR(a,t))}
function attackPreview(){
  if(!validBattleTarget()){B.target=null;return''}
  const a=B.selU,t=B.target,d=est(a,t),lo=Math.min(t.hp,Math.max(1,Math.round(d*.7))),hi=Math.min(t.hp,Math.max(1,Math.round(d*1.3))),
    rev=t.hp>lo&&!t.flee&&t.type!='art'&&dist(a,t)<=rgOf(t)?Math.min(a.hp,Math.max(1,Math.round(est({...t,hp:t.hp-lo},a,true)*1.3))):0;
  return `<section class="attack-preview" aria-label="Prévia do ataque"><b>Alvo: ${nmOf(t)}</b><p>Dano estimado: <strong>${lo}–${hi}</strong> · Vida do alvo: ${t.hp}</p><p>Revide possível: <strong>0–${rev}</strong></p><small>O dano varia; moral e fuga podem impedir o revide.</small><div class="row"><button data-a="bconfirm" class="end">Confirmar ataque</button><button data-a="btargetcancel">Cancelar</button></div></section>`;
}
function confirmBattleAttack(){
  if(!validBattleTarget()||clashLeft()||B.lock>Date.now())return;
  const b=B;hit(B.selU,B.target);B.selU=B.undo=B.target=null;
  if(bOver()){B.busy=true;setTimeout(()=>B===b&&bFinish(),700+clashLeft())}
  else if(alive(B.ps).every(u=>u.done))return bEnd();
  ui();
}
function terrainSummary(c){
  const t=B.T[c[1]]?.[c[0]];if(!t)return'';
  const u=B.selU||{side:B.ps},def=Math.round(((t=='h'?1.2:tdef(t))-1)*100);
  return `${pass(c[0],c[1],u)?`Custa ${stepCost(t)} passo${stepCost(t)>1?'s':''}`:'Intransponível'}${def?` · ${def>0?'+':''}${def}% defesa`:''}${t=='h'||t=='T'?' · tiro +1':''}${t=='v'?' · cura 2 por rodada':''}`;
}
function battleMini(){
  const c=$('battleMini');if(!c||c.hidden||!B)return;const g=c.getContext('2d'),w=c.width,h=c.height,kx=w/GW,ky=h/GH,cam=B.cam;
  g.imageSmoothingEnabled=false;g.clearRect(0,0,w,h);g.drawImage(B.bg.mini,0,0,w,h);
  g.fillStyle='#ffd23f';for(const [x,y] of B.goals||[])g.fillRect(x*kx,y*ky,kx,ky);
  for(const u of B.units){if(u.hp<=0||!seen(u))continue;g.fillStyle='#171218';g.fillRect(u.x*kx-1,u.y*ky-1,6,6);g.fillStyle=u.side==B.ps?'#79b7ff':'#ff6455';g.fillRect(u.x*kx,u.y*ky,4,4)}
  g.strokeStyle='#fff';g.lineWidth=2;g.strokeRect(cam.x/CS*kx,cam.y/CS*ky,VW/cam.z/CS*kx,VH/cam.z/CS*ky);
}
document.addEventListener('click',e=>{if(e.target.id!='battleMini'||!B)return;const r=e.target.getBoundingClientRect();camTo((e.clientX-r.left)/r.width*GW-.5,(e.clientY-r.top)/r.height*GH-.5)});

document.querySelector('aside').addEventListener('click',e=>{if(e.target.closest('.bfoot'))onPanel(e)});
