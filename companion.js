/* COMPANERO INICIO — "Lumo", mascota original en 3D (three.js, carga bajo demanda) */
(function(){
const st=document.getElementById('stage');
if(!st||window.Companion)return;
const THREE_URL=window.COMPANION_THREE_URL||'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
const box=document.createElement('div');
box.id='companion';box.setAttribute('aria-hidden','true');
box.innerHTML='<canvas></canvas><div class="cp-bubble"></div>';
const css=document.createElement('style');
css.textContent='#companion{position:absolute;left:50%;margin-left:-66px;bottom:10px;width:132px;height:150px;z-index:6;pointer-events:none;opacity:0;transition:opacity .6s}#companion.on{opacity:1}#companion canvas{width:100%;height:100%;display:block;pointer-events:auto;cursor:pointer;touch-action:manipulation}.cp-bubble{position:absolute;left:62%;top:-6px;background:#fff;color:#12263a;font:800 13px Nunito,system-ui,sans-serif;padding:4px 9px;border-radius:12px;white-space:nowrap;opacity:0;transform:translateY(6px) scale(.8);transition:.25s;pointer-events:none;box-shadow:0 3px 10px #0006}.cp-bubble.show{opacity:1;transform:none}@media(max-width:640px){#companion{width:96px;height:112px;margin-left:-48px;bottom:8px}}';
document.head.appendChild(css);st.appendChild(box);

let T=null,ready=false,failed=false;
let stage=0,parts={},renderer,scene,camera,root,body,head,earL,earR,tail,bulb,armL,armR,eyeL,eyeR,sparks=[];
let mood='idle',moodT=0,blinkT=2,look={x:0,y:0},last=0,raf=0,bubbleTO=0;
const cv=box.querySelector('canvas'),bub=box.querySelector('.cp-bubble');

function say(t,ms=1800){bub.textContent=t;bub.classList.add('show');clearTimeout(bubbleTO);bubbleTO=setTimeout(()=>bub.classList.remove('show'),ms)}

async function boot(){
if(ready||failed)return;
try{
T=await import(THREE_URL);
renderer=new T.WebGLRenderer({canvas:cv,alpha:true,antialias:true,powerPreference:'low-power'});
renderer.setPixelRatio(Math.min(devicePixelRatio||1,2));
renderer.setSize(box.clientWidth||132,box.clientHeight||150,false);
scene=new T.Scene();
camera=new T.PerspectiveCamera(32,(box.clientWidth||132)/(box.clientHeight||150),.1,50);
camera.position.set(0,.9,8.6);camera.lookAt(0,.75,0);
scene.add(new T.HemisphereLight(0xcfe9ff,0x2b3a55,1.15));
const k=new T.DirectionalLight(0xffffff,2.1);k.position.set(2.5,4,4);scene.add(k);
const rim=new T.DirectionalLight(0x7fe7ff,1.1);rim.position.set(-3,2,-3);scene.add(rim);
build();
ready=true;box.classList.add('on');
cv.addEventListener('pointerdown',poke);
document.addEventListener('pointermove',e=>{const r=cv.getBoundingClientRect();look.x=Math.max(-1,Math.min(1,(e.clientX-(r.left+r.width/2))/400));look.y=Math.max(-1,Math.min(1,(e.clientY-(r.top+r.height/2))/400))},{passive:true});
document.addEventListener('visibilitychange',()=>{if(document.hidden)stop();else start()});
checkStage(false);setInterval(()=>checkStage(true),2500);start();setTimeout(()=>say('¡Hola! Soy '+STAGES[stage].n),700);
}catch(e){failed=true;console.warn('Compañero 3D no disponible:',e)}
}

const mat=(c,o={})=>new T.MeshStandardMaterial(Object.assign({color:c,roughness:.55,metalness:0},o));
function sph(r,c,sx=1,sy=1,sz=1,o){const m=new T.Mesh(new T.SphereGeometry(r,28,20),mat(c,o));m.scale.set(sx,sy,sz);return m}
function build(){
root=new T.Group();scene.add(root);
const teal=0x39d2c0,deep=0x1d8f9c,cream=0xfff1c9,orange=0xff8f4a,violet=0x6b4bd6;
body=new T.Group();root.add(body);
const torso=sph(1,teal,1,.95,.92);body.add(torso);parts.torso=torso;
const belly=sph(.78,cream,.9,.9,.5);belly.position.set(0,-.08,.62);body.add(belly);
const feet=[-.5,.5].map(x=>{const f=sph(.32,deep,1.1,.7,1.3);f.position.set(x,-.88,.28);body.add(f);return f});
armL=new T.Group();armR=new T.Group();
for(const [a,s] of [[armL,-1],[armR,1]]){a.position.set(s*.92,.05,.15);const h=sph(.24,teal,.8,1.3,.8);h.position.y=-.2;a.add(h);a.rotation.z=s*.35;body.add(a)}
head=new T.Group();head.position.y=1.15;body.add(head);
const skull=sph(.92,teal,1.12,.98,1);head.add(skull);parts.skull=skull;
const face=sph(.62,cream,1,.8,.5);face.position.set(0,-.18,.62);head.add(face);
const mk=(x)=>{const g=new T.Group();g.position.set(x,.08,.8);const w=sph(.2,0xffffff,1,1.15,.7);const p=sph(.12,0x14233a,1,1.1,.7);p.position.z=.1;const s=sph(.045,0xffffff,1,1,1);s.position.set(.04,.06,.2);g.add(w,p,s);head.add(g);return g};
eyeL=mk(-.38);eyeR=mk(.38);
const nose=sph(.07,0x14233a,1.3,.9,.8);nose.position.set(0,-.12,.97);head.add(nose);
for(const x of [-.62,.62]){const c=sph(.15,orange,1,1,.5);c.position.set(x,-.3,.76);head.add(c)}
const mk2=(s)=>{const g=new T.Group();g.position.set(s*.62,.78,0);const e=new T.Mesh(new T.ConeGeometry(.34,1.2,20),mat(teal));e.position.y=.5;const i=new T.Mesh(new T.ConeGeometry(.2,.9,16),mat(0xff9fb8));i.position.set(0,.42,.12);i.scale.z=.5;g.add(e,i);g.rotation.z=-s*.28;head.add(g);return g};
earL=mk2(-1);earR=mk2(1);parts.ears=[earL,earR];
const stalk=new T.Mesh(new T.CylinderGeometry(.03,.03,.55,8),mat(deep));stalk.position.set(0,1.1,.1);head.add(stalk);
bulb=sph(.14,0xfff06a,1,1,1,{emissive:0xffd23a,emissiveIntensity:1.4});bulb.position.set(0,1.42,.1);head.add(bulb);
tail=new T.Group();tail.position.set(0,-.4,-.85);
for(let i=0;i<5;i++){const s=sph(.26-i*.025,i%2?orange:violet,1,1,1);s.position.set(0,.28*i*.8,-.22*i*.55);s.position.x=Math.sin(i*.9)*.2;tail.add(s)}
body.add(tail);
const scarf=new T.Mesh(new T.TorusGeometry(.93,.13,12,36),mat(orange));scarf.rotation.x=Math.PI/2;scarf.position.y=.42;scarf.visible=false;body.add(scarf);parts.scarf=scarf;
const crown=new T.Group();crown.position.set(0,.92,.62);crown.visible=false;for(let i=-1;i<=1;i++){const o=sph(.11,0xffd23a,1,1,1,{emissive:0xffb800,emissiveIntensity:1.2});o.position.set(i*.28,Math.abs(i)*-.1+.05,0);crown.add(o)}head.add(crown);parts.crown=crown;
const aura=new T.Mesh(new T.SphereGeometry(1.9,24,16),new T.MeshBasicMaterial({color:0x7fe7ff,transparent:true,opacity:.13,side:T.BackSide,depthWrite:false}));aura.position.y=.4;aura.visible=false;root.add(aura);parts.aura=aura;
const shadow=new T.Mesh(new T.CircleGeometry(.95,24),new T.MeshBasicMaterial({color:0x000000,transparent:true,opacity:.28}));shadow.rotation.x=-Math.PI/2;shadow.position.y=-1.18;root.add(shadow);root.userData.shadow=shadow;
for(let i=0;i<10;i++){const s=sph(.07,i%2?0xffd23a:0x7fe7ff,1,1,1,{emissive:i%2?0xffd23a:0x7fe7ff,emissiveIntensity:1.2});s.visible=false;s.userData={v:new T.Vector3(),life:0};scene.add(s);sparks.push(s)}
}

const STAGES=[{n:'Lumo',lv:1,s:1,ear:1,c:0x39d2c0},{n:'Lumín',lv:5,s:1.07,ear:1.22,c:0x2fc4d6},{n:'Lumínax',lv:10,s:1.13,ear:1.45,c:0x3aa8e8}];
function levelNow(){try{return window.Trainer.state().level||1}catch(e){return 1}}
function applyStage(n,announce){
stage=n;const d=STAGES[n];root.scale.setScalar(d.s);
parts.torso.material.color.setHex(d.c);parts.skull.material.color.setHex(d.c);
for(const e of parts.ears)e.scale.y=d.ear;
parts.scarf.visible=n>=1;parts.scarf.material.color.setHex(n>=2?0x6b4bd6:0xff8f4a);
parts.crown.visible=n>=2;parts.aura.visible=n>=2;bulb.scale.setScalar(1+n*.35);
if(announce){setMood('epic',2.2);burst(10);say('¡'+STAGES[n-1].n+' evoluciona a '+d.n+'!',3200)}
}
function checkStage(announce){if(!ready)return;const lv=levelNow();let n=0;STAGES.forEach((d,i)=>{if(lv>=d.lv)n=i});if(n!==stage)applyStage(n,announce&&n>stage)}
function burst(n){let k=0;for(const s of sparks){if(k++>=n)break;s.visible=true;s.position.set(0,1.3,.4);s.userData.life=1;s.userData.v.set((Math.random()-.5)*3,1.5+Math.random()*2.5,(Math.random()-.2)*1.5)}}
function setMood(m,d){mood=m;moodT=d}
function react(kind){
if(!ready)return boot().then(()=>ready&&react(kind));
if(kind==='epic'){setMood('epic',1.8);burst(10);say(['¡INCREÍBLE!','¡Qué carta!','¡Brillaaa!'][Math.random()*3|0],2200)}
else if(kind==='good'){setMood('good',1.1);burst(5);say(['¡Buena!','¡Mira esa!','¡Wow!'][Math.random()*3|0])}
else if(kind==='meh'){setMood('meh',.9)}
else if(kind==='poke'){setMood('good',.8);say(['¡Jiji!','¡Cosquillas!','¡Hola!'][Math.random()*3|0],1200)}
}
function poke(){react('poke')}

function frame(now){
raf=requestAnimationFrame(frame);
const t=now/1000,dt=Math.min(.05,(now-last)/1000||.016);last=now;
moodT=Math.max(0,moodT-dt);if(!moodT)mood='idle';
const breath=reduce?0:Math.sin(t*2)*.025;
let jump=0,spin=0,armUp=0,ear=0;
if(mood==='good'){const p=1-moodT/1.1;jump=Math.abs(Math.sin(p*Math.PI*2))*.45;armUp=1;ear=.25}
else if(mood==='epic'){const p=1-moodT/1.8;jump=Math.abs(Math.sin(p*Math.PI*3))*.7;spin=p*Math.PI*2;armUp=1.6;ear=.4}
else if(mood==='meh'){ear=-.25}
if(reduce){jump=0;spin=0}
body.position.y=jump;body.scale.set(1+breath,1-breath,1+breath);
root.rotation.y=spin+Math.sin(t*.7)*.12;
root.userData.shadow.scale.setScalar(1-jump*.35);
head.rotation.y+=((look.x*.5)-head.rotation.y)*.12;head.rotation.x+=((look.y*.3)-head.rotation.x)*.12;
earL.rotation.z=.28+Math.sin(t*3)*.05*(mood==='idle'?1:2)-ear;earR.rotation.z=-.28-Math.sin(t*3+1)*.05*(mood==='idle'?1:2)+ear;
armL.rotation.z=-.35-armUp*(1.4+Math.sin(t*14)*.25);armR.rotation.z=.35+armUp*(1.4+Math.sin(t*14+1)*.25);
if(!armUp){armL.rotation.z=-.35+Math.sin(t*1.6)*.08;armR.rotation.z=.35-Math.sin(t*1.6)*.08}
tail.rotation.z=Math.sin(t*(mood==='idle'?2.2:7))*.35;
bulb.material.emissiveIntensity=1.1+Math.sin(t*4)*.5+(mood==='epic'?1.5:0);
blinkT-=dt;let sy=1;if(blinkT<0){sy=Math.max(.08,Math.abs(blinkT*12)-.0);if(blinkT<-.16)blinkT=2+Math.random()*3}
if(mood==='good'||mood==='epic')sy=1;
eyeL.scale.y=eyeR.scale.y=Math.min(1,sy<1?sy:1);
for(const s of sparks)if(s.visible){const u=s.userData;u.life-=dt*1.1;if(u.life<=0){s.visible=false;continue}u.v.y-=4*dt;s.position.addScaledVector(u.v,dt);s.scale.setScalar(u.life)}
renderer.render(scene,camera);
}
function start(){if(!raf&&ready)raf=requestAnimationFrame(frame)}
function stop(){cancelAnimationFrame(raf);raf=0}
addEventListener('resize',()=>{if(!ready)return;const w=box.clientWidth,h=box.clientHeight;renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix()});

/* ---- Enganches a la apertura ---- */
function rank(c){try{return rarityRank(c)||0}catch(e){return 0}}
if(typeof advanceReveal==='function'){const _a=advanceReveal;advanceReveal=function(){const r=_a.apply(this,arguments);try{const c=pack[revealed-1];if(c){const k=rank(c);react(k>=5?'epic':k>=3?'good':'meh')}}catch(e){}return r}}
if(typeof renderSummary==='function'){const _s=renderSummary;renderSummary=function(){const r=_s.apply(this,arguments);try{if(pack&&pack.length){let b=0;for(const c of pack)b=Math.max(b,rank(c));if(b>=5)react('epic');else if(b>=3)react('good')}}catch(e){}return r}}
window.Companion={react,say,setStage:n=>applyStage(n,false),stageName:()=>STAGES[stage].n,boot,get ready(){return ready},_dbg:()=>({renderer,scene,camera,root})};
setTimeout(boot,400);
})();
/* COMPANERO FIN */
