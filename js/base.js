// utilidades de tela, configurações e efeitos sonoros
const $=id=>document.getElementById(id),cv=$('map'),x=cv.getContext('2d');
const hue=f=>f*137.508%360, px=i=>[(S[i][2]-X0)/D*C,(Y0-S[i][3])/D*C];
const mk=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d');
  g.imageSmoothingEnabled=false;return[c,g]};
const FONT=n=>`700 ${Math.round(n*1.6)}px ${n<9?'"Alegreya Sans",system-ui,sans-serif':'"Alegreya",Georgia,serif'}`; // textos pequenos do canvas na mesma fonte simples da interface
// caixas no canvas no tema de jogo: pergaminho pintalgado com contorno, tábua de jacarandá com rebites de latão, letreiro gordo com contorno
const rr=(g,X,Y,w,h,r)=>{g.beginPath();g.roundRect(X,Y,w,h,Math.max(0,r))};
let SPK=null;const speck=g=>{if(!SPK){const[c,s]=mk(14,14);s.fillStyle='rgba(122,70,30,.18)';[[1,2],[8,5],[4,10],[11,12],[6,1]].forEach(([a,b])=>s.fillRect(a,b,1,1));
  SPK=c}return g.createPattern(SPK,'repeat')};
function rivets(g,X,Y,w,h){if(w<60||h<34)return;for(const[cx,cy]of[[X+8,Y+8],[X+w-8,Y+8],[X+8,Y+h-8],[X+w-8,Y+h-8]]){g.fillStyle='#2a160d';
  g.fillRect(cx-3,cy-3,6,6);g.fillStyle='#f2cd63';g.fillRect(cx-2,cy-2,4,4);g.fillStyle='#8a5c18';g.fillRect(cx,cy,2,2)}}
function parch(g,X,Y,w,h,r=12){g.save();g.shadowColor='rgba(0,0,0,.45)';g.shadowBlur=10;g.shadowOffsetY=5;
  g.fillStyle='#2a160d';rr(g,X,Y,w,h,r);g.fill();g.restore();
  r=Math.min(r,9);g.save();rr(g,X+3,Y+3,w-6,h-6,r);g.clip();g.fillStyle='#f3dfae';g.fillRect(X,Y,w,h);
    g.fillStyle=speck(g);g.fillRect(X,Y,w,h);
  g.strokeStyle='rgba(150,90,30,.35)';g.lineWidth=5;rr(g,X+3,Y+3,w-6,h-6,r);g.stroke();g.restore();
  g.setLineDash([5,4]);g.strokeStyle='rgba(122,74,42,.45)';g.lineWidth=1.5;rr(g,X+9.5,Y+9.5,w-19,h-19,Math.max(0,r-4));
    g.stroke();g.setLineDash([])}
function lac(g,X,Y,w,h,r=10){r=Math.min(r,6);g.save();g.shadowColor='rgba(0,0,0,.45)';g.shadowBlur=12;g.shadowOffsetY=4; /* placa azul-marinho com filete dourado e losangos nos cantos */
  g.fillStyle='#161c2e';rr(g,X,Y,w,h,r);g.fill();g.restore();
  g.save();rr(g,X+2,Y+2,w-4,h-4,Math.max(2,r-2));g.clip();const gr=g.createLinearGradient(0,Y,0,Y+h);gr.addColorStop(0,'#3b4868');gr.addColorStop(1,'#222a42');g.fillStyle=gr;g.fillRect(X,Y,w,h);
    g.fillStyle='rgba(255,255,255,.08)';g.fillRect(X,Y+2,w,2);g.restore();
  g.strokeStyle='#c9a96b';g.lineWidth=1.25;g.strokeRect(X+5.5,Y+5.5,w-11,h-11);
  for(const[cx,cy]of[[X+5.5,Y+5.5],[X+w-5.5,Y+5.5],[X+5.5,Y+h-5.5],[X+w-5.5,Y+h-5.5]]){g.fillStyle='#e6cf94';g.beginPath();g.moveTo(cx,cy-4);g.lineTo(cx+4,cy);g.lineTo(cx,cy+4);g.lineTo(cx-4,cy);g.fill()}}
function scriptT(g,t,X,Y,n,al='center',mw){g.font=`${TFW()} ${Math.round(n*(CFG.tf==2?.95:.88))}px ${TFN()},"Lilita One","Alegreya Sans",sans-serif`;
  g.textAlign=al;g.lineJoin='round';g.lineWidth=Math.max(3,n/5);g.strokeStyle='#121727';
  g.strokeText(t,X,Y+Math.max(2,n/12),mw);g.strokeText(t,X,Y,mw);g.fillStyle='#f6e7bd';g.fillText(t,X,Y,mw)}
