'use strict';
// These are all local, independent of authentication or network access.
Object.assign(paths,{
 play:'M7 4l12 8-12 8z',pause:'M8 5v14M16 5v14',home:'M3 10 12 2 21 10V20a1 1 0 0 1-1 1h-5v-7H9v7H4a1 1 0 0 1-1-1Z',
 fire:'M12 2C14 8 20 8 20 14a8 8 0 0 1-16 0c0-3 1-5 3-7 0 3 1 4 2 4 3-3 3-6 3-9z',
 medal:'M7 14l-2 8 7-3 7 3-2-8M19 9a7 7 0 1 1-14 0 7 7 0 0 1 14 0M9 9l2 2 4-4',
 cloud:'M7 19h10a5 5 0 0 0 1-10 7 7 0 0 0-13-1 6 6 0 0 0 2 11M9 13l2 2 4-4',
 tune:'M3 6h10m4 0h4M3 12h4m4 0h10M3 18h11m4 0h3M13 4v4m-6 2v4m10 2v4',
 shuffle:'M3 6h3c4 0 8 12 12 12h3M3 18h3c1.5 0 3-2 4-3m4-6q2-3 4-3h3M18 3l3 3-3 3m0 6 3 3-3 3',
 profile:'M17 8a5 5 0 1 1-10 0 5 5 0 0 1 10 0M3 21c1-9 17-9 18 0',
 map:'M3 5l6-2 6 2 6-2v16l-6 2-6-2-6 2zM9 3v16m6-14v16',
 note:'M5 4a2 2 0 012-2h12v20H7a2 2 0 01-2-2ZM3 8h4m-4 5h4m-4 5h4m4-10 5 5m0-5-5 5',
 spark:'M10 4q0 9 8 9-8 0-8 9 0-9-8-9 8 0 8-9ZM19 2v6m-3-3h6'
});
const art=(i,size=72)=>`<span aria-hidden="true" class="orb-art a${i}" style="--size:${size}px;--sx:${i%4*100/3}%;--sy:${i>3?'100%':'0%'}"></span>`;
const flame=(size=19)=>`<svg width="${size}" height="${size}" viewBox="0 0 24 24" aria-hidden="true"><path fill="#ff8037" d="M13 1c1 6-4 7-4 11-2-1-2-3-2-5C1 12 2 23 12 23c9 0 13-10 1-22Z"/><path fill="#ffd15d" d="M13 12c0 3-5 4-5 7a4 4 0 008 0c0-2-1-4-3-7"/></svg>`;
const titles={home:'学习主页',route:'章节学习',sprint:'五题闪练',labs:'互动实验室',progress:'学习足迹',audit:'题目复核',sheet:'公式速查',mock:'期末模考',review:'错题与收藏',report:'模考报告'};
let routeOpen=0;
const chapterMap=[null,0,7,8,1,2,9,3,4,10,5,6];
const qGroup=j=>parts[j].flatMap(k=>BANK[k]);
const localDay=(offset=0)=>{
 const d=new Date();d.setDate(d.getDate()+offset);
 return d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate())
};
const tally=(day=0)=>state.days?.[localDay(day)]||{ids:[],right:[],runs:0};
const today=()=>tally().ids.length;
const goal=()=>state.goal||5;
function streak(){
 let offset=today()?0:1,num=0;
 while(tally(-offset-num).ids.length&&num<5000)num++;
 return num
}
const amount=qs=>qs.filter(q=>rec(q).done).length;
function learn(x,ok){
 if(x.n===12||activeExam())return;
 const days=state.days??={};
 const d=days[localDay()]??={ids:[],right:[],runs:0};
 const fresh=!d.ids.includes(x.id);
 if(fresh)d.ids.push(x.id);
 if(ok&&!d.right.includes(x.id))d.right.push(x.id);
 const met=fresh&&today()===goal();
 if(met)celebrate('今日目标达成！')
 return met
}
function celebrate(msg){
 if(activeExam())return;
 const box=document.createElement('div');box.className='celebration';box.setAttribute('aria-hidden','true');
 box.innerHTML=range(26).map(i=>`<i style="--x:${Math.round(650*(Math.random()-.5))}px;--y:${Math.round(-115-180*Math.random())}px;--delay:${i*9}ms;--h:${[248,216,160,34,346][i%5]}"></i>`).join('');
 document.body.append(box);setTimeout(()=>box.remove(),1400);if(msg)toast(msg)
}
function nav(){
 const timed=activeExam();
 document.body.classList.toggle('timed',timed);
 $('#nav').hidden=timed;$('#dock').hidden=timed;
 if(timed){Ear.hush();$('#nav').replaceChildren();$('#dock').replaceChildren();return}
 const wrong=count(all,'wrong'),star=count(all,'star'),total=count(book,'master');
 const prev=$('.tree')?.scrollTop||0;
 const sel=page==='chapter'?tab==='lab'?'labs':'route':page==='review'?filter==='star'?'saved':'review':page==='report'?'mock':page;
 function navLink(act,t,icon,num){
  return button(act,'',`<span>${t}</span>${num==null?'':`<small>${num}</small>`}`,'navtool '+(sel===act?'selected':''),icon,sel===act?'aria-current="page"':'')
 }
 const groupHtml=parts.slice(1).map((chap,j)=>{
   const open=!state.closed.includes(j+1);
   return button('group',j+1,`<span><i class="partdot p${j+1}"></i>${groups[j]}</span>${ic(open?'down':'chev',14)}`,'folder','',`aria-expanded="${open}"`)+
   (open?chap.map(i=>button('chapter',i,`<span class="index">${pad(i)}</span>${lessons[i].short}`,'tree-item '+(n===i&&page==='chapter'?'selected':''))).join(''):'')
 }).join('');
 $('#nav').innerHTML=`<div class="brand">${button('home','','<img src="atom.svg" alt="" width="38"><b>物理自习室</b>','wordmark') }${tool('menu','收起菜单','close')}</div>
 <div class="tree">${navLink('home','学习主页','home')}${navLink('route','章节学习','book')}${navLink('sprint','五题闪练','zap')}${navLink('labs','互动实验','flask')}${navLink('mock','期末模考','exam')}
 <div class="navcaption">学习工具</div>
 ${navLink('review','错题本','note',wrong)}${navLink('saved','我的收藏','star',star)}${navLink('sheet','公式速查','formula')}${navLink('progress','学习足迹','chart')}${navLink('audit','题目复核','flag')}
 <div class="navcaption">章节目录${tool('toggle-all',state.closed.length?'展开全部':'收起全部','layers')}</div>
 ${groupHtml}</div>
 <div class="navfoot"><button data-act="overview" class="bookprogress"><span class="row spread"><strong>全书掌握度</strong><b>${percent(total,book.length)}%</b></span>${meter(total,book.length)}<small>${total} / ${book.length} 题已懂</small></button>
 ${button('archive','',canSave?'备份与恢复':'存储不可用 · 请备份','sync-btn','cloud')}</div>`;
 $('.tree').scrollTop=prev;
 $('#dock').innerHTML=[['home','首页','home'],['route','章节','book'],['sprint','闪练','zap'],['labs','实验','flask'],['progress','我的','profile']].map(([id,t,i])=>button(id,'',ic(i,21)+'<span>'+t+'</span>',sel===id?'chosen':'')).join('')
}
function bar(){
 if(activeExam()){$('#bar').innerHTML=examBar();return}
 const title=page==='chapter'?button('route','','章节学习','crumb')+ic('chev',14)+'<strong>练习 '+pad(n)+'</strong>':page==='review'?filter==='star'?'我的收藏':filter==='wrong'?'错题本':titles.review:titles[page];
 $('#bar').innerHTML=`${tool('menu','打开目录','menu')}<div class="breadcrumb">${title}${page==='home'?'<span class="course">大学物理 · 2-2</span>':''}</div>
 <div class="barend">
 ${button('search','','<span>搜索知识点、题目</span><kbd>Ctrl K</kbd>','search','search','aria-label="搜索知识点和题目"')}
 ${button('progress','',flame(21)+`<span>${streak()} 天</span>`,'streak','','title="连续学习天数"')}
 ${Ear.controls()}
 ${tool('theme','切换深浅模式',document.documentElement.dataset.theme==='dark'?'sun':'moon')}
 ${button('progress','','','avatar','','aria-label="我的学习足迹" title="学习足迹"')}
 </div>`
}
function ring(p,inside,big=false){
 return `<span class="ring ${big?'big-ring':''}"><svg viewBox="0 0 120 120" aria-hidden="true"><defs><linearGradient id="inkring" x2="1" y2=".6"><stop stop-color="#806cfb"/><stop offset="1" stop-color="#435efa"/></linearGradient></defs>
 <circle cx="60" cy="60" r="52" pathLength="100" stroke="var(--track)"/><circle cx="60" cy="60" r="52" stroke="url(#inkring)" pathLength="100" stroke-linecap="round" stroke-dasharray="${Math.min(100,p)} 100" transform="rotate(-90 60 60)"/></svg><span>${inside}</span></span>`
}
function startAt(){
 const i=state.last||1,qs=BANK[i];
 if(state.next?.n===i&&state.next.tab==='practice'){
  const here=byId[state.pos[i]];
  if(here&&!rec(here).done)return {i,id:here.id,tab:'practice'};
  const next=qs.find(x=>!rec(x).done);
  if(next)return {i,id:next.id,tab:'practice'}
 }
 if(amount(qs)===qs.length){
  const j=range(11).map(k=>1+(k+i)%11).find(j=>amount(BANK[j])<BANK[j].length);
  if(j)return {i:j,tab:'lesson'}
 }
 return {i,tab:state.next?.n===i?state.next.tab:'lesson'}
}
function welcome(){
 const {i,tab:resume}=startAt(),l=lessons[i],qs=BANK[i],done=amount(qs);
 const text=state.next?.n===i?({practice:'继续刷题',lesson:'继续学习',lab:'继续实验'})[resume]:'开始学习';
 return `<section class="welcome"><div class="starfield"></div><div class="glints" aria-hidden="true"><i></i><i></i><i></i></div><div class="welcome-text">
 <div class="kicker"><span>${ic('book',15)} 练习 ${pad(i)}</span>第${partsZh[l.part]}篇 · ${groups[l.part-1]}</div>
 <h1>${l.name}</h1><div class="row hero-stats"><span>${ic('time',16)}5 分钟先导课</span><i></i><span>${ic('pen',16)}${done?done+' / ':''}${qs.length} 道习题</span></div>
 <div class="row hero-actions">${goButton('resume-study','',text)}${button(resume==='practice'?'chapter':'to-practice',i,resume==='practice'?'看讲义':'直接刷题','secondary',resume==='practice'?'book':'pen')}</div>
 </div></section>`
}
function shortcuts(){
 const live=state.quick&&!state.quick.ended;
 return `<div class="shortcuts">${[['sprint',live?'继续闪练':'五题闪练',live?'还剩 '+(state.quick.ids.length-state.quick.cursor)+' 题':'3 分钟热身','golden'],['labs','互动实验','11 个可操作实验','iris'],['mock','期末模考','120 分钟 · 100 分','jade']].map(([id,t,sub,cl],i)=>button(id,'',`${art(i)}<span><b>${t}</b><small>${sub}</small></span>${ic('chev',18)}`,'shortcut '+cl)).join('')}</div>`
}
function courseRow(j){
 const l=lessons[j],qs=BANK[j],done=amount(qs);
 return `<div class="course-row"><div class="stepno">${done===qs.length?ic('check',15):pad(j)}</div><div class="grow">${button('chapter',j,l.name,'course-name')}<small>第 ${l.pages} 页　·　已完成 ${done}/${qs.length}</small></div><div class="row">${button('lesson-lab',j,'','icon-btn','flask','aria-label="打开实验" title="打开实验"')}${button('to-practice',j,'刷题','sub')}</div></div>`
}
function pathCard(detail=false){
 return `<section class="card pathcard ${detail?'detail-path':''}"><div class="pane-title"><h2>学习路线</h2>${detail?button('expand','','全部'+(routeOpen===-1?'收起':'展开'),'text'):button('route','','全部章节'+ic('chev',15),'text')}</div>
 ${groups.map((t,i)=>{
 const qs=qGroup(i+1),done=amount(qs),open=routeOpen===-1||routeOpen===i+1;
 return `<div class="track-item">${button('fold',i+1,`${art(i+4,54)}<span class="track-text"><strong>第${partsZh[i+1]}篇　${t}</strong><small>${parts[i+1].length} 个章节　·　${qs.length} 道习题</small></span><span class="track-rating">${meter(done,qs.length)}<small>${percent(done,qs.length)}%</small></span>${ic(open?'down':'chev',18)}`,'track','',`aria-expanded="${open}"`)}
 ${open?`<div class="track-more">${parts[i+1].map(courseRow).join('')}</div>`:''}</div>`
 }).join('')}</section>`
}
function goalCard(){
 const done=today(),cap=goal();
 return `<section class="card goals"><div class="pane-title"><h2>今日目标</h2>${button('goal','','调整'+ic('tune',15),'text')}</div>
 <div class="goal-body">${ring(done/cap*100,art(3,64))}
 <div><div class="goal-score"><b>${done}</b> / ${cap} 题</div><small>${done>=cap?'今日目标已达成！':done?'再做 '+(cap-done)+' 题就达标':'完成练习点亮今天'}</small></div></div>
 <div class="daybands">${range(7).map(i=>{const v=tally(i-6),d=new Date(localDay(i-6)+'T12:00:00');return `<span class="${i===6?'now':''}" title="${localDay(i-6)} · ${v.ids.length} 题"><small>${i===6?'今':'日一二三四五六'[d.getDay()]}</small><span class="${v.ids.length>=cap?'pass':v.ids.length?'studied':''}">${v.ids.length>=cap?ic('check',15):d.getDate()}</span></span>`}).join('')}</div>
 ${goButton(done>=cap?'progress':'sprint','',done>=cap?'查看学习足迹':'开始五题闪练','sub full')}</section>`
}
function homePage(){
 return `<div class="home stack">${welcome()}${shortcuts()}<div class="home-grid">${pathCard()}<aside class="stack">${goalCard()}</aside></div></div>`
}
function routePage(){
 return `<div class="home-grid"><div>${pathCard(true)}</div><aside class="stack">${goalCard()}<section class="card padded"><h3>作业进度</h3><p>已完成 ${amount(book)} / ${book.length} 题</p>${meter(amount(book),book.length)}<p>${button('overview','','查看各章掌握度','text','chart')}</p></section></aside></div>`
}
function goalModal(){
 showDialog('设置每日目标',`<p>每天完成多少道同步习题？同一天重做同一题只算一次，模拟卷不计入。</p><div class="choicebar">${[3,5,10,15,20,30].map(v=>button('set-goal',v,v+' 题',v===goal()?'selected':'')).join('')}</div>`)
}
function progressPage(){
 const week=range(7).map(i=>tally(i-6).ids.length),best=Math.max(1,...week,goal());
 const completed=count(book,'master'),stats=[['已懂',completed+' / 213'],['已完成',amount(book)+' 题'],['连续学习',streak()+' 天'],['闪练满分',(state.perfect||0)+' 次']];
 return `<div class="stack"><div class="home-grid"><section class="card padded activity"><div class="pane-title"><h2>最近 7 天</h2>${button('archive','','备份与恢复','text','cloud')}</div><div class="activity-chart">${week.map((val,i)=>`<div><b>${val}</b><div style="height:${Math.max(3,val/best*104)}px"></div><small>${i===6?'今天':localDay(i-6).slice(5).replace('-','/')}</small></div>`).join('')}</div><div class="stat-four">${stats.map(([t,v])=>`<div><small>${t}</small><strong>${v}</strong></div>`).join('')}</div></section>${goalCard()}</div>
 <section class="card padded"><div class="pane-title"><h2>学习徽章</h2><small>完成任务自动点亮</small></div><div class="awards">${[[3,'启航','完成第 1 题',amount(book)>0],[0,'一气呵成','闪练全对 5 题',state.perfect>0],[1,'实验达人','探索 4 个实验',(state.visited||[]).length>=4],[7,'学有所成','掌握 50 题',completed>=50]].map(([i,t,u,on])=>`<div class="${on?'won':'locked'}">${art(i,67)}<div><b>${t}</b><small>${u}</small></div></div>`).join('')}</div></section>
 <section class="card padded"><div class="pane-title"><h2>全书进度</h2>${button('overview','','各章统计','text','chart')}</div>
 <div class="masterplot">${book.map(q=>button('open-q',q.id,'',rec(q).master?'solid':rec(q).wrong?'danger':rec(q).done?'filled':'','',`title="${qTitle(q)}" aria-label="${qTitle(q)}"`)).join('')}</div><div class="legend"><span>未学</span><span>已完成</span><span>错题</span><span>已懂</span></div></section>
 <div class="choicebar">${button('review','','错题本','sub','note')}${button('saved','','我的收藏','sub','star')}${button('archive','','备份与恢复','sub','cloud')}</div></div>`
}
