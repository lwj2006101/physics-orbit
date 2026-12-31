'use strict';
// No calendar rollover: the exam route survives midnight, reloads and budget changes.
function mission(){
 return state.rush??={minutes:90,cleared:[],misses:[],run:null,best:0}
}
function levels(){
 const level=budgets.indexOf(mission().minutes);
 return stages.map(([name,sub,icon,times,...mix],i)=>{
  const ids=mix.slice(0,level+1).flat().map(x=>typeof x==='number'?'12-'+x:x);
  return {name,sub,icon,i,time:times[level],ids,pass:ids.filter(id=>mission().cleared.includes(id)).length}
 })
}
const missionIds=()=>levels().flatMap(s=>s.ids);
const gaps=()=>missionIds().filter(id=>mission().misses.includes(id));
function target(){
 const rows=levels(),total=missionIds().length,done=rows.reduce((n,g)=>n+g.pass,0);
 const next=rows.find(g=>g.pass<g.ids.length),run=mission().run;
 const live=run&&!run.finished;
 return {rows,total,done,next,live,run}
}
function pace(){
 return `<div class="pace" role="group" aria-label="选择冲刺时间">${budgets.map(m=>button('pace',m,m+' 分钟',m===mission().minutes?'chosen':'','',`aria-pressed="${m===mission().minutes}"`)).join('')}</div>`
}
function interruptedLesson(){
 return state.tutor&&(state.tutor.first||mission().run&&!mission().run.finished)
}
function launchLabel(){
 if(interruptedLesson())return '继续看讲解';
 const {live,next,run}=target();
 if(!live&&next?.i===0&&!mission().introduced?.includes(0))return '从零开始';
 if(live&&run.index>=0&&!mission().introduced?.includes(run.index))return state.tutor?.unit===run.index?'继续看讲解':run.index?'先看入门图':'从零开始';
 if(live)return run.index<0?'继续练习':'继续第 '+(run.index+1)+' 关';
 if(!next)return page==='progress'?'最后看速记':'查看冲刺总结';
 return '开始第 '+(next.i+1)+' 关'
}
function welcome(){
 const {live,next,run}=target();
 const tutor=interruptedLesson()?state.tutor:null;
 const fresh=(!live&&next?.i===0||live&&run.index===0)&&!mission().introduced?.includes(0);
 const line=tutor?'第 '+(tutor.unit+1)+' 关 · '+['看图','动手算','试一次'][tutor.step]:fresh?'看图、动手算，再试 3 道题。':live?`${run.name} · 第 ${run.cursor+1} / ${run.ids.length} 题`:next?next.sub+' · 建议 '+next.time+' 分钟':'最后再看一遍关键图和大题写法。';
 const title=tutor?walkthroughs[tutor.unit].concept:fresh?'从两个小球开始':live?'接着上次学':!next?'这一轮练完了！':next.name;
 return `<section class="welcome launch-banner"><div class="starfield"></div><div class="glints" aria-hidden="true"><i></i><i></i><i></i></div><div class="welcome-text">
 <div class="kicker"><span>${ic('zap',15)} ${fresh?'零基础第一课':'考前带学'}</span>${fresh?'不用先背公式':'已完成 '+target().done+' / '+target().total+' 题'}</div>
 <h1>${title}</h1>
 <div class="launch-info">${line}</div>
 <div class="row hero-actions">${goButton('rush','',launchLabel())}${button(fresh?'quicklook':'from-zero','',fresh?'考前速记':'从零开始','secondary',fresh?'spark':'bulb')}</div>
 </div></section>`
}
function missionCard(){
 const {rows,total,done}=target(),full=done===total;
 return `<section class="card goals crash-stats">
 <div class="pane-title"><h2>本轮进度</h2>${button('progress','','复盘'+ic('chev',15),'text')}</div>
 <div class="goal-body">${ring(done/total*100,art(3,65))}<div><div class="goal-score"><b>${done}</b> / ${total} 题</div><small>${full?'本轮全部通过':'已过 '+rows.filter(s=>s.pass===s.ids.length).length+' / 7 关'}</small></div></div>
 <div class="score-pair"><span>待补漏<b>${gaps().length} 题</b></span><span>最高连对<b>${mission().best} 题</b></span></div>
 ${gaps().length?goButton('patch','','重练错题 · '+gaps().length+' 题','primary full'):followUps().length?goButton('test-help','','关提示再做 · '+followUps().length+' 题','sub full'):goButton('quicklook','basic','考前速记','sub full')}</section>`
}
function crashRoute(){
 const {rows,next,live,run}=target();
 const summary=mission().minutes===30?'精选 16 题，先练判断和选择，大题先学列式。':mission().minutes===90?'3 道热身题 + 28 道模拟卷原题，逐题带练。':'20 道同步题穿插 28 道模考题，巩固同类解法。';
 return `<section class="card rush-list"><div class="pane-title"><h2>学习路线</h2>${pace()}</div>
 <p class="brief">${summary} 时间仅供参考，切回原档可接着做。</p>
 ${rows.map(g=>{
  const active=interruptedLesson()?state.tutor.unit===g.i:live?g.i===run.index:next?.i===g.i;
  const cleared=g.pass===g.ids.length;
  return button('level',g.i,`<span class="lvl-no">${cleared?ic('check',16):pad(g.i+1)}</span>${art(g.icon,48)}<span class="grow"><strong>${g.name}</strong><small>${g.sub}</small></span>
  <span class="lvl-time"><b>${g.time} 分钟</b><small>${g.pass} / ${g.ids.length} 题</small>${meter(g.pass,g.ids.length)}</span>${ic(active?'right':'chev',18)}`,'lvl '+(active?'current-lvl':cleared?'done-lvl':''))
 }).join('')}</section>`
}
function homePage(){
 return `<div class="home stack">${welcome()}${homeNudge()}<div class="home-grid rush-grid">${crashRoute()}<aside class="stack">${missionCard()}
 <section class="card lifelines"><div class="pane-title"><h2>考前工具</h2></div>
 ${[['keycards',2,'大题起手卡','8 道大题 · 看第一步怎么写'],['sheet',4,'公式速查','44 个公式 · 12 项常数与换算'],['sprint',0,state.quick&&!state.quick.ended?'继续闪练':'五题闪练','随时练一组'],['labs',1,'互动实验','用图看懂原理'],['mock',2,'期末模考','120 分钟计时']].map(([act,i,t,sub])=>button(act,'',art(i,48)+`<span class="grow"><b>${t}</b><small>${sub}</small></span>`+ic('chev',16),'lifeline')).join('')}
 </section></aside></div></div>`
}
function progressPage(){
 const {done,total,rows}=target(),completed=count(book,'master'),missing=gaps();
 const resume=startAt();
 return `<div class="stack"><div class="home-grid"><section class="card padded recap"><div class="pane-title"><h2>考前复盘</h2>${button('archive','','备份与恢复','text','cloud')}</div>
 <p class="muted">进度按本轮通过的题目计算，过了午夜也会保留。大题需自己写对再确认，不折算成考试分数。</p>
 ${rows.map(g=>button('level',g.i,`<span>${g.name}</span>${meter(g.pass,g.ids.length)}<small>${g.pass} / ${g.ids.length}</small>`,'levelbar')).join('')}
 </section>${missionCard()}</div>
 ${helpRetry()}
 <section class="card padded"><div class="pane-title"><h2>还没拿稳的题</h2>${missing.length?goButton('patch','','一键补漏','text'):''}</div>
 ${missing.length?missing.map(id=>button('revisit',id,`<span><small>${qTitle(byId[id])}</small><b>${crashTip(id)[0]}</b></span>${ic('chev')}`,'result spread')).join(''):'<p class="muted">暂无待补漏的冲刺题。答错或大题还写不出的，会留在这里。</p>'}
 </section>
 <section class="card padded"><div class="pane-title"><h2>同步练习 · 手动标记已懂 ${completed} / 213</h2>${button('resume-study','',`继续练习 ${pad(resume.i)}`,'text','book')}</div>
 <div class="masterplot">${book.map(q=>button('open-q',q.id,'',rec(q).master?'solid':rec(q).wrong?'danger':rec(q).done?'filled':'','',`title="${qTitle(q)}" aria-label="${qTitle(q)}"`)).join('')}</div><div class="legend"><span>未学</span><span>已完成</span><span>错题</span><span>已懂</span></div></section>
 <div class="choicebar">${button('review','','错题本','sub','note')}${button('saved','','我的收藏','sub','star')}${button('archive','','备份与恢复','sub','cloud')}</div></div>`
}
function crashTip(id){return crashTips[id]||examTips[byId[id].idx]}
function missionQuestion(id){
 const x=byId[id];if(objective(x))return x;
 const [prompt,opts,a]=launchPads[x.idx-20];
 return {...x,type:'c',opts,a,prompt}
}
function homeNudge(){
 const count=gaps().length+followUps().length;
 if(!count)return '';
 return button('quicklook','flagged',`${ic('spark')}<b>再看这 ${count} 题</b><span>错题 ${gaps().length} · 跟做 ${followUps().length}</span>${ic('chev')}`,'home-nudge card')
}
// One tab per budget, and one unfinished attempt per ordinary level.
// Completed records and assisted checks are shared; cursors are not.
function switchPlan(minutes){
 const s=mission();
 s.plans??={};
 s.plans[s.minutes]={run:s.run,paused:s.paused,tutor:state.tutor,shelf:s.shelf};
 const prev=s.plans[minutes];delete s.plans[minutes];
 s.minutes=minutes;s.run=prev?.run||null;s.paused=prev?.paused||null;s.shelf=prev?.shelf||{};
 state.tutor=prev?.tutor||null;routeOpen=0;save();render();Ear.play('step')
}
function parkLevel(s){
 s.shelf??={};
 if(!s.run||s.run.finished)return;
 if(s.run.index>=0)s.shelf[s.run.index]={run:s.run,tutor:state.tutor?.first?null:state.tutor};
 else if(!s.paused)s.paused=s.run
}
function beginLevel(index,custom=null,test=false){
 const s=mission(),g=levels()[index],fresh=g?.ids.filter(id=>!s.cleared.includes(id));
 parkLevel(s);
 if(!custom&&s.shelf[index]){
  const saved=s.shelf[index];delete s.shelf[index];
  s.run=saved.run;state.tutor=saved.tutor;advancePlan();return
 }
 delete s.shelf[index];
 const ids=custom||(fresh?.length?fresh:g?.ids);
 if(!ids?.length){navigate('home');return}
 s.run={index,test,helpMode:test?false:undefined,name:test?'自己做一次':g?.name||(ids.length===1&&!s.misses.includes(ids[0])?'大题专练':'错题补漏'),ids:ids.slice(),cursor:0,picks:[],picked:'',finished:false,combo:0};
 state.tutor=null;
 if(index>=0&&!s.introduced?.includes(index)){tutorStart(index);return}
 Ear.play('start');navigate('rush',state.last);FX.enter()
}
function advancePlan(){
 if(interruptedLesson()){navigate('intro',state.last);return}
 const {live,next}=target();
 if(live){
  const i=mission().run.index;
  if(i>=0&&!mission().introduced?.includes(i)){
   if(state.tutor?.unit===i)navigate('intro',state.last);
   else tutorStart(i);
   return
  }
  navigate('rush',state.last);return
 }
 if(!next){navigate(page==='progress'?'quicklook':'progress',state.last);return}
 beginLevel(next.i)
}
function setPass(id,yes){
 helpOutcome(mission().run,yes);
 const s=mission(),present=s.cleared.includes(id);
 if(yes){
  if(!present)s.cleared.push(id);
  s.misses=s.misses.filter(k=>k!==id)
 }else if(!s.misses.includes(id))s.misses.push(id);
 if(!yes)s.cleared=s.cleared.filter(k=>k!==id);
 const g=levels().find(g=>g.ids.includes(id));
 return yes&&!present&&g&&g.pass===g.ids.length?(target().done===target().total?'all':'level'):''
}
function setDraft(id,value){
 const s=mission();s.drafts??={};
 if(value)s.drafts[id]=value;else delete s.drafts[id];
 save()
}
function stageTracker(g){
 return `<div class="stage-track"><span>${g.index<0?g.test?'复盘':'专练':`第 ${g.index+1} 关`} · ${g.name}</span><span class="stage-numbers"><small>${g.cursor+1} / ${g.ids.length} 题</small>${g.combo?`<span class="combo">${flame(18)}${g.combo} 连对</span>`:''}</span></div>
 <div class="round-trail">${g.ids.map((id,i)=>`<i class="${g.picks[i]?(g.picks[i]==='pass'?'yes':'no'):i===g.cursor?'current':''}"></i>`).join('')}</div>`
}
function rushPage(){
 const r=mission().run;
 if(!r)return homePage();
 if(r.finished)return stageResult(r);
 const id=r.ids[r.cursor],x=byId[id],problem=missionQuestion(id),a=r.picked,ok=!!accepted(problem,a),written=!objective(x),last=r.cursor===r.ids.length-1;
 return `<div class="sprint-wrap cram-wrap">
 <div class="row spread cram-nav">${button('home','','冲刺路线','text','prev')}${button('explain-unit',unitFor(id),'重温本关','text','book')}</div>
 <section class="card qcard sprint-card">${stageTracker(r)}
 <div class="study-layout ${a?'answered':''}">
 ${a?`<aside class="lesson-side after-coach"><div class="study-label">${ic('bulb')}${crashTip(id)[0]}</div><div class="walk-steps">${stepsFor(id).map((s,i)=>`<div><i>${i+1}</i><span>${rich(s)}</span></div>`).join('')}</div></aside>`:guidePanel(r,x)}
 <div class="study-paper">
 <div class="row spread source-row"><small>${qTitle(x)}　·　原册 P.${x.p}</small>${button('cram-star','',rec(x).star?'已收藏':'收藏','text '+(rec(x).star?'gold':''),'star')}</div>
 <div class="stem">${rich(x.q)}</div>${figure(x.fig)}
 ${written?`<div class="pad-question"><b>先选第一步</b>　${rich(problem.prompt)}</div>`:''}
 ${options(problem,a,!!a)}
 ${a?`<div class="quick-feedback ${ok?'win':'miss'}" role="status"><h3>${ic(ok?'check':'bulb')}${ok?written?'第一步选对了':r.combo>1?r.combo+' 连对！':'答对了！':'选 '+problem.a+' · '+(written?'先看起笔方法':'我们一起看原因')}</h3>${rich(written?launchPads[x.idx-20][3]:x.tip)}
 ${ok&&r.revealed&&!written?'<small class="aided-tip">这题跟着做对了，已放到「自己再做」。</small>':''}
 ${button('demonstrate','','再看完整示范','text','book')}</div>
 ${written?`<label class="scratch">在纸上试写，再对照采分点。也可以用草稿框：<textarea id="cram-note" rows="2" placeholder="本地草稿，不改个人笔记">${esc(mission().drafts?.[id])}</textarea>${rec(x).note?`<details><summary>查看原有笔记</summary><div>${esc(rec(x).note)}</div></details>`:''}</label>
 ${selfAnswer(x)}<small>只选对第一步不算整题通过。请对照采分点后自评。</small>`:`<details class="round-answer" ${ok?'':'open'}><summary>查看详细解析</summary>${answer(x)}</details>`}
 <div class="row spread movenext">${written?button('cram-assess','no','还不会','sub')+goButton('cram-assess','yes','能独立写出'):button('cram-repeat','','再试一次','sub','reset')+goButton('cram-next','',last?'本关小结':'下一题')}</div>`:
 '<p class="hotkeys">按数字键选择，按 Enter 继续</p>'}
 </div></div>
 </section><div class="row spread after-round">${button('home','','稍后继续','text','prev')}<small>${canSave?'已自动保存':'请保持页面打开'}</small></div></div>`
}
function stageResult(r){
 const gapsHere=r.ids.filter((id,i)=>r.picks[i]!=='pass');
 const {next,done,total,rows}=target(),passed=r.ids.length-gapsHere.length;
 const after=rows.find(g=>g.i>r.index&&g.pass<g.ids.length)||next;
 const full=done===total;
 return `<section class="sprint-wrap card padded finish-card stage-result">${art(!gapsHere.length?3:0,114)}
 <h1>${gapsHere.length?'再巩固这 '+gapsHere.length+' 题':full?'冲刺目标达成！':r.index<0?'这组通过了！':'第 '+(r.index+1)+' 关通过！'}</h1>
 <p>本组通过 <b>${passed} / ${r.ids.length}</b> 题　·　总进度 <b>${done} / ${total}</b> 题</p>
 ${meter(done,total)}
 ${helpRetry(followUps().filter(id=>r.ids.includes(id)),true)}
 <div class="finish-list">${r.ids.map((id,i)=>`<details><summary>${ic(r.picks[i]==='pass'?'check':'bulb',18)}${crashTip(id)[0]}<b class="${r.picks[i]==='pass'?'green':'red'}">${r.picks[i]==='pass'?mission().assisted?.includes(id)?'跟做':'通过':'补漏'}</b></summary><div>${rich(byId[id].q)}${figure(byId[id].fig)}${objective(byId[id])?options(byId[id],null,true):''}${answer(byId[id])}</div></details>`).join('')}</div>
 <div class="row end">${button('home','','回到路线','sub')}
 ${mission().paused?button('resume-prior','','回到刚才的题','sub','prev'):''}
 ${gapsHere.length?goButton('patch-here','','先补这 '+gapsHere.length+' 题'):''}
 ${after&&(!gapsHere.length||after.i!==r.index)?goButton('level',after.i,(gapsHere.length?'先学':'下一关：')+after.name,gapsHere.length?'sub':'primary'):full?goButton('quicklook','','考前速记'):''}</div></section>`
}
function rushPick(v){
 const s=mission(),r=s.run;
 if(!r||r.finished||r.picked)return;
 const id=r.ids[r.cursor],x=byId[id],problem=missionQuestion(id),ok=!!accepted(problem,v);
 r.picked=v;
 r.combo=ok?r.combo+1:0;
 s.best=Math.max(s.best,r.combo);
 let met='';
 if(objective(x)){
  const d=edit(x);d.done=true;d.a=v;
  if(!ok){d.wrong=true;d.master=false}
  met=setPass(id,ok);
  r.picks[r.cursor]=ok?'pass':'miss'
 }
 save();render();
 FX.reply(ok,r.combo,met);
 feedbackScroll()
}
function feedbackScroll(){
 const fb=$('.quick-feedback')||$('.feedback');
 if(fb&&fb.getBoundingClientRect().top<$('#bar').offsetHeight+6){
  fb.scrollIntoView({block:'center',behavior:FX.motion()?'smooth':'instant'})
 }else if(fb&&fb.getBoundingClientRect().top>innerHeight-215){
  const dy=fb.getBoundingClientRect().top-(innerHeight-Math.min(335,innerHeight*.44));
  window.scrollBy({top:Math.max(0,dy),behavior:FX.motion()?'smooth':'instant'})
 }
}
function nextCard(self=null){
 const r=mission().run;if(!r||r.finished||!r.picked)return;
 const id=r.ids[r.cursor],x=byId[id];
 let met='';
 if(!objective(x)){
  if(self===null)return;
  met=setPass(id,self);r.picks[r.cursor]=self?'pass':'miss';
  if(!self){edit(x).wrong=true;if(state.exam?.autoWrong)delete state.exam.autoWrong[id]}
 }
 const last=r.cursor===r.ids.length-1;
 if(last)r.finished=true;
 else{r.cursor++;r.picked='';rewindHelp(r)}
 save();render(true);
 if(last){
  const allGood=r.picks.every(v=>v==='pass');
  FX.finish(allGood,allGood?(target().done===target().total?'冲刺完成':'本关通过'):'小结')
 }else if(met)FX.finish(true,'本关通过');
 else{Ear.play('next');FX.enter()}
}
function cramAction(act,v){
 const s=mission(),r=s.run;
 switch(act){
  case 'demonstrate':{
   if(page!=='rush'||!r||r.finished)return true;
   if(!r.picked){r.revealed=true;save()}
   const x=byId[r.ids[r.cursor]];teachThis(x,missionQuestion(x.id));return true
  }
  case 'resume-prior':
   if(s.paused){const prior=s.paused;s.paused=null;parkLevel(s);s.run=prior;state.tutor=null;advancePlan()}
   return true;
  case 'flip-key':flipKey(+v);return true;
  case 'reveal-key':document.querySelector('.keyfront').hidden=true;document.querySelector('.keyback').hidden=false;layoutEquations();Ear.play('step');return true;
  case 'pace':
   if(budgets.includes(+v)&&s.minutes!==+v)switchPlan(+v);
   return true;
  case 'rush':advancePlan();return true;
  case 'keycards':keycards();return true;
  case 'key-drill':beginLevel(-1,[v]);return true;
  case 'level':
   if(interruptedLesson()&&state.tutor.unit===+v)advancePlan();
   else if(r&&!r.finished&&r.index===+v){state.tutor=null;advancePlan()}
   else beginLevel(+v);
   return true;
  case 'patch':beginLevel(-1,gaps());return true;
  case 'patch-here':beginLevel(-1,r.ids.filter((id,i)=>r.picks[i]!=='pass'));return true;
  case 'revisit':beginLevel(-1,[v]);return true;
  case 'cram-star':{const d=edit(byId[r.ids[r.cursor]]);d.star=!d.star;Ear.play(d.star?'star':'step');save();render();return true}
  case 'cram-assess':nextCard(v==='yes');return true;
  case 'cram-next':nextCard();return true;
  case 'cram-repeat':rewindHelp(r);r.helpMode=false;r.picked='';r.picks.length=r.cursor;r.combo=0;save();render(true);FX.enter();return true;
  case 'pick':if(page==='rush'){rushPick(v);return true}break;
 }
 return false
}
document.addEventListener('input',ev=>{
 if(page==='rush'&&!activeExam()&&ev.target.id==='cram-note'){
  const r=mission().run;setDraft(r.ids[r.cursor],ev.target.value)
 }
})
const starters=[
 ['空腔屏蔽','两个空腔都在金属球里，先判断腔心的受力。',raw`由静电屏蔽与球心对称性，$F_1=F_2=0$。`,'再用导体电荷守恒求外表面净电荷，远场按点电荷近似。'],
 ['磁介质分类','看到三条 B–H 曲线，先怎么判断？',raw`曲线 a 非线性并趋于饱和，属铁磁质。b、c 斜率分别大于、小于 $\mu_0$，为顺磁质、抗磁质。`,'斜率是绝对磁导率，相对磁导率是它与真空磁导率的比。'],
 ['铜环和木环','有感应电动势，就一定有传导电流吗？',raw`忽略反作用，两环的外磁通随时间的变化相同，$\mathcal E=-d\Phi/dt$ 也相同。`,'再区分导电性与感生电场。原答案对电动势有不同表述，练习里有勘误说明。'],
 ['光子三问','1500 nm 的光子，先换单位，再算什么？',raw`$\lambda=1.5\times10^{-6}\,\mathrm m$，先求 $E=hc/\lambda$。`,raw`光子动量 $p=E/c$，质量当量 $E/c^2$，静质量为零。`],
 ['三块平行板','两块外板都接地，列哪两条方程？',raw`忽略边缘，$q_B+q_C=-q_A$；两外板等势，$E_Bd_B=E_Cd_C$。`,raw`用 $E=|q|/(\varepsilon_0S)$。距离减半，同电压下电场加倍。`],
 ['带电棒旋转','怎样把带电的细棒变成一组电流环？',raw`取径向长度 $dr$，电量 $dq=\lambda dr$，等效电流 $dI=dq/T=\lambda\omega dr/(2\pi)$。`,raw`再分别对 $\mu_0dI/(2r)$ 和 $\pi r^2dI$ 从 $a$ 积到 $a+b$。`],
 ['磁场外的无限导线','补回路时，用哪条线能省掉一段积分？',raw`过轴心作平行辅助线，感生电场垂直于它，沿它的积分为零。回路内有效面积为 $\pi R^2/2$。`,'法拉第法和定义法都要写。向里增强时方向从左到右。'],
 ['光电效应和物质波','两小问分开，互不影响。先写出光电子最大动能。',raw`$\tfrac12m_ev_{\max}^2=h(c/\lambda-\nu_0)$。`,raw`子弹质量用千克，先写 $\lambda_b=h/(mv)$。速度不确定量的教材估算与标准差下界不是同一个值。`]
];
function keycards(){flipKey(0)}
function flipKey(i){
 if(activeExam()||!starters[i])return;
 const [title,q,a,tip]=starters[i],x=paper[20+i];
 showDialog('大题起手卡',`<div class="key-toolbar">${starters.map((_,j)=>button('flip-key',j,j+1,i===j?'chosen':'','',`aria-label="${starters[j][0]}"`)).join('')}</div>
 <div class="keycard">
 <small>模拟卷 · ${x.label} · ${points[x.type]} 分</small>
 <h2>${title}</h2>
 <p>${q}</p>
 <div class="keyfront">${button('reveal-key','','看第一行怎么写','primary','bulb')}</div>
 <div class="keyback" hidden><strong>卷面第一行</strong><p>${rich(a)}</p><small>${rich(tip)}</small></div></div>
 <div class="row spread">${button('key-drill',x.id,'练这道题','sub','pen')}${i<7?goButton('flip-key',i+1,'下一张'):button('close','','完成','primary','check')}</div>`,'keys-dialog')
}
