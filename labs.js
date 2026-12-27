(function(){
'use strict';
const names=['高斯定理','平行板电容','电流的磁场','磁介质','电磁感应','光电效应','无限深势阱','电势与做功','导体与屏蔽','粒子与磁场','自感电动势'];
const modes=[
 ['均匀球面','均匀球体','非均匀球体'],
 ['接电源 · 电压锁定','断电源 · 电量锁定'],
 ['长直导线','单匝圆环'],
 ['铁磁','顺磁','抗磁'],
 ['动生电动势','感生电动势'],
 ['钠 · 2.28 eV','锌 · 4.30 eV'],
 ['n = 1','n = 2','n = 3'],['正电荷','负电荷'],['孤立球壳','接地球壳'],['正电子','电子'],['正弦电流']
];
const defaults=[[.72],[3,2],[3,4],[0],[1.5,.5,.8],[780,70,.5],[.34],[70,60],[3,0],[4,3],[40,5,15]];
const hints=[
 '球半径 10 cm，总电荷 +1 nC；非均匀球体的体密度与到球心的距离成正比。让探针从球心穿过表面，比较哪条曲线会跳变。',
 '两板面积 100 cm²，忽略边缘效应。先把板拉远，再断电，把间距恢复。断开时保留电荷，重新接入 6 V 电源后，哪一个量不再改变？',
 '从屏幕正面观察。先将电流调成负值，再把距离加倍，检查箭头方向和磁场大小。圆环模式只计算圆心。',
 '铁磁采用示意性的主磁滞回线。比较两条分支在 H = 0 时的读数，再切换到弱磁材料。切换时纵轴单位会变。',
 '线圈只有一匝。约定垂直纸面向里为磁场正向，逆时针为感应电动势正向。逆时针对应法线向外，因此电动势等于向内磁通量的变化率。调节变化的快慢或正负，观察红色箭头。',
 '把频率调到截止频率以下，再把光强拉满。随后升高频率，在曲线刚离开横轴的位置读出遏止电压。图线采用理想化收集模型。',
 '电子被限制在宽 1 nm 的一维深阱中。逐个切换能级，数绿色波峰。把探针移动到正中间，比较三个能级的概率密度。',
 '把电荷从左端移向右端，再改变它的正负号，对比电势能和电场力的功。','先调节中心电荷，再把带电的球壳接地。金属内部和球壳外部的电场都不变吗？','正负电流方向容易弄反？试着只反转磁场，再反转粒子电性。','把进度滑块停在 0%、25%、50% 处，比对两条曲线。'
];
let k=0,m=0,v,lock,branch=1;
function init(index){
 k=+index; if(!Number.isInteger(k)||k<0||k>10) k=0;
 m=0; v=defaults[k].slice(); lock=6; branch=1;
}
init(0);
const B='var(--primary)',T='var(--lg)',R='var(--lr)',F='currentColor',M='var(--muted)',G='var(--edge)';
// The smallest nonzero slider positions must not be displayed as physical zero.
const fine=(x,decimals=3)=>{
 if(x===0)return '0';
 const digits=Math.min(15,Math.max(decimals,2-Math.floor(Math.log10(Math.abs(x)))));
 return x.toFixed(digits).replace(/0+$/,'').replace(/\.$/,'');
};
const captions=[
 '左图为示意，散点不代表等量电荷；右图按球面外侧场强和电势归一化，横坐标为 r/R。',
 '电路为示意，正负号只标极性。电容、电量、电压、场强与场能按理想平行板计算。',
 '箭头与正负方向可按右手定则读取，几何大小不按比例；数值对应真空中无限长细直线或单匝圆环。',
 '铁磁为示意回线，不对应特定材料。弱磁直线按所示相对磁导率定量绘制，放大了与真空的差别。',
 '瞬时示意图。导体尺寸按标注取值；假设闭合电阻回路、忽略自感，不把箭头长度当作电流大小。',
 '截止频率与遏止电压按光电方程定量计算；电流曲线和饱和值采用固定效率的教学模型，并非实测。',
 '阱宽固定为 1 nm。横轴为 x/L。蓝线与绿线的零点和纵轴比例不同，不能按图上高度直接比较。',
 '定量直线，忽略试探电荷对原场的影响，电场强度沿 x 正向。','同心导体球壳，外部无其他场源。图上每个正负号表示 1 nC，几何尺寸仅作示意。','轨迹只表示弯曲方向，半径不按比例，读数按非相对论模型计算。','定量读数，波形分别按自身峰值归一化。改变频率或电感会改变实际电动势峰值。'
];
const fmt=(n,d=2)=>String(+n.toFixed(d));
const many=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('');
const pt=(x,y,r=5,c=B,fill=c,a=1)=>`<circle cx="${x}" cy="${y}" r="${r}" stroke="${c}" stroke-width="1.8" fill="${fill}" opacity="${a}"/>`;
const path=(d,c=B,w=2,dashed=false,fill='none',opacity=1)=>`<path d="${d}" fill="${fill}" stroke="${c}" stroke-width="${w}" opacity="${opacity}" ${dashed?'stroke-dasharray="5 5"':''} stroke-linecap="round" stroke-linejoin="round"/>`;
const L=(x,y,a,b,...args)=>path(`M${x},${y}L${a},${b}`,...args);
const txt=(x,y,t,c=F,s=17,anchor='middle')=>`<text x="${x}" y="${y}" fill="${c}" font-size="${s}" text-anchor="${anchor}" dominant-baseline="middle" font-weight="550">${t}</text>`;
const rect=(x,y,w,h,c=B,a=.14,rx=5)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${c}" opacity="${a}"/>`;
function arrow(x,y,X,Y,c=B,w=2.5){
 const a=Math.atan2(Y-y,X-x),q=Math.min(10,Math.hypot(X-x,Y-y)*.4);
 return L(x,y,X,Y,c,w)+path(`M${X-q*Math.cos(a-.5)},${Y-q*Math.sin(a-.5)}L${X},${Y}L${X-q*Math.cos(a+.5)},${Y-q*Math.sin(a+.5)}`,c,w);
}
function curve(f,x0,x1,X,Y,c=B,w=3,ns=160){
 return path(many(ns+1,i=>{const x=x0+i*(x1-x0)/ns;return (i?'L':'M')+X(x).toFixed(2)+' '+Y(f(x)).toFixed(2)}),c,w);
}
const grid=(x,y,w,h,n=6,z=4)=>many(n+1,i=>L(x+w*i/n,y,x+w*i/n,y+h,G,1))+many(z+1,i=>L(x,y+h*i/z,x+w,y+h*i/z,G,1));
const tex=s=>katex.renderToString(s,{throwOnError:true,output:'html',strict:'ignore'});
const solve=()=>{
 let art='',values=[],note='',formula='',ctrl=[],extra='';
 const [a,b,c]=v;
 if(k===0){
  const X=t=>259+165*t,Y=t=>245-126*t;
  const e=t=>t>=1?1/t**2:[0,t,t*t][m],u=t=>t>=1?1/t:[1,(3-t*t)/2,(4-t**3)/3][m];
  const f=a>=1?1:[0,a**3,a**4][m];
  ctrl=[[0,'探针位置 r / R',0,2,.01,'']];
  art=pt(119,151,52,B,B,.10)+pt(119,151,52,B,'none')+
    many(22,i=>{let t=i*2.4,s=m?Math.pow((i+.5)/22,1/(m+2))*49:52;return pt(119+s*Math.cos(t),151+s*Math.sin(t),2,B)})+
    pt(119,151,52*a,T,'none')+L(119,151,119+52*a,151,T,2)+pt(119+52*a,151,5,R)+txt(119,25,'球形高斯面',T)+txt(119,276,'包围电荷 '+fine(100*f,2)+'%',T)+
    grid(259,56,330,189,4,3)+txt(263,26,'场强 E / E₀',B,16,'start')+txt(437,26,'电势 U / U₀',T,16,'start')+
    L(259,245,596,245,M,1.5)+L(259,245,259,45,M,1.5)+L(424,56,424,245,M,1.5,true)+
    many(4,i=>txt(247,Y(.5*i),i/2,M,14,'end'))+['0','R','2R'].map((t,i)=>txt(X(i),266,t,M,16)).join('')+
    (m?curve(e,0,1,X,Y,B):L(X(0),Y(0),X(1),Y(0),B,3)+L(X(1),Y(0),X(1),Y(1),B,2,true))+
    curve(e,1,2,X,Y,B)+curve(u,0,2,X,Y,T)+L(X(a),46,X(a),245,R,2,true)+pt(X(a),Y(u(a)),5,T)+pt(X(a),Y(e(a)),4,B);
  values=[['距离 r',fmt(a*10)+' cm'],['包围电量',fine(f,4)+' nC'],['场强 E',fine(e(a)*898.75517923,2)+' V/m'],['电势 U',fine(u(a)*89.875517923,3)+' V']];
  formula=String.raw`4\pi r^2 E=\frac{Q_{\rm in}}{\varepsilon_0}`;
  note=['带电球面内的场强为零，电势仍等于表面值。恰在表面时，场强读数取外侧极限。','球内电量随半径的三次方增加，而高斯球面积只按平方增加，故场强与半径成正比。','这里体电荷密度与半径成正比，包围电量随半径的四次方增加，所以球内场强随半径的平方增加。'][m]+' 场强取径向大小，电势零点在无穷远。球心场按对称性取零，不能在球心直接除以零面积。';
 } else if(k===1){
  const C=88.541878*b/a,U=m?lock/C:lock,Q=C*U,E=U/a,W=Q*U/2;
  ctrl=[[0,'极板间距 d',1,6,.1,'mm'],[1,'相对介电常数 εᵣ',1,6,.1,'']];
  const y=145-(35+22*a)/2,z=290-y;
  art=path(`M173 ${y}H126V49H77V74M77 103V134M77 149V${z}H173`,M,2)+
    L(77,74,m?104:77,m?95:103,B,3)+pt(77,74,3,B)+pt(77,103,3,B)+L(54,134,100,134,F,3)+L(66,149,88,149,F,5)+
    txt(49,117,'+',R)+txt(49,167,'−',B)+txt(78,271,m?'已断开':'连接电源',M,16)+
    rect(163,y,326,z-y,T,.035+.041*(b-1))+
    rect(154,y-9,344,10,R,.95)+rect(154,z-1,344,10,B,.95)+
    many(7,i=>arrow(186+i*46,y+12,186+i*46,z-12,T,Math.min(5,1+E/1.5)))+
    many(9,i=>txt(172+38*i,y-23,'+',R,20)+txt(172+38*i,z+23,'−',B,20))+
    L(517,y,517,z,M,1.6)+L(511,y,523,y,M)+L(511,z,523,z,M)+txt(560,145,a+' mm',M)+
    txt(326,274,b===1?'空气近似':'充满介质 · εᵣ = '+b,T);
  values=[['电容 C',fmt(C)+' pF'],['电量 Q',fmt(Q)+' pC'],['电压 U',fmt(U)+' V'],['场强 E',fmt(E)+' kV/m'],['储能 W',fmt(W)+' pJ']];
  formula=String.raw`C=\frac{\varepsilon_0\varepsilon_r S}{d},\quad E=\frac U d,\quad W=\frac{QU}{2}`;
  note=m?'断开时锁定当时的电量；重新接通会恢复 6 V。拉开两板，电容变小，电压和场能增大；场强则只由电量、面积和介质决定。':'电源维持电压。间距变大，电场减弱，电荷回流，场能减少。若只换介质，电量会改变，场强不变。';
 } else if(k===2){
  ctrl=[[0,'电流 I（可反向）',-6,6,.2,'A'],[1,m?'圆环半径 R':'观测距离 r',1,8,.1,'cm']];
  const s=Math.sign(a),rad=25+10*b,mag=Math.abs(a)*(m?20*Math.PI:20)/b;
  const cross=(x,y,color)=>pt(x,y,17,color,'var(--panel)')+(s>0?pt(x,y,4,color):s<0?L(x-7,y-7,x+7,y+7,color,3)+L(x-7,y+7,x+7,y-7,color,3):txt(x,y,'0',M));
  art=txt(177,21,m?'俯视电流环':'导线横截面',M)+
    (m||!s?'':[40,72,104].map(r=>pt(177,150,r,T,'none',.28)).join(''))+
    pt(177,150,rad,m?B:s?T:M,'none')+
    (m?cross(177,150,T):cross(177,150,B))+
    L(195,150,177+rad,150,M,1.5,true)+pt(177+rad,150,4,m?B:R)+txt(177+rad/2+8,135,m?'R':'r',M)+
    (s?many(4,i=>`<g transform="rotate(${i*90} 177 150)">${arrow(177+rad,150+13*s,177+rad,150-13*s,m?B:T,3)}</g>`):'')+
    txt(177,277,!s?'电流为零 · 无磁场':m?'环上箭头表示电流':'绿色箭头表示磁场',m?B:T,16)+
    rect(344,47,244,198,B,.065,15)+txt(466,81,'右手握持规则',B,19)+
    txt(466,123,m?'四指弯向电流':'拇指指向电流',F,18)+txt(466,157,m?'拇指指向磁场':'四指环绕磁场',F,18)+
    txt(466,204,'⊙ 出纸面　⊗ 入纸面',M,16);
  values=[['电流方向',!s?'无电流':m?(s>0?'逆时针':'顺时针'):(s>0?'出纸面':'入纸面')],['磁场方向',!s?'无磁场':m?(s>0?'出纸面':'入纸面'):(s>0?'逆时针':'顺时针')],['磁感应强度 B',fmt(mag,2)+' μT']];
  formula=m?String.raw`B_{O}=\frac{\mu_0 |I|}{2R}`:String.raw`B=\frac{\mu_0 |I|}{2\pi r}`;
  note=m?'圆环上每个电流元在圆心激发的磁场都沿同一轴向，叠加后没有互相抵消。正电流约定为逆时针。':'磁场沿同心圆的切线，不是从导线向外发散。正电流约定为出纸面，导线近似无限长。';
 } else if(k===3){
  ctrl=[[0,'磁场强度 H',-800,800,10,'A/m']];
  const X=x=>313+.318*x,Y=y=>144-y*(m?96:63);
  // Smooth phenomenological loop. Both branches meet at the limits. The zero
  // crossing is fixed at ±Hc, not shifted by an unaccounted linear background.
  const Hc=140,Hmax=800;
  const h=(x,b=branch)=>{
   const shift=(Hmax**2-x**2)/(Hmax**2-Hc**2);
   return 1.52*Math.tanh((x-b*Hc*shift)/170);
  };
  const mu=m===1?1.06:.94,weak=(x,f=mu)=>4*Math.PI*1e-4*f*x;
  const y=m?weak(a):h(a);
  extra=m?'':`<div class="choicebar lx-modes">${[1,-1].map(j=>`<button data-branch="${j}" class="${j===branch?'selected':''}" aria-pressed="${j===branch}">${j>0?'沿增场支 →':'← 沿减场支'}</button>`).join('')}</div>`;
  art=grid(59,39,508,210,8,4)+arrow(45,144,587,144,M,1.5)+arrow(313,253,313,18,M,1.5)+
    txt(325,17,'B / '+(m?'mT':'T'),F,16,'start')+txt(557,166,'H (A/m)',M,15)+
    txt(57,164,'−800',M,15)+txt(570,126,'800',M,15)+txt(37,48,m?'1':'1.5',M,14)+txt(37,240,m?'−1':'−1.5',M,14)+
    (m?curve(x=>weak(x,1),-800,800,X,Y,M,2)+curve(x=>weak(x),-800,800,X,Y,B)+
       txt(63,27,'蓝线：材料　灰线：真空',B,15,'start'):
       curve(x=>h(x,-branch),-800,800,X,Y,T,2)+curve(x=>h(x),-800,800,X,Y,B,3.5)+
       arrow(X(branch*90),Y(h(branch*90)),X(branch*112),Y(h(branch*112)),B,3)+
       txt(58,23,'主回线 · 示意模型',M,16,'start'))+
    L(X(a),144,X(a),Y(y),R,1.6,true)+L(313,Y(y),X(a),Y(y),R,1.6,true)+pt(X(a),Y(y),5,R)+
    txt(310,276,m?'斜率相对真空 '+(m===1?'+6%':'−6%'):'蓝线：当前分支　绿线：另一分支',M,16);
  values=[['外加 H',a+' A/m'],['磁感应强度 B',fmt(y,4)+(m?' mT':' T')],m?['相对磁导率 μᵣ',mu]:['矫顽力大小', Hc+' A/m'],m?['真空中的 B',fmt(weak(a,1),4)+' mT']:['剩磁大小',fmt(Math.abs(h(0)),3)+' T']];
  formula=m?String.raw`B=\mu_0\mu_r H`:String.raw`B=\mu_0(H+M)`;
  note=['铁磁材料会记住磁化历史。示意回线在增场 +140 A/m、减场 −140 A/m 时分别过零。增场从左往右读，减场从右往左读。来回拖动只是取样，不模拟局部小回线。','顺磁材料的磁化方向与外场相同，磁感应强度略增。为便于观察，示意模型放大了与真空的差别。','抗磁材料的磁化方向与外场相反，但不意味着总磁场反向。示意模型放大了削弱的幅度。'][m];
 } else if(k===4){
  ctrl=m?[[2,'磁场变化率 dB/dt',-2,2,.05,'T/s'],[1,'当前磁感应强度 B',-1,1,.05,'T']]:[[0,'滑杆速度 v',-3,3,.1,'m/s'],[1,'磁感应强度 B',-1,1,.05,'T']];
  const volts=m?.24*c:.4*b*a,s=Math.sign(volts);
  art=rect(120,62,306,164,B,.025+.09*Math.abs(b))+
    (b?many(6,i=>many(3,j=>{const x=145+i*51,y=91+j*52;return b<0?pt(x,y,3,B):L(x-5,y-5,x+5,y+5,B,1.6)+L(x-5,y+5,x+5,y-5,B,1.6)})):'')+
    path('M426 62H120V226H426',M,5)+L(426,62,426,226,m?M:T,m?5:11)+
    (m?'':path('M426 62H567M426 226H567',M,3)+
      (a?arrow(426,40,426+a*39,40,T,3):'')+txt(426+a*19,20,a?'v':'v = 0',T))+
    (s?arrow(273+45*s,62,273-45*s,62,R,4)+arrow(273-45*s,226,273+45*s,226,R,4)+
      arrow(120,144-s*24,120,144+s*24,R,4)+arrow(426,144+s*24,426,144-s*24,R,4):'')+
    txt(54,145,'0.4 m',M)+txt(273,248,m?'0.6 m':'瞬时宽度 0.6 m',M,16)+
    txt(508,140,b>0?'B 入纸面':b<0?'B 出纸面':'磁场为零',B,17)+txt(306,278,m?'线圈静止 · 改变磁场':'匀强磁场 · 移动右侧滑杆',M,16);
  values=[['电动势 ε',fmt(volts,3)+' V'],['感应电流方向',s===0?'无电流':s>0?'逆时针':'顺时针'],['向内磁通量',fmt(.24*b,3)+' Wb'],['向内磁通变化率',fmt(volts,3)+' Wb/s']];
  formula=m?String.raw`\mathcal E=\frac{\mathrm d\Phi_{\rm in}}{\mathrm dt}=S\frac{\mathrm dB}{\mathrm dt}`:String.raw`\mathcal E=\frac{\mathrm d\Phi_{\rm in}}{\mathrm dt}=BLv`;
  note=(!s?'磁通量不变，不产生感应电流。':s>0?'向内磁通量的变化率为正，感应场要朝外，电流逆时针。':'向内磁通量的变化率为负，感应场要朝里，电流顺时针。')+(m?' 即使这一刻 B 为零，只要仍在变化，就有电动势。':' 速度向右为正。图中只画出当前回路中的磁场，轨道右侧也有同样的匀强磁场。');
 } else if(k===5){
  ctrl=[[0,'光频率 ν',300,1350,5,'THz'],[1,'相对光强（光子通量）',0,100,1,'%'],[2,'阳极电压 U',-4,3,.05,'V']];
  const w=m?4.30:2.28,h=.004135667696,stop=h*a-w,lit=stop>0&&b>0,max=lit?b/10:0;
  const X=x=>58+73*(x+4),Y=y=>241-19*y;
  const I=x=>{if(!lit)return 0;const u=Math.max(0,Math.min(1,(x+stop)/(stop+1.35)));return max*u*u*(3-2*u)};
  art=grid(58,51,511,190,7,5)+arrow(X(-4),241,X(3)+17,241,M,1.5)+arrow(X(0),248,X(0),27,M,1.5)+
    txt(62,24,'光电流 I / μA',B,17,'start')+txt(582,282,'U / V',M,15)+
    many(8,i=>txt(X(i-4),264,i-4,M,15))+many(5,i=>txt(42,Y(2*i+2),2*i+2,M,15))+
    curve(I,-4,3,X,Y,B,3.5)+L(X(c),42,X(c),241,T,1.6,true)+pt(X(c),Y(I(c)),5,T)+
    (lit?pt(X(-stop),241,4,R)+txt(571,25,'饱和 '+fmt(max)+' μA',B,16,'end')+
       txt(Math.max(X(-stop),113),218,'−Uₛ',R,17):
       txt(195,139,b?'光子能量不足':'没有入射光',M,19));
  values=[['光子能量',fmt(h*a,3)+' eV'],['截止频率',fmt(w/h,1)+' THz'],['遏止电压大小',lit?fine(stop,3)+' V':'—'],['饱和电流',fmt(max)+' μA'],['当前光电流',fine(I(c),3)+' μA']];
  formula=lit?String.raw`eU_s=h\nu-W_0`:String.raw`\nu_0=\frac{W_0}{h},\qquad I=0`;
  note=(!b?'没有入射光，不存在可测的遏止电压。':stop<=0?'没有超过截止频率，提高光强仍不能产生光电流。':c<=-stop?'反向电压已足以拦住全部光电子。':'横轴截距是负的遏止电压，右侧读数给出它的大小。')+'超过门槛后，频率决定最大动能；相同频率下光越强，饱和电流越大。此处以光子通量表示相对光强，不是把能量通量固定后比较不同频率。';
} else if(k===7){
  // A horizontal uniform electric field, V(0) as reference.
  const E=+a,charge=m?-1:1,x=b/100,xp=76+4.6*b,V=80-E*x;
  ctrl=[[0,'场强 E',0,100,5,'V/m'],[1,'探针位置 x',0,100,1,'cm']];
  art=grid(76,46,460,190,10,5)+arrow(76,198,566,198,M,1.6)+arrow(76,246,76,23,M,1.6)+
   many(6,i=>txt(55,46+38*i,String(80-i*20),M,13,'end'))+txt(78,15,'V (V)',M,15)+txt(568,217,'x (cm)',M,14)+
   L(76,46,536,46+E*1.9,B,3)+L(xp,46+1.9*E*x,xp,246,M,1.5,true)+pt(xp,46+1.9*E*x,6,T)+
   many(6,i=>txt(76+i*92,261,String(i*20),M,13))+
   (E?arrow(391,21,391+E*.9,21,T,3)+txt(370,21,'E',T):txt(415,21,'E = 0',T))+
   txt(308,283,'电势随位置变化 · 以左端为起点',M,15);
  values=[['电荷 q',charge+' μC'],['电势 V',fmt(V)+' V'],['电势能',fmt(charge*V)+' μJ'],['电场力做功',fmt(charge*E*x)+' μJ'],['受力方向',!E?'不受力':m?'向左':'向右']];
  formula=String.raw`V(x)=V(0)-Ex,\quad W=qEx`;
  note='取左端电势为 80 V，向右为坐标正向。电场是电势曲线负斜率，位移用米。切换电荷符号不改变这条曲线，只改变电势能和功的符号。';
 } else if(k===8){
  const q=a,net=m?-q:b,out=m?0:q+b;
  ctrl=[[0,'腔内点电荷 q',-6,6,1,'nC'],...m?[]:[[1,'壳的净电荷',-6,6,1,'nC']]];
  const tags=(val,r)=>many(Math.abs(val),i=>{const p=2*Math.PI*i/Math.abs(val)-Math.PI/2;return txt(266+r*Math.cos(p),145+r*Math.sin(p),val>0?'+':'−',val>0?R:B,20)});
  art=pt(266,145,108,M,B,.17)+pt(266,145,108,M,'none')+pt(266,145,64,M,'var(--panel)')+tags(-q,77)+tags(out,122)+pt(266,145,21,q>0?R:q<0?B:M)+txt(266,145,q>0?'+'+q:q,'white',18)+
   L(305,95,385,39,M,1.2)+txt(393,39,'内表面',M,16,'start')+L(164,113,106,68,M,1.2)+txt(99,67,'外表面',M,16,'end')+
   (m?path('M374 145H478V181M455 181H501M464 190H492M473 199H483',M,2.2)+txt(478,227,'已接地',T):txt(488,154,'与地绝缘',T));
  values=[['壳内壁',(-q||0)+' nC'],['壳外壁',out+' nC'],['壳上总电量',net+' nC'],['金属内部场强','0 V/m'],['外部场向',out===0?'零场':out>0?'向外':'向内']];
  formula=String.raw`Q_{\rm in}=-q,\quad Q_{\rm out}=Q_{\rm shell}+q`;
  note=m?'没有外加电场时，球壳接地，外表面电量为零。内壁恰好抵消腔内电量，所需电荷可从大地交换。':'金属内部的场为零，内壁电量必须抵消中心电荷。绝缘球壳总电量不变，扣除内壁电量，剩下的都在外壁。';
 } else if(k===9){
  const q=m?-1:1,curvature=q*Math.sign(a),speed=b*1e6,me=9.1093837e-31,e=1.602176634e-19;
  const radius=a?me*speed/(e*Math.abs(a)*.001):0;
  ctrl=[[0,'磁场 B（出纸为正）',-10,10,.5,'mT'],[1,'入射速率',0,5,.1,'×10⁶ m/s']];
  const glyph=(x,y)=>a>0?pt(x,y,2.3,B):a<0?path(`M${x-4} ${y-4}l8 8m0-8-8 8`,B,1.5):'';
  const scale=Math.min(91,18+radius*4600);
  art=many(10,i=>many(5,j=>glyph(48+i*57,42+j*51)))+txt(306,17,a?a>0?'磁场出纸面':'磁场入纸面':'磁场为零',M,15)+
  (!speed?'':a?path(many(75,i=>{const t=i*Math.PI/76;return (i?'L':'M')+(274+scale*Math.sin(t))+' '+(144+curvature*scale*(1-Math.cos(t)))}),T,3):L(87,144,539,144,T,3))+
  (speed?arrow(274,144,344,144,T,3)+txt(354,141,'v',T,18):'')+(a&&speed?arrow(274,144,274,144+63*curvature,R,3)+txt(252,144+54*curvature,'F',R,18):'')+
  pt(274,144,12,m?B:R)+txt(274,144,m?'−':'+','white',17)+txt(300,281,speed?a?'起点处速度向右，红箭头是磁力':'沿初速度方向匀速直线运动':'初速为零，粒子静止',M,16);
  values=[['粒子',m?'电子':'正电子'],['磁力大小',fmt(e*speed*Math.abs(a)*1e12,4)+' fN'],['初始力向',!a||!speed?'无磁力':curvature>0?'向下':'向上'],['半径',!speed?'静止':!a?'直线':fine(radius*1000,3)+' mm'],['轨迹',!speed?'静止':!a?'直线':curvature>0?'顺时针':'逆时针']];
  formula=String.raw`\vec F=q\vec v\times\vec B,\quad r=\frac{mv}{|q|B}`;
  note='速度垂直于匀强磁场。入射向右、磁场向外时，正电荷向下偏转，负电荷相反。磁力只改变速度方向。半径公式中 B 取大小，零场或静止时不用。';
 } else if(k===10){
  const omega=2*Math.PI*b,t=c/100,alpha=t*2*Math.PI,I=2*Math.sin(alpha),em=-a*.001*omega*2*Math.cos(alpha);
  const X=x=>68+482*x,Y=y=>141-78*y;
  ctrl=[[0,'自感 L',10,100,5,'mH'],[1,'频率 f',1,20,1,'Hz'],[2,'周期进度',0,100,1,'%']];
  art=grid(68,63,482,156,8,4)+L(60,141,560,141,M,1.6)+L(68,43,68,232,M,1.4)+
   txt(164,25,'电流 I / I₀',B,17)+txt(407,25,'电动势 ε / ε₀',T,17)+
   curve(x=>Math.sin(2*Math.PI*x),0,1,X,Y,B)+curve(x=>-Math.cos(2*Math.PI*x),0,1,X,Y,T)+
   L(X(t),49,X(t),230,R,1.4,true)+pt(X(t),Y(I/2),5,B)+pt(X(t),Y(-Math.cos(alpha)),5,T)+
   ['0','T/4','T/2','3T/4','T'].map((s,i)=>txt(X(i/4),247,s,M,15)).join('')+
   txt(46,63,'1',M,15)+txt(46,219,'−1',M,15)+txt(306,277,'一个完整周期 · 电流峰值 2 A',M,16);
  values=[['时间',fmt(t/b*1000,3)+' ms'],['电流 I',fmt(I,3)+' A'],['电流变化率',fmt(omega*2*Math.cos(alpha),2)+' A/s'],['电动势 ε',fmt(em,3)+' V'],['磁场能量',fmt(.5*a*I*I,3)+' mJ']];
  formula=String.raw`\mathcal E=-L\frac{\mathrm d I}{\mathrm dt},\quad W=\tfrac12LI^2`;
  note='蓝线上升时电动势为负，下降时为正。电流到达波峰或波谷，斜率为零，自感电动势也恰好为零。这时线圈的储能反而最大。';

 } else {
  ctrl=[[0,'探针位置 x / L',0,1,.01,'']];
  const n=m+1,X=x=>63+492*x,Y=y=>229-81*y,A=y=>146-52*y,psi=x=>Number.isInteger(n*x)?0:Math.SQRT2*Math.sin(n*Math.PI*x),rho=x=>psi(x)**2;
  art=grid(63,55,492,174,8,4)+L(63,228,63,43,M,4)+L(555,228,555,43,M,4)+L(63,229,555,229,M,1.6)+
    txt(64,25,'波函数 ψ',B,17,'start')+txt(552,25,'概率密度 |ψ|²',T,17,'end')+
    L(63,A(0),555,A(0),M,1.5,true)+txt(45,A(0),'0',B,16)+
    curve(psi,0,1,X,A,B,2.7)+curve(rho,0,1,X,Y,T,3.5)+
    many(n,i=>pt(X((2*i+1)/(2*n)),Y(2),3,T))+
    L(X(a),44,X(a),229,R,1.8,true)+pt(X(a),Y(rho(a)),5,T)+pt(X(a),A(psi(a)),4,B)+
    txt(63,253,'0',M)+txt(309,253,'L / 2',M)+txt(555,253,'L',M)+txt(310,280,'位置 x · 势阱外概率为零',M,16);
  values=[['能级 n',n],['电子能量',fmt(.37603*n*n,3)+' eV'],['波峰位置 x / L',['1/2','1/4、3/4','1/6、1/2、5/6'][m]],['探针处 ψ',fine(psi(a),3)+' /√nm'],['概率密度',fine(rho(a),3)+' nm⁻¹']];
  formula=String.raw`|\psi_n|^2=\frac2L\sin^2\frac{n\pi x}L`;
  note='蓝线以虚线为零点，绿线以底边为零点。波函数可以为负，平方后的概率密度不能。第 '+n+' 能级有 '+n+' 个概率峰，阱内有 '+m+' 个节点；某一区间的概率要看绿线下的面积。'+(n===3?'第三态内节点在 1/3 和 2/3，滑块步长为 0.01，0.33 和 0.67 只是邻近点，不应读成零。':'');
 }
 return {art,values,note,formula:tex(formula),ctrl,extra};
};
const css=`<style>
#labRoot{--lg:#078472;--lr:#d24b37;min-width:0}
[data-theme=dark] #labRoot{--lg:#4bdcc1;--lr:#ff8e78}
#labRoot .lx-nav,#labRoot .lx-modes{display:flex;align-items:center;flex-wrap:wrap;gap:7px}
#labRoot .lx-nav{margin-bottom:18px}
#labRoot .lx-head{display:flex;align-items:center;justify-content:space-between;gap:10px;margin:0 0 17px}
#labRoot .lx-head h3,#labRoot aside h3{margin:0;display:flex;align-items:center;gap:9px;font-size:17px}
#labRoot aside h3{margin-bottom:13px}
#labRoot .lx-nav button,#labRoot .lx-modes button,#labRoot button[data-lreset]{font:inherit;font-size:13px;border-radius:9px;line-height:1.5;background:var(--panel);color:var(--muted);border:1px solid var(--edge);padding:7px 12px;cursor:pointer}
#labRoot button[data-lreset]{border:0;color:var(--primary);padding:5px}
#labRoot .lx-nav button:hover,#labRoot .lx-modes button:hover{border-color:var(--primary)}
#labRoot .lx-nav button.selected{background:var(--primary);color:#fff;border-color:var(--primary)}
#labRoot .lx-modes button.selected{background:var(--tint);color:var(--primary);border-color:var(--primary);font-weight:600}
#labRoot .lx-modes+.lx-modes{margin-top:8px}
#labRoot .lx-drawing{background:var(--bg);border-radius:14px;border:1px solid var(--edge);margin:17px 0 19px;overflow:auto}
#labRoot .lx-drawing svg{display:block;width:100%;height:auto;min-width:310px}
#labRoot .lx-values{margin:0;font-size:14px}
#labRoot .lx-values div{display:flex;align-items:center;justify-content:space-between;gap:7px;padding:11px 0;border-top:1px solid var(--edge);flex-wrap:wrap}
#labRoot .lx-values dt{color:var(--muted)}#labRoot .lx-values dd{margin:0;color:var(--primary);font-weight:650;font-variant-numeric:tabular-nums}
#labRoot .lx-ctrl label{display:block;font-size:14px}
#labRoot .lx-ctrl label+label{margin-top:12px}
#labRoot .lx-ctrl output{float:right;font-weight:650;color:var(--primary);font-variant-numeric:tabular-nums}
#labRoot .lx-ctrl input{display:block;width:100%;margin:6px 0 0;accent-color:var(--primary);height:24px;cursor:pointer}
#labRoot .lx-caption{font-size:13px;line-height:1.7;background:var(--bg);border-radius:9px;padding:10px 12px;margin:0 0 16px;color:var(--text)}
#labRoot .lx-tip{font-size:14px;line-height:1.85;color:var(--muted);margin:0}
#labRoot .lx-model{padding:13px 5px;text-align:center;color:var(--primary);background:var(--tint);border-radius:10px;margin:8px 0 13px;overflow:auto;font-size:15px}
#labRoot .lx-note{padding-top:15px;margin-top:15px;border-top:1px solid var(--edge)}
#labRoot .lab-layout>*{min-width:0;align-self:start}
@media(max-width:640px){#labRoot .lx-drawing{margin:13px -10px}#labRoot .lx-drawing svg{min-width:0}#labRoot .lx-nav button,#labRoot .lx-modes button{font-size:12px;padding:6px 8px}}
</style>`;
function page(){
 const {ctrl,extra}=solve();
 return css+`${labMenu(k)}
 <div class="lab-layout">
 <section class="card padded">
 <div class="lx-head"><h3>${ic('flask')} ${names[k]}</h3><div class="row playrow"><button data-motion type="button">${ic('play',15)} 自动演示</button><button data-lreset>重置</button></div></div>
 <div class="choicebar lx-modes" ${modes[k].length<2?'hidden':''}>${modes[k].map((name,i)=>`<button data-lmode="${i}" aria-pressed="${m===i}" class="${m===i?'selected':''}">${name}</button>`).join('')}</div>${extra}
 <div class="lx-drawing"><svg role="img" aria-label="${names[k]}动态示意图" viewBox="0 0 620 294"></svg></div>
 <div class="lx-caption"><strong>读图：</strong>${captions[k]}</div><div class="lx-ctrl">${ctrl.map(([i,title,min,max,step,unit])=>`<label><output data-lout="${i}">${v[i]} ${unit}</output>${title}<input type="range" aria-label="${title}" min="${min}" max="${max}" step="${step}" value="${v[i]}" data-linput="${i}" data-lunit="${unit}"></label>`).join('')}</div>
 <p class="lx-tip lx-note">${hints[k]}</p>
 </section><aside class="stack">
 <section class="card padded"><h3>实时读数</h3><dl class="lx-values" aria-live="polite"></dl></section>
 <section class="card padded"><h3>物理原理</h3><div class="lx-model"></div><p class="lx-tip lx-why"></p></section>
 ${button('tab','practice','开始同步练习','primary full','pen')}
 </aside></div>`;
}
function update(){
 const root=document.getElementById('labRoot');
 if(!root||!root.querySelector('.lx-drawing'))return;
 const {art,values,note,formula}=solve();
 root.querySelector('.lx-drawing svg').innerHTML=art;
 root.querySelector('.lx-values').innerHTML=values.map(([key,n])=>`<div><dt>${key}</dt><dd>${n}</dd></div>`).join('');
 root.querySelector('.lx-model').innerHTML=formula;
 root.querySelector('.lx-why').textContent=note;
}
document.addEventListener('input',e=>{
 const el=e.target;
 if(!el.matches('#labRoot [data-linput]'))return;
 const i=+el.dataset.linput;
 v[i]=+el.value;
 el.parentElement.querySelector('output').textContent=el.value+' '+el.dataset.lunit;
 update();
});
document.addEventListener('click',e=>{
 const el=e.target.closest('#labRoot [data-lmode],#labRoot [data-branch],#labRoot [data-lreset]');
 if(!el)return;
 stopMotion();
 if(el.hasAttribute('data-lreset'))init(k);
 else if(el.hasAttribute('data-branch'))branch=+el.dataset.branch;
 else {
  const next=+el.dataset.lmode;
  if(next===m)return;
  if(k===1){const C=88.541878*v[1]/v[0];lock=m?6:lock*C}
  m=next;
 }
 document.getElementById('labRoot').innerHTML=page();
 update();
});
window.labInit=init;window.labPage=page;window.labUpdate=update;
})();
