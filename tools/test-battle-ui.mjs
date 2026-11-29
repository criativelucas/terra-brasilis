// Regressão visual e funcional da batalha: node tools/test-battle-ui.mjs
// EN=1 testa inglês; FOTOS define o diretório das capturas. Chrome segue tools/test.mjs.
// Verifica áreas reservadas, formação, cartas, confirmação do ataque e navegação por Tab.
import {createServer} from 'node:http';import {spawn} from 'node:child_process';import {readFileSync,writeFileSync,existsSync,mkdtempSync,mkdirSync} from 'node:fs';
import {join,extname,dirname} from 'node:path';import {tmpdir} from 'node:os';import {fileURLToPath} from 'node:url';
const ROOT=join(dirname(fileURLToPath(import.meta.url)),'..'),MIME={'.html':'text/html','.js':'text/javascript','.css':'text/css','.png':'image/png','.json':'application/json','.webmanifest':'application/manifest+json'};
const srv=createServer((q,r)=>{const f=join(ROOT,decodeURIComponent(new URL(q.url,'http://x').pathname).replace(/\/$/,'/index.html'));
  if(!f.startsWith(ROOT)||!existsSync(f)){r.writeHead(404);return r.end()}r.writeHead(200,{'content-type':MIME[extname(f)]||'application/octet-stream'});r.end(readFileSync(f))});
await new Promise(r=>srv.listen(0,'127.0.0.1',r));const URL_=`http://127.0.0.1:${srv.address().port}/?teste`;
const CH=process.env.CHROME||'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',PORT=9400+Math.random()*400|0;
const chrome=spawn(CH,['--headless=new',`--remote-debugging-port=${PORT}`,'--window-size=1440,900',...(process.env.CI?['--no-sandbox']:[]),`--user-data-dir=${mkdtempSync(join(tmpdir(),'tb-'))}`,'about:blank'],{stdio:'ignore'});
const sleep=ms=>new Promise(r=>setTimeout(r,ms));let ws;
for(let i=0;i<60&&!ws;i++){try{const p=(await (await fetch(`http://127.0.0.1:${PORT}/json`)).json()).find(t=>t.type=='page');if(p){ws=new WebSocket(p.webSocketDebuggerUrl);break}}catch{}await sleep(250)}
if(!ws){console.log('Chrome não abriu. Defina CHROME=/caminho/do/chrome');process.exit(2)}
await new Promise(r=>ws.onopen=r);let id=0;const pend={};ws.onmessage=e=>{const m=JSON.parse(e.data);pend[m.id]?.(m)};
const cmd=(method,params={})=>new Promise(r=>{const i=++id;pend[i]=r;ws.send(JSON.stringify({id:i,method,params}))});
const ev=async code=>{const r=await cmd('Runtime.evaluate',{expression:`(async()=>{${code}})()`,awaitPromise:true,returnByValue:true});
  if(r.result?.exceptionDetails)throw new Error(r.result.exceptionDetails.exception?.description||'exceção');return r.result?.result?.value};
await cmd('Page.navigate',{url:URL_});await sleep(3000);
if(process.env.EN){await cmd('Runtime.evaluate',{expression:`localStorage.setItem('tb-cfg','{"lang":"en"}');location.reload()`});await sleep(3000)} // EN=1 node tools/test.mjs: testa a versão em inglês
await ev(`for(let i=0;i<40&&typeof ui!='function';i++)await new Promise(r=>setTimeout(r,250));window.errs=[];addEventListener('error',e=>errs.push(e.message+' '+(e.filename||'').split('/').pop()+':'+e.lineno));
  localStorage.setItem('tb-tut','1');localStorage.setItem('tb-ft','{"prep":1,"hq":1,"camp":1,"dip":1,"cards":1,"rival":1,"duo":1,"daily":1,"march":1}');tut=-1;CFG.speed=2;CFG.clash=0;CFG.calm=1;window.W_=ms=>new Promise(r=>setTimeout(r,ms))`);
