'use strict';
const allRecords = new Map();
for (const r of [...evidence.original31,...evidence.extra11,...further,...evidence.mock28]) allRecords.set(r.id,r);
let auditSection='chapters', chosenChap=1, auditFilter='all', auditTerm='';
function subset(){
 const rows=auditSection==='chapters'?Array.from(allRecords.values()).filter(r=>!chosenChap||byId[r.id].n===chosenChap):evidence[auditSection].slice();
 return rows.filter(r=>{
  const x=byId[r.id];
  if(auditFilter==='figure'&&!x.fig || auditFilter==='check'&&!r.checks?.length || auditFilter==='err'&&!x.err || auditFilter==='onlyNew'&&!Object.hasOwn(r,'checks'))return false;
  if(['m','c','s','t'].includes(auditFilter)&&x.type!==auditFilter)return false;
  const t=auditTerm.trim().toLowerCase();
  if(!t)return true;
  const pg=t.match(/^p\.?\s*(\d+)$/);
  if(pg)return r.p.split('、').some(seg=>{const [a,b=a]=seg.split('–').map(Number);return +pg[1]>=a&&+pg[1]<=b});
  return [r.title,r.kind,r.original,r.result,r.proof,r.boundary,x.q,x.tip,...x.opts||[]].join(' ').toLowerCase().replace(/\s/g,'').includes(t.replace(/\s/g,''))
 }).sort((a,b)=>byId[a.id].n-byId[b.id].n||byId[a.id].idx-byId[b.id].idx)
}
function auditPage(){
 if(activeExam())return '';
 const full=auditSection==='chapters';
 const options=[['all','全部题型'],['c','选择题'],['t','判断题'],['s','简答题'],['m','计算题'],['figure','带图题'],['err','勘误与条件'],['check','有数值验算'],['onlyNew','分章补充复核']];
 return `<div class="heading"><h1>内容复核</h1>${pill('213 道同步练习 · 28 道模拟题')}</div>
 <section class="card padded"><h2>${ic('book')}查原卷，核思路</h2>
 <p>按原题顺序对照答案、推理与适用条件。241 道题都能追溯到原卷。卷面答案和严谨解释分开保留。</p>
 <div class="choicebar">${[['chapters','逐章查题'],['mock28','模考评分 28'],['original31','原注记 31'],['extra11','首轮抽查 11']].map(([v,t])=>button('audit-view',v,t,v===auditSection?'selected':'')).join('')}</div>
 <div class="finders">
 ${full?`<label>范围<select id="auditChapter"><option value="0" ${chosenChap===0?'selected':''}>全书与模拟卷</option>${lessons.slice(1).map((l,i)=>`<option value="${i+1}" ${chosenChap===i+1?'selected':''}>${i===11?'期末模拟':pad(i+1)+' · '+l.short}</option>`).join('')}</select></label>`:''}
 <label>筛选<select id="auditType">${options.filter(([v])=>full||!['onlyNew','check'].includes(v)).map(([v,t])=>`<option value="${v}" ${auditFilter===v?'selected':''}>${t}</option>`).join('')}</select></label>
 <label>题号、页码或关键词<input type="search" id="auditQuery" value="${esc(auditTerm)}" placeholder="例如：P.11、木环、转棒"></label></div>
 <div class="auditnote">${auditSection==='mock28'||chosenChap===12&&full?'模拟卷按 P.75 的客观题键计分。木环第（2）问有争议，P.77 的 5+5 为本站建议。':'标注包括题号、量纲、模型和多解说明，不代表每项都是错误。数值验算中的示例参数不是题目新增条件。'}</div></section>
 <div id="matches">${drawRecords()}</div>`
}
function drawRecords(){
 if(activeExam())return '';
 const rows=subset();
 return `<div class="row spread match-count"><strong>找到 ${rows.length} 道题</strong>${button('reset-filter','','查全书','text','reset')}</div>
 <div class="stack audit-list">${rows.map(r=>{
  const x=byId[r.id],fresh=Object.hasOwn(r,'checks');
  return `<section class="card padded evidence-row" data-id="${r.id}"><div class="row spread"><h3>${esc(r.title)}</h3>${pill('P.'+esc(r.p))}</div>
  <p class="muted">${x.n===12&&auditSection!=='original31'?'分值：'+r.kind:r.kind}　·　${fresh?'分章核对':'已复核'}</p>
  <details><summary>查看题干与配图</summary><div class="stem">${rich(x.q)}${figure(x.fig)}${x.opts?x.opts.map((s,j)=>'<div>'+'ABCDEF'[j]+'　'+rich(s)+'</div>').join(''):''}</div></details>
  ${record(r)}${goButton('open-q',r.id,'打开对应练习','text')}</section>`
 }).join('')||'<section class="card padded">当前范围内没有符合条件的题。可以点“查全书”重新选择。</section>'}</div>`
}
function record(r){
 const rows=[['原卷',r.original],['验算',r.proof],['结论',r.result],['边界',r.boundary]];
 return `<dl class="checkpoints">${rows.map(([key,val])=>`<div><dt>${key}</dt><dd>${esc(val)}</dd></div>`).join('')}</dl>${r.checks?.length?`<details class="verifyNums"><summary>数值复算 · ${r.checks.length} 项</summary><div>取题设数据或下列示例参数。数值是检验结果，并非新增题设。${r.checks.map(t=>`<p>${esc(t.item)}<br><b>${esc(Number(t.computed.toPrecision(7)))} ${esc(t.unit)}</b></p>`).join('')}</div></details>`:''}`
}
function evidenceBox(x){
 if(activeExam())return '';
 const r=allRecords.get(x.id);
 return r?`<details class="proof"><summary>复核依据与适用边界 · P.${r.p}</summary>${record(r)}</details>`:''
}
document.addEventListener('input',ev=>{
 const el=ev.target;
 if(el.id==='auditQuery')auditTerm=el.value;
 else if(el.id==='auditChapter')chosenChap=+el.value;
 else if(el.id==='auditType')auditFilter=el.value;
 else return;
 $('#matches').innerHTML=drawRecords()
});

