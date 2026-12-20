export const groups={A:'极限计算',B:'求导与微分',C:'不定积分',D:'定积分',E:'中值定理与导数应用',F:'定积分应用',G:'微分方程'};
export const newState=()=>({schema:1,theme:'system',mode:'Learn',stars:[],seen:[],recent:[],attempts:{}});
export function validateState(v){
 if(!v||v.schema!==1||!['system','light','dark'].includes(v.theme)||!['Learn','Review','Challenge'].includes(v.mode)) throw Error('不是 Calculus Atlas v1 存档');
 const ids=/^[a-z\d-]{1,28}$/i, arr=(a)=>Array.isArray(a)&&a.length<=1500&&a.every(i=>typeof i==='string'&&ids.test(i));
 if(![v.stars,v.seen,v.recent].every(arr)||!v.attempts||Array.isArray(v.attempts)||typeof v.attempts!=='object'||Object.keys(v.attempts).length>1500)throw Error('记录格式不正确');
 const attempts={};for(const [id,d] of Object.entries(v.attempts)){
  if(!ids.test(id)||['constructor','prototype','__proto__'].includes(id)||!d||typeof d.ok!=='boolean'||!Number.isInteger(d.hints)||d.hints<0||d.hints>20||!Number.isInteger(d.count)||d.count<1||d.count>99999)throw Error('作答记录无效');
  attempts[id]={ok:d.ok,hints:d.hints,count:d.count};
 }
 return {schema:1,theme:v.theme,mode:v.mode,stars:[...new Set(v.stars)],seen:[...new Set(v.seen)],recent:[...new Set(v.recent)].slice(0,24),attempts};
}
export function grade(pick,correct){return pick.length===correct.length&&new Set(pick).size===pick.length&&pick.every(x=>correct.includes(x))}
export function recordAttempt(s,id,ok,hints){s.attempts[id]={ok,hints,count:Math.min((s.attempts[id]?.count??0)+1,99999)}}
export function shuffled(items,rand=Math.random){const a=[...items];for(let i=a.length-1;i>0;i--){let j=Math.floor(rand()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