document.fonts?.load('20px "Lilita One"');document.fonts?.load('700 20px Cinzel');document.fonts?.load('700 20px Almendra');
CFG.q=2;CFG.big=0;CFG.cb=0;CFG.tf=0;CFG.confirm=1;CFG.calm=matchMedia('(prefers-reduced-motion: reduce)').matches?1:0; // q: qualidade dos efeitos; calm: efeitos fortes reduzidos
try{Object.assign(CFG,JSON.parse(localStorage.getItem('tb-cfg')||'{}'))}catch{}
const TFN=()=>['"Cinzel"','"Almendra"','"Lilita One"'][CFG.tf??0],TFW=()=>CFG.tf==2?400:700; // letra dos títulos escolhida no menu
const applyCfg=()=>{document.body.classList.toggle('big',!!CFG.big);document.documentElement.style.setProperty('--uiz',[.9,1,1.15,1.3][CFG.uiz??1]);document.documentElement.style.setProperty('--tf',TFN());document.documentElement.style.setProperty('--tb',CFG.tf==2?'"Lilita One"':'"Almendra"')}; // --tf: títulos; --tb: botões e números
  applyCfg(); // --uiz: tamanho da interface
// ícones em pixel 10x10 (no lugar dos emojis): O contorno, W branco, Y/y ouro, R vermelho, B/b madeira, G/g metal, U azul, S sol, K preto
const PXI={spk:['..........','....OO....','...OWO..O.','OOOWWO...O','OWWWWO.O.O','OWWWWO.O.O','OOOWWO...O','...OWO..O.','....OO....','..........'],
  note:['...OOOOOOO','...OYYYYYO','...OYOOOYO','...OYO.OYO','...OYO.OYO','.OOOYO.OYO','OYYYYOOOYO','OYYYYOYYYO','.OOOOOYYYO','......OOO.'],
  scroll:['..OOOOOO..','.OWWWWWWO.','.OWbbbbWO.','..OWWWWO..','..OWbbWO..','..OWWWWO..','..OWbbWO..','.OWWWWWWO.','.OWWWWWWO.','..OOOOOO..'],
  swords:['O........O','OGO....OGO','.OGO..OGO.','..OGOOGO..','...OGGO...','...OGGO...','..OYOOYO..','.OYO..OYO.','OBO....OBO','OO......OO'],
  flag:['.OOOOOO...','.ORRRRRO..','.ORRRRRRO.','.ORRRRRO..','.OOOOOO...','.Ob.......','.Ob.......','.Ob.......','.Ob.......','OOOO......'],
  back:['..........','....OO....','...OYO....','..OYYOOOO.','.OYYYYYYYO','.OYYYYYYYO','..OYYOOOO.','...OYO....','....OO....','..........'],
  fwd:['..........','....OO....','....OYO...','.OOOOYYO..','OYYYYYYYO.','OYYYYYYYO.','.OOOOYYO..','....OYO...','....OO....','..........'],
  play:['..OO......','..OYO.....','..OYYO....','..OYYYO...','..OYYYYO..','..OYYYYO..','..OYYYO...','..OYYO....','..OYO.....','..OO......'],
  check:['........OO','.......ONO','......ONO.','OO...ONO..','ONO.ONO...','.ONONO....','..ONO.....','...O......','..........','..........'],
  eye:['..........','..........','...OOOO...','..OWWWWO..','.OWWOOWWO.','OWWOKKOWWO','.OWWOOWWO.','..OWWWWO..','...OOOO...','..........'],
  up:['..........','....OO....','...ONNO...','..ONNNNO..','.ONNNNNNO.','OOOONNOOOO','...ONNO...','...ONNO...','...OOOO...','..........'],
  down:['..........','...OOOO...','...ORRO...','...ORRO...','OOOORROOOO','.ORRRRRRO.','..ORRRRO..','...ORRO...','....OO....','..........'],
  close:['.OO....OO.','OWWO..OWWO','.OWWOOWWO.','..OWWWWO..','...OWWO...','..OWWWWO..','.OWWOOWWO.','OWWO..OWWO','.OO....OO.','..........'],
  undo:['..........','...OO.....','..OYO.....','.OYYOOOOO.','OYYYYYYYYO','.OYYOOOOYO','..OYO..OYO','...OO.OYYO','.....OYYO.','......OO..'],
  menu:['..........','.OOOOOOOO.','.OWWWWWWO.','.OOOOOOOO.','.OWWWWWWO.','.OOOOOOOO.','.OWWWWWWO.','.OOOOOOOO.','..........','..........'],
  coin:['...OOOO...','..OYYYYO..','.OYWYYyyO.','.OYYyYYyO.','.OYYyYYyO.','.OYYyYYyO.','.OYYYYyyO.','..OyyyyO..','...OOOO...','..........'],
  star:['....OO....','....OYO...','...OYYO...','OOOOYYOOOO','OYYYYYYYYO','.OYYYYYYO.','..OYYYYO..','.OYYOOYYO.','.OYO..OYO.','.OO....OO.'],
  sun:['....Y.....','.Y..Y..Y..','..YOOOOY..','..OSSSSO..','YYOSSSSOYY','..OSSSSO..','..YOOOOY..','.Y..Y..Y..','....Y.....','..........'],
  moon:['...OOOO...','..OUUUO...','.OUUUO....','.OUUO.....','.OUUO.....','.OUUUO....','..OUUUOOO.','...OUUUUO.','....OOOO..','..........'],
  shield:['.OOOOOOOO.','.OGGGGGGO.','.OGWGGGgO.','.OGWGGGgO.','.OGGGGGgO.','..OGGGgO..','..OGGGgO..','...OGgO...','....OO....','..........'],
  anchor:['....OO....','...OGGO...','....OO....','..OOGGOO..','....GG....','....GG....','.O..GG..O.','.OG.GG.GO.','..OGGGGO..','...OOOO...'],
  warn:['....OO....','...OYYO...','...OYYO...','..OYKKYO..','..OYKKYO..','.OYYKKYYO.','.OYYYYYYO.','OYYYKKYYYO','OOOOOOOOOO','..........'],
  house:['....OO....','...ORRO...','..ORRRRO..','.ORRRRRRO.','OOOOOOOOOO','.OWWWWWWO.','.OWbbWWWO.','.OWbbWBWO.','.OWbbWWWO.','.OOOOOOOO.'],
  boot:['..OOOO....','..OBBO....','..OBBO....','..OBBO....','..OBBO....','..OBBBOOO.','.OBBBBBBO.','.OBBBBBBO.','.OOOOOOOO.','..........'],
  aim:['....OO....','..OOROOO..','.OR.RR.RO.','.O..RR..O.','ORRRRRRRRO','.O..RR..O.','.OR.RR.RO.','..OOROOO..','....OO....','..........']};
