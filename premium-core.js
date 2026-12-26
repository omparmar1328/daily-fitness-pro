(function(root,factory){
  if(typeof module === 'object' && module.exports) module.exports=factory();
  else root.FitnessPremiumCore=factory();
})(typeof window !== 'undefined' ? window : globalThis,function(){
  const nutrients = ['calories','protein','carbs','fat','fiber','sugar','saturatedFat','sodium','calcium','iron',
    'potassium','cholesterol','magnesium','zinc','folate','vitaminC'];
  const round = n => Math.round(n*10)/10;
  function scale(food, grams) {
    const result = {};
    if (!Number.isFinite(Number(grams)) || Number(grams) <= 0 || Number(grams)>10000) return result;
    nutrients.forEach(k => { if (food[k] != null && Number.isFinite(Number(food[k])) && Number(food[k])>=0)
      result[k]=round(Number(food[k])*Number(grams)/100); });
    return result;
  }
  function totals(entries) {
    const out={}; nutrients.forEach(k=>{const values=entries.map(e=>e.nutrients?.[k]).filter(v=>Number.isFinite(v));
      if(values.length) out[k]=round(values.reduce((a,b)=>a+b,0)); }); return out;
  }
  function dayString(d) { return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-'); }
  function shift(date,n) { const d=new Date(date+'T12:00:00'); d.setDate(d.getDate()+n); return dayString(d); }
  function monday(date) { const d=new Date(date+'T12:00:00'); return shift(date,-((d.getDay()+6)%7)); }
  function readiness(r) {
    if(!r || !Number.isFinite(Number(r.sleep)) || ![1,2,3,4,5].includes(Number(r.energy)) || ![1,2,3,4,5].includes(Number(r.soreness))) return null;
    return Math.round((Math.min(8,Math.max(0,Number(r.sleep)))/8*40) + ((Number(r.energy)-1)/4*35) + ((5-Number(r.soreness))/4*25));
  }
  function advice(sessions, exercise, recovery) {
    const last=sessions.filter(s=>s.exercise===exercise && Array.isArray(s.sets) && s.sets.length===3)
      .sort((a,b)=>b.date.localeCompare(a.date)||String(b.createdAt||'').localeCompare(String(a.createdAt||'')))[0];
    if(!last) return {text:'No previous log. Start with a comfortable load and record your sets.',weight:null,suggestedWeight:null,reps:'12–15'};
    const weights=last.sets.map(z=>Number(z.weight)), reps=last.sets.map(z=>Number(z.reps));
    if(weights.some(n=>!Number.isFinite(n)||n<0)||reps.some(n=>!Number.isInteger(n)||n<1))
      return {text:'Review your last log before choosing a load.',weight:null,suggestedWeight:null,reps:'12–15'};
    const weight=Math.min(...weights), low=readiness(recovery);
    const step=n=>Math.round(n*2)/2;
    if(low!==null && low<50) return {weight,suggestedWeight:step(weight*.9),reps:'12–15',text:'Your recovery check-in is low. Consider a lighter load or a rest day and stop if anything hurts.'};
    if(weights.every(w=>w===weight) && reps.every(r=>r>=15) && weight>0)
      return {weight,suggestedWeight:Math.max(weight+.5,step(weight*1.025)),reps:'12–15',text:'All three sets reached 15 reps. If technique felt controlled, consider the smallest available increase next time.'};
    return {weight,suggestedWeight:weight,reps:'12–15',text:'Repeat a comfortable load near your last session and work toward 15 controlled reps per set.'};
  }
  function restore(raw) {
    if(!raw || typeof raw!=='object') return {};
    const date=s=>typeof s==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(s)&&!Number.isNaN(Date.parse(s));
    const result={};
    if(Array.isArray(raw.diary)) result.diary=raw.diary.filter(e=>e&&date(e.date)&&typeof e.name==='string'&&
      typeof e.id==='string'&&Number.isFinite(e.grams)&&e.grams>0&&e.grams<=10000&&e.per100)
      .slice(-5000).map(e=>({id:e.id.slice(0,100),date:e.date,meal:['Breakfast','Lunch','Dinner','Snack','Other'].includes(e.meal)?e.meal:'Other',name:e.name.slice(0,100),code:String(e.code||'').slice(0,40),
        grams:e.grams,per100:Object.fromEntries(nutrients.filter(k=>Number.isFinite(e.per100[k])&&e.per100[k]>=0).map(k=>[k,e.per100[k]])),
        nutrients:scale(e.per100,e.grams)}));
    if(Array.isArray(raw.recovery)) result.recovery=raw.recovery.filter(r=>r&&date(r.date)&&Number.isFinite(r.sleep)&&r.sleep>=0&&r.sleep<=24&&readiness(r)!==null)
      .slice(-3660).map(r=>({date:r.date,sleep:r.sleep,energy:Number(r.energy),soreness:Number(r.soreness)}));
    const cards=['nutrition','recovery','challenges','progress','report','coach','library'];
    if(Array.isArray(raw.dashboardOrder)) result.dashboardOrder=[...new Set(raw.dashboardOrder.filter(k=>cards.includes(k)))];
    if(raw.goals) result.goals=Object.fromEntries(['training','food','recovery'].filter(k=>Number.isInteger(raw.goals[k])&&raw.goals[k]>=1&&raw.goals[k]<=7).map(k=>[k,raw.goals[k]]));
    return result;
  }
  return {nutrients,scale,totals,dayString,shift,monday,readiness,advice,restore,round};
});
