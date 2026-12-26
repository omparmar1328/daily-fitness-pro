import test from 'node:test';
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {readFileSync,readdirSync} from 'node:fs';
const require=createRequire(import.meta.url);
const viewer=require('../exercise-render-viewer.js');
const motion=require('../exercise-motion.js');
test('angle and position indices wrap and clamp',()=>{
  assert.equal(viewer.angleIndex(-1),7);
  assert.equal(viewer.angleIndex(8),0);
  assert.equal(viewer.frameIndex(-2),0);
  assert.equal(viewer.frameIndex(0.5),4);
  assert.equal(viewer.frameIndex(9),8);
});
function jpegSize(data){
  assert.equal(data.readUInt16BE(0),0xffd8);
  let i=2;
  while(i<data.length){
    assert.equal(data[i++],0xff);
    const marker=data[i++],len=data.readUInt16BE(i);
    if([0xc0,0xc1,0xc2,0xc3].includes(marker))return [data.readUInt16BE(i+5),data.readUInt16BE(i+3)];
    i+=len;
  }
  throw new Error('Missing JPEG frame');
}
test('every catalog exercise and alternate side has a correctly sized render atlas',()=>{
  const dir=new URL('../assets/exercise-renders/',import.meta.url);
  const files=new Set(readdirSync(dir));
  for(const name of [...motion.names(),'Dead Bug Alternate']){
    const file=viewer.slug(name)+'.jpg';
    assert.ok(files.has(file),file);
    assert.deepEqual(jpegSize(readFileSync(new URL(file,dir))),[2560,3600],file);
  }
});

test('leg press moves the feet forward relative to the hips through extension',()=>{
  const start=motion.pose('Leg Press',0),end=motion.pose('Leg Press',1);
  for(let i=0;i<2;i++){
    const a=start.limbs[i],b=end.limbs[i];
    assert.ok((b.ankle[0]-b.hip[0])-(a.ankle[0]-a.hip[0])>0.3);
    const bend=l=>{
      const u=l.hip.map((v,j)=>v-l.knee[j]);
      const v=l.ankle.map((n,j)=>n-l.knee[j]);
      return Math.acos(Math.max(-1,Math.min(1,u.reduce((s,x,j)=>s+x*v[j],0)/(Math.hypot(...u)*Math.hypot(...v)))));
    };
    assert.ok(bend(b)>bend(a)+0.5);
  }
});
test('squat and curl have distinct controlled endpoint angles',()=>{
  const angle=(a,b,c)=>{
    const u=a.map((v,i)=>v-b[i]),v=c.map((n,i)=>n-b[i]);
    return Math.acos(Math.max(-1,Math.min(1,u.reduce((s,x,i)=>s+x*v[i],0)/(Math.hypot(...u)*Math.hypot(...v)))));
  };
  const squat=motion.pose('Barbell Squats',1).limbs[0];
  const curl0=motion.pose('Dumbbell Biceps Curl',0).limbs[0];
  const curl1=motion.pose('Dumbbell Biceps Curl',1).limbs[0];
  assert.ok(angle(squat.hip,squat.knee,squat.ankle)<1.8);
  assert.ok(angle(curl1.shoulder,curl1.elbow,curl1.wrist)<angle(curl0.shoulder,curl0.elbow,curl0.wrist)-1);
});