Object.assign(PXI,{r_caf:['...OOOO...','..ObbbbO..','.ObbBbbbO.','.ObbBbbbO.','.ObbbBbbO.','.ObbbBbbO.','.ObbbbBbO.','..ObbbbO..','...OOOO...','..........'],
  r_acu:['....O.....','...ONO....','..ONnO.O..','..ONnOONO.','..ONnONnO.','..ONnONnO.','..ONnONnO.','..ONnONnO.','..ONnONnO.','..OOOOOOO.'],
  r_bor:['....OO....','...OWWO...','..OWWWWO..','..OWWWWO..','.OWWWWWWO.','.OWWWWWwO.','.OWWWWWwO.','..OWWWwO..','...OOOO...','..........'],
  r_our:['..........','...OOOO...','..OYYYyO..','.OYWYYYyO.','.OYYYYyyO.','.OYYYyyyO.','..OyyyyO..','...OOOO...','..........','..........'],
  r_gad:['.O......O.','OWO....OWO','.OOBBBBOO.','..OBBBBO..','..OKBBKO..','..OBBBBO..','...ObbO...','...ObbO...','....OO....','..........'],
  r_alg:['...OOOO...','..OWWWWO..','.OWWWWWWO.','.OWWWWWWO.','..OWWWWO..','..OnOOnO..','...OnnO...','....On....','....On....','....OO....'],
  r_erv:['......OOO.','....OONNO.','...ONNNnO.','..ONNNnO..','.ONNNnO...','.ONNnO....','.OnnO.....','.OnO......','O.O.......','O.........'],
  r_cac:['....O.....','...OOO....','..OyYYO...','.OyYYYYO..','.OyYRYYO..','.OyYRYYO..','.OyYRYYO..','..OyYYO...','...OOO....','..........']});
