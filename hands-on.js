'use strict';
// A few deliberately small, unit-labelled numbers. The graphs are teaching
// models, independent of the data on the examination paper.
const sandboxes=[
 ['换一颗小球，看每份力变不变',['1 库仑','2 库仑','3 库仑'],0],
 ['移动观察点，看两支箭头',['左侧','两板之间','右侧'],1],
 ['换个数，算磁通的进出账',['1 条','2 条','4 条'],0],
 ['同样从 2 变到 5 韦伯，用时不同',['1 秒','2 秒','3 秒'],0],
 ['波长翻倍，会发生什么？',['波长 1','波长 2','波长 4'],1],
 ['和灰色的真空虚线比一比',['略陡','略缓','弯曲'],0],
 ['电压保持 12 伏，只改间距',['2 厘米','3 厘米','4 厘米'],0]
];
function numberBoard(unit,k){
 const ink='currentColor',violet='var(--primary)',teal='var(--green)',coral='var(--red)',grey='var(--muted)';
 const tag=(x,y,s,c=ink,f=12)=>`<text x="${x}" y="${y}" fill="${c}" text-anchor="middle" font-size="${f}" font-weight="650">${s}</text>`;
 const line=(a,b,c,d,color=grey,w=2,dash='')=>`<path d="M${a} ${b}L${c} ${d}" stroke="${color}" stroke-width="${w}" stroke-linecap="round" stroke-dasharray="${dash}"/>`;
 const vec=(a,b,x,color)=>line(a,b,x,b,color,3)+`<path d="M${x} ${b}l${a>x?8:-8} -5v10Z" fill="${color}"/>`;
 const circle=(x,y,r,color)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${color}"/>`;
 let picture='',caption='',result='';
 if(unit===0){
  const q=k+1;
  const end=78+q*54;
  picture=circle(78,45,31,'var(--panel)')+circle(78,45,25,'#da5e3d')+tag(78,50,'+'+q,'white',16)+
   tag(78,88,'电量 '+q+' 库仑')+vec(105,45,end+27,teal)+tag((105+end+27)/2,30,'力 '+3*q+' 牛',teal);
  caption='每份电荷受的力';result=`${3*q} ÷ ${q} = 3 牛`
 }else if(unit===1){
  const x=[62,150,238][k];
  picture=[105,195].map(X=>line(X,9,X,84,coral,5)+range(4).map(j=>tag(X-11,20+j*20,'+',coral,13)).join('')).join('')+
   vec(x,35,x+(k===0?-39:39),violet)+vec(x,60,x+(k===2?39:-39),teal)+circle(x,47,3,ink)+tag(x,17,'观察点');
  caption='合场强（牛/库仑）';result=['−4 − 4 = −8','4 − 4 = 0','4 + 4 = 8'][k]
 }else if(unit===2){
  const m=[1,2,4][k];
  picture=`<ellipse cx="150" cy="47" rx="58" ry="40" stroke="${violet}" fill="none" stroke-width="2" stroke-dasharray="4 4"/>`+
   range(m).map(j=>vec(80,47+16*(j-(m-1)/2),220,teal)).join('')+tag(44,51,'进 '+m,teal)+tag(256,51,'出 '+m,teal);
  caption='净穿出量';result=`−${m} + ${m} = 0`
 }else if(unit===3){
  const n=k+1;
  picture=line(47,78,265,78)+line(47,78,47,10)+line(47,56,47+n*65,15,violet,3)+circle(47+n*65,15,4,violet)+circle(47,56,4,violet)+tag(31,19,'5')+tag(31,59,'2')+
    range(3).map(j=>tag(112+65*j,92,j+1+' 秒',k===j?violet:grey,11)).join('')+line(47+65*n,20,47+65*n,78,grey,1,'3 4');
  caption='电动势大小';result=`(5 − 2) ÷ ${n} = ${3/n} 伏`
 }else if(unit===4){
  const l=2**k;
  picture=line(30,49,270,49,grey,1)+`<path d="${range(241).map(j=>(j?'L':'M')+(30+j)+' '+(49-29*Math.cos(2*Math.PI*j/(60*l)))).join('')}" fill="none" stroke="${violet}" stroke-width="3"/>`+
    vec(30+l*30,10,30,teal)+vec(30+l*30,10,30+l*60,teal);
  caption='能量（相对值）';result=`12 ÷ ${l} = ${12/l}`
 }else if(unit===5){
  picture=line(51,80,258,80)+line(51,80,51,8)+line(51,80,234,33,grey,2,'4 4')+tag(256,34,'真空',grey)+tag(38,14,'B')+tag(272,85,'H')+
   (k===2?`<path d="M51 80Q58 11 100 11H230" fill="none" stroke="${violet}" stroke-width="3"/>`:line(51,80,234,k?55:13,violet,3));
  caption=['斜率略大','斜率略小','逐渐饱和'][k];result=['顺磁质','抗磁质','铁磁质'][k]
 }else{
  const d=k+2;
  picture=line(34,76,266,76,grey,1,'4 4')+line(45,76,45,19,grey,2)+line(45,19,45+49*d,76,violet,3)+circle(45,19,4,violet)+circle(45+49*d,76,4,violet)+tag(48,12,'12 伏')+tag(45+49*d,63,'0 伏')+tag(45+24.5*d,91,d+' 厘米',grey,11);
  caption='场强大小';result=`12 ÷ ${d} = ${12/d} 伏/厘米`
 }
 return `<svg class="model-chart" viewBox="0 0 300 96" role="img" aria-label="${esc(sandboxes[unit][0]+'，'+caption+'：'+result)}">${picture}</svg><div class="math-result"><span>${caption}</span><strong>${result}</strong></div>`
}
function miniModel(unit,k,where){
 const [prompt,tabs,def]=sandboxes[unit];
 k=k??def;
 return `<div class="mini-model" data-unit="${unit}" data-context="${where}">
 <strong>${ic('tune',16)}${where==='rush'&&unit!==0?'举例：':''}${prompt}</strong>
 <div class="model-display" aria-live="polite">${numberBoard(unit,k)}</div>
 <div class="model-tabs">${tabs.map((label,i)=>button('model',i,label,'','',`aria-pressed="${i===k}"`)).join('')}</div></div>`
}
function changeModel(k){
 const box=$('#main .mini-model');
 if(!box||activeExam())return;
 const unit=+box.dataset.unit;
 if(!sandboxes[unit]?.[1][k])return;
 const context=box.dataset.context;
 const source=context==='intro'?state.tutor:mission().run;
 source.dial=k;save();
 for(const b of box.querySelectorAll('[data-act=model]'))b.setAttribute('aria-pressed',String(+b.dataset.val===k));
 const display=box.querySelector('.model-display');
 display.innerHTML=numberBoard(unit,k);
 Ear.play('dial','lab',k/2);
 if(FX.motion()){
  display.querySelector('.model-chart').animate([{opacity:.5,transform:'translateY(3px)'},{opacity:1,transform:'none'}],{duration:240});
  display.querySelector('strong').animate([{opacity:.5,transform:'scale(.9)'},{opacity:1,transform:'scale(1.06)',offset:.6},{transform:'scale(1)'}],{duration:260})
 }
}
function smallSketch(id,r){
 const unit={'1-0':0,'12-1':1,'12-12':2,'6-1':2,'12-14':3,'12-17':4,'12-21':5,'12-24':6}[id];
 if(unit!==undefined)return miniModel(unit,r.dial,'rush');
 if(id==='1-8')return `<div class="polarity">${teachingArt(0,true)}</div>`;
 if(!['1-9','12-0'].includes(id))return '';
 const shell=id==='12-0';
 return `<div class="polarity"><svg viewBox="0 0 300 132" role="img" aria-label="${shell?'球面上两块电荷在球心产生相反方向的场':'正电荷两边等距的点，场强方向相反'}">
 <circle cx="150" cy="64" r="53" fill="none" stroke="var(--muted)" stroke-width="1.4" stroke-dasharray="4 4"/>
 <g fill="#f47355">${(shell?[97,203]:[150]).map(x=>`<circle cx="${x}" cy="64" r="13"/><text x="${x}" y="69" font-size="17" fill="white" text-anchor="middle">+</text>`).join('')}</g>
 ${[1,-1].map((n,j)=>`<g transform="translate(150 ${shell?j?77:51:64}) scale(${n} 1)" fill="${j?'var(--primary)':'var(--green)'}"><path transform="translate(${shell?0:53} 0)" d="M0 -2H${shell?23:47}v-4l9 6-9 6V2H0Z"/><circle cx="${shell?0:53}" cy="0" r="3"/></g>`).join('')}
 <text x="150" y="126" font-size="12" fill="currentColor" text-anchor="middle">${shell?'只看球心：每一小块都有作用':'等距的两点，箭头相反'}</text></svg></div>`
}
