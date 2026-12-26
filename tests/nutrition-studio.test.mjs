import test from 'node:test';
import assert from 'node:assert/strict';
import nutrition from '../nutrition-studio.js';

test('daily targets keep valid optional values and omit invalid values', () => {
  assert.deepEqual(nutrition.targets({calories:2200,protein:'120',carbs:-2,fat:''}), {calories:2200,protein:120});
  assert.deepEqual(nutrition.targets({calories:Infinity,protein:1001}), {});
});
test('weekly meals retain stable check keys and nutrition values', () => {
  const week = Array.from({length:7}, () => [{name:'Lunch',detail:'Rice and dal',key:'Lunch',protein:25}]);
  const result = nutrition.normalizeMeals(week);
  assert.equal(result[0][0].key, 'Lunch');
  assert.equal(result[0][0].protein, 25);
  assert.equal(nutrition.summary(result[0][0]), 'Rice and dal · 25g protein');
  assert.equal(nutrition.normalizeMeals(week.slice(0,6)), null);
  week[2] = [];
  assert.equal(nutrition.normalizeMeals(week), null);
});
