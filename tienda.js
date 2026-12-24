/* TIENDA INICIO — escenario de la mesa: tienda de cartas al fondo, tablero visto de frente
   con una ligera inclinación, y los objetos en espera apoyados encima.
   Todo el decorado es original y se dibuja aquí (SVG + CSS): sin personajes, logotipos ni objetos de la marca.
   API (window.Tienda):
     Tienda.goods(lista)  pinta los objetos en espera: [{uid,kind,name,src,raw,n}]  (n = cuántos iguales hay)
     Tienda.layout()      recoloca mesa y objetos según lo que haya en #scene (se llama solo)
     Tienda.backdrop(h)   devuelve un trozo de tienda con mesa para poner un objeto encima (lo usa obj3d.js) */
(function(){
if(window.Tienda)return;
const st=document.getElementById('stage'),sc=document.getElementById('scene');
if(!st||!sc)return;
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
/* ---------- Dibujo de la tienda ---------- */
let seed=7;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647,pick=a=>a[Math.floor(rnd()*a.length)];
const PAL=[['#e4573d','#f7b24a'],['#2f7fc1','#9fd8ee'],['#3b9b6d','#d7e58a'],['#7a4fb0','#f0a6c8'],['#d9a02e','#fff0b8'],['#1f8f98','#f4d06a'],['#c2456b','#ffd0a8'],['#3a4f9a','#8fb6ff']];
/* motivo abstracto para la cara de una caja o un sobre */
function motif(x,y,w,h,c){const cx=x+w/2,cy=y+h/2,r=Math.min(w,h)*.3;switch(Math.floor(rnd()*5)){
 case 0:return `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${c}"/><path d="M${x} ${y+h*.78}Q${cx} ${y+h*.5} ${x+w} ${y+h*.78}V${y+h}H${x}Z" fill="#0003"/>`;
 case 1:return `<path d="M${cx} ${cy-r*1.2}L${cx+r} ${cy}L${cx} ${cy+r*1.2}L${cx-r} ${cy}Z" fill="${c}"/>`;
 case 2:return `<path d="M${x} ${y+h}L${x+w*.38} ${y+h*.35}L${x+w*.6} ${y+h*.68}L${x+w*.76} ${y+h*.48}L${x+w} ${y+h}Z" fill="${c}"/>`;
 case 3:return `<path d="M${x} ${y+h*.6}L${x+w} ${y+h*.2}V${y+h*.46}L${x} ${y+h*.86}Z" fill="${c}"/>`;
 default:return `<path d="M${cx-r} ${cy+r*.6}Q${cx} ${cy-r*2} ${cx+r} ${cy+r*.6}Q${cx} ${cy} ${cx-r} ${cy+r*.6}Z" fill="${c}"/>`}}
function sBox(x,base,w,h){const [a,b]=pick(PAL),y=base-h,t=Math.min(9,h*.14);return `<path d="M${x+5} ${y-t}H${x+w-5}L${x+w} ${y}H${x}Z" fill="${a}"/><path d="M${x+5} ${y-t}H${x+w-5}L${x+w} ${y}H${x}Z" fill="#fff4"/><rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${a}"/>${motif(x+3,y+3,w-6,h-6,b)}<rect x="${x}" y="${y+h*.82}" width="${w}" height="${h*.08}" fill="#fff5"/>`}
function sPack(x,base,w,h){const [a,b]=pick(PAL),y=base-h;return `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="1.5" fill="${a}"/>${motif(x+2,y+h*.14,w-4,h*.7,b)}<path d="M${x} ${y+5}H${x+w}M${x} ${y+h-5}H${x+w}" stroke="#fff8" stroke-width="2"/><rect x="${x+w*.16}" y="${y}" width="${w*.12}" height="${h}" fill="#fff3"/>`}
function sTin(x,base,w,h){const [a,b]=pick(PAL),y=base-h;return `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="7" fill="${a}"/>${motif(x+5,y+h*.24,w-10,h*.66,b)}<rect x="${x-1.5}" y="${y}" width="${w+3}" height="${h*.2}" rx="4" fill="#dfe5ee"/><rect x="${x+w*.1}" y="${y+2}" width="${w*.3}" height="${h*.1}" rx="2" fill="#fff"/>`}
function sBinder(x,base,w,h){const [a,b]=pick(PAL),y=base-h;return `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="2" fill="${a}"/><rect x="${x+w*.22}" y="${y+h*.16}" width="${w*.56}" height="${h*.24}" rx="1" fill="#fff4dc"/><circle cx="${x+w/2}" cy="${y+h*.78}" r="${w*.2}" fill="${b}"/>`}
function row(x0,x1,base,H,set){let x=x0,o='';while(true){const t=pick(set);let n,w,h,f;
 if(t==='box'){n=1;w=62+rnd()*26;h=H*(.62+rnd()*.24);f=sBox}else if(t==='pack'){n=3+Math.floor(rnd()*2);w=30;h=H*.68;f=sPack}else if(t==='tin'){n=1+Math.floor(rnd()*2);w=48;h=H*.6;f=sTin}else{n=4+Math.floor(rnd()*3);w=15;h=H*.82;f=sBinder}
 if(x+n*(w+2)>x1)return o;for(let i=0;i<n;i++){o+=f(+x.toFixed(1),base,+w.toFixed(1),+h.toFixed(1));x+=w+2}x+=9+rnd()*8}}
function wallSVG(id){seed=7;const sh=[212,338,464];let o='';
 sh.forEach((y,i)=>{const H=104;
  /* dos estanterías laterales y un expositor central */
  [[14,262],[538,786]].forEach(([a,b])=>{o+=`<rect x="${a-6}" y="${y-H-8}" width="${b-a+12}" height="${H+8}" fill="#0f2733"/><rect x="${a-6}" y="${y-H-8}" width="${b-a+12}" height="16" fill="#0006"/><rect x="${a-6}" y="${y-H*.55}" width="${b-a+12}" height="${H*.55}" fill="url(#${id}g)"/>`+row(a,b,y,H,i===0?['box','tin','binder']:i===1?['pack','box','binder']:['box','box','tin','pack'])+`<rect x="${a-10}" y="${y}" width="${b-a+20}" height="11" fill="#a9743f"/><rect x="${a-10}" y="${y}" width="${b-a+20}" height="3" fill="#dba765"/><rect x="${a-10}" y="${y+11}" width="${b-a+20}" height="7" fill="#0005"/>`})});
 /* montantes */
 [4,262,528,786].forEach(x=>{o+=`<rect x="${x}" y="92" width="11" height="448" fill="#7d5229"/><rect x="${x}" y="92" width="3" height="448" fill="#b98247"/>`});
 /* centro: panel con sobres colgados bajo el rótulo */
 o+='<rect x="284" y="206" width="232" height="270" rx="6" fill="#d9b98c"/><rect x="284" y="206" width="232" height="270" rx="6" fill="none" stroke="#7d5229" stroke-width="7"/>';
 for(let r=0;r<3;r++)for(let c=0;c<5;c++){const x=300+c*42,y=224+r*82;o+=`<path d="M${x+16} ${y-6}v8" stroke="#5d3b1c" stroke-width="3"/>`+sPack(x,y+68,32,66)}
 /* rótulo */
 o+=`<path d="M320 60V122M480 60V122" stroke="#2a1a0d" stroke-width="3"/><rect x="272" y="118" width="256" height="66" rx="12" fill="#2b1830"/><rect x="278" y="124" width="244" height="54" rx="9" fill="none" stroke="#ffcf6b" stroke-width="3"/><text x="400" y="161" text-anchor="middle" font-family="Lilita One,sans-serif" font-size="28" letter-spacing="1" fill="#fff1c9">Sobres y cartas</text>`;
 /* lámparas */
 [138,400,662].forEach(x=>{o+=`<path d="M${x-150} 470L${x-24} 70H${x+24}L${x+150} 470Z" fill="url(#${id}l)"/><path d="M${x} 0V42" stroke="#1a0f07" stroke-width="4"/><path d="M${x-34} 72Q${x-30} 40 ${x} 40T${x+34} 72Z" fill="#c9503a"/><ellipse cx="${x}" cy="72" rx="34" ry="6" fill="#fff3c4"/>`});
 return `<svg class="shop-svg" viewBox="0 0 800 540" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><defs><linearGradient id="${id}w" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1b4a55"/><stop offset="1" stop-color="#2f6f72"/></linearGradient><linearGradient id="${id}g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffd98a" stop-opacity="0"/><stop offset="1" stop-color="#ffd98a" stop-opacity=".3"/></linearGradient><linearGradient id="${id}l" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffe9ae" stop-opacity=".34"/><stop offset="1" stop-color="#ffe9ae" stop-opacity="0"/></linearGradient></defs><rect width="800" height="540" fill="url(#${id}w)"/>${o}</svg>`}
const svgU=(w,h,b)=>`url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' width='${w}' height='${h}'>${b}</svg>`)}")`;
const WOOD=svgU(420,240,[0,1,2,3].map(i=>{const y=i*60,c=['#a66f3b','#9c6634','#ad7641','#a26a37'][i];return `<rect y='${y}' width='420' height='60' fill='${c}'/><path d='M0 ${y+18}Q105 ${y+8} 210 ${y+18}T420 ${y+18}M0 ${y+38}Q105 ${y+48} 210 ${y+38}T420 ${y+38}M0 ${y+50}Q140 ${y+44} 210 ${y+50}T420 ${y+50}' stroke='#6f431d55' stroke-width='2' fill='none'/><rect y='${y+58}' width='420' height='2' fill='#4f2d10'/><rect x='${(i*137+60)%400}' y='${y}' width='2' height='60' fill='#4f2d1099'/>`}).join(''));
/* ---------- Estilos ---------- */
const css=`
.playfield{background:#1c1009;--back:236px;--front:520px}
#stage.playfield:before,#stage.playfield:after,#stage>.spark{display:none}
.shop{position:absolute;inset:0;z-index:0;overflow:hidden;pointer-events:none}
.shop-wall{position:absolute;left:0;right:0;top:0;height:calc(var(--back) + 4px);transition:filter .4s}
.shop-svg{position:absolute;inset:0;width:100%;height:100%;display:block}
.shop-wall:after{content:"";position:absolute;inset:0;background:linear-gradient(180deg,#0a0f14a8 0,#0a0f1422 34%,#0a0f1400 60%,#0a0f1480 100%),radial-gradient(ellipse at 50% 60%,#0000 46%,#05080c99 100%)}
.playfield:not(.tb-idle) .shop-wall{filter:brightness(.55) saturate(.85)}
.shop-top{position:absolute;left:0;right:0;top:var(--back);height:calc(var(--front) - var(--back));perspective:var(--persp,900px);perspective-origin:50% 0;overflow:hidden}
.shop-plane{position:absolute;left:-14%;right:-14%;top:0;height:var(--len,330px);transform-origin:50% 0;transform:rotateX(50deg);background:linear-gradient(180deg,#0009 0,#0000 26%,#fff1 70%,#0002),${WOOD};box-shadow:inset 0 5px 0 #d9a462}
.shop-mat{position:absolute;left:21.5%;right:21.5%;top:7%;bottom:6%;border-radius:16px;box-shadow:0 0 0 3px #0007,0 5px 12px #000a,inset 0 0 0 5px #0003,inset 0 0 0 7px #ffe2a455,inset 0 0 70px #0007}
.shop-edge{position:absolute;left:0;right:0;top:var(--front);height:16px;background:linear-gradient(180deg,#e2ae6c 0,#b67c43 22%,#8a5728 78%,#4a2a10);box-shadow:0 8px 14px #000b;z-index:1}
.shop-front{position:absolute;left:0;right:0;top:calc(var(--front) + 16px);bottom:0;background:linear-gradient(180deg,#000a 0,#0000 40px),repeating-linear-gradient(90deg,#5c3719 0 88px,#40240f 88px 91px,#6b421f 91px 94px)}
#tbGoods{position:absolute;inset:0;z-index:1;pointer-events:none}
.tb-obj{all:unset;position:absolute;left:var(--x);top:var(--y);transform:translate(-50%,-100%);pointer-events:auto;cursor:pointer;display:block;line-height:0;-webkit-tap-highlight-color:transparent;transition:opacity .3s}
.tb-obj:before{content:"";position:absolute;left:-7%;right:-7%;bottom:-7px;height:18px;background:radial-gradient(ellipse at 50% 50%,#000c,#0007 42%,#0000 70%)}
.tb-obj>span{position:relative;display:block;transition:transform .18s;transform-origin:50% 100%;animation:shopIn .45s cubic-bezier(.2,.9,.3,1) both}
.tb-obj:hover>span,.tb-obj:focus-visible>span{transform:translateY(-6px)}
.tb-obj:focus-visible{outline:3px solid #ffcf6b;outline-offset:3px;border-radius:6px}
.tb-obj img{display:block;max-width:var(--mw);max-height:var(--mh);width:auto;height:auto;filter:drop-shadow(0 2px 2px #0007)}
.tb-obj img.raw{border-radius:5px}
.tb-obj img.bk{position:absolute;left:0;bottom:0;transform:translate(var(--bx),var(--by));filter:brightness(.7)}
.tb-obj b{position:absolute;right:-7px;top:-7px;min-width:14px;padding:0 5px;border-radius:99px;background:#ffcf6b;color:#33200a;font:900 12px/20px Nunito,sans-serif;text-align:center;box-shadow:0 2px 5px #0009}
.tb-obj.pk b{top:7px}
/* sin foto en el catálogo: caja o sobre liso, también de una sola pieza */
.tb-fb{display:grid;place-items:center;width:calc(var(--mh)*1.05);height:calc(var(--mh)*.72);margin-top:calc(var(--mh)*.14);background:linear-gradient(160deg,#3f78c4,#22407f);color:#fff;font:14px/1.1 'Lilita One',sans-serif;text-align:center;padding:4px;box-sizing:border-box;position:relative;overflow-wrap:anywhere}
.tb-fb:before{content:"";position:absolute;left:0;right:0;bottom:100%;height:calc(var(--mh)*.13);background:#7fa9e2;clip-path:polygon(7% 0,93% 0,100% 100%,0 100%)}
.tb-fb.pack{width:calc(var(--mh)*.56);height:var(--mh);margin:0;font-size:9px;background:linear-gradient(180deg,#fff9 0 4px,#0000 4px),linear-gradient(0deg,#fff9 0 4px,#0000 4px),linear-gradient(160deg,#e4573d,#f0a03c)}.tb-fb.pack:before{display:none}
.tb-more{all:unset;position:absolute;left:var(--x);top:var(--y);transform:translate(-50%,-100%);pointer-events:auto;cursor:pointer;padding:0 11px;border-radius:99px;background:#1c1009e8;border:1px solid #ffcf6b99;color:#ffe3a6;font:900 13px/32px Nunito,sans-serif;white-space:nowrap}
.tb-more:focus-visible{outline:3px solid #ffcf6b}
.playfield[data-shop=busy] .tb-obj.pk,.playfield[data-shop=busy] .tb-more,.playfield[data-shop=sum] #tbGoods{opacity:0;pointer-events:none}.playfield[data-shop=sum] #tbGoods *{pointer-events:none}
/* Reposo: el sobre elegido, de pie sobre el tapete; el texto, en el frente del mostrador */
.playfield.tb-idle .scene{align-self:start;padding-top:var(--pt,150px);padding-bottom:var(--pb,22px);pointer-events:none}
.playfield.tb-idle .scene>*{pointer-events:auto}
.playfield.tb-idle .scene-caption{display:none}
.playfield.tb-idle .booster{margin:0 auto 14px}
.playfield.tb-idle .booster:not(.tearing){transform:none;animation:none}
.playfield.tb-idle .booster .burst{display:none}
.playfield.tb-idle .hint{display:table;margin:0 auto;padding:3px 12px;border-radius:99px;background:#140b05c9;color:#ffe3a6}
.playfield.tb-idle .stage-title{margin-top:var(--rowH,142px)}
.playfield.tb-idle .stage-copy{margin-bottom:0;color:#ecd9bd}
.playfield:not(.tb-idle) .stage-title,.playfield:not(.tb-idle) .stage-copy{text-shadow:0 2px 5px #000}
.shop-hero{position:absolute;left:50%;width:210px;height:30px;transform:translate(-50%,-50%);background:radial-gradient(ellipse at 50% 50%,#000d,#0007 45%,#0000 70%);display:none}
.tb-idle .shop-hero{display:block}
#stage #tbWraps{left:0;right:0;top:calc(var(--back) + 40px);bottom:auto;height:calc(var(--front) - var(--back) - 130px)}
#stage #tbPile,#stage #tbFavs{bottom:auto;top:var(--pileY);transform:perspective(420px) rotateX(34deg);transform-origin:50% 100%}
#tbPile .tb-label{left:-8px;transform:none}#tbFavs .tb-label{left:auto;right:-8px;transform:none}
.playfield.tb-idle #companion{left:auto;right:6px;margin:0;bottom:auto;top:var(--lumoY)}
.playfield.tb-idle #albPile{right:auto;left:22px;bottom:auto;top:var(--albY)}
.iv-table{background:linear-gradient(180deg,#0005,#0000 30%),${WOOD};border:0;border-radius:14px;box-shadow:inset 0 5px 0 #d9a462,inset 0 -12px 0 #6e4119,0 14px 26px #000a}
.iv-tok small{opacity:1;text-shadow:0 1px 3px #000}.iv-tok b{text-shadow:0 1px 3px #000}
@keyframes shopIn{from{opacity:0;transform:translateY(-26px)}}
@media(max-width:700px){.playfield.tb-idle .booster{width:calc(var(--bh,255px)*.667);height:var(--bh,255px)}.playfield.tb-idle .stage-title{font-size:23px}}
@media(prefers-reduced-motion:reduce){.tb-obj>span{animation:none}}
/* Trozo de tienda para presentar un solo producto */
.shop-mini{position:absolute;inset:0;isolation:isolate;border-radius:20px;overflow:hidden;--back:58%;--front:calc(100% - 52px);box-shadow:0 14px 30px #0009}
.shop-mini .shop-wall{height:58.5%}.shop-mini .shop-top{height:calc(42% - 52px);perspective:500px}
.shop-mini .shop-plane{height:260px}.shop-mini .shop-mat{background:linear-gradient(#1d3a7a,#16295c)}
`;
const se=document.createElement('style');se.id='shop-css';se.textContent=css;document.head.append(se);
/* ---------- Montaje ---------- */
const inner=id=>`<div class="shop-wall">${wallSVG(id)}</div><div class="shop-top"><div class="shop-plane"><div class="shop-mat"></div></div></div><div class="shop-edge"></div><div class="shop-front"></div>`;
const shop=document.createElement('div');shop.className='shop';shop.setAttribute('aria-hidden','true');shop.innerHTML=inner('sA')+'<div class="shop-hero"></div>';
const goodsEl=document.createElement('div');goodsEl.id='tbGoods';
st.prepend(shop);st.insertBefore(goodsEl,sc);
function backdrop(){const d=document.createElement('div');d.className='shop-mini';d.setAttribute('aria-hidden','true');d.innerHTML=inner('sB');return d}
let list=[],sig='';
const px=(k,v)=>st.style.setProperty(k,Math.round(v)+'px');
function layout(){const W=st.clientWidth;if(!W)return;const mob=W<600,b=sc.querySelector('#booster'),idle=!!b,tools=document.getElementById('tbTop'),up=mob&&!(tools&&tools.offsetHeight>10)?50:0;/* sin barra de botones arriba, todo sube */
 let pt=(mob?146:150)-up,back=(mob?236:300)-up,bh=255;
 if(up&&idle){/* pantallas bajas: se encoge para que el borde de la mesa no quede bajo el botón «Abrir sobre» y las pestañas */
  const cta=document.querySelector('.sm-cta'),nav=document.querySelector('.views'),bot=e=>e&&e.offsetHeight&&getComputedStyle(e).position!=='static'?e.offsetHeight+8:0;
  const room=innerHeight-(st.getBoundingClientRect().top+scrollY)-bot(cta)-bot(nav),cut=Math.max(0,pt+bh+146-room),a=Math.min(cut,pt-46);
  pt-=a;bh=Math.max(180,bh-(cut-a));back=Math.round(pt+bh*.35)}
 px('--bh',bh);
 st.classList.toggle('tb-idle',idle);st.dataset.shop=idle?'idle':sc.querySelector('.result-grid')?'sum':'busy';
 px('--back',back);px('--pt',pt);px('--rowH',mob?136:172);
 const H=st.clientHeight,at=el=>{let y=0;for(let e=el;e&&e!==st;e=e.offsetParent)y+=e.offsetTop;return y};
 let front=H-30,base=0;
 if(idle){base=at(b)+b.offsetHeight;const t=sc.querySelector('.stage-title'),see=!!(t&&t.offsetParent);px('--pb',see?22:mob?146:182);front=see?at(t)-32:base+(mob?138:174);shop.lastElementChild.style.top=base-3+'px'}
 /* tablero: giro fijo de 50°, borde delantero 1,35 veces más ancho que el del fondo */
 const h=front-back;px('--front',front);px('--len',h*1.153);px('--persp',h*3.41);
 const pile=document.getElementById('tbPile'),ph=pile?pile.offsetHeight:84;px('--pileY',front-ph-34);px('--lumoY',base-92);px('--albY',base-86);
 place(W,back,front,base,mob,b?b.offsetWidth:W*.5)}
