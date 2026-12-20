import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import fs from 'node:fs';
import * as ab from '../docs/content/ab.mjs';
import * as c from '../docs/content/c.mjs';
import * as df from '../docs/content/df.mjs';
import * as eg from '../docs/content/eg.mjs';
import {questions} from '../docs/content/practice.mjs';
import {grade,validateState,newState,recordAttempt,shuffled} from '../docs/model.mjs';
const katex=createRequire(import.meta.url)('../docs/vendor/katex.min.js');
const modules=[ab,c,df,eg], methods=modules.flatMap(m=>m.methods), chapters=modules.flatMap(m=>m.overview), ids=new Set(methods.map(m=>m[0])), problems=[], refs=[];
let rendered=0;
function math(t,id){try{katex.renderToString(t,{throwOnError:true});rendered++}catch(e){problems.push(id+': '+e.message)}}
function rich(t,id){for(const m of (t??'').matchAll(/\$([^$\n]+)\$/g))math(m[1],id)}
assert.equal(ids.size,methods.length);
for(const [a,size] of Object.entries({A:18,B:14,C:24,D:16})){
 for(let j=1;j<=size;j++)assert(ids.has(a+String(j).padStart(2,'0')));
}
for(const [id,title,tag,signal,conditions,problem,steps,answer,pitfall,verify,transfer] of methods){
 assert(title&&tag&&problem&&answer&&steps.length>=2,id); math(problem,id+' 题');math(answer,id+' 答');
 [signal,conditions,...steps,pitfall,verify].forEach(t=>rich(t,id));if(transfer){if(/^[AB]/.test(id))math(transfer,id+' 迁移');else rich(transfer,id)}
}
assert.deepEqual(chapters.map(x=>+x[0]).sort((a,b)=>a-b),[1,2,3,4,5,6,7]); 
for(const [n,title,s,topics] of chapters)for(const [t,d,f,id] of topics){ assert(t&&d&&f);if(!ids.has(id))refs.push('overview '+n+': '+id); math(f,'速览 '+n+' '+t);rich(d,'速览 '+n);}
assert.equal(new Set(questions.map(q=>q[0])).size,questions.length);
for(const [id,cat,m,level,p,problem,options,correct,hints,ex] of questions){if(!ids.has(m))refs.push(id+': '+m);assert(options.length>=3&&hints.length>=3&&ex);assert(correct.length>0&&correct.every(i=>Number.isInteger(i)&&i>=0&&i<options.length));assert(grade(correct.toReversed(),correct));if(correct.length>1)assert(!grade(Array(correct.length).fill(correct[0]),correct));math(problem,id);[p,...options,...hints,ex].forEach(t=>rich(t,id));}
let s=newState();recordAttempt(s,'P01',false,2);recordAttempt(s,'P01',true,0);s.stars=['A01','A01'];s=validateState(JSON.parse(JSON.stringify(s)));assert.deepEqual(s.stars,['A01']);assert.deepEqual(s.attempts.P01,{hints:0,count:2,ok:true});assert.throws(()=>validateState({schema:1}));assert.throws(()=>validateState({...s,attempts:{P01:{ok:true,hints:25,count:1}}}));assert.deepEqual(shuffled([1,2,3],()=>0),[2,3,1]);
for(const l of fs.readFileSync(new URL('../docs/vendor/katex.min.css',import.meta.url),'utf8').matchAll(/url\((fonts\/[^)]+)\)/g))assert(fs.existsSync(new URL('../docs/vendor/'+l[1],import.meta.url)),l[1]);
if(problems.length||refs.length){console.error({problems,refs});process.exitCode=1}
console.log(JSON.stringify({chapters:chapters.length,topics:chapters.reduce((n,x)=>n+x[3].length,0),methods:methods.length,practice:questions.length,transfers:methods.filter(m=>m[10]).length,rendered},null,2));
