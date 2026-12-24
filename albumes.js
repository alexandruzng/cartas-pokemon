/* ALBUMES: álbumes propios (móvil). Datos en localStorage 'pokemonAlbumesV1'.
   API: Albumes.list() sync, open(id?), add(carta), close(), count(). Evento window 'albumes:change'. */
(function(){
if(window.Albumes&&!window.Albumes.stub)return;
const KEY='pokemonAlbumesV1',PK='pokemonAlbumPendV1',PER=9;
const MATS=[['cuero','Cuero'],['tela','Tela'],['metal','Metal'],['holo','Holo'],['madera','Laca']];
const COV=[['#2a6db0','#0b2340'],['#e0584a','#5e1b19'],['#2a9a72','#0b3a2b'],['#8a5fd6','#2c1a5c'],['#e0ae38','#6e4a08'],['#4a5163','#0c0e14'],['#d9609a','#5a1238'],['#27a8b8','#073a45']];
let data=load(),placing=false;
function loadP(){try{const a=JSON.parse(localStorage.getItem(PK)||'[]');return Array.isArray(a)?a:[]}catch(e){return[]}}
function saveP(a){try{localStorage.setItem(PK,JSON.stringify(a))}catch(e){}window.dispatchEvent(new CustomEvent('albumes:change'))}
const cnt=a=>a.cards.filter(Boolean).length;
function load(){try{const a=JSON.parse(localStorage.getItem(KEY)||'[]');return Array.isArray(a)?a:[]}catch(e){return[]}}
function save(){try{localStorage.setItem(KEY,JSON.stringify(data))}catch(e){}window.dispatchEvent(new CustomEvent('albumes:change'))}
const get=id=>data.find(a=>a.id===id);
const h=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e};
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const sz=(b,s)=>{if(!b)return'';if(typeof imgSized==='function')return imgSized(b,s);return /\.(jpe?g|png|webp)$/i.test(b)?b:b+'/'+s+'.webp'};

const css=`#alb-root{position:fixed;inset:0;z-index:250;display:flex;flex-direction:column;background:radial-gradient(120% 70% at 50% 0%,#1d3a5c,#0a1422 70%);color:#eaf1f8;font-family:Nunito,system-ui,sans-serif;-webkit-tap-highlight-color:transparent;overscroll-behavior:contain;opacity:0;transition:opacity .22s}
#alb-root.on{opacity:1}
#alb-root *{box-sizing:border-box}
.alb-top{display:flex;align-items:center;gap:10px;padding:calc(10px + env(safe-area-inset-top)) 12px 10px;flex:none}
.alb-top h2{flex:1;margin:0;font:400 1.35rem/1.1 'Lilita One',Nunito,sans-serif;color:#fff4dc;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;text-align:center}
.alb-ib{width:44px;height:44px;border-radius:50%;border:1px solid #ffffff33;background:#ffffff14;color:#fff4dc;font:900 18px/1 Nunito,sans-serif;cursor:pointer;flex:none;touch-action:manipulation}
.alb-ib.on{background:#f6c453;color:#3b2a06;border-color:#f6c453}.alb-ib[hidden]{visibility:hidden;display:block}
.alb-body{flex:1;min-height:0;display:flex;flex-direction:column;position:relative}
.alb-list{flex:1;overflow-y:auto;-webkit-overflow-scrolling:touch;padding:6px 16px calc(28px + env(safe-area-inset-bottom));display:grid;grid-template-columns:1fr 1fr;gap:20px 16px;align-content:start}
.alb-item{display:flex;flex-direction:column;align-items:center;gap:8px;cursor:pointer;touch-action:manipulation}
.alb-cover{position:relative;width:100%;aspect-ratio:3/4;border-radius:6px 14px 14px 6px;background:radial-gradient(90% 60% at 30% 10%,#ffffff2e,transparent 60%),repeating-linear-gradient(45deg,#ffffff0a 0 2px,transparent 2px 5px),linear-gradient(150deg,var(--c1),var(--c2));box-shadow:inset 0 0 0 3px #00000040,inset 0 0 0 4px #ffffff30,0 14px 24px #000a,0 2px 0 #ffffff22;overflow:hidden;transition:transform .2s}
.alb-item:active .alb-cover{transform:scale(.96)}
.alb-cover:before{content:"";position:absolute;left:0;top:0;bottom:0;width:13%;background:linear-gradient(90deg,#0008,#ffffff14 55%,#0005);border-right:1px solid #0006}
.alb-cover:after{content:"";position:absolute;inset:7px 7px 7px 17%;border:2px dashed #ffffff3d;border-radius:6px 10px 10px 6px;pointer-events:none}
.alb-emb{position:absolute;left:55%;top:24%;transform:translate(-50%,-50%);width:34%;aspect-ratio:1;border-radius:50%;display:grid;place-items:center;font-size:clamp(14px,5vw,26px);color:#ffd866;background:radial-gradient(circle,#0006,#0003);box-shadow:0 0 0 2px #f6c453aa,0 0 0 4px #00000040,inset 0 0 12px #000a}
.alb-plate{position:absolute;left:20%;right:9%;top:46%;padding:7px 5px;border-radius:5px;text-align:center;background:linear-gradient(180deg,#ffe28a,#c9962a);color:#2a1a00;font:400 clamp(11px,3.6vw,16px)/1.15 'Lilita One',Nunito,sans-serif;box-shadow:0 3px 6px #0007,inset 0 1px 0 #fff8;overflow:hidden;word-break:break-word;display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical}
.alb-cnt{position:absolute;left:20%;right:9%;bottom:11%;text-align:center;font:900 11px Nunito,sans-serif;letter-spacing:1.5px;color:#fff4dc;text-shadow:0 1px 2px #000}
.alb-chk{position:absolute;right:8px;top:8px;width:30px;height:30px;border-radius:50%;background:#2fd37a;color:#04210f;display:grid;place-items:center;font:900 16px Nunito;box-shadow:0 3px 8px #0008;z-index:2;animation:albPop .35s}
@keyframes albPop{from{transform:scale(0)}60%{transform:scale(1.25)}to{transform:scale(1)}}
.alb-name{font:900 13px/1.2 Nunito,sans-serif;color:#eaf1f8;text-align:center;max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.alb-new .alb-cover{background:#ffffff0c;border:2px dashed #ffffff55;box-shadow:none;display:grid;place-items:center;color:#f6c453;font:400 3rem/1 'Lilita One'}
.alb-new .alb-cover:before,.alb-new .alb-cover:after{display:none}
.alb-empty{grid-column:1/-1;text-align:center;color:#93a8bd;font-weight:700;font-size:14px;padding:6px 20px 0}
.av-stage{flex:1;min-height:0;position:relative;perspective:1100px;touch-action:pan-y;overflow:hidden;user-select:none;-webkit-user-select:none}
.av-page{position:absolute;left:50%;top:50%;width:min(94vw,calc((100dvh - 215px)/1.34));aspect-ratio:1/1.34;margin:calc(min(94vw,calc((100dvh - 215px)/1.34))*-.67) 0 0 calc(min(94vw,calc((100dvh - 215px)/1.34))*-.5);border-radius:6px 16px 16px 6px;will-change:transform;backface-visibility:hidden}
.av-leaf{height:100%;padding:3.5%;border-radius:inherit;background:radial-gradient(120% 80% at 20% 0%,#2a4a6e55,transparent 60%),repeating-linear-gradient(45deg,#ffffff06 0 2px,transparent 2px 5px),linear-gradient(145deg,#1f3b5a,#0a1a2c);border:1px solid #ffffff26;box-shadow:inset 0 0 0 4px #0a1a2c,inset 0 0 0 5px #f5c84240,inset 0 0 40px #000a,0 20px 40px #000a;display:grid;grid-template-columns:repeat(3,1fr);grid-template-rows:repeat(3,1fr);gap:2.6%;position:relative}
.av-page .alb-cover{height:100%;aspect-ratio:auto}
.av-pk{position:relative;border-radius:5px 5px 9px 9px;background:linear-gradient(160deg,#ffffff1c,#ffffff06 45%,#ffffff12);border:1px solid #ffffff3a;border-top:0;box-shadow:inset 0 -8px 14px #00000040,0 4px 8px #0006;padding:4%;display:grid;place-items:center;overflow:hidden;min-height:0}
.av-pk.empty{background:#00000026;border:1px dashed #ffffff22;box-shadow:inset 0 0 14px #0008}
.av-pk img{max-width:100%;max-height:100%;object-fit:contain;border-radius:3px;box-shadow:0 3px 8px #000a;cursor:zoom-in;pointer-events:auto}
.av-x{position:absolute;right:2px;top:2px;width:30px;height:30px;border-radius:50%;border:0;background:#ff5a4acc;color:#fff;font:900 14px Nunito;display:none;cursor:pointer;z-index:2;box-shadow:0 2px 6px #000a}
.edit .av-x{display:block}.edit .av-pk img{cursor:default}
.av-tag{position:absolute;bottom:-1px;left:50%;transform:translateX(-50%);padding:2px 12px;border-radius:99px 99px 0 0;font:900 10px/1.5 Nunito;letter-spacing:1.5px;color:#2a1a00;background:linear-gradient(180deg,#ffd866,#c9962a)}
.av-hint{position:absolute;left:0;right:0;bottom:6%;text-align:center;font:900 12px Nunito;color:#fff4dc;letter-spacing:1px;text-shadow:0 1px 3px #000;animation:albHint 1.6s infinite}
@keyframes albHint{50%{transform:translateX(8px);opacity:.6}}
.av-bar{flex:none;padding:6px 14px calc(14px + env(safe-area-inset-bottom));text-align:center}
.av-dots{display:flex;justify-content:center;gap:6px;margin-bottom:6px;flex-wrap:wrap}
.av-dots i{width:8px;height:8px;border-radius:50%;background:#ffffff33;cursor:pointer}.av-dots i.on{background:#f6c453;box-shadow:0 0 8px #f6c453aa}
.av-lbl{font:900 12px Nunito;letter-spacing:1.5px;color:#93a8bd;text-transform:uppercase}
.av-acts{display:flex;gap:10px;justify-content:center;margin-top:10px;flex-wrap:wrap}.av-acts[hidden]{display:none}
.alb-btn{min-height:44px;padding:0 18px;border-radius:99px;border:1px solid #ffffff33;background:#ffffff14;color:#fff4dc;font:900 14px Nunito;cursor:pointer;touch-action:manipulation}
.alb-btn.pri{background:linear-gradient(180deg,#ffd978,#f6c453);color:#3b2a06;border-color:#f6c453;box-shadow:0 4px 0 #c98d1e}
.alb-btn.dng{border-color:#ff5a4a88;color:#ff9b90}
.alb-sheet-bg{position:fixed;inset:0;z-index:260;background:#000a;display:flex;align-items:flex-end;justify-content:center;opacity:0;transition:opacity .2s}
.alb-sheet-bg.on{opacity:1}
.alb-sheet{width:min(100%,520px);max-height:88dvh;overflow-y:auto;background:linear-gradient(180deg,#16304d,#0a1422);border:1px solid #ffffff2a;border-bottom:0;border-radius:24px 24px 0 0;padding:14px 16px calc(18px + env(safe-area-inset-bottom));transform:translateY(40px);transition:transform .25s cubic-bezier(.2,.8,.2,1);color:#eaf1f8;font-family:Nunito,system-ui,sans-serif}
.alb-sheet-bg.on .alb-sheet{transform:none}
.alb-grab{width:44px;height:5px;border-radius:9px;background:#ffffff40;margin:0 auto 12px}
.alb-sheet h3{margin:0 0 4px;font:400 1.3rem 'Lilita One',Nunito,sans-serif;color:#fff4dc}
.alb-sheet p{margin:0 0 10px;color:#93a8bd;font-size:13px;font-weight:700}
.alb-pv{display:flex;gap:12px;align-items:center;margin-bottom:12px}
.alb-pv img{width:64px;aspect-ratio:63/88;object-fit:contain;border-radius:4px;box-shadow:0 6px 14px #000a;flex:none}
.alb-row{display:flex;gap:14px;overflow-x:auto;scroll-snap-type:x proximity;padding:6px 2px 14px;-webkit-overflow-scrolling:touch}
.alb-row .alb-item{flex:0 0 108px;scroll-snap-align:start}
.alb-sheet input[type=text]{width:100%;min-height:48px;border-radius:14px;border:1px solid #ffffff33;background:#ffffff12;color:#fff;font:800 16px Nunito;padding:0 14px;outline:0}
.alb-sheet input[type=text]:focus{border-color:#f6c453;box-shadow:0 0 0 3px #f6c45333}
.alb-cols{display:flex;gap:12px;margin:14px 0}
.alb-cols button{flex:1;aspect-ratio:3/4;max-width:60px;border-radius:5px 10px 10px 5px;border:2px solid transparent;background:linear-gradient(150deg,var(--c1),var(--c2));cursor:pointer;box-shadow:0 4px 8px #0008}
.alb-cols button.on{border-color:#fff;transform:translateY(-4px)}
.alb-ar{display:flex;gap:10px;margin-top:6px}.alb-ar .alb-btn{flex:1}
.alb-toast{position:fixed;left:50%;bottom:calc(24px + env(safe-area-inset-bottom));z-index:600;transform:translate(-50%,30px);opacity:0;pointer-events:none;padding:11px 18px;border-radius:99px;background:#0a1422f2;border:1px solid #f6c45388;color:#fff4dc;font:800 13px Nunito;box-shadow:0 8px 24px #000a;transition:opacity .25s,transform .25s;max-width:90vw;text-align:center}
.alb-toast.show{opacity:1;transform:translate(-50%,0)}

.alb-cover[data-mat=tela]{background:repeating-linear-gradient(0deg,#0000 0 2px,#0000001f 2px 3px),repeating-linear-gradient(90deg,#0000 0 2px,#ffffff12 2px 3px),linear-gradient(150deg,var(--c1),var(--c2))}
.alb-cover[data-mat=metal]{background:linear-gradient(105deg,#fff0 18%,#ffffff66 30%,#fff0 42%,#ffffff44 60%,#fff0 76%),repeating-linear-gradient(90deg,#ffffff14 0 1px,#0000 1px 3px),linear-gradient(150deg,var(--c1),var(--c2))}
.alb-cover[data-mat=holo]{background:linear-gradient(115deg,#ff6b5b77,#f6c45377,#62e3ea77,#b38cff77,#ff6b5b77,#f6c45377),linear-gradient(150deg,var(--c1),var(--c2));background-size:300% 100%,100% 100%;animation:albHolo 7s linear infinite}
@keyframes albHolo{to{background-position:300% 0,0 0}}
.alb-cover[data-mat=madera]{background:repeating-linear-gradient(88deg,#0000 0 7px,#00000030 7px 8px,#ffffff10 8px 14px,#0000 14px 19px),linear-gradient(150deg,var(--c1),var(--c2))}
.alb-win{position:absolute;left:24%;right:12%;top:8%;height:50%;display:grid;place-items:center;border-radius:6px;background:#0007;box-shadow:inset 0 0 0 2px #f6c453cc,0 4px 10px #0009;padding:4%;overflow:hidden}
.alb-win img{max-width:100%;max-height:100%;object-fit:contain;border-radius:3px;box-shadow:0 3px 8px #000b}
.alb-cover.hascard .alb-plate{top:64%;-webkit-line-clamp:2}.alb-cover.hascard .alb-cnt{bottom:6%}
.alb-banner{grid-column:1/-1;display:flex;align-items:center;gap:10px;padding:10px 12px;border-radius:16px;background:linear-gradient(135deg,#f6c45333,#f6c4530d);border:1px solid #f6c45388;font-weight:800;font-size:13px}.alb-banner span{flex:1}
.alb-mats{display:flex;gap:6px;flex-wrap:wrap;margin:6px 0}.alb-mats button{flex:1;min-width:58px;min-height:40px;border-radius:12px;border:1px solid #ffffff33;background:#ffffff10;color:#eaf1f8;font:900 12px Nunito;cursor:pointer}.alb-mats button.on{background:#f6c453;color:#3b2a06;border-color:#f6c453}
.alb-dz{display:flex;gap:14px;align-items:center}.alb-dz .alb-item{flex:0 0 84px;pointer-events:none}.alb-dz>div:last-child{flex:1;min-width:0}
.alb-lab{font:900 11px Nunito;letter-spacing:1.5px;color:#93a8bd;text-transform:uppercase;margin:10px 0 2px}
.av-st{position:absolute;left:2px;top:2px;width:30px;height:30px;border-radius:50%;border:0;background:#f6c453;color:#3b2a06;font:900 15px Nunito;display:none;cursor:pointer;z-index:2;box-shadow:0 2px 6px #000a}.edit .av-st{display:block}
.placing .av-pk.empty{cursor:pointer;border:2px dashed #f6c453;background:#f6c4531a;animation:albSlot 1.3s infinite}
@keyframes albSlot{50%{background:#f6c45345;box-shadow:0 0 14px #f6c45388}}
.av-pk.drop img{animation:albDrop .45s cubic-bezier(.2,.9,.3,1.3)}@keyframes albDrop{from{transform:translateY(-60px) scale(1.6);opacity:.2}to{transform:none;opacity:1}}
.av-hand{display:flex;gap:12px;align-items:center;text-align:left;margin-bottom:6px;padding:8px;border-radius:16px;background:#f6c4531a;border:1px solid #f6c45377}.av-hand img{width:46px;aspect-ratio:63/88;object-fit:contain;border-radius:3px;box-shadow:0 4px 10px #000a;flex:none}.av-hand div{flex:1;min-width:0;font:800 12px/1.3 Nunito;color:#fff4dc}.av-hand b{display:block;font-size:14px}.av-hand .alb-btn{min-height:38px;padding:0 12px;font-size:12px}
@media (prefers-reduced-motion:reduce){.alb-cover[data-mat=holo],.placing .av-pk.empty{animation:none}}`;
const st=document.createElement('style');st.id='alb-css';st.textContent=css;document.head.appendChild(st);

let root=null,body=null,titleEl=null,leftBtn=null,rightBtn=null,screen='list',curId=null,edit=false,pushed=false;

function toast(m){let t=document.getElementById('alb-toast');if(!t){t=h('div','alb-toast');t.id='alb-toast';document.body.appendChild(t)}t.textContent=m;t.classList.add('show');clearTimeout(t._t);t._t=setTimeout(()=>t.classList.remove('show'),2000)}

function cover(a){const c=COV[a.color]||COV[0];const el=h('div','alb-cover');el.dataset.mat=a.mat||'cuero';el.style.setProperty('--c1',c[0]);el.style.setProperty('--c2',c[1]);const cc=a.cover&&a.cards.find(x=>x&&x.id===a.cover);if(cc){el.classList.add('hascard');const w=h('div','alb-win'),im=h('img');im.alt=cc.name;im.draggable=false;im.src=sz(cc.image,'low')||cc.image||'';w.append(im);el.append(w)}else el.append(h('div','alb-emb','✦'));const n=cnt(a);el.append(h('div','alb-plate',a.name),h('div','alb-cnt',n+(n===1?' CARTA':' CARTAS')));return el}
function item(a,onTap){const it=h('div','alb-item');it.append(cover(a),h('div','alb-name',a.name));it.addEventListener('click',()=>onTap(a,it));return it}
function newTile(onTap){const it=h('div','alb-item alb-new');const c=h('div','alb-cover','+');it.append(c,h('div','alb-name','Nuevo álbum'));it.addEventListener('click',onTap);return it}

/* ---------- hoja inferior ---------- */
function sheet(build){const bg=h('div','alb-sheet-bg'),sh=h('div','alb-sheet');sh.append(h('div','alb-grab'));bg.append(sh);document.body.append(bg);requestAnimationFrame(()=>bg.classList.add('on'));const close=()=>{bg.classList.remove('on');setTimeout(()=>bg.remove(),220)};bg.addEventListener('click',e=>{if(e.target===bg)close()});build(sh,close);return close}

function nameSheet(opt,cb){return sheet((sh,close)=>{let col=opt.color||0,mat=opt.mat||'cuero';sh.append(h('h3','',opt.title));const dz=h('div','alb-dz'),pv=h('div'),right=h('div');dz.append(pv,right);const inp=h('input');inp.type='text';inp.maxLength=28;inp.placeholder='Ej.: Álbum de Pikachu';inp.value=opt.name||'';inp.autocomplete='off';right.append(h('div','alb-lab','Nombre'),inp);sh.append(dz);
function prev(){pv.innerHTML='';const fake={name:inp.value.trim()||'Mi álbum',color:col,mat,cards:opt.cards||[],cover:opt.cover};pv.append(item(fake,()=>{}))}
inp.addEventListener('input',prev);
sh.append(h('div','alb-lab','Color'));const cols=h('div','alb-cols');COV.forEach((c,i)=>{const b=h('button');b.type='button';b.style.setProperty('--c1',c[0]);b.style.setProperty('--c2',c[1]);b.setAttribute('aria-label','Color '+(i+1));if(i===col)b.classList.add('on');b.onclick=()=>{col=i;[...cols.children].forEach((x,j)=>x.classList.toggle('on',j===i));prev()};cols.append(b)});cols.style.flexWrap='wrap';sh.append(cols);
sh.append(h('div','alb-lab','Material'));const mt=h('div','alb-mats');MATS.forEach(m=>{const b=h('button',m[0]===mat?'on':'',m[1]);b.type='button';b.onclick=()=>{mat=m[0];[...mt.children].forEach(x=>x.classList.toggle('on',x===b));prev()};mt.append(b)});sh.append(mt);
const ar=h('div','alb-ar');const no=h('button','alb-btn','Cancelar'),ok=h('button','alb-btn pri',opt.ok||'Crear');no.type=ok.type='button';no.onclick=close;ok.onclick=()=>{const n=inp.value.trim().slice(0,28);if(!n){inp.focus();return}close();cb(n,col,mat)};ar.append(no,ok);sh.append(ar);inp.addEventListener('keydown',e=>{if(e.key==='Enter')ok.click()});prev();if(!opt.name)setTimeout(()=>inp.focus(),260)})}

function confirmSheet(msg,okTxt,cb){return sheet((sh,close)=>{sh.append(h('h3','',msg));const ar=h('div','alb-ar');const no=h('button','alb-btn','Cancelar'),ok=h('button','alb-btn dng',okTxt);no.type=ok.type='button';no.onclick=close;ok.onclick=()=>{close();cb()};ar.append(no,ok);sh.append(ar)})}

function createAlbum(n,c,m){const a={id:'a'+Date.now().toString(36)+Math.random().toString(36).slice(2,5),name:n,color:c,mat:m||'cuero',cover:null,created:Date.now(),cards:[]};data.push(a);save();return a}

/* ---------- pantallas ---------- */
function ensureRoot(){if(root)return;root=h('div');root.id='alb-root';root.setAttribute('role','dialog');root.setAttribute('aria-label','Álbumes');const top=h('div','alb-top');leftBtn=h('button','alb-ib','✕');leftBtn.type='button';leftBtn.setAttribute('aria-label','Cerrar');titleEl=h('h2','','Mis álbumes');rightBtn=h('button','alb-ib','✎');rightBtn.type='button';rightBtn.setAttribute('aria-label','Editar');top.append(leftBtn,titleEl,rightBtn);body=h('div','alb-body');root.append(top,body);document.body.append(root);leftBtn.onclick=()=>{if(screen==='album')showList();else close()};rightBtn.onclick=()=>{if(screen!=='album')return;edit=!edit;rightBtn.classList.toggle('on',edit);const st=root.querySelector('.av-stage'),ac=root.querySelector('.av-acts');if(st)st.classList.toggle('edit',edit);if(ac)ac.hidden=!edit}}

function showList(){placing=false;screen='list';curId=null;edit=false;ensureRoot();leftBtn.textContent='✕';leftBtn.setAttribute('aria-label','Cerrar');rightBtn.hidden=true;rightBtn.classList.remove('on');titleEl.textContent='Mis álbumes';body.innerHTML='';const l=h('div','alb-list');const np=loadP().length;if(np){const b=h('div','alb-banner');b.append(h('span','','📚 Tienes '+np+(np===1?' carta reservada':' cartas reservadas')+' por colocar'));const go=h('button','alb-btn pri','Colocar');go.type='button';go.onclick=()=>place();b.append(go);l.append(b)}data.forEach(a=>l.append(item(a,()=>showAlbum(a.id))));l.append(newTile(()=>nameSheet({title:'Nuevo álbum'},(n,c,m)=>{const a=createAlbum(n,c,m);showAlbum(a.id)})));if(!data.length)l.append(h('div','alb-empty','Crea tu primer álbum. Las cartas que reserves al abrir sobres las colocas aquí después, donde quieras.'));body.append(l)}

function showAlbum(id){const a=get(id);if(!a){showList();return}screen='album';curId=id;edit=false;ensureRoot();leftBtn.textContent='‹';leftBtn.setAttribute('aria-label','Volver');rightBtn.hidden=placing;rightBtn.classList.remove('on');titleEl.textContent=a.name;body.innerHTML='';
const hand=placing?loadP()[0]:null;
const pages=Math.floor(a.cards.length/PER)+1,N=pages+1;
const stage=h('div','av-stage'+(placing?' placing':''));const els=[];
const p0=h('div','av-page');p0.append(cover(a),h('div','av-hint','DESLIZA ›'));stage.append(p0);els.push(p0);
let firstFree=-1;
for(let p=0;p<pages;p++){const pg=h('div','av-page'),lf=h('div','av-leaf');for(let k=0;k<PER;k++){const idx=p*PER+k,c=a.cards[idx],pk=h('div','av-pk'+(c?'':' empty'));pk.dataset.i=idx;if(!c&&firstFree<0)firstFree=p+1;if(c){const im=h('img');im.alt=c.name||'Carta';im.loading='lazy';im.draggable=false;im.src=sz(c.image,'low')||c.image||'';im.onerror=function(){this.onerror=null;if(c.image&&this.src!==c.image)this.src=c.image};im.dataset.i=idx;pk.append(im);const x=h('button','av-x','✕');x.type='button';x.dataset.i=idx;x.setAttribute('aria-label','Quitar');const sb=h('button','av-st','★');sb.type='button';sb.dataset.i=idx;sb.setAttribute('aria-label','Poner en la portada');pk.append(x,sb)}lf.append(pk)}lf.append(h('div','av-tag','HOJA '+(p+1)));pg.append(lf);stage.append(pg);els.push(pg)}
let pos=0,anim=0;const lbl=h('div','av-lbl'),dots=h('div','av-dots');
for(let i=0;i<N;i++){const d=h('i');d.onclick=()=>go(i);dots.append(d)}
function paint(){const w=Math.round(pos);els.forEach((el,i)=>{const d=i-pos,ad=Math.min(1,Math.abs(d));el.style.transform=`translate3d(${d*102}%,0,0) rotateY(${clamp(-d,-1,1)*-22}deg) scale(${1-.07*ad})`;el.style.opacity=Math.abs(d)>1.4?0:1;el.style.zIndex=String(100-Math.round(Math.abs(d)*10));el.style.pointerEvents=Math.abs(d)<.5?'auto':'none';el.style.filter=ad>0.01?`brightness(${1-.35*ad})`:''});[...dots.children].forEach((d,i)=>d.classList.toggle('on',i===w));lbl.textContent=w===0?'Portada · '+cnt(a)+' cartas':'Hoja '+w+' de '+pages}
function go(t){cancelAnimationFrame(anim);t=clamp(t,0,N-1);const step=()=>{pos+=(t-pos)*.2;if(Math.abs(t-pos)<.002){pos=t;paint();return}paint();anim=requestAnimationFrame(step)};step()}
let sx=0,sy=0,sp=0,drag=false,pid=null,lastX=0,lastT=0,vel=0,justDrag=false;
stage.addEventListener('pointerdown',e=>{if(e.target.closest('.av-x,.av-st'))return;cancelAnimationFrame(anim);sx=lastX=e.clientX;sy=e.clientY;sp=pos;drag=false;pid=e.pointerId;lastT=performance.now();vel=0});
stage.addEventListener('pointermove',e=>{if(pid!==e.pointerId)return;const dx=e.clientX-sx,dy=e.clientY-sy;if(!drag){if(Math.abs(dx)>7&&Math.abs(dx)>Math.abs(dy)*1.2){drag=true;try{stage.setPointerCapture(pid)}catch(_){}}else return}const w=stage.clientWidth*.9,now=performance.now(),dt=Math.max(1,now-lastT);vel=.75*vel+.25*((lastX-e.clientX)/w)/dt*1000;lastX=e.clientX;lastT=now;pos=clamp(sp-dx/w,-.2,N-1+.2);paint()});
const end=e=>{if(pid!==e.pointerId)return;pid=null;if(!drag)return;drag=false;justDrag=true;setTimeout(()=>justDrag=false,60);const base=Math.round(sp);go(clamp(Math.round(pos+vel*.22),base-1,base+1))};
stage.addEventListener('pointerup',end);stage.addEventListener('pointercancel',end);
stage.addEventListener('click',e=>{if(justDrag){e.stopPropagation();return}
const x=e.target.closest('.av-x');if(x){const i=+x.dataset.i;if(a.cover&&a.cards[i]&&a.cards[i].id===a.cover)a.cover=null;a.cards[i]=null;while(a.cards.length&&!a.cards[a.cards.length-1])a.cards.pop();save();toast('Carta quitada del álbum');const keep=Math.round(pos);showAlbum(id);edit=true;rightBtn.classList.add('on');body.querySelector('.av-stage').classList.add('edit');body.querySelector('.av-acts').hidden=false;body.querySelector('.av-stage')._go(keep);return}
const sb=e.target.closest('.av-st');if(sb){const c=a.cards[+sb.dataset.i];if(c){a.cover=c.id;save();toast('Esa carta sale en la portada');const keep=Math.round(pos);showAlbum(id);edit=true;rightBtn.classList.add('on');body.querySelector('.av-stage').classList.add('edit');body.querySelector('.av-acts').hidden=false;body.querySelector('.av-stage')._go(keep)}return}
if(placing){const pk=e.target.closest('.av-pk.empty');if(pk){const q=loadP(),p=q[0];if(!p)return;const idx=+pk.dataset.i;while(a.cards.length<idx)a.cards.push(null);a.cards[idx]=p.card;q.shift();saveP(q);save();pk.classList.remove('empty');pk.classList.add('drop');const im=h('img');im.src=sz(p.card.image,'low')||p.card.image;im.alt=p.card.name;pk.append(im);toast('Colocada');setTimeout(nextHand,650)}return}
const im=e.target.closest('.av-pk img');if(im&&!edit){const c=a.cards[+im.dataset.i];if(!c)return;const big=sz(c.image,'high')||c.image;if(typeof openCard3D==='function')openCard3D({src:big,fallback:im.src,name:c.name,setName:c.setName,rarity:c.rarity,foil:typeof hasFoil==='function'?!!hasFoil(c):false})}
if(e.target.closest('.av-page')===p0&&Math.round(pos)===0)go(1)},true);
stage._go=go;
const bar=h('div','av-bar');
if(hand){const q=loadP(),hd=h('div','av-hand'),ti=h('img');ti.src=sz(hand.card.image,'low')||hand.card.image;ti.alt=hand.card.name;const tx=h('div');tx.append(h('b','',hand.card.name),h('span','','Desliza las hojas y toca un hueco para colocarla · quedan '+q.length));const sk=h('button','alb-btn','Saltar'),lt=h('button','alb-btn','Luego');sk.type=lt.type='button';sk.onclick=()=>{const qq=loadP();if(qq.length>1){qq.push(qq.shift());saveP(qq)}nextHand()};lt.onclick=()=>{placing=false;showList()};hd.append(ti,tx,sk,lt);bar.append(hd)}
const acts=h('div','av-acts');acts.hidden=true;const rn=h('button','alb-btn','Personalizar'),del=h('button','alb-btn dng','Borrar álbum');rn.type=del.type='button';rn.onclick=()=>nameSheet({title:'Personalizar álbum',name:a.name,color:a.color,mat:a.mat,cards:a.cards,cover:a.cover,ok:'Guardar'},(n,c,m)=>{a.name=n;a.color=c;a.mat=m;save();showAlbum(id)});del.onclick=()=>confirmSheet('¿Borrar «'+a.name+'»? Las cartas siguen en tu Pokédex.','Borrar',()=>{data=data.filter(x=>x.id!==id);saveP(loadP().filter(p=>p.albumId!==id));save();showList()});acts.append(rn,del);
const tip=h('div','av-lbl','');tip.style.cssText='margin-top:6px;text-transform:none;letter-spacing:0;font-weight:700';tip.textContent='En edición: ✕ quita una carta · ★ la pone en la portada';acts.append(tip);
rightBtn.onclick=()=>{edit=!edit;rightBtn.classList.toggle('on',edit);stage.classList.toggle('edit',edit);acts.hidden=!edit};
bar.append(dots,lbl,acts);body.append(stage,bar);paint();if(placing&&firstFree>0)go(firstFree)}

function nextHand(){const q=loadP().filter(p=>get(p.albumId));if(q.length!==loadP().length)saveP(q);if(!q.length){placing=false;toast('¡Todo colocado! 🎉');showList();return}placing=true;showAlbum(q[0].albumId)}
function place(){data=load();const q=loadP().filter(p=>get(p.albumId));if(!q.length){toast('No tienes cartas por colocar');return}open();placing=true;nextHand()}

/* ---------- añadir carta (reservarla para un álbum) ---------- */
function add(card){return new Promise(res=>{if(!card||!card.id){res(null);return}data=load();const c={id:card.id,name:card.name||'Carta',image:card.image||'',rarity:card.rarity||'',setName:card.setName||'',setId:card.setId||''};let last=null;
const close0=sheet((sh,close)=>{sh.append(h('h3','','Añadir a un álbum'));const pv=h('div','alb-pv');const im=h('img');im.alt=c.name;im.src=sz(c.image,'low')||c.image;pv.append(im);const tx=h('div');const b=h('b','',c.name);b.style.cssText='display:block;font-size:15px;color:#fff4dc';const t2=h('div','','Se queda reservada en el montón y la colocas al terminar de abrir');t2.style.cssText='font-size:12px;color:#93a8bd;font-weight:700;margin-top:2px';tx.append(b,t2);pv.append(tx);sh.append(pv);
const row=h('div','alb-row');
const inA=a=>a.cards.some(x=>x&&x.id===c.id),inP=a=>loadP().some(p=>p.albumId===a.id&&p.card.id===c.id);
function draw(){row.innerHTML='';row.append(newTile(()=>nameSheet({title:'Nuevo álbum'},(n,col,m)=>{const a=createAlbum(n,col,m);put(a);draw()})));data.forEach(a=>{const it=item(a,()=>{put(a)});if(inA(a)||inP(a))it.firstChild.append(h('div','alb-chk','✓'));row.append(it)})}
function put(a){if(inA(a)){toast('Ya está en «'+a.name+'»');return}if(inP(a)){toast('Ya está reservada para «'+a.name+'»');return}const q=loadP();q.push({card:c,albumId:a.id,t:Date.now()});saveP(q);last=a.name;toast('Reservada para «'+a.name+'»');draw()}
draw();sh.append(row);const ok=h('button','alb-btn pri','Listo');ok.type='button';ok.style.width='100%';ok.onclick=close;sh.append(ok)});
const chk=setInterval(()=>{if(!document.querySelector('.alb-sheet-bg')){clearInterval(chk);res(last)}},250)})}

/* ---------- abrir / cerrar ---------- */
function onPop(){if(root&&root.classList.contains('on')){pushed=false;doClose()}}
function open(id){ensureRoot();root.style.display='flex';data=load();if(id&&get(id))showAlbum(id);else showList();requestAnimationFrame(()=>root.classList.add('on'));if(!pushed){try{history.pushState({alb:1},'')}catch(e){}pushed=true}document.documentElement.style.overflow='hidden'}
function doClose(){if(!root)return;root.classList.remove('on');document.documentElement.style.overflow='';const r=root;setTimeout(()=>{if(!r.classList.contains('on'))r.style.display='none'},230);if(location.hash==='#albumes')try{history.replaceState(null,'',location.pathname+location.search)}catch(e){}}
function close(){if(pushed){pushed=false;try{history.back();return}catch(e){}}doClose()}
addEventListener('popstate',onPop);

window.Albumes={ready:true,list:()=>data.map(a=>({id:a.id,name:a.name,count:cnt(a),color:(COV[a.color]||COV[0])[0],color2:(COV[a.color]||COV[0])[1]})),open,close,add,place,pending:()=>loadP().length,count:()=>data.length};
window.dispatchEvent(new CustomEvent('albumes:change'));
})();
