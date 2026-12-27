'use strict';
const roundQ=()=>byId[state.quick.ids[state.quick.cursor]];
function mix(items){
 const a=items.slice();
 for(let j=a.length-1;j>0;j--){
   const i=Math.floor(Math.random()*(j+1));[a[j],a[i]]=[a[i],a[j]]
 }
 return a
}
function startRound(scope='smart',again=null){
 const n0=state.last||1,base=book.filter(objective);
 let pool=scope==='miss'?base.filter(q=>rec(q).wrong):scope==='current'?BANK[n0].filter(objective):base;
 let prior=state.quick?.ids||[];
 const weight=x=>Number(prior.includes(x.id))*80+Number(tally().ids.includes(x.id))*30+(scope==='smart'?(x.n===n0?0:Math.abs(x.n-n0)+6):0)+(rec(x).wrong?-4:rec(x).master?8:rec(x).done?4:0);
 const first=scope==='smart'&&n0===1&&!amount(book)&&!state.quick;
 const ids=again||(first?['1-0','1-8','1-9','1-4','1-2']:mix(pool).sort((a,b)=>weight(a)-weight(b)).slice(0,5).map(x=>x.id));
 if(!ids.length){toast('错题本里暂时没有可闪练的客观题');return}
 state.quick={ids,scope,cursor:0,picks:[],ended:false,chapter:n0};
 Ear.play('start');
 navigate('sprint',n0)
}
function chainSize(r){
 let combo=0;
 for(let i=r.picks.length-1;i>=0&&accepted(byId[r.ids[i]],r.picks[i]);i--)combo++;
 return combo
}
function sprintPage(){
 const r=state.quick;
 if(r.ended)return finishCard();
 const x=roundQ(),pick=r.picks[r.cursor],yes=accepted(x,pick),d=rec(x);
 const combo=chainSize(r);
 const caption=r.scope==='miss'?'错题回炉':r.scope==='current'?'本章专练':r.scope==='random'?'全书随机':r.scope==='again'?'再练一次':'智能选题';
 const finalOne=r.cursor===r.ids.length-1;
 return `<section class="sprint-wrap"><div class="row spread sptitle"><h2>${art(0,43)}${r.ids.length===5?'五题闪练':'错题重练'}</h2>
 ${button('round-menu','',caption+ic('down',15),'sub')}</div>
 <div class="card qcard sprint-card"><div class="row spread"><strong>第 ${r.cursor+1} / ${r.ids.length} 题</strong>
 <span class="combo">${combo?flame()+' 连对 '+combo+' 题':ic('target',17)+' 轻松练习'}</span></div>
 <div class="round-trail">${r.ids.map((id,i)=>`<i class="${r.picks[i]?(accepted(byId[id],r.picks[i])?'yes':'no'):i===r.cursor?'current':''}"></i>`).join('')}</div>
 <div class="row spread"><small>${qTitle(x)}　·　第 ${x.p} 页</small>${button('round-star','',d.star?'已收藏':'收藏','text '+(d.star?'gold':''),'star')}</div>
 <div class="stem">${rich(x.q)}</div>${figure(x.fig)}
 ${options(x,pick,!!pick)}
 ${pick?`<div class="quick-feedback ${yes?'win':'miss'}"><h3>${ic(yes?'check':'bulb')}${pick===x.a?combo>=3?'连对 '+combo+' 题，保持住！':'答对了！':yes?'另一种理解也成立':'答案 '+x.a+' · 已加入错题本'}</h3><div>${rich(x.tip)}</div></div>
 <details class="round-answer"><summary>查看详细解析</summary>${answer(x)}</details>
 <div class="row spread movenext">${button('round-master','',d.master?'已懂':'标记已懂','sub '+(d.master?'correct':''),'check')}${goButton('round-next','',finalOne?'查看结果':'下一题')}</div>`:`<div class="hotkeys">按 1–${x.opts?.length||2} 选答案，按 Enter 继续</div>`}
 </div><div class="row spread after-round">${button('home','','稍后继续','text','prev')}<small>自动保存本轮进度</small></div></section>`
}
function roundPick(value){
 const r=state.quick;if(!r||r.ended||r.picks[r.cursor])return;
 const q=roundQ(),ok=accepted(q,value);
 r.picks.push(value);
 const d=edit(q);d.done=true;d.a=value;
 if(!ok){d.wrong=true;d.master=false}
 const met=learn(q,ok);
 Ear.answer(ok,chainSize(r),met);
 save();render();
 const fb=$('.quick-feedback');
 if(fb&&fb.getBoundingClientRect().bottom>innerHeight-85)fb.scrollIntoView({block:'center',behavior:'smooth'})
}
function roundNext(){
 const r=state.quick;if(!r||r.ended||!r.picks[r.cursor])return;
 if(r.cursor+1===r.ids.length){
   r.ended=true;if(state.days[localDay()])state.days[localDay()].runs++;
   const perfect=r.picks.every((a,i)=>accepted(byId[r.ids[i]],a));
   if(perfect&&r.ids.length===5)state.perfect=(state.perfect||0)+1;
   if(perfect)celebrate();
   Ear.play(perfect&&r.ids.length===5?'perfect':'finish','rewards')
 }else{r.cursor++;Ear.play('next')}
 save();render(true)
}
function finishCard(){
 const r=state.quick,missed=r.ids.filter((id,i)=>!accepted(byId[id],r.picks[i]));
 const right=r.ids.length-missed.length;
 return `<div class="sprint-wrap"><section class="card padded finish-card">
 ${art(right===r.ids.length?3:0,112)}
 <h1>${missed.length?'本轮完成':'全部答对！'}</h1>
 <p>答对 <b>${right} / ${r.ids.length}</b> 题　·　今日已完成 <b>${today()}</b> 题</p>
 <div class="finish-list">${r.ids.map((id,i)=>{
 const x=byId[id],ok=accepted(x,r.picks[i]);return `<details><summary>${ic(ok?'check':'close')}${qTitle(x)}<b class="${ok?'green':'red'}">${r.picks[i]}</b></summary><div>${rich(x.q)}${figure(x.fig)}${options(x,r.picks[i],true)}${answer(x)}</div></details>`}).join('')}</div>
 <div class="row end">${button('home','','回到首页','sub') }${missed.length?button('round-retry','','重练错题','sub','reset'):''}${goButton('round-new',r.scope==='again'?'smart':r.scope,'再来五题')}</div>
 </section></div>`
}
function roundMenu(){
 const n0=state.last||1;
 showDialog('换一组题',`<p class="muted">开始新一轮会替换当前闪练。已做过的题仍会计入进度。</p>${[['smart','智能选题','优先当前章节的错题与未做题'],['current','本章专练','练习 '+pad(n0)+' · '+lessons[n0].short],['random','全书随机','混合 11 章选择题和判断题'],['miss','错题回炉','只练错题本中的同步客观题']].map(([v,t,d])=>button('round-new',v,'<span><b>'+t+'</b><small>'+d+'</small></span>'+ic('chev'),'result spread')).join('')}`)
}
function extraAction(act,v){
 switch(act){
 case 'home':navigate('home',state.last);return true;
 case 'route':routeOpen=page==='chapter'?lessons[n].part:lessons[state.last].part;navigate('route',state.last);return true;
 case 'expand':routeOpen=routeOpen===-1?0:-1;render();return true;
 case 'fold':routeOpen=routeOpen===+v?0:+v;render();return true;
 case 'resume-study':{const next=startAt();navigate('chapter',next.i,next.tab,next.id);return true}
 case 'labs':labId=-1;navigate('labs',state.last);return true;
 case 'lesson-lab':navigate('chapter',+v,'lab');return true;
 case 'saved':filter='star';navigate('review');return true;
 case 'progress':navigate('progress',state.last);return true;
 case 'goal':goalModal();return true;
 case 'set-goal':state.goal=+v;$('#dialog').close();save();render();return true;
 case 'sprint':
   if(page==='sprint'&&!state.quick.ended){roundMenu();return true}
   if(state.quick&&!state.quick.ended)navigate('sprint',state.last);else startRound();return true;
 case 'round-menu':roundMenu();return true;
 case 'round-new':startRound(v);return true;
 case 'round-retry':startRound('again',state.quick.ids.filter((id,i)=>!accepted(byId[id],state.quick.picks[i])));return true;
 case 'round-next':roundNext();return true;
 case 'round-star':edit(roundQ()).star=!rec(roundQ()).star;Ear.play(rec(roundQ()).star?'star':'step');save();render();return true;
 case 'round-master':edit(roundQ()).master=!rec(roundQ()).master;Ear.play(rec(roundQ()).master?'mark':'step');save();render();return true;
 case 'pick':if(page==='sprint'){roundPick(v);return true}break;
 }
 return false
}
function trainingKeys(e){
 if(activeExam()||e.repeat||e.altKey||e.ctrlKey||e.metaKey||$('#dialog').open||document.body.classList.contains('showmenu')||e.target.matches('input,textarea,select,[contenteditable]'))return;
 const btns=[...document.querySelectorAll('.qcard .options button:not(:disabled)')];
 if(/^[1-6]$/.test(e.key)&&btns[+e.key-1]){e.preventDefault();btns[+e.key-1].click()}
 if(e.key==='Enter'&&!e.target.closest('summary,button')){
 const b=$('.movenext .primary')||($('.feedback')&&$('.qcard .footerbtn .primary'));
 if(b){e.preventDefault();b.click()}
}
 if(page==='chapter'&&tab==='practice'&&['ArrowLeft','ArrowRight'].includes(e.key)&&!e.target.closest('.katex,.katex-display')){
  e.preventDefault();$('.footerbtn '+(e.key==='ArrowLeft'?'.sub':'.primary'))?.click()
 }
}
addEventListener('keydown',trainingKeys)