function place(W,back,front,base,mob,bw){
 const flank=(W-bw)/2,cw=mob?90:128,ch=mob?92:132,big=list.filter(g=>g.kind!=='pack'),pk=list.filter(g=>g.kind==='pack');
 const per=Math.max(1,Math.floor((flank-4)/(cw+8))),slots=[];
 /* primera fila a los lados del sobre; segunda, más al fondo, asomando entre ellas */
 for(let i=0;i<per;i++){const x=flank-(cw+8)*(i+.5)+(per===1?(mob?-3:0):0),y=back+(mob?64:88);slots.push([x,y,1],[W-x,y,1])}
 for(let i=0;i<per;i++){const x=mob?50:flank-(cw+8)*i,y=back+(mob?12:34);slots.push([x,y,.8],[W-x,y,.8])}
 const pw=mob?46:66,side=mob?82:Math.max(130,W*.15),room=W-side*2,nP=Math.max(1,Math.floor(room/pw));
 const hid=big.slice(slots.length),over=pk.length>nP||hid.length,vis=pk.slice(0,over?nP-1:nP),out=[];
 big.slice(0,slots.length).forEach((g,i)=>{const [x,y,k]=slots[i];out.push([g,x,y,cw*k,ch*k,''])});
 const cells=vis.length+(over?1:0),x0=W/2-(cells-1)*pw/2;vis.forEach((g,i)=>out.push([g,x0+i*pw,front-28,pw-6,mob?70:104,' pk']));
 const rest=[...hid,...pk.slice(vis.length)].reduce((a,g)=>a+g.n,0);
 const s=JSON.stringify([out.map(([g,x,y,w,h])=>[g.uid,g.src,g.n,x|0,y|0,w|0,h|0]),rest]);if(s===sig)return;sig=s;
 const old=new Set([...goodsEl.children].map(e=>e.dataset.u));
 goodsEl.innerHTML=out.map(([g,x,y,w,h,c])=>{const word=g.kind==='box'?'caja':g.kind==='prod'?'producto':'sobre',name=g.name||'';
  const body=g.src?(g.n>1?`<img class="bk" style="--bx:${c?4:6}px;--by:-4px" src="${esc(g.src)}" alt="">`:'')+`<img class="${g.raw?'raw':''}" style="position:relative" src="${esc(g.src)}" alt="">`:`<i class="tb-fb${c?' pack':''}">${esc(name)}</i>`;
  return `<button type="button" class="tb-obj${c}" data-u="${esc(g.uid)}" data-k="${g.kind}" style="--x:${x.toFixed(1)}px;--y:${y.toFixed(1)}px;--mw:${w.toFixed(0)}px;--mh:${h.toFixed(0)}px;z-index:${Math.round(y)}" title="Abrir ${word}: ${esc(name)}" aria-label="Abrir ${word} de ${esc(name)}${g.n>1?`, quedan ${g.n}`:''}"><span${old.has(String(g.uid))?' style="animation:none"':''}>${body}${g.n>1?`<b>×${g.n}</b>`:''}</span></button>`}).join('')+(rest?`<button type="button" class="tb-more" style="--x:${(x0+vis.length*pw).toFixed(1)}px;--y:${front-44}px;z-index:9999" aria-label="Ver los ${rest} objetos restantes">+${rest}</button>`:'')}
function goods(l){list=l||[];layout()}
goodsEl.addEventListener('click',e=>{const o=e.target.closest('.tb-obj');if(o)return window.Mesa?.openItem(o.dataset.u);if(e.target.closest('.tb-more'))window.PackInventory?.show('mesa')});
let raf=0;const later=()=>{cancelAnimationFrame(raf);raf=requestAnimationFrame(layout)};
new MutationObserver(layout).observe(sc,{childList:true});
if(window.ResizeObserver)new ResizeObserver(later).observe(st);else addEventListener('resize',later);
window.Tienda={goods,layout,backdrop};
layout();
})();
/* TIENDA FIN */
