// mapa de batalha próprio de cada estado: relevo, água, cidade e as regras que vêm com eles
// cada código tem um nome de campo e traços; o mesmo estado gera sempre o mesmo mapa (semente fixa por estado e tipo de batalha)
const MAPF={SLZ:['Ilha de São Luís',['ilhas','cidade']],CAX:['Caxias e o Itapecuru',['rio','cidade']],QUI:['Lagoa Amarela',['lagoas','mata']],PRN:['Delta do Parnaíba',['ilhas','litoral']],
  SSA:['Salvador, Cidade Alta e Baixa',['cidade','litoral']],ITP:['Ilha de Itaparica',['ilhas','litoral']],CAC:['Cachoeira e o Paraguaçu',['rio','cidade']],SFC:['Engenhos do Recôncavo',['canavial','baia']],
  LAD:['Ladeira da Praça',['cidade']],PAL:['Largo do Palácio',['cidade']],VIT:['Corredor da Vitória',['cidade','litoral']],CPG:['Campo Grande',['cidade']],AGM:['Água de Meninos',['cidade','litoral']],BBL:['Forte do Barbalho',['cidade']],CLC:['Calçada',['cidade']],ITG:['Península de Itapagipe',['cidade','litoral']],RVE:['Rio Vermelho',['litoral']],CBR:['Matas do Cabula',['mata']],
  
  AC:['Seringais do Acre',['selva','rio']],AM:['Encontro das Águas',['selva','rio','palafitas']],RR:['Lavrado e serras',['cerrado','serra']],
  RO:['Vale do Madeira',['selva','rio']],PA:['Delta e Marajó',['ilhas','selva']],AP:['Costa do Amapá',['litoral','selva']],
  TO:['Cerrado do Tocantins',['cerrado','rio']],MA:['Baía de São Marcos',['baia','litoral']],PI:['Chapadas do Piauí',['caatinga','chapada']],
  CE:['Sertão e dunas',['caatinga','litoral']],RN:['Dunas potiguares',['litoral','caatinga']],PB:['Canaviais da Paraíba',['canavial','litoral']],
  PE:['Recife das pontes',['canavial','rio','cidade']],AL:['Lagoas de Alagoas',['canavial','lagoas']],SE:['Foz do São Francisco',['canavial','rio']],
  BA:['Recôncavo baiano',['baia','cidade','litoral']],MT:['Pantanal norte',['pantanal','cerrado']],MS:['Pantanal sul',['pantanal','pampa']],
  GO:['Chapada dos Veadeiros',['cerrado','chapada']],DF:['Planalto Central',['cerrado','cidade']],MG:['Serras das Minas',['serra','minas']],
  ES:['Costa capixaba',['litoral','mata']],RJ:['Baía de Guanabara',['baia','serra','cidade']],SP:['Serra do Mar',['serra','cidade']],
  PR:['Campos de araucária',['araucaria','pampa']],SC:['Serra e litoral catarinense',['litoral','serra']],RS:['Pampa gaúcho',['pampa']],
  // campanhas históricas
  REC:['Recife das pontes',['canavial','rio','cidade']],NAT:['Dunas de Natal',['litoral','caatinga']],FOR:['Fortaleza e o sertão',['caatinga','litoral']],
  POA:['Porto Alegre e o Guaíba',['baia','cidade','pampa']],LAG:['Laguna',['litoral','lagoas']],RGR:['Barra do Rio Grande',['litoral','pampa']],
  BEL:['Belém e a baía do Guajará',['ilhas','cidade']],MAN:['Barra do Rio Negro',['selva','rio','palafitas']],MAR:['Ilha do Marajó',['ilhas','pampa']]};
const MBIO={ama:['selva','rio'],ser:['caatinga'],cer:['cerrado'],sud:['serra'],sul:['araucaria'],mata:['canavial'],pampa:['pampa']};
function mapOf(i){const m=MAPF[S[i][0]];if(m)return{nome:m[0],f:m[1]};const f=[...(MBIO[BOF[i]]||[])];
  if(COAST.includes(i))f.push('litoral');return{nome:BIO[BOF[i]].nome,f}}
// regra de cada traço: nome, efeito na batalha e quem ganha com ele ('atk', 'def' ou '' para os dois)
const FXR={selva:['Selva fechada','mata dá +40% de defesa; cavalaria anda 1 a menos','def'],rio:['Rio largo','pontes e vaus decidem a travessia','def'],
  palafitas:['Palafitas','vilas na beira d’água','def'],ilhas:['Ilhas e canais','canais cortam o campo; canoeiros andam pela água',''],
  litoral:['Bateria costeira','quem ocupa a bateria atira com +2 de alcance','def'],baia:['Baía','a água fecha um lado do campo: menos espaço para manobrar','def'],
  lagoas:['Lagoas','lagoas espalhadas isolam as vilas',''],caatinga:['Caatinga','calor forte: infantaria anda 1 a menos','def'],
  chapada:['Chapadas','paredões de pedra; tiro +1 nos morros ao redor',''],cerrado:['Cerrado aberto','pouco abrigo: cavalaria anda 1 a mais','atk'],
  serra:['Serra','uma serra corta o campo: só se passa pelos desfiladeiros','def'],minas:['Vilas mineiras','cada vila tomada rende 3 de ouro','atk'],
  canavial:['Canaviais','canavial dá +20% de defesa',''],pampa:['Pampa','campo aberto: cavalaria anda 1 a mais','atk'],
  pantanal:['Pantanal','alagados custam 2 passos; cavalaria anda 1 a menos','def'],cidade:['Cidade','muitas vilas e casario: +40% de defesa nelas','def'],
  mata:['Mata Atlântica','mata dá +40% de defesa','def'],araucaria:['Araucárias','faixas de mata alta: abrigo para emboscadas','']};
