/* HABITACION v2 — «Mi habitación» en 3D con CSS puro (sin WebGL), pensada para móvil. Se carga solo al entrar.
   Empieza cutre y se mejora con monedas (Monedas, del stub de index.html). Cada mejora es un objeto 3D (cubos CSS) colocado en la escena.
   Día/noche según el reloj del móvil. Puerta con paquetes (Paquetes, del stub).
   Lee: pokemonFavsV1 (solo lectura), pokemonHabitacionV1 (envases abiertos, lo rellena el stub), window.Albumes.
   Guarda: pokemonHabitacionMejorasV1 {owned:{id:ts}}. */
(function(){
if(window.Habitacion)return;
const FAV_KEY='pokemonFavsV1',LOG_KEY='pokemonHabitacionV1',UP_KEY='pokemonHabitacionMejorasV1';
const rd=(k,d)=>{try{const v=JSON.parse(localStorage.getItem(k));return v==null?d:v}catch(e){return d}};
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const UPS=[
 {id:'planta',ico:'🪴',n:'Planta de interior',d:'Una maceta con hojas.',p:15},
 {id:'poster',ico:'🖼️',n:'Póster enmarcado',d:'Un cuadro en la pared derecha.',p:20},
 {id:'alfombra',ico:'🟦',n:'Alfombra',d:'Cubre el suelo desnudo.',p:25},
 {id:'lampara',ico:'💡',n:'Lámpara de pie',d:'Cambia la bombilla pelada por luz cálida.',p:30},
 {id:'ventana',ico:'🪟',n:'Ventana con vistas',d:'Quita los tablones: entra la luz del día o la luna.',p:35},
 {id:'estante2',ico:'📚',n:'Estante extra',d:'Una balda más para tus PSA.',p:35},
 {id:'pintura',ico:'🎨',n:'Pintar la pared',d:'Adiós a las manchas y al papel roto.',p:40},
 {id:'libreria',ico:'📖',n:'Librería de álbumes',d:'Sustituye la caja de cartón por una librería.',p:45},
 {id:'vitrina',ico:'🏆',n:'Vitrina giratoria',d:'Tu mejor carta girando bajo un foco.',p:80},
 {id:'estante3',ico:'🗄️',n:'Estantería grande',d:'Otra balda más: hasta 4.',p:80}
];
const css=`
#rmOv{position:fixed;inset:0;z-index:9000;background:radial-gradient(ellipse at 50% 40%,#101a33,#05070f 75%);display:none;flex-direction:column;color:#eaf0ff;font-family:var(--body,Nunito,system-ui,sans-serif);overscroll-behavior:contain;touch-action:none;-webkit-user-select:none;user-select:none}
#rmOv.on{display:flex}
.rm-bar{display:flex;align-items:center;gap:8px;height:52px;padding:0 max(12px,env(safe-area-inset-left));flex:none}
.rm-bar h2{margin:0;font:400 19px/1 var(--display,'Lilita One',system-ui);color:var(--gold,#ffd45a);white-space:nowrap}
.rm-bar .rm-st{flex:1;font-size:11px;font-weight:800;color:#aab6d6;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.rm-bar button,.rm-pg button{border:1px solid #ffffff2e;background:#ffffff14;color:#fff;border-radius:99px;min-width:38px;height:38px;padding:0 14px;font:800 14px var(--body,inherit);cursor:pointer}
.rm-bar button:active,.rm-pg button:active{background:#ffffff30}
.rm-coin{display:flex;align-items:center;gap:4px;height:32px;padding:0 10px;border-radius:99px;background:#ffd45a22;border:1px solid #ffd45a66;color:#ffe28a;font-weight:900;font-size:14px}
.rm-stage{position:relative;flex:1;min-height:0;display:flex;align-items:center;justify-content:center;overflow:hidden;cursor:grab}
.rm-stage.drag{cursor:grabbing}
.rm-cam{position:relative;perspective:var(--P,1100px);perspective-origin:50% 40%}
.rm-room{position:relative;width:var(--W);height:var(--H);transform-style:preserve-3d;transform-origin:50% 50% calc(var(--D)/-2);transform:rotateX(var(--pit,0deg)) rotateY(var(--yaw,0deg));transition:transform .5s cubic-bezier(.2,.8,.3,1)}
.rm-stage.drag .rm-room{transition:none}
.rm-room>div{position:absolute;transform-style:preserve-3d}
.rm-back{left:0;top:0;width:var(--W);height:var(--H);transform:translateZ(calc(var(--D)*-1));background:linear-gradient(#2c303b,#222631);overflow:hidden}
.rm-back .rm-stain{position:absolute;border-radius:50%;background:radial-gradient(ellipse,#0000004d,#0000 70%);pointer-events:none}
.rm-back .rm-peel{position:absolute;background:linear-gradient(135deg,#3a3f4d,#2a2e3a);box-shadow:2px 3px 4px #0006;pointer-events:none}
.rm-back:after{content:"";position:absolute;left:0;right:0;bottom:0;height:4%;background:linear-gradient(#2d241c,#1b140f);border-top:2px solid #433326}
.rm-paint .rm-back{background:repeating-linear-gradient(90deg,#1b2850 0 22px,#18234a 22px 44px),#18234a}
.rm-paint .rm-back .rm-stain,.rm-paint .rm-back .rm-peel{display:none}
.rm-paint .rm-left{background:repeating-linear-gradient(90deg,#16203f 0 22px,#131c38 22px 44px)}
.rm-paint .rm-right{background:repeating-linear-gradient(90deg,#131c38 0 22px,#16203f 22px 44px)}
.rm-left{left:0;top:0;width:var(--D);height:var(--H);transform-origin:0 50%;transform:rotateY(90deg);background:linear-gradient(90deg,#222631,#272b37)}
.rm-right{right:0;top:0;width:var(--D);height:var(--H);transform-origin:100% 50%;transform:rotateY(-90deg);background:linear-gradient(90deg,#272b37,#222631)}
.rm-left:after,.rm-right:after{content:"";position:absolute;inset:0;background:linear-gradient(90deg,#0008,#0000 60%)}
.rm-right:after{background:linear-gradient(270deg,#0008,#0000 60%)}
.rm-floor{left:0;bottom:0;width:var(--W);height:var(--D);transform-origin:50% 100%;transform:rotateX(90deg);background:repeating-linear-gradient(90deg,#3a2f26 0 var(--pl,40px),#2e251d var(--pl,40px) calc(var(--pl,40px)*2)),#2e251d;overflow:hidden}
.rm-floor:after{content:"";position:absolute;inset:0;background:linear-gradient(#0000,#000a)}
.rm-paint .rm-floor{background:repeating-linear-gradient(90deg,#5a4330 0 var(--pl,40px),#4d3828 var(--pl,40px) calc(var(--pl,40px)*2)),#4d3828}
.rm-ceil{left:0;top:0;width:var(--W);height:var(--D);transform-origin:50% 0;transform:rotateX(-90deg);background:#0b0f1d}
/* hora del día */
.rm-amb{position:absolute;inset:0;pointer-events:none;z-index:6}
.rm-night .rm-amb{background:linear-gradient(#050b2255,#050b2288)}
.rm-dusk .rm-amb{background:radial-gradient(ellipse at 0 40%,#ff8a3a33,#ff5a2012 70%)}
.rm-day .rm-amb{background:radial-gradient(ellipse at 0 30%,#fff3c82e,#0000 70%)}
.rm-beam{position:absolute;left:0;top:18%;width:42%;height:34%;background:linear-gradient(90deg,#fff4c855,#fff4c800);transform:skewX(-14deg);filter:blur(2px)}
.rm-night .rm-beam{background:linear-gradient(90deg,#8fb0ff26,#8fb0ff00)}
.rm-dusk .rm-beam{background:linear-gradient(90deg,#ff9a4a44,#ff9a4a00)}
/* cubos */
.cb{position:absolute;transform-style:preserve-3d}
.cb>i{position:absolute;display:block;backface-visibility:hidden;-webkit-backface-visibility:hidden}
.cb.gl>i{backface-visibility:visible;-webkit-backface-visibility:visible}
.rm-lt{position:absolute;pointer-events:none;border-radius:50%}
.rm-pop{animation:rmpop .7s cubic-bezier(.3,1.5,.5,1)}
@keyframes rmpop{from{translate:0 -90px 0;opacity:0}60%{opacity:1}to{translate:0 0 0}}
@media(prefers-reduced-motion:reduce){.rm-pop{animation:none}.rm-room{transition:none}.vt-spin,.pl-sway{animation:none!important}}
.vt-spin{position:absolute;transform-style:preserve-3d;animation:vtsp 9s linear infinite}
@keyframes vtsp{to{transform:rotateY(360deg)}}
.vt-spin>i{position:absolute;inset:0;display:block;backface-visibility:hidden;-webkit-backface-visibility:hidden;border-radius:3px;background-size:cover;background-position:center}
.vt-spin>i.b{transform:rotateY(180deg)}
.pl-lf{position:absolute;backface-visibility:visible;border-radius:50% 50% 8% 8%/90% 90% 10% 10%;background:linear-gradient(90deg,#2f8f4b,#58c06b 50%,#2f8f4b)}
.pl-sway{animation:plsw 4s ease-in-out infinite alternate;transform-origin:50% 100%}
@keyframes plsw{from{transform:rotateZ(-2deg)}to{transform:rotateZ(2deg)}}
.rm-badge{position:absolute;width:16px;height:16px;border-radius:50%;background:#35d07f;box-shadow:0 0 10px #35d07f;border:2px solid #fff;animation:rmb 1.2s ease-in-out infinite alternate}
.rm-badge.w{background:#9aa3b5;box-shadow:none;animation:none}
@keyframes rmb{to{transform:scale(1.35)}}
/* estantes (pared del fondo) */
.rm-unit{position:absolute;border:var(--fr,7px) solid #5a4028;border-radius:4px;background:linear-gradient(#0d1226,#171f3d);box-shadow:inset 0 0 22px #000c,0 8px 24px #000a;z-index:2}
.rm-row{position:absolute;left:0;right:0}
.rm-plank{position:absolute;left:-2px;right:-2px;bottom:0;height:9px;background:linear-gradient(#a5774c,#6e4a2d 55%,#3d2818);box-shadow:0 5px 8px #0009;border-radius:2px}
.rm-cell{position:absolute;display:flex;align-items:flex-end;justify-content:center}
.rm-cell.rm-o3 .o3w{padding:0 0 4px!important;position:absolute;left:50%;bottom:9px;transform:translateX(-50%)}
.rm-cell .o3 .sp{display:none!important}
.rm-cell.rm-sl{padding-bottom:9px;box-sizing:border-box}
.rm-fill{opacity:0;animation:rmin .45s ease forwards}
@keyframes rmin{to{opacity:1}}
@media(prefers-reduced-motion:reduce){.rm-fill{animation:none;opacity:1}}
.rm-slab{position:relative;display:block;border:0;padding:0;margin:0;background:none;cursor:pointer;filter:drop-shadow(0 4px 5px #000c)}
.rm-slab .rm-gl{display:block;width:var(--sw);padding:calc(var(--sw)*.05);border-radius:5px;background:linear-gradient(135deg,#ffffff4d,#ffffff12 40%,#ffffff2e);border:1.5px solid #ffffff7a}
.rm-slab .rm-lb{display:flex;align-items:center;justify-content:space-between;gap:3px;height:calc(var(--sw)*.26);padding:0 4px;border-radius:3px;background:linear-gradient(90deg,#f6efe0,#fffaf0);color:#7c0f1b;margin-bottom:calc(var(--sw)*.05);font:900 calc(var(--sw)*.1)/1 var(--body,system-ui);overflow:hidden}
.rm-slab .rm-lb i{font-style:normal}
.rm-slab .rm-lb b{font:400 calc(var(--sw)*.22)/1 var(--display,system-ui);color:#b3101f}
.rm-slab.g10 .rm-lb{background:linear-gradient(90deg,#ffe28a,#fff3c2)}
.rm-slab img{display:block;width:100%;aspect-ratio:63/88;object-fit:contain;border-radius:3px;background:#0b1020}
.rm-empty{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);width:min(86%,300px);text-align:center;padding:12px;border-radius:12px;background:#000a;border:1px dashed #ffd45a77;color:#ffe9a8;font-size:12px;font-weight:700;line-height:1.35}
.rm-pg{display:flex;align-items:center;justify-content:center;gap:10px;height:56px;flex:none;padding-bottom:env(safe-area-inset-bottom);font-size:12px;font-weight:800;color:#aab6d6}
.rm-pg button[disabled]{opacity:.35}
.rm-pg .rm-up{background:#ffd45a;color:#3b2a06;border-color:#ffd45a}
.rm-tip{position:absolute;left:50%;bottom:10px;transform:translateX(-50%);max-width:88%;padding:7px 12px;border-radius:99px;background:#000c;border:1px solid #ffffff22;font-size:12px;font-weight:800;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;pointer-events:none;opacity:0;transition:opacity .2s;z-index:5}
.rm-tip.on{opacity:1}
.rm-sheet{position:absolute;left:0;right:0;bottom:0;max-height:70%;overflow:auto;background:linear-gradient(#141c36,#0b1122);border-top:1px solid #ffffff2e;border-radius:18px 18px 0 0;padding:14px 14px calc(14px + env(safe-area-inset-bottom));z-index:6;transform:translateY(105%);transition:transform .3s cubic-bezier(.2,.8,.3,1);touch-action:pan-y;-webkit-user-select:none}
.rm-sheet.on{transform:none}
.rm-sheet h3{margin:0 0 4px;font:400 18px var(--display,system-ui);color:var(--gold,#ffd45a);display:flex;justify-content:space-between;align-items:center}
.rm-sheet h3 button{border:0;background:#ffffff14;color:#fff;border-radius:99px;width:34px;height:34px;font-size:15px}
.rm-sheet p.h{margin:0 0 10px;font-size:12px;color:#aab6d6;line-height:1.35}
.rm-up-i{display:flex;align-items:center;gap:10px;padding:9px;margin-bottom:8px;border-radius:12px;background:#ffffff0d;border:1px solid #ffffff18}
.rm-up-i .ic{font-size:26px;width:36px;text-align:center}
.rm-up-i .tx{flex:1;min-width:0}.rm-up-i b{display:block;font-size:14px}.rm-up-i small{font-size:11px;color:#aab6d6}
.rm-up-i button{border:0;border-radius:99px;height:36px;padding:0 14px;font:900 13px var(--body,inherit);background:#ffd45a;color:#3b2a06;white-space:nowrap}
.rm-up-i button[disabled]{background:#ffffff18;color:#ffffff88}
.rm-up-i.own button{background:#2ecc7122;color:#6fe3a0}
.rm-go{display:block;width:100%;margin-top:6px;border:1px dashed #ffffff44;background:none;color:#cfe0ff;border-radius:12px;height:40px;font:800 13px var(--body,inherit)}
`;
const st=document.createElement('style');st.id='rm-css';st.textContent=css;document.head.appendChild(st);

let ov,stage,cam,room,pgEl,stEl,tip,tipT,sheet,coinEl,page=0,items=[],yaw=0,pit=0,lay=null,built=false,tok=0,popId=null,phaseNow='',clk=0;

const owned=()=>(rd(UP_KEY,{owned:{}}).owned)||{};
const has=id=>!!owned()[id];
function phase(){const h=new Date().getHours();return h>=9&&h<18?'day':(h>=6&&h<9)||(h>=18&&h<21)?'dusk':'night'}
function buy(id){const u=UPS.find(x=>x.id===id);if(!u||has(id))return false;const M=window.Monedas;if(!M||!M.spend(u.p,u.n))return false;const o=rd(UP_KEY,{owned:{}});o.owned=o.owned||{};o.owned[id]=Date.now();try{localStorage.setItem(UP_KEY,JSON.stringify(o))}catch(e){}popId=id;return true}

function collect(){
  const fv=rd(FAV_KEY,[]);
  const slabs=fv.filter(f=>f&&f.grade&&f.image).sort((a,b)=>(b.grade.score||0)-(a.grade.score||0)||(b.grade.t||0)-(a.grade.t||0)).map(f=>({t:'slab',f}));
  const log=rd(LOG_KEY,[]).slice().reverse().map(x=>({t:'box',x}));
  return {slabs,log,all:slabs.concat(log),best:slabs[0]?slabs[0].f:(fv.find(f=>f&&f.image)||null)};
}
function layout(){
  const vw=innerWidth,vh=innerHeight,h=vh-52-56;
  const W=Math.min(vw,520),H=Math.max(380,Math.min(h,820)),D=Math.round(W*.5),P=1100;
  const rows=2+(has('estante2')?1:0)+(has('estante3')?1:0),cols=3;
  const uw=W*.88,uh=H*.6,ux=(W-uw)/2,uy=H*.05,fr=7;
  const iw=uw-fr*2,ih=uh-fr*2,cw=iw/cols,rh=ih/rows;
  return {W,H,D,P,cols,rows,uw,uh,ux,uy,fr,cw,rh,per:cols*rows};
}
/* ---- cubos 3D ---- */
function cub(w,h,d,c,cls){
  const e=document.createElement('div');e.className='cb'+(cls?' '+cls:'');e.style.width=w+'px';e.style.height=h+'px';
  const s=c.s||c.f,fs={f:[w,h,`translateZ(${d/2}px)`,0,0],b:[w,h,`rotateY(180deg) translateZ(${d/2}px)`,0,0],l:[d,h,`rotateY(-90deg) translateZ(${w/2}px)`,(w-d)/2,0],r:[d,h,`rotateY(90deg) translateZ(${w/2}px)`,(w-d)/2,0],t:[w,d,`rotateX(90deg) translateZ(${h/2}px)`,0,(h-d)/2],u:[w,d,`rotateX(-90deg) translateZ(${h/2}px)`,0,(h-d)/2]};
  let html='';for(const k in fs){const f=fs[k],bg=c[k]||(k==='u'?'#000':s);if(bg==='none')continue;html+=`<i style="width:${f[0]}px;height:${f[1]}px;left:${f[3]}px;top:${f[4]}px;transform:${f[2]};background:${bg}"></i>`}
  e.innerHTML=html;return e}
const put=(e,x,y,z)=>{e.style.left=x+'px';e.style.top=y+'px';e.style.transform=`translateZ(${z}px)`;return e};
function grp(x,y,z,cls){const e=document.createElement('div');e.className='cb'+(cls?' '+cls:'');e.style.cssText=`left:${x}px;top:${y}px;width:0;height:0;transform:translateZ(${z}px)`;return e}
const wood=(a='#8a6038',b='#5d3d22')=>({f:a,s:b,t:'#a77a4c',u:'#2a1a0e'});
const sh=(base,d)=>`color-mix(in srgb,${base},#000 ${d}%)`;
function addUp(R,id,node){node.dataset.up=id;if(popId===id)node.classList.add('rm-pop');R.appendChild(node)}

function buildRoom(L){
  const {W,H,D}=L,Rm=document.createElement('div');
  Rm.className='rm-room rm-'+phaseNow+(has('pintura')?' rm-paint':'');
  Rm.style.cssText=`--W:${W}px;--H:${H}px;--D:${D}px;--pl:${Math.round(W/11)}px;width:${W}px;height:${H}px`;
  Rm.innerHTML='<div class="rm-ceil"></div><div class="rm-left"></div><div class="rm-right"></div><div class="rm-floor"></div><div class="rm-back"></div>';
  Rm.querySelector('.rm-back').insertAdjacentHTML('beforeend',`<i class="rm-stain" style="left:-6%;top:6%;width:46%;height:22%"></i><i class="rm-stain" style="right:-8%;top:44%;width:52%;height:26%"></i><i class="rm-stain" style="left:30%;bottom:6%;width:40%;height:16%"></i><i class="rm-peel" style="left:72%;top:2%;width:18%;height:11%;clip-path:polygon(0 0,100% 0,60% 100%,0 70%)"></i><i class="rm-peel" style="left:6%;top:70%;width:14%;height:9%;clip-path:polygon(0 30%,100% 0,100% 100%,30% 100%)"></i>`);
  return Rm}
function shelfHTML(L,from,slice){
  let h=`<div class="rm-unit" style="left:${L.ux}px;top:${L.uy}px;width:${L.uw-L.fr*2}px;height:${L.uh-L.fr*2}px;--fr:${L.fr}px">`;
  for(let r=0;r<L.rows;r++)h+=`<div class="rm-row" style="top:${r*L.rh}px;height:${L.rh}px"><div class="rm-plank"></div></div>`;
  slice.forEach((it,k)=>{const r=Math.floor(k/L.cols),col=k%L.cols,x=col*L.cw,y=r*L.rh,cellH=L.rh-9,delay=Math.min(k*35,450);
    if(it.t==='slab'){const f=it.f,sw=Math.min(L.cw*.74,cellH/1.85),sc=f.grade.score;
      h+=`<div class="rm-cell rm-sl rm-fill" style="left:${x}px;top:${y}px;width:${L.cw}px;height:${L.rh}px;animation-delay:${delay}ms"><button type="button" class="rm-slab ${sc===10?'g10':''}" data-i="${from+k}" style="--sw:${sw.toFixed(1)}px" aria-label="${esc(f.name)} PSA ${sc}"><span class="rm-gl"><span class="rm-lb"><i>PSA</i><b>${sc}</b></span><img loading="lazy" decoding="async" alt="${esc(f.name)}" src="${esc(f.image)}/low.webp"></span></button></div>`}
    else h+=`<div class="rm-cell rm-o3 rm-fill" data-i="${from+k}" style="left:${x}px;top:${y}px;width:${L.cw}px;height:${L.rh}px;animation-delay:${delay}ms"></div>`});
  if(!items.length)h+='<div class="rm-empty">Estantes vacíos.<br>Gradea cartas en <b>Favoritas</b> y abre cajas, latas o ETB: aquí quedan tus PSA y los envases.</div>';
  return h+'</div>'}

/* ---- objetos ---- */
function bulb(L){const g=grp(L.W*.5,0,-L.D*.5);
  g.appendChild(put(cub(2,L.H*.03,2,{f:'#111',s:'#000'}),-1,0,0));
  g.appendChild(put(cub(10,14,10,{f:'#ffe9a0',s:'#ffd36a',t:'#222'}),-5,L.H*.03,0));
  const gl=document.createElement('div');gl.className='rm-lt';gl.style.cssText=`left:-70px;top:${L.H*.03-60}px;width:140px;height:140px;background:radial-gradient(circle,#ffd98a55,#0000 70%)`;g.appendChild(gl);return g}
function lamp(L){const g=grp(L.W*.1,L.H,-L.D*.8);
  g.appendChild(put(cub(20,5,20,wood('#2a2a33','#18181f')),-10,-5,0));
  g.appendChild(put(cub(4,78,4,{f:'#9aa3b5',s:'#6c7486'}),-2,-83,0));
  g.appendChild(put(cub(32,26,32,{f:'rgba(255,230,160,.92)',s:'rgba(255,214,120,.9)',t:'#fff3c8',u:'#ffefb0'},'gl'),-16,-109,0));
  const gl=document.createElement('div');gl.className='rm-lt';gl.style.cssText='left:-110px;top:-190px;width:220px;height:220px;background:radial-gradient(circle,#ffd98a66,#0000 68%)';g.appendChild(gl);return g}
function plant(L){const g=grp(L.W*.2,L.H,-L.D*.34);
  g.appendChild(put(cub(28,26,28,{f:'#b5553a',s:'#8d3f29',t:'#2b1a10'}),-14,-26,0));
  const lv=document.createElement('div');lv.className='cb pl-sway';lv.style.cssText='left:0;top:-26px;width:0;height:0';
  [0,60,120].forEach(a=>{const p=document.createElement('i');p.className='pl-lf';p.style.cssText=`left:-26px;top:-62px;width:52px;height:62px;transform:rotateY(${a}deg)`;lv.appendChild(p)});
  g.appendChild(lv);return g}
function rug(L){const w=L.W*.66,d=L.D*.6;return put(cub(w,4,d,{t:'repeating-radial-gradient(circle at 50% 50%,#2d4c9c 0 14px,#233b7c 14px 28px)',s:'#1b2d63'}),(L.W-w)/2,L.H-4,-L.D*.55)}
function sky(){const p=phaseNow;return p==='day'?'radial-gradient(circle at 72% 28%,#fff 0 3px,#fff7c4 4px 9px,#0000 10px),linear-gradient(180deg,#4aa3ff,#9fd4ff 75%,#c8e8ff)':p==='dusk'?'radial-gradient(circle at 70% 78%,#fff2b0 0 4px,#ffb45a 5px 12px,#0000 13px),linear-gradient(180deg,#3a3f8f,#d9667a 60%,#ffb36b)':'radial-gradient(circle at 70% 30%,#fff 0 4px,#dfe8ff 5px 8px,#0000 9px),linear-gradient(180deg,#0b1a44,#233a78 70%,#31508f)'}
function windowObj(L,open){const ww=L.D*.5,wh=L.H*.2,cz=-L.D*.5;
  const boards=`repeating-linear-gradient(0deg,#4b3622 0 ${wh/3-2}px,${phaseNow==='night'?'#0a0705':'#cfc29a99'} ${wh/3-2}px ${wh/3}px)`;
  const dk='#2a1d10',c=open?{r:sky(),s:'#5b4330'}:{r:boards,s:dk};
  const e=cub(8,wh,ww,c);
  if(open){e.appendChild(put(cub(10,wh,3,{f:'#5b4330',s:'#5b4330'}),-1,0,0));e.appendChild(put(cub(14,5,ww+8,{f:'#6e4f33',s:'#4e3722',t:'#8a6445'}),-3,wh,0))}
  e.dataset.win=open?'1':'0';return put(e,0,L.H*.2,cz)}
function posterObj(L){const w=L.D*.34,h=w*1.4;const art='linear-gradient(180deg,#ffd45a 0 30%,#0000 30%),radial-gradient(circle at 50% 30%,#ff7a59 0 22%,#0000 23%),linear-gradient(160deg,#f6e7c8 0 40%,#2b3a67 40% 70%,#16203d 70%)';
  return put(cub(6,h,w,{l:art,s:'#e9d9b2'}),L.W-6,L.H*.22,-L.D*.5)}
function vitrina(L,best){const w=76,g=grp(L.W*.5,L.H,-L.D*.48);g.dataset.act='vitrina';
  g.appendChild(put(cub(w,28,w,wood('#2c3047','#1c1f31')),-w/2,-28,0));
  g.appendChild(put(cub(w-14,4,w-14,{f:'#c9a24a',s:'#9a7a30',t:'#e6c978'}),-(w-14)/2,-32,0));
  const gh=108,gl=cub(w-6,gh,w-6,{f:'rgba(170,215,255,.10)',s:'rgba(170,215,255,.12)',t:'rgba(255,255,255,.18)',u:'none'},'gl');
  gl.querySelectorAll('i').forEach(i=>{i.style.boxShadow='inset 0 0 0 1px rgba(255,255,255,.45)'});g.appendChild(put(gl,-(w-6)/2,-28-gh,0));
  const cw=44,ch=61,sp=document.createElement('div');sp.className='vt-spin';sp.style.cssText=`left:${-cw/2}px;top:${-32-ch-8}px;width:${cw}px;height:${ch}px`;
  const face=best&&best.image?`url(${esc(best.image)}/low.webp)`:'linear-gradient(135deg,#27418c,#1a2760)';
  sp.innerHTML=`<i style="background-image:${face}"></i><i class="b" style="background-image:url(img/dorso.webp),linear-gradient(135deg,#27418c,#1a2760)"></i>`;g.appendChild(sp);
  const lt=document.createElement('div');lt.className='rm-lt';lt.style.cssText=`left:-70px;top:${-28-gh-24}px;width:140px;height:150px;background:radial-gradient(ellipse at 50% 0,#fff3c866,#0000 70%)`;g.appendChild(lt);return g}
function albumShelf(L){const lib=has('libreria'),w=L.W*.34,h=lib?100:46,d=26,g=grp(L.W*.58,L.H,-L.D+d/2+2);g.dataset.act='albumes';
  const m=lib?wood('#8a6038','#5d3d22'):{f:'#b88a55',s:'#9c7342',t:'#d3a96f',u:'#6a4a24'};
  g.appendChild(put(cub(5,h,d,m),0,-h,0));g.appendChild(put(cub(5,h,d,m),w-5,-h,0));g.appendChild(put(cub(w,5,d,m),0,-h,0));g.appendChild(put(cub(w,5,d,m),0,-5,0));
  g.appendChild(put(cub(w-10,h-10,2,{f:lib?'#3d2814':'#7c5a30',s:'#000'}),5,-h+5,-d/2+2));
  if(lib)g.appendChild(put(cub(w-10,4,d-2,m),5,-h/2-2,0));
  let al=[];try{al=(window.Albumes&&Albumes.list&&Albumes.list())||[]}catch(e){}
  const pal=['#d1493f','#2f7fd1','#2fb56a','#e0a82e','#8d55d6','#e06fa8','#3fb7c4','#d6742b'];
  const per=Math.floor((w-14)/11),lv=lib?2:1;
  (al.length?al:(window.Albumes?[]:[{},{},{}])).slice(0,per*lv).forEach((a,i)=>{const row=Math.floor(i/per),col=i%per,bh=Math.min(34,(lib?h/2:h)-12),by=-(row===0?5+bh:h/2+2+bh),c=a.color||pal[i%pal.length];
    g.appendChild(put(cub(9,bh,d-8,{f:`linear-gradient(${c},${a.color2||sh(c,30)})`,s:sh(c,35),t:sh(c,15),u:'none'}),7+col*11,by,0))});
  const lab=document.createElement('div');lab.className='rm-lt';lab.style.cssText=`left:${w/2-3}px;top:-${h+18}px;width:6px;height:6px;`;g.appendChild(lab);return g}
function puerta(L){const pk=window.Paquetes?Paquetes.list():[],ready=pk.filter(p=>!p.listoEn||p.listoEn<=Date.now()).length,dh=L.H*.4,dw=L.D*.3,cz=-L.D*.2;
  const panels=`linear-gradient(#0000 0 8%,#0004 8% 8.6%,#0000 8.6%),linear-gradient(90deg,#7a5232,#8a6038 50%,#7a5232)`;
  const g=grp(0,L.H-dh,cz);g.dataset.act='puerta';
  g.appendChild(put(cub(10,dh+6,dw+10,{f:'#3a2615',s:'#3a2615',r:'#2a1a0c'}),-1,-6,0));
  g.appendChild(put(cub(8,dh,dw,{r:panels,s:'#5d3d22',t:'#5d3d22'}),0,0,0));
  g.appendChild(put(cub(4,12,5,{f:'#e0b457',s:'#b88a30',r:'#f3cf7a'}),6,dh*.52,dw*.34));
  g.appendChild(put(cub(4,5,dw*.45,{f:'#222',s:'#111',r:'#0a0a0a'}),8,dh*.3,0));
  if(pk.length){const bx=cub(34,24,28,{f:'#c89b62',s:'#a87d46',t:'#dcb47c',u:'#6a4a24'});g.appendChild(put(bx,34,dh-24,dw*.1));const b=document.createElement('div');b.className='rm-badge'+(ready?'':' w');b.style.cssText=`left:46px;top:${dh-52}px;transform:translateZ(${dw*.1+10}px)`;g.appendChild(b)}
  return g}
function paintRoom(L,best,slice,from){
  const R=buildRoom(L);
  const wall=document.createElement('div');wall.style.cssText=`left:0;top:0;width:${L.W}px;height:${L.H}px;transform:translateZ(${-L.D+1}px)`;wall.innerHTML=shelfHTML(L,from,slice);R.appendChild(wall);
  if(has('ventana')&&phaseNow!=='night'||has('ventana')){const bm=document.createElement('div');bm.className='rm-beam';R.querySelector('.rm-floor').appendChild(bm)}
  if(has('alfombra'))addUp(R,'alfombra',rug(L));
  const w=windowObj(L,has('ventana'));if(has('ventana')){w.dataset.up='ventana';if(popId==='ventana')w.classList.add('rm-pop')}R.appendChild(w);
  if(has('poster'))addUp(R,'poster',posterObj(L));
  R.appendChild(puerta(L));R.appendChild(albumShelf(L));
  if(has('planta'))addUp(R,'planta',plant(L));
  if(has('lampara'))addUp(R,'lampara',lamp(L));else R.appendChild(bulb(L));
  if(has('vitrina'))addUp(R,'vitrina',vitrina(L,best));
  const amb=document.createElement('div');amb.className='rm-amb';amb.style.cssText=`left:0;top:0;width:${L.W}px;height:${L.H}px;transform:translateZ(8px)`;R.appendChild(amb);
  return R}

function build(){
  ov=document.createElement('div');ov.id='rmOv';ov.setAttribute('role','dialog');ov.setAttribute('aria-label','Mi habitación');
  ov.innerHTML='<div class="rm-bar"><h2>🏠 Mi habitación</h2><div class="rm-st" id="rmSt"></div><div class="rm-coin" id="rmCoin">🪙 <b>0</b></div><button type="button" id="rmX" aria-label="Cerrar">✕</button></div><div class="rm-stage" id="rmStage"><div class="rm-cam" id="rmCam"></div><div class="rm-tip" id="rmTip"></div><div class="rm-sheet" id="rmSheet"></div></div><div class="rm-pg"><button type="button" id="rmPrev" aria-label="Estante anterior">◀</button><span id="rmPg"></span><button type="button" id="rmNext" aria-label="Estante siguiente">▶</button><button type="button" class="rm-up" id="rmUp">🛠 Mejoras</button></div>';
  document.body.appendChild(ov);
  stage=ov.querySelector('#rmStage');cam=ov.querySelector('#rmCam');pgEl=ov.querySelector('#rmPg');stEl=ov.querySelector('#rmSt');tip=ov.querySelector('#rmTip');sheet=ov.querySelector('#rmSheet');coinEl=ov.querySelector('#rmCoin b');
  ov.querySelector('#rmX').onclick=close;ov.querySelector('#rmPrev').onclick=()=>go(-1);ov.querySelector('#rmNext').onclick=()=>go(1);ov.querySelector('#rmUp').onclick=()=>openSheet(true);
  addEventListener('keydown',e=>{if(!ov.classList.contains('on'))return;if(e.key==='Escape')close();else if(e.key==='ArrowRight')go(1);else if(e.key==='ArrowLeft')go(-1)});
  addEventListener('monedas:change',()=>{if(ov.classList.contains('on')){coinEl.textContent=window.Monedas?Monedas.saldo:0;if(sheet.classList.contains('on'))paintSheet()}});
  ['albumes:change','paquetes:change'].forEach(ev=>addEventListener(ev,()=>{if(ov.classList.contains('on'))paint()}));
  let g=null,moved=0;
  stage.addEventListener('pointerdown',e=>{if(e.target.closest('.rm-sheet'))return;g={x:e.clientX,y:e.clientY,yaw,pit};moved=0;stage.classList.add('drag')});
  stage.addEventListener('pointermove',e=>{if(!g)return;const dx=e.clientX-g.x,dy=e.clientY-g.y;moved=Math.max(moved,Math.abs(dx)+Math.abs(dy));if(moved<6)return;yaw=Math.max(-42,Math.min(42,g.yaw+dx*.25));pit=Math.max(-6,Math.min(6,g.pit-dy*.05));paintCam()});
  const end=()=>{g=null;stage.classList.remove('drag')};stage.addEventListener('pointerup',end);stage.addEventListener('pointercancel',end);
  stage.addEventListener('click',e=>{if(moved>=6){e.stopPropagation();e.preventDefault();moved=0}},true);
  stage.addEventListener('dblclick',()=>{yaw=0;pit=0;paintCam()});
  stage.addEventListener('click',e=>{
    if(e.target.closest('.rm-sheet'))return;
    const b=e.target.closest('[data-i]');
    if(b){const it=items[+b.dataset.i];if(!it)return;if(it.t==='slab'){const f=it.f;if(typeof window.openCard3D==='function')window.openCard3D({src:f.image+'/high.webp',fallback:f.image+'/low.webp',name:f.name,setName:f.setName,foil:false});else showTip('PSA '+f.grade.score+' · '+f.name)}else showTip(boxName(it.x));return}
    const a=e.target.closest('[data-act]');if(!a)return;
    if(a.dataset.act==='vitrina'){const c=collect().best;if(c&&typeof window.openCard3D==='function')window.openCard3D({src:c.image+'/high.webp',fallback:c.image+'/low.webp',name:c.name,setName:c.setName,foil:false});else showTip(c?c.name:'Pon una carta en Favoritas para exponerla')}
    else if(a.dataset.act==='albumes'){if(window.Albumes&&Albumes.open){close();Albumes.open()}else showTip('Los álbumes llegan pronto')}
    else if(a.dataset.act==='puerta'){const pk=window.Paquetes?Paquetes.list():[];if(!pk.length){showTip('Nadie ha llamado a la puerta');return}
      const now=Date.now(),p=pk.find(x=>!x.listoEn||x.listoEn<=now);if(!p){const m=Math.ceil((Math.min(...pk.map(x=>x.listoEn))-now)/60000);showTip('El cartero llega en '+m+' min');return}
      close();try{window.dispatchEvent(new CustomEvent('paquete:abrir',{detail:p}))}catch(_){}}
  });
  sheet.addEventListener('click',e=>{
    const b=e.target.closest('[data-buy]');if(b){if(buy(b.dataset.buy)){paint();paintSheet();showTip('¡Mejora colocada!')}else showTip('Te faltan monedas');return}
    if(e.target.closest('[data-x]'))openSheet(false);
    if(e.target.closest('[data-q]')){close();try{window.Quests&&Quests.openMissions&&Quests.openMissions()}catch(_){}}});
  let rt;addEventListener('resize',()=>{if(!ov.classList.contains('on'))return;clearTimeout(rt);rt=setTimeout(()=>paint(),150)});
  built=true;
}
function paintSheet(){
  const bal=window.Monedas?Monedas.saldo:0;
  sheet.innerHTML=`<h3>🛠 Mejoras <button type="button" data-x aria-label="Cerrar">✕</button></h3><p class="h">Tienes <b>🪙 ${bal}</b>. Las monedas se ganan reclamando misiones en Retos. Cada mejora se coloca como objeto en tu cuarto.</p>`+
   UPS.slice().sort((a,b)=>has(a.id)-has(b.id)||a.p-b.p).map(u=>{const o=has(u.id);return `<div class="rm-up-i ${o?'own':''}"><span class="ic">${u.ico}</span><span class="tx"><b>${u.n}</b><small>${u.d}</small></span><button type="button" ${o||bal<u.p?'disabled':''} data-buy="${u.id}">${o?'✓ Tuyo':'🪙 '+u.p}</button></div>`}).join('')+`<button type="button" class="rm-go" data-q>🎯 Ir a las misiones a ganar monedas</button>`}
function openSheet(v){if(v)paintSheet();sheet.classList.toggle('on',!!v)}
function boxName(x){const n={box:'Caja',etb:'Caja de entrenador élite',tin:'Lata',blister:'Blíster'}[x.kind]||'Objeto';let s='';try{if(typeof sets!=='undefined'&&sets){const q=sets.find(z=>z.id===x.setId);if(q)s=q.name}}catch(e){}return n+' vacía'+(s?' · '+s:'')}
function showTip(t){tip.textContent=t;tip.classList.add('on');clearTimeout(tipT);tipT=setTimeout(()=>tip.classList.remove('on'),2200)}
function paintCam(){cam.style.perspectiveOrigin=(50+yaw*.7)+'% '+(40+pit*2)+'%';if(room){room.style.setProperty('--yaw',(yaw*.25)+'deg');room.style.setProperty('--pit','0deg')}}
function go(d){const n=Math.max(1,Math.ceil(items.length/lay.per));const np=Math.max(0,Math.min(n-1,page+d));if(np===page)return;page=np;paint()}
function paint(){
  const my=++tok;lay=layout();const c=collect();items=c.all;const L=lay;phaseNow=phase();
  const n=Math.max(1,Math.ceil(items.length/L.per));if(page>n-1)page=n-1;
  stEl.textContent=`🏅 ${c.slabs.length} · 📦 ${c.log.length} · ${{day:'☀️',dusk:'🌇',night:'🌙'}[phaseNow]}`;coinEl.textContent=window.Monedas?Monedas.saldo:0;
  pgEl.textContent=n>1?`${page+1}/${n}`:'';
  const pv=ov.querySelector('#rmPrev'),nx=ov.querySelector('#rmNext');pv.disabled=page<=0;nx.disabled=page>=n-1;pv.style.display=nx.style.display=n>1?'':'none';
  cam.style.setProperty('--P',L.P+'px');
  const from=page*L.per,slice=items.slice(from,from+L.per);
  room=paintRoom(L,c.best,slice,from);cam.innerHTML='';cam.appendChild(room);paintCam();popId=null;
  cam.querySelectorAll('.rm-o3').forEach(cell=>{const it=items[+cell.dataset.i];if(!it)return;const x=it.x,hh=Math.round(Math.min(L.rh*.4,L.cw*.58));
    const fin=src=>{if(my!==tok||!cell.isConnected)return;try{if(!window.Obj3D)throw 0;const a=Obj3D.create(x.kind,{src:src||'',h:hh,lite:true});const inner=a.el.querySelector('.o3');if(inner)inner.classList.add('open');cell.appendChild(a.el)}catch(e){const i=document.createElement('div');i.style.cssText='width:'+hh+'px;height:'+hh*.8+'px;border-radius:8px;background:linear-gradient(160deg,#2b3a67,#16203d);border:1px solid #fff3';cell.appendChild(i)}};
    try{const p=window.PackInventory&&PackInventory.art?PackInventory.art(x.kind,x.setId,x.prod||undefined):null;if(p&&p.then)p.then(a=>fin(a&&a.src),()=>fin(''));else fin('')}catch(e){fin('')}
    cell.style.cursor='pointer'});
}
function open(){
  if(!built)build();
  ov.classList.add('on');document.documentElement.style.overflow='hidden';
  if(location.hash!=='#habitacion')try{history.replaceState(null,'','#habitacion')}catch(e){}
  yaw=0;pit=0;page=0;sheet.classList.remove('on');paint();showTip('Arrastra para mirar a los lados');
  clearInterval(clk);clk=setInterval(()=>{if(ov.classList.contains('on')&&phase()!==phaseNow)paint()},30000);
}
function close(){
  if(!ov)return;ov.classList.remove('on');cam.innerHTML='';room=null;tok++;clearInterval(clk);document.documentElement.style.overflow='';
  if(location.hash==='#habitacion')try{history.replaceState(null,'',location.pathname+location.search+'#favoritas')}catch(e){}
}
window.Habitacion={open,close,refresh:()=>{if(ov&&ov.classList.contains('on'))paint()},mejoras:UPS,setHora:h=>{phase=()=>h}};
})();
