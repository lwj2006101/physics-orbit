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
const titles={quicklook:'考前速记',intro:'从零开始',home:'考前冲刺',rush:'冲刺带练',route:'章节学习',sprint:'五题闪练',labs:'互动实验室',progress:'考前复盘',audit:'题目复核',sheet:'公式速查',mock:'期末模考',review:'错题与收藏',report:'模考报告'};
let routeOpen=0;
const chapterMap=[null,0,7,8,1,2,9,3,4,10,5,6];
const qGroup=j=>parts[j].flatMap(k=>BANK[k]);
const amount=qs=>qs.filter(q=>rec(q).done).length;
function learn(x,ok){
 if(!ok||x.n===12||activeExam())return false;
 const qs=BANK[x.n];
 return !rec(x).done&&amount(qs)===qs.length-1
}
function nav(){
 const timed=activeExam();
 document.body.classList.toggle('timed',timed);
 $('#nav').hidden=timed;$('#dock').hidden=timed;
 if(timed){FX.clear();Ear.hush();$('#nav').replaceChildren();$('#dock').replaceChildren();return}
 const wrong=count(all,'wrong'),star=count(all,'star'),total=count(book,'master');
 const prev=$('.tree')?.scrollTop||0;
 const sel=page==='intro'?'from-zero':page==='rush'?'home':page==='chapter'?tab==='lab'?'labs':'route':page==='review'?filter==='star'?'saved':'review':page==='report'?'mock':page;
 function navLink(act,t,icon,num){
  return button(act,'',`<span>${t}</span>${num==null?'':`<small>${num}</small>`}`,'navtool '+(sel===act?'selected':''),icon,sel===act?'aria-current="page"':'')
 }
 const groupHtml=parts.slice(1).map((chap,j)=>{
   const open=!state.closed.includes(j+1);
   return button('group',j+1,`<span><i class="partdot p${j+1}"></i>${groups[j]}</span>${ic(open?'down':'chev',14)}`,'folder','',`aria-expanded="${open}"`)+
   (open?chap.map(i=>button('chapter',i,`<span class="index">${pad(i)}</span>${lessons[i].short}`,'tree-item '+(n===i&&page==='chapter'?'selected':''))).join(''):'')
 }).join('');
 $('#nav').innerHTML=`<div class="brand">${button('home','','<img src="atom.svg" alt="" width="38"><b>物理自习室</b>','wordmark') }${tool('menu','收起菜单','close')}</div>
 <div class="tree">${navLink('home','考前冲刺','home')}${navLink('from-zero','从零开始','bulb')}${navLink('quicklook','考前速记','spark')}${navLink('route','章节学习','book')}${navLink('sprint','五题闪练','zap')}${navLink('labs','互动实验','flask')}${navLink('mock','期末模考','exam')}
 <div class="navcaption">学习工具</div>
 ${navLink('review','历史错题','note',wrong)}${navLink('saved','我的收藏','star',star)}${navLink('sheet','公式速查','formula')}${navLink('progress','考前复盘','chart')}${navLink('audit','题目复核','flag')}
 <div class="navcaption">章节目录${tool('toggle-all',state.closed.length?'展开全部':'收起全部','layers')}</div>
 ${groupHtml}</div>
 <div class="navfoot"><button data-act="overview" class="bookprogress"><span class="row spread"><strong>手动标记已懂</strong><b>${percent(total,book.length)}%</b></span>${meter(total,book.length)}<small>${total} / ${book.length} 题已懂</small></button>
 ${button('archive','',canSave?'备份与恢复':'存储不可用 · 请备份','sync-btn','cloud')}</div>`;
 $('.tree').scrollTop=prev;
 $('#dock').innerHTML=[['home','冲刺','home'],['route','章节','book'],['quicklook','速记','spark'],['labs','实验','flask'],['progress','复盘','profile']].map(([id,t,i])=>button(id,'',ic(i,21)+'<span>'+t+'</span>',sel===id?'chosen':'')).join('')
}
function bar(){
 if(activeExam()){$('#bar').innerHTML=examBar();return}
 const title=page==='chapter'?button('route','','章节学习','crumb')+ic('chev',14)+'<strong>练习 '+pad(n)+'</strong>':page==='review'?filter==='star'?'我的收藏':filter==='wrong'?'错题本':titles.review:titles[page];
 $('#bar').innerHTML=`${tool('menu','打开目录','menu')}<div class="breadcrumb">${title}${page==='home'?'<span class="course">大学物理 · 2-2</span>':''}</div>
 <div class="barend">
 ${button('search','','<span>搜索知识点、题目</span><kbd>Ctrl K</kbd>','search','search','aria-label="搜索知识点和题目"')}
 ${button('progress','',flame(21)+`<span>最高连对 ${mission().best}</span>`,'streak','','title="刷题最高连对"')}
 ${Ear.controls()}
 ${tool('theme','切换深浅模式',document.documentElement.dataset.theme==='dark'?'sun':'moon')}
 ${button('progress','','','avatar','','aria-label="我的考前复盘" title="考前复盘"')}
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
function routePage(){
 return `<div class="home-grid"><div>${pathCard(true)}</div><aside class="stack">${missionCard()}<section class="card padded"><h3>作业进度</h3><p>已完成 ${amount(book)} / ${book.length} 题</p>${meter(amount(book),book.length)}<p>${button('overview','','查看各章掌握度','text','chart')}</p></section></aside></div>`
}