const PXI16={"coin":["......OOyyyyOO..",".....OyyLLLyyyO.","....OyyLYYYYyyyO","....OyLYYyyYYyyO","...OyLYYyYYyYYyy","..OLyLYyYYYYyYyy",".OLYyLYyYYYYyYyy","OLYYyyYYyYYyYYyy","LYYYYyyYYyyYYyyO","LYYYYyyyYYYYyyyO","LYYYYYyyyyyyyyO.","yYYYYYYYyyyyOO..","OyYYYYYYyOOO....",".OyYYYYyO.......","..OyyyyO........","...OOOO........."],"swords":["................","...O........O...","..OgO......OgO..",".OgGgO....OHGgO.","..OgGgO..OHGgO..","...OgGgOOHGgO...","....OgGgHGgO....",".....OgGggO.....",".....OHgGgO.....","...OOHGggGgOO...","..OYHGgOOgGgYO..",".OYYYgO..OgYYYO.",".OHYYYO..OYYYgO.","OBBgYYYOOYYYgBBO","OBBOOYO..OYOOBBO",".OO..O....O..OO."],"flag":["..OO............",".OTbO...........",".OTbrOOOOOOOOOO.",".OTbQQQQQQQQQQrO",".OTbQRRRRRRRRrO.",".OTbQRRRRRRRrO..",".OTbQRRRRRRrO...",".OTbQRRRRRRRrO..",".OTbQRRRRRRRRrO.",".OTbrrrrrrrrrrrO",".OTbOOOOOOOOOOO.",".OTbO...........",".OTbO...........",".OTbO...........","OYYYYO..........","OYYYYO.........."],"star":["......OyO.......","......OyO.......",".....OLYyO......",".....OLYyO......","OOOOOLYYYyOOOOO.","yLLLLYYYYYLLLLyO","OyyYYYYYYYYYyyO.",".OOyYYYYYYYyOO..","...OLYYYYYyO....","...OLYYYYYyO....","...OLYYYYYyO....","...OLYYyYYyO....","..OLYyyOyyYyO...","..OLyOO.OOyyO...","..OyO.....OyO...","...O.......O...."],"scroll":["..OOOOOOOOOOOO..",".OTTTTTTTTTTTbO.",".OTBBBBBBBBBBbO.",".ObbbbbbbbbbbbO.","..OWSSSSSSSSsO..","..OWSSSSSSSSsO..","..OWSBBBBBBSsO..","..OWSSSSSSSSsO..","..OWSSSSSSSSsO..","..OWSBBBBBBSsO..","..OWSSSSSSSSsO..","..OWSSSSSSSSsO..","..OWSSSSSSSSsO..",".OTTTTTTTTTTTbO.",".OTBBBBBBBBBBbO.",".ObbbbbbbbbbbbO."],"shield":["..OOOOOOOOOOOO..",".OHHHHHHHHHHHgO.",".OHGGGQQQrGGGgO.",".OHGGGQRRrGGGgO.",".OHGGGQRRrGGGgO.",".OHGGGQRRrGGGgO.",".OHGGGQRRrGGGgO.",".OHGGGQRRrGGGgO.",".OgGGGQRRrGGGgO.","..OHGGQRRrGGgO..","..OgGGQRRrGgO...","...OgGrRRrgO....","....OgGQrGgO....",".....OHrGgO.....",".....OgGgO......","......OgO......."],"house":[".......O........","......OrO.......",".....OQRrO......","....OQRRRrO.....","...OQRRRRRrOO...","..OQRRRRRRRQrO..",".OQRRRRRRRRRRrO.","OQRRRRRRRRRRRRrO","rrrrrrrrrrrrrrrr","OOOWSSSSSSSSsOOO","..OWSSTTTbSSsO..","..OWSSTBBbSSsO..","..OWSSTBBbSSsO..","..OWSSTBBbSSsO..","..OsssbbbbsssO..","...OOOOOOOOOO..."],"anchor":["......OHgO......",".....OHGGgO.....","....OHGGGGgO....","....OgGGGGgO....",".....OgHggO.....","....OOOHgOOO....","...OHHHHHHHgO...","...OggggggggO...","....OOOHgOOO....","......OHgO......","......OHgO......","..OO..OHgO..O...",".OHgO.OHgO.OgO..",".OgGgOOHgOOHGgO.","..OggHHHHHHggO..","...OOggggggOO..."],"warn":[".......O........","......OyO.......",".....OLYyO......",".....OLYyO......","....OLYYYyO.....","....OLYKKyO.....","...OLYYKKYyO....","...OLYYKKYYyO...","..OLYYYKKYYyO...","..OLYYYKKYYYyO..",".OLYYYYYYYYYYyO.",".OLYYYYKKYYYYyO.","OLYYYYYKKYYYYYyO","OLYYYYYYYYYYYYyO","yyyyyyyyyyyyyyyy","OOOOOOOOOOOOOOOO"],"check":["................",".............O..","............OnO.","...........OMNnO","..........OMNNNn",".........OMNNNnO","...O....OMNNNnO.","..OnO...OMNNnO..",".OMNnO.OMNNnO...","OnNNNnOMNNNnO...",".OnNNNMNNNnO....","..OnNNNNNnO.....","...OnNnNnO......","....OnOnO.......",".....O.O........","................"],"eye":["................","................","................","....OOOOOOOO....","..OOWWWVuWWsOO..",".OWWSSVUUuSSWsO.","OWSSSVUUUUuSSSsO","WSSSSVUKKUuSSSSs","WSSSSVUKKUuSSSSs","sSSSSuUUUUuSSSSs","OsSSSSuUUuSSSSsO",".OssSSSuuSSSssO.","..OOssssssssOO..","....OOOOOOOO....","................","................"],"spk":["................","..........O.....",".........OgO....","........OHgO....","......OOHGgO..O.","..OOOOHHGGgO.OYO",".OHHHHGGGGgO.OYO",".OHGGHGGGGgO..OY",".OHGGHGGGGgO..OY",".OHGGHGGGGgO..OY",".OggggGGGGgO.OYO","..OOOOggGGgO.OYO","......OOgGgO..O.","........OggO....",".........OgO....","..........O....."],"note":[".....OOOOOOOOOyO","....OLLLLLLLLLyO","....OLYYYYYYYYyO","....OLyyyyyyyyyO","....OyYOOOOOOYYO","....OYYO....OYYO","....OYYO....OYYO","....OYYO...OOYYO","....OYYO..OLyYYO","...OOYYO.OLYYYYO","..OLyYYOOLYYYYYO",".OLYYYYOOyYYYYyO","OLYYYYYO.OyYYyO.","OyYYYYyO..OyyO..",".OyYYyO....OO...","..OyyO.........."],"menu":["................","..OOOOOOOOOOOO..",".OLLLLLLLLLLLyO.",".OLYYYYYYYYYYyO.",".OyyyyyyyyyyyyO.","..OOOOOOOOOOOO..","..OOOOOOOOOOOO..",".OLLLLLLLLLLLyO.",".OLYYYYYYYYYYyO.",".OyyyyyyyyyyyyO.","..OOOOOOOOOOOO..","..OOOOOOOOOOOO..",".OLLLLLLLLLLLyO.",".OLYYYYYYYYYYyO.",".OyyyyyyyyyyyyO.","..OOOOOOOOOOOO.."],"undo":["....OLyO........","..OOLYyO........",".OLLYYyOO.......","OLYYYYyLyOOOO...","yYYYYYyYYLLLyO..","OyYYYYyyyyYYYyO.",".OyyYYyOOOyYYyO.","..OOyYyO..OLYYyO","....OyyO..OyYYyO",".....OyO...OLYyO","......O....OLYyO","...........OLYyO","...........OLYyO","...........OLyO.","..........OLYyO.","..........OyyyO."],"sun":["..O..OYYO.......",".OYO.OYYO..O....","OYYYOOYYO.OYO...",".OYO..OOOOYYYO..","..O..OLLLyOYO...","OOO.OLYYYYyO....","YYYOLYYYYYYyOOOO","YYYOLYYYYYYyYYYY","OOOOLYYYYYYyYYYY","...OyYYYYYYyOOOO","..OYOyYYYYyOO...",".OYYYOyyyyOOYO..","..OYO.OYYOOYYYO.","...O..OYYO.OYO..","......OYYO..O...","......OYYO......"],"moon":["......O.........","....OOyO........","...OLyO.........","..OLyO..........",".OLYyO..........",".OLYyO..........","OLYYyO..........","OLYYyO..........","OLYYYyO.........","OyYYYYyO........",".OLYYYYyO.......",".OyYYYYYyOOOO...","..OyYYYYYLLLyO..","...OyyYYYYyyO...","....OOyyyyOO....","......OOOO......"],"boot":["....OOOOOOO.....","...OLLLLLLyO....","...OLYYYYYyO....","...OyyyyyyyO....","...OTBBBBBbO....","...OTBBBBBbO....","...OTBBBBBbO....","...OTBBBBBbO....","...OTBBBBBbO....","...OTBBBBBbOO...","...OTBBBBBBTbOOO","...OTBBBBBBBBTTb","..OTBBBBBBBBBBBb","..Obbbbbbbbbbbbb","..Obbbbbbbbbbbbb","...OOOOOOOOOOOOO"],"crown":["................",".......O........","......OyO.......",".O....OLyO....O.","OyO..OLYyO...OyO","OLyO.OLYYyO.OLyO","OLyOOLYYYYyOOLyO","OLYyOLYYYYyOLYyO","OyYYLYYYYYYLYYyO",".OLYYYYRRYYYYyO.",".OLYYYYRRYYYYyO.",".OLYYYYYYYYYYyO.",".OLYYYYYYYYYYyO.",".OyyyyyyyyyyyyO.","..OOOOOOOOOOOO..","................"],"book":[".........OYYO...",".OOOOOOOOOYYOOO.","OQQQQQQQQQYYQQrO","OQRWWWWRRWYYWsrO","OQRWSSSRRSYYSsrO","OQRWSSSRRSYYSsrO","OQRWSSSRRSYYSsrO","OQRWSSSRRSSSSsrO","OQRWSSSRRSSSSsrO","OQRWSSSRRSSSSsrO","OQRWSSSRRSSSSsrO","OQRWSSSRRSSSSsrO","OQRssssRRsssssrO","OQRRRRRRRRRRRRrO","OrrrrrrrrrrrrrrO",".OOOOOOOOOOOOOO."],"quill":["............OOsO","..........OOWWsO",".........OWWSsO.","........OWSSSsO.",".......OWSSSsO..",".......OWSSSsO..","......OWSSSsO...",".....OWSSSsO....","....OWSSSsO.....","....OWSSsO......","...OWKssO.......",".OOOKOOO........","OVVuO...........","VUUUuO..........","uUUUuO..........","OuuuO..........."],"r_caf":["................","....OO..........","..OOTbOO........",".OTTKBTbO.OO....",".OTBKBBbOOTbOO..","OTBBKBBBTTKBTbO.","OTBBKBBBTBKBBbO.","OTBBBKBTBBKBBBbO","OTBBBKBTBBKBBBbO","ObBBBKBTBBBKBBbO",".OTBBKBTBBBKBBbO",".ObbBKbbBBBKBBbO","..OObbOOTBBKBbO.","....OO.ObbBKbbO.","........OObbOO..","..........OO...."],"r_acu":["......OMMnO.....","...OOOOMNnO.....","..OMMnOMNnOOOO..","..OMNnOMNnOMMnO.","..OMNnOMNnOMNnO.","..OMNnOMNnOMNnO.",".OSSSSSSSSSSSSSO","..OMNnOMNnOMNnO.","..OMNnOMNnOMNnO.","..OMNnOMNnOMNnO.","..OMNnOMNnOMNnO.",".OSSSSSSSSSSSSSO","..OMNnOMNnOMNnO.","..OMNnOMNnOMNnO.","..OMNnOMNnOMNnO.","..OnnnOnnnOnnnO."],"r_bor":["...OOMMMMMnOO...","..OMMNNNNNNMnO..",".OMNNNNNNNNNNnO.","OMNNNNNNNNNNNNnO","OMNNNNNNNNNNNNnO","OMNNNNNNNNNNNNnO","OnNNNNNNNNNNNNnO",".OnNNNNNNNNNNnO.","..OnnNNNNNNnnO..","...OOnnnnnnWsO..",".....OTBBbWSSsO.",".....OTBBbWSSsO.",".....OTBBbWSSsO.",".....OTBBbsSSsO.",".....OTBBbOssO..",".....ObbbbOOO..."],"r_our":["................","...........O....","..........OyO...","........OOLYyO..",".......OLLYYyO..","....O.OLYYYYYyO.","...OyOOyYYYYYYyO","..OLYLyOLYYYYyO.","..OLYYYLLYYYYyO.",".OLYYYYYyyyyyO..",".OLYYYYYyOOOyO..","OyyyYYYyO.OyO...",".OOOyyyyOOLYyO..","....OOOyyLYYYyO.",".......OOLyyyyyO","........OyOOOOO."],"r_gad":["gO............O.","HgO..........OgO","HgO.........OHGg","gGgO..OOOO..OHgO","OHgO.OWWWsOOHGgO","OgGgOWSSSSsOHgO.",".OgOWSSSSSSgGgO.","..OOWSSSSSSsgO..","..OWSKKSSKKSsO..","..OWSKKSSKKSsO..","..OWSSSSSSSSsO..","..OsSSSSSSSSsO..","...OWSRRRRSsO...","...OsSRRRRSsO...","....OsSSSSsO....",".....OssssO....."],"r_alg":[".........OOO....","....OOOOOWWsOO..","..OOWWsWWSSSWsO.",".OWWSSSWSSSSSsO.",".OWSSSWSSSSSSSsO","OWSSSSWWWsSSSSsO","OWSSSWSSSSsSSSsO","OsSSWSSSSSSsSsO.",".OWSWSSSSSSsssO.",".OssWSSSSSSsOO..","..OOsSSSSSSsO...","....OsSSSSsO....",".....OssssO.....","......OMnO......","......OMnO......","......OnnO......"],"r_erv":["........O.......",".......OnO......","......OMnO....O.","....OOMNnO..OOnO","...OMMNnO..OMMnO","..OMNNNnOOOMNnO.","..OMNNNnOMMNBnO.","..OMNNNnOMNBNnO.",".OMNNNnOOMBNNnO.",".OMNNNnOMBNNnO..",".OMNNNnOBNNNnO..",".OMNnnOBMNNnnO..","OMNnOOBOMNnOO...","OMnOOBOMnnO.....","OnOOBOOnOO......",".OOBO..O........"],"r_cac":["......ONNO......","......ONNO......",".....OTNNbO.....","....OTBBBBbO....","...OTYBBBBYbO...","..OTBYBBBBYBbO..",".OTBBYBBBBYBBbO.",".OTBBYBBBBYBBbO.",".OTBBYBBBBYBBbO.",".OTBBYBBBBYBBbO.",".OTBBYBBBBYBBbO.",".ObBBYBBBBYBBbO.","..ObBYBBBBYBbO..","...ObYBBBBYbO...","....ObBBBBbO....",".....ObbbbO....."]}; // ícones 16x16 gerados por tools/icones.py
const PXC={N:'#6cbf5a',M:'#a8e88a',n:'#2f6a30',w:'#b9b3a8',O:'#2a160d',W:'#fff8e6',Y:'#f2c14a',L:'#fff0a8',y:'#a8701c',R:'#d4382c',Q:'#f07a62',r:'#8e2219',B:'#9a6234',T:'#c8884e',b:'#5e3a1e',
  G:'#c3ccd4',H:'#f2f6f8',g:'#6d7680',U:'#4f7fd8',V:'#9fc0ff',u:'#2b4c8c',S:'#f3dfae',s:'#c9a46a',K:'#2b2633'},PXU={}; // letras dos ícones: base, luz e sombra de cada cor
