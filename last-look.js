'use strict';
// Reading these cards never marks an exercise correct.
const essentials=[
 ['电场方向看正电荷','正电荷顺着电场受力，负电荷反着受力。','小球受力 ÷ 正电荷量 = 场强大小。小球换了，原来的场没变。'],
 ['几股力，要先看方向','只看两个等强正电板：中间抵消，两侧相加。','整球壳在内部产生的总场为零，不代表壳上的每一小片都没作用。'],
 ['净穿过量不是场的大小','磁场线穿进封闭面，还要穿出来。净磁通量为零。','如果问沿一圈的环流，就看穿过这个圈的电流。圈外电流也能改变某一点的磁场。'],
 ['发电看变化有多快','穿过线圈的磁通量不变，感应电动势就是零。','均匀变化时，电动势大小 = 匝数 × 磁通量变化的绝对值 ÷ 时间。有了电动势，还得有导电通路才有持续电流。'],
 ['光子能量与波长相反','真空中，波长翻倍，单个光子的能量减半。',raw`康普顿散射：光子把部分能量交给电子后，能量变小，波长变长。$E=hc/\lambda$。`],
 ['磁介质看线的形状','与真空虚线比较：略陡是顺磁，略缓是抗磁。','原题那条先陡后逐渐变平的曲线是铁磁质。简答时把曲线特点和名称一起写。'],
 ['外板接地，先写等电压','接地是电势为零，不是电荷为零。间距越小，同样电压下场越强。',raw`三板题先列 $E_Bd_B=E_Cd_C$。忽略边缘、外侧无场，再列 $q_B+q_C=-q_A$。`]
];
function buildDeck(mode){
 if(mode==='flagged')return [...gaps(),...followUps()].map(id=>({id,unit:unitFor(id),title:crashTip(id)[0],cue:inPlainWords[id],detail:stepsFor(id),badge:gaps().includes(id)?'上次没做对':'跟做过'}));
 if(mode==='written')return starters.map(([title,cue,opening,hint],i)=>({unit:i<4?5:6,title,cue,id:'12-'+(20+i),detail:[opening,hint],badge:'第一行怎么写'}));
 return essentials.map(([title,cue,detail],unit)=>({unit,title,cue,detail:[detail],badge:'一眼看懂'}))
}
function lookAt(mode,idx=0){
 if(activeExam())return;
 if(!['flagged','written','basic'].includes(mode)||!buildDeck(mode).length)mode='basic';
 state.look={mode,index:idx,alt:false};
 if(page==='quicklook'){save();render(true);Ear.play('next');FX.enter()}
 else navigate('quicklook',state.last)
}
function fastPage(){
 const st=state.look??={mode:'basic',index:0},items=buildDeck(st.mode);
 if(!items.length){st.mode='basic';st.index=0;return fastPage()}
 if(!items[st.index])st.index=0;
 const i=st.index,e=items[i],end=i+1===items.length;
 const issueCount=gaps().length+followUps().length,base=st.mode==='basic',written=st.mode==='written';
 const tabs=[['basic','7 张图'],['written','8 道大题'],...(issueCount?[['flagged','再看 '+issueCount+' 题']]:[])];
 const next=base?'written':written&&issueCount?'flagged':'';
 const unit=walkthroughs[e.unit];
 return `<div class="last-look">
 <div class="row spread cram-nav">${button('home','','冲刺首页','text','prev')}<small>${matchMedia('(pointer:coarse)').matches?'左右滑动':'← → 方向键'}翻卡 · 不计分</small></div>
 <div class="card qcard fast-card">
 <div class="look-tabs">${tabs.map(([m,t])=>button('look-at',m,t,'','',`aria-pressed="${st.mode===m}"`)).join('')}</div>
 <div class="look-reader">
 <div class="look-title"><span>${art(stages[e.unit][2],33)}${e.badge}</span><b>${i+1} / ${items.length}</b></div>
 ${meter(i+1,items.length)}
 <h1>${esc(e.title)}</h1>
 <p>${rich(e.cue)}</p>
 ${base?`<div class="tutor-figure">${teachingArt(e.unit,st.alt)}<div class="tutor-toggle">${unit.switches.map((s,j)=>button('look-toggle',j,s,j===+st.alt?'selected':'','',`aria-pressed="${j===+st.alt}"`)).join('')}</div></div>`:figure(byId[e.id].fig)}
 <div class="remember">${e.detail.map((s,j)=>`<div><i>${base?ic('bulb',18):j+1}</i><span>${rich(s)}</span></div>`).join('')}</div>
 ${e.id?`<details><summary>对照原题和解析</summary><div class="stem">${rich(byId[e.id].q)}</div>${objective(byId[e.id])?options(byId[e.id],null,true):''}${answer(byId[e.id])}</details>`:''}
 </div>
 ${st.mode==='flagged'?button('practice-card',e.id,'关掉提示，再做这道题','sub full practice-again','pen'):''}
 <div class="tutor-foot">${i?button('look-next',i-1,'上一张','text','prev'):button('look-index','','选一张','text','layers')}
 ${i?button('look-index','','选一张','text'):''}
 ${end?next?goButton('look-at',next,next==='written'?'接着看大题':'再看薄弱题'):goButton('home','','回到冲刺'):goButton('look-next',i+1,'下一张')}</div>
 </div></div>`
}
function fastClicks(act,v){
 const st=state.look;
 switch(act){
  case 'quicklook':lookAt(v||st?.mode||'basic',v?0:st?.index||0);return true;
  case 'look-at':lookAt(v);return true;
  case 'look-toggle':
   st.alt=+v===1;save();render();Ear.play('mode','lab');
   $('.tutor-toggle .selected')?.focus({preventScroll:true});
   return true;
  case 'look-index':
   showDialog('选一张速记卡',buildDeck(st.mode).map((e,i)=>button('look-next',i,`<small>${pad(i+1)}</small>${esc(e.title)}${ic('chev',16)}`,'pick-card'+(st.index===i?' selected':''))).join(''),'look-index');return true;
  case 'practice-card':
   if(page==='quicklook'&&[...gaps(),...followUps()].includes(v))beginLevel(-1,[v],true);
   return true;
  case 'look-next':
   $('#dialog').close();
   if(buildDeck(st.mode)[+v])lookAt(st.mode,+v);
   return true
 }
 return false
}
function fastLink(){
 if(activeExam())return;
 history.replaceState(null,'',location.href.split('#')[0]);
 lookAt('basic')
}
// A turn gesture must start on the card, not a diagram or a scrollable equation.
let turnOrigin;
const canTurn=()=>page==='quicklook'&&!activeExam()&&!$('#dialog').open&&!document.body.classList.contains('showmenu');
function turnCard(direction){
 if(!canTurn())return;
 const {mode,index}=state.look;
 if(buildDeck(mode)[index+direction])lookAt(mode,index+direction)
}
document.addEventListener('touchstart',e=>{
 turnOrigin=null;
 if(!canTurn()||e.touches.length!==1||!e.target.closest('.look-reader')||e.target.closest('button,details,.katex'))return;
 const point=e.touches[0];
 turnOrigin={x:point.clientX,y:point.clientY,start:performance.now()}
},{passive:true});
document.addEventListener('touchend',e=>{
 const from=turnOrigin;turnOrigin=null;
 if(!from||e.touches.length||performance.now()-from.start>650)return;
 const dx=e.changedTouches[0].clientX-from.x,dy=e.changedTouches[0].clientY-from.y;
 if(Math.abs(dx)>55&&Math.abs(dx)>Math.abs(dy)*2)turnCard(dx<0?1:-1)
},{passive:true});
document.addEventListener('touchcancel',()=>{turnOrigin=null},{passive:true});
document.addEventListener('keydown',e=>{
 if(!canTurn()||e.repeat||e.altKey||e.ctrlKey||e.metaKey||!['ArrowLeft','ArrowRight'].includes(e.key)||e.target.closest('details,.katex,input,textarea'))return;
 e.preventDefault();turnCard(e.key==='ArrowRight'?1:-1)
});
