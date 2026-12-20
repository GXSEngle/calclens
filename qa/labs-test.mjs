import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import {labList,mountLab,computeRiemann} from '../docs/labs.mjs';
const katex = createRequire(import.meta.url)('../docs/vendor/katex.min.js');
const formulas=[];
globalThis.katex={render(tex,node){formulas.push(tex);node.textContent=tex;katex.renderToString(tex,{throwOnError:true});}};
class Node {
 constructor(tag){this.tagName=tag;this.children=[];this.listeners={};this.attrs={};this.textContent='';this.value='';}
 append(...xs){this.children.push(...xs);if(this.tagName==='select'&&this.children.length===1)this.value=xs[0].value;}
 replaceChildren(...xs){this.children=[...xs]}
 setAttribute(k,v){this.attrs[k]=v;}
 addEventListener(k,fn){this.listeners[k]=fn}
 get valueAsNumber(){return this.value===''?NaN:+this.value;}
}
globalThis.document={createElement:t=>new Node(t),createElementNS:(_,t)=>new Node(t)};
let frame;
globalThis.requestAnimationFrame=fn=>{frame=fn;return 1;};
assert.equal(labList.length,12);
assert.equal(new Set(labList.map(x=>x[0])).size,12);
for(const [id] of labList){
 const c=new Node('div');
 assert.equal(mountLab(c,id),true,id);
 assert.ok(c.children[2].children[0].attrs['aria-label'],id);
 const controls=c.children[1],status=c.children[3],old=status.textContent;
 const inputs=controls.children.map(w=>w.children[0]);
 const range=inputs.find(n=>n.type==='range');
 if(range){range.value=range.min;controls.listeners.input();frame();assert.notEqual(status.textContent,old,id);}
}
const sq=x=>x*x,cub=x=>x**3/3;
assert.deepEqual(computeRiemann(0,2,4,sq,cub,'right'),{h:.5,xs:[.5,1,1.5,2],sum:3.75,exact:8/3});
assert.equal(computeRiemann(0,2,4,sq,cub,'left').sum,1.75);
assert.equal(computeRiemann(0,2,4,sq,cub,'mid').sum,2.625);
assert.equal(computeRiemann(2,0,4,sq,cub,'right').sum,-1.75);
for(const t of ['left','right','mid']){
 const result=computeRiemann(1,1,7,sq,cub,t);
 assert.equal(result.h,0);assert.equal(result.sum,0);assert.equal(result.exact,0);
}
const root=new Node('div');mountLab(root,'riemann');
const fields=root.children[1],inputs=fields.children.map(w=>w.children[0]);inputs[1].value='';fields.listeners.input();frame();
assert.match(root.children[3].textContent,/有效上下限/);
inputs[1].value='2';inputs[2].value='0';fields.listeners.input();frame();assert.match(root.children[3].textContent,/Δx ≈ -0.25/);
assert.ok(formulas.length>24);
console.log('12 math labs mounted; each range redraws; KaTeX syntax valid; exact fixture, left/right/mid, reversed, zero and invalid bounds passed.');