const pxIcon=n=>{if(!PXU[n]){const A=PXI16[n]||PXI[n],[c,g]=mk(A[0].length,A.length);A.forEach((r,y)=>[...r].forEach((ch,x_)=>{if(PXC[ch]){g.fillStyle=PXC[ch];g.fillRect(x_,y,1,1)}}));
  PXU[n]=c.toDataURL()}return PXU[n]};
const I=n=>`<img class="ico" src="${pxIcon(n)}" alt="">`;
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'})[c]);
// glossário: termos com data-g mostram a explicação ao passar o mouse ou ao focar pelo teclado
const GLOSS={def:'Defesa: reduz o dano recebido quando este território é atacado. Somam o traço do líder, os fortes e a doutrina Guerrilha.',
  forte:'Forte: cada nível dá +20% de defesa, até 2 níveis. Some quando o território é conquistado.',
  porto:'Porto: +1 ouro por turno e rotas marítimas até territórios litorâneos próximos.',
  elite:'Tropa de elite: um regimento deste território luta com bônus próprio (alcance, movimento, dano ou defesa).',
  xp:'Regimentos: cada um dos 6 regimentos ganha experiência ao sobreviver e vencer. Cada nível dá +8% de dano, até o nível 3.',
  renda:'Renda: ouro que o território rende por turno. Regiões completas dão bônus extra.',
  recruta:'Recrutar: custo em ouro de cada tropa nova neste território.',
  tri:'Triângulo: Infantaria vence Cavalaria, Cavalaria vence Atiradores, Atiradores vencem Infantaria. Quem vence leva +50% de dano. A Artilharia fica de fora.',
  brado:'Brado do comandante: uma vez por batalha, +40% de dano para todo o seu exército durante a rodada.',
  doc:'Doutrinas: melhorias permanentes compradas na Sala de Guerra do quartel. Os rivais ganham as suas conforme crescem.',
  sub:'Subsídio da Corte: ouro extra que o lado imperial recebe do Rio de Janeiro a cada turno nas campanhas históricas.',
  chance:'Estimativa pelo combate automático. Na batalha tática, o resultado depende das suas jogadas.',
  perigo:'Em perigo: um vizinho sem pacto tem tropas para tomar este território no próximo turno.'};
