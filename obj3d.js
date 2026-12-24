/* OBJ3D INICIO — cajas, latas y packs. Con foto (src) el objeto es la propia foto, de una pieza (createPhoto);
   sin foto, volumen 3D con CSS puro (sin WebGL ni Blender, ~0 coste en móvil).
   API:  Obj3D.create(kind,{src,raw,h,packSrc,lite,onopen}) -> {el,open(),cut(),opened,whenOpen(fn)}
   kind: 'box' (caja 36 sobres, tapa con bisagra) | 'etb' (tapa con bisagra) | 'tin' (lata, tapa que se levanta)
         | 'blister' (pack con carta promo, cubierta que se abre) | 'pack' (sobre, losa fina)
   Auto: cualquier <img data-o3="kind"> y la foto de la caja entera (.bx-box) se convierten solas.
   Obj3D.scan(root) fuerza la conversión; Obj3D.KINDS se puede ampliar desde otros hilos. */
(function(){
if(window.Obj3D)return;
const KINDS={
 box:{asp:1.3,dep:.62,open:'hinge',packs:4,seal:true},
 etb:{asp:1.12,dep:.5,open:'hinge',packs:4,seal:true},
 tin:{asp:1.0,dep:.42,open:'lift',packs:4,seal:true,metal:true},
 blister:{asp:.82,dep:.1,min:14,open:'cover',packs:3,seal:false,promo:true},
 pack:{asp:.52,dep:.035,min:7,open:null,packs:0,seal:false}
};
const css=`
.o3w{display:block;margin:0 auto;padding:calc(var(--h,220px)*.62) 0 26px;width:max-content;max-width:100%}
.o3{--w:260px;--h:200px;--d:120px;--rx:-16deg;--ry:-30deg;--col:#2b3a67;--col2:#16203d;--in:#0d1226;position:relative;width:var(--w);height:var(--h);perspective:1100px;touch-action:pan-y;user-select:none;-webkit-user-select:none;cursor:grab;-webkit-tap-highlight-color:transparent}
.o3.drag{cursor:grabbing}
.o3::after{content:"";position:absolute;left:-8%;right:-8%;bottom:calc(var(--d)*-.42);height:calc(var(--d)*.8);background:radial-gradient(ellipse at 50% 50%,#000a,#0000 68%);transform:translateY(8px) scaleY(.6);pointer-events:none;z-index:-1}
.o3-obj{position:absolute;inset:0;transform-style:preserve-3d;transform:rotateX(var(--rx)) rotateY(var(--ry));transition:transform .55s cubic-bezier(.2,.8,.3,1)}
.o3.drag .o3-obj{transition:none}
.o3-sw{position:absolute;inset:0;transform-style:preserve-3d;animation:o3sw 6s ease-in-out infinite alternate}
.o3.drag .o3-sw,.o3.lite .o3-sw{animation:none}
@keyframes o3sw{from{transform:rotateY(-7deg)}to{transform:rotateY(7deg)}}
.o3 .f,.o3 .p,.o3 .sp{position:absolute;display:block}
.o3 .f{left:50%;top:50%;backface-visibility:hidden;-webkit-backface-visibility:hidden}
.o3 .fr,.o3 .bk,.o3 .ib{width:var(--w);height:var(--h)}
.o3 .sl,.o3 .sr,.o3 .il,.o3 .ir{width:var(--d);height:var(--h)}
.o3 .tp,.o3 .bt,.o3 .if{width:var(--w);height:var(--d)}
.o3 .fr{transform:translate(-50%,-50%) translateZ(calc(var(--d)/2));background:var(--img) 0 0/100% 100% no-repeat,var(--col);border-radius:5px}
.o3 .bk{transform:translate(-50%,-50%) rotateY(180deg) translateZ(calc(var(--d)/2));background:radial-gradient(circle at 50% 50%,#ffffff14 0 22%,#0000 23%),linear-gradient(160deg,var(--col),var(--col2))}
.o3 .sl{transform:translate(-50%,-50%) rotateY(-90deg) translateZ(calc(var(--w)/2))}
.o3 .sr{transform:translate(-50%,-50%) rotateY(90deg) translateZ(calc(var(--w)/2))}
.o3 .tp{transform:translate(-50%,-50%) rotateX(90deg) translateZ(calc(var(--h)/2))}
.o3 .bt{transform:translate(-50%,-50%) rotateX(-90deg) translateZ(calc(var(--h)/2));background:#0006}
.o3 .sl,.o3 .sr,.o3 .tp{background:linear-gradient(90deg,#0006,#fff1 45%,#0005),linear-gradient(var(--col),var(--col2));border-radius:2px}
.o3 .ib{transform:translate(-50%,-50%) translateZ(calc(var(--d)/-2 + 1px));background:linear-gradient(180deg,#000a,var(--in) 30%)}
.o3 .il{transform:translate(-50%,-50%) rotateY(90deg) translateZ(calc(var(--w)/-2 + 1px));background:linear-gradient(90deg,#000b,var(--in))}
.o3 .ir{transform:translate(-50%,-50%) rotateY(-90deg) translateZ(calc(var(--w)/-2 + 1px));background:linear-gradient(90deg,#000b,var(--in))}
.o3 .if{transform:translate(-50%,-50%) rotateX(90deg) translateZ(calc(var(--h)/-2 + 1px));background:#05070f}
.o3.tin .sl,.o3.tin .sr,.o3.tin .tp,.o3.tin .bk,.o3.tin .bt{background:linear-gradient(90deg,#8d96a8,#f1f4fa 32%,#9aa3b5 58%,#dfe4ee 82%,#8d96a8),var(--col);background-blend-mode:overlay,normal}
.o3.tin .fr{border-radius:9px}
/* Tapa */
.o3 .lid{position:absolute;left:50%;top:50%;width:0;height:0;transform-style:preserve-3d;transform:translate3d(var(--lx,0px),calc(var(--h)/-2 + var(--ly,0px)),calc(var(--d)/-2 + var(--lz,0px))) rotateX(var(--la,0deg)) rotateZ(var(--lr,0deg));transition:transform 1s cubic-bezier(.3,1.25,.5,1)}
.o3 .lid .p{left:calc(var(--w)/-2);top:0;width:var(--w);height:var(--d);transform-origin:50% 0;backface-visibility:hidden;-webkit-backface-visibility:hidden}
.o3 .lid .o{transform:rotateX(90deg);background:linear-gradient(180deg,#ffffff30,#0000 40%,#0004),linear-gradient(var(--col),var(--col2));border-radius:3px}
.o3 .lid .n{transform:rotateX(90deg) rotateY(180deg);background:linear-gradient(var(--col2),#05070f)}
.o3.tin .lid .o{background:linear-gradient(120deg,#cfd6e4,#fff 40%,#98a2b6),var(--col);background-blend-mode:overlay,normal}
.o3.hinge.open .lid{--la:114deg}
.o3.lift.open .lid{--ly:calc(var(--h)*-.6);--lz:0px;--la:8deg;--lr:-4deg}
/* Cubierta (blister) */
.o3 .cov{position:absolute;left:50%;top:50%;width:0;height:0;transform-style:preserve-3d;transform:translate3d(calc(var(--w)/-2),0,calc(var(--d)/2)) rotateY(var(--ca,0deg));transition:transform 1.1s cubic-bezier(.3,1.15,.5,1)}
.o3 .cov .p{left:0;top:calc(var(--h)/-2);width:var(--w);height:var(--h);backface-visibility:hidden;-webkit-backface-visibility:hidden}
.o3 .cov .o{transform-origin:0 50%;background:var(--img) 0 0/100% 100% no-repeat,var(--col);border-radius:5px}
.o3 .cov .n{transform-origin:0 50%;transform:rotateY(180deg) translateX(calc(var(--w)*-1));background:linear-gradient(135deg,#ffffff22,#0000),var(--col2);border-radius:5px}
.o3.cover.open{--ca:-135deg}
/* Contenido */
.o3 .sp{left:50%;top:50%;width:var(--pw);height:var(--ph);background:var(--pk,none) 0 0/100% 100% no-repeat,linear-gradient(160deg,#f5c64b,#ff7a59 52%,#7b3fd1);border-radius:3px;box-shadow:0 0 8px #0009;transform:translate(-50%,-50%) translate3d(var(--sx),var(--sy),var(--sz));transition:transform .9s cubic-bezier(.2,1.2,.4,1) var(--dl,0s)}
.o3.open .sp{transform:translate(-50%,-50%) translate3d(var(--sx),calc(var(--sy) + var(--up,0px)),var(--sz))}
.o3 .sp.promo{background:url(img/dorso.webp) 0 0/100% 100% no-repeat,#274690;border-radius:5px}
/* Precinto */
.o3 .seal{position:absolute;left:0;right:0;top:7%;height:15%;cursor:ew-resize;touch-action:none;--pg:0;outline:none}
.o3 .seal b{position:absolute;top:0;bottom:0;width:50%;background:linear-gradient(100deg,#fff0 18%,#ffffff66 34%,#fff0 52%),#ffffff1c;border-block:1px solid #ffffffa0;transition:transform .5s ease-in,opacity .5s}
.o3 .seal .a{left:0}.o3 .seal .b{right:0}
.o3 .seal::before{content:"";position:absolute;left:0;top:50%;height:0;width:calc(var(--pg)*100%);border-top:2px solid #ffe28a;filter:drop-shadow(0 0 4px #ffd24a);z-index:2}
.o3 .seal::after{content:"";position:absolute;left:4%;right:4%;top:50%;border-top:1.5px dashed #ffffffb0}
.o3 .seal i{position:absolute;top:50%;left:calc(var(--pg)*100%);transform:translate(-50%,-52%) rotate(-12deg);font:normal 18px/1 sans-serif;filter:drop-shadow(0 1px 2px #000);z-index:3;pointer-events:none}
.o3 .seal em{position:absolute;left:0;right:0;top:115%;text-align:center;font:800 11px/1.1 Nunito,sans-serif;color:#fff;text-shadow:0 1px 3px #000;pointer-events:none;animation:o3h 1.6s ease-in-out infinite}
@keyframes o3h{50%{opacity:.45}}
.o3.cut .seal .a{transform:translate(-45%,-70%) rotate(-14deg);opacity:0}
.o3.cut .seal .b{transform:translate(45%,-70%) rotate(14deg);opacity:0}
.o3.cut .seal em,.o3.cut .seal::before,.o3.cut .seal::after,.o3.cut .seal i,.o3.open .seal{opacity:0;pointer-events:none}
.o3.hint .o3-obj{animation:o3sh .45s}
@keyframes o3sh{25%{transform:rotateX(var(--rx)) rotateY(calc(var(--ry) - 6deg))}75%{transform:rotateX(var(--rx)) rotateY(calc(var(--ry) + 6deg))}}
/* Producto con foto: una sola pieza sobre la mesa */
.o3w.o3p{position:relative;width:min(460px,100%);box-sizing:border-box;padding:calc(var(--h)*.5 + 18px) 10px 80px;isolation:isolate}
.o3p .o3f{position:relative;width:max-content;max-width:86%;margin:0 auto;touch-action:pan-y;cursor:ew-resize;user-select:none;-webkit-user-select:none;line-height:0}
.o3p .o3f::before{content:"";position:absolute;left:-8%;right:-8%;bottom:-13px;height:30px;background:radial-gradient(ellipse at 50% 50%,#000d,#0007 45%,#0000 70%)}
.o3p .fi{position:relative;z-index:1;display:block;max-width:100%;max-height:var(--h);width:auto;height:auto;-webkit-user-drag:none}
.o3p .raw .fi{border-radius:8px}
.o3p .fp{position:absolute;z-index:0;left:50%;top:6%;height:74%;aspect-ratio:.56;background:linear-gradient(160deg,#f5c64b,#ff7a59 52%,#7b3fd1) center/100% 100% no-repeat;border-radius:3px;opacity:0;transform:translate(-50%,0);transition:transform .8s cubic-bezier(.2,1.2,.4,1) var(--dl),opacity .12s var(--dl)}
.o3p.open .fp{opacity:1;transform:translate(calc(-50% + var(--k)*62%),calc(var(--up)*-1)) rotate(calc(var(--k)*7deg))}
.o3p .seal{position:absolute;z-index:2;left:1%;right:1%;top:44%;height:26px;--pg:0;outline:none}
.o3p .seal b{position:absolute;top:0;bottom:0;width:50%;background:linear-gradient(100deg,#fff0 18%,#ffffff8c 34%,#fff0 52%),#ffffff38;border-block:1px solid #ffffffc0;box-shadow:0 1px 3px #0005;transition:transform .5s ease-in,opacity .5s}
.o3p .seal .a{left:0}.o3p .seal .b{right:0}
.o3p .seal::before{content:"";position:absolute;z-index:2;left:0;top:50%;width:calc(var(--pg)*100%);border-top:2px solid #ffe28a;filter:drop-shadow(0 0 4px #ffd24a)}
.o3p .seal::after{content:"";position:absolute;left:3%;right:3%;top:50%;border-top:1.5px dashed #fff}
.o3p .seal i{position:absolute;z-index:3;top:50%;left:calc(var(--pg)*100%);transform:translate(-50%,-52%);font:normal 22px/1 sans-serif;color:#fff;text-shadow:0 1px 3px #000}
.o3p .seal:focus-visible{outline:3px solid #ffcf6b}
.o3p .o3tip{position:absolute;left:0;right:0;bottom:11px;text-align:center;font:800 13px/1.2 Nunito,sans-serif;color:#ffe3a6;text-shadow:0 1px 3px #000;transition:opacity .3s}
.o3p.cut .seal .a{transform:translate(-45%,-70%) rotate(-14deg);opacity:0}.o3p.cut .seal .b{transform:translate(45%,-70%) rotate(14deg);opacity:0}
.o3p.cut .seal::before,.o3p.cut .seal::after,.o3p.cut .seal i,.o3p.cut .o3tip{opacity:0}
.o3p.hint .o3f{animation:o3nud .4s}@keyframes o3nud{25%{transform:translateX(-5px)}75%{transform:translateX(5px)}}
@media(prefers-reduced-motion:reduce){.o3p .fp,.o3p .seal b{transition:none}.o3p.hint .o3f{animation:none}}
/* Sobre con volumen y luz de plástico */
.booster.real .gloss::before{content:"";position:absolute;top:0;bottom:0;left:50%;height:100%;aspect-ratio:var(--pa,.56);transform:translateX(-50%);background:linear-gradient(90deg,rgba(0,0,0,.46),rgba(0,0,0,0) 11%,rgba(255,255,255,.24) 21%,rgba(255,255,255,0) 35%,rgba(0,0,0,0) 76%,rgba(0,0,0,.42)),repeating-linear-gradient(180deg,rgba(255,255,255,.32) 0 1.5px,rgba(0,0,0,.38) 1.5px 3.5px) 0 0/100% 5% no-repeat,repeating-linear-gradient(180deg,rgba(0,0,0,.38) 0 1.5px,rgba(255,255,255,.3) 1.5px 3.5px) 0 100%/100% 4.5% no-repeat,radial-gradient(ellipse at 50% 42%,rgba(255,255,255,.16),rgba(255,255,255,0) 62%),linear-gradient(180deg,rgba(255,255,255,.18),rgba(255,255,255,0) 24%,rgba(255,255,255,0) 68%,rgba(0,0,0,.32)),linear-gradient(118deg,rgba(255,255,255,0) 36%,rgba(255,255,255,.28) 45%,rgba(255,255,255,0) 54%);pointer-events:none}
@media(prefers-reduced-motion:reduce){.o3-sw{animation:none}.o3-obj,.o3 .lid,.o3 .cov,.o3 .sp,.o3 .seal b{transition:none}}
`;
const stl=document.createElement('style');stl.id='o3-css';stl.textContent=css;document.head.appendChild(stl);
const avgCache=new Map(),clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
function probe(src){if(avgCache.has(src))return avgCache.get(src);const p=new Promise(res=>{const im=new Image();im.onload=()=>{let col=null;try{const c=document.createElement('canvas');c.width=c.height=16;const x=c.getContext('2d');x.drawImage(im,0,0,16,16);const d=x.getImageData(0,0,16,16).data;let r=0,g=0,b=0,n=0;for(let i=0;i<d.length;i+=4){if(d[i+3]<200)continue;const mx=Math.max(d[i],d[i+1],d[i+2]),mn=Math.min(d[i],d[i+1],d[i+2]),w=.15+(mx-mn)/255;r+=d[i]*w;g+=d[i+1]*w;b+=d[i+2]*w;n+=w}if(n)col=[r/n,g/n,b/n]}catch(e){}res({asp:im.naturalWidth/Math.max(1,im.naturalHeight),col})};im.onerror=()=>res(null);im.src=src});avgCache.set(src,p);return p}
const rgb=(c,k)=>`rgb(${c.map(v=>Math.round(clamp(v*k,0,255))).join(',')})`;
/* Con foto real, el objeto ES la foto recortada: una sola pieza de pie sobre la mesa de la tienda.
   Al cortar el precinto, los sobres asoman por detrás. */
function createPhoto(kind,o){const K=KINDS[kind]||KINDS.box,H=o.h||220,w0=document.createElement('div');w0.className='o3w o3p';w0.style.setProperty('--h',H+'px');
 const back=window.Tienda&&Tienda.backdrop?Tienda.backdrop():null;if(back)w0.appendChild(back);
 const el=document.createElement('div');el.className='o3f '+kind+(o.raw?' raw':'');const n=Math.min(K.packs||0,4);
 for(let i=0;i<n;i++){const p=document.createElement('i');p.className='fp';p.style.cssText=`--k:${i-(n-1)/2};--dl:${(i*.08).toFixed(2)}s;--up:${i%2?58:50}%`+(o.packSrc?`;background-image:url("${String(o.packSrc).replace(/"/g,'%22')}")`:'');el.appendChild(p)}
 const im=document.createElement('img');im.className='fi';im.src=o.src;im.alt=o.alt||'';im.draggable=false;el.appendChild(im);
 const sl=document.createElement('span');sl.className='seal';sl.setAttribute('role','button');sl.tabIndex=0;sl.setAttribute('aria-label','Cortar el precinto');sl.innerHTML='<b class="a"></b><b class="b"></b><i>✂</i>';el.appendChild(sl);w0.appendChild(el);
 const tip=document.createElement('em');tip.className='o3tip';tip.textContent='Desliza para cortar el precinto';w0.appendChild(tip);
 const calm=()=>matchMedia('(prefers-reduced-motion:reduce)').matches;let opened=false,done=false,cutting=false,s=null;const waiters=[];
 const api={el:w0,kind,get opened(){return opened},whenOpen(fn){done?fn():waiters.push(fn)},open:doOpen,cut:doCut};
 function doOpen(){if(opened)return;opened=true;w0.classList.add('cut','open');setTimeout(()=>{done=true;try{o.onopen&&o.onopen(api)}catch(e){}waiters.splice(0).forEach(f=>{try{f()}catch(e){}});el.dispatchEvent(new CustomEvent('o3:open',{bubbles:true}))},calm()?0:950)}
 function doCut(){if(opened||cutting)return;cutting=true;w0.classList.add('cut');setTimeout(doOpen,calm()?0:320)}
 el.addEventListener('pointerdown',e=>{s={x:e.clientX,w:el.getBoundingClientRect().width||200,m:0};try{el.setPointerCapture(e.pointerId)}catch(_){}});
 el.addEventListener('pointermove',e=>{if(!s||opened||cutting)return;const t=Math.abs(e.clientX-s.x);s.m=Math.max(s.m,t);sl.style.setProperty('--pg',clamp(t/(s.w*.6),0,1));if(t>s.w*.58){s=null;doCut()}});
 const up=()=>{if(s&&!cutting){sl.style.setProperty('--pg',0);if(s.m<6&&!opened){w0.classList.add('hint');setTimeout(()=>w0.classList.remove('hint'),450)}}s=null};el.addEventListener('pointerup',up);el.addEventListener('pointercancel',up);
 sl.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();doCut()}});
 w0._o3=api;return api}
