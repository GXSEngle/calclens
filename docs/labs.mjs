const el=(tag,cls='',s)=>{const n=document.createElement(tag);n.className=cls;if(s!==undefined)n.textContent=s;return n};
const f=v=>Math.abs(v)<1e-12?'0':String(+v.toPrecision(7));
const seq=(a,b,n)=>Array.from({length:n+1},(_,i)=>a+(b-a)*i/n);
const math=t=>{const n=el('div','formula');if(globalThis.katex)globalThis.katex.render(t,n,{displayMode:true,throwOnError:false});else n.textContent=t;return n;};
function field(p,label,node){const w=el('label','field',label);w.append(node);p.append(w);return node;}
function input(p,label,type,min,max,step,value){return field(p,label,Object.assign(el('input'),{type,min,max,step,value}));}
const range=(p,l,...args)=>input(p,l,'range',...args);
const num=(p,l,...args)=>input(p,l,'number',...args);
const valid=i=>i.value!==''&&Number.isFinite(i.valueAsNumber)&&i.valueAsNumber>=+i.min&&i.valueAsNumber<=+i.max;
function select(p,l,choices){const s=el('select');for(const [value,title] of choices){const o=el('option','',title);o.value=value;s.append(o)}return field(p,l,s);}
function experiment(c,intro,note){
 const lead=el('p','lede',intro),fields=el('div','fields controls'),canvas=el('div','canvas'),status=el('p','caption'),details=el('div');
 status.setAttribute('role','status');c.replaceChildren(lead,fields,canvas,status,details,el('p','note',note));
 const connect=draw=>{let id=0;const run=()=>{id=0;const [p,s,...nodes]=draw();canvas.replaceChildren(...(p?[p.svg]:[]));status.textContent=s;details.replaceChildren(...nodes)};
 fields.addEventListener('input',()=>{if(!id)id=requestAnimationFrame(run)});run();};
 return {fields,connect};
}
function graph([left,right,bottom,top],label){
 const x=a=>53+598*(a-left)/(right-left),y=b=>309-283*(b-bottom)/(top-bottom);
 const S='http://www.w3.org/2000/svg',svg=document.createElementNS(S,'svg');
 const make=(tag,attr,cls,txt)=>{const n=document.createElementNS(S,tag);for(const [k,v] of Object.entries(attr))n.setAttribute(k,v);if(cls)n.setAttribute('class',cls);if(txt!=null)n.textContent=txt;svg.append(n);return n;};
 svg.setAttribute('viewBox','0 0 680 357');svg.setAttribute('role','img');svg.setAttribute('aria-label',label);
 const line=(a,b,c,d,cls='axis')=>make('line',{x1:x(a),y1:y(b),x2:x(c),y2:y(d)},cls);
 const text=(a,b,t)=>make('text',{x:x(a),y:y(b),'text-anchor':'middle'},'graphtext',t);
 const point=(a,b,cls='point',r=4.5)=>make('circle',{cx:x(a),cy:y(b),r},cls);
 const poly=(pts,cls='rect')=>make('polygon',{points:pts.map(([a,b])=>x(a)+','+y(b)).join(' ')},cls);
 const rect=(a,b,h,cls)=>make('rect',{x:x(Math.min(a,b)),y:y(Math.max(0,h)),width:Math.abs(x(b)-x(a)),height:Math.abs(y(h)-y(0))},cls);
 const path=(pts,cls='curve')=>{let d='',prev=false;for(const [a,b] of pts){if(!Number.isFinite(b)||a<left-1e-7||a>right+1e-7||b<bottom-1e-7||b>top+1e-7){prev=false;continue;}d+=(prev?' L':' M')+x(a)+' '+y(b);prev=true;}if(d)make('path',{d},cls)};
 const curve=(func,a=left,b=right,cls='curve')=>path(seq(a,b,240).map(v=>[v,func(v)]),cls);
 const ay=bottom<=0&&top>=0?0:bottom,ax=left<=0&&right>=0?0:left;
 const dy=(top-bottom)*.064,dx=(right-left)*.046;
 line(left,ay,right,ay);line(ax,bottom,ax,top);
 for(const v of seq(left,right,4)){line(v,ay-dy*.2,v,ay+dy*.2);text(v,ay-dy,String(+v.toPrecision(3)));}
 for(const v of seq(bottom,top,4))if(Math.abs(v-ay)>dy/2){line(ax-dx*.18,v,ax+dx*.18,v);text(ax-dx,v,String(+v.toPrecision(3)));}
 return {svg,line,point,poly,rect,path,curve};
}
const functions={
 square:[x=>x*x,x=>x*x*x/3,'x^2','x^3/3',(a,b)=>a<0&&b>0?[0]:[]],
 linear:[x=>x,x=>x*x/2,'x','x^2/2',()=>[]],
 cos:[Math.cos,Math.sin,'\\cos x','\\sin x',(a,b)=>[-3,-2,-1,0,1,2,3].map(k=>k*Math.PI).filter(x=>x>a&&x<b)]
};
const offsets={left:0,right:1,mid:.5};
const exactArea=(A,B,key)=>{
 if(A===B)return '0';
 if(key==='cos')return '\\sin('+f(B)+')-\\sin('+f(A)+')';
 if(!Number.isInteger(A)||!Number.isInteger(B))return '';
 const n=key==='square'?3:2;
 let top=B**n-A**n, bottom=n;
 const gcd=(a,b)=>b?gcd(b,a%b):a;
 const d=gcd(Math.abs(top),bottom);
 top/=d;bottom/=d;
 return bottom===1?String(top):(top<0?'-':'')+'\\frac{'+Math.abs(top)+'}{'+bottom+'}';
};
export function computeRiemann(a,b,n,fn,F,where){
 const h=(b-a)/n,xs=Array.from({length:n},(_,i)=>a+(i+offsets[where])*h);
 return {h,xs,sum:h*xs.reduce((s,x)=>s+fn(x),0),exact:F(b)-F(a)};
}
function riemann(c){
 const {fields:p,connect}=experiment(c,'先从区间长度算每一份的宽度，再由取样法倒推出样点。','绿矩形向上，橙矩形向下。反向积分时带方向的 Δx 为负；取样方式仍按从 a 到 b 的前进顺序。');
 const opt=select(p,'被积函数',[['square','x²'],['linear','x'],['cos','cos x']]);
 const a=num(p,'积分下限 a',-10,10,'any',0),b=num(p,'积分上限 b',-10,10,'any',2);
 const n=range(p,'等分数 n',1,100,1,8),where=select(p,'取样方式',[['right','右端点'],['left','左端点'],['mid','中点']]);
 connect(()=>{
  if(!valid(a)||!valid(b))return [null,'请输入 −10 至 10 之间的有效上下限。'];
  const A=+a.value,B=+b.value,N=+n.value,T=where.value,[fn,F,tag,primitive,extrema]=functions[opt.value];
  const {h,xs,exact,sum}=computeRiemann(A,B,N,fn,F,T),L=Math.min(A,B),U=Math.max(A,B),dx=Math.max(.15,(U-L)*.1);
  const vals=[0,fn(L),fn(U),...extrema(L,U).map(fn)],lo=Math.min(...vals),hi=Math.max(...vals),dy=Math.max(.15,(hi-lo)*.16);
  const g=graph([L-dx,U+dx,lo-dy,hi+dy],'函数曲线和 '+N+' 个取样矩形');
  if(h!==0)for(let k=0;k<N;k++){const v=fn(xs[k]);g.rect(A+k*h,A+(k+1)*h,v,v<0?'rect negative':'rect');if(N<=20)g.point(xs[k],v,'point',2.7);}
  else g.point(A,fn(A));
  g.curve(fn,L,U);
  const k={right:'k',left:'(k-1)',mid:'(k-\\frac12)'}[T];
  const hand=A===0&&B===2&&T==='right'&&opt.value==='square';
  return [g,'n = '+N+'；Δx ≈ '+f(h)+'；矩形和 ≈ '+f(sum)+'；准确积分的数值 ≈ '+f(exact)+'；绝对误差 ≈ '+f(Math.abs(sum-exact))+'。',
   math('\\Delta x=\\frac{b-a}{n},\\qquad S_n=\\Delta x\\sum_{k=1}^{'+N+'}f\\left('+f(A)+'+'+k+'\\Delta x\\right)'),
   math('\\int_{'+f(A)+'}^{'+f(B)+'}'+tag+'\\,dx=\\left['+primitive+'\\right]_{'+f(A)+'}^{'+f(B)+'}'+(exactArea(A,B,opt.value)?'='+exactArea(A,B,opt.value):'')),
   el('p','caption',hand?'这正是 x² 在 [0,2] 上的右端点和：Δx=2/n，xₖ=2k/n，每项是 8k²/n³；利用平方和公式得极限 8/3。':h===0?'零长度区间的和、积分都为 0。':'改变 n 和取样点，观察绝对误差。')];
 });
}
function limit(c){
 const {fields:p,connect}=experiment(c,'左右两条路走向同一点时，高度相同吗？','空心圆是分支在端点不取的高度；实心点表示该点的函数值。');
 const type=select(p,'情形',[['jump','左右不同'],['hole','左右相同、点值不同'],['cont','连续']]),d=range(p,'离 0 的距离 δ',.01,1,.01,.65);
 connect(()=>{const D=+d.value,b=type.value==='jump'?2:1,v=type.value==='cont'?1:2.9,g=graph([-1.5,1.5,-.9,4.6],'分支曲线、左右样点与单独点值');
 g.curve(x=>1+x,-1.5,0);g.curve(x=>b+x*x,0,1.5);
 for(const yy of new Set([1,b])){const n=g.point(0,yy,'',5);n.setAttribute('fill','var(--paper)');n.setAttribute('stroke','var(--forest)');}
 g.point(0,v);g.point(-D,1-D);g.point(D,b+D*D);
 return [g,'δ = '+f(D)+'；左样值 '+f(1-D)+'；右样值 '+f(b+D*D)+'；点值 '+f(v)+'。',math('\\lim_{x\\to0^-}f(x)=1,\\quad\\lim_{x\\to0^+}f(x)='+b+',\\quad f(0)='+v),el('p','caption',b!==1?'左右极限不等，因此双侧极限不存在。':v!==1?'双侧极限存在，但不等于点值。':'两侧极限相同且等于点值，因此连续。')];});
}
function taylor(c){
 const {fields:p,connect}=experiment(c,'在 0 附近逐阶逼近 eˣ。拖动位置，观察从中心走远通常要付出什么代价。','实线是原函数，虚线是多项式；余项中的 ξ 位于 0 与 x 之间。');
 const n=range(p,'阶数 n',0,10,1,2),x=range(p,'比较位置 x',-2,2,.02,1.5);
 const poly=(x,n)=>{let t=1,s=1;for(let k=1;k<=n;k++){t*=x/k;s+=t;}return s;};
 connect(()=>{const N=+n.value,X=+x.value,a=poly(X,N),b=Math.exp(X),g=graph([-2,2,-1,8],'指数函数及 '+N+' 阶泰勒多项式');g.curve(Math.exp);g.curve(x=>poly(x,N),-2,2,'compare');g.point(X,a);g.point(X,b);return [g,'n = '+N+'；x = '+f(X)+'；原函数 ≈ '+f(b)+'；近似 ≈ '+f(a)+'；误差 ≈ '+f(Math.abs(a-b))+'。',math('P_n(x)=\\sum_{k=0}^{n}\\frac{x^k}{k!},\\quad e^x-P_n(x)=\\frac{e^\\xi x^{n+1}}{(n+1)!}')];});
}
function secant(c){
 const {fields:p,connect}=experiment(c,'固定基点，再拖动另一个点。割线斜率怎样逐渐趋向切线斜率？','虚线为割线，细实线为切线；两点重合时差商没有定义，导数取差商的极限。');
 const a=range(p,'基点 a',-1.4,1.4,.05,.5),h=range(p,'与基点的有向间距 h',-1.5,1.5,.025,1);
 connect(()=>{const A=+a.value,H=+h.value,X=A+H,g=graph([-3,3,-4,9],'抛物线、割线、切线及两个点');g.curve(x=>x*x);g.curve(x=>A*A+2*A*(x-A),-3,3,'axis');g.point(A,A*A);if(H){g.curve(x=>A*A+(2*A+H)*(x-A),-3,3,'compare');g.point(X,X*X);}return [g,'a = '+f(A)+'；h = '+f(H)+'；'+(H?'割线斜率 '+f(2*A+H):'差商未定义')+'；切线斜率 '+f(2*A)+'。',math('\\frac{(a+h)^2-a^2}{h}=2a+h\\ (h\\ne0),\\qquad f\\,\\prime(a)=2a')];});
}
function monotone(c){
 const {fields:p,connect}=experiment(c,'沿曲线拖动 x，观察导数的符号与局部升降。','实线为 f，虚线为 f′。导数为零不是保证极值的充分条件；此例恰好在两个驻点都换号。');
 const x=range(p,'横坐标 x',-2,2,.025,.6);
 connect(()=>{const X=+x.value,F=x=>x*x*x-3*x,D=x=>3*x*x-3,g=graph([-2.1,2.1,-4,10.5],'三次函数和导数函数');g.curve(F);g.curve(D,-2.1,2.1,'compare');g.point(X,F(X));g.point(X,D(X));return [g,'x = '+f(X)+'；函数值 ≈ '+f(F(X))+'；导数 ≈ '+f(D(X))+'。',math('f(x)=x^3-3x,\\quad f\\,\\prime(x)=3(x^2-1)')];});
}
function tiny(c){
 const {fields:p,connect}=experiment(c,'横、纵轴都用十为底的对数。拖动 x 观察阶数不同的量之间的距离如何扩大。','实线、虚线、细实线分别对应 x、x²、x³。这里 x>0，才能画实数对数图。');
 const z=range(p,'横坐标 log₁₀x',-5,0,.05,-1);
 connect(()=>{const t=+z.value,x=10**t,g=graph([-5,0,-15.6,.5],'一次、二次、三次幂的对数图');g.curve(v=>v);g.curve(v=>2*v,-5,0,'compare');g.curve(v=>3*v,-5,0,'axis');for(const n of [1,2,3])g.point(t,n*t);return [g,'x ≈ '+f(x)+'；x²/x = x³/x² ≈ '+f(x)+'。',math('\\log_{10}(x^m)=m\\log_{10}x,\\quad x^{m+1}=o(x^m)\\ (x\\to0^+)')];});
}
function newton(c){
 const {fields:p,connect}=experiment(c,'每一次都看切线和横轴相交在哪里，再用交点接着算。','此题从所选正初值收敛至 √2。一般方程还需检查初值与接近零的导数。');
 const v=range(p,'初值 x₀',.75,2.7,.01,2.3),n=range(p,'迭代步数',1,7,1,2);
 connect(()=>{const X=+v.value,N=+n.value,g=graph([0,3,-2.3,8],'牛顿法的切线交点'),fn=x=>x*x-2;g.curve(fn);g.point(Math.sqrt(2),0);const values=[X];for(let k=0;k<N;k++){const a=values.at(-1),b=(a+2/a)/2;values.push(b);g.line(a,0,a,fn(a));g.line(a,fn(a),b,0,'compare');g.point(b,0,'point',3.4);}return [g,'最后近似 '+f(values.at(-1))+'；残差 |x²−2| ≈ '+f(Math.abs(fn(values.at(-1))))+'。',math('x_{k+1}=x_k-\\frac{x_k^2-2}{2x_k}=\\frac12\\left(x_k+\\frac2{x_k}\\right)'),el('p','caption',values.map((q,i)=>'x'+i+' = '+f(q)).join('；')+'。')];});
}
function signed(c){
 const {fields:p,connect}=experiment(c,'拖动积分右端点，让正、负区域互相抵消。','这里 f(x)=x、下限为 −2。算几何面积则把负区域也作为正数加起来。');
 const b=range(p,'积分右端点 b',-1.8,3,.05,2);
 connect(()=>{const B=+b.value,O=Math.min(B,0),neg=(4-O*O)/2,pos=B>0?B*B/2:0,g=graph([-2.35,3.25,-2.4,3.4],'定积分的正面积与负面积');g.poly([[-2,0],[-2,-2],[O,O],[O,0]],'rect negative');if(B>0)g.poly([[0,0],[B,B],[B,0]]);g.curve(x=>x);g.point(B,B);return [g,'正区面积 '+f(pos)+'；负区面积 '+f(neg)+'；净积分 '+f(pos-neg)+'；总几何面积 '+f(pos+neg)+'。',math('\\int_{-2}^{'+f(B)+'}x\\,dx='+f(pos-neg)+',\\quad\\int_{-2}^{'+f(B)+'}|x|\\,dx='+f(pos+neg))];});
}
function accumulated(c){
 const {fields:p,connect}=experiment(c,'边拖动积分上限，边比较累积函数的局部斜率和原函数的高度。','实线是 A(x)，虚线是 f(x)，细线是 A 在当前点的切线。A′(x)=f(x)，但 A(x) 并不等于 f(x)。');
 const x=range(p,'上限 x',-3.1,3.1,.05,1);
 connect(()=>{const X=+x.value,g=graph([-3.35,3.35,-1.38,1.38],'累积函数与被积函数');g.curve(Math.sin);g.curve(Math.cos,-3.35,3.35,'compare');g.point(X,Math.sin(X));g.point(X,Math.cos(X));g.curve(v=>Math.sin(X)+Math.cos(X)*(v-X),Math.max(-3.35,X-.35),Math.min(3.35,X+.35),'axis');return [g,'x = '+f(X)+'；A(x) ≈ '+f(Math.sin(X))+'；A′(x) ≈ '+f(Math.cos(X))+'。',math('A(x)=\\int_0^x\\cos t\\,dt=\\sin x,\\qquad A\\,\\prime(x)=\\cos x')];});
}
function symmetry(c){
 const {fields:p,connect}=experiment(c,'把左右端点一起移动，比较奇函数的抵消与偶函数的翻倍。','这些等式用到了区间关于 0 对称，不能直接用于任意区间。');
 const k=select(p,'函数类型',[['odd','奇函数：x'],['even','偶函数：x²']]),a=range(p,'端点距离 a',.2,2,.05,1.5);
 connect(()=>{const A=+a.value,odd=k.value==='odd',fn=odd?(x=>x):(x=>x*x),g=graph([-2.25,2.25,odd?-2.4:-.55,odd?2.4:5.4],'左右对称区域');g.poly([[-A,0],...seq(-A,0,55).map(v=>[v,fn(v)]),[0,0]],odd?'rect negative':'rect');g.poly([[0,0],...seq(0,A,55).map(v=>[v,fn(v)]),[A,0]]);g.curve(fn);return [g,'a = '+f(A)+'；整个区间积分 '+(odd?'为 0':'≈ '+f(2*A**3/3))+'。',math(odd?'\\int_{-a}^a x\\,dx=0':'\\int_{-a}^a x^2\\,dx=2\\int_0^a x^2\\,dx=\\frac{2a^3}{3}')];});
}
function volume(c){
 const {fields:p,connect}=experiment(c,'把 y=x 下方区域绕 x 轴转一圈。看截面的半径怎样决定体积元素。','曲线围出圆锥母线，椭圆线只是圆盘截面的示意投影；计算用真实圆盘面积。');
 const b=range(p,'右端点 b',.5,3,.05,2),u=range(p,'x 在区间内的比例',0,1,.02,.55);
 connect(()=>{const B=+b.value,X=B*(+u.value),g=graph([-.35,3.65,-3.5,3.5],'圆锥母线及可移动圆盘截面');g.poly([[0,0],[B,B],[B,-B]]);g.curve(x=>x,0,B);g.curve(x=>-x,0,B);const circle=x=>seq(0,2*Math.PI,100).map(t=>[x+.16*x*Math.cos(t),x*Math.sin(t)]);g.path(circle(B));if(X>0)g.path(circle(X),'compare');return [g,'b = '+f(B)+'；x ≈ '+f(X)+'；截面面积 ≈ '+f(Math.PI*X*X)+'；总体积 ≈ '+f(Math.PI*B**3/3)+'。',math('dV=\\pi x^2\\,dx,\\quad V=\\int_0^b\\pi x^2\\,dx=\\frac{\\pi b^3}{3}')];});
}
function ode(c){
 const {fields:p,connect}=experiment(c,'每根小线只表达局部斜率。拖动初值，看整条解曲线如何沿线场前进。','零初值给出 y≡0；在用分离变量除以 y 前先检查零解。');
 const k=range(p,'方程参数 k',-1.5,1.5,.05,.65),a=range(p,'初值 y(0)',-2.5,2.5,.05,1);
 connect(()=>{const K=+k.value,A=+a.value,g=graph([-2.7,2.7,-3.3,3.3],'一阶方程方向场及所选初值的解曲线');for(const x of seq(-2.4,2.4,16))for(const y of seq(-2.9,2.9,11)){const s=K*y,d=.12/Math.hypot(1,s);g.line(x-d,y-s*d,x+d,y+s*d);}g.curve(x=>A*Math.exp(K*x));g.point(0,A);return [g,'k = '+f(K)+'；y(0) = '+f(A)+'；y(1) ≈ '+f(A*Math.exp(K))+'。',math('y\\,\\prime=ky,\\qquad y(x)=y(0)e^{kx}')];});
}
const specs=[
 ['riemann','黎曼和：矩形怎样拼成积分','自选区间和取样，比较积分近似和误差。',riemann],
 ['limits','左右逼近','把点值和两个单侧极限分开看。',limit],
 ['infinitesimal','无穷小阶数','用对数视图比较三个不同阶数。',tiny],
 ['taylor','泰勒逐阶逼近','同时调整展开阶数和比较位置。',taylor],
 ['secant','割线变切线','跟踪差商怎样趋于导数。',secant],
 ['monotone','导数符号与单调性','辨认上升、下降与驻点。',monotone],
 ['newton','牛顿切线迭代','从切线的交点开始找根。',newton],
 ['signed','净面积与几何面积','理解为什么横轴以下面积被减掉。',signed],
 ['accumulated','变上限积分','比较累积量的斜率与原函数。',accumulated],
 ['symmetry','区间对称与奇偶性','比较抵消和翻倍。',symmetry],
 ['volume','旋转体截面','从圆盘面积构造旋转体体积。',volume],
 ['ode','微分方程方向场','让短线告诉你解曲线怎样生长。',ode]
];
export const labList=specs.map(x=>x.slice(0,3));
export function mountLab(container,id){const item=specs.find(x=>x[0]===id);if(!item){container.replaceChildren(el('p','','未找到此实验。'));return false;}item[3](container);return true;}
