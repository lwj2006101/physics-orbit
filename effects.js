'use strict';
// Timing in ms shared by the canvas and the existing sample sequencer.
const beats={right:[0,84],chain:[0,84,170],try:[0,100],goal:[0,88,186],perfect:[0,88,186,296,422],finish:[0,105]};
const FX=(()=>{
 const pref='physics-orbit.motion',reduced=matchMedia('(prefers-reduced-motion: reduce)');
 let mode='full',live=null,drawId=0,exitId=0,anims=[],lastCombo=[];
 try{mode=localStorage.getItem(pref)==='quiet'?'quiet':'full'}catch{}
 const motion=()=>!reduced.matches&&mode==='full';
 function clear(){
  cancelAnimationFrame(drawId);clearTimeout(exitId);
  live?.remove();live=null;
  for(const a of anims)a.cancel();anims=[];
  document.body.classList.remove('fx-active')
 }
 function pulse(el,frames,duration,delay=0){
  if(el?.animate&&motion())anims.push(el.animate(frames,{duration,delay,easing:'cubic-bezier(.25,.78,.25,1)'}))
 }
 function bob(el,delay=0,amt=1.12){
  pulse(el,[{transform:'scale(1)'},{transform:'scale('+amt+')',offset:.32},{transform:'scale(.97)',offset:.72},{transform:'scale(1)'}],330,delay)
 }
 function paint(kind,chain,label,preview=false,quiz=false){
  if(activeExam()||document.hidden)return;
  clear();
  const start=performance.now(),big=kind==='perfect'||kind==='goal',hot=chain>=3,good=kind!=='try';
  const target=preview?document.querySelector('.sample-'+kind):document.querySelector(quiz?'.quiz .correct,.quiz .incorrect':'.qcard .my-pick');
  const rail=document.querySelector('.round-trail .yes:last-child,.round-trail .yes:has(+i:not(.yes))');
  if(!motion()){
   if(!preview&&big&&!document.querySelector('.finish-card'))toast(label);
   return
  }
  const times=beats[kind]||[0];
  if(preview){
   for(const at of times)bob(target,at,1.09);
   if(target){
    target.querySelectorAll('.test-glow').forEach(el=>el.remove());
    for(const at of times){
     const halo=document.createElement('i');halo.className='test-glow';target.append(halo);
     halo.style.animationDelay=at+'ms';setTimeout(()=>halo.remove(),at+620)
    }
   }
   return
  }
  if(target){
   if(good){
    pulse(target,[{boxShadow:'0 0 0 1px #19cc9355',transform:'scale(.99)'},{boxShadow:'0 0 0 7px #23c68628',transform:'scale(1.008)',offset:.35},{boxShadow:'0 0 0 14px #23c68600',transform:'scale(1)'}],540);
    bob(target.querySelector('.letter'),times[1],1.26);
    const path=target.querySelector('.ic path');
    if(path)pulse(path,[{strokeDasharray:'32',strokeDashoffset:32},{strokeDasharray:'32',strokeDashoffset:0}],275)
   }else pulse(target,[{transform:'translateX(0)'},{transform:'translateX(-4px)'},{transform:'translateX(3px)'},{transform:'translateX(-2px)'},{transform:'translateX(0)'}],275)
  }
  if(!good)return;
  bob(rail,84,1.07);
  bob(document.querySelector('.combo'),hot?170:84,1.18);
  bob(document.querySelector('.stage-result .orb-art,.finish-card .orb-art'),100,1.16);
  const feedback=document.querySelector('.quick-feedback.win,.feedback .green');
  pulse(feedback,[{opacity:.6,transform:'translateY(7px)'},{opacity:1,transform:'translateY(0)'}],230,65);
  const area=(document.querySelector(quiz?'.quiz':'.qcard,.finish-card')||document.querySelector('#main')).getBoundingClientRect();
  const width=innerWidth,height=innerHeight,center=area?area.left+area.width/2:width/2;
  const summary=!!document.querySelector('.stage-result,.finish-card');
  const header=document.getElementById('bar').getBoundingClientRect().height;
  const rect=target?.getBoundingClientRect();
  const tx=rect?Math.min(width-18,rect.right-28):center,ty=rect?Math.min(height-95,Math.max(header+28,rect.top+rect.height/2)):height*.36;
  const top=summary?area.top+86:header+(big?42:24), scroll=window.scrollY;
  live=document.createElement('div');live.className='fx-layer '+(big?'fx-win':hot?'fx-heat':chain>=2?'fx-rise':'fx-first');
  live.setAttribute('aria-hidden','true');
  const stamp=big?art(3,70):chain>=2?flame(35):ic('check',24);
  const words=label||(chain>=2?chain+' 连对':'答对了');
  live.innerHTML=`<canvas></canvas><div class="fx-notice"><i>${stamp}</i><b>${words}</b>${big&&chain>=2?`<em>${chain} 连对</em>`:''}</div>`;
  live.style.setProperty('--cx',center+'px');live.style.setProperty('--cy',top+'px');
  if(summary)live.classList.add('result-show');document.body.append(live);
  const canvas=live.firstElementChild,notice=live.lastElementChild;
  bob(notice.querySelector('i'),times[1],1.22);
  if(big||hot)bob(notice.querySelector('b'),times[2],1.15);
  const ctx=canvas.getContext('2d'),scale=Math.min(1.75,devicePixelRatio||1);
  exitId=setTimeout(clear,big?1740:1180);
  if(!ctx)return;
  canvas.width=Math.round(width*scale);canvas.height=Math.round(height*scale);
  ctx.scale(scale,scale);
  const particles=[],loops=[];
  const colors=big?['#ffc047','#ff7764','#69d4ff','#9171ff','#31d1a7','#ff92d3']:chain>=2?['#ff9f30','#ffd459','#ff775c','#ffbe48','#9b83ff']:['#41dba0','#68dbff','#28c096','#ffda6e'];
  function burst(x,y,at,count,power,fan=false,follow=false){
   loops.push({x,y,at,rad:power*.55,follow});
   for(let i=0;i<count;i++){
    const a=fan?(-.28-Math.random()*2.58):2*Math.PI*i/count+Math.random()*.25;
    const dist=power*(.38+Math.random()*.79);
    particles.push({x,y,follow,at:at+Math.random()*42,duration:fan?950+Math.random()*440:480+Math.random()*310,
     dx:Math.cos(a)*dist,dy:Math.sin(a)*dist,gravity:fan?height*.65:power*.54,
     angle:a,spin:Math.random()*8-4,size:(fan?4:2.6)+Math.random()*(fan?5:3.7),type:i%5,color:colors[i%colors.length]})
   }
  }
  const radius=Math.min(width*.45,220);
  if(rect)burst(tx,ty,0,big?17:hot?21:13,hot?94:67,false,true);
  burst(center-56,top+12,times[1]||0,big?16:9,50);
  if(hot||big)burst(center+62,top+16,times[2]||170,13,70);
  if(big){
   const side=Math.min(width*.43,area?.width*.49||270);
   burst(center-side,Math.min(height*.63,470),88,28,radius*1.6,true);
   burst(center+side,Math.min(height*.63,470),186,28,radius*1.6,true);
   burst(center,top+52,times[3]||270,27,radius);
   if(kind==='perfect')burst(center,top+34,422,16,radius*.75);
  }else if(hot){
   burst(center,top+15,170,Math.min(12+chain*3,30),radius*.68)
  }
  function star(size){
   ctx.beginPath();
   for(let j=0;j<8;j++){const r=j%2?size*.38:size*1.28,a=j*Math.PI/4;ctx.lineTo(Math.cos(a)*r,Math.sin(a)*r)}
   ctx.closePath();ctx.fill()
  }
  function frame(now){
   if(activeExam()||document.hidden||!live){clear();return}
   const age=now-start;ctx.clearRect(0,0,width,height);
   for(const l of loops){
    const p=(age-l.at)/405;if(p<0||p>1)continue;
    ctx.globalAlpha=.72*(1-p)**2;ctx.lineWidth=3*(1-p);ctx.strokeStyle=colors[0];ctx.beginPath();ctx.arc(l.x,l.y+(l.follow?scroll-window.scrollY:0),l.rad*(1-(1-p)**3),0,2*Math.PI);ctx.stroke()
   }
   for(const s of particles){
    const t=(age-s.at)/s.duration;if(t<0||t>=1)continue;
    const speed=1-(1-t)**3,sz=s.size*Math.min(1,(1-t)*2.6);
    ctx.save();ctx.translate(s.x+s.dx*speed,s.y+s.dy*speed+s.gravity*t*t+(s.follow?scroll-window.scrollY:0));ctx.rotate(s.angle+t*s.spin);
    ctx.fillStyle=s.color;ctx.globalAlpha=Math.min(.95,(1-t)*1.9);
    if(s.type===0)star(sz);
    else if(s.type===1){ctx.beginPath();ctx.arc(0,0,sz*.53,0,2*Math.PI);ctx.fill()}
    else ctx.fillRect(-sz,-sz*.35,sz*1.85,sz*.78);
    ctx.restore()
   }
   if(age<(big?1700:1100))drawId=requestAnimationFrame(frame)
  }
  drawId=requestAnimationFrame(frame)
 }
 function reply(ok,chain=1,met=false,quiz=false){
  if(activeExam())return;
  const special=ok&&!!met;
  Ear.answer(ok,chain,special);
  paint(!ok?'try':special?'goal':chain>1?'chain':'right',chain,special?(met==='all'?'冲刺目标达成！':met==='level'?'本关通过！':'目标达成！'):'',false,quiz)
 }
 function finish(perfect,label){
  if(activeExam())return;
  const name=perfect?'perfect':'finish';
  Ear.play(name,'rewards');
  if(perfect)paint(name,0,label||'全对通关！');
  else{clear();bob(document.querySelector('.finish-card .orb-art'),105,1.14)}
 }
 function entry(){
  clear();
  const el=document.querySelector('.sprint-card,.qcard');
  pulse(el,[{opacity:.72,transform:'translateY(9px)'},{opacity:1,transform:'translateY(0)'}],185)
 }
 function series(id,ok){
  if(!ok){lastCombo=[];return 0}
  if(!lastCombo.includes(id))lastCombo.push(id);
  return lastCombo.length
 }
 function setting(){
  return `<div class="sound-line fx-select"><b>答题动效</b><div class="sound-styles">${[['full','完整'],['quiet','简洁']].map(([v,t])=>button('sound-fx',v,t,'','',`aria-pressed="${mode===v}"`)).join('')}</div></div>`
 }
 function select(v){
  if(!['full','quiet'].includes(v))return;
  mode=v;clear();try{localStorage.setItem(pref,v)}catch{}
  document.querySelectorAll('[data-act="sound-fx"]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.val===v)))
 }
 document.addEventListener('visibilitychange',()=>{if(document.hidden)clear()});
 window.addEventListener('pagehide',clear);
 window.addEventListener('resize',clear);
 return {reply,finish,series,clear,enter:entry,motion,select,setting,preview:kind=>paint(kind,3,'',true)}
})();
