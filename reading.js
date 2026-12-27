'use strict';
// Break at KaTeX's own relation/operator boundaries. Never split a fraction,
// radical, accented vector or a cases row. Screen rules do not affect print.
function layoutEquations(){
 if(matchMedia('print').matches)return;
 const equations=[...document.querySelectorAll('#main .katex-display')];
 for(const el of equations){
  el.style.removeProperty('--eq-ratio');el.classList.remove('eq-lines')
 }
 const steps=[];
 for(const el of equations){
  if(!el.clientWidth)continue;
  const pieces=[...el.querySelectorAll(':scope > .katex > .katex-html > .base')];
  if(!pieces.length)continue;
  const available=el.clientWidth-10;
  const widths=pieces.map(p=>p.getBoundingClientRect().width);
  const total=widths.reduce((a,b)=>a+b,0);
  if(total<=available)continue;
  const wrap=pieces.length>1&&available/total<.805;
  const widest=wrap?Math.max(...widths):total;
  const scale=Math.min(1,(available-2)/widest);
  steps.push([el,wrap,Math.max(.76,Math.floor(1000*scale)/1000)])
 }
 for(const [e,m,f] of steps){e.classList.toggle('eq-lines',m);e.style.setProperty('--eq-ratio',f)}
}
let readingFrame;
function queueMath(){
 if(readingFrame)cancelAnimationFrame(readingFrame);
 readingFrame=requestAnimationFrame(()=>{readingFrame=0;layoutEquations()})
}
addEventListener('resize',queueMath);
addEventListener('afterprint',queueMath);
document.addEventListener('toggle',ev=>{if(ev.target.matches('details'))queueMath()},true);
document.fonts.ready.then(queueMath);
document.fonts.addEventListener?.('loadingdone',queueMath);

function openDiagram(file){
 showDialog('题目示意图',`<div class="mag-tools" aria-label="题图缩放">
 ${button('mag-minus','','−','sub','','aria-label="缩小题图"')}
 <output id="mag-value" aria-live="polite">100%</output>
 ${button('mag-plus','','+','sub','','aria-label="放大题图"')}
 ${button('mag-fit','','适应窗口','sub')}</div>
 <div class="lens" tabindex="0" role="region" aria-label="可用方向键移动题图"><img alt="题目示意图" src="${figSrc(file)}"></div>
 <p class="lens-help">用 ＋ / − 缩放，方向键或滑动平移；按 0 复原，Esc 返回原题。</p>`,'zoom');
 $('#dialog').dataset.scale='1';
 $('#dialog [data-act=close]').focus({preventScroll:true})
}
function scaleDiagram(action){
 const d=$('#dialog'),pane=d.querySelector('.lens');if(!pane)return;
 const old=Number(d.dataset.scale)||1;
 const ratio=action==='mag-fit'?1:Math.max(1,Math.min(4,old+(action==='mag-plus'?.5:-.5)));
 const cx=(pane.scrollLeft+pane.clientWidth/2)/pane.scrollWidth;
 const cy=(pane.scrollTop+pane.clientHeight/2)/pane.scrollHeight;
 d.dataset.scale=String(ratio);
 pane.style.setProperty('--factor',String(ratio));
 pane.querySelector('img').style.width=ratio*100+'%';
 d.querySelector('#mag-value').textContent=ratio*100+'%';
 pane.scrollLeft=cx*pane.scrollWidth-pane.clientWidth/2;
 pane.scrollTop=cy*pane.scrollHeight-pane.clientHeight/2
}
document.addEventListener('keydown',e=>{
 const d=document.querySelector('dialog.zoom[open]');
 if(!d||e.ctrlKey||e.metaKey||e.altKey)return;
 const pane=d.querySelector('.lens');
 if(!pane)return;
 const dir={ArrowDown:[0,50],ArrowUp:[0,-50],ArrowRight:[50,0],ArrowLeft:[-50,0]}[e.key];
 const action={'+':'mag-plus','=':'mag-plus','-':'mag-minus','0':'mag-fit'}[e.key];
 if(dir){e.preventDefault();pane.scrollBy(...dir)}
 if(action){e.preventDefault();scaleDiagram(action)}
});
addEventListener('resize',()=>{
 if(innerWidth>980&&document.body.classList.contains('showmenu'))menu(false)
});
