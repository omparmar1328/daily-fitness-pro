import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import motion from '../exercise-motion.js';

const app=readFileSync(new URL('../app.js',import.meta.url),'utf8');
const catalog=[...app.matchAll(/^    \['(?:Push|Pull|Legs) [AB]', '([^']+)'/gm)]
  .map(m=>m[1]==='Plank'?'Dead Bug':m[1]==='Side Plank'?'Side-Lying Crunch':m[1]);
const distance=(a,b)=>Math.hypot(...a.map((v,i)=>v-b[i]));

test('every catalog exercise has a specific diagram and complete guidance',()=>{
  assert.equal(catalog.length,35);
  assert.deepEqual([...motion.names()].sort(),[...catalog].sort());
  for(const name of catalog){
    const g=motion.guide(name);
    for(const key of ['setup','move','avoid','alternative'])assert.ok(g[key]?.length>3,name+' '+key);
  }
  assert.equal(motion.guide('Unknown custom exercise'),null);
  assert.equal(motion.pattern('Unknown custom exercise'),null);
});

test('all frames preserve limb lengths and finite coordinates on both sides',()=>{
  const L=motion.lengths;
  for(const name of catalog)for(const side of [-1,1])for(let i=0;i<=80;i++){
    const p=motion.pose(name,i/80,side);
    for(const limb of p.limbs)for(const [a,b,key] of [
      ['shoulder','elbow','upper'],['elbow','wrist','fore'],
      ['hip','knee','thigh'],['knee','ankle','shin']]){
      assert.ok(limb[a].every(Number.isFinite)&&limb[b].every(Number.isFinite),name);
      assert.ok(Math.abs(distance(limb[a],limb[b])-L[key])<.001,name+' '+key+' frame '+i);
    }
  }
});

test('key positions follow the intended movement and preserve support',()=>{
  const p=(name,t,s)=>motion.pose(name,t,s);
  assert.ok(p('Barbell Squats',1).hip[1]<p('Barbell Squats',0).hip[1]-.3);
  assert.ok(p('Deadlifts',1).hip[1]>p('Deadlifts',0).hip[1]+.2);
  assert.ok(p('Pull-Ups',1).hip[1]>p('Pull-Ups',0).hip[1]+.3);
  assert.ok(p('Leg Extensions',1).limbs[1].ankle[0]>p('Leg Extensions',0).limbs[1].ankle[0]+.3);
  assert.ok(p('Seated Hamstring Curl',1).limbs[1].ankle[0]<p('Seated Hamstring Curl',0).limbs[1].ankle[0]-.3);
  for(const name of ['Barbell Squats','Lunges','Deadlifts']){
    for(let i=0;i<=20;i++)assert.ok(Math.abs(p(name,i/20).limbs[1].ankle[1]-.055)<.001,name);
  }
  const a=p('Dead Bug',1,1),b=p('Dead Bug',1,-1);
  assert.ok(distance(a.limbs[0].ankle,b.limbs[0].ankle)>.3);
  assert.ok(distance(a.limbs[1].wrist,b.limbs[1].wrist)>.2);
  for(const name of catalog){
    const s=motion.scene(name,.5);
    assert.ok(s.shapes.length>15,name);
    assert.ok(s.shapes.every(x=>x.points.every(v=>v.every(Number.isFinite))),name);
  }
});

class Node {
  constructor(tag){this.tag=tag;this.attrs={};this.children=[];}
  setAttribute(k,v){this.attrs[k]=String(v);}
  append(n){this.children.push(n);}
  replaceChildren(){this.children=[];}
}
test('all SVG diagrams mount, seek, play and pause without invalid attributes',()=>{
  const old={document:globalThis.document,requestAnimationFrame:globalThis.requestAnimationFrame,cancelAnimationFrame:globalThis.cancelAnimationFrame};
  let callback=null;
  globalThis.document={createElementNS:(_,tag)=>new Node(tag)};
  globalThis.requestAnimationFrame=fn=>{callback=fn;return 1;};
  globalThis.cancelAnimationFrame=()=>{callback=null;};
  try{
    for(const name of catalog){
      const svg=new Node('svg'),anim=motion.mount(svg,name);
      assert.ok(anim,name);const count=svg.children.length;
      for(const t of [0,.25,.5,.75,1]){
        anim.seek(t);assert.equal(svg.children.length,count,name);
        for(const n of svg.children)for(const value of Object.values(n.attrs))assert.doesNotMatch(value,/NaN|Infinity/,name);
      }
      anim.play();callback(0);callback(100);anim.pause();assert.equal(callback,null);
    }
    assert.equal(motion.mount(new Node('svg'),'Unknown'),null);
  }finally{Object.assign(globalThis,old);}
});