function create(kind,o){o=o||{};if(o.src&&!o.lite&&kind!=='pack')return createPhoto(kind,o);const K=KINDS[kind]||KINDS.box,lite=!!o.lite,H0=o.h||220;let H=H0;
 const w0=document.createElement('div');w0.className='o3w'+(lite?' lite':'');w0.style.setProperty('--h',H+'px');
 const open=K.open,seal=K.seal&&!lite,hasIn=!!open&&!lite;
 const sp=hasIn?Math.min(K.packs,4):0,N=sp+(K.promo&&hasIn?1:0);
 let h='<div class="o3-obj"><div class="o3-sw">';
 if(hasIn){h+=open==='cover'?'<i class="f ib"></i>':'<i class="f ib"></i><i class="f if"></i>';for(let i=0;i<N;i++)h+=`<i class="sp${i>=sp?' promo':''}"></i>`}
 h+='<i class="f bk"></i><i class="f sl"></i><i class="f sr"></i><i class="f bt"></i>';
 if(open==='cover')h+='<div class="cov"><i class="p o"></i><i class="p n"></i></div><i class="f tp"></i>';
 else{h+='<i class="f fr">'+(seal?'<span class="seal" role="button" tabindex="0" aria-label="Cortar el precinto"><b class="a"></b><b class="b"></b><i>✂</i><em>✂ desliza para cortar el precinto</em></span>':'')+'</i>';
  h+=open?'<div class="lid"><i class="p o"></i><i class="p n"></i></div>':'<i class="f tp"></i>'}
 h+='</div></div>';
 const el=document.createElement('div');el.className=`o3 ${kind} ${open||''}${lite?' lite':''}`;el.innerHTML=h;w0.appendChild(el);
 if(o.src)el.style.setProperty('--img',`url("${String(o.src).replace(/"/g,'%22')}")`);
 if(o.packSrc)el.style.setProperty('--pk',`url("${String(o.packSrc).replace(/"/g,'%22')}")`);
 if(lite){el.style.setProperty('--ry','-34deg');el.style.setProperty('--rx','-12deg')}
 let opened=false,cutting=false,rx=lite?-12:-16,ry=lite?-34:-30;const waiters=[];
 function dims(asp){asp=clamp(asp||K.asp,.4,1.9);if(!lite){const mx=Math.max(150,Math.min(innerWidth,560)*.8),ex=asp*(.87+.5*(K.dep||.5));H=Math.min(H0,Math.round(mx/ex))}const w=Math.round(H*asp),d=Math.max(K.min||6,Math.round(w*K.dep));
  el.style.setProperty('--w',w+'px');el.style.setProperty('--h',H+'px');el.style.setProperty('--d',d+'px');w0.style.setProperty('--h',H+'px');
  const sps=el.querySelectorAll('.sp');if(!sps.length)return;
  const cover=open==='cover';let ph=cover?H*.62:H*.52,pw=ph*.52;const sc=Math.min(sp,4)||1,gap=Math.min(pw*1.08,w*.8/sc);pw=Math.min(pw,gap*.96);ph=pw/.52;
  sps.forEach((s,i)=>{const promo=s.classList.contains('promo');let x,z,y,pwx=pw,phx=ph;
   if(promo){pwx=pw*1.15;phx=pwx*1.4}
   if(cover){x=promo?w*.28:(i-(sp-1)/2)*gap*.78-(w*.1);x=promo?w*.26:-w*.2+(i-(sp-1)/2)*gap*.7;y=promo?0:H*.05;z=-d/2+(promo?2:3)+i*.4}
   else{x=(i-(sp-1)/2)*gap;z=(i%2?1:-1)*d*.13;y=-H/2+ph/2+8;s.style.setProperty('--up',-(ph*.66+(i%2)*H*.05)+'px')}
   s.style.setProperty('--sx',x.toFixed(1)+'px');s.style.setProperty('--sy',y.toFixed(1)+'px');s.style.setProperty('--sz',z.toFixed(1)+'px');s.style.setProperty('--pw',pwx.toFixed(1)+'px');s.style.setProperty('--ph',phx.toFixed(1)+'px');s.style.setProperty('--dl',(i*.09).toFixed(2)+'s')})}
 dims(K.asp);
 if(o.src)probe(o.src).then(r=>{if(!r)return;if(!o.aspect)dims(r.asp);if(r.col){const c=r.col;el.style.setProperty('--col',rgb(c,.62));el.style.setProperty('--col2',rgb(c,.3));el.style.setProperty('--in',rgb(c,.14))}});
 const api={el:w0,kind,get opened(){return opened},whenOpen(fn){opened&&!cutting?fn():waiters.push(fn)},open:doOpen,cut:doCut};
 function doOpen(){if(opened||!open)return;opened=true;el.classList.add('open');setTimeout(()=>{try{o.onopen&&o.onopen(api)}catch(e){}waiters.splice(0).forEach(f=>{try{f()}catch(e){}});el.dispatchEvent(new CustomEvent('o3:open',{bubbles:true}))},reduceMotion()?0:850)}
 function doCut(){if(opened||cutting)return;cutting=true;if(seal){el.classList.add('cut');setTimeout(doOpen,reduceMotion()?0:360)}else doOpen()}
 const reduceMotion=()=>matchMedia('(prefers-reduced-motion:reduce)').matches;
 api.whenOpen=fn=>{if(opened)setTimeout(fn,reduceMotion()?0:850);else waiters.push(fn)};
 if(!lite){
  const paint=()=>{el.style.setProperty('--rx',rx+'deg');el.style.setProperty('--ry',ry+'deg')};let g=null;
  el.addEventListener('pointerdown',e=>{if(e.target.closest('.seal'))return;g={x:e.clientX,y:e.clientY,m:0};try{el.setPointerCapture(e.pointerId)}catch(_){}el.classList.add('drag')});
  el.addEventListener('pointermove',e=>{if(!g)return;const dx=e.clientX-g.x,dy=e.clientY-g.y;g.x=e.clientX;g.y=e.clientY;g.m+=Math.abs(dx)+Math.abs(dy);ry=clamp(ry+dx*.6,-88,88);rx=clamp(rx-dy*.35,-50,12);paint()});
  const end=()=>{if(!g)return;const tap=g.m<6;g=null;el.classList.remove('drag');if(tap&&!opened){if(seal){el.classList.add('hint');setTimeout(()=>el.classList.remove('hint'),500)}else doOpen()}};
  el.addEventListener('pointerup',end);el.addEventListener('pointercancel',end);
  const sl=el.querySelector('.seal');
  if(sl){let s=null;sl.addEventListener('pointerdown',e=>{e.stopPropagation();s={x:e.clientX,w:sl.getBoundingClientRect().width||200};try{sl.setPointerCapture(e.pointerId)}catch(_){}});
   sl.addEventListener('pointermove',e=>{if(!s)return;const t=Math.abs(e.clientX-s.x);sl.style.setProperty('--pg',clamp(t/(s.w*.75),0,1));if(t>s.w*.7){s=null;doCut()}});
   const up=()=>{if(s&&!cutting)sl.style.setProperty('--pg',0);s=null};sl.addEventListener('pointerup',up);sl.addEventListener('pointercancel',up);
   sl.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();doCut()}})}
 }
 w0._o3=api;return api}
