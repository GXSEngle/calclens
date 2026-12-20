import * as ab from './content/ab.mjs';
import * as c from './content/c.mjs';
import * as df from './content/df.mjs';
import * as eg from './content/eg.mjs';
import {questions} from './content/practice.mjs';
import {labList,mountLab} from './labs.mjs';
import {groups,newState,validateState,grade,recordAttempt,shuffled} from './model.mjs';

const methods=[...ab.methods,...c.methods,...df.methods,...eg.methods].sort((a,b)=>a[0].localeCompare(b[0]));
const overview=[...ab.overview,...c.overview,...df.overview,...eg.overview].sort((a,b)=>+a[0]-+b[0]);
const byId=Object.fromEntries(methods.map(m=>[m[0],m]));
const el=(id)=>document.getElementById(id);
const main=el('main'), sr=el('announcement'), storeKey='calculus-atlas:v1';
let state=newState(), storageOk=true, cleanup=null, mix=null;
try{const saved=localStorage.getItem(storeKey);if(saved)state=validateState(JSON.parse(saved));localStorage.setItem(storeKey,JSON.stringify(state))}catch{storageOk=false}
function save(){try{localStorage.setItem(storeKey,JSON.stringify(state));storageOk=true}catch{storageOk=false;sr.textContent='无法写入浏览器存档，建议立即导出。'}}
function theme(){const v=state.theme;if(v==='system')delete document.documentElement.dataset.theme;else document.documentElement.dataset.theme=v;el('theme').value=v}
el('theme').onchange=e=>{state.theme=e.target.value;save();theme()};theme();
const T=String.raw;
const esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const mr=(t,display=false)=>{if(!t)return '';try{return window.katex.renderToString(String(t),{displayMode:display,throwOnError:true,strict:'ignore',trust:false})}catch{return esc(t)}};
const rich=x=>String(x??'').split(/(\$[^$\n]+\$)/g).map(v=>v.startsWith('$')&&v.endsWith('$')?mr(v.slice(1,-1)):esc(v)).join('');
const f=(t,large=false)=>'<div class="formula'+(large?' big':'')+'">'+mr(t,true)+'</div>';
const num=n=>String(n).padStart(2,'0');
const ep=(n)=>encodeURIComponent(n);
const page=(over,title,lead)=>'<header class="pagehead"><p class="eyebrow">'+esc(over)+'</p><h1>'+esc(title)+'</h1>'+(lead?'<p class="lede">'+esc(lead)+'</p>':'')+'</header>';
const methodLink=m=>'<a class="methodLink" href="#method/'+m[0]+'"><b class="index">'+m[0]+'</b><span>'+esc(m[1])+'<small>'+esc(m[2])+'</small></span></a>';
const modes={Learn:'学习',Review:'复习',Challenge:'挑战'};
function modeBar(){return '<div class="modebar"><span class="tag">阅读模式</span><div class="row" style="margin:0">'+Object.entries(modes).map(([k,v])=>'<button data-mode="'+k+'" aria-pressed="'+(state.mode===k)+'">'+v+' <small>'+k+'</small></button>').join('')+'</div></div>'}
function bindModes(){main.querySelectorAll('[data-mode]').forEach(b=>b.onclick=()=>{state.mode=b.dataset.mode;save();const name=state.mode;route(false);main.querySelector('[data-mode="'+name+'"]')?.focus()})}
const last=(id)=>{state.recent=[id,...state.recent.filter(x=>x!==id)].slice(0,20);save()};
function home(){
 main.innerHTML='<section class="hero"><div><p class="eyebrow">高等数学解题图谱</p><h1>Calc<em>lens</em></h1><p class="motto">See the structure. Find the method.</p><p class="submotto"><strong>看见结构，找到方法。</strong></p></div><div class="canvas"><div id="heroGraph"></div><div class="fields"><label class="field">拖动割线端点 <input id="heroH" type="range" min="-1.4" max="1.4" step=".05" value=".8"></label><output id="heroSlope"></output></div><p class="caption">固定曲线上一点，当第二点靠近时，割线如何变成切线？</p></div></section><div class="entries">'+[['overview','知识速览','Overview','从极限到微分方程，先看知识的来龙去脉。'],['methods','解题图谱','Methods','先识别信号，再构造下一步。'],['practice','思维训练','Practice','先做选择或尝试变形，再对照解析。'],['lab','数学实验室','Laboratory','拖动参数，让数学结构自己显现。']].map((a,i)=>'<a class="entry" href="#'+a[0]+'"><span class="number">0'+(i+1)+'</span><span><b>'+a[1]+'</b><small>'+a[2]+' · '+a[3]+'</small></span></a>').join('')+'</div><section class="feature"><div><p class="eyebrow">一眼识别 · 01</p><h2>怎样想到要添一个 x？</h2><p>看到三次分子与二次分母，先问能不能造出一个整多项式，再观察余项能不能凑成分母的导数。</p><a class="button" href="#method/C13">打开分步推导</a></div><div class="formula-box">'+f(T`\frac{x^3}{x^2+1}=x-\frac{x}{x^2+1}`,true)+'</div></section>';
 const h=el('heroH'), draw=()=>{let d=Number(h.value), m=2+d, x=v=>38+(v+1.45)*100, y=v=>262-39*v;let p=[];for(let i=0;i<=100;i++){let v=-1.45+4.02*i/100;p.push(x(v).toFixed(2)+','+y(v*v).toFixed(2))}
 el('heroGraph').innerHTML='<svg viewBox="0 0 460 290" role="img" aria-label="抛物线 y 等于 x 的平方，以及过 x 等于 1 的割线"><line class="axis" x1="28" x2="446" y1="262" y2="262"/><line class="axis" x1="'+x(0)+'" x2="'+x(0)+'" y1="8" y2="272"/><polyline class="curve" points="'+p.join(' ')+'"/><line class="compare" x1="'+x(.1)+'" y1="'+y(1-.9*m)+'" x2="'+x(2.52)+'" y2="'+y(1+1.52*m)+'"/><circle class="point" cx="'+x(1)+'" cy="'+y(1)+'" r="4"/><circle class="point" cx="'+x(1+d)+'" cy="'+y((1+d)**2)+'" r="4"/><text x="12" y="20" class="graphtext">y = x²</text></svg>';
 el('heroSlope').textContent=d===0?'切线斜率 2':'割线斜率 '+Number(m.toFixed(2))};h.oninput=draw;draw();
}
function overviewPage(section){
 let wrap='<div class="reading">'+page('Part I / Overview','知识速览','七章抓主线。先核对公式条件，再从知识点进入相应的方法和例题。')+'<details class="toc"><summary>本页目录</summary>'+overview.map(o=>'<a class="button routeLink" href="#overview/'+Number(o[0])+'">'+num(o[0])+' '+esc(o[1])+'</a>').join('')+'</details>';
 for(const [n,title,desc,topics] of overview){wrap+='<details class="chapter" '+((!section&&+n===1)||+section===+n?'open':'')+'><summary><span class="index">'+num(n)+'</span> '+esc(title)+'</summary><p>'+rich(desc)+'</p>'+topics.map(([names,rule,formula,id])=>'<section class="topic"><h3>'+esc(names)+'</h3><p>'+rich(rule)+'</p>'+f(formula)+(byId[id]?'<a href="#method/'+esc(id)+'">看方法与例题 · '+esc(id)+'</a>':'')+'</section>').join('')+'</details>'}
 main.innerHTML=wrap+'</div>';
}
const decision=[
 ['A','代入后出现 0/0', ['分子分母有共同零点','根式相减','相减后低阶项消掉','可导且求导后更简单'],[['A02'],['A03','A18'],['A04','A07','A12'],['A06']]],
 ['B','要求复杂函数的导数',['有明显内外层','x 和 y 混在等式里','底数和指数都含 x','函数由积分上限定义'],[['B03'],['B04'],['B06','B07'],['B12']]],
 ['C','需要找一个原函数',['分子接近分母导数','分子次数不低于分母','多项式乘指数或三角函数','根式内是平方差'],[['C02','C03'],['C13','C14'],['C05','C06','C09'],['C10','C17']]],
 ['D','需要算有上下限的积分',['对称区间','含绝对值或分段','无限区间或瑕点','带 k/n 的和式'],[['D03','D05'],['D09','D10'],['D12','D13'],['D02','A13']]],
 ['E','要证明存在、唯一或不等式',['找一个导数为零的点','两个函数的变化量有关','根的个数或不等式'],[['E01','E02'],['E03'],['E07','E08','E09']]],
 ['F','要从图形建立积分',['两条曲线围成面积','绕轴旋转','要求弧长'],[['F01'],['F02','F03'],['F05']]],
 ['G','需要解微分方程',['可把同一变量放在一起','只含 y/x','一阶线性 y 项','常系数线性方程'],[['G02'],['G03','G04'],['G05'],['G07','G08']]]
];
function methodsPage(g){
 main.innerHTML='<div class="wide">'+page('Part II / Methods','解题图谱','没有万能公式。先描述题目给你的信号，再比较候选方法与适用条件。')+'<section class="formula-box"><h2>方法决策树</h2><div class="fields"><label class="field">第 1 步 · 题目目标<select id="decisionRoot"><option value="">选择一种目标</option>'+decision.map(d=>'<option value="'+d[0]+'">'+d[1]+'</option>').join('')+'</select></label><label class="field">第 2 步 · 观察到的结构<select id="decisionChild" disabled></select></label></div><div id="decisionOut" aria-live="polite"></div></section><div class="row"><a class="button" href="#methods">全部</a>'+Object.entries(groups).map(([k,v])=>'<a class="button" href="#methods/'+k+'" '+(g===k?'aria-current="page"':'')+'>'+k+' · '+v+'</a>').join('')+'<a class="button" href="#formulas">公式速查</a></div><div class="fields"><label class="field">查找方法<input id="methodFilter" type="search" placeholder="填写名称、适用条件或结构"></label><label class="field">结构标签<select id="tagFilter"><option value="">全部标签</option>'+[...new Set(methods.filter(m=>!g||m[0][0]===g).map(m=>m[2]))].sort((a,b)=>a.localeCompare(b,'zh')).map(t=>'<option>'+esc(t)+'</option>').join('')+'</select></label></div><section id="methodList" class="methodList"></section></div>';
 const dr=el('decisionRoot'),dc=el('decisionChild'),dOut=el('decisionOut');
 const decide=()=>{let d=decision.find(x=>x[0]===dr.value);dc.disabled=!d;dc.innerHTML='<option value="">选择一个信号</option>'+(d?d[2].map((s,i)=>'<option value="'+i+'">'+s+'</option>').join(''):'');dOut.innerHTML=''};
 dr.onchange=decide;dc.onchange=()=>{let d=decision.find(x=>x[0]===dr.value);dOut.innerHTML=dc.value===''?'':'<p class="caption">这些是候选方法，不是机械判定。先核对适用条件。</p>'+d[3][+dc.value].map(k=>byId[k]).filter(Boolean).map(methodLink).join('')};decide();
 const list=()=>{let q=el('methodFilter').value.trim().toLowerCase(),tag=el('tagFilter').value;
 const ms=methods.filter(m=>(!g||m[0][0]===g)&&(!tag||m[2]===tag)&&m.slice(0,5).some(x=>String(x).toLowerCase().includes(q)));
 el('methodList').innerHTML='<p class="caption">'+ms.length+' 项方法</p>'+Object.entries(groups).map(([k,v])=>{let a=ms.filter(m=>m[0][0]===k);return a.length?'<h3 style="margin-top:1.25rem">'+v+'</h3>'+a.map(methodLink).join(''):''}).join('')};el('methodFilter').oninput=list;el('tagFilter').onchange=list;list();
}
function formulas(){main.innerHTML='<div class="reading">'+page('Quick reference','公式速查','按章查找。每一条同时保留使用条件。')+overview.map(([n,title,_,topics])=>'<details class="chapter"><summary>'+num(n)+' · '+esc(title)+'</summary>'+topics.map(([t,c,x,id])=>'<div class="topic"><h3>'+esc(t)+'</h3>'+f(x)+'<p>'+rich(c)+'</p>'+(byId[id]?'<a href="#method/'+esc(id)+'">看例题</a>':'')+'</div>').join('')+'</details>').join('')+'</div>';}
const expl=(label,content)=>'<div class="step"><b>'+label+'</b><div>'+rich(content)+'</div></div>';
function methodPage(id){
 const m=byId[id];if(!m){notfound();return}
 last(id);
 const [,name,tag,signal,condition,prompt,steps,result,pitfall,verify,transfer]=m;
 const here=methods.indexOf(m), prev=methods[here-1], next=methods[here+1], group=groups[id[0]];
 const related=methods.filter(x=>x!==m&&x[0][0]===m[0][0]).sort((a,b)=>Math.abs(methods.indexOf(a)-here)-Math.abs(methods.indexOf(b)-here)).slice(0,3);
 const complete=state.seen.includes(id), star=state.stars.includes(id);
 const learn=state.mode==='Learn',review=state.mode==='Review',challenge=state.mode==='Challenge';
 const explainBody=expl('观察 · 识别',signal)+expl('决策条件',condition)+steps.map((s,i)=>expl(i===0?'构造':'执行 '+num(i),s)).join('')+'<div class="formula-box"><b>结果</b>'+f(result,true)+'</div>'+expl('验证',verify)+'<aside class="note warning"><strong>易错点</strong> '+rich(pitfall)+'</aside>'+(transfer?(id[0]==='A'||id[0]==='B'?'<h3>迁移一题</h3>'+f(transfer):'<h3>迁移训练</h3><p>'+rich(transfer)+'</p>'):'');
 const matching=questions.filter(q=>q[2]===id);
 main.innerHTML='<article class="reading"><a href="#methods/'+(challenge?'':id[0])+'">返回'+esc(challenge?'解题图谱':group)+'</a>'+page(challenge?'Challenge / 独立解题':id+' / '+tag,challenge?'先独立尝试':name,'')+modeBar()+'<div class="pager"><button id="star" aria-pressed="'+star+'">'+(star?'已收藏':'收藏方法')+'</button><button id="seen" aria-pressed="'+complete+'">'+(complete?'已标记掌握':'标记掌握')+'</button></div><section aria-label="例题"><p class="eyebrow" style="margin-top:1.5rem">Worked example / 例题</p>'+f(prompt,true)+'</section>'+
 (challenge?'<p class="modeHint">先在草稿纸完成。此模式不会自动显示方法和提示。</p><details><summary>我做完了，核对解析</summary>'+explainBody+'</details>':review?expl('识别信号',signal)+expl('判断条件',condition)+expl('关键一步',steps[0])+'<div class="formula-box">'+f(result,true)+'</div><details><summary>展开完整推导</summary>'+explainBody+'</details>':(id==='C13'?'<div id="stepper"></div>':'')+(id==='C02'||id==='C03'?'<div id="structure"></div>':'')+explainBody)+
 '<section style="margin-top:2rem"><h3>换一题试试</h3>'+(matching.length?matching.map(q=>'<a class="button routeLink" href="#q/'+ep(q[0])+'">'+esc(q[1])+' · 难度 '+esc(q[3])+'</a>').join(''):'<a href="#practice/'+id[0]+'">到'+esc(group)+'训练</a>')+'</section><details><summary>相关方法</summary>'+related.map(methodLink).join('')+'</details><div class="row">'+(prev?'<a class="button" href="#method/'+prev[0]+'">上一节 · '+esc(prev[1])+'</a>':'')+(next?'<a class="button" href="#method/'+next[0]+'">下一节 · '+esc(next[1])+'</a>':'')+'</div></article>';
 if(challenge){main.querySelectorAll('article > section:not([aria-label]), article > details:not(:first-of-type), article > .row').forEach(node=>node.hidden=true)}
 bindModes();
 el('star').onclick=()=>{const i=state.stars.indexOf(id);i===-1?state.stars.push(id):state.stars.splice(i,1);save();el('star').textContent=i===-1?'已收藏':'收藏方法';el('star').setAttribute('aria-pressed',String(i===-1))};
 el('seen').onclick=()=>{const i=state.seen.indexOf(id);i===-1?state.seen.push(id):state.seen.splice(i,1);save();el('seen').textContent=i===-1?'已标记掌握':'标记掌握';el('seen').setAttribute('aria-pressed',String(i===-1))};
 if(el('stepper'))stepper();if(el('structure'))structure();
}
function stepper(){
 const data=[
 [T`\frac{x^3}{x^2+1}`,'观察：分子次数为 3，分母次数为 2。你想先得到一个什么样的商？'],
 [T`x(x^2+1)=x^3+\underbrace{x}_{\text{多出的项}}`,'试乘一次：为了造出 x³，试把分母乘以 x。右边多出一个 x。'],
 [T`\frac{x(x^2+1)\underbrace{-x}_{\text{减去多出的项}}}{x^2+1}`,'把多出来的量减掉，表达式没有变。这样第一项可以约掉整个分母。'],
 [T`x-\frac{x}{x^2+1}`,'剩余分式的分子 x 恰好是分母导数 2x 的一半。现在分别积分。'],
 [T`\frac{x^2}{2}-\frac12\ln(x^2+1)+C`,'验证：求导后合并分式，回到原来的被积函数。']];
 let i=0,timer=null,choice='';
 const root=el('stepper');root.className='formula-box';
 root.innerHTML='<h3>推导实验 · 先预测，再前进</h3><div id="stepContent" aria-live="polite"></div><div class="controls"><button id="backStep">上一步</button><button id="nextStep">下一步</button><button id="playStep">播放</button><button id="pauseStep">暂停</button><button id="restartStep">重播</button></div><details class="warning"><summary>试试另一条路：一开始令 u = x² + 1</summary><p class="caption">这条路并不错误，但只换掉分母就停下会留下 x²；继续写 x³dx = x²·x dx，且 x² = u−1，才得到 '+mr(T`\frac12\int\frac{u-1}{u}\,du`)+'。两条路都靠重写分子，不能把还含 x 的式子当成纯 u 的积分。</p></details>';
 const stop=()=>{clearInterval(timer);timer=null};
 const draw=()=>{let [formula,desc]=data[i];el('stepContent').innerHTML='<span class="index">'+(i+1)+' / '+data.length+'</span>'+f(formula,true)+'<p>'+esc(desc)+'</p>'+(i===0?'<div class="row"><button id="guess1" aria-pressed="'+(choice==='right')+'">用分母乘 x</button><button id="guess2" aria-pressed="'+(choice==='wrong')+'">直接约掉 x²</button></div><p class="caption">'+(choice==='right'?'这个方向可以造出所需的最高次项。点下一步检查多出什么。':choice==='wrong'?'x² 只是分母的一项，不是整个分母的因子；直接约掉会改变函数。':'先作出预测，再看下一步。')+'</p>':'');el('backStep').disabled=i===0;el('nextStep').disabled=i===data.length-1;if(i===0){el('guess1').onclick=()=>{choice='right';draw();el('guess1')?.focus()};el('guess2').onclick=()=>{choice='wrong';draw();el('guess2')?.focus()}}};
 const forward=()=>{if(i<data.length-1){i++;draw()}if(i===data.length-1)stop()};
 el('backStep').onclick=()=>{stop();i=Math.max(0,i-1);draw()};el('nextStep').onclick=()=>{stop();forward()};el('playStep').onclick=()=>{if(i===data.length-1)i=0;draw();stop();timer=setInterval(forward,1800)};el('pauseStep').onclick=stop;el('restartStep').onclick=()=>{stop();i=0;choice='';draw()};cleanup=stop;draw();
}
function structure(){
 const d=el('structure');d.className='formula-box';
 d.innerHTML='<h3>结构着色 · 谁在里面？</h3><div class="formula">'+mr(T`\int\!`)+' <span class="accent2">'+mr('2x')+'</span> <span class="accent3">'+mr(T`\cos`)+'</span>(<span class="accent1">'+mr('x^2')+'</span>) '+mr(T`\,dx`)+'</div><div class="controls"><button class="accent1">内层 x²</button><button class="accent2">内层导数 2x</button><button class="accent3">外层 cos</button></div><div id="structureText" aria-live="polite"></div>';
 const answers=['内层函数决定新变量：'+mr('u=x^2')+'。先从复合结构认出括号里面的部分。','配合 dx，内层导数组成 '+mr(T`du=2x\,dx`)+'，这块一起换掉，不能漏因子。','外层保持原样，只把输入改成 u：'+mr(T`\int\cos(u)\,du=\sin(u)+C`)+'。求导可回到原式。'];
 d.querySelectorAll('button').forEach((b,i)=>b.onclick=()=>{d.querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));el('structureText').innerHTML=answers[i]});
 el('structureText').textContent='点击任意标注，查看它在换元中的作用。';
}
const qt=Object.fromEntries(questions.map(q=>[q[0],q]));
const categories=[...new Set(questions.map(q=>q[1]))];
function qMarkup(q,{exam=false}={}){
 const [id,type,method,level,prompt,problem,options,correct]=q;
 return '<section class="question" data-question="'+esc(id)+'">'+(exam?'':'<p class="eyebrow">'+esc(type)+' · Level '+esc(level)+'</p>')+'<h3>'+rich(prompt)+'</h3>'+f(problem,true)+'<fieldset><legend>'+(correct.length>1?'可选择多项':'选择一项')+'</legend>'+options.map((x,i)=>'<label class="option"><input type="'+(correct.length>1?'checkbox':'radio')+'" name="'+esc(id)+'" value="'+i+'"><span>'+String.fromCharCode(65+i)+'. '+rich(x)+'</span></label>').join('')+'</fieldset>'+(exam?'':'<div class="row"><button class="primary" data-check>提交判断</button><button data-hint>给一个提示</button><button data-reset>重新作答</button></div><div data-hints></div><div data-feedback aria-live="polite"></div>')+'</section>';
}
function picked(node){return [...node.querySelectorAll('input:checked')].map(x=>+x.value)}
function answerNote(q,ok){return '<p class="result '+(ok?'':'bad')+'">'+(ok?'答对了':'再看看这个关键点')+' · '+q[7].map(i=>String.fromCharCode(65+i)).join('、')+'</p><p>'+rich(q[9])+'</p><a href="#method/'+esc(q[2])+'">回看相关方法</a>'}
function qPage(id){
 const q=qt[id];if(!q){notfound();return}
 main.innerHTML='<div class="reading"><a href="#practice">返回思维训练</a>'+page('Practice / 独立作答','先决定下一步','先在纸上试一试。只有需要时才揭开下一层提示。')+qMarkup(q)+'</div>';
 let n=0, submitted=false;const block=main.querySelector('[data-question]'), feedback=block.querySelector('[data-feedback]'), hints=block.querySelector('[data-hints]'), hint=block.querySelector('[data-hint]');
 hint.onclick=()=>{if(n<q[8].length){n++;hints.innerHTML=q[8].slice(0,n).map((v,i)=>'<p class="note"><b>提示 '+(i+1)+' </b>'+rich(v)+'</p>').join('')}hint.disabled=n>=q[8].length};
 block.querySelector('[data-check]').onclick=()=>{if(submitted)return;let p=picked(block);if(!p.length){feedback.textContent='先选择一个答案。';return}let ok=grade(p,q[7]);submitted=true;recordAttempt(state,id,ok,n);save();feedback.innerHTML=answerNote(q,ok);block.querySelectorAll('input').forEach(i=>i.disabled=true);block.querySelector('[data-check]').disabled=true;hint.disabled=true};
 block.querySelector('[data-reset]').onclick=()=>qPage(id);
}
function practicePage(g){
 main.innerHTML='<div class="reading">'+page('Practice / Thinking','思维训练','选择题型，练识别、构造和纠错。混合自测不会提前显示题目所属的方法。')+'<div class="row"><button class="primary" id="random">随机一题</button><button id="newExam">开始 7 题混合自测</button><a href="#sprint">考前冲刺</a></div><div class="fields"><label class="field">专题<select id="practiceGroup"><option value="">全部专题</option>'+Object.entries(groups).map(([k,v])=>'<option value="'+k+'"'+(g===k?' selected':'')+'>'+v+'</option>').join('')+'</select></label><label class="field">练习类型<select id="practiceType"><option value="">全部类型</option>'+categories.map(x=>'<option>'+esc(x)+'</option>').join('')+'</select></label></div><section id="queue" class="methodList"></section></div>';
 const pool=()=>questions.filter(q=>(!el('practiceGroup').value||q[2][0]===el('practiceGroup').value)&&(!el('practiceType').value||q[1]===el('practiceType').value));
 const list=()=>{const p=pool();el('queue').innerHTML='<p class="caption">'+p.length+' 道题 · 已提交记录保存在此浏览器</p>'+p.map((q)=>'<a class="methodLink" href="#q/'+ep(q[0])+'"><b class="index">'+esc(q[1])+'</b><span>'+rich(q[4])+'<small>Level '+esc(q[3])+(state.attempts[q[0]]?' · 已作答':'')+'</small></span></a>').join('')};
 el('practiceGroup').onchange=list;el('practiceType').onchange=list;list();
 el('random').onclick=()=>{let a=shuffled(pool());if(a.length)location.hash='#q/'+ep(a[0][0]);else sr.textContent='这个组合下没有练习。'};
 el('newExam').onclick=()=>{mix={ids:Object.keys(groups).flatMap(k=>shuffled(questions.filter(q=>q[2][0]===k)).slice(0,1)).map(q=>q[0]),responses:null};location.hash='#exam'};
}
function examPage(){
 if(!mix){main.innerHTML='<div class="reading">'+page('Practice / Mix','混合自测','从思维训练开启一组新题。不显示方法标签与提示。')+'<a class="button" href="#practice">返回思维训练</a></div>';return}
 let exam=mix.ids.map(id=>qt[id]);
 main.innerHTML='<div class="reading">'+page('Practice / Mix','混合自测','共 '+exam.length+' 题。不显示方法和提示；交卷后逐题分析。')+'<form id="examForm">'+exam.map((q,i)=>'<h3 style="margin-top:1.2rem">第 '+(i+1)+' 题</h3>'+qMarkup(q,{exam:true})+'<div id="examFeedback'+i+'"></div>').join('')+'<p id="examScore" class="result" aria-live="polite"></p><button id="submitExam" class="primary" type="submit">提交整组</button> <a href="#practice">回到思维训练</a></form></div>';
 const form=el('examForm');
 function report(){
 let score=0;const misses={};
 exam.forEach((q,i)=>{const ok=grade(mix.responses[i],q[7]);if(ok)score++;else misses[q[1]]=(misses[q[1]]??0)+1;el('examFeedback'+i).innerHTML=answerNote(q,ok)});
 el('examScore').textContent='答对 '+score+' / '+exam.length+(Object.keys(misses).length?'；失分集中：'+Object.entries(misses).sort((a,b)=>b[1]-a[1]).map(([a,n])=>a+' '+n+' 题').join('、'):'；本组没有错题');
 form.querySelectorAll('input').forEach(input=>input.disabled=true);el('submitExam').disabled=true;
 }
 if(mix.responses){
  [...form.querySelectorAll('[data-question]')].forEach((b,i)=>b.querySelectorAll('input').forEach(x=>x.checked=mix.responses[i].includes(+x.value)));report();
 }
 form.onsubmit=e=>{e.preventDefault();if(mix.responses)return;
 mix.responses=[...form.querySelectorAll('[data-question]')].map(picked);exam.forEach((q,i)=>recordAttempt(state,q[0],grade(mix.responses[i],q[7]),0));save();report();el('examScore').scrollIntoView({block:'center'});
 };
}
function sprint(){const selected=['A04','A06','A07','B03','B10','B12','C02','C06','C13','D02','D03','D13','E04','F03','G05','G07'];main.innerHTML='<div class="reading">'+page('Review / Sprint','考前冲刺','先辨认这批高频结构。它们是练习路线，不是对你的课程考试范围的预测。')+'<div class="row"><a class="button" href="#formulas">按章查公式</a><a class="button" href="#record">复盘错题</a></div>'+selected.map(k=>byId[k]).filter(Boolean).map(methodLink).join('')+'</div>'}
function recordPage(){
 const at=Object.entries(state.attempts), wrong=at.filter(([id,v])=>!v.ok&&qt[id]), known=at.filter(([id])=>qt[id]);
 const links=(arr,empty)=>{let ms=arr.map(id=>byId[id]).filter(Boolean);return ms.length?ms.map(methodLink).join(''):'<p class="caption">'+empty+'</p>'};
 main.innerHTML='<div class="reading">'+page('Personal / Local','我的学习存档','记录留在当前浏览器，不会自动跨设备同步。换设备前导出 JSON，再在另一台设备导入。')+
 (storageOk?'':'<p class="note warning">当前无法使用浏览器存储，建议先导出这一会话内的学习数据。</p>')+
 '<div class="stats"><span><b>'+state.seen.filter(id=>byId[id]).length+'</b> / '+methods.length+' 已标记掌握</span><span><b>'+known.length+'</b> 道作答</span><span><b>'+known.filter(([,v])=>v.ok&&!v.hints).length+'</b> 道最近独立答对</span><span><b>'+known.filter(([,v])=>v.hints).length+'</b> 道最近用了提示</span></div><div class="row"><button id="export">导出 JSON</button><button id="import">导入 JSON</button><input type="file" hidden id="backupFile" accept=".json,application/json"><span id="fileFeedback" role="status"></span></div>'+
 '<details open><summary>错题本 · '+wrong.length+' 题（按最近一次提交）</summary>'+(wrong.length?wrong.map(([id])=>'<a class="methodLink" href="#q/'+ep(id)+'"><b class="index">'+esc(qt[id][1])+'</b><span>'+rich(qt[id][4])+'</span></a>').join(''):'<p class="caption">还没有错题记录。</p>')+'</details><details><summary>收藏方法</summary>'+links(state.stars,'在方法页点收藏。')+'</details><details><summary>最近学习</summary>'+links(state.recent,'打开一个方法页，就会记在这里。')+'</details><details><summary>各专题的学习进度</summary>'+Object.entries(groups).map(([k,v])=>{let m=methods.filter(m=>m[0][0]===k);return '<p>'+v+' · '+m.filter(x=>state.seen.includes(x[0])).length+' / '+m.length+'</p>'}).join('')+'</details></div>';
 el('export').onclick=()=>{let url=URL.createObjectURL(new Blob([JSON.stringify(state,null,2)],{type:'application/json'})),a=document.createElement('a');a.href=url;a.download='calculus-atlas-progress.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1200);el('fileFeedback').textContent='已生成导出文件。'};
 el('import').onclick=()=>el('backupFile').click();
 el('backupFile').onchange=async e=>{let file=e.target.files[0];if(!file)return;try{if(file.size>1e6)throw Error('存档不能超过 1 MB');let next=validateState(JSON.parse(await file.text()));if(!window.confirm('用这份存档替换当前浏览器的学习记录？'))return;state=next;save();theme();recordPage();el('fileFeedback').textContent=storageOk?'已导入。':'已读入当前会话，但浏览器无法持久保存。'}catch(err){el('fileFeedback').textContent='导入失败：'+(err instanceof SyntaxError?'这不是有效的 JSON。':err.message)}finally{e.target.value=''}};
}
function labPage(id){
 const picked=labList.find(x=>x[0]===id);
 if(!picked){
 main.innerHTML='<div class="wide">'+page('Laboratory / Interactive','数学实验室','先预测，后动手。把定义里的变化放回图形里。')+'<div class="entries">'+labList.map(([k,t,d],i)=>'<a class="entry" href="#lab/'+ep(k)+'"><span class="number">'+num(i+1)+'</span><span><b>'+esc(t)+'</b><small>'+esc(d)+'</small></span></a>').join('')+'</div></div>';return}
 main.innerHTML='<div class="wide"><a href="#lab">返回数学实验室</a>'+page('Laboratory / Interactive',picked[1],picked[2])+'<div id="labRoot"></div></div>';const dispose=mountLab(el('labRoot'),id);if(typeof dispose==='function')cleanup=dispose;
}
function notfound(){main.innerHTML='<div class="reading">'+page('Calclens','这页不在图谱中','从目录、方法列表或全站搜索重新开始。')+'<a href="#home">回到首页</a></div>'}
function route(move=true){
 if(cleanup){cleanup();cleanup=null}let [path,arg]=(location.hash.slice(1)||'home').split('/');try{arg=decodeURIComponent(arg??'')}catch{arg=''}
 if(path==='main')path='home';
 const fn={home,overview:overviewPage,methods:methodsPage,method:methodPage,formulas,practice:practicePage,q:qPage,exam:examPage,record:recordPage,lab:labPage,sprint};
 (Object.hasOwn(fn,path)?fn[path]:notfound)(arg);
 const active={method:'methods',formulas:'methods',exam:'practice',q:'practice',sprint:'practice'}[path]??path;
 document.querySelectorAll('nav a').forEach(a=>{if(a.hash==='#'+active)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current')});
 const heading=main.querySelector('h1')?.textContent?.replace(/\s+/g,' ').trim();document.title=path==='home'?'Calclens · 高等数学解题图谱':heading+' · Calclens';
 if(move){window.scrollTo(0,0);main.focus({preventScroll:true})}
}
const dlg=el('searchDialog'), inp=el('searchInput');
const allSearch=[...methods.map(m=>[m[1],m[0]+' · '+m[2],m.slice(0,5).join(' ').replace(/\\/g,''),'#method/'+m[0]]),...overview.flatMap(([n,ct,_,ts])=>ts.map(([name,desc])=>[name,'第 '+n+' 章 · '+ct,name+' '+desc,'#overview/'+Number(n)])),...labList.map(([id,title,desc])=>[title,'数学实验室',title+' '+desc,'#lab/'+ep(id)])];
function results(){let term=inp.value.trim().toLowerCase(), ts=term.split(/\s+/);let items=(term?allSearch.filter(r=>ts.every(t=>r[2].toLowerCase().includes(t))):allSearch.filter(r=>r[1].startsWith('A07')||r[1].startsWith('C13')||r[1]==='数学实验室')).slice(0,16);el('searchResults').innerHTML=items.map(([t,c,_,u])=>'<a class="methodLink" style="grid-template-columns:1fr" href="'+esc(u)+'"><span>'+esc(t)+'<small>'+esc(c)+'</small></span></a>').join('')||'<p>没有匹配，试试更短的关键词。</p>';el('searchResults').querySelectorAll('a').forEach(a=>a.onclick=()=>dlg.close())}
function openSearch(){dlg.showModal();inp.focus();results()}
el('searchOpen').onclick=openSearch;inp.oninput=results;inp.onkeydown=e=>{if(e.key==='Enter'){el('searchResults').querySelector('a')?.click();e.preventDefault()}};
document.addEventListener('keydown',e=>{if((e.key==='/'&&!e.metaKey&&!e.ctrlKey&&!e.altKey)&&!dlg.open&&!/^(INPUT|SELECT|TEXTAREA)$/.test(e.target.tagName)&&!e.target.isContentEditable){e.preventDefault();openSearch()}});
window.addEventListener('hashchange',()=>route());route(false);
