(function(root,factory){
  if(typeof module==='object'&&module.exports) module.exports=factory();
  else root.FitnessMotion=factory();
})(typeof window!=='undefined'?window:globalThis,function(){
  'use strict';
  const rad=n=>n*Math.PI/180, sin=n=>Math.sin(rad(n)), cos=n=>Math.cos(rad(n));
  const mix=(a,b,t)=>a+(b-a)*t;
  const add=(a,b)=>a.map((v,i)=>v+b[i]);
  const mul=(a,n)=>a.map(v=>v*n);
  const sub=(a,b)=>a.map((v,i)=>v-b[i]);
  const L={torso:.52,head:.20,upper:.31,fore:.29,thigh:.47,shin:.45,foot:.19,shoulder:.17,hip:.10};
  // World axes are forward, up and sideways. Angles are in degrees.
  const leg=a=>[sin(a),-cos(a),0];
  const torso=a=>[sin(a),cos(a),0];
  const arm=(theta,phi,side)=>[sin(theta)*cos(phi),-cos(theta),side*sin(theta)*sin(phi)];
  const pair=(a,b)=>[a,b];
  const definitions={};
  function define(names,kind,options,setup,move,avoid,alternative){
    names.forEach(name=>{definitions[name]={name,kind,...options,setup,move,avoid,alternative};});
  }
  define(['Dumbbell Flat Bench Press','Barbell Flat Bench Press'],'bench',{tilt:-90},
    'Lie on a flat bench with feet planted. Set shoulders comfortably against the bench and stack wrists over elbows.',
    'Lower toward mid-chest with elbows angled comfortably from the torso. Press up with control.',
    'Avoid bouncing or forcing a deep shoulder stretch. Use safeties or a spotter for a barbell.','Machine chest press');
  define(['Dumbbell Incline Bench Press','Barbell Incline Bench Press'],'bench',{tilt:-60},
    'Set a low incline bench, about 20–30°. Plant feet and position wrists over elbows.',
    'Lower toward the upper chest within a comfortable range. Press up without bouncing.',
    'Avoid flaring elbows straight out or lifting hips. Use safeties or a spotter for a barbell.','Incline machine press');
  define(['Cable Chest Fly'],'fly',{low:false,reverse:false},
    'Stand between pulleys near shoulder height. Take a stable stance and soften the elbows.',
    'Sweep the arms forward in an arc, keeping the elbow bend nearly constant. Return slowly.',
    'Avoid turning the movement into a press or stretching beyond comfortable shoulder range.','Pec deck');
  define(['Low-to-High Cable Fly'],'fly',{low:true,reverse:false},
    'Set pulleys low and stand in a stable split stance with soft elbows.',
    'Sweep the hands forward and upward toward upper-chest height. Return under control.',
    'Avoid shrugging or arching the lower back.','Light low cable fly');
  define(['Reverse Cable Fly','Rear-Delt Machine Fly'],'fly',{low:false,reverse:true},
    'Set handles near shoulder height. Keep a soft elbow bend and a stable torso; on a machine, face the pad.',
    'Open the arms outward in a controlled arc, then return without letting the load pull you forward.',
    'Avoid shrugging or swinging the torso.','Reverse pec deck or light reverse cable fly');
  define(['Cable Triceps Pushdown'],'triceps',{overhead:false},
    'Face a high pulley with elbows near your sides and wrists neutral.',
    'Straighten the elbows to press the handle down. Bend them slowly to return.',
    'Keep upper arms mostly still and avoid rocking.','Band pushdown');
  define(['Overhead Triceps Extension'],'triceps',{overhead:true},
    'Face away from a low cable or use a suitable overhead attachment. Keep upper arms near the head in a comfortable position.',
    'Extend the elbows overhead, then bend them under control.',
    'Avoid arching the back or forcing the elbows inward.','Rope overhead extension');
  define(['Dumbbell Lateral Raise','Cable Lateral Raise'],'raise',{lateral:true},
    'Stand tall with soft elbows. For a cable, set the pulley low and hold the handle in the working hand.',
    'Lift the arm out slightly forward of the side toward shoulder height. Lower slowly.',
    'Avoid shrugging, swinging or forcing a higher range.','Light dumbbell lateral raise');
  define(['Single-Dumbbell Front Raise'],'raise',{lateral:false},
    'Stand tall with one dumbbell in front of the thigh and a soft elbow.',
    'Raise the working arm forward toward shoulder height. Lower slowly.',
    'Avoid swinging or leaning back.','Light cable front raise');
  define(['Shoulder Press'],'shoulderpress',{},
    'Sit or stand tall with dumbbells at shoulder height, wrists over elbows and feet stable.',
    'Press upward in a comfortable arc. Lower to shoulder height with control.',
    'Avoid excessive back arching or forcing the elbows directly sideways.','Seated machine shoulder press');
  define(['Wide-Grip Lat Pulldown'],'pulldown',{wide:true},
    'Secure the thigh pad and take a comfortably wide overhand grip. Sit tall with a small torso lean.',
    'Pull the bar toward the upper chest as elbows travel down. Let the arms extend slowly.',
    'Pull in front of the head. Avoid jerking or leaning far back.','Neutral-grip pulldown');
  define(['Close-Grip Lat Pulldown'],'pulldown',{wide:false},
    'Secure the thigh pad and take a comfortable close grip, often neutral.',
    'Pull the handle toward the upper chest with elbows moving down. Return slowly.',
    'Avoid rocking or pulling behind the neck.','Neutral-grip pulldown');
  define(['Pull-Ups'],'pullup',{wide:true},
    'Grip a secure bar overhand around shoulder width or slightly wider. Start in a comfortable hang.',
    'Pull elbows down to raise the body without kicking. Lower under control to a comfortable hang.',
    'Avoid swinging or craning the neck. Use assistance if needed.','Assisted pull-up');
  define(['Bent-Over Barbell Rows'],'row',{bent:true},
    'Hinge at the hips with knees soft and torso braced. Hold the bar below the shoulders.',
    'Pull the bar toward the lower ribs or waist. Lower without changing the torso angle.',
    'Avoid rounding or using a large torso swing.','Chest-supported row');
  define(['Seated Cable Rows'],'row',{bent:false},
    'Sit with feet braced, knees slightly bent and torso tall. Hold the cable handle.',
    'Pull toward the lower ribs with elbows moving back. Extend the arms slowly without rocking.',
    'Avoid leaning far back or rounding the lower back.','Chest-supported machine row');
  define(['Dumbbell Biceps Curl'],'curl',{grip:'supinated'},
    'Stand with palms forward and upper arms near the sides.',
    'Bend the elbows to curl the dumbbells. Lower slowly with wrists straight.',
    'Avoid swinging the torso or moving the elbows far forward.','Cable curl');
  define(['Hammer Curl'],'curl',{grip:'neutral'},
    'Stand with palms facing each other and upper arms near the sides.',
    'Bend the elbows while keeping palms facing inward. Lower slowly.',
    'Avoid swinging or bending the wrists.','Rope hammer curl');
  define(['Cable Reverse-Grip Curl'],'curl',{grip:'pronated'},
    'Face a low pulley with palms down and elbows near the sides.',
    'Curl the handle by bending the elbows. Lower under control with wrists straight.',
    'Avoid using the torso to lift the handle.','Light reverse dumbbell curl');
  define(['Barbell Squats'],'squat',{},
    'Set the bar securely on the upper back and use rack safeties. Stand with feet at a comfortable width.',
    'Brace, bend hips and knees together, and keep feet planted. Stand by pushing through the whole foot.',
    'Keep knees tracking with toes. Limit depth to a controlled, comfortable range.','Goblet squat');
  define(['Lunges'],'lunge',{},
    'Stand tall with space behind you. Use support if balance is uncertain.',
    'Step back, bend both knees and lower under control. Push through the front foot to return.',
    'Keep the front foot planted and knee tracking with the toes.','Supported reverse lunge');
  define(['Deadlifts'],'deadlift',{},
    'Set the bar over the midfoot at an appropriate starting height. Hinge and bend knees to grip it; brace before lifting.',
    'Push the floor away and extend hips and knees together, keeping the bar close. Hinge and bend knees to return.',
    'Avoid jerking the bar or leaning back at lockout. Use a raised start if needed.','Light kettlebell deadlift');
  define(['Leg Press'],'legpress',{},
    'Adjust the seat so the whole foot stays on the plate and the pelvis stays against the pad. Set the safeties.',
    'Bend knees to a comfortable depth without the pelvis rolling off the pad. Press away without snapping the knees straight.',
    'Avoid lifting the hips or letting knees collapse inward.','Goblet squat');
  define(['Leg Extensions'],'extension',{},
    'Adjust the seat so knees align with the machine pivot and the pad rests above the ankles.',
    'Extend the knees smoothly, then lower the pad with control.',
    'Keep hips against the seat and avoid kicking or locking forcefully.','Light supported squat');
  define(['Hamstring Curls','Seated Hamstring Curl'],'legcurl',{},
    'Align the knees with the machine pivot. Position the lower-leg pad above the heels; secure the thigh pad if seated.',
    'Bend the knees against the pad, then return slowly without lifting the hips.',
    'Avoid jerking or arching the lower back. Machine setup varies.','Lying hamstring curl');
  define(['Standing Calf Raise'],'calf',{},
    'Stand with the balls of the feet supported and use a stable handhold. Keep knees softly straight.',
    'Rise onto the balls of the feet, pause, and lower slowly through a comfortable range.',
    'Avoid bouncing or rolling onto the outer edges of the feet.','Supported bodyweight calf raise');
  define(['Cable Crunches'],'crunch',{cable:true},
    'Kneel facing a high cable with the rope near the sides of the head. Keep hips steady.',
    'Curl the ribs toward the pelvis, then slowly return to the starting position.',
    'Avoid pulling with the arms or turning the movement into a hip hinge.','Floor crunch');
  define(['Reverse Crunches'],'reversecrunch',{},
    'Lie on your back with knees bent and arms resting at your sides.',
    'Curl the pelvis gently off the floor toward the ribs. Lower slowly without swinging.',
    'Keep the movement small and avoid using momentum.','Bent-knee pelvic tilt');
  define(['Hanging Knee Raises'],'kneeraise',{},
    'Hang from a secure bar with a comfortable grip and shoulders active. Start without swinging.',
    'Raise bent knees and gently curl the pelvis upward. Lower slowly to a steady hang.',
    'Avoid kicking or swinging. Use a supported captain’s chair if needed.','Captain’s chair knee raise');
  define(['Dead Bug'],'deadbug',{},
    'Lie on your back with arms up and knees above hips, bent about 90°. Keep ribs and pelvis steady.',
    'Extend one arm and the opposite leg only as far as you can control. Return and alternate sides.',
    'Avoid arching the lower back. Shorten the reach if needed.','Heel taps');
  define(['Side-Lying Crunch'],'sidecrunch',{},
    'Lie on one side with hips stacked and knees comfortably bent. Support the head lightly.',
    'Lift the upper ribs toward the hip in a small side bend. Lower slowly, then switch sides.',
    'Avoid pulling the neck or rolling the torso forward.','Standing side bend without load');

  function pattern(name){return definitions[name]?.kind||null;}
  function guide(name){return definitions[name]||null;}
  const dot=(a,b)=>a.reduce((s,v,i)=>s+v*b[i],0);
  const norm=a=>Math.sqrt(dot(a,a));
  const unit=a=>mul(a,1/(norm(a)||1));
  function ik(start,end,pole,a,b){
    const delta=sub(end,start), d=Math.max(.00001,norm(delta)), axis=unit(delta);
    const along=Math.max(-a,Math.min(a,(a*a-b*b+d*d)/(2*d)));
    let bend=sub(pole,mul(axis,dot(pole,axis)));
    if(norm(bend)<.0001)bend=sub([0,0,1],mul(axis,axis[2]));
    const joint=add(add(start,mul(axis,along)),mul(unit(bend),Math.sqrt(Math.max(0,a*a-along*along))));
    return [joint,end];
  }
  function pose(name,t,side=1){
    const d=guide(name);if(!d)return null;
    t=Math.max(0,Math.min(1,t));
    const m=(a,b)=>mix(a,b,t), kind=d.kind;
    let hip=[0,0,0], tilt=0, legAngles=[[0,0],[0,0]], fixedFeet=false;
    let armAngles=[[8,0,8,0],[8,0,8,0]], specialArms=null, footMode='flat';
    let equipment=d.name.includes('Dumbbell')||d.name==='Hammer Curl'?'dumbbell':null;
    let view='side', extra={};
    const sides=[-1,1];
    if(kind==='bench'){
      tilt=d.tilt;hip=[0,.60,0];legAngles=[[55,-50],[55,-50]];fixedFeet=true;
      // Feet are separately planted for the bench setup.
      armAngles=sides.map(()=>[m(110,170),m(80,0),m(180,175),0]);
      equipment=name.includes('Barbell')?'barbell':'dumbbell';view='side';
    }else if(kind==='fly'){
      tilt=d.reverse?12:5;hip=[0,.99,0];view='front';
      const q=d.reverse?1-t:t;
      armAngles=sides.map(()=>[d.low?m(58,110):90,m(88,8),d.low?m(58,110):88,m(88,8)]);
      if(d.reverse)armAngles=sides.map(()=>[90,m(88,8),88,m(88,8)]); // t moves from closed to open
      if(d.reverse)armAngles=sides.map(()=>[90,m(8,88),88,m(8,88)]);
      equipment=name.includes('Machine')?'flymachine':'cablefly';
    }else if(kind==='raise'){
      hip=[0,.99,0];view=d.lateral?'front':'side';
      const work=[m(8,88),d.lateral?80:0,m(12,88),d.lateral?80:0];
      armAngles=d.lateral&&!name.includes('Cable')?sides.map(()=>work):[[8,0,12,0],work];
      equipment=name.includes('Cable')?'lowCable':'dumbbell';
    }else if(kind==='shoulderpress'){
      hip=[0,.99,0];view='front';
      armAngles=sides.map(()=>[m(60,175),m(65,0),m(180,175),0]);equipment='dumbbell';
    }else if(kind==='triceps'){
      hip=[0,.99,0];view='side';
      armAngles=sides.map(()=>d.overhead?[165,0,m(60,173),180*(1-t)] : [12,0,m(90,8),0]);
      equipment=d.overhead?'overheadCable':'highCable';
    }else if(kind==='curl'){
      hip=[0,.99,0];view='side';
      armAngles=sides.map(()=>[8,0,m(12,145),0]);
      equipment=d.grip==='pronated'?'lowCable':'dumbbell';
    }else if(kind==='row'){
      tilt=d.bent?65:5;hip=d.bent?[0,.963,0]:[0,.43,0];
      legAngles=d.bent?[[12,2],[12,2]]:[[75,55],[75,55]];
      armAngles=sides.map(()=>d.bent?[m(0,-55),0,m(0,40),0]:[m(90,-18),0,90,0]);
      equipment=d.bent?'barbell':'rowCable';
    }else if(kind==='squat'||kind==='deadlift'||kind==='lunge'||kind==='calf'){
      if(kind==='squat'){tilt=m(0,35);legAngles=sides.map(()=>[m(0,90),m(0,-20)]);equipment='squatbar';}
      if(kind==='deadlift'){tilt=m(72,0);legAngles=sides.map(()=>[m(55,0),m(-15,0)]);equipment='deadbar';}
      if(kind==='lunge'){tilt=m(0,12);legAngles=[[0,0],[m(0,85),m(0,-10)]];}
      if(kind==='calf'){tilt=0;legAngles=sides.map(()=>[0,0]);footMode='calf';equipment='step';}
      const [a,b]=legAngles[1], v=add(mul(leg(a),L.thigh),mul(leg(b),L.shin));
      const ankleY=kind==='calf'?.055+L.foot*sin(30*t):.055;
      hip=[-v[0]+(kind==='calf'?L.foot*(1-cos(30*t)):0),ankleY-v[1],0];fixedFeet=true;
      if(kind==='lunge')legAngles[0]=null;
      if(kind==='deadlift')armAngles=sides.map(()=>[0,0,0,0]);
      else armAngles=sides.map(()=>[8,0,8,0]);
      if(kind==='squat'){
        const sh=add(hip,mul(torso(tilt),L.torso));
        specialArms=sides.map(s=>ik(add(sh,[0,0,s*L.shoulder]),add(sh,[-.07,.02,s*.28]),[0,-1,s*.5],L.upper,L.fore));
      }
    }else if(['legpress','extension','legcurl'].includes(kind)){
      hip=[0,.55,0];tilt=kind==='legpress'?-35:-8;view='side';
      if(kind==='legpress')legAngles=sides.map(()=>[m(110,75),m(-20,65)]);
      if(kind==='extension')legAngles=sides.map(()=>[90,m(0,85)]);
      if(kind==='legcurl')legAngles=sides.map(()=>[90,m(75,-10)]);
      armAngles=sides.map(()=>[5,0,30,0]);equipment=kind;
    }else if(kind==='pulldown'){
      hip=[0,.55,0];tilt=-8;legAngles=sides.map(()=>[90,10]);
      const sh=add(hip,mul(torso(tilt),L.torso));
      specialArms=sides.map(s=>{
        const shoulder=add(sh,[0,0,s*L.shoulder]);
        const wrist=add(sh,[.13,m(.51,-.09),s*(d.wide?.36:.19)]);
        return ik(shoulder,wrist,[0,-1,s*.65],L.upper,L.fore);
      });equipment='pulldown';
    }else if(kind==='pullup'||kind==='kneeraise'){
      tilt=0;view='front';legAngles=kind==='kneeraise'?sides.map(()=>[m(5,100),m(-12,-5)]):sides.map(()=>[12,-18]);
      const wristY=2.2, shoulderY=kind==='pullup'?wristY-m(.51,.13):wristY-.51;
      hip=[0,shoulderY-L.torso,0];
      const sh=add(hip,mul(torso(tilt),L.torso));
      specialArms=sides.map(s=>ik(add(sh,[0,0,s*L.shoulder]),[.10,wristY,s*.34],[0,-1,s*.7],L.upper,L.fore));
      equipment='pullbar';
    }else if(kind==='crunch'){
      hip=[0,.48,0];tilt=m(12,55);legAngles=sides.map(()=>[30,-90]);
      armAngles=sides.map(()=>[100,0,150,180]);equipment='crunchCable';
    }else if(kind==='reversecrunch'||kind==='deadbug'){
      hip=[0,m(.13,.13),0];tilt=-90;view='side';
      if(kind==='reversecrunch'){
        hip=[m(0,-.025),m(.13,.26),0];tilt=m(-90,-103);
        legAngles=sides.map(()=>[m(175,205),m(85,115)]);
        armAngles=sides.map(()=>[90,0,90,0]);
      }else{
        const work=side===1?1:0;
        legAngles=[ [m(175,86),m(90,86)], [175,90] ];
        armAngles=[ [180,180,180,180], [m(180,110),180,m(180,110),180] ];
        if(work===0){legAngles.reverse();armAngles.reverse();}
      }
      equipment='mat';
    }else if(kind==='sidecrunch'){
      const angle=rad(40*t), h=[0,.19,0], dir=[0,Math.sin(angle),-Math.cos(angle)];
      const sh=add(h,mul(dir,L.torso)), head=add(sh,mul(dir,L.head));
      const limbs=sides.map(s=>{
        const shoulder=add(sh,[0,s*L.shoulder,0]), hj=add(h,[0,s*L.hip,0]);
        const target=s===1?add(head,[.035,.06,.025]):add(shoulder,[.25,.01,.13]);
        const [elbow,wrist]=ik(shoulder,target,s===1?[1,1,-1]:[1,0,0],L.upper,L.fore);
        const knee=add(hj,mul(unit([.38,0,.24]),L.thigh)), ankle=add(knee,mul(unit([-.38,0,.24]),L.shin));
        return {s,shoulder,elbow,wrist,hip:hj,knee,ankle,toe:add(ankle,[.14,0,0])};
      });
      return {hip:h,shoulder:sh,head,limbs,view:'front',equipment:'mat',extra:{side:true}};
    }
    let spine=null, sh=add(hip,mul(torso(tilt),L.torso));
    if(kind==='crunch'){
      spine=add(hip,mul(torso(12),.25));
      sh=add(spine,mul(torso(tilt),.27));
    }
    const head=add(sh,mul(torso(tilt),L.head));
    if(kind==='crunch')specialArms=sides.map(s=>ik(add(sh,[0,0,s*L.shoulder]),add(head,[.035,-.025,s*.10]),[1,-.15,s*.5],L.upper,L.fore));
    const limbs=sides.map((s,i)=>{
      const shoulder=add(sh,[0,0,s*L.shoulder]), hj=add(hip,[0,0,s*L.hip]);
      let knee,ankle;
      if(kind==='lunge'&&i===0){
        ankle=[-.76*t,.055+.10*sin(180*t),s*.10];[knee,ankle]=ik(hj,ankle,[1,0,0],L.thigh,L.shin);
      }else{
        const [a,b]=legAngles[i];knee=add(hj,mul(leg(a),L.thigh));ankle=add(knee,mul(leg(b),L.shin));
      }
      let toe=add(ankle,[L.foot,-.04,0]);
      if(footMode==='calf')toe=add(ankle,[L.foot*cos(30*t),-L.foot*sin(30*t)-.04,0]);
      if(kind==='legpress')toe=add(ankle,[.09,.16,0]);
      let elbow,wrist;
      if(specialArms)[elbow,wrist]=specialArms[i];
      else{
        const [a,b,c,e]=armAngles[i];
        elbow=add(shoulder,mul(arm(a,b,s),L.upper));wrist=add(elbow,mul(arm(c,e,s),L.fore));
      }
      return {s,shoulder,elbow,wrist,hip:hj,knee,ankle,toe};
    });
    return {hip,shoulder:sh,head,spine,limbs,view,equipment,extra};
  }
  function scene(name,t,side=1){
    const p=pose(name,t,side);if(!p)return null;
    const back=[],body=[],front=[];
    const line=(out,a,b,width,color)=>out.push({type:'line',points:[a,b],width,color});
    const circle=(out,a,r,color)=>out.push({type:'circle',points:[a],r,color});
    const poly=(out,points,color)=>out.push({type:'poly',points,color});
    const c={metal:'#647b78',pad:'#435b59',cable:'#849894',weight:'#304e4b',
      far:'#759992',near:'#c3df9d',joint:'#31554c',skin:'#e4c4a3',torso:'#668e80',edge:'#385d51'};
    const {hip:h,shoulder:sh,head,limbs,equipment:e}=p;
    const mid=(a,b)=>mul(add(a,b),.5);
    const wrists=mid(limbs[0].wrist,limbs[1].wrist);
    const base=(x,y,z=0)=>[x,y,z];
    const rail=(a,b)=>line(back,a,b,5,c.metal);
    const pad=(a,b)=>{line(back,a,b,16,c.edge);line(back,a,b,11,c.pad);};
    const cable=(anchor,end)=>{line(back,anchor,end,2,c.cable);circle(back,anchor,4,c.metal);};
    const weight=(center,axis=[0,0,1],size=.28)=>{
      const a=add(center,mul(axis,-size)),b=add(center,mul(axis,size));
      const reference=Math.abs(axis[1])>.8?[1,0,0]:[0,1,0];
      const plate=mul(unit(sub(reference,mul(axis,dot(reference,axis)))),.08);
      line(front,a,b,5,c.metal);
      [a,b].forEach(v=>{line(front,sub(v,plate),add(v,plate),12,c.weight);});
    };
    if(e==='barbell'||e==='squatbar'||e==='deadbar'){
      const bar=e==='squatbar'?add(sh,[-.07,.02,0]):wrists;
      weight(bar,[0,0,1],.66);
      if(e==='squatbar'){
        rail([-.48,0,-.48],[-.48,1.9,-.48]);rail([-.48,0,.48],[-.48,1.9,.48]);
        rail([-.75,0,-.48],[-.18,0,-.48]);
      }
    }
    if(e==='dumbbell'){
      const one=name==='Single-Dumbbell Front Raise';
      (one?[limbs[1]]:limbs).forEach(l=>weight(l.wrist,name==='Hammer Curl'?unit(sub(l.wrist,l.elbow)):[0,0,1],.085));
    }
    if(guide(name).kind==='bench'){
      const along=unit(sub(sh,h));
      const a=add(h,mul(along,-.18)),b=add(sh,mul(along,.23));
      pad(add(a,[0,-.13,0]),add(b,[0,-.13,0]));
      rail([a[0],a[1]-.13,0],[a[0],0,0]);rail([b[0],b[1]-.13,0],[b[0],0,0]);
      rail([a[0]-.13,0,0],[a[0]+.13,0,0]);rail([b[0]-.13,0,0],[b[0]+.13,0,0]);
    }
    if(e==='cablefly'||e==='flymachine'){
      [-1,1].forEach((s,i)=>{
        const anchor=[guide(name).reverse?.70:-.12,name==='Low-to-High Cable Fly'?.12:sh[1],s*.90];
        rail([anchor[0],0,anchor[2]],[anchor[0],anchor[1]+.12,anchor[2]]);
        if(e==='flymachine')line(back,anchor,limbs[i].wrist,5,c.metal);
        else cable(anchor,limbs[i].wrist);
      });
      if(e==='flymachine')pad(add(h,[.16,-.15,0]),add(sh,[.16,0,0]));
    }
    if(['highCable','overheadCable','lowCable','rowCable','crunchCable'].includes(e)){
      const anchor=e==='highCable'||e==='crunchCable'?[.47,1.75,0]:
        e==='overheadCable'?[-.55,.16,0]:e==='rowCable'?[1.12,.30,0]:[.38,.06,0];
      rail([anchor[0]-.04,0,0],[anchor[0]-.04,anchor[1]+.06,0]);cable(anchor,e==='lowCable'&&name==='Cable Lateral Raise'?limbs[1].wrist:wrists);
      if(e!=='lowCable'||name!=='Cable Lateral Raise')line(front,limbs[0].wrist,limbs[1].wrist,5,c.weight);
      if(e==='rowCable'){
        pad([-.18,.35,0],[.18,.35,0]);rail([0,.34,0],[0,0,0]);
        pad([.90,.03,0],[.99,.21,0]);
      }
    }
    if(e==='pulldown'||e==='pullbar'){
      const y=e==='pullbar'?2.2:2.05;
      rail([-.30,0,0],[-.30,y+.08,0]);rail([-.30,y+.08,0],[.10,y+.08,0]);
      if(e==='pulldown'){
        cable([.10,y+.08,0],wrists);pad([-.18,.47,0],[.16,.47,0]);
        rail([0,.45,0],[0,0,0]);pad([.30,.72,-.20],[.30,.72,.20]);
      }
      line(front,limbs[0].wrist,limbs[1].wrist,6,c.weight);
    }
    if(['legpress','extension','legcurl'].includes(e)){
      pad([-.19,.48,0],[.15,.48,0]);pad([-.20,.48,0],[-.35,.94,0]);
      rail([-.05,.45,0],[-.05,0,0]);
      if(e==='legpress'){
        rail([.32,.12,0],[1.05,.35,0]);
        const f=limbs[1].toe;pad(add(f,[-.04,-.18,-.20]),add(f,[.04,.18,.20]));
      }else{
        const l=limbs[1];circle(back,l.knee,7,c.metal);
        rail(l.knee,l.ankle);line(front,add(l.ankle,[0,.04,-.18]),add(l.ankle,[0,.04,.18]),12,c.pad);
      }
    }
    if(e==='step'){pad([-.14,0,-.20],[.28,0,.20]);}
    if(e==='mat'){
      if(guide(name).kind==='sidecrunch')line(back,[0,0,-.96],[0,0,.90],7,c.pad);
      else line(back,[-.96,0,0],[.75,0,0],7,c.pad);
    }
    // Each limb is rendered as connected segments with a distinct far-side color.
    function limb(l,upper){
      const col=l.s===1?c.near:c.far;
      const links=upper?[[l.shoulder,l.elbow,12],[l.elbow,l.wrist,10]]:
        [[l.hip,l.knee,17],[l.knee,l.ankle,13],[l.ankle,l.toe,9]];
      links.forEach(([a,b,w])=>{line(body,a,b,w+3,c.edge);line(body,a,b,w,col);});
      circle(body,upper?l.elbow:l.knee,4,c.joint);
    }
    limb(limbs[0],false);limb(limbs[0],true);
    const trunk=p.spine?[h,p.spine,sh]:[h,sh];
    for(let i=1;i<trunk.length;i++){line(body,trunk[i-1],trunk[i],30,c.edge);line(body,trunk[i-1],trunk[i],25,c.torso);}
    line(body,sh,head,12,c.skin);circle(body,head,12,c.skin);
    const along=unit(sub(sh,h)), face=p.extra?.side?[1,0,0]:[along[1],-along[0],0];
    circle(body,add(head,mul(face,.065)),3,c.edge);
    limb(limbs[1],false);limb(limbs[1],true);
    return {view:p.view,shapes:[...back,...body,...front]};
  }
  function project(v,view){
    const [x,y,z]=v;
    return view==='front'?[z+x*.30,-y-x*.16]:[x+z*.38,-y-z*.14];
  }
  function mount(svg,name,onFrame=()=>{}){
    if(!guide(name))return null;
    const samples=[];
    for(const side of [-1,1])for(let i=0;i<=12;i++)samples.push(scene(name,i/12,side));
    const points=samples.flatMap(s=>s.shapes.flatMap(shape=>shape.points.map(v=>project(v,s.view))));
    const xs=points.map(p=>p[0]),ys=points.map(p=>p[1]);
    const minX=Math.min(...xs),maxX=Math.max(...xs),minY=Math.min(...ys),maxY=Math.max(...ys);
    const scale=Math.min(410/Math.max(.3,maxX-minX),245/Math.max(.3,maxY-minY));
    const ox=240-(minX+maxX)*scale/2,oy=150-(minY+maxY)*scale/2;
    const pixel=v=>{const [x,y]=project(v,samples[0].view);return [ox+x*scale,oy+y*scale];};
    const ns='http://www.w3.org/2000/svg';
    svg.setAttribute('viewBox','0 0 480 300');svg.replaceChildren();
    let nodes=[];
    function draw(t,side=1){
      const s=scene(name,t,side);
      if(!nodes.length){
        nodes=s.shapes.map(shape=>{
          const n=document.createElementNS(ns,shape.type==='line'?'line':shape.type==='circle'?'circle':'polygon');
          if(shape.type==='line'){n.setAttribute('stroke-linecap','round');n.setAttribute('stroke',shape.color);}
          else n.setAttribute('fill',shape.color);
          svg.append(n);return n;
        });
      }
      s.shapes.forEach((shape,i)=>{
        const n=nodes[i],pts=shape.points.map(pixel);
        if(shape.type==='line'){
          ['x1','y1','x2','y2'].forEach((k,j)=>n.setAttribute(k,pts.flat()[j]));
          n.setAttribute('stroke-width',shape.width);
        }else if(shape.type==='circle'){
          n.setAttribute('cx',pts[0][0]);n.setAttribute('cy',pts[0][1]);n.setAttribute('r',shape.r);
        }else n.setAttribute('points',pts.map(p=>p.join(',')).join(' '));
      });
    }
    let frame=0,running=false,start=null,last=-Infinity,side=1;
    function tick(time){
      if(!running)return;if(start===null)start=time;
      if(time-last>=1000/24){
        last=time;
        const phase=(time-start)/2800, t=(1-Math.cos(phase*2*Math.PI))/2;
        const active=name==='Dead Bug'&&Math.floor(phase)%2===1?-side:side;
        draw(t,active);onFrame(t);
      }
      frame=requestAnimationFrame(tick);
    }
    function play(){if(running)return;running=true;start=null;frame=requestAnimationFrame(tick);}
    function pause(){running=false;cancelAnimationFrame(frame);}
    function seek(t,s=1){pause();side=s;draw(Math.max(0,Math.min(1,t)),side);}
    draw(0);return {play,pause,seek};
  }
  return {pattern,guide,pose,scene,mount,names:()=>Object.keys(definitions),lengths:{...L}};
});