const gl=(k,t)=>`<span class="gl" data-g="${k}" tabindex="0">${t}</span>`;
const glossShow=(el,x_,y_)=>{const g=$('gloss');if(!el){g.hidden=true;return}g.textContent=GLOSS[el.dataset.g];
  g.hidden=false;
  const w=g.offsetWidth;g.style.left=Math.max(6,Math.min(innerWidth-w-6,x_+12))+'px';g.style.top=(y_+18)+'px'};
document.addEventListener('mouseover',e=>{const el=e.target.closest?.('[data-g]');glossShow(el,e.clientX,e.clientY)});
document.addEventListener('focusin',e=>{const el=e.target.closest?.('[data-g]');if(el){const r=el.getBoundingClientRect();glossShow(el,r.left,r.bottom-10)}else glossShow(null)});
// emblemas 7x7 por facção, para não depender só da cor
const EMB=[['...#...','..###..','#######','.#####.','..###..','.##.##.','##...##'],['..###..','..###..','#######','#######','#######','..###..','..###..'],
  ['...#...','..###..','.#####.','#######','.#####.','..###..','...#...'],['..###..','.#####.','#######','#######','#######','.#####.','..###..'],
  ['#######','#######','.......','#######','#######','.......','#######'],['#.....#','##...##','.##.##.','..###..','...#...','.......','.......'],
  ['...#...','...#...','..###..','..###..','.#####.','.#####.','#######'],['#######','#.....#','#.###.#','#.###.#','#.###.#','#.....#','#######']].map(r=>r.join(''));
