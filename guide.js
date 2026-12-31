'use strict';
// Learner-facing language, deliberately local to each question.
const pocket={
 试探电荷:'拿来测电场的一颗带电小球。它要足够小，不影响原来的电场。',
 场强:'电场强度，写成 E。静止的小正电荷每库仑受到多少电场力，就表示这里的场有多强。',
 比值:'把前一个数除以后一个数。例如 6 和 2 的比值是 3。',
 方向:'箭头的长短表示大小，箭头朝哪边表示方向。两个箭头都一样长、指向也相同，才代表同一个矢量。',
 正负电荷:'带电有正、负两种。同种电荷互相排斥，异种电荷互相吸引。电子带负电。',
 点电荷:'当物体的大小不重要时，把它看成只占一个点的电荷。',
 高斯面:'为了计算方便，想象出来的封闭表面，像扎好口的气球皮。它不一定是实体。',
 电势:'想成电学的“高度”。每库仑正电荷对应的电势能，单位为伏。电势差就是电压。',
 接地:'用导体接通大地。把大地的电势定为 0 伏，电子可以沿导线流动。',
 导体:'内部有可以自由移动的电荷。比如金属里有自由电子。',
 静电平衡:'在静电问题里，自由电荷已经重新排好位置，不再成群定向移动。',
 面元:'把曲面切成许多极小的片，取其中一小片，面积记作 dS。',
 面电荷密度:'每平方米表面上有多少电荷，常用希腊字母 σ 表示。',
 磁感应强度:'用 B 表示，是有大小、有方向的量，用来描述磁场，单位是特斯拉。',
 电流:'每秒通过一个截面的净电荷量。1 安培就是每秒通过 1 库仑。',
 磁通量:'可以理解成磁场穿过一个面的净量。穿入和穿出的方向不同，符号相反。',
 环流:'沿着一圈走，把磁场顺着路的分量乘以每小段长度后相加，反向的要减掉。',
 积分:'把许多很小的部分加起来。看到积分号先问自己：在加什么？沿哪里加？',
 感应电动势:'磁通量变化时，绕线圈一周推动电荷的作用。用伏衡量，并不是以牛为单位的力。',
 变化率:'每单位时间变化了多少。均匀变化时，用末值减初值，再除以用时。',
 自感:'线圈里的电流变化，会反过来在线圈自身产生阻碍这种变化的电动势。自感系数用 L 表示。',
 做功:'力沿物体位移方向有分量，就可能传递能量。力始终垂直速度时不做功。',
 光子:'光和物质交换能量时，可以把光看成一份一份的，每一份对应一个光子。',
 波长:'相邻两个波峰之间的距离，写作 λ，读“拉姆达”。1 纳米等于十亿分之一米。',
 动量:'描述运动状态的量。普通低速物体的动量大小等于质量乘速率，光子的动量大小等于能量除以光速。',
 逸出功:'让电子从金属表面脱离所需的最少能量。',
 量子数:'用来描述电子状态的一组编号。要逐个检查它们的取值范围。',
 概率密度:'描述粒子在某处附近出现的可能性有多密集。要算一段范围的概率，需要在这段范围内做积分。',
 波函数:'描述微观粒子状态的函数，常记作 Ψ。它的模平方给出位置概率密度。',
 禁带:'材料里电子不能取的一段能量范围。可以把它想成从低能带到高能带之间的台阶。',
 势垒:'对粒子来说像一道有高度、有宽度的能量墙。',
 能级:'微观系统可以具有的某个能量值，像楼梯中允许站立的一级。',
 斜率:'横坐标每增加一单位，纵坐标增加多少。向上倾斜的直线越陡，正斜率越大。',
 磁介质:'放进磁场后会被磁化的材料。看题图时，用真空虚线作为参照。',
 电容器:'两块彼此绝缘的导体可以分别储存等量异号电荷。电压越大，同一电容器储存的电荷量越大。',
 磁矩:'描述电流环磁性强弱和方向。单匝平面电流环的磁矩大小等于电流乘面积。',
 电荷守恒:'电荷可以转移，但孤立系统的正负电荷代数和不变。',
 不确定度:'反映物理量结果的分散程度。位置和动量的不确定度不能同时任意小。'
};
const termsById={
 '1-0':'试探电荷 场强 比值','1-8':'正负电荷 场强 方向','1-9':'点电荷 方向','1-10':'场强 点电荷','1-12':'高斯面 场强',
 '2-0':'电势 场强','2-9':'电势 场强','3-6':'接地 导体','3-8':'静电平衡 电势','5-2':'电流 磁感应强度',
 '6-1':'高斯面 磁通量','6-7':'环流 积分','8-6':'感应电动势 磁通量','8-9':'感应电动势 电流','9-3':'自感 变化率','9-1':'自感 斜率',
 '10-3':'光子 逸出功','10-8':'波长 动量','11-3':'量子数','11-6':'禁带'
};
const paperTerms=['面元 面电荷密度 场强','面电荷密度 场强','接地 导体','磁感应强度 电流','环流 磁感应强度','电容器 变化率','做功 感应电动势','自感 磁通量','概率密度 波函数','量子数','静电平衡 面电荷密度','电势 场强','磁通量 高斯面 积分','电流 磁感应强度','磁通量 变化率','做功 感应电动势','禁带','光子 波长','势垒 波函数','能级 光子','静电平衡 电荷守恒','磁介质 斜率','磁通量 感应电动势','波长 光子 动量','接地 电势','磁矩 电流 积分','感应电动势 积分','逸出功 波长 不确定度'];
function termsFor(id){return (termsById[id]||paperTerms[byId[id].idx]).split(' ')}
function stepsFor(id){return warmupSteps[id]||guidedSolutions[id]}
function followUps(){return missionIds().filter(id=>mission().assisted?.includes(id)&&mission().cleared.includes(id))}
function helpShown(r){return r.helpMode??!mission().solo}
function guideContent(r,x){
 const n=r.step||0,steps=stepsFor(x.id),terms=termsFor(x.id);
 const lead=['读懂题目','找到关键','跟着推一步',objective(x)?'对照答案':'写到卷面上'];
 const btn=['带我做这道题','下一步','看答案和原因','收起讲解'];
 const diagram=n===2?smallSketch(x.id,r):'';
 return `<div class="guide-content">
 <div class="guide-progress">${lead.map((s,j)=>button('guide-to',j,`<span>${j<n?ic('check',13):j+1}</span>${['读题','找关键','推一步','结论'][j]}`,n===j?'present':n>j?'past':'','',n===j?'aria-current="step"':'')).join('')}</div>
 <div class="guide-leaf"><h3>${lead[n]}</h3>
 <div class="guide-say" aria-live="polite">${rich(n===0?inPlainWords[x.id]:steps[n-1])}</div>
 ${diagram}
 ${!n?`<div class="word-list"><small>点词看解释</small>${terms.map(word=>button('gloss',word,word,'','','aria-expanded="'+(r.word===word)+'"')).join('')}</div>
 <div class="word-body" role="status" ${r.word?'':'hidden'}>${esc(pocket[r.word])}</div>`:''}
 ${n===3?`<small>跟着做也算练过，之后可以关掉提示再试。</small>`:''}
 </div>
 <div class="guide-buttons">${n?button('guide-to',n-1,'上一步','text','prev'):''}
 ${goButton('guide-to',n===3?0:n+1,btn[n],n?'sub guide-forward':'sub guide-forward full')}</div>
 </div>`
}
function guidePanel(r,x){
 const open=helpShown(r);
 return `<aside class="lesson-side">
 <div class="lesson-switch">${[true,false].map((b,i)=>button('study-style',i,i?'自己做':'带着学','',''+(i?'pen':'bulb'),`aria-pressed="${open===b}"`)).join('')}</div>
 ${open?guideContent(r,x):`<div class="solo-note">${ic('pen',16)}<span>已收起提示。需要讲解时，点「带着学」。</span></div>`}
 </aside>`
}
function rewindHelp(r){
 r.step=0;r.revealed=false;r.word=null;r.dial=null;r.helpMode=r.test?false:undefined
}
function helpOutcome(r,ok){
 const id=r.ids[r.cursor];
 const list=mission().assisted??=[];
 const at=list.indexOf(id),aided=(r.revealed||!objective(byId[id])&&!accepted(missionQuestion(id),r.picked))&&ok;
 if(aided&&at<0)list.push(id);
 if(!aided&&at>=0)list.splice(at,1)
}
function previewLesson(r,v){
 if(!r||r.picked||r.finished||page!=='rush'||activeExam())return;
 const n=+v;
 if(![0,1,2,3].includes(n))return;
 r.step=n;r.word=null;r.helpMode=true;
 if(n===3||n>0&&!objective(byId[r.ids[r.cursor]]))r.revealed=true;
 updateSide(r);
 Ear.play('step')
}
function updateSide(r){
 save();
 const side=$('.lesson-side');if(!side)return;
 side.outerHTML=guidePanel(r,byId[r.ids[r.cursor]]);
 layoutEquations();
 const box=$('.lesson-side'),leaf=box.querySelector('.guide-leaf');
 if(FX.motion()&&leaf)leaf.animate([{transform:'translateX(6px)',opacity:.45},{opacity:1,transform:'none'}],{duration:210});
 const dest=box.querySelector('.present')||box.querySelector('[aria-pressed=true]');
 dest?.focus({preventScroll:true});
 if(box.getBoundingClientRect().top<$('#bar').offsetHeight-4)box.scrollIntoView({block:'start',behavior:FX.motion()?'smooth':'instant'})
}
function studyClicks(act,v){
 if(activeExam())return false;
 const s=mission(),r=s.run;
 switch(act){
  case 'model':changeModel(+v);return true;
  case 'guide-to':previewLesson(r,v);return true;
  case 'study-style':
   if(page!=='rush'||!r||r.picked||r.finished)return true;
   if(!r.test)s.solo=v==='1';
   r.helpMode=v==='0';r.word=null;
   updateSide(r);Ear.play('mode');return true;
  case 'gloss':{
   if(page!=='rush'||!r||!termsFor(r.ids[r.cursor]).includes(v))return true;
   r.word=r.word===v?null:v;save();
   const body=$('.word-body');body.hidden=!r.word;body.textContent=pocket[r.word]||'';
   document.querySelectorAll('[data-act=gloss]').forEach(b=>b.setAttribute('aria-expanded',String(b.dataset.val===r.word)));
   Ear.play('step');return true
  }
  case 'test-help':{
   const ids=v==='here'&&r?followUps().filter(id=>r.ids.includes(id)):followUps();
   if(ids.length)beginLevel(-1,ids,true);else navigate('progress',state.last);
   return true
  }
 }
 return fastClicks(act,v)
}
function helpRetry(ids=followUps(),local=false){
 if(!ids.length)return '';
 return `<div class="try-alone"><div><b>${ic('pen',16)} 跟着做对 · ${ids.length} 题</b><small>关掉提示再做对一次，就从这里移走。</small></div>${goButton('test-help',local?'here':'','自己再做','sub')}</div>`
}
