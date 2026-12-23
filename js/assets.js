// folhas de sprite opcionais: se existir assets/sprites.json, troca retratos e unidades pela arte dele (formato no README)
const HEROP={},heroOf=i=>S[i]&&(HEROP[S[i][4]]||HEROP[S[i][0]])||null; // meio-corpo do líder em pixel art (assets/hero)
const leadOf=i=>heroOf(i)?.replace('/hero/','/lead/').replace('.png','.webp')||null; // o mesmo recorte em tamanho grande, para as telas cheias
fetch('assets/sprites.json').then(r=>r.ok?r.json():null).then(m=>{if(!m)return;Object.entries(m.portraits||{}).forEach(([k,src])=>HEROP[k]=src.replace('assets/faces/','assets/hero/'));
  const load=src=>new Promise(res=>{const im=new Image();im.onload=()=>res(im);im.onerror=()=>res(null);im.src=src});
  return Promise.all([
    ...Object.entries(m.portraits||{}).map(async([k,src])=>{const i=ix[k]??S.findIndex(s=>s[4]==k);if(i==null||i<0)return;const im=await load(src);if(!im)return;
      /* retrato desenhado (busto sem fundo): BUST guarda o busto; fcv e face ganham a cor da facção em degradê, que some para a direita */
      const W=im.width,H=im.height;BUST[i]=im; /* o rosto pequeno do comandante no campo continua o gerado (fhd) */
      const c=fcv[i];c.width=W;c.height=H;const g=c.getContext('2d');g.imageSmoothingEnabled=false;
      const bgc=g.createLinearGradient(0,0,W,0);[[0,.95],[.35,.8],[.7,.34],[1,0]].forEach(([k,a])=>bgc.addColorStop(k,`hsla(${hue(i)},38%,34%,${a})`));g.fillStyle=bgc;g.fillRect(0,0,W,H);g.drawImage(im,0,0);
      CUSTOM.face=CUSTOM.face||new Set;CUSTOM.face.add(i);face[i]=FACE.blink[i]=FACE.smile[i]=FACE.angry[i]=c.toDataURL()}),
    ...Object.entries(m.units||{}).map(async([t,o])=>{const im=await load(o.src||o);if(im)CUSTOM.units[t]={im,frames:o.frames||2,tags:o.tags,dur:o.dur}})
  ]).then(()=>{SPR.clear();ICON.clear();if(HQ)renderHQ();if(picking()){delete $('card').dataset.k;showSetup()}ui()})}).catch(()=>{});

setTimeout(()=>BGL.forEach(bgImg),3000); // cenários de combate carregam enquanto se joga no mapa