const fxOn=k=>!!B?.fx?.includes(k);
const tdef=t=>({f:fxOn('selva')||fxOn('mata')?1.4:1.3,v:fxOn('cidade')?1.4:1.3,Q:1.3,c:1.2,T:1.4,K:1.2,L:.9})[t]||1; // defesa do terreno onde o alvo está
const vgold=()=>fxOn('minas')?3:2; // ouro por vila tomada
const vgTot=sd=>Math.min(fxOn('minas')?12:8,vgold()*[...(B?.vil?.values()||[])].filter(v=>v==sd).length); // ouro de batalha, com teto (cidades têm muitas casas)
const seeded=s=>{let a=s>>>0;return()=>{a=a+0x6D2B79F5>>>0;let t=a;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);
  return((t^t>>>14)>>>0)/4294967296}};
const strSeed=t=>[...t].reduce((h,c)=>Math.imul(h^c.charCodeAt(0),16777619)>>>0,2166136261);

// ---------- antes da batalha: vista de cima do campo, forças, objetivo e o que o terreno favorece ----------
function briefObj(){const ps=B.ps,en=ps?B.af:B.was;
  if(B.obj)return OBJ[B.obj][ps?2:1]+(ps?', até a última rodada':', ou derrube o comandante');
  if(B.kind=='cerco')return ps?'segure a cidade: derrube as escadas, use as torres e não deixe tomarem a praça':'abra caminho (portão, brecha de canhão ou escadas da infantaria) e leve uma unidade até a praça';
  return ps?`resista até a rodada ${MAXR} ou derrube o comandante de ${S[en][4]}`:`derrube o comandante de ${S[en][4]} ou faça o exército dele debandar`}
function showBrief(){if(!B||B.auto)return;const ps=B.ps,me_=ps?B.was:B.af,en=ps?B.af:B.was,hid=B.kind=='emboscada',mine=alive(ps),foe=alive(1-ps),b0=B;
  const fx=(B.fx||[]).map(k=>{const r=FXR[k];if(!r)return'';const cl=!r[2]?'':(r[2]=='def')==(ps==1)?'good':'bad';
    return`<li class="${cl}">${I(cl=='good'?'up':cl=='bad'?'down':'scroll')}<span><b>${r[0]}</b> · ${r[1]}</span></li>`}).join('');
  const wx=B.wx=='rain'?'<li>'+I('warn')+'<span><b>Chuva</b> · tiro com 1 casa a menos de alcance</span></li>':B.wx=='dry'?'<li>'+I('warn')+'<span><b>Seca</b> · infantaria anda 1 casa a menos</span></li>':'';
  const side=(f,us,cls,who)=>`<figure class="${cls}"><img src="${leadOf(f)||face[f]}" alt=""><b>${S[f][4]}</b><span>${hid&&cls=='them'?'?':us.reduce((a,u)=>a+u.hp,0)}</span><small>${who} · ${hid&&cls=='them'?'?':us.length} unidades</small></figure>`;
  scr(`<h2>${KIND[B.kind][0]} · ${S[B.to][1]}</h2><div class="brief"><div class="bcol"><div class="b3d"><img src="${boardShot()}" alt="Campo de batalha visto de cima">
      <div class="b3l"><span class="me">Você</span><span class="them">Inimigo</span>${B.goals||B.pr?'<span class="obj">Objetivo</span>':''}<em>Limite: ${MAXR} rodadas</em></div></div>
      <div class="box"><b>${I('eye')}${B.mapName||B.bio.nome}</b><ul class="fxl">${fx}${wx}${B.form?`<li class="good">${I('shield')}<span><b>${CARDS[B.form][0]}</b> · ${CARDS[B.form][4]}</span></li>`:''}<li>${I('scroll')}<span><b>${KIND[B.kind][0]}</b> · ${KIND[B.kind][1]}</span></li></ul></div>
    </div><div class="binfo"><div class="vsr">${side(me_,mine,'me',ps?'defende':'ataca')}<em>×</em>${side(en,foe,'them',ps?'ataca':'defende')}</div>
      <div class="box"><b>${I('flag')}Objetivo</b><p>${briefObj()}</p></div>
      <div class="bact"><button data-s="bgo" class="end" data-x>Posicionar tropas${I('play')}</button><button data-s="bauto2">Batalha automática</button>${!ps?'<button data-s="bback">Recuar</button>':''}</div></div></div>`);
  $('card').classList.add('wide');}
function boardShot(){const w=cv.width,h=cv.height,k=[B.cam,B.t0,B.selU,B.hov,B.prep,VX,VY,VW,VH]; /* retrato do campo inteiro: desenha uma vez com a câmera cobrindo tudo e devolve a imagem */
  cv.width=GW*CS*RS;cv.height=GH*CS*RS;B.cam={x:0,y:0,z:1,tx:0,ty:0,tz:1};B.t0=0;B.selU=B.hov=null;B.prep=false;B.shot=1;VX=VY=0;VW=GW*CS;VH=GH*CS;
  drawBattle();B.shot=0;const[c,g]=mk(GW*32,GH*32);g.imageSmoothingEnabled=true;g.imageSmoothingQuality='high';g.drawImage(cv,0,0,c.width,c.height);
  [B.cam,B.t0,B.selU,B.hov,B.prep,VX,VY,VW,VH]=k;cv.width=w;cv.height=h;return c.toDataURL('image/webp',.9)}
