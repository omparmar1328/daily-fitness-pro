window.createPremiumStudio = function({$,state,stamp,getProfile,saveProfile,toast,catalog,openView,dayShort}) {
  const core=window.FitnessPremiumCore, foods=window.INDB_FOODS||[], byCode=new Map(foods.map(f=>[f.code,f]));
  const dialog=$('premiumDialog'), body=$('premiumDialogBody');
  const labels={calories:'Calories',protein:'Protein',carbs:'Carbs',fat:'Fat',fiber:'Fiber',sugar:'Free sugar',
    saturatedFat:'Saturated fat',sodium:'Sodium',calcium:'Calcium',iron:'Iron',potassium:'Potassium',
    cholesterol:'Cholesterol',magnesium:'Magnesium',zinc:'Zinc',folate:'Folate',vitaminC:'Vitamin C'};
  const units={calories:'kcal',protein:'g',carbs:'g',fat:'g',fiber:'g',sugar:'g',saturatedFat:'mg',sodium:'mg',
    calcium:'mg',iron:'mg',potassium:'mg',cholesterol:'mg',magnesium:'mg',zinc:'mg',folate:'µg',vitaminC:'mg'};
  const cardNames={nutrition:'Nutrition diary',recovery:'Recovery',challenges:'Weekly challenges',progress:'Progress dashboard',report:'Weekly report',coach:'Smart workout coach',library:'Exercise library'};
  const order=Object.keys(cardNames);
  let motion=null, editingOrder=false, showAll=false, reportWeek=0, dialogVersion=0;
  const pref=()=>getProfile().premium||{};
  const today=()=>stamp(new Date());
  const selected=()=>state.selectedDate||today();
  const el=(tag,cls,text)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text!=null)n.textContent=text;return n;};
  const button=(text,fn,cls='mini-btn')=>{const b=el('button',cls,text);b.type='button';b.onclick=fn;return b;};
  const tilePaths={nutrition:'M12 3c4 0 7 3 7 7s-3 8-7 11c-4-3-7-7-7-11s3-7 7-7z M12 10v11',
    recovery:'M3 12h4l3-7 4 14 3-7h4',challenges:'M8 3h8v7a4 4 0 0 1-8 0z M8 5H4v3c0 3 2 4 4 4m8-7h4v3c0 3-2 4-4 4m-4 2v5m-4 2h8',
    progress:'M4 19h16 M5 15l4-4 4 3 6-7',report:'M6 3h9l4 4v14H6z M9 11h7m-7 4h7',
    coach:'M4 4h16v12H9l-5 4z M8 9h8m-8 3h5',library:'M6 7v10m12-10v10M3 10v4m18-4v4M6 12h12'};
  function tileIcon(key){
    const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
    svg.setAttribute('viewBox','0 0 24 24');svg.setAttribute('aria-hidden','true');
    const path=document.createElementNS(svg.namespaceURI,'path');path.setAttribute('d',tilePaths[key]||'');
    svg.append(path);const box=el('span','premium-tile-icon');box.append(svg);return box;
  }
  function field(label,type,value='',opts={}) {
    const wrap=el('label','field',label), input=el('input');input.type=type;input.value=value??'';
    Object.entries(opts).forEach(([k,v])=>{if(k in input)input[k]=v;else input.setAttribute(k,v);});
    wrap.append(input);return {wrap,input};
  }
  function show(title,kicker='Fitness studio') {
    dialogVersion++;
    motion?.dispose?.();motion?.pause();motion=null;body.classList.remove('exercise-library-content');body.replaceChildren();$('premiumDialogTitle').textContent=title;$('premiumKicker').textContent=kicker;
    if(!dialog.open)dialog.showModal();dialog.scrollTop=0;return body;
  }
  $('closePremiumDialog').onclick=()=>dialog.close();
  dialog.addEventListener('close',()=>{dialogVersion++;motion?.dispose?.();motion?.pause();motion=null;});
  async function update(patch){
    await saveProfile({...getProfile(),premium:{...pref(),...patch}});
    render();
  }
  function status(box,msg){box.textContent=msg;}
  function format(n,k){return n==null?'—':Number(n).toLocaleString(undefined,{maximumFractionDigits:1})+' '+units[k];}
  function diary(){return Array.isArray(pref().diary)?pref().diary:[];}
  function recovery(){return Array.isArray(pref().recovery)?pref().recovery:[];}
  function dayEntries(date){return diary().filter(e=>e.date===date);}
  function ringGrid(date){
    const totals=core.totals(dayEntries(date)), targets=getProfile().nutritionTargets||{}, grid=el('div','nutrition-rings');
    ['calories','protein','carbs','fat'].forEach(k=>{
      const target=Number(targets[k])||0, value=totals[k]||0, pct=target?Math.min(100,Math.round(value/target*100)):0;
      const item=el('div','nutrition-ring-item'), ring=el('div','nutrition-ring');
      ring.style.setProperty('--ring-progress',pct+'%');ring.append(el('span','',target?pct+'%':'—'));
      item.append(ring,el('strong','',labels[k]),el('small','',format(value,k)+(target?' / '+format(target,k):'')));grid.append(item);
    });return grid;
  }
  function renderDiary(){
    const panel=$('nutritionDiaryPanel');panel.replaceChildren();
    const head=el('div','sectionhead'), copy=el('div');copy.append(el('div','eyebrow-dark','Food diary'),el('h3','',selected()));
    head.append(copy,button('Add food',()=>foodEditor(), 'primary compact'));panel.append(head,ringGrid(selected()));
    const entries=dayEntries(selected());
    entries.forEach(e=>{
      const row=el('div','premium-list-row'), text=el('div');
      text.append(el('strong','',e.name),el('small','',[e.meal,e.grams+' g',format(e.nutrients?.calories,'calories'),format(e.nutrients?.protein,'protein')].filter(Boolean).join(' · ')));
      const details=el('details','nutrition-macros');details.append(el('summary','','Nutrients'));
      const values=el('div','nutrition-target-chips');
      core.nutrients.filter(k=>e.nutrients?.[k]!=null).forEach(k=>values.append(el('span','nutrition-target-chip',labels[k]+' · '+format(e.nutrients[k],k))));
      details.append(values);row.append(text,button('Edit',()=>foodEditor(e)));panel.append(row,details);
    });
    if(!entries.length)panel.append(el('p','sub','Add a dish from the Indian food catalog or scan a meal photo.'));
    panel.append(button('Scan meal photo',()=>photoEditor(),'secondary compact'));
    const source=el('a','sub','Indian food reference · Anuvaad INDB');source.href='https://www.anuvaad.org.in/indian-nutrient-databank/';source.target='_blank';source.rel='noopener noreferrer';panel.append(source);
  }
  function foodEditor(existing=null, scanned=null) {
    show(existing?'Edit food entry':'Add food','Indian food catalog');
    const form=el('form','premium-form'), date=field('Date','date',existing?.date||selected(),{required:true});
    const meal=mealField(existing?.meal);
    const name=field('Find a dish or enter a name','text',existing?.name||scanned?.name||'',{required:true,maxLength:100});
    const list=el('datalist');list.id='indbChoices';name.input.setAttribute('list',list.id);
    const lookup=new Map();
    foods.forEach(f=>{const value=f.name+' · '+f.code;lookup.set(value,f);const o=el('option');o.value=value;list.append(o);});
    let ref=byCode.get(existing?.code||scanned?.code);
    if(ref)name.input.value=ref.name+' · '+ref.code;
    const grams=field('Portion weight (g)','number',existing?.grams||scanned?.grams||100,{required:true,min:1,max:10000,step:'any'});
    const custom=el('details','nutrition-macros'), fields=el('div','fields'), inputs={};
    custom.append(el('summary','','Edit values per 100 g'));
    const initial=existing?.per100||scanned?.per100||ref||{};
    core.nutrients.forEach(k=>{const f=field(labels[k]+' ('+units[k]+')','number',initial[k]??'',{min:0,max:k==='calories'?1000:100000,step:'any'});inputs[k]=f.input;fields.append(f.wrap);});
    custom.append(fields);
    const preview=el('p','nutrition-target-chip'), feedback=el('p','sub');feedback.setAttribute('role','status');
    const source=el('p','sub',ref?'INDB reference · values per 100 g':'Enter values per 100 g or select a reference dish.');
    function readValues(){const result={};core.nutrients.forEach(k=>{if(inputs[k].value!=='')result[k]=Number(inputs[k].value);});return result;}
    function refresh(){const n=core.scale(readValues(),Number(grams.input.value));preview.textContent=['calories','protein','carbs','fat'].map(k=>labels[k]+' '+format(n[k],k)).join(' · ');}
    function setRef(f){ref=f;core.nutrients.forEach(k=>{inputs[k].value=f?.[k]??'';});source.textContent=f?'INDB reference · values per 100 g':'Custom values per 100 g';refresh();}
    name.input.oninput=()=>{const f=lookup.get(name.input.value);if(f)setRef(f);else if(ref){ref=null;source.textContent='Custom values per 100 g';}};
    grams.input.oninput=refresh;Object.values(inputs).forEach(n=>n.oninput=()=>{ref=null;source.textContent='Custom values per 100 g';refresh();});
    const save=el('button','primary','Save food entry');save.type='submit';
    form.append(date.wrap,meal.wrap,name.wrap,list,grams.wrap,source,custom,preview,feedback,save);
    if(existing){
      let confirm=false;const del=button('Remove entry',async()=>{
        if(!confirm){confirm=true;del.textContent='Confirm removal';return;}
        try{await update({diary:diary().filter(x=>x.id!==existing.id)});dialog.close();toast('Food entry removed');}catch(e){status(feedback,e.message);}
      });form.append(del);
    }
    form.onsubmit=async e=>{
      e.preventDefault();const per100=readValues();
      if(['calories','protein','carbs','fat'].some(k=>!Number.isFinite(per100[k])||per100[k]<0)){status(feedback,'Enter calories, protein, carbs and fat per 100 g.');custom.open=true;return;}
      const g=Number(grams.input.value), entry={id:existing?.id||crypto.randomUUID(),date:date.input.value,meal:meal.input.value,
        name:ref?.name||name.input.value.trim(),code:ref?.code||'',grams:g,per100,nutrients:core.scale(per100,g)};
      if(!entry.name)return;
      const next=diary().filter(x=>x.id!==entry.id);next.push(entry);
      save.disabled=true;try{await update({diary:next});dialog.close();toast('Food entry saved');}catch(err){status(feedback,err.message);}finally{save.disabled=false;}
    };
    body.append(form);refresh();
  }
  function mealField(value='Snack'){
    const wrap=el('label','field','Meal'),input=el('select');
    ['Breakfast','Lunch','Dinner','Snack','Other'].forEach(v=>{const o=el('option','',v);o.value=v;input.append(o);});
    input.value=value||'Snack';wrap.append(input);return {wrap,input};
  }
  function photoEditor(){
    show('Scan a meal photo','Food diary');
    const form=el('form','premium-form'), label=el('label','field','Meal photo'), file=el('input');
    file.type='file';file.accept='image/jpeg,image/png,image/webp';label.append(file);
    const camera=el('input');camera.type='file';camera.accept='image/*';camera.setAttribute('capture','environment');camera.hidden=true;
    const take=button('Take a photo',()=>camera.click(),'secondary');
    const preview=el('img','meal-photo-preview');preview.alt='Selected meal preview';preview.hidden=true;
    const consent=el('label','check-line'), check=el('input');check.type='checkbox';check.required=true;
    consent.append(check,document.createTextNode(' Send this photo to Gemini to identify dishes and estimate portions.'));
    const feedback=el('p','sub');feedback.setAttribute('role','status');
    const submit=el('button','primary','Analyze photo');submit.type='submit';
    let imageUrl='', chosenFile=null;
    function choose(f){chosenFile=f;if(imageUrl)URL.revokeObjectURL(imageUrl);imageUrl=f?URL.createObjectURL(f):'';preview.hidden=!imageUrl;if(imageUrl)preview.src=imageUrl;}
    file.onchange=()=>choose(file.files[0]);camera.onchange=()=>choose(camera.files[0]);
    dialog.addEventListener('close',()=>{if(imageUrl)URL.revokeObjectURL(imageUrl);},{once:true});
    form.append(el('p','sub','Photo estimates can miss oil, ghee, ingredients and portion size. Review every dish and weigh portions when possible.'),label,camera,take,preview,consent,feedback,submit);
    form.onsubmit=async e=>{
      e.preventDefault();if(!state.user||!state.sb){status(feedback,'Sign in to use photo analysis. Manual logging works locally.');return;}
      const f=chosenFile, version=dialogVersion;if(!f||f.size>12*1024*1024){status(feedback,'Choose an image under 12 MB.');return;}
      submit.disabled=true;status(feedback,'Analyzing your meal…');
      try{
        const img=new Image();img.src=imageUrl;await img.decode();
        const canvas=document.createElement('canvas'),scale=Math.min(1,1024/Math.max(img.width,img.height));
        canvas.width=Math.max(1,Math.round(img.width*scale));canvas.height=Math.max(1,Math.round(img.height*scale));
        canvas.getContext('2d').drawImage(img,0,0,canvas.width,canvas.height);
        const data=canvas.toDataURL('image/jpeg',.75).split(',')[1];
        const result=await state.sb.functions.invoke('fitness-coach',{body:{mode:'food',message:'Identify visible dishes and estimate edible portion grams.',image:{mimeType:'image/jpeg',data},foodCatalog:foods.map(f=>({code:f.code,name:f.name}))}});
        if(result.error)throw new Error('Photo analysis unavailable. Check the deployed coach function or try later.');
        if(typeof result.data?.hasFood!=='boolean')throw new Error('The coach function needs updating. Redeploy fitness-coach and try again.');
        if(!result.data.hasFood)throw new Error('No clear food detected. Select a photo of your meal and try again.');
        const items=Array.isArray(result.data?.items)?result.data.items.slice(0,8):[];
        if(!items.length)throw new Error('No dishes identified. Try a clearer photo or add food manually.');
        if(dialog.open&&version===dialogVersion)photoReview(items);
      }catch(err){status(feedback,err.message||'Could not analyze photo.');}finally{submit.disabled=false;}
    };body.append(form);
  }
  function photoReview(items){
    show('Review photo estimates','Food diary');
    const form=el('form','premium-form'), rows=[];
    form.append(el('p','sub','Confirm each dish and its edible weight. Choose a matching recipe or enter your own values. Estimates vary with ingredients and cooking oil.'));
    items.forEach(item=>{
      const card=el('div','nutrition-edit-card'), name=el('strong','',String(item.name||'Dish').slice(0,100));
      const refSelect=el('select'), blank=el('option','','Choose a reference');blank.value='';refSelect.append(blank);
      foods.forEach(f=>{const o=el('option','',f.name+' · '+f.code);o.value=f.code;refSelect.append(o);});
      refSelect.value=byCode.has(item.referenceCode)?item.referenceCode:'';
      const refLabel=el('label','field','Recipe match');refLabel.append(refSelect);
      const g=field('Portion (g)','number',Math.round(Number(item.grams)||100),{min:1,max:10000,step:'any',required:true});
      const include=el('label','check-line'), check=el('input');check.type='checkbox';check.checked=true;include.append(check,document.createTextNode(' Include dish'));
      const details=el('p','sub',String(item.notes||'Check ingredients and portion.').slice(0,300));
      const vals=el('div','fields'), inputs={};
      core.nutrients.forEach(k=>{
        const f=field(labels[k]+' / 100 g','number','',{min:0,max:k==='calories'?1000:100000,step:'any'});inputs[k]=f.input;vals.append(f.wrap);
      });
      function populate(){const f=byCode.get(refSelect.value)||item.per100||{};const valid=['calories','protein','carbs','fat'].some(k=>Number(f[k])>0);core.nutrients.forEach(k=>{inputs[k].value=valid?(f[k]??''):'';});}
      refSelect.onchange=populate;populate();
      const detailsBox=el('details','nutrition-macros');detailsBox.append(el('summary','','Review or edit nutrient values'),vals);
      card.append(include,name,details,refLabel,g.wrap,detailsBox);form.append(card);
      rows.push({item,refSelect,g:g.input,check,inputs});
    });
    const date=field('Date','date',selected(),{required:true}), meal=mealField(), feedback=el('p','sub'), save=el('button','primary','Log reviewed meal');save.type='submit';form.append(date.wrap,meal.wrap,feedback,save);
    form.onsubmit=async e=>{
      e.preventDefault();const entries=[];
      for(const r of rows){
        if(!r.check.checked)continue;
        const per100={};core.nutrients.forEach(k=>{if(r.inputs[k].value!=='')per100[k]=Number(r.inputs[k].value);});
        if(['calories','protein','carbs','fat'].some(k=>!Number.isFinite(per100[k])||per100[k]<0)||!['calories','protein','carbs','fat'].some(k=>per100[k]>0)){status(feedback,'Choose a recipe or enter valid nutrient values for every included dish.');return;}
        const f=byCode.get(r.refSelect.value), grams=Number(r.g.value);
        entries.push({id:crypto.randomUUID(),date:date.input.value,meal:meal.input.value,name:f?.name||String(r.item.name||'Dish').slice(0,100),code:f?.code||'',grams,per100,nutrients:core.scale(per100,grams)});
      }
      if(!entries.length){status(feedback,'Select at least one dish.');return;}
      save.disabled=true;try{await update({diary:[...diary(),...entries]});dialog.close();toast('Reviewed meal logged');}catch(err){status(feedback,err.message);}finally{save.disabled=false;}
    };body.append(form);
  }
  function recoveryEditor(){
    show('Recovery check-in','Daily readiness');
    const current=recovery().find(r=>r.date===selected())||{};
    const form=el('form','premium-form'), date=field('Date','date',selected(),{required:true});
    const sleep=field('Sleep (hours)','number',current.sleep??'',{min:0,max:24,step:.1,required:true});
    const energy=field('Energy (1 low – 5 high)','number',current.energy??3,{min:1,max:5,step:1,required:true});
    const sore=field('Soreness (1 none – 5 high)','number',current.soreness??3,{min:1,max:5,step:1,required:true});
    function load(){const r=recovery().find(x=>x.date===date.input.value)||{};sleep.input.value=r.sleep??'';energy.input.value=r.energy??3;sore.input.value=r.soreness??3;}
    date.input.onchange=load;
    const feedback=el('p','sub'), save=el('button','primary','Save check-in');save.type='submit';
    form.append(el('p','sub','A simple self-reported readiness indicator. Use it alongside how you feel.'),date.wrap,sleep.wrap,energy.wrap,sore.wrap,feedback,save);
    form.onsubmit=async e=>{
      e.preventDefault();const r={date:date.input.value,sleep:Number(sleep.input.value),energy:Number(energy.input.value),soreness:Number(sore.input.value)};
      save.disabled=true;try{await update({recovery:[...recovery().filter(x=>x.date!==r.date),r].sort((a,b)=>a.date.localeCompare(b.date))});dialog.close();toast('Recovery saved');}catch(err){status(feedback,err.message);}finally{save.disabled=false;}
    };body.append(form);
  }
  function weekData(offset=0){
    const start=core.shift(core.monday(today()),offset*7), end=core.shift(start,6), sessions=state.data.sessions;
    const within=s=>s.date>=start&&s.date<=end;
    const logs=sessions.filter(within), days=new Set(logs.map(s=>s.date)).size;
    const volume=logs.reduce((n,s)=>n+s.sets.reduce((v,z)=>v+z.weight*z.reps,0),0);
    const best=new Map();let records=0;
    [...sessions].sort((a,b)=>a.date.localeCompare(b.date)||String(a.createdAt||'').localeCompare(String(b.createdAt||''))).forEach(s=>{
      const w=Math.max(...s.sets.map(z=>z.weight)), old=best.get(s.exercise);
      if(old!=null&&w>old&&within(s))records++;best.set(s.exercise,Math.max(old??0,w));
    });
    const foodDays=new Set(diary().filter(within).map(e=>e.date)).size;
    const recoveryDays=recovery().filter(within).length;
    return {start,end,days,volume,records,logs:logs.length,foodDays,recoveryDays};
  }
  function report(){
    show('Weekly report','Training insights');
    const current=weekData(reportWeek), prior=weekData(reportWeek-1);
    const nav=el('div','premium-actions');
    const next=button('Next week',()=>{reportWeek++;report();});next.disabled=reportWeek>=0;
    nav.append(button('Previous week',()=>{reportWeek--;report();}),next);
    body.append(el('p','sub',current.start+' – '+current.end),nav);
    const stats=el('div','recap-stats');
    [['Training days',current.days],['Exercise logs',current.logs],['Volume',Math.round(current.volume)+' kg'],
     ['Weight PRs',current.records],['Food diary days',current.foodDays],['Recovery check-ins',current.recoveryDays]].forEach(([label,value])=>{
       const c=el('div','body-stat');c.append(el('small','',label),el('strong','',value));stats.append(c);
     });body.append(stats,el('h3','','What to focus on'));
    const change=current.volume-prior.volume;
    body.append(el('p','sub',prior.volume?'Training volume is '+Math.round(Math.abs(change))+' kg '+(change>=0?'higher':'lower')+' than the previous week.':'No previous-week volume is available for comparison.'));
    body.append(el('p','sub',current.recoveryDays<3?'Consider logging sleep and soreness to spot recovery patterns.':'Review your recovery alongside training volume before increasing loads.'));
    body.append(el('p','sub',current.foodDays?'You logged food on '+current.foodDays+' days. Review portions to improve your daily totals.':'Log a meal to start tracking nutrition consistency.'));
  }
  function challengeData(){
    const w=weekData(), goals={training:3,food:5,recovery:4,...pref().goals};
    return {w,goals,items:[['Training days',w.days,goals.training],['Food diary days',w.foodDays,goals.food],['Recovery check-ins',w.recoveryDays,goals.recovery]]};
  }
  function challenges(){
    show('Weekly challenges','Personal goals');
    const {w,goals,items}=challengeData();
    body.append(el('p','sub',w.start+' – '+w.end+' · Resets each Monday.'));
    items.forEach(([label,value,goal])=>{
      const card=el('div','nutrition-edit-card'),bar=el('div','progress-line'),fill=el('div');
      fill.style.width=Math.min(100,value/goal*100)+'%';bar.append(fill);
      card.append(el('strong','',(value>=goal?'✓ ':'')+label+' · '+value+' / '+goal),bar);body.append(card);
    });
    const active=new Set(state.data.sessions.map(s=>s.date));let streak=0,d=today();
    if(!active.has(d))d=core.shift(d,-1);while(active.has(d)&&streak<10000){streak++;d=core.shift(d,-1);}
    body.append(el('p','focus-badge',streak+' day training streak'),el('h3','','Achievements'));
    const all=state.data.sessions, badges=[['First lift',all.length>0],['Three training days this week',w.days>=3],['Five food diary days',w.foodDays>=5],['Seven-day streak',streak>=7]];
    badges.forEach(([name,earned])=>body.append(el('p','sub',(earned?'✓ Earned · ':'○ Locked · ')+name)));
    const form=el('form','premium-form'), fields={};
    [['training','Training days'],['food','Food diary days'],['recovery','Recovery check-ins']].forEach(([k,label])=>{
      const f=field(label,'number',goals[k],{min:1,max:7,step:1,required:true});fields[k]=f.input;form.append(f.wrap);
    });
    const save=el('button','secondary','Save weekly goals'),feedback=el('p','sub');save.type='submit';form.append(save,feedback);
    form.onsubmit=async e=>{e.preventDefault();save.disabled=true;try{await update({goals:Object.fromEntries(Object.entries(fields).map(([k,v])=>[k,Number(v.value)]))});challenges();toast('Goals saved');}catch(err){status(feedback,err.message);}finally{save.disabled=false;}};
    body.append(el('h3','','Set your goals'),form,button('View community leaderboard',()=>{dialog.close();openView('rank');},'secondary'));
  }
  function progress(){
    show('Progress dashboard','Your training');
    const m=getProfile().measurements||[], sessions=state.data.sessions;
    const stats=el('div','recap-stats');
    const best=new Map();sessions.forEach(s=>best.set(s.exercise,Math.max(best.get(s.exercise)||0,...s.sets.map(z=>z.weight))));
    const latest=m[m.length-1];
    [['Weight',latest?latest.weight+' kg':'—'],['Height',latest?latest.height+' cm':'—'],
     ['Muscle mass',latest?.muscle?latest.muscle+' kg':'—'],['Waist',latest?.waist?latest.waist+' cm':'—'],
     ['Logged exercises',sessions.length],['Exercises with records',best.size]].forEach(([label,value])=>{
      const c=el('div','body-stat');c.append(el('small','',label),el('strong','',value));stats.append(c);
    });body.append(stats,el('h3','','Body measurements'));
    function chartFor(points,unit){
      const wrap=el('div','premium-chart-wrap');
      if(!points.length){wrap.append(el('p','sub','No entries for this metric.'));return wrap;}
      const chart=el('div','premium-mini-chart'), min=Math.min(...points.map(x=>x.value)),max=Math.max(...points.map(x=>x.value));
      chart.setAttribute('role','img');chart.setAttribute('aria-label',points.map(x=>x.date+': '+x.value+' '+unit).join(', '));
      points.forEach(x=>{const col=el('div','premium-chart-column');col.style.height=(20+60*(x.value-min)/(max-min||1))+'px';col.title=x.date+' · '+x.value+' '+unit;chart.append(col);});
      wrap.append(chart,el('p','sub',points[0].date+' – '+points[points.length-1].date+' · Latest '+points[points.length-1].value+' '+unit));return wrap;
    }
    if(m.length){
      const select=el('select'), label=el('label','field','Measurement'), chart=el('div');label.append(select);
      [['weight','Weight (kg)'],['height','Height (cm)'],['muscle','Muscle mass (kg)'],['waist','Waist (cm)']].forEach(([k,name])=>{const o=el('option','',name);o.value=k;select.append(o);});
      const draw=()=>{const k=select.value;chart.replaceChildren(chartFor(m.filter(x=>Number.isFinite(x[k])).slice(-12).map(x=>({date:x.date,value:x[k]})),['height','waist'].includes(k)?'cm':'kg'));};
      select.onchange=draw;body.append(label,chart);draw();
    }
    else body.append(el('p','sub','Add measurements in Profile to see trends.'));
    if(best.size){
      const select=el('select'), label=el('label','field','Strength trend'), chart=el('div');label.append(select);
      [...best.keys()].sort().forEach(name=>{const o=el('option','',name);o.value=name;select.append(o);});
      const draw=()=>chart.replaceChildren(chartFor(sessions.filter(s=>s.exercise===select.value).sort((a,b)=>a.date.localeCompare(b.date)).slice(-12)
        .map(s=>({date:s.date,value:Math.max(...s.sets.map(z=>z.weight))})),'kg'));
      select.onchange=draw;body.append(el('h3','','Strength trend'),label,chart);draw();
    }
    body.append(el('h3','','Best logged weights'));
    [...best].sort((a,b)=>b[1]-a[1]).slice(0,10).forEach(([name,w])=>{const row=el('div','premium-list-row');row.append(el('span','',name),el('strong','',w+' kg'));body.append(row);});
    body.append(button('Edit measurements',()=>{dialog.close();openView('profile');},'secondary'));
  }
  function smart(){
    show('Smart workout coach','Training guidance');
    const select=el('select'), label=el('label','field','Exercise');label.append(select);
    catalog().forEach(x=>{const o=el('option','',x.name);o.value=x.name;select.append(o);});
    const out=el('div','nutrition-edit-card');
    function refresh(){
      const r=recovery().find(x=>x.date===today()), a=core.advice(state.data.sessions.filter(s=>s.date<=today()),select.value,r);
      out.replaceChildren(el('strong','','Next session'),el('p','sub',a.text),el('p','sub',a.weight==null?'No suggested load':
        'Suggested starting load · '+a.suggestedWeight+' kg · '+a.reps+' reps'));
    }
    select.onchange=refresh;body.append(label,out,el('p','sub','Suggestions use your last three-set log and today’s recovery check-in. Round to available equipment and adjust for technique and comfort.'),button('Recovery check-in',recoveryEditor));refresh();
  }
  function library(){
    show('Exercise library','Movement guide');
    const search=field('Search exercises','search','',{placeholder:'Search name or muscle'}), select=el('select'), label=el('label','field','Exercise');label.append(select);
    const stage=el('div','movement-stage'), svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
    svg.setAttribute('role','img');svg.setAttribute('aria-label','Exercise position diagram');
    const cue=el('div','movement-instructions'), controls=el('div','premium-actions movement-controls');
    const scrub=el('input','movement-scrub');scrub.type='range';scrub.min='0';scrub.max='100';scrub.value='0';scrub.setAttribute('aria-label','Movement position');
    const positions=el('div','movement-positions');positions.append(el('span','','Start position'),el('span','','End position'));
    let playing=false, side=1;
    const toggle=button('Play movement',()=>{if(!motion)return;playing=!playing;playing?motion.play():motion.pause();toggle.textContent=playing?'Pause movement':'Play movement';});
    const switchSide=button('Switch side',()=>{side=-side;playing=false;toggle.textContent='Play movement';motion?.seek(Number(scrub.value)/100,side);},'secondary compact');
    controls.append(toggle,switchSide);stage.append(svg);
    scrub.oninput=()=>{playing=false;toggle.textContent='Play movement';motion?.seek(Number(scrub.value)/100,side);};
    function draw(){
      motion?.dispose?.();motion?.pause();motion=null;stage.replaceChildren(svg);svg.removeAttribute('hidden');playing=false;toggle.textContent='Play movement';
      const ex=catalog().find(x=>x.name===select.value);if(!ex){cue.textContent='No matching exercises.';stage.hidden=true;controls.hidden=true;scrub.hidden=true;positions.hidden=true;return;}
      const guide=window.FitnessMotion.guide(ex.name);side=1;scrub.value='0';
      if(!guide){
        stage.hidden=true;controls.hidden=true;scrub.hidden=true;positions.hidden=true;
        cue.replaceChildren(el('p','sub','No preview is available for this custom exercise.'),el('p','sub',ex.cue));
        return;
      }
      motion=window.FitnessRenderViewer.mount(stage,svg,ex.name,t=>{scrub.value=String(Math.round(t*100));});
      toggle.disabled=!motion;stage.hidden=!motion;controls.hidden=!motion;scrub.hidden=!motion;positions.hidden=!motion;
      switchSide.hidden=ex.name!=='Dead Bug';
      cue.replaceChildren();
      if(guide){
        [['Set up',guide.setup],['Perform',guide.move],['Watch for',guide.avoid],['Alternative',guide.alternative]].forEach(([title,text])=>{
          const row=el('div','movement-instruction');row.append(el('strong','',title),el('p','sub',text));cue.append(row);
        });
      }else cue.append(el('p','sub','No diagram is available for this custom exercise.'),el('p','sub',ex.cue));
    }
    function filter(){
      const q=search.input.value.toLowerCase();select.replaceChildren();
      catalog().filter(x=>(x.name+' '+x.muscle).toLowerCase().includes(q)).forEach(x=>{const o=el('option','',x.name);o.value=x.name;select.append(o);});draw();
    }
    search.input.oninput=filter;select.onchange=draw;
    const credit=el('p','sub','Character renders · ');
    const creditLink=el('a','','Renderpeople');creditLink.href='https://renderpeople.com/';creditLink.target='_blank';creditLink.rel='noopener';
    credit.append(creditLink);
    const filters=el('div','library-filters'), preview=el('div','library-preview'), guidePanel=el('div','library-guide');
    filters.append(search.wrap,label);
    preview.append(stage,positions,scrub,controls);
    guidePanel.append(cue,el('p','sub','Rendered examples use a scanned character and approximate poses. Rotate through eight views and scrub the movement. Adjust equipment and range to your body. Stop if you feel pain and ask a qualified trainer for an in-person form check.'),credit);
    body.classList.add('exercise-library-content');
    body.append(filters,preview,guidePanel);filter();
  }
  const actions={nutrition:()=>{dialog.close();openView('food');},recovery:recoveryEditor,challenges,progress,report:()=>{reportWeek=0;report();},coach:smart,library};
  function cardOrder(){
    const saved=Array.isArray(pref().dashboardOrder)?pref().dashboardOrder:[];
    return [...new Set([...saved.filter(k=>order.includes(k)),...order])];
  }
  function render(){
    if(state.view==='food')renderDiary();
    if(state.view!=='today')return;
    const root=$('premiumDashboard');root.replaceChildren();
    const head=el('div','sectionhead'), copy=el('div');copy.append(el('div','eyebrow-dark','Personal workspace'),el('h2','','Your dashboard'));
    head.append(copy,button(editingOrder?'Done':'Arrange cards',()=>{editingOrder=!editingOrder;render();}));root.append(head);
    const quick=$('dashboardQuickActions');quick.replaceChildren();
    quick.append(button('Scan meal',photoEditor,'primary compact'),button('Log food',()=>foodEditor(),'secondary compact'),
      button('Check recovery',recoveryEditor,'secondary compact'),button('Rest timer',()=>$('openTimer').click(),'secondary compact'),
      button('Exercise library',library,'secondary compact'));
    const grid=el('div','premium-grid');
    const w=weekData(), r=recovery().find(x=>x.date===today()), score=core.readiness(r);
    const descriptions={
      nutrition:dayEntries(selected()).length+' food entries · '+format(core.totals(dayEntries(selected())).calories||0,'calories'),
      recovery:score==null?'Log sleep, energy and soreness':'Readiness '+score+' / 100',
      challenges:w.days+' training days this week',progress:state.data.sessions.length+' exercise logs',
      report:Math.round(w.volume).toLocaleString()+' kg this week',coach:'Review your next training load',library:'Explore form and movement'
    };
    const keys=cardOrder();
    keys.forEach((key,i)=>{
      if(!editingOrder&&!showAll&&i>=4)return;
      const card=el('div','premium-tile'), btn=button('',actions[key],'premium-tile-link');
      const text=el('span','premium-tile-copy');text.append(el('strong','',cardNames[key]),el('small','',descriptions[key]));
      btn.append(tileIcon(key),text);card.append(btn);
      if(editingOrder){
        const controls=el('div','premium-actions');
        [-1,1].forEach(delta=>{const b=button(delta<0?'Move up':'Move down',async()=>{
          const next=[...keys],j=i+delta;[next[i],next[j]]=[next[j],next[i]];
          try{await update({dashboardOrder:next});}catch(err){toast(err.message);}
        });b.disabled=i+delta<0||i+delta>=keys.length;controls.append(b);});card.append(controls);
      }
      grid.append(card);
    });root.append(grid);
    if(!editingOrder)root.append(button(showAll?'Show fewer cards':'Show all cards',()=>{showAll=!showAll;render();}));
  }
  function celebrate(){
    const toast=el('div','pr-celebration','★ New personal best');
    toast.setAttribute('role','status');document.body.append(toast);
    setTimeout(()=>toast.remove(),2600);
  }
  $('openSmartCoach').onclick=smart;$('openExerciseLibrary').onclick=library;
  return {render,celebrate,advice:(name)=>core.advice(state.data.sessions.filter(s=>s.date<=selected()),name,recovery().find(r=>r.date===selected()))};
};