function accepted(x,choice){
 return choice===x.a || (x.n!==12 && x.accept?.includes(choice))
}
function weakByChapter(){
 const sums={}; const add=(i,d)=>{if(d)sums[i]=(sums[i]||0)+d};
 for(const x of paper){
  const a=awarded(x);if(a==null||a===points[x.type])continue;
  const split=state.exam.breakdown?.[x.id];
  if(split&&split.every(v=>v!==null)&&x.rubric)x.rubric.forEach(([,m,ch],i)=>add(ch,m-split[i]));
  else if(x.rubric&&new Set(x.rubric.map(v=>v[2])).size>1)add('mixed',points[x.type]-a);
  else add(x.ch,points[x.type]-a)
 }
 return sums
}
function weakLink(id,num){
 return id==='mixed'?button('unallocated','',`综合题待细分 −${num} 分`,'sub'):button('chapter',id,lessons[id].short+' −'+num+' 分','sub')
}
function gradePanel(x){
 const e=state.exam,split=e.breakdown?.[x.id],total=e.grades[x.id];
 const warn=x.id==='12-22'?'原答称木环无感生电动势，与闭合路径定义冲突。请先核对解析，再评这 2 分。':x.id==='12-26'?'第 77 页没有分项分数，本站仅建议 5+5。':'';
 return `<div class="rubric" data-id="${x.id}">
 <div class="row spread"><h3>分项自评</h3>${pill((total??'待评')+' / '+points[x.type]+' 分')}</div>
 ${warn?`<p class="err">${warn}</p>`:''}
 <p class="muted">逐项选择得分，全部评完后计入总分。也可直接选择整题得分，替代分项记录。</p>
 ${x.rubric.map(([name,max,ch],i)=>`<div class="rubrow"><span>${esc(name)} <small>· 练习 ${pad(ch)}</small></span><div class="choicebar">${range(max+1).map(v=>button('subgrade',x.id+':'+i+':'+v,v,split?.[i]===v?'selected':'','',`aria-label="${name} 得 ${v} 分" aria-pressed="${split?.[i]===v}"`)).join('')}</div></div>`).join('')}
 <div class="choicebar grade"><b>整题</b>${range(points[x.type]+1).map(v=>button('grade',x.id+':'+v,v,total===v?'selected':'')).join('')}</div></div>`
}
function setScore(action,token){
 const [id,j,val]=token.split(':'),x=byId[id],e=state.exam;
 if(!e?.submitted||!x?.rubric||page!=='report')return;
 const max=points[x.type];
 e.breakdown??={};e.autoWrong??={};
 if(action==='subgrade'){
  if(!Number.isInteger(+j)||!Number.isInteger(+val)||+val<0||+val>x.rubric[j]?.[1]||!x.rubric[j])return;
  const marks=e.breakdown[id]??=Array(x.rubric.length).fill(null);
  marks[j]=+val;
  if(marks.every(Number.isInteger))e.grades[id]=marks.reduce((a,b)=>a+b,0);
  else delete e.grades[id];
 }else{
  if(!Number.isInteger(+j)||+j<0||+j>max)return;
  delete e.breakdown[id];e.grades[id]=+j;
 }
 if(e.grades[id]<max){
  if(!rec(x).wrong){edit(x).wrong=true;e.autoWrong[id]=true}
 }else if(e.autoWrong[id]){
  edit(x).wrong=false;delete e.autoWrong[id]
 }
 save();nav();$('#stats').innerHTML=stats();$('.rubric[data-id="'+id+'"]').outerHTML=gradePanel(x)
}
function exportProgress(){
 if(activeExam())return;
 const link=document.createElement('a');link.download='物理自习室-练习备份.json';
 link.href=URL.createObjectURL(new Blob([JSON.stringify({format:'physics-orbit-v4',state:{qs:state.qs,days:state.days,visited:state.visited,perfect:state.perfect||0,crash:{minutes:mission().minutes,cleared:mission().cleared,misses:mission().misses,assisted:mission().assisted||[],drafts:mission().drafts||{},best:mission().best}}},null,2)],{type:'application/json;charset=utf-8'}));
 link.click();setTimeout(()=>URL.revokeObjectURL(link.href),2000);
}
let extraProgress=null,pendingProgress=null,selectionId=0;
const isRow=data=>data!=null&&typeof data==='object'&&!Array.isArray(data);
function safeRecord(x,record){
 if(!isRow(record))return null;
 const r={};
 for(const k of ['star','wrong','done','master'])if(typeof record[k]==='boolean')r[k]=record[k];
 if(typeof record.note==='string'&&record.note.trim())r.note=record.note;
 if(objective(x)&&(x.type==='t'?['对','错']:[...'ABCDEF'].slice(0,x.opts.length)).includes(record.a)){
  r.a=record.a;
 }
 if(r.master||r.a)r.done=true;
 return Object.values(r).some(Boolean)?r:null
}
function combine(x,local,foreign){
 const z={...local};
 const valid=safeRecord(x,local)||{};
 if(!valid.a&&foreign.a)z.a=foreign.a;
 if(!valid.note&&foreign.note)z.note=foreign.note;
 for(const k of ['star','wrong','done','master'])if(foreign[k]===true)z[k]=true;
 if(z.master||z.a)z.done=true;
 return z
}
function readProgress(raw){
 if(activeExam())return;
 pendingProgress=null;
 if(isRow(raw)&&Object.hasOwn(raw,'format')&&!['physics-2-2-v2','physics-2-2-v3','physics-2-2-v3.1','physics-2-2-v3.2','physics-2-2-v3.3','physics-2-2-v3.4-rc1','physics-orbit-v4'].includes(raw.format))throw Error('未知版本');
 const incoming=raw?.format?raw.state:raw;
 const qs={};let skip=0,duplicate=0,noteConflicts=0,choiceConflicts=0;
 function add(x,obj){
  const r=x&&safeRecord(x,obj);
  if(!r){skip++;return}
  const d=qs[x.id]||{};
  if(qs[x.id])duplicate++;
  if(d.note&&r.note&&d.note!==r.note)noteConflicts++;
  if(d.a&&r.a&&d.a!==r.a)choiceConflicts++;
  qs[x.id]=combine(x,d,r)
 }
 if(Array.isArray(incoming)){
  for(const row of incoming){
   const item=all.find(q=>qTitle(q)===row?.来源&&q.p===row.页码);
   add(item,row?.记录)
  }
 }else if(isRow(incoming?.qs)){
  for(const [id,obj] of Object.entries(incoming.qs))add(Object.hasOwn(byId,id)?byId[id]:null,obj)
 }else throw Error('不是本课程的进度文件');
 const size=Object.keys(qs).length;
 extraProgress=null;
 if(raw.format==='physics-orbit-v4'){
  const details={days:{},visited:[],perfect:0};
  if(isRow(incoming.days)){
   for(const [day,log] of Object.entries(incoming.days)){
    if(!/^\d{4}-\d\d-\d\d$/.test(day)||!Array.isArray(log?.ids))continue;
    const ids=[...new Set(log.ids.filter(id=>typeof id==='string'&&Object.hasOwn(byId,id)&&byId[id].n<12))];
    if(ids.length)details.days[day]={ids,right:Array.isArray(log.right)?log.right.filter(id=>ids.includes(id)):[],runs:Number.isSafeInteger(log.runs)?log.runs:0}
   }
  }
  if(Array.isArray(incoming.visited))details.visited=incoming.visited.filter(i=>Number.isInteger(i)&&i>=0&&i<=10);
  if(Number.isSafeInteger(incoming.perfect)&&incoming.perfect>0)details.perfect=incoming.perfect;
  if(isRow(incoming.crash)){
   const allowed=new Set(stages.flatMap(g=>g.slice(4).flat()).map(i=>typeof i==='number'?'12-'+i:i));
   const valid=ids=>Array.isArray(ids)?ids.filter(id=>allowed.has(id)):[];
   const drafts=Object.fromEntries(Object.entries(isRow(incoming.crash.drafts)?incoming.crash.drafts:{}).filter(([id,v])=>allowed.has(id)&&!objective(byId[id])&&typeof v==='string'&&v.trim()));
   details.crash={drafts,minutes:budgets.includes(incoming.crash.minutes)?incoming.crash.minutes:90,cleared:valid(incoming.crash.cleared),misses:valid(incoming.crash.misses),assisted:valid(incoming.crash.assisted),best:Number.isSafeInteger(incoming.crash.best)?incoming.crash.best:0};
  }
  extraProgress=details;
 }
 if(!size&&!Object.keys(extraProgress?.crash?.drafts||{}).length&&!extraProgress?.crash?.cleared.length&&!extraProgress?.crash?.misses.length&&!extraProgress?.visited.length&&!Object.keys(extraProgress?.days||{}).length)throw Error('没有可合并的练习记录');
 for(const [id,r] of Object.entries(qs)){
  const local=safeRecord(byId[id],state.qs[id])||{};
  if(local.note&&r.note&&local.note!==r.note)noteConflicts++;
  if(local.a&&r.a&&local.a!==r.a)choiceConflicts++;
 }
 pendingProgress=qs;
 const counts=`跳过无效或未知记录 ${skip} 条，合并重复记录 ${duplicate} 条。不同笔记 ${noteConflicts} 处，不同选项 ${choiceConflicts} 处。`;
 ask('合并 '+size+' 道练习记录？',counts+'<br>标记和冲刺进度合并去重；本机非空笔记和已选答案优先，空位从备份补齐。同一文件内优先保留第一条有效笔记和选择。不会覆盖模考试卷、计时或成绩。','merge-progress','','合并记录')
}
function commitProgress(){
 if(activeExam())return;
 if(!pendingProgress)return;
 const next={...state,qs:{...state.qs}};
 if(state.exam?.autoWrong)next.exam={...state.exam,autoWrong:{...state.exam.autoWrong}};
 for(const [id,r] of Object.entries(pendingProgress)){
  next.qs[id]=combine(byId[id],state.qs[id]||{},r);
  // A wrong mark that is independently present in an imported exercise file no longer
  // belongs exclusively to the self-grade: correcting that grade must not remove it.
  if(r.wrong&&next.exam?.autoWrong)delete next.exam.autoWrong[id]
 }
 if(extraProgress){
  const details=extraProgress;
  next.days={...state.days};
  for(const [day,d] of Object.entries(details.days)){
   const prev=state.days[day]||{ids:[],right:[],runs:0};
   next.days[day]={ids:[...new Set([...prev.ids,...d.ids])],right:[...new Set([...prev.right,...d.right])],runs:Math.max(prev.runs,d.runs)}
  }
  next.visited=[...new Set([...(state.visited||[]),...details.visited])];
  next.perfect=Math.max(state.perfect||0,details.perfect);
  if(details.crash){
   const here=mission(), incoming=details.crash;
   const touched=new Set([...here.cleared,...here.misses]);
   const cleared=[...new Set([...here.cleared,...incoming.cleared.filter(id=>!touched.has(id))])];
   const misses=[...new Set([...here.misses,...incoming.misses.filter(id=>!touched.has(id)&&!cleared.includes(id))])];
   const assisted=[...new Set([...(here.assisted||[]),...incoming.assisted.filter(id=>!touched.has(id))])].filter(id=>cleared.includes(id));
   next.rush={...here,drafts:{...incoming.drafts,...here.drafts},assisted,minutes:touched.size||here.run?here.minutes:incoming.minutes,cleared,misses,best:Math.max(here.best,incoming.best)};
  }
  extraProgress=null;
 }
 try{localStorage.setItem(key,JSON.stringify(next))}
 catch{
  pendingProgress=null;
  showDialog('未能保存，合并已取消','原有记录没有改变。请保留备份文件，检查浏览器存储权限或空间后再导入。'+button('archive','','返回导入','sub'));return
 }
 state=next;canSave=true;pendingProgress=null;$('#dialog').close();menu(false);render();toast('已合并练习记录，原文件未修改。')
}
function progressModal(){
 pendingProgress=null;
 showDialog('备份与恢复',`<p>记录只保存在当前浏览器。换设备或从旧版搬过来，先下载备份，再在这里选择文件。练习、错题、笔记、草稿和本版冲刺进度可以合并；带学步数、未结束的练习和模考试卷留在原处。</p>
 <div class="row" style="margin:10px 0 16px">${button('backup','','下载练习备份','primary full','export')}</div>
 <label>导入 本版或 V2–V3.4 练习备份或错题 JSON<input id="loadProgress" type="file" accept=".json,application/json"></label>
 <p class="muted">查看合并预览后再确认。手机上可通过“文件”打开下载目录。旧版错题导出只含曾标记的题。</p>
 <details><summary>读取旧版记录</summary><div>仅访问当前页面可见的旧版存储。不同文件通常互不可见，优先使用 JSON 文件。<div class="choicebar">${button('read-v3','','读取 V3','sub')}${button('read-v2','','读取 V2','sub')}${button('read-old','','读取首版','sub')}</div></div></details>`)
}
document.addEventListener('change',async ev=>{
 if(ev.target.id!=='loadProgress')return;
 const picker=ev.target,file=picker.files[0],id=++selectionId;
 if(!file)return;
 try{
  if(file.size>8e6)throw Error('size');
  const text=await file.text();
  if(id!==selectionId||!picker.isConnected||!$('#dialog').open)return;
  readProgress(JSON.parse(text.replace(/^\uFEFF/,'')))
 }catch{
  if(id!==selectionId||!picker.isConnected||!$('#dialog').open)return;
  pendingProgress=null;
  showDialog('没有有效记录','请使用本课程的练习 JSON 备份（8 MB 以内）。原记录未修改。'+button('archive','','返回导入','sub'))
 }
})
