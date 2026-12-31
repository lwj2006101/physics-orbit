'use strict';
// Every unit starts with a picture, a worked example and an ungraded rehearsal.
// No study or exam answers are changed by the rehearsal.
const walkthroughs=[
 {
  concept:'电场是什么？',
  plain:'电荷分正（＋）和负（−）。带电的大球会在周围产生**电场**。看小正电荷受力的方向，就知道电场指向哪边。',
  switches:['放一颗正电荷','换成负电荷'],
  see:['两个正号相互排斥，小球被推向右。点一下「换成负电荷」，看看哪支箭头变了。','换成负电荷，异号相吸，小球被拉向左。**电场仍然向右**，变的是小球的受力。'],
  worked:'怎样知道电场有多强？',
  example:'在同一个位置，看**每份正电荷受多少力**。这里每份是 1 库仑，力的单位叫牛。',
  rows:[['放 1 份','受力 3 牛','3 ÷ 1 = 3'],['放 2 份','受力 6 牛','6 ÷ 2 = 3']],
  takeaway:'放 1 份受 3 牛，放 2 份受 6 牛。**3 ÷ 1 和 6 ÷ 2 都是 3**，换了小球，场强没变。',
  notation:raw`$F$ 是力（牛），$q_0$ 是用来测量的电荷量（库仑）。$E$ 是场强（牛/库仑）。这里用正电荷测量，假设它不改变原来的电场。`,
  equation:raw`E=\frac{F}{q_0}=\frac{6}{2}=3\ \mathrm{N/C}`,
  ask:'3 份正电荷，一共受到 9 牛的力。每份受多少力？',
  choices:['3 牛','9 牛','27 牛'],answer:0,
  show:'想象把 9 颗糖分给 3 个人，每人得到 3 颗。这里也是一样：**9 ÷ 3 = 3 牛**。9 牛是总共的力，3 牛才是每份的力。',
  bridge:'接下来原题里说的“试探电荷”，就是刚才放进去的小球。“比值”就是把两个数相除的结果。'
 },
 {
  concept:'两边都推，会怎样？',
  plain:'把两块均匀带等量正电的无限大薄板想成两台向外吹风的风扇。板的两侧都有电场，方向都**背离平板**。',
  switches:['看两板中间','看右边外侧'],
  see:['左板向右推，右板向左推。两股力一样大，互相抵消。','在两板右边，两个箭头都指向右，所以要把大小加起来。'],
  worked:'画两支箭头再相加',
  example:'先把右边规定为正方向。假设每块板在这里产生的场强大小都是 4 牛/库仑。',
  rows:[['两板之间','右 4、左 4','4 − 4 = 0'],['两板右侧','右 4、右 4','4 + 4 = 8']],
  takeaway:'相反方向做减法，相同方向做加法。合起来等于零，不代表每一块板都没有作用。',
  notation:'同样的道理可以用在带电球面上：整球的作用为零，不等于其中一小片的作用为零。',
  ask:'两个人一左一右，各用 5 牛的力拉你。合起来的力多大？',choices:['10 牛','0 牛'],answer:1,
  show:'向右记作 +5，向左就是 −5。**5 − 5 = 0**。两个拉力都存在，但它们相互抵消。',
  bridge:'看题目问的是“单独一个”的作用，还是“全部加起来”的作用。'
 },
 {
  concept:'磁场线穿过一个球',
  plain:'磁场线是用来画出磁场方向的线。把它想成一条没有断头的绳子：穿进一个封闭的球以后，还得穿出去。',
  switches:['只看一条线','再加两条线'],
  see:['左边进一条，右边出一条。净穿出量为零。','进三条、出三条，净穿出量还是零。线多了，球里的磁场也不是零。'],
  worked:'磁通量就是这笔进出账',
  example:'把每条线想成代表相同大小的磁通量。向外记正，向内记负。这里说的“闭合面”指像气球一样包住一块空间的面。',
  rows:[['进一条','记 −1','出一条 +1'],['进三条','记 −3','出三条 +3']],
  takeaway:'对一个闭合面，净磁通量为零。它没有告诉你某一点磁场的大小。',
  notation:'遇到“沿着一圈走”的题则是另一个问题：要看有多少电流穿过这一圈。',
  ask:'球面上有 4 条等量的磁场线穿入，还有几条穿出？',choices:['0 条','4 条','8 条'],answer:1,
  show:'不把磁场线当成会在球里消失的东西。进 4 条就出 4 条，**4 − 4 = 0**。',
  bridge:'分清“净穿出量为零”和“磁场本身为零”。'
 },
 {
  concept:'发电靠的是变化',
  plain:'把线圈想成一个框，穿过框的磁场有多少，叫**磁通量**。它改变时，会产生推动电荷的作用，叫感应电动势。',
  switches:['保持不变','让它增加'],
  see:['一秒前后穿过的量都是 5，没有变化，就没有感应电动势。','一秒内从 2 增到 5。线圈会出现感应电动势，闭合的导电回路里就能有电流。'],
  worked:'比较每秒变了多少',
  example:'只绕一圈的线圈，磁通量均匀增加。用末值减去初值，再除以时间，算出每秒增加多少。',
  rows:[['1 秒内','从 2 到 5','变化率 3'],['3 秒内','从 2 到 5','变化率 1']],
  takeaway:'变化量相同，花的时间越短，感应电动势越大。',
  notation:'“变化率”就是每秒变化多少。磁通量用韦伯计，1 韦伯每秒对应单匝线圈 1 伏。',
  ask:'一个线圈里的磁通量一直保持 100 韦伯，感应电动势多大？',choices:['0 伏','100 伏'],answer:0,
  show:'前后都是 100，**100 − 100 = 0**。原来的数再大，只要没有变化，就没有感应电动势。',
  bridge:'看到“磁通量”和“磁通量变化率”，注意后面三个字。'
 },
 {
  concept:'光也可以一份一份地看',
  plain:'可以把光想成一份份能量，每一份对应一个光子。波长就是相邻两个波峰之间的距离。对真空里的光，**波长越短，单个光子的能量越大**。',
  switches:['短波长','长波长'],
  see:['两座波峰靠得近。这种光的单个光子能量较高。','波峰之间的距离变成两倍，单个光子的能量变成一半。'],
  worked:'先练习反着变化',
  example:'用一个简单的除法模拟：假设分子固定为 12。分母是波长，结果代表光子能量。这里用相对数值，不是真实单位。',
  rows:[['波长 2','12 ÷ 2','能量 6'],['波长 4','12 ÷ 4','能量 3']],
  takeaway:'如果光子把一部分能量让给电子，自己剩下的能量变少，波长就变长。',
  equation:raw`E=\frac{hc}{\lambda}`,notation:raw`$E$ 表示光子能量；$h$ 和 $c$ 是常数；$\lambda$ 读作“拉姆达”，表示波长。`,
  ask:'光子碰撞后失去一部分能量，波长会怎样？',choices:['变短','不变','变长'],answer:2,
  show:'能量在等号左边，波长在右边的分母上。**能量变小，波长就变长**。',
  bridge:'这是康普顿散射题里最常用的判断。'
 },
 {
  concept:'简答题先学会读图',
  plain:'横轴表示施加的磁场强度，纵轴表示材料里的磁感应强度。先认虚线：它代表真空。比较时从横轴同一个位置往上看。',
  switches:['看虚线上方','看虚线下方'],
  see:['同样的外场，这种材料让磁场略微增强。它叫顺磁质。','同样的外场，这种材料让磁场略微减弱。它叫抗磁质。'],
  worked:'把结论和理由写在同一句',
  example:'不需要先背整段文字。先写“它是什么”，再写“从图上哪里看出来”。',
  rows:[['直线更陡','比真空强','顺磁质'],['直线更缓','比真空弱','抗磁质']],
  takeaway:'另有一条先迅速上升、后来逐渐变平的曲线，在本题中对应铁磁质。',
  notation:'写法示例：“b 是顺磁质。因为它的斜率略大于代表真空的虚线。”',
  ask:'同一横坐标下，一条直线略低于真空虚线，应该怎么写？',choices:['顺磁质，磁场增强','抗磁质，磁场减弱'],answer:1,
  show:'虚线代表无材料时的情况。**在下方就是变弱**，因此选抗磁质。',
  bridge:'接下来的简答题可以先口头讲一遍，再对照分点答案。'
 },
 {
  concept:'接地，就把电势看成零',
  plain:'电势像高度，电压是高度差。把中间的 A 板想成山顶，左右两块板都接地，就像两条下山路都通到同一个海平面。',
  switches:['看短的一侧','看长的一侧'],
  see:['两边落差相同。左边路程短，坡更陡，对应电场更强。','右边路程长，同样的落差摊在更长的距离上，电场更弱。'],
  worked:'用 12 伏练一次除法',
  example:'平行板之间近似是均匀的电场。这里用好算的示例：A 比地面高 12 伏，左右间距分别是 2 厘米、4 厘米。',
  rows:[['左边 2 厘米','12 ÷ 2','6 伏/厘米'],['右边 4 厘米','12 ÷ 4','3 伏/厘米']],
  takeaway:'电压相同，距离缩短一半，场强变成两倍。反过来说，场强乘间距，就是同一个电压。',
  equation:raw`U=Ed`,notation:raw`$U$ 是电压，$E$ 是场强大小，$d$ 是板间距离。正式代数值时把长度换成米。`,
  ask:'左右两边的电压一样，哪一边的电场更强？',choices:['间距更小的一边','间距更大的一边','一样强'],answer:0,
  show:'同样是 12 伏，除以 2 得 6，除以 4 得 3。**分母越小，算出来越大**。',
  bridge:'看到“两外板接地”，就先把两边的电压写成相等。接着看原题怎么列第二个式子。'
 }
];
function teachingArt(i,alt){
 const c='#5d58e9',blue='#3281ec',hot='#ef7451',sea='#089b88',ink='currentColor';
 const label=(x,y,t,col=ink,sz=14)=>`<text x="${x}" y="${y}" font-size="${sz}" fill="${col}" font-weight="600" text-anchor="middle">${t}</text>`;
 const line=(x,y,X,Y,color,w=2,dash='')=>`<path d="M${x} ${y}L${X} ${Y}" fill="none" stroke-width="${w}" stroke-linecap="round" stroke="${color}" stroke-dasharray="${dash}"/>`;
 const arrow=(x,y,X,Y,color,w=3)=>line(x,y,X,Y,color,w)+`<path d="M0 0L-10 -5L-8 0L-10 5Z" fill="${color}" transform="translate(${X} ${Y}) rotate(${Math.atan2(Y-y,X-x)*180/Math.PI})"/>`;
 const ball=(x,y,r,col,sign)=>`<g transform="translate(${x} ${y})"><circle r="${r+7}" fill="${col}" opacity=".12"/><circle r="${r}" fill="${col}"/><circle r="${r}" fill="url(#ball-shine)"/>${line(-r*.41,0,r*.41,0,'white',3.1)}${sign?line(0,-r*.41,0,r*.41,'white',3.1):''}</g>`;
 const plate=(x,sign)=>line(x,29,x,127,sign?hot:blue,7)+range(4).map(j=>label(x-12,46+j*24,sign?'+':'−',sign?hot:blue,16)).join('');
 let g='';
 if(i===0){
  g=ball(50,78,28,hot,true)+label(50,136,'固定的大球')+label(187,136,alt?'小负电荷':'小正电荷')+
  arrow(148,28,223,28,c,2.6)+label(186,17,'电场向右',c,13)+
  `<g class="force-arrow">${arrow(187,78,alt?111:266,78,sea,4)}${label(alt?122:251,61,alt?'拉向左':'推向右',sea,13)}</g>`+
  ball(187,78,17,alt?blue:hot,!alt);
 }else if(i===1){
  g=plate(58,true)+plate(176,true)+label(58,151,'左板')+label(176,151,'右板');
  const x=alt?233:117;
  g+=arrow(x,56,x+43,56,c)+arrow(x,96,x+(alt?43:-43),96,sea)+label(x,128,alt?'相加':'抵消');
 }else if(i===2){
  g=`<circle cx="150" cy="80" r="61" fill="#5980fa15" stroke="${c}" stroke-width="2" stroke-dasharray="5 4"/>`+
   (alt?[51,80,109]:[80]).map(y=>arrow(42,y,255,y,blue)).join('')+label(47,32,'穿入',sea)+label(253,32,'穿出',sea)+label(150,159,'封闭球面',c,12)
 }else if(i===3){
  g=[alt?2:5,5].map((num,j)=>{
   const x=68+164*j;
   return `<circle cx="${x}" cy="81" r="48" fill="#5b7cff12" stroke="${c}" stroke-width="4"/>`+
    range(num).map(t=>`<circle cx="${x+(t===4?0:(t%2?19:-19))}" cy="${81+(t===4?0:t>1?18:-18)}" r="5" fill="${blue}"/>`).join('')+label(x,153,(j?'现在：':'一秒前：')+num)
  }).join('')+arrow(133,80,167,80,c)
 }else if(i===4){
  const len=alt?120:60;
  g=line(28,89,272,89,'#9aa4bb',1)+`<path d="${range(241).map(j=>(j?'L':'M')+(30+j)+' '+(89-34*Math.cos(2*Math.PI*j/len))).join('')}" stroke="${c}" stroke-width="3" fill="none"/>`+
   arrow(30+len/2,36,30+len,36,hot)+arrow(30+len/2,36,30,36,hot)+label(30+len/2,23,'波长',hot)+label(150,150,alt?'波长更长，能量更低':'波长更短，能量更高')
 }else if(i===5){
  g=arrow(43,130,273,130,ink,1.6)+arrow(43,130,43,13,ink,1.6)+line(43,130,254,53,'#939ab3',2,'5 4')+label(264,47,'真空',ink,12)+
   line(43,130,243,alt?94:21,alt?sea:c,3)+label(231,alt?114:14,alt?'抗磁质':'顺磁质',alt?sea:c)+label(155,155,'外加磁场强度',ink,12)+label(26,27,'B')
 }else{
  g=line(40,127,265,127,'#9da9c4',1.5,'4 4')+line(40,127,113,33,alt?'#b1bad4':hot,4)+line(113,33,265,127,alt?hot:'#b1bad4',4)+
   label(113,20,'A 板 · 12 伏',c)+label(44,149,'左板 · 0 伏')+label(254,149,'右板 · 0 伏')+label(alt?207:70,88,alt?'缓':'陡',ink)
 }
 return `<svg class="tutor-art" viewBox="0 0 300 166" role="img" aria-label="${esc(walkthroughs[i].concept)}"><defs><radialGradient id="ball-shine" cx="28%" cy="18%" r="89%"><stop stop-color="white" stop-opacity=".55"/><stop offset=".56" stop-color="white" stop-opacity="0"/><stop offset="1" stop-color="#24116e" stop-opacity=".23"/></radialGradient></defs>${g}</svg>`
}
function unitFor(id){
 return stages.findIndex(row=>row.slice(4).flat().some(key=>id===(typeof key==='number'?'12-'+key:key)))
}
function tutorStart(unit,first=false){
 if(activeExam()||!walkthroughs[unit])return;
 state.tutor={unit,first,step:0,alt:false,answer:null};
 navigate('intro',state.last)
}
function tutorPage(){
 const t=state.tutor,u=walkthroughs[t.unit],a=t.answer,correct=a===u.answer;
 let content;
 if(t.step===0)content=`<h1>${u.concept}</h1><p class="tutor-copy">${rich(u.plain)}</p>
 <div class="tutor-figure">${teachingArt(t.unit,t.alt)}<div class="tutor-toggle">${u.switches.map((s,i)=>button('show-me',i,s,i===+t.alt?'selected':'','',`aria-pressed="${i===+t.alt}"`)).join('')}</div></div>
 <div class="tutor-lesson" aria-live="polite">${ic('bulb')}<span>${rich(u.see[+t.alt])}</span></div>`;
 if(t.step===1)content=`<h1>${u.worked}</h1><p class="tutor-copy">${rich(u.example)}</p>
 ${miniModel(t.unit,t.dial,'intro')}
 <div class="tutor-lesson">${ic('bulb')}<span>${rich(u.takeaway)}</span></div>
 <details class="tutor-extra"><summary>${u.equation?'对照公式和符号':'再看一遍例子'}</summary>
 <div class="example-chart">${u.rows.map(row=>`<div>${row.map((s,i)=>`<span>${i===1?ic('right',15):''}${s}</span>`).join('')}</div>`).join('')}</div>
 ${u.equation?`<div class="equation">${formula(u.equation,true)}</div>`:''}<p class="tutor-dict">${rich(u.notation)}</p></details>`;
 if(t.step===2)content=`<h1>一起试一次</h1><p class="tutor-copy">${u.ask}</p>
 <div class="options">${u.choices.map((s,i)=>button('tiny-pick',i,`<span class="letter">${i+1}</span><span>${s}</span>${i===a&&correct?ic('check'):''}`,'option '+(i===a?correct?'correct my-pick':'incorrect my-pick':a===-1&&i===u.answer?'correct':''))).join('')}</div>
 ${a==null?'<small>可以直接看示范，选错也不会进错题本。</small>':`<div role="status" class="quick-feedback ${correct?'win':a===-1?'example':'miss'}"><h3>${ic(correct?'check':'bulb')}${correct?'对，就是这样！':'我们一起看一遍'}</h3>${rich(u.show)}</div><p class="tutor-dict">${rich(u.bridge)}</p>`}`;
 return `<section class="tutor-container">
 <div class="row spread tutor-nav">${button('home','','回首页','text','prev')}<span>第 ${t.unit+1} 关 · 不计分</span></div>
 <article class="card qcard tutor-card">
 <div class="step-strip" aria-label="选择学习步骤">${['看图','看例子','试一次'].map((v,i)=>`<div class="${t.step===i?'here':t.step>i?'past':''}">${button('tutor-step',i,`<i>${t.step>i?ic('check',14):i+1}</i>${v}`,'','',t.step===i?'aria-current="step"':'')}</div>`).join('')}</div>
 <section class="mini-frame">${content}</section>
 <div class="tutor-foot">${!t.step?button('finish-tutor','','跳过讲解','text'):button('prev-tutor','','上一步','text','prev')}
 ${t.step<2?goButton('next-tutor','',t.step===0?'看个例子':'我来试试'):a==null?button('show-answer','','先看示范','primary','book'):goButton('finish-tutor','',t.first||t.unit===0&&mission().run?.ids[mission().run.cursor]==='1-0'?'带我做第一题':'去做原题')}</div>
 </article></section>`
}
function tutorAction(act,v){
 if(activeExam())return false;
 if(act==='from-zero'){tutorStart(0,true);return true}
 if(act==='explain-unit'){tutorStart(+v);return true}
 if(page!=='intro')return false;
 const t=state.tutor;
 if(!t)return false;
 const u=walkthroughs[t.unit];
 switch(act){
 case 'show-me':{
  if(+v===+t.alt)return true;
  t.alt=+v===1;Ear.play('mode','lab');save();render();
  const arrow=$('.force-arrow'),art=$('.tutor-art');
  if(FX.motion()){
   if(arrow)arrow.animate([{opacity:.15,transform:'translateX('+(t.alt?15:-15)+'px)'},{opacity:1,transform:'none'}],{duration:300,easing:'ease-out'});
   else art.animate([{opacity:.55},{opacity:1}],{duration:210})
  }
  $('.tutor-toggle .selected').focus({preventScroll:true});
  return true
 }
 case 'tutor-step':t.step=+v;Ear.play('step');break;
 case 'next-tutor':t.step=Math.min(2,t.step+1);Ear.play('next');break;
 case 'prev-tutor':t.step=Math.max(0,t.step-1);Ear.play('next');break;
 case 'show-answer':t.answer=-1;Ear.play('step');break;
 case 'tiny-pick':{
  if(t.answer===+v)return true;
  t.answer=+v;save();render();FX.reply(+v===u.answer);feedbackScroll();return true
 }
 case 'finish-tutor':{
  const s=mission();s.introduced??=[];
  if(!s.introduced.includes(t.unit))s.introduced.push(t.unit);
  state.tutor=null;
  if(t.first){
   s.solo=false;
   const g=levels()[0];
   if(s.run&&!s.run.finished&&(s.run.index!==0||s.run.cursor||s.run.picked)&&!s.paused){s.paused=s.run;s.run=null}
   beginLevel(0,g.ids)
  }else if(s.run){navigate('rush',state.last);FX.enter()}
  else beginLevel(t.unit);
  return true
 }
 default:return false;
 }
 save();render(['tutor-step','next-tutor','prev-tutor'].includes(act));
 if(act!=='show-answer'&&FX.motion())$('.mini-frame')?.animate([{opacity:.45,transform:'translateY(5px)'},{opacity:1,transform:'none'}],{duration:200});
 if(act==='show-answer')feedbackScroll();
 return true
}
function fromScratch(){
 if(activeExam())return;
 history.replaceState(null,'',location.href.split('#')[0]);tutorStart(0,true)
}
// Rephrase the task before explaining its solution. IDs match the source, not route order.
const inPlainWords={
 '1-0':'“试探电荷”就是测量用的小球，“比值”就是相除。换个小球，力除以电量的结果会变吗？',
 '1-8':'题目说小球受力一定和电场同向，却没有说小球带正电还是负电。换成负电荷还能成立吗？',
 '1-9':'想象大球中心有个正电荷，球面左右两边各放一个小正电荷。它们受到的推力大小相等，方向也一样吗？',
 '1-10':'两个小球，分别受到大推力和小推力。能只凭这一点就认定第一个位置的电场更强吗？',
 '1-12':'“高斯面”是想象出来的封闭外壳。里面没有电荷，外面的电荷还能影响壳上各处吗？',
 '2-0':'电只分布在球壳上。题目要你分开判断里面一点的坡度（场强大小）和高度（电势）。',
 '2-9':'把“电势为零”理解成海拔为零，把“场强为零”理解成地面水平。这两件事一定同时发生吗？',
 '3-6':'把金属和大地用导线连起来，它就一定一丁点儿净电荷也没有了吗？',
 '3-8':'金属里的自由电荷已经停止定向移动。它内部和表面各处的电势是不是一样高？',
 '5-2':'电流从一个点分成两路，分别绕过两个半圆。两路在中心的作用会增强还是抵消？',
 '6-1':'像算收支一样，封闭的球面上，穿出的磁通减去穿入的磁通是多少？',
 '6-7':'沿一圈算出来的总和是零，能不能由此断言沿途每一点的磁场也都是零？',
 '8-6':'磁场只在一小块区域里变化。它产生的电场能延伸到这块区域以外吗？',
 '8-9':'铜环断了一个口子。把磁铁插进去时，推动电荷的作用和绕圈流动的电流，会一起消失吗？',
 '9-1':'看电流图的每一段是上升、下降还是不变，再把它翻译成另一张表示电动势的图。',
 '9-3':'电流从 2 安降到 0，只花了十六分之一秒。先算每秒减多少，再算线圈产生的电动势。',
 '10-3':'“红限”就是刚好能让电子从金属里跑出来的最长光波。这个门槛由什么决定？',
 '10-8':'题目给了一个带电粒子绕圈的半径。先用这个半径找到它的动量，再求跟它对应的波长。',
 '11-3':'四个量子数就像电子的四项地址信息。哪一组每一项都在允许范围里？',
 '11-6':'电子要跨过一道能量门槛才能导电。半导体和绝缘体，哪种材料的门槛更低？',
 '12-0':'“面元”就是球壳上特别小的一块。别算整个球壳，只问这一小块在球里有没有产生电场。',
 '12-1':'两块板都带正电。分别站在最左边、两板中间、最右边，看看小正电荷会被往哪边推，再选图。',
 '12-2':'带负电的物体靠近金属，金属又接上地线。现在电子会往地里走，还是从地里来？',
 '12-3':'同一个正方形框，两种接线方法。分别判断每条边的电流在中心产生的磁场是互相加强还是抵消。',
 '12-4':'在圈外多放一根通电导线，问两件事：沿整圈的总和会不会变？圆周上指定一点的磁场会不会变？',
 '12-5':'棒越跑越快，右边线圈的电流随之改变。顺着图上的接线，判断左边电容器 M 板带什么电、带电量怎样变。',
 '12-6':'把一个小正电荷沿着一条闭合的路送回原点。哪种电场有可能在这一圈里对它总共做了非零的功？',
 '12-7':'两根线里的电流不变，只把它们拉得更远。磁场储存的能量会怎么变？',
 '12-8':'把题目给的位置代进函数，算出一个数。题目要的是概率密度，不是这个数本身。',
 '12-9':'每一行都是一套电子的编号。先看第二个数有没有小于第一个，再检查第三、第四个数的范围。',
 '12-10':'金属达到静电平衡后，哪怕旁边又放了带电物体，紧贴光滑表面的电场还会垂直于表面吗？',
 '12-11':'一个球把电荷均匀分在整个球体里，另一个只分在外壳上。电量、半径都一样，储存的能量就相等吗？',
 '12-12':'公式里的积分号是在算进出总账。磁场线穿进一个封闭的球，还要不要穿出来？',
 '12-13':'一个运动电荷受到的磁力，和整根通电导线受到的磁力，是两种完全不同的作用吗？',
 '12-14':'线圈里穿过了多少磁场线，和它每秒变化多少，到底哪个决定了感应电动势的大小？',
 '12-15':'导体在运动时可以发电。能不能由此推断，是磁力直接给单个电荷增加了动能？',
 '12-16':'常温下，半导体里的电子能不能靠热运动跨过较小的能量门槛，参与导电？',
 '12-17':'一份光撞上一个电子，把一些能量交给它。这份光剩下的能量更少了，波长会变长吗？',
 '12-18':'微观粒子遇到一道按经典力学翻不过去的能量墙。墙有一定厚度，粒子有没有机会出现在另一边？',
 '12-19':'前半句说激光靠什么产生，后半句说只有两个能级能否实现普通激光放大。两句都成立才能选“对”。',
 '12-20':'金属球里挖了两个球形空洞，各放一个电荷在正中心。先看洞里的两个电荷受什么力，再看远处的第三个。',
 '12-21':'三种材料对应三条线。先找那条越往右越平的曲线，再看另外两条直线比虚线更陡还是更缓。',
 '12-22':'磁铁用相同方式分别插进铜环和木环。把穿过的磁通、推动电荷的作用和电场分开比较，不要只看能不能导电。',
 '12-23':'已知一份红外光的波长。先求它有多少能量，再由能量求动量和等效质量。',
 '12-24':'两块外板都接地。中间带正电的板会让两边各出现多少负电荷？中间这块板的电势有多高？',
 '12-25':'把转动的带电棒切成许多很短的小段。每小段都绕轴转圈，把这些小电流环的作用加起来。',
 '12-26':'导线本身在磁场以外，但里面的磁场正在变化。要算沿着这根导线推动电荷的作用有多大、朝哪边。',
 '12-27':'分开做两件事：光照金属后，跑出来最快的电子有多快？飞行子弹对应的波长和速率的不确定度是多少？'
};
function teachThis(x,problem){
 if(activeExam())return;
 const [name]=crashTip(x.id),objectiveQuestion=objective(x);
 const choice=problem.type==='t'?problem.a:problem.opts['ABCDEF'.indexOf(problem.a)];
 const plain=inPlainWords[x.id];
 const start=objectiveQuestion?x.tip:launchPads[x.idx-20][3];
 showDialog('我来做一遍',`<div class="walkthrough">
 <small>${qTitle(x)} · 只看示范，不算答错</small>
 <h3>① 这题在问什么？</h3><p>${rich(plain||x.q)}</p>
 ${plain?`<details class="show-original"><summary>对照原题</summary><p>${rich(x.q)}</p></details>`:''}${x.fig?`<img class="worked-fig" src="${figSrc(x.fig)}" alt="本题示意图">`:''}
 <h3>② ${name}</h3><div class="walk-steps">${stepsFor(x.id).map((s,j)=>`<div><i>${j+1}</i><span>${rich(s)}</span></div>`).join('')}</div>
 ${x.id==='1-8'?teachingArt(0,true):''}
 ${!objectiveQuestion?`<p><b>先做这一步：</b>${rich(problem.prompt)}</p>`:''}
 <div class="demo-result"><strong>${objectiveQuestion?'这题选':'第一步选'} ${esc(problem.a)}${problem.type==='t'?'':' · '+rich(choice)}</strong><div>${rich(start)}</div></div>
 <h3>③ ${objectiveQuestion?'为什么是这个答案？':'试卷上怎么写？'}</h3>
 ${x.id==='1-0'?teachingArt(0,false):''}
 <div class="why">${rich(x.why)}</div>
 ${x.solFig?`<img class="worked-fig" src="${figSrc(x.solFig)}" alt="解答配图">`:''}
 ${x.err?`<p class="err">${rich(x.err)}</p>`:''}
 </div><div class="demo-end">${goButton('close','','合上示范，我来做一遍','primary full')}</div>`,'demo-dialog');
 $('#dialog').scrollTop=0;layoutEquations()
}
