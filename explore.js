'use strict';
const experiments=['高斯定理','平行板电容','电流的磁场','磁介质','电磁感应','光电效应','无限深势阱','电势与做功','导体与屏蔽','粒子与磁场','自感电动势'];
function visitLab(id){
 state.visited??=[];if(!state.visited.includes(id)){state.visited.push(id);save()}
}
function labMenu(k){
 const i=chapterMap.indexOf(k),part=lessons[i].part;
 return `<div class="lab-menu"><div class="row spread"><div class="labtrail">${page==='labs'?button('lab-list','','全部实验','text','prev'):''}<span>实验 ${pad(i)} / 11</span> ${groups[part-1]}</div>
 ${button('all-labs','','切换实验'+ic('down',15),'sub','grid')}</div></div>`
}
function chooseLab(){
 showDialog('选择互动实验',`<div class="labchoice">${chapterMap.slice(1).map((id,i)=>button('lab-switch',id,`${art(lessons[i+1].part+3,42)}<span><small>练习 ${pad(i+1)}</small><b>${experiments[id]}</b></span>${(state.visited||[]).includes(id)?ic('check',16):ic('chev',16)}`,labId===id?'selected':'')).join('')}</div>`)
}
function labShelf(){
 return `<div class="lab-intro"><div><h1>互动实验室</h1><p>拖动滑块，看看公式里的每个量会怎样变化。</p></div><span>已探索 ${(state.visited||[]).length} / 11</span></div><div class="labtiles">
 ${chapterMap.slice(1).map((id,j)=>button('lab-switch',id,`<div class="labtop"><span>实验 ${pad(j+1)}</span>${(state.visited||[]).includes(id)?ic('check',18):ic('right',18)}</div>${specimen(id)}<div class="labcap"><strong>${experiments[id]}</strong><small>${['看球内外的场强曲线','切换电源连接状态','转动右手，辨别场向','读懂磁滞回线','判断感应电流方向','寻找遏止电压','寻找概率密度峰','沿电场线移动电荷','观察两侧感应电量','切换电性，改变轨迹','看电流变化的斜率'][id]}</small></div>`,'labtile card labcolor'+lessons[j+1].part)).join('')}</div>`
}
function specimen(k){
 const path=(d,c='currentColor')=>`<path d="${d}" stroke="${c}" fill="none" stroke-width="2.5" stroke-linecap="round"/>`;
 const dot=(x,y,r=5,c='currentColor')=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`;
 const wave=(fn)=>path(range(121).map(i=>(i?'L':'M')+(i+30)+' '+fn(i)).join(''));
 const lines=range(5).map(i=>path(`M${40+i*25} 20V58l-4-6m4 6 4-6`)).join('');
 let body='';
 switch(k){
 case 0:body=range(3).map(i=>`<ellipse cx="90" cy="42" rx="${40-i*11}" ry="31" fill="none" stroke="currentColor" stroke-dasharray="4 3" transform="rotate(${i*30} 90 42)"/>`).join('')+dot(90,42,16)+path('M83 42h14M90 35v14','white');break;
 case 8:body=`<circle cx="90" cy="40" r="30" fill="none" stroke="currentColor" stroke-opacity=".34" stroke-width="12"/>${dot(90,40,8,'#ff906b')}${path('M126 40H150V63M141 63H159M144 68H156M148 73H152')}`;break;
 case 1:body=lines+path('M20 14H160M20 65H160');break;
 case 9:body=range(5).map(i=>dot(34+28*i,19,2)+dot(34+28*i,60,2)).join('')+path('M32 40H83C132 40 126 4 101 6')+dot(83,40,6,'#feb735');break;
 case 2:body=range(3).map(i=>`<ellipse cx="90" cy="40" rx="${68-i*18}" ry="${29-i*8}" fill="none" stroke="currentColor" stroke-width="2"/>`).join('')+dot(90,40,5)+dot(158,40,6,'#ffaf33');break;
 case 3:body=path('M20 67C112 67 72 11 162 11M20 67C150 67 44 11 162 11M90 7V76M15 40H165');break;
 case 4:body=path('M150 17H41V65H150M123 10V71M138 40H166l-7-6m7 6-7 6')+range(3).map(i=>dot(57+i*24,40,3)).join('');break;
 case 5:body=path('M23 67H163M60 9V74M40 67C97 67 59 17 124 17H160')+dot(40,67,5,'#fbac36');break;
 case 7:body=path('M22 67H158M30 17H62L119 64H153')+dot(87,37,6,'#ffb136');break;
 case 6:body=wave(i=>65-47*Math.sin(i*Math.PI/40)**2)+path('M30 9V66H150V9');break;
 default:body=wave(i=>40-26*Math.cos(i*Math.PI/45))+path('M21 40H160')
 }
 return `<svg viewBox="0 0 180 80" aria-hidden="true">${body}</svg>`
}

let playback=0;
function stopMotion(){
 clearInterval(playback);playback=0;
 const b=$('[data-motion]');if(b)b.innerHTML=ic('play',15)+' 自动演示'
}
function animateLab(){
 if(playback){stopMotion();return}
 const root=$('#labRoot'),fields=root.querySelectorAll('input[type=range]');
 const el=fields[labId===5||labId===10?2:labId===7?1:0];if(!el)return;
 const low=+el.min,high=+el.max;
 let progress=(+el.value-low)/(high-low),direction=progress>=.98?-1:1;
 const btn=$('[data-motion]');btn.innerHTML=ic('pause',15)+' 暂停演示';
 playback=setInterval(()=>{
  if(!el.isConnected||document.hidden||activeExam()||$('#dialog').open){stopMotion();return}
  progress+=direction*.009;
  if(progress>=1||progress<=0){progress=Math.min(1,Math.max(0,progress));direction*=-1}
  el.value=low+(high-low)*progress;
  el.dispatchEvent(new Event('input',{bubbles:true}))
 },60)
}
document.addEventListener('click',ev=>{if(!activeExam()&&ev.target.closest('[data-motion]'))animateLab()});
document.addEventListener('input',ev=>{if(playback&&ev.isTrusted&&ev.target.matches('[data-linput]'))stopMotion()});
document.addEventListener('pointerdown',ev=>{if(playback&&ev.target.matches('[data-linput]'))stopMotion()});
