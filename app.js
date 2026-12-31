'use strict';
const $=s=>document.querySelector(s),pad=n=>String(n).padStart(2,'0');
const types={c:'选择题',t:'判断题',s:'简答题',m:'计算题'},points={c:3,t:1,s:5,m:10},partsZh=' 一二三四五';
const esc=t=>String(t??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const formula=(s,block=false)=>katex.renderToString(s,{displayMode:block,throwOnError:true,strict:'ignore',trust:false});
const rich=t=>(t||'').split(/(\$\$[\s\S]+?\$\$|\$[^$]+\$)/g).map((s,i)=>i%2?s.startsWith('$$')?formula(s.slice(2,-2),true):formula(s.slice(1,-1)):esc(s).replace(/\*\*(.+?)\*\*/g,'<b>$1</b>').replace(/\n/g,'<br>').replace(/【(\d+ 分)】/g,'<b class="score-point">$1</b>')).join('');
function button(act,val,label,cls='',icon='',extra=''){
 return `<button type="button" data-act="${act}" data-val="${esc(val)}" class="${cls}" ${extra}>${icon?ic(icon):''}${label}</button>`
}
const tool=(act,name,icon,val='')=>button(act,val,'','icon-btn',icon,`title="${name}" aria-label="${name}"`);
const meter=(done,total)=>`<span class="meter"><i style="width:${total?done/total*100:0}%"></i></span>`;
const pill=t=>`<span class="pill">${t}</span>`;
const goButton=(act,val,title,cls='primary')=>button(act,val,title+ic('right',17),cls);
const all=Object.entries(BANK).flatMap(([n,arr])=>{
 const count={c:0,t:0,s:0,m:0};
 return arr.map((x,i)=>{const num=++count[x.type]+(+n===12&&x.type==='t'?10:0);
 return Object.assign(x,{id:n+'-'+i,n:+n,idx:i,num:x.num||num,label:types[x.type]+' '+(x.num||num),ch:x.ch||+n})})
});
const book=all.filter(x=>x.n<12),paper=BANK[12];
const byId=Object.fromEntries(all.map(x=>[x.id,x]));
const qTitle=x=>`${x.n===12?'期末模拟':'练习 '+pad(x.n)} · ${x.label}`;
const objective=x=>x.type==='c'||x.type==='t';
const key='physics-orbit.learn.v4';
let canSave=true,state={qs:{},exam:null,pos:{},quiz:{},closed:[1,2,3,4],last:1,goal:5,days:{},visited:[]};
try {Object.assign(state,JSON.parse(localStorage.getItem(key)||'{}'))}catch{canSave=false}
function save(){
 try{localStorage.setItem(key,JSON.stringify(state))}catch{canSave=false;toast('当前浏览器无法保存，本次进度仅在页面打开期间有效。')}
}
const rec=x=>state.qs[x.id]||{};
const edit=x=>state.qs[x.id]??={};
const count=(qs,prop)=>qs.filter(x=>rec(x)[prop]).length;
const percent=(n,d)=>d?Math.round(n/d*100):0;
let page='home',n=1,tab='lesson',filter='all',filterPart=0,focusId='',quizObs,timer,labId=-1;
const activeExam=()=>!!state.exam&&!state.exam.submitted;
// Keep an attempt and ordinary practice separate. Only count responses for this paper.
function responseCount(){
 return paper.filter(q=>(state.exam?.answers[q.id]||'').trim()).length
}
const timedActions=new Set(['pick','jump','submit','end','close','theme','zoom','mag-plus','mag-minus','mag-fit']);
function examBar(){
 return `<div class="exam-brand">${ic('exam',19)}<strong>限时模考</strong></div>
 <div class="barend exam-meta"><span class="exam-count" aria-live="polite">已答 <b data-done>${responseCount()}</b> / ${paper.length}</span>
 <span class="timebadge" role="timer" aria-label="剩余时间">${ic('time',16)}<span>剩余</span> <b data-timer></b></span>
 ${tool('theme','切换深浅模式',document.documentElement.dataset.theme==='dark'?'sun':'moon')}</div>`
}

const reviewList=()=>all.filter(x=>filter==='err'?x.err:filter==='wrong'?rec(x).wrong:filter==='star'?rec(x).star:rec(x).wrong||rec(x).star);
const list=()=>page==='review'?reviewList():page==='exam'?paper:BANK[n];
const current=()=>list().find(x=>x.id===focusId)||list()[0];
function toast(msg){
 const el=$('#toast');el.textContent=msg;el.classList.add('show');clearTimeout(timer);timer=setTimeout(()=>el.classList.remove('show'),2600)
}
function showDialog(t,html,cls=''){
 const d=$('#dialog');d.className=cls;d.innerHTML=`<div class="row spread"><h2>${t}</h2>${tool('close','关闭','close')}</div>${html}`;if(!d.open)d.showModal()
}
function ask(title,msg,act,val='',yes='确认'){
 showDialog(title,`<p>${msg}</p><div class="row end">${button('close','','取消','sub')}${button(act,val,yes,'primary')}</div>`)
}

function intro(){
 const info=lessons[n],qs=BANK[n],done=count(qs,'done');
 if(tab!=='lesson')return `<div class="chapter-compact"><div><small>练习 ${pad(n)}　 ·　 第 ${info.pages} 页</small><h1>${info.name}</h1></div>
 <div class="row progress">本章作业 ${meter(done,qs.length)}<strong>${done} / ${qs.length}</strong></div></div>
 <div class="tabs"><div class="tabrow">${[['lesson','先导课','book'],['lab','互动实验','flask'],['practice','同步练习','pen']].map(([id,t,i])=>button('tab',id,t,'tab '+(tab===id?'active':''),i)).join('')}</div></div>`;
 return `<section class="hero"><div class="heroInner"><div class="badge"><i></i>同步练习 ${pad(n)}</div>
 <h1>${info.name}</h1><div class="row meta"><span>${ic('book',16)}第 ${info.pages} 页</span><i></i><span>${ic('pen',16)}${qs.length} 道习题</span><i></i><span>${ic('time',16)}5 分钟先导课</span></div></div>${heroArt(n)}</section>
 <div class="tabs"><div class="tabrow">${[['lesson','先导课','book'],['lab','互动实验','flask'],['practice','同步练习','pen']].map(([id,t,i])=>button('tab',id,t,'tab '+(tab===id?'active':''),i)).join('')}</div><div class="row progress">本章作业 ${meter(done,qs.length)}<strong>${done} / ${qs.length}</strong></div></div>`
}

function formulaCard([title,f,symbols,when,avoid],compact=false){
 return `<div class="formula-card"><h4>${title}</h4><div class="equation">${formula(f,true)}</div>${compact?'<details><summary>符号与适用条件</summary>':''}
 <div class="properties"><p>${rich(symbols)}</p><div><b>适用</b>${rich(when)}</div><div><b>注意</b>${rich(avoid)}</div></div>${compact?'</details>':''}</div>`
}
function guidedFormula([title,f,symbols,when,avoid]){
 return '<div class="inlineguide"><div class="equation">'+formula(f,true)+'</div><details><summary>读懂公式 · '+title+'</summary><div class="properties"><p>'+rich(symbols)+'</p><div><b>适用</b>'+rich(when)+'</div><div><b>注意</b>'+rich(avoid)+'</div></div></details></div>'
}
function lessonPage(){
 const d=lessons[n],titles=d.lines.map(a=>a[0]).concat('核心公式卡片','高频易错点');
 const [question,a,b,right,why]=d.test,ans=state.quiz[n],links=['','023','302','012','012','103','123','120','023','012','143','123'];
 const section=(i,body)=>`<section class="card reading" id="part${i}"><h2><span>${pad(i+1)}</span>${titles[i]}</h2>${body}</section>`;
 return `<div class="lesson-layout"><article class="stack">
 ${d.lines.map((l,i)=>section(i,l.slice(1).map((p,j)=>`<p>${rich(p)}</p>`+(n===1&&i===0&&j===0?fieldPic():'')+(j===1?guidedFormula(d.form[links[n][i]]):'' )).join(''))).join('')}
 ${section(3,d.form.map(f=>formulaCard(f)).join(''))}
 ${section(4,d.trap.map(t=>`<p class="pitfall">${ic('warn')}<span>${rich(t)}</span></p>`).join('')+goButton('tab','practice','开始同步练习','primary full'))}
 </article><aside class="stack sticky">
 <section class="card toc"><h3>${ic('list',19)}本课导航</h3>
 <div class="anchors">${titles.map((t,i)=>button('anchor',i,`<i></i><span>${t.split(/[：？]/)[0]}</span>`,i?'':'active')).join('')}</div>
 ${goButton('tab','lab','进入互动实验','primary full')}</section>
 <section class="card quiz"><h3>${ic('bulb',19)}随堂小测</h3><p>${rich(question)}</p><div class="row">${[a,b].map((t,i)=>button('quiz',i,t,'sub '+(ans===t?(t===right?'correct':'incorrect'):''))).join('')}</div>
 ${ans?`<p><b>${ans===right?'答对了！':'再想想：'}</b>${rich(why)}</p>`:''}</section></aside></div>`
}
function observe(){
 quizObs=()=>{let i=0;document.querySelectorAll('.reading').forEach((el,j)=>{if(el.getBoundingClientRect().top<155)i=j});
 if(window.scrollY+innerHeight>=document.documentElement.scrollHeight-4)i=4;
 document.querySelectorAll('.anchors button').forEach((el,j)=>el.classList.toggle('active',i===j))
 };quizObs()
}
addEventListener('scroll',()=>quizObs?.(),{passive:true});
const figSrc=f=>window.embeddedFigures?.[f]||'fig/'+esc(f);
function figure(f){
 return f?button('zoom',f,`<img alt="物理示意图，点击放大" src="${figSrc(f)}">${ic('zoom',17)}`,'diagram'):''
}
function answer(x){
 if(activeExam())return '';
 return `<div class="answer">${x.err?`<div class="err"><b>${ic('warn')}勘误提示 · 原卷对照</b><div>${rich(x.err)}</div></div>`:''}<div class="why">${rich(x.why)}</div>${figure(x.solFig)}${evidenceBox(x)}</div>`
}
function selfAnswer(x,isReport=false){
 if(activeExam())return '';
 return `${!isReport?`<details class="hint"><summary>${ic('bulb')}${x.type==='s'?'关键词提示':'解题切入点'}</summary><div>${rich(x.tip)}</div></details>`:''}
 ${x.steps?`<div class="steps">${x.steps.map((line,i)=>`<details><summary><span>${i+1}</span>${['读题画图，确定模型','选择公式，取微元','积分或联立求解','检查结果与方向'][i]}</summary><div>${rich(line)}</div></details>`).join('')}</div>`:''}
 <details class="standard" ${isReport?'open':''}><summary>${x.type==='m'?'完整作业规范版解答':'标准答题模板与采分点'}</summary>
 ${x.type==='s'&&!isReport?`<p><strong>作答要点：</strong>${rich(x.tip)}</p>`:''}${answer(x)}</details>`
}
function options(x,a,reveal){
 if(activeExam())reveal=false;
 const opts=x.type==='t'?['对','错']:x.opts;
 return `<div class="options ${x.type==='t'?'tf':''}">${opts.map((s,i)=>{
 const val=x.type==='t'?s:'ABCDEF'[i],on=val===a;
 const cls=reveal?(val===x.a||on&&accepted(x,val))?'correct':on?'incorrect':'':on?'selected':'';
 return button('pick',val,`<span class="letter">${x.type==='t'?(i?'F':'T'):val}</span><span>${rich(s)}</span>${reveal&&cls?ic(cls==='correct'?'check':'close'):''}`,'option '+cls+(on&&reveal?' my-pick':''),'',reveal?'disabled':'')
 }).join('')}</div>`
}

let retry=false,historyLoaded=false,backNavigation=false;
function grid(qs,x,exam){
 const examAns=state.exam?.answers;
 const box=(q,i)=>{
 const d=rec(q);
 let status=exam?examAns[q.id]?.trim()?'filled':'':d.a?accepted(q,d.a)?'correct':'incorrect':d.master||d.done?'filled':'';
 return button('jump',q.id,page==='review'?i+1:q.num,status+(x===q?' here':'')+(d.star&&!exam?' starred':''),'',`title="${qTitle(q)}"`)
 };
 return `<aside class="card padded qgrid sticky"><h3>${ic('grid')}答题卡 <small id="answered">${exam?responseCount():count(qs,'done')} / ${qs.length}</small></h3>
 ${page==='review'?`<div class="qcells">${qs.map(box).join('')}</div>`:Object.keys(types).map(t=>`<h4>${types[t]}${exam?' · 每题 '+points[t]+' 分':''}</h4><div class="qcells">${qs.filter(x=>x.type===t).map(box).join('')}</div>`).join('')}
 <p class="muted">${exam?'蓝色表示已作答。交卷前可修改答案。':page==='review'?'按原册顺序排列，点星号可取消收藏。':'绿色正确，红色答错，蓝色为已完成的主观题。'}</p>
 ${exam?button('submit','','交卷并自评','primary full','exam'):button('next-undone','','继续未完成的题','sub full','target')}</aside>`
}
function practice(exam=false){
 if(activeExam()&&!exam)return '';
 const qs=list(),x=current(),idx=qs.indexOf(x);
 if(!x)return `<div class="card empty">${ic('mark',36)}<h2>这里暂时没有题目</h2><p>答错的题会自动加入错题本，也可以点题目旁的星标手动收藏。</p>${goButton('to-practice',state.last,'去做同步练习')}</div>`;
 const e=state.exam,d=rec(x),a=exam?e.answers[x.id]:retry?null:d.a;
 let feedback='';
 if(objective(x)&&a&&!exam){
  feedback=`<div class="feedback"><div class="row spread"><strong class="${accepted(x,a)?'green':'red'}">${a===x.a?'回答正确':accepted(x,a)?'此项有条件成立':'已加入错题本'} · 原卷 ${x.a}</strong>${button('retry','','再做一次','text','reset')}</div><p><b>解题关键：</b>${rich(x.tip)}</p>${answer(x)}</div>`
 }
 const last=idx===qs.length-1;
 return `<div id="question" class="lesson-layout">
 <article class="card qcard"><div class="row spread"><div class="row">${pill(page==='review'?qTitle(x):x.label)}<small>第 ${x.p} 页${exam?' · '+points[x.type]+' 分':''}</small></div>
 ${exam?`<small>${idx+1} / 28</small>`:button('star','',d.star?'已收藏':'易错收藏','text '+(d.star?'gold':''),'star')}</div>
 <div class="stem">${rich(x.q)}</div>${figure(x.fig)}
 ${objective(x)?options(x,a,!exam&&!!a)+feedback:`<textarea id="notes" rows="${exam?7:3}" aria-label="写下解题过程" placeholder="先独立作答，可在这里记录思路，或写在纸上…">${esc(exam?a:d.note)}</textarea><small>${canSave?'内容自动保存在本机':'本次会话内有效'}</small>${exam?'':selfAnswer(x)}`}
 ${exam?'':`<div class="marks row">${button('reset-q','','未学','sub '+(!d.done&&!d.master?'selected':''))}${button('done','','已完成','sub '+(d.done&&!d.master?'selected':''),'pen')}${button('master','','已懂','sub '+(d.master?'correct':''),'check')}${d.wrong?button('unwrong','','移出错题本','text'):''}</div>`}
 <div class="row spread footerbtn">${button('jump',qs[idx-1]?.id,'上一题','sub','prev',idx?'':'disabled')}
 ${last?exam?button('submit','','交卷','primary','exam'):page==='review'?goButton('jump',qs[0].id,'从头复习'):n<11?goButton('chapter',n+1,'下一章'):goButton('mock','','返回模拟考场'):goButton('jump',qs[idx+1].id,'下一题')}</div>
 </article>${grid(qs,x,exam)}</div>`
}
function reviewPage(){
 if(activeExam())return '';
 return `<div class="heading"><h1>错题与收藏</h1><div class="row">${button('export','','导出记录','sub','export')}${button('clear','','清空','sub','trash')}</div></div>
 <div class="choicebar">${[['all','全部记录'],['wrong','只刷错题'],['star','易错收藏'],['err','勘误对照']].map(([k,t])=>button('filter',k,t+' '+all.filter(x=>k==='all'?rec(x).wrong||rec(x).star:k==='err'?x.err:rec(x)[k]).length,filter===k?'selected':'')).join('')}</div>
 ${filter==='err'?`<div class="stack">${reviewList().map(x=>`<section class="card padded"><h3>${qTitle(x)} · 题干第 ${x.p} 页</h3><p>${rich(x.err)}</p>${goButton('open-q',x.id,'查看原题','text')}</section>`).join('')}</div>`:practice()}`
}
function sheet(){
 return `<div class="heading"><h1>公式速查</h1>${button('print','','打印速查表','sub','print')}</div>
 <div class="choicebar">${['全部',...groups].map((t,i)=>button('part',i,t,filterPart===i?'selected':'')).join('')}</div>
 <div class="sheet"><section class="card padded"><h2>常用常数与换算</h2><div class="constants">${constants.map(([t,f])=>`<div><small>${t}</small>${formula(f)}</div>`).join('')}</div></section>
 <div class="forms">${lessons.slice(1,12).map((l,i)=>!filterPart||l.part===filterPart?`<section class="card padded"><h3>${pad(i+1)}　${l.name}</h3>${l.form.map(f=>formulaCard(f,true)).join('')}</section>`:'').join('')}</div></div>`
}
function mock(){
 const e=state.exam;
 return `<section class="hero"><div class="heroInner"><div class="badge">期末实战 · 2-2</div><h1>期末模拟考试</h1><div class="row meta">第 67–78 页<i></i>28 道题<i></i>满分 100 分</div></div>${heroArt(10)}</section>
 <div class="twocards"><section class="card padded"><h2>${ic('time')}限时模考</h2><p>120 分钟。考试期间只显示作答进度和剩余时间，暂停使用搜索与复习资料。客观题实时计分，交卷后显示成绩和解析。关闭页面不暂停计时。</p>
 ${goButton(activeExam()?'resume':'start','',activeExam()?'继续考试':e?'重新考试':'开始考试')}&nbsp; ${e?.submitted?button('report','','查看成绩报告','sub'):''}</section>
 <section class="card padded"><h2>${ic('pen')}逐题练习</h2><p>不限时。作答后立即看解析，计算题可分四步展开。练习记录与限时考试分开保存。</p>${goButton('to-practice',12,'开始练习','sub')}</section></div>
 <section class="card padded"><h2>试卷结构</h2><div class="scores">${Object.entries(types).map(([k,t],i)=>`<div>${pill(t)}<h2>${i<2?10:4} 题 × ${points[k]} 分</h2><small>${i<2?'自动评分':'对照自评'}</small></div>`).join('')}</div></section>`
}

const awarded=x=>objective(x)?state.exam.answers[x.id]===x.a?points[x.type]:0:state.exam.grades[x.id];
const sumPoints=qs=>qs.reduce((a,x)=>a+(awarded(x)||0),0);
// Never interpolate this tally into the live interface or persist a second source of truth.
// Rebuild it from the current answers after each choice and on reload.
let provisionalObjective=0;
function refreshObjective(){
 provisionalObjective=sumPoints(paper.filter(objective));
}
function stats(){
 if(!state.exam?.submitted)return '';
 refreshObjective();
 const obj=provisionalObjective,sub=sumPoints(paper.slice(20)),pending=paper.filter(x=>awarded(x)==null).length;
 const weak=weakByChapter();
 return `<section class="card padded"><div class="scores">${[[pending?'当前总分':'总分',obj+sub,' / 100'],['客观题',obj,' / 40'],['主观题',sub,' / 60'],['待自评',pending,' 题']].map(([t,num,u])=>`<div><small>${t}</small><h2><b>${num}</b>${u}</h2></div>`).join('')}</div>
 <p class="pending-copy">${pending?'尚有 '+pending+' 道主观题未自评，当前总分只统计已评题目。':'客观题和主观题均已计入总分。'}</p><h3>薄弱章节 · 按失分排序</h3><div class="choicebar">${Object.keys(weak).sort((a,b)=>weak[b]-weak[a]).map(j=>weakLink(j,weak[j])).join('')||(pending?'已评题目暂无失分，完成下方自评后更新。':'全部答对，继续保持！')}</div></section>`
}
function report(){
 if(!state.exam?.submitted)return '';
 const e=state.exam;
 return `<div class="heading"><h1>模拟考试报告</h1>${button('mock','','返回考场','sub','prev')}</div><div class="stack"><p class="auditnote">计分以原卷为参考。简答 3 的电动势定义存在争议，计算 3 的分项为建议。综合题按整题给分时不猜测薄弱章节，补评分项后再归类。</p><div id="stats">${stats()}</div>
 <section class="card padded"><h2>客观题复盘</h2>
 ${paper.slice(0,20).map(x=>`<details><summary class="${awarded(x)?'green':'red'}">${x.label}　${e.answers[x.id]||'未答'}　·　正确答案 ${x.a}</summary><div>${rich(x.q)}${figure(x.fig)}${options(x,e.answers[x.id],true)}${rich(x.tip)}${answer(x)}</div></details>`).join('')}</section>
 <h2>主观题自评 · 按采分点选择得分</h2>
 ${paper.slice(20).map(x=>`<section class="card padded"><h3>${x.label} · ${points[x.type]} 分</h3><div class="stem">${rich(x.q)}</div>${figure(x.fig)}
 <div class="note"><b>我的作答</b><p>${esc(e.answers[x.id]||'未输入文字，可对照纸质答卷自评。')}</p></div>
 ${selfAnswer(x,true)}${gradePanel(x)}</section>`).join('')}
 ${button('top','','返回总分报告','primary full')}</div>`
}
function render(top=false){
 document.body.dataset.view=page;

 quizObs=null;
 const e=state.exam;
 const oldId=$('.qcard')?.dataset.id,open=top?[]:[...document.querySelectorAll('.qcard details, .reading details')].map(d=>d.open);
 if(activeExam()){
  if(page!=='exam'){page='exam';focusId=e.pos}
  refreshObjective();
 }else if(page==='exam')page=e?'report':'mock';
 if(page==='report'&&!e?.submitted)page='mock';
 if(page==='rush'&&!mission().run||page==='intro'&&!state.tutor)page='home';
 if(page==='sprint'&&(!state.quick||!state.quick.ids.length))page='home';
 document.body.dataset.view=page;
 if(page==='labs'&&labId>=0||page==='chapter'&&tab==='lab'){
  if(labId<0){labId=chapterMap[n]??0;labInit(labId)}
  visitLab(labId);
 }
 nav();bar();
 let body;
 switch(page){
 case 'home':body=homePage();break;
 case 'intro':body=tutorPage();break;
 case 'quicklook':body=fastPage();break;
 case 'rush':body=rushPage();break;
 case 'route':body=routePage();break;
 case 'sprint':body=sprintPage();break;
 case 'progress':body=progressPage();break;
 case 'labs':body=labId<0?labShelf():`<div id="labRoot">${labPage()}</div>`;break;
 case 'chapter':
 
 body=intro()+(tab==='lesson'?lessonPage():tab==='lab'?`<div id="labRoot">${labPage()}</div>`:practice());break;
 case 'audit':body=auditPage();break;
 case 'sheet':body=sheet();break;
 case 'review':body=reviewPage();break;
 case 'report':body=report();break;
 case 'exam':body=`<div class="heading exam-title"><h2>大学物理（2-2）期末模拟考试</h2></div><p class="aside-score">交卷前可以改选，成绩与解析将在交卷后显示。</p>`+practice(true);break;
 case 'mock':body=tab==='practice'?`<div class="heading"><h2>期末模拟 · 逐题练习</h2>${button('mock','','返回考场','sub','prev')}</div>`+practice():mock();break;
 }
 $('#main').innerHTML=body+`<footer>大学物理（2-2） · ${canSave?'进度已保存在此浏览器':'当前浏览器未启用本地存储'}</footer>`;
 if($('.qcard'))$('.qcard').dataset.id=page==='quicklook'?'look-'+state.look.mode+state.look.index:page==='intro'?'intro-'+state.tutor.unit:page==='rush'?mission().run.ids[mission().run.cursor]:page==='sprint'?roundQ().id:current().id;
 if(!top&&oldId===$('.qcard')?.dataset.id)document.querySelectorAll('.qcard details, .reading details').forEach((d,i)=>{if(open[i])d.open=true});
 if($('#labRoot'))labUpdate();
 layoutEquations();
 if(top)window.scrollTo(0,0);
 if($('.reading'))observe();tick();
}
function endExam(expired=false){
 if(!activeExam())return;
 $('#dialog').close();state.exam.submitted=Date.now();
 paper.filter(objective).forEach(x=>{if(!awarded(x))edit(x).wrong=true});
 save();navigate('report');if(expired)toast('考试时间到，已自动交卷')
}
function tick(){
 if(!activeExam())return;
 const left=Math.ceil((state.exam.end-Date.now())/1000);
 if(left<=0){endExam(true);return}
 document.querySelectorAll('[data-timer]').forEach(el=>el.textContent=pad(Math.floor(left/60))+':'+pad(left%60))
}
function menu(on){
 const was=document.body.classList.contains('showmenu');
 document.body.classList.toggle('showmenu',on);$('#shade').hidden=!on;
 $('#app').inert=on;
 if(on)$('#nav [data-act=menu]')?.focus({preventScroll:true});
 else if(was)$('#bar [data-act=menu]')?.focus({preventScroll:true});
}
function navigate(target,num=n,mode='lesson',id=''){
 FX.clear();stopMotion();

 if(activeExam()){
  target='exam';num=12;mode='lesson';id='';
  // Remove stale search results, previous grade reports and notifications.
  $('#dialog').replaceChildren();clearTimeout(timer);$('#toast').textContent='';$('#toast').classList.remove('show')
 }

 menu(false);$('#dialog').close();retry=target==='review';page=target;n=num;tab=mode;
 if(page==='chapter'){
 state.last=n;state.next={n,tab:mode};state.closed=state.closed.filter(g=>g!==lessons[n].part);
 labId=-1;
 }
 if(page==='mock')n=12;
 state.view={page,n,tab,filter,labId:page==='labs'?labId:-1};
 if(!activeExam()){
  try{
   const route={...state.view,orbit:true};
   const changed=!history.state?.orbit||['page','n','tab','filter','labId'].some(k=>route[k]!==history.state[k]);
   const push=historyLoaded&&!backNavigation&&changed&&!['report','exam'].includes(page);
   history[push?'pushState':'replaceState'](route,'')
  }catch{}
 }
 historyLoaded=true;
 focusId=id||(page==='exam'?state.exam.pos:page==='review'?'':state.pos[n])||'';
 if(id&&mode==='practice')state.pos[n]=id;
 save();render(true);
 if(page==='chapter'){
 const item=$('.tree-item.selected'),tree=$('.tree');
 if(item&&item.getBoundingClientRect().bottom>tree.getBoundingClientRect().bottom)tree.scrollTop+=item.getBoundingClientRect().bottom-tree.getBoundingClientRect().bottom+4;
 if(item&&item.getBoundingClientRect().top<tree.getBoundingClientRect().top)tree.scrollTop-=tree.getBoundingClientRect().top-item.getBoundingClientRect().top+4;
 }
}
function jump(id){
 if(activeExam()&&byId[id]?.n!==12)return;
 if(!activeExam()&&current()?.id!==id){FX.clear();Ear.play('next')}

 focusId=id;retry=page==='review';
 if(page==='exam')state.exam.pos=id;
 else if(page!=='review') state.pos[n]=id;
 save();render();if($('#question')?.getBoundingClientRect().top<70)$('#question').scrollIntoView()
}
function overview(){
 if(activeExam())return;
 showDialog('学习进度',button('archive','','备份 / 合并练习记录','sub','save')+`<p>同步作业已完成 ${count(book,'done')} / ${book.length} 题，已懂 ${count(book,'master')} 题。模拟卷单独计分。</p>${lessons.slice(1,12).map((d,i)=>{
 const qs=BANK[i+1];return button('to-practice',i+1,`<span>${pad(i+1)}　${d.short}</span><small>完成 ${count(qs,'done')}/${qs.length} · 已懂 ${count(qs,'master')}</small>`,'result spread')
 }).join('')}`)
}
function doSearch(query){
 if(activeExam())return;
 const s=query.trim().toLowerCase(),inc=v=>v.toLowerCase().includes(s);
 const chapters=lessons.slice(1,12).map((d,i)=>({...d,i:i+1})).filter(d=>inc([d.name,...d.lines.flat(),...d.form.flat()].join(' ')));
 const qs=s?all.filter(x=>inc([x.q,...(x.opts||[]),x.tip].join(' '))):[];
 $('#results').innerHTML=chapters.map(d=>button('chapter',d.i,'练习 '+pad(d.i)+' · '+d.name,'result','book')).join('')+qs.map(x=>button('open-q',x.id,`<span><small>${qTitle(x)} · 第 ${x.p} 页</small><br>${rich(x.q)}</span>`,'result excerpt')).join('')||'<p>没找到匹配的内容，换个关键词试试。</p>'
}
function exportMarks(){
 if(activeExam())return;
 const records=all.filter(x=>rec(x).wrong||rec(x).star).map(x=>({来源:qTitle(x),页码:x.p,题干:x.q,选项:x.opts,答案:x.a,解析:x.why,勘误:x.err,记录:rec(x)}));
 if(!records.length)return toast('暂无可导出的记录');
 const el=document.createElement('a');el.download='大学物理2-2_错题与收藏.json';
 el.href=URL.createObjectURL(new Blob([JSON.stringify(records,null,2)],{type:'application/json;charset=utf-8'}));el.click();setTimeout(()=>URL.revokeObjectURL(el.href),3000)
}

document.addEventListener('click',ev=>{
 const el=ev.target.closest('[data-act]'); if(!el)return;
 const {act,val:v}=el.dataset,i=+v,x=current(),d=x&&rec(x),e=state.exam;
 if(activeExam()&&Date.now()>=e.end){endExam(true);return}
 if(activeExam()){
  if(!timedActions.has(act))return;
  if(act==='zoom'&&(!x.fig||v!==x.fig))return;
  if(act==='end'&&!$('#dialog').open)return
 }else if(['end','submit','resume'].includes(act))return;
 if(!activeExam()&&act.startsWith('sound-')){Ear.action(act,v);return}
 if(!activeExam()&&(studyClicks(act,v)||tutorAction(act,v)||cramAction(act,v)||extraAction(act,v)))return;
 let effect=null;
 switch(act){
 case 'close':$('#dialog').close();return;
 case 'theme':{
 const root=document.documentElement;root.dataset.theme=root.dataset.theme==='dark'?'light':'dark';try{localStorage.setItem('physics-orbit.theme',root.dataset.theme)}catch{}bar();tick();return}
 case 'menu':menu(!document.body.classList.contains('showmenu'));return;
 case 'group':state.closed=state.closed.includes(i)?state.closed.filter(x=>x!==i):state.closed.concat(i);save();nav();return;
 case 'toggle-all':state.closed=state.closed.length?[]:[1,2,3,4];save();nav();return;
 case 'overview':menu(false);overview();return;
 case 'chapter':navigate('chapter',i);return;
 case 'tab':if(v==='practice'&&page==='labs'){navigate('chapter',chapterMap.indexOf(labId),'practice');return}navigate(n===12?'mock':'chapter',n,v);return;
 case 'to-practice':navigate(i===12?'mock':'chapter',i,'practice');return;
 case 'open-q':{const item=byId[v];navigate(item.n===12?'mock':'chapter',item.n,'practice',v);return}
 case 'review':filter='wrong';navigate('review');return;
 case 'mock':navigate(activeExam()?'exam':'mock');return;
 case 'sheet':navigate('sheet');return;
 case 'audit':auditSection='chapters';chosenChap=n;auditFilter='all';auditTerm='';navigate('audit');return;
 case 'reset-filter':auditSection='chapters';chosenChap=0;auditFilter='all';auditTerm='';render(true);return;
 case 'read-v3':try{readProgress(JSON.parse(localStorage.getItem('phy.2-2.v3')))}catch{showDialog('未找到可合并的 V3 练习记录','请先在原版备份练习，再选择 JSON 文件。'+button('archive','','返回导入','sub'))}return;
 case 'read-v2':try{readProgress(JSON.parse(localStorage.getItem('phy.2-2.v2')))}catch{showDialog('当前地址没有可合并的 V2 存档','在 V2 选择“全书掌握进度 → 备份 / 合并练习记录 → 备份练习”，再导入 JSON。'+button('archive','','返回导入','sub'))}return;
 case 'audit-view':auditSection=v;auditFilter='all';auditTerm='';render(true);return;
 case 'archive':menu(false);progressModal();return;
 case 'backup':exportProgress();return;
 case 'read-old':try{readProgress(JSON.parse(localStorage.getItem('phy.2-2.v1')))}catch{showDialog('未发现首版练习记录','可选择首版导出的错题与收藏 JSON。'+button('archive','','返回导入','sub'))}return;
 case 'merge-progress':commitProgress();return;
 case 'unallocated':[...document.querySelectorAll('.rubric')].find(panel=>{const q=byId[panel.dataset.id];return new Set(q.rubric.map(t=>t[2])).size>1&&awarded(q)<10&&!e.breakdown?.[q.id]})?.scrollIntoView();return;
 case 'anchor':$('#part'+v).scrollIntoView({behavior:'smooth'});return;
 case 'quiz':{
 const quiz=lessons[n].test;
 if(state.quiz[n]!==quiz[i+1])effect={ok:quiz[i+1]===quiz[3],chain:1,quiz:true};
 state.quiz[n]=quiz[i+1];break}
 case 'all-labs':stopMotion();chooseLab();return;
 case 'lab-list':labId=-1;navigate('labs',state.last);return;
 case 'lab-switch':$('#dialog').close();stopMotion();labId=i;visitLab(i);labInit(i);if(page==='chapter'&&chapterMap[n]===i){$('#labRoot').innerHTML=labPage();labUpdate();return}navigate('labs',state.last);return;
 case 'jump':jump(v);return;
 case 'next-undone':{
 const qs=list(),idx=qs.indexOf(x);
 const next=qs.slice(idx+1).concat(qs.slice(0,idx+1)).find(q=>!rec(q).done);
 if(next)jump(next.id);else toast('本组题已全部完成');return}
 case 'pick':
 if(page==='exam')e.answers[x.id]=v;
 else {
  const ok=!!accepted(x,v);
  const chain=FX.series(x.id,ok);
  mission().best=Math.max(mission().best,chain);
  effect={ok,chain,met:learn(x,ok)};
  Object.assign(edit(x),{a:v,done:true});retry=false;
  if(!ok){Object.assign(edit(x),{wrong:true,master:false});if(e?.autoWrong)delete e.autoWrong[x.id]}
 }
 break;
 case 'retry':FX.clear();retry=true;break;
 case 'star':edit(x).star=!d.star;Ear.play(rec(x).star?'star':'step');if(page==='review'&&!list().includes(x))retry=true;break;
 case 'reset-q':Object.assign(edit(x),{master:false,done:false,a:null});break;
 case 'done':case 'master':{
  const mastered=act==='master';
  const met=learn(x,mastered);
  if(met)effect={ok:true,chain:0,met:true};
  else if(!d.done||!!d.master!==mastered)Ear.play(mastered?'mark':'step');
  Object.assign(edit(x),{done:true,master:mastered});break;
 }
 case 'unwrong':if(e?.autoWrong)delete e.autoWrong[x.id];edit(x).wrong=false;if(page==='review'&&!list().includes(x))retry=true;toast('已移出错题本');break;
 case 'filter':filter=v;state.view.filter=v;focusId='';retry=true;break;
 case 'part':filterPart=i;break;
 case 'print':document.fonts.ready.then(()=>window.print());return;
 case 'export':exportMarks();return;
 case 'clear':ask('清空错题与收藏？','将清空所有错题标记和星标，保留答题记录、学习进度及模考成绩。','do-clear','','确认清空');return;
 case 'do-clear':$('#dialog').close();if(e)e.autoWrong={};Object.values(state.qs).forEach(d=>{d.star=false;d.wrong=false});break;
 case 'zoom':openDiagram(v);return;
 case 'mag-plus':case 'mag-minus':case 'mag-fit':scaleDiagram(act);return;
 case 'search':showDialog('搜索学习内容','<input id="searchbox" placeholder="输入关键词，如：高斯面、光电效应" autocomplete="off"><div id="results"></div>');doSearch('');$('#searchbox').focus();return;
 case 'start':if(e){ask('重新开始考试？','新试卷会替换上一次模考的答卷与成绩报告。','new-exam','','重新开始');return}
 case 'new-exam':state.exam={end:Date.now()+7200000,pos:paper[0].id,answers:{},grades:{}};navigate('exam');return;
 case 'resume':navigate('exam');return;
 case 'submit':{
 const left=paper.length-responseCount();
 ask('确认交卷？',(left?'还有 '+left+' 道题未在页面作答。':'全部题目已作答。')+'交卷后不能再修改试卷，主观题可对照纸质答卷自评。','end','','确认交卷');return}
 case 'end':endExam();return;
 case 'report':navigate('report');return;
 case 'subgrade':case 'grade':setScore(act,v);return;
 case 'top':window.scrollTo(0,0);return;
 default:return
 }
 save();render();
 if(effect)FX.reply(effect.ok,effect.chain,effect.met,effect.quiz);
 if(act==='pick'&&!activeExam())feedbackScroll();
});
document.addEventListener('input',ev=>{
 const el=ev.target;
 if(el.id==='searchbox')doSearch(el.value);
 if(el.id==='notes'){
 if(!el.isConnected)return;
 if(activeExam()&&Date.now()>=state.exam.end){endExam(true);return}
 const x=current();
 if(page==='exam'){
 state.exam.answers[x.id]=el.value;
 const filled=responseCount();
 $('#answered').textContent=filled+' / '+paper.length;
 $('[data-done]').textContent=filled;
 $('.qcells .here')?.classList.toggle('filled',!!el.value.trim())
 }else edit(x).note=el.value;
 save()
 }
});
addEventListener('popstate',ev=>{
 if(activeExam()||!ev.state?.orbit)return;
 const to=ev.state;
 if(to.page==='sprint'&&!state.quick)return;
 backNavigation=true;
 try{
  filter=to.filter||'all';
  if(to.page==='labs'){labId=to.labId??-1;if(labId>=0)labInit(labId)}
  navigate(to.page,to.n,to.tab);
 }finally{backNavigation=false}
});
document.addEventListener('keydown',ev=>{
 if(ev.key==='Escape')menu(false);
 if((ev.ctrlKey||ev.metaKey)&&ev.key.toLowerCase()==='k'){ev.preventDefault();if(!activeExam())$('.search')?.click()}
});
$('#dialog').addEventListener('click',ev=>{if(ev.target===$('#dialog')&&(ev.clientX<ev.target.getBoundingClientRect().left||ev.clientX>ev.target.getBoundingClientRect().right||ev.clientY<ev.target.getBoundingClientRect().top||ev.clientY>ev.target.getBoundingClientRect().bottom))ev.target.close()});
// If the browser shares this file's storage between tabs, follow this exam's
// transitions. No writing back here: a second tab must not restart the clock.
addEventListener('storage',ev=>{
 if(ev.key!==key||!ev.newValue)return;
 let latest;
 try{latest=JSON.parse(ev.newValue)}catch{return}
 const timed=latest?.exam&&!latest.exam.submitted;
 if(!timed&&!activeExam())return;
 if(!latest?.exam||!latest.exam.answers)return;
 const entering=timed&&!activeExam();
 state=latest;
 if(entering||!timed){
  stopMotion();
  menu(false);$('#dialog').close();$('#dialog').replaceChildren();$('#toast').textContent='';
  page=timed?'exam':'report';n=12;tab='lesson';focusId=state.exam.pos;render(true)
 }else if(activeExam()){
  // Preserve a local text cursor while updating score-independent progress.
  if(document.activeElement?.id==='notes'){
   const done=responseCount();$('[data-done]').textContent=done;
   $('#answered').textContent=done+' / '+paper.length;refreshObjective();tick()
  }else{focusId=state.exam.pos;render()}
 }
});
setInterval(tick,1000);
// A background tab may have its timer throttled. Recheck before accepting input on resume.
window.addEventListener('pageshow',tick);
window.addEventListener('focus',tick);
document.addEventListener('visibilitychange',()=>{if(!document.hidden)tick()});
const newRoute=!state.rush;
mission();
if(activeExam())navigate('exam');
else if(location.hash==='#quick')fastLink();
else if(location.hash==='#start')fromScratch();
else if(location.hash==='#rush'){history.replaceState(null,'',location.href.split('#')[0]);advancePlan()}
else if(newRoute)navigate('home',state.last);
else if(state.view&&['quicklook','intro','rush','chapter','report','mock','review','sheet','audit','sprint','progress','labs','route','home'].includes(state.view.page)){
 if(state.view.page==='review')filter=state.view.filter||'all';
 if(state.view.page==='labs'){labId=state.view.labId??-1;if(labId>=0)labInit(labId)}
 if(state.view.page==='route')routeOpen=lessons[state.last].part;
 navigate(state.view.page,state.view.n,state.view.tab)
}else navigate('home',state.last);
addEventListener('hashchange',()=>{if(location.hash==='#quick')fastLink();else if(location.hash==='#start')fromScratch();else if(location.hash==='#rush'&&!activeExam()) {history.replaceState(null,'',location.href.split('#')[0]);advancePlan()}});
