/* Genera img/tienda.webp: la pared de la tienda con fotos reales de cajas, ETB, latas y sobres.
   Uso: node herramientas/estanteria.cjs http://localhost:8080   (la web en marcha, con /api/pack funcionando; necesita Playwright)
   Los números son ids de producto de TCGplayer; para cambiar lo expuesto basta con cambiar las listas. */
const fs=require('fs'),path=require('path'),{chromium}=require('playwright');
const IDS=JSON.parse(fs.readFileSync(path.join(__dirname,'estanteria.json'),'utf8'));
(async()=>{
const b=await chromium.launch(),p=await b.newPage({viewport:{width:800,height:540},deviceScaleFactor:2});
await p.goto(process.argv[2]||'http://localhost:8080',{waitUntil:'domcontentloaded'});
const uri=await p.evaluate(async IDS=>{
 const all=[...new Set([...IDS.izquierda,...IDS.derecha,IDS.panel].flat())],im=new Map();
 await Promise.all(all.map(async id=>{const c=await cutoutPack(id);if(!c)throw Error('sin foto: '+id);const i=new Image();i.src=c.src;await i.decode();im.set(id,i)}));
 await document.fonts.load("28px 'Lilita One'");
 const cv=document.createElement('canvas');cv.width=1600;cv.height=1080;const x=cv.getContext('2d');x.scale(2,2);x.imageSmoothingQuality='high';
 const R=(c,a,y,w,h)=>{x.fillStyle=c;x.fillRect(a,y,w,h)},G=(y0,y1,...c)=>{const g=x.createLinearGradient(0,y0,0,y1);c.forEach((k,i)=>g.addColorStop(i/(c.length-1),k));return g};
 const put=(i,a,base,w,h)=>{x.save();x.shadowColor='#000a';x.shadowBlur=9;x.shadowOffsetY=2;x.drawImage(i,a,base-h,w,h);x.restore()};
 R(G(0,540,'#1b4a55','#2f6f72'),0,0,800,540);
 const H=112;
 [212,338,464].forEach((y,n)=>[[14,262,IDS.izquierda[n]],[538,786,IDS.derecha[n]]].forEach(([a,z,ids])=>{
  R('#0f2733',a-6,y-H-6,z-a+12,H+6);R(G(y-H*.7,y,'#ffd98a00','#ffd98a55'),a-6,y-H*.7,z-a+12,H*.7);
  /* cada producto a la altura del estante; si no caben, se encogen todos por igual */
  const box=ids.map(id=>{const i=im.get(id),r=i.width/i.height,h=Math.min(100,92/r);return [i,h*r,h]}),gap=6,room=z-a-gap*(ids.length-1),sum=box.reduce((s,o)=>s+o[1],0),k=Math.min(1,room/sum);
  let px=a+(z-a-sum*k-gap*(ids.length-1))/2;box.forEach(([i,w,h])=>{put(i,px,y+1,w*k,h*k);px+=w*k+gap});
  R(G(y-H-6,y-H+16,'#000a','#0000'),a-6,y-H-6,z-a+12,22);
  R('#a9743f',a-10,y,z-a+20,11);R('#dba765',a-10,y,z-a+20,3);R('#0005',a-10,y+11,z-a+20,7)}));
 [4,262,528,786].forEach(a=>{R('#7d5229',a,92,11,448);R('#b98247',a,92,3,448)});
 /* panel central con sobres colgados y rótulo */
 x.fillStyle='#d9b98c';x.strokeStyle='#7d5229';x.lineWidth=7;x.beginPath();x.roundRect(284,206,232,274,6);x.fill();x.stroke();
 IDS.panel.forEach((id,n)=>{const c=n%5,r=n/5|0,i=im.get(id),w=39,h=Math.min(75,w*i.height/i.width),a=294.5+c*43,y=219+r*86;R('#5d3b1c',a+w/2-1.5,y-7,3,9);put(i,a,y+h,w,h)});
 R('#2a1a0d',319,60,3,62);R('#2a1a0d',479,60,3,62);
 x.fillStyle='#2b1830';x.beginPath();x.roundRect(272,118,256,66,12);x.fill();x.strokeStyle='#ffcf6b';x.lineWidth=3;x.beginPath();x.roundRect(278,124,244,54,9);x.stroke();
 x.fillStyle='#fff1c9';x.font="28px 'Lilita One'";x.textAlign='center';x.fillText('Sobres y cartas',400,161);
 [138,400,662].forEach(a=>{x.fillStyle=G(70,470,'#ffe9ae50','#ffe9ae00');x.fill(new Path2D(`M${a-150} 470L${a-24} 70H${a+24}L${a+150} 470Z`));R('#1a0f07',a-2,0,4,42);x.fillStyle='#c9503a';x.fill(new Path2D(`M${a-34} 72Q${a-30} 40 ${a} 40T${a+34} 72Z`));x.fillStyle='#fff3c4';x.beginPath();x.ellipse(a,72,34,6,0,0,7);x.fill()});
 return cv.toDataURL('image/webp',.8)},IDS);
const out=path.join(__dirname,'../img/tienda.webp'),buf=Buffer.from(uri.split(',')[1],'base64');fs.writeFileSync(out,buf);console.log(out,Math.round(buf.length/1024)+' KB');await b.close()})();