const bad=`const t=document.body.innerText;return [...errs,...(/\\bNaN\\b|\\bundefined\\b/.test(t)?['NaN ou undefined na tela: '+(t.match(/.{0,40}(NaN|undefined).{0,40}/)||[''])[0]]:[])]`;

const photos=process.env.FOTOS||join(tmpdir(),process.env.EN?'tb-battle-ui-en':'tb-battle-ui');mkdirSync(photos,{recursive:true});
let fail=0;
const check=async(name,code)=>{try{await ev(code);console.log('ok    ',name)}catch(e){fail++;console.error('FALHOU',name,e.message)}};
try{
for(const [w,h] of [[1440,900],[1280,720],[390,844],[844,390]]){
  await cmd('Emulation.setDeviceMetricsOverride',{width:w,height:h,deviceScaleFactor:1,mobile:false});
  await ev(`B=null;reset();startAs(ix.BA);scr();fort[ix.SE]=0;owner[ix.SE]=ix.SE;troops[ix.BA]=24;troops[ix.SE]=18;turn=4;hand=['missa','polvora','bandeira'];cmd=9;
    const random=Math.random;Math.random=()=>.5;try{startBattle(ix.BA,ix.SE,23,0)}finally{Math.random=random}ui();await W_(1800);`);
  await check(`${w}x${h}: briefing`, `const c=$('card').getBoundingClientRect(),f=document.querySelector('.brief-footer').getBoundingClientRect(),b=document.querySelector('[data-s=bgo]').getBoundingClientRect();if(f.top<c.top||f.bottom>c.bottom||b.bottom>innerHeight)throw Error('rodapé do briefing cortado');const info=document.querySelector('.binfo').getBoundingClientRect(),map=document.querySelector('.b3d').getBoundingClientRect();if(innerWidth<=900&&map.top<info.bottom)throw Error('maquete sobre informações');`);
  let brief=await cmd('Page.captureScreenshot',{format:'png'});writeFileSync(join(photos,`${w}x${h}-brief.png`),Buffer.from(brief.result.data,'base64'));
  await ev(`scr();ui();await W_(300);`);
  const geometry=`const assert=(x,m)=>{if(!x)throw Error(m)},p=document.querySelector('aside').getBoundingClientRect(),head=$('battleHeader').getBoundingClientRect(),foot=document.querySelector('aside>.bfoot').getBoundingClientRect(),sx=cv.width/innerWidth,sy=cv.height/innerHeight;
    assert(VY/sy>=head.bottom,'campo sob placar');assert(innerWidth>900||innerHeight<=540?(VX+VW)/sx<=p.left: (VY+VH)/sy<=p.top,'campo sob painel');
    assert(foot.top>=p.top&&foot.bottom<=innerHeight,'ação principal fora do painel');assert(VW/sx>=150&&VH/sy>=140,'campo sem espaço');assert(p.right<=innerWidth&&p.left>=0,'painel fora da tela');
    assert(document.documentElement.scrollWidth<=innerWidth,'rolagem horizontal da página');`;
  await check(`${w}x${h}: preparação`,geometry+`assert(B.prep,'preparação não aberta');if(innerWidth>900){const row=document.querySelector('.battle-units').getBoundingClientRect(),unit=document.querySelector('.battle-units button').getBoundingClientRect();assert(unit.bottom<=row.bottom,'seletor de unidades cortado');}`);
  await check(`${w}x${h}: formação`, `const before=B.formation.map(({x,y})=>[x,y]);document.querySelector('[data-a=bformation]').click();const us=alive(B.ps);if(new Set(us.map(u=>u.x+','+u.y)).size!==us.length||us.some(u=>!inZone([u.x,u.y])||!pass(u.x,u.y,u)))throw Error('formação inválida');document.querySelector('[data-a=bformationreset]').click();if(B.formation.some(({u},i)=>u.x!==before[i][0]||u.y!==before[i][1]))throw Error('restauração falhou');`);
  let shot=await cmd('Page.captureScreenshot',{format:'png'});writeFileSync(join(photos,`${w}x${h}-prep.png`),Buffer.from(shot.result.data,'base64'));
  await ev(`document.querySelector('[data-a=bstart]').click();await W_(1500);if(B.prep)throw Error('botão de começar não funciona');`);
  await check(`${w}x${h}: batalha e cartas`,geometry+`assert(!$('hand').hidden,'cartas invisíveis');const cr=$('hand').getBoundingClientRect();assert(cr.top>=p.top&&cr.bottom<=foot.top,'cartas sobrepostas');const first=$('hand').querySelector('.card').getBoundingClientRect();assert(first.top>=cr.top&&first.bottom<=cr.bottom,'carta cortada verticalmente');`);
  await check(`${w}x${h}: ataque exige confirmação`, `const a=alive(B.ps).find(u=>!u.ld),t=alive(1-B.ps).find(u=>!u.ld);B.units.forEach((u,i)=>{u.x=u.side?GW-2:1;u.y=i%GH});a.x=10;a.y=8;t.x=11;t.y=8;B.T[8][10]=B.T[8][11]='g';B.selU=a;B.target=null;B.lock=0;B.busy=false;B.clash=null;B.cam.z=B.cam.tz=1;camTo(10,8);Object.assign(B.cam,{x:B.cam.tx,y:B.cam.ty});ui();const hp=t.hp,ap=a.hp,[px,py]=toScreen((t.x+.5)*CS,(t.y+.5)*CS);bClick({clientX:px*innerWidth/cv.width,clientY:py*innerHeight/cv.height});if(t.hp!==hp||a.hp!==ap||B.target!==t)throw Error('ataque aplicado antes de confirmar');document.querySelector('[data-a=btargetcancel]').click();if(B.target||t.hp!==hp)throw Error('cancelar alterou combate');B.target=t;ui();const preview=document.querySelector('.attack-preview').getBoundingClientRect(),p=document.querySelector('aside').getBoundingClientRect();if(preview.top<p.top||preview.bottom>p.bottom)throw Error('prévia fora do painel');document.querySelector('[data-a=bconfirm]').click();if(t.hp>=hp||!a.done)throw Error('confirmar não aplica ataque');await W_(600);`);
  await check(`${w}x${h}: controles`, `document.querySelector('[data-a=bthreat]').click();if(!B.threatOn||document.querySelector('[data-a=bthreat]').getAttribute('aria-pressed')!=='true')throw Error('ameaças sem estado');const v=miniOn;document.querySelector('[data-a=bmini]').click();if(miniOn===v||$('battleMini').hidden!==!miniOn)throw Error('minimapa sem estado');document.querySelector('[data-a=bpanel]').click();if(!document.body.classList.contains('bdetails'))throw Error('detalhes não abrem');bPan=false;B.selU=null;ui();`);
  await ev(`document.querySelector('[data-a=bthreat]').focus()`);
  await cmd('Input.dispatchKeyEvent',{type:'keyDown',key:'Tab',code:'Tab',windowsVirtualKeyCode:9});
  await cmd('Input.dispatchKeyEvent',{type:'keyUp',key:'Tab',code:'Tab',windowsVirtualKeyCode:9});
  await check(`${w}x${h}: Tab navega controles`, `if(document.activeElement===document.body||document.activeElement.dataset.a==='bthreat')throw Error('Tab não avançou');if(bPan)throw Error('Tab alterou painel');`);
  await check(`${w}x${h}: sem erros JS`, `if(errs.length)throw Error(errs.join('; '))`);
  await ev(`if($('coach'))$('coach').hidden=true;B.pops=[];B.selU=null;ui();$('panel').scrollTop=0;await W_(300)`);
  shot=await cmd('Page.captureScreenshot',{format:'png'});writeFileSync(join(photos,`${w}x${h}-battle.png`),Buffer.from(shot.result.data,'base64'));
}
}finally{chrome.kill();srv.close()}
console.log('Capturas:',photos);process.exit(fail?1:0);
