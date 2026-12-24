/* SFX — sonidos y vibración originales, generados por código (WebAudio). Sin archivos de audio.
   API: SFX.cut() SFX.swish() SFX.flip() SFX.rare(rank) SFX.toggle() SFX.muted()
   Silencio guardado en localStorage 'pokemonSfxMuted'. El silencio también apaga la vibración.
   En iPhone navigator.vibrate no existe: simplemente no hace nada. */
(function(){
  var KEY='pokemonSfxMuted',muted=false,ctx=null,master=null,noiseBuf=null,btn=null;
  try{muted=localStorage.getItem(KEY)==='1'}catch(e){}
  /* Puerta global de vibración: con silencio activo, ninguna vibración (incluida la del God Pack) suena ni vibra */
  var rawVib=navigator.vibrate&&navigator.vibrate.bind(navigator);
  if(rawVib){try{navigator.vibrate=function(p){return muted?false:rawVib(p)}}catch(e){}}

  function ac(){
    if(ctx)return ctx;
    var C=window.AudioContext||window.webkitAudioContext;if(!C)return null;
    try{ctx=new C();master=ctx.createGain();master.gain.value=.55;master.connect(ctx.destination)}catch(e){ctx=null}
    return ctx;
  }
  function ready(){
    if(muted)return null;
    var c=ac();if(!c)return null;
    if(c.state==='suspended'){try{c.resume()}catch(e){}}
    return c;
  }
  function noise(c){
    if(noiseBuf)return noiseBuf;
    var n=c.sampleRate*1,b=c.createBuffer(1,n,c.sampleRate),d=b.getChannelData(0);
    for(var i=0;i<n;i++)d[i]=Math.random()*2-1;
    return noiseBuf=b;
  }
  /* ráfaga de ruido filtrada con barrido de frecuencia */
  function burst(c,t,dur,type,f0,f1,vol,q){
    var s=c.createBufferSource();s.buffer=noise(c);s.loop=true;
    var f=c.createBiquadFilter();f.type=type;f.Q.value=q||1;
    f.frequency.setValueAtTime(f0,t);f.frequency.exponentialRampToValueAtTime(f1,t+dur);
    var g=c.createGain();g.gain.setValueAtTime(0.0001,t);
    g.gain.exponentialRampToValueAtTime(vol,t+Math.min(.02,dur/3));
    g.gain.exponentialRampToValueAtTime(0.0001,t+dur);
    s.connect(f);f.connect(g);g.connect(master);
    s.start(t,Math.random()*.5);s.stop(t+dur+.02);
  }
  function tone(c,t,freq,dur,vol,type,slideTo){
    var o=c.createOscillator(),g=c.createGain();
    o.type=type||'triangle';o.frequency.setValueAtTime(freq,t);
    if(slideTo)o.frequency.exponentialRampToValueAtTime(slideTo,t+dur);
    g.gain.setValueAtTime(0.0001,t);
    g.gain.exponentialRampToValueAtTime(vol,t+.012);
    g.gain.exponentialRampToValueAtTime(0.0001,t+dur);
    o.connect(g);g.connect(master);o.start(t);o.stop(t+dur+.02);
  }
  function vib(p){try{if(!muted&&rawVib)rawVib(p)}catch(e){}}

  var SFX={
    /* corte del sobre: rasgado de papel. Igual en todos los sobres (no desvela God Pack) */
    cut:function(){
      var c=ready();if(!c)return;var t=c.currentTime;
      burst(c,t,.32,'bandpass',2200,5200,.5,.8);
      burst(c,t+.03,.26,'highpass',3000,7500,.22,.7);
      tone(c,t,180,.12,.08,'sine',90);
    },
    /* pasar la carta: soplido corto */
    swish:function(){
      var c=ready();if(!c)return;var t=c.currentTime;
      burst(c,t,.16,'bandpass',1200,4200,.3,1.2);
    },
    /* girar la carta: golpecito + brillo suave */
    flip:function(){
      var c=ready();if(!c)return;var t=c.currentTime;
      tone(c,t,520,.07,.16,'triangle',320);
      burst(c,t,.07,'highpass',4500,6500,.12,.8);
    },
    /* carta rara: arpegio ascendente; más notas y brillo cuanto mayor es el rango (5..) */
    rare:function(rank){
      var c=ready();if(!c)return;var t=c.currentTime;
      var r=Math.max(5,Math.min(8,rank|0||5)),n=3+(r-5),
          scale=[523.25,659.25,783.99,1046.5,1318.5,1568,2093];
      for(var i=0;i<n;i++){
        var f=scale[Math.min(i,scale.length-1)],tt=t+i*.085;
        tone(c,tt,f,.5,.17,'triangle');
        tone(c,tt,f*2,.35,.05,'sine');
      }
      var end=t+n*.085;
      tone(c,end,scale[Math.min(n-1,scale.length-1)]*1.5,.9,.1,'sine');
      burst(c,end,.7,'highpass',5000,9000,.07,.6);
    },
    muted:function(){return muted},
    set:function(m){muted=!!m;try{localStorage.setItem(KEY,muted?'1':'0')}catch(e){}paint();if(!muted){ready();SFX.flip();vib(20)}},
    toggle:function(){SFX.set(!muted)}
  };
  window.SFX=SFX;

  function paint(){
    if(!btn)return;
    btn.textContent=muted?'🔇':'🔊';
    btn.setAttribute('aria-pressed',muted?'true':'false');
    btn.setAttribute('aria-label',muted?'Activar sonido y vibración':'Silenciar sonido y vibración');
  }
  function mount(){
    if(btn||!document.body)return;
    var st=document.createElement('style');
    st.textContent='#sfxBtn{position:fixed;left:max(10px,env(safe-area-inset-left));bottom:calc(var(--tab-h,62px) + 22px + env(safe-area-inset-bottom));z-index:30;width:38px;height:38px;border-radius:50%;border:1px solid #ffffff2e;background:#0a1422d9;color:#fff;font-size:17px;line-height:1;display:grid;place-items:center;padding:0;cursor:pointer;opacity:.78;-webkit-tap-highlight-color:transparent}#sfxBtn:active{transform:scale(.92)}';
    document.head.appendChild(st);
    btn=document.createElement('button');btn.id='sfxBtn';btn.type='button';
    btn.addEventListener('click',function(e){e.stopPropagation();SFX.toggle()});
    document.body.appendChild(btn);paint();
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',mount);else mount();
  /* desbloquea el audio en el primer gesto (iOS/Android lo exigen) */
  ['pointerdown','touchstart','keydown'].forEach(function(ev){
    window.addEventListener(ev,function once(){ready();window.removeEventListener(ev,once,true)},true);
  });
})();