function emblem(g,X,Y,f,col,s=1){const m=EMB[f%8];g.fillStyle=col;for(let k=0;k<49;k++)if(m[k]=='#')g.fillRect(X+(k%7)*s,Y+(k/7|0)*s,s,s)}
const saveCfg=()=>{try{localStorage.setItem('tb-cfg',JSON.stringify(CFG))}catch{}};

// som: bipes de oscilador, só depois do primeiro clique
let AC;
const beep=(f,d=.08,type='square',when=0)=>{if(!CFG.vol)return;try{AC=AC||new AudioContext;const o=AC.createOscillator(),g=AC.createGain(),t=AC.currentTime+when;
  o.type=type;o.frequency.value=f;g.gain.setValueAtTime(CFG.vol*.12,t);g.gain.exponentialRampToValueAtTime(.001,t+d);
    o.connect(g).connect(AC.destination);o.start(t);o.stop(t+d)}catch{}};
const sfx={sel:()=>beep(660,.05),move:()=>beep(330,.07,'triangle'),hit:()=>{beep(140,.12,'sawtooth');
  beep(90,.16,'square',.03)},
  win:()=>[523,659,784,1047].forEach((f,i)=>beep(f,.16,'square',i*.11)),lose:()=>[392,330,262,196].forEach((f,i)=>beep(f,.22,'triangle',i*.14)),
  thunder:()=>{beep(55,.7,'sawtooth');beep(41,.9,'square',.06)},fanfare:()=>[523,659,784,1047,784,1047,1319].forEach((f,i)=>beep(f,.2,'square',i*.12))};
// ruído filtrado: papel, lâmina, pólvora, cascos
let NB=null;const noise=(d,f,q=1,type='bandpass',vol=.25,when=0,f2)=>{if(!CFG.vol)return;try{AC=AC||new AudioContext;
  if(!NB){NB=AC.createBuffer(1,AC.sampleRate,AC.sampleRate);const c=NB.getChannelData(0);for(let i=0;i<c.length;i++)c[i]=Math.random()*2-1}
  const s=AC.createBufferSource(),fl=AC.createBiquadFilter(),g=AC.createGain(),t=AC.currentTime+when;
    s.buffer=NB;fl.type=type;fl.frequency.setValueAtTime(f,t);if(f2)fl.frequency.exponentialRampToValueAtTime(f2,t+d);
    fl.Q.value=q;
  g.gain.setValueAtTime(CFG.vol*vol,t);g.gain.exponentialRampToValueAtTime(.001,t+d);s.connect(fl).connect(g).connect(AC.destination);
    s.start(t,Math.random()*.4);s.stop(t+d)}catch{}};
