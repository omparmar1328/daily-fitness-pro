(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.FitnessNutrition = factory();
})(typeof window !== 'undefined' ? window : globalThis, function () {
  const metrics = [
    ['calories','Calories','kcal',10000], ['protein','Protein','g',1000],
    ['carbs','Carbs','g',1500], ['fat','Fat','g',1000]
  ];
  function targets(raw) {
    const result = {};
    metrics.forEach(([key,,,max]) => {
      const n = raw?.[key] === '' || raw?.[key] == null ? null : Number(raw[key]);
      if (n !== null && Number.isFinite(n) && n >= 0 && n <= max) result[key] = n;
    });
    return result;
  }
  function normalizeMeals(raw) {
    if (!Array.isArray(raw) || raw.length !== 7) return null;
    const days = raw.map(day => {
      if (!Array.isArray(day)) return [];
      const seen = new Set();
      return day.slice(0,12).filter(m => m && typeof m.name === 'string' && m.name.trim())
        .map(m => ({name:m.name.trim().slice(0,50), detail:String(m.detail || '').trim().slice(0,300),
          key:typeof m.key === 'string' && m.key.length <= 100 ? m.key : '', ...targets(m)}))
        .filter(m => { const k = m.key || 'Plan: ' + m.name; if (seen.has(k)) return false; seen.add(k); return true; });
    });
    return days.every(day => day.length) ? days : null;
  }
  function summary(meal) {
    const parts = metrics.filter(([key]) => meal[key] != null)
      .map(([key,label,unit]) => key === 'calories' ? meal[key] + ' kcal' : meal[key] + 'g ' + label.toLowerCase());
    return [meal.detail, parts.join(' · ')].filter(Boolean).join(' · ');
  }
  function init({$, dayShort, getProfile, getMeals, saveProfile, toast}) {
    const dialog = $('nutritionDialog'), form = $('nutritionEditorForm');
    let draft = null, day = 0, serial = 0;
    const el = (tag, cls, text) => {
      const n = document.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; return n;
    };
    function numberField(key, label, unit, max, value, change) {
      const wrap = el('label','field',label + ' (' + unit + ')'), input = el('input');
      input.type = 'number'; input.min = '0'; input.max = String(max); input.step = 'any';
      input.placeholder = 'Optional'; input.value = value ?? '';
      input.oninput = () => change(key, input.value);
      wrap.append(input); return wrap;
    }
    function setNumber(obj, key, value) { if (value === '') delete obj[key]; else obj[key] = Number(value); }
    function render() {
      const box = $('nutritionTargetsDisplay'), p = getProfile(), t = targets(p.nutritionTargets);
      box.replaceChildren();
      const entries = metrics.filter(([key]) => t[key] != null);
      box.classList.toggle('hidden', !entries.length && !p.nutritionNotes);
      if (entries.length) {
        box.append(el('strong','','Daily targets'));
        const chips = el('div','nutrition-target-chips');
        entries.forEach(([key,label,unit]) => chips.append(el('span','nutrition-target-chip',label + ' · ' + t[key] + ' ' + unit)));
        box.append(chips);
      }
      if (p.nutritionNotes) box.append(el('p','sub',p.nutritionNotes));
    }
    function drawDays() {
      const tabs = $('nutritionDayTabs'); tabs.replaceChildren();
      dayShort.forEach((name,i) => {
        const b = el('button','plan-day' + (day === i ? ' selected' : ''),name); b.type = 'button';
        b.setAttribute('aria-pressed',String(day === i));
        b.onclick = () => { day = i; drawDays(); drawMeals(); };
        tabs.append(b);
      });
    }
    function drawMeals() {
      const box = $('nutritionMealEditor'); box.replaceChildren();
      draft.days[day].forEach((meal,i) => {
        const card = el('div','nutrition-edit-card');
        const head = el('div','sectionhead'); head.append(el('strong','','Item ' + (i+1)));
        const remove = el('button','mini-btn','Remove'); remove.type = 'button'; remove.disabled = draft.days[day].length <= 1;
        remove.onclick = () => { draft.days[day].splice(i,1); drawMeals(); }; head.append(remove); card.append(head);
        const nameLabel = el('label','field','Meal or habit name'), name = el('input');
        name.required = true; name.maxLength = 50; name.value = meal.name;
        name.oninput = () => { meal.name = name.value; }; nameLabel.append(name); card.append(nameLabel);
        const detailLabel = el('label','field','Foods, portions or instructions'), detail = el('textarea');
        detail.rows = 2; detail.maxLength = 300; detail.value = meal.detail || '';
        detail.oninput = () => { meal.detail = detail.value; }; detailLabel.append(detail); card.append(detailLabel);
        const details = el('details','nutrition-macros'), summary = el('summary','','Optional nutrition values');
        details.append(summary);
        const fields = el('div','fields');
        metrics.forEach(([key,label,unit,max]) => fields.append(numberField(key,label,unit,max,meal[key],(k,v) => setNumber(meal,k,v))));
        details.append(fields); card.append(details); box.append(card);
      });
      $('addNutritionMeal').disabled = draft.days[day].length >= 12;
    }
    function open() {
      const p = getProfile();
      draft = {days: Array.from({length:7},(_,i) => getMeals(i).map(m => ({
        name:m.title || m.name, detail:m.desc || m.detail || '', key:m.key,
        ...targets(m)
      }))), targets:targets(p.nutritionTargets)};
      day = 0;
      const fields = $('nutritionTargetFields'); fields.replaceChildren();
      metrics.forEach(([key,label,unit,max]) => fields.append(numberField(key,label,unit,max,draft.targets[key],
        (k,v) => setNumber(draft.targets,k,v))));
      $('nutritionNotes').value = p.nutritionNotes || '';
      $('nutritionEditorStatus').textContent = ''; drawDays(); drawMeals(); dialog.showModal();
    }
    $('editNutrition').onclick = open;
    $('closeNutritionEditor').onclick = () => dialog.close();
    $('copyNutritionDay').onclick = () => {
      const source = structuredClone(draft.days[day]);
      draft.days = Array.from({length:7},() => structuredClone(source));
      drawMeals(); $('nutritionEditorStatus').textContent = dayShort[day] + ' copied to all days in the draft.';
    };
    $('addNutritionMeal').onclick = () => {
      if (draft.days[day].length >= 12) return;
      draft.days[day].push({name:'',detail:'',key:'Custom: ' + Date.now() + '-' + (++serial)}); drawMeals();
    };
    form.onsubmit = async e => {
      e.preventDefault();
      if (draft.days.some(day => day.some(meal => !meal.name.trim()))) {
        $('nutritionEditorStatus').textContent = 'Name every item before saving, including items on other days.'; return;
      }
      const days = normalizeMeals(draft.days);
      if (!days) { $('nutritionEditorStatus').textContent = 'Each day needs at least one named item.'; return; }
      const btn = $('saveNutritionPlan'); btn.disabled = true;
      try {
        await saveProfile({...getProfile(), nutritionDays:days, nutritionTargets:targets(draft.targets),
          nutritionNotes:$('nutritionNotes').value.trim()});
        dialog.close(); render(); toast('Nutrition plan saved');
      } catch (err) { $('nutritionEditorStatus').textContent = err.message || 'Could not save your plan.'; }
      finally { btn.disabled = false; }
    };
    return {render};
  }
  return {metrics, targets, normalizeMeals, summary, init};
});
