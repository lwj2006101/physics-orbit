'use strict';
// Everything runs locally. Do not use answer events during a timed attempt.
const Ear=(()=>{
 const pref='physics-orbit.sfx.v1';
 const channels=[
  ['answers','答题反馈','答对、答错和连对','target'],
  ['rewards','成就奖励','目标达成、闪练结算','medal'],
  ['actions','操作提示','换题、收藏、展开步骤','star'],
  ['lab','实验反馈','手动拖动与切换模式','flask']
 ];
 const examples=[['right','答对','check'],['try','答错','reset'],['chain','三连对','zap'],['perfect','全对','medal']];
 const Audio=window.AudioContext||window.webkitAudioContext;
 const presets={star:'星光',wood:'轻木'};
 function parse(raw){
  let p={enabled:true,volume:40,lastVolume:40,style:'star',answers:true,rewards:true,actions:true,lab:true};
  try{
   const src=JSON.parse(raw);
   for(const k of Object.keys(p)){
    if(typeof p[k]==='boolean'&&typeof src?.[k]==='boolean')p[k]=src[k];
   }
   if(src?.style==='wood')p.style='wood';
   for(const k of ['volume','lastVolume'])if(Number.isInteger(src?.[k])&&src[k]<=100&&src[k]>=(k==='volume'?0:1))p[k]=src[k]
  }catch{}
  return p
 }
 let config=parse(null);
 try{config=parse(localStorage.getItem(pref))}catch{}
 let ctx,master,bank,lastCue=null,lastTick=-Infinity,blocked=false;
 let analyser,meterFrame=0;
 const audible=()=>config.enabled&&config.volume>0;
 const gain=()=>audible()?0.85*Math.pow(config.volume/100,1.15):0;
 const inExam=()=>activeExam();
 function hush(){
  const cue=lastCue;if(!cue||!ctx)return;
  lastCue=null;
  const now=ctx.currentTime;
  cue.gain.gain.cancelScheduledValues(now);
  cue.gain.gain.setTargetAtTime(0,now,.003);
  for(const src of cue.sources){try{src.stop(now+.016)}catch{}}
 }
 function setLevel(){
  if(!ctx||!master)return;
  if(!audible())hush();
  master.gain.setTargetAtTime(gain(),ctx.currentTime,.009)
 }
 function message(){
  const el=document.getElementById('sound-status');
  if(!el)return;
  el.textContent=!Audio?'当前浏览器不支持音效，答题功能仍可正常使用。':blocked?'播放未启动，请检查浏览器的声音权限。':'按 M 快速静音 · 限时模考自动静音'
 }
 function meter(){
  if(meterFrame||!master||!document.querySelector('.sound-dialog[open]')||
     window.matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  if(!analyser){
   analyser=ctx.createAnalyser();analyser.fftSize=512;analyser.smoothingTimeConstant=.53;
   master.connect(analyser)
  }
  const bins=new Uint8Array(analyser.frequencyBinCount);
  function frame(){
   meterFrame=0;
   const dial=document.querySelector('.sound-dialog[open] .sfx-meter');
   if(!dial)return;
   analyser.getByteFrequencyData(bins);
   const bands=[2,4,6,9,13,18,24,33,49,74,112,149];
   for(let i=0;i<dial.children.length;i++){
    let value=0;
    for(let j=bands[i];j<bands[i+1];j++)value=Math.max(value,bins[j]);
    dial.children[i].style.height=(3+19*Math.pow(value/255,2))+'px'
   }
   if(lastCue&&audible()&&!document.hidden)meterFrame=requestAnimationFrame(frame);
   else for(const el of dial.children)el.style.height='3px'
  }
  meterFrame=requestAnimationFrame(frame)
 }
 function unlock(){
  if(!Audio||typeof orbitSamples==='undefined')return false;
  if(!ctx||ctx.state==='closed'){
   ctx=new Audio({latencyHint:'interactive'});
   master=ctx.createGain();master.gain.value=gain();master.connect(ctx.destination);analyser=null;
   bank=new Map()
  }
  if(ctx.state!=='running'){
   ctx.resume().then(()=>{blocked=ctx.state!=='running';message()}).catch(()=>{blocked=true;message()})
  }
  return true
 }
 function sample(name){
  if(bank.has(name))return bank.get(name);
  const bytes=atob(orbitSamples[name]),buffer=ctx.createBuffer(1,bytes.length/2,24000);
  const mono=buffer.getChannelData(0);
  for(let i=0;i<mono.length;i++){
   const n=bytes.charCodeAt(i*2)+256*bytes.charCodeAt(i*2+1);
   mono[i]=(n>=32768?n-65536:n)/32768
  }
  bank.set(name,buffer);return buffer
 }
 // Each interaction is a short, bounded composite. The pitch of the feedback
 // can move with the study streak or with a physical control, never a score.
 function play(kind,channel='actions',amount=1,preview=false){
  if(!audible()||document.hidden||inExam()||(!preview&&!config[channel]))return;
  try{
   const low=channel==='actions'||channel==='lab';
   const now=performance.now();
   if(!preview&&low&&(now-lastTick<68||now<(lastCue?.protect||0)))return;
   if(!unlock())return;
   if(low)lastTick=now;
   hush();
   const wood=config.style==='wood',time=ctx.currentTime+.005;
   const bus=ctx.createGain();bus.connect(master);
   const cue={sources:[],gain:bus,protect:now+(preview?0:channel==='rewards'?440:low?0:125)};
   lastCue=cue;
   const hit=(name,at,rate,strength,finalRate)=>{
    const src=ctx.createBufferSource(),g=ctx.createGain();
    src.buffer=sample(name);
    const t=time+at;
    src.playbackRate.setValueAtTime(rate,t);
    if(finalRate)src.playbackRate.exponentialRampToValueAtTime(finalRate,t+.113);
    g.gain.value=strength;
    src.connect(g);g.connect(bus);cue.sources.push(src);
    src.onended=()=>{
     src.disconnect();g.disconnect();
     cue.sources=cue.sources.filter(s=>s!==src);
     if(!cue.sources.length){bus.disconnect();if(lastCue===cue)lastCue=null}
    };
    src.start(t)
   };
   const ping=(at,ratio,weight=1)=>{
    if(wood){
     hit('key',at,ratio*.95,weight*.96);
     hit('glass',at,ratio*.61,weight*.43)
    }else{
     hit('glass',at,ratio,weight*.84);
     hit('pop',at,ratio*1.13,weight*.33)
    }
   };
   const glint=(at,weight=1)=>hit('dust',at,wood?.44:.58,weight*(wood?.10:.24));
   switch(kind){
    case 'right':
    case 'chain':{
     const chain=kind==='chain'?Math.min(5,Math.max(2,amount)):1;
     const lift=[0,.84,.94,1,1.12,1.25][chain];
     ping(0,lift,.78);ping(beats.right[1]/1000,lift*1.255,.90);
     if(chain>=3){ping(beats.chain[2]/1000,lift*1.50,.48);if(chain===3||chain===5)glint(.060,.57)}
     break
    }
    case 'try':
     hit('key',0,.90,.64,.62);hit('glass',0,.61,wood?.32:.47,.52);
     hit('key',.10,.67,.58,.56);hit('glass',.10,.48,wood?.22:.34,.42);break;
    case 'goal':case 'perfect':
     ping(0,.84,.74);ping(beats.goal[1]/1000,1.06,.75);ping(beats.goal[2]/1000,1.26,.75);
     if(kind==='perfect'){ping(beats.perfect[3]/1000,1.68,.75);ping(beats.perfect[4]/1000,1.68,.18)}
     glint(.095);break;
    case 'finish':ping(0,.86,.70);ping(.105,1.14,.76);break;
    case 'star':ping(0,1.36,.62);glint(.005,.57);break;
    case 'start':hit('pop',0,wood?.76:1,.51);ping(.075,1.13,.57);break;
    case 'mark':ping(0,.98,.66);break;
    case 'on':ping(0,1.10,.61);break;
    case 'step':hit('key',0,wood?.83:1.19,.58);break;
    case 'next':hit('pop',0,wood?.68:.84,.30);break;
    case 'dial':hit('key',0,(wood?.72:.89)*(.76+amount*.75),.39);break;
    case 'mode':hit('key',0,wood?.86:1,.48);hit('pop',.016,wood?.66:.92,.28);break;
   }
   meter()
  }catch{blocked=true;message()}
 }
 function answer(ok,combo=1,achieved=false){
  if(ok&&achieved&&config.rewards)return play('goal','rewards');
  play(!ok?'try':combo>1?'chain':'right','answers',combo)
 }
 function controls(){
  const on=audible(),t=on?'静音':'开启音效';
  return `<div class="sound-tools" role="group" aria-label="音效">
   ${button('sound-toggle','',ic(on?'speaker':'silence',19),'sfx-toggle','',`aria-pressed="${on}" aria-label="${t}" title="${t} (M)"`)}
   ${button('sound-panel','',ic('down',14),'sfx-options','','aria-label="音效与动效设置" title="音效与动效设置" aria-haspopup="dialog"')}
  </div>`
 }
 function sync(){
  for(const el of document.querySelectorAll('.sfx-toggle')){
   const on=audible(),text=on?'静音':'开启音效';
   el.innerHTML=ic(on?'speaker':'silence',19);el.title=text+' (M)';
   el.setAttribute('aria-label',text);el.setAttribute('aria-pressed',String(on))
  }
  const root=document.querySelector('.sound-box');if(!root)return;
  root.dataset.muted=String(!audible());
  root.querySelector('.sound-label').textContent=audible()?'音效已开启':'已静音';
  root.querySelector('output').textContent=config.volume+'%';
  root.querySelector('#sfx-volume').value=config.volume;
  root.querySelectorAll('[data-act="sound-style"]').forEach(b=>b.setAttribute('aria-pressed',String(config.style===b.dataset.val)));
  root.querySelectorAll('[data-act="sound-group"]').forEach(b=>b.setAttribute('aria-checked',String(config[b.dataset.val])));
  root.querySelectorAll('[data-act="sound-test"]').forEach(b=>b.disabled=!audible()||!Audio);
  message()
 }
 function update(){
  setLevel();sync();
  try{localStorage.setItem(pref,JSON.stringify(config))}catch{}
 }
 function toggle(){
  config.enabled=!audible();
  if(config.enabled&&!config.volume)config.volume=config.lastVolume;
  update();
  if(audible())play('on','actions',1,true);
  if(!$('#dialog').open)toast(audible()?'音效已开启 · '+config.volume+'%':'已静音')
 }
 function panel(){
  if(inExam())return;
  stopMotion();menu(false);
  showDialog('音效与动效',`<section class="sound-box">
   <div class="sound-level">
    <div class="row spread"><div class="row">${button('sound-toggle','','','sfx-toggle')}<strong class="sound-label"></strong></div><span class="sfx-meter" aria-hidden="true">${'<i></i>'.repeat(11)}</span><output for="sfx-volume"></output></div>
    <input id="sfx-volume" type="range" min="0" max="100" step="1" aria-label="音效音量" value="${config.volume}">
   </div>
   <div class="sound-line"><b>音色</b><div class="sound-styles">${Object.entries(presets).map(([key,label])=>button('sound-style',key,label,'',key==='star'?'spark':'layers')).join('')}</div></div>
   ${FX.setting()}<div class="sample-name">试听 <small>不计入学习记录</small></div>
   <div class="sound-samples">${examples.map(([key,label,icon])=>button('sound-test',key,ic(icon,19)+label,'sample-'+key)).join('')}</div>
   <div class="channels">${channels.map(([key,t,sub,icon])=>button('sound-group',key,`${ic(icon,19)}<span><b>${t}</b><small>${sub}</small></span><i></i>`,'','','role="switch"')).join('')}</div>
   <div id="sound-status" role="status"></div>
  </section>`,'sound-dialog');
  sync()
 }
 function action(act,v){
  switch(act){
   case 'sound-fx':FX.select(v);break;
   case 'sound-toggle':toggle();break;
   case 'sound-panel':panel();break;
   case 'sound-style':
    if(!Object.hasOwn(presets,v))return;
    config.style=v;update();play('right','answers',1,true);break;
   case 'sound-group':
    if(!channels.some(t=>t[0]===v))return;
    config[v]=!config[v];hush();update();break;
   case 'sound-test':
    if(!examples.some(t=>t[0]===v))return;
    play(v,'answers',3,true);FX.preview(v);break;
  }
 }
 document.addEventListener('keydown',e=>{
  if(e.key?.toLowerCase()!=='m'||e.isComposing||e.repeat||e.ctrlKey||e.altKey||e.metaKey||e.shiftKey||inExam()||e.target.closest('input:not([type=range]),textarea,select,[contenteditable]'))return;
  e.preventDefault();toggle()
 });
 document.addEventListener('input',e=>{
  if(inExam()||e.target.id!=='sfx-volume')return;
  config.volume=+e.target.value;config.enabled=config.volume>0;
  if(config.volume)config.lastVolume=config.volume;
  update()
 });
 // Only user changes make sounds. Programmatic slider movements from Auto Demo are silent.
 document.addEventListener('change',e=>{
  if(inExam()||!e.isTrusted)return;
  const el=e.target;
  if(el.id==='sfx-volume')play('on','actions',1,true);
  if(el.matches('[data-linput]'))play('dial','lab',(+el.value- +el.min)/(+el.max- +el.min))
 });
 document.addEventListener('click',e=>{
  if(inExam())return;
  if(e.target.closest('[data-lmode],[data-lreset],[data-branch],[data-motion]'))play('mode','lab');
  if(e.target.closest('.steps summary,.standard summary,.round-answer summary,.hint summary'))play('step')
 },true);
 document.addEventListener('visibilitychange',()=>{if(document.hidden)hush()});
 window.addEventListener('pagehide',hush);
 window.addEventListener('storage',e=>{
  if(e.key!==pref)return;
  config=parse(e.newValue);hush();setLevel();sync()
 });
 // Shareable settings shortcut. Opening the link never starts playback.
 function openFromLink(){
  if(location.hash!=='#sound')return;
  try{history.replaceState(history.state,'',location.href.split('#')[0])}catch{}
  if(!inExam()&&!$('#dialog').open)panel()
 }
 window.addEventListener('DOMContentLoaded',openFromLink);
 window.addEventListener('hashchange',openFromLink);
 return {play,answer,hush,controls,action}
})();
Object.assign(paths,{
 speaker:'M3 9h4l5-5v16l-5-5H3ZM16 8q4 4 0 8m3-11q7 7 0 14',
 silence:'M3 9h4l5-5v16l-5-5H3ZM16 9l6 6m-6 0 6-6'
});