Object.assign(sfx,{page:()=>{noise(.2,1400,.8,'bandpass',.22,0,500);noise(.1,3500,1,'highpass',.08,.07)},tick:()=>{beep(1400,.025,'square');beep(900,.02,'triangle',.02)},
  sword:()=>{noise(.12,4200,6,'bandpass',.32);beep(1760,.16,'triangle');beep(2490,.12,'sine',.01)},musket:()=>{noise(.3,1100,.7,'lowpass',.55,0,180);noise(.05,3200,1,'highpass',.35)},
  cannon:()=>{noise(.7,380,.6,'lowpass',.8,0,50);beep(55,.55,'sine');beep(41,.6,'triangle',.05)},bow:()=>{noise(.18,2200,2,'bandpass',.2,0,800);beep(330,.06,'triangle')},
  hooves:()=>[0,.1,.24,.34,.48,.58].forEach(w=>noise(.05,650,3,'bandpass',.4,w)),
  cut:()=>{noise(.5,300,.8,'bandpass',.3,0,3500);[392,523,659,784,1047].forEach((f,i)=>beep(f,.22,'square',.15+i*.07))},
  strike:(t,far)=>{if(t=='art')sfx.cannon();else if(far)t=='can'?sfx.bow():sfx.musket();else{sfx.sword();if(t=='cav'||t=='lan')sfx.hooves()}beep(110,.1,'sawtooth',.02)}});
// contadores: números de ouro e tropas sobem ou descem até o valor novo
const CNT={},cnt=(k,v)=>`<b class="cnt" data-cnt="${k}" data-v="${v}">${CNT[k]??v}</b>`;
setInterval(()=>document.querySelectorAll('[data-cnt]').forEach(el=>{const k=el.dataset.cnt,v=+el.dataset.v,c=CNT[k]??v;
  if(c==v){CNT[k]=v;el.classList.remove('up','dn');return}const n=c+Math.sign(v-c)*Math.max(1,Math.abs(v-c)/6|0);CNT[k]=n;el.textContent=n;el.classList.toggle('up',v>c);el.classList.toggle('dn',v<c)}),45);
function toast(t){const box=$('toasts'),d=document.createElement('div'),k=/Traição|Faltam|Indisponível|recusa|perd|Derrota|não |Nada para|Solte|cancelad|caiu|tomou .* de você/i.test(t)?'bad':/\+\d|firmad|construído|conquist|treinad|adotad|Desfeito|Vitória|paga|repeliu/i.test(t)?'ok':'info';
  /* aviso: laca, cor e ícone pelo tipo */
  d.className='toast '+k;d.innerHTML=I(k=='bad'?'warn':k=='ok'?'check':'scroll');d.append(t);box.prepend(d);
    while(box.children.length>4)box.lastChild.remove();setTimeout(()=>d.remove(),2700)}


// ---------- som com padrão: passar o mouse, clicar e errar soam igual em todos os botões ----------
{const s0=sfx.sel;let t0=0;sfx.sel=()=>{const n=performance.now();if(n-t0<90)return;t0=n;s0()}} // clique repetido no mesmo instante toca uma vez
sfx.card=()=>[523,659,784,1047].forEach((f,k)=>beep(f,.09,'triangle',k*.07));sfx.msg=()=>{beep(392,.12,'square');
  beep(392,.12,'square',.16);beep(523,.22,'square',.32)}; // carta nova: arpejo; mensageiro: toque de corneta
sfx.stamp=()=>{beep(70,.2,'sine');noise(.12,240,1,'lowpass',.35)};sfx.coin=(k=0)=>beep(1320+k*90,.05,'triangle'); // selo de cera e moedas
const toggleSnd=v=>{if(CFG[v]){CFG[v+'0']=CFG[v];CFG[v]=0}else CFG[v]=CFG[v+'0']||.7;saveCfg()}; // liga e desliga som ou música, lembrando o volume
sfx.hover=()=>{if(!CFG.vol)return;try{AC=AC||new AudioContext;const o=AC.createOscillator(),g=AC.createGain(),t=AC.currentTime;
  o.type='triangle';o.frequency.value=1700;
  g.gain.setValueAtTime(CFG.vol*.035,t);g.gain.exponentialRampToValueAtTime(.0005,t+.03);o.connect(g).connect(AC.destination);
    o.start(t);o.stop(t+.035)}catch{}};
sfx.err=()=>{beep(190,.08,'square');beep(150,.08,'square',.06)};
{let hb=null,ht=0;document.addEventListener('mouseover',e=>{const b=e.target.closest?.('button');if(b&&b!==hb&&!b.disabled&&!b.classList.contains('off')&&performance.now()-ht>45&&!matchMedia('(hover:none)').matches){ht=performance.now();sfx.hover()}hb=b});
  document.addEventListener('click',e=>{const b=e.target.closest?.('button');if(!b)return;b.classList.contains('off')?sfx.err():sfx.sel()},true)}
// ---------- dica de primeira vez: aparece uma vez por recurso, depois do tutorial ----------
function coach(k,t){if(typeof tut!='undefined'&&tut>=0)return;try{const s=JSON.parse(localStorage.getItem('tb-ft')||'{}');
  if(s[k])return;s[k]=1;localStorage.setItem('tb-ft',JSON.stringify(s))}catch{return}
  let c=$('coach');if(!c){c=document.createElement('div');c.id='coach';c.setAttribute('role','status');
    document.body.appendChild(c);c.addEventListener('click',e=>{if(e.target.closest('button'))c.hidden=true})}
  c.innerHTML=`<b>${I('star')}Dica</b><p>${t}</p><button class="mini end">Entendi</button>`;c.hidden=false;
    clearTimeout(coach.t);coach.t=setTimeout(()=>c.hidden=true,14000)}
