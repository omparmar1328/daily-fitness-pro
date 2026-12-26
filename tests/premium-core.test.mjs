import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
import core from '../premium-core.js';
import motion from '../exercise-motion.js';

test('nutrients scale by edible grams and sum independently',()=>{
  const a=core.scale({calories:200,protein:10,carbs:30,fat:4,iron:2},150);
  assert.deepEqual(a,{calories:300,protein:15,carbs:45,fat:6,iron:3});
  assert.deepEqual(core.totals([{nutrients:a},{nutrients:{calories:50}}]),{calories:350,protein:15,carbs:45,fat:6,iron:3});
  assert.deepEqual(core.scale({calories:100},-1),{});
});
test('readiness and coaching use recovery and completed sets',()=>{
  assert.equal(core.readiness({sleep:8,energy:5,soreness:1}),100);
  assert.equal(core.readiness({sleep:0,energy:1,soreness:5}),0);
  const logs=[{date:'2026-12-20',exercise:'Squat',sets:Array(3).fill({weight:40,reps:15})}];
  assert.match(core.advice(logs,'Squat',{sleep:2,energy:1,soreness:5}).text,/recovery/);
  assert.match(core.advice(logs,'Squat',null).text,/increase/);
  assert.equal(core.advice(logs,'Bench',null).weight,null);
});
test('weeks use Monday and backups preserve diary and recovery',()=>{
  assert.equal(core.monday('2026-12-26'),'2026-12-21');
  const restored=core.restore({diary:[{id:'a',date:'2026-12-26',name:'Dal',grams:200,per100:{calories:100,protein:5,carbs:15,fat:2}}],
    recovery:[{date:'2026-12-26',sleep:8,energy:4,soreness:2}],dashboardOrder:['report','bad','report'],goals:{training:3,food:9}});
  assert.equal(restored.diary[0].nutrients.protein,10);
  assert.equal(restored.recovery.length,1);
  assert.deepEqual(restored.dashboardOrder,['report']);
  assert.deepEqual(restored.goals,{training:3});
});
test('Indian catalog has unique codes and usable per-100g values',()=>{
  const context={window:{}};vm.runInNewContext(readFileSync(new URL('../indb-foods.js',import.meta.url),'utf8'),context);
  const foods=context.window.INDB_FOODS;
  assert.equal(foods.length,1014);
  assert.equal(new Set(foods.map(f=>f.code)).size,foods.length);
  assert.ok(foods.every(f=>['calories','protein','carbs','fat'].every(k=>Number.isFinite(f[k])&&f[k]>=0)));
});
test('movement patterns cover known lifts and do not guess custom movements',()=>{
  assert.equal(motion.pattern('Dumbbell Flat Bench Press'),'bench');
  assert.equal(motion.pattern('Barbell Squats'),'squat');
  assert.equal(motion.pattern('Seated Hamstring Curl'),'legcurl');
  assert.equal(motion.pattern('My custom movement'),null);
});