/* Conversión automática de <img> */
function upgrade(img,kind){if(!img||img._o3done||!img.parentNode)return;img._o3done=1;const src=img.currentSrc||img.src;if(!src)return;
 const a=create(kind||img.dataset.o3||'box',{src,alt:img.alt,raw:img.classList.contains('raw'),h:clamp(Math.round(innerHeight*.3),150,250),packSrc:(document.querySelector('#booster .pack-body')||{}).src||''});
 a.el.dataset.o3done='1';img.replaceWith(a.el);return a}
function scan(root){(root||document).querySelectorAll('img[data-o3],#boxOv img.bx-box').forEach(i=>upgrade(i,i.dataset.o3||'box'))}
function watch(sel,fn){const t=document.querySelector(sel);if(!t)return;fn(t);new MutationObserver(()=>fn(t)).observe(t,{childList:true,subtree:true})}
function boot(){watch('#boxOv',scan)}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot);else boot();
/* «Abrir el primer sobre»: antes de abrir, la caja se corta y se abre de verdad */
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('#boxOv [data-a="next"]');if(!b||b._go)return;const a=(b.closest('#boxOv').querySelector('.o3w')||{})._o3;if(!a||a.opened)return;
 e.stopImmediatePropagation();e.preventDefault();b.disabled=true;a.cut();a.whenOpen(()=>{if(!b.isConnected)return;b.disabled=false;b._go=true;b.click();b._go=false})},true);
/* Sobre que se va a abrir: la luz se ajusta a la proporción real de la foto */
const pa=new Map();
function paSet(){document.querySelectorAll('.booster.real .gloss').forEach(g=>{const m=(g.getAttribute('style')||'').match(/url\(["']?([^"')]+)/);const a=m&&pa.get(m[1]);if(a)g.style.setProperty('--pa',a)})}
if(typeof boosterHTML==='function'){const b0=boosterHTML;boosterHTML=function(){const h=b0.apply(this,arguments);try{const src=typeof selectedPack!=='undefined'&&selectedPack;if(src){if(pa.has(src))return h.replace('<span class="gloss" style="','<span class="gloss" style="--pa:'+pa.get(src)+';');probe(src).then(r=>{if(r){pa.set(src,clamp(r.asp,.3,1.2).toFixed(3));paSet()}})}}catch(e){}return h}}
window.Obj3D={create,scan,upgrade,KINDS};
})();
/* OBJ3D FIN */
