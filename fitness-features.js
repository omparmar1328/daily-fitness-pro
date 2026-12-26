window.createFitnessFeatures = function ({ state, plan, split, dayShort, render, toast, closeAuthModal, stamp, $, askConfirm, workoutItemsForDayIndex, mealItemsForDayIndex, dayIndexFromDate, recordSession, toggleCheck }) {
  const names = new Map(plan.map(x => [x.name, x]));
  const muscles = {
    'Chest': ['Chest', 'Upper chest'], 'Back': ['Lats', 'Mid back', 'Glutes, hamstrings, back'],
    'Shoulders': ['Front and side delts', 'Side delts', 'Front delts', 'Rear delts'],
    'Biceps': ['Biceps', 'Brachialis, forearms', 'Biceps, forearms'], 'Triceps': ['Triceps'],
    'Forearms': ['Brachialis, forearms', 'Biceps, forearms'], 'Quads': ['Quads', 'Quads, glutes'],
    'Hamstrings': ['Hamstrings', 'Glutes, hamstrings, back'], 'Glutes': ['Quads, glutes', 'Glutes, hamstrings, back'],
    'Calves': ['Calves'], 'Abs / Core': ['Abs', 'Core', 'Obliques']
  };
  const portraits = window.FitnessAvatar;
  const labels = ['Push', 'Pull', 'Legs', 'Upper', 'Lower', 'Full body', 'Rest'];
  const blank = () => ({ nickname: '', goal: 'Build muscle', experience: 'Beginner', diet: '', equipment: '', notes: '', leaderboard: false, measurements: [], days: null, nutrition: '', nutritionDays: null, customExercises: [], avatar: '💪', avatarConfig: portraits.normalize(), profilePhoto: '', sharePhoto: false, chatMessages: [] });
  let userId = null, profile = blank(), chat = [], pending = false, rankRequest = 0, failedRequest = null;
  let draftDays = null, draftCustom = [], editingDay = false, editingDate = null, nutritionStudio = null, premiumStudio = null;
  const key = () => 'daily-fitness-profile-v1:' + (userId || 'guest');
  function read() {
    try { return { ...blank(), ...JSON.parse(localStorage.getItem(key()) || '{}') }; }
    catch { return blank(); }
  }
  function cache() { try { localStorage.setItem(key(), JSON.stringify(profile)); } catch {} }
  profile = read();
  function rebuildNames() {
    names.clear(); plan.forEach(x => names.set(x.name, x));
    for (const ex of profile.customExercises || []) if (ex && typeof ex.name === 'string' && !names.has(ex.name) && muscles[ex.muscle]) {
      names.set(ex.name, { name: ex.name, muscle: ex.muscle, day: 'Custom', target: '3 × 12–15',
        cue: ex.cue || 'Use a controlled, comfortable range of motion.', alt: 'Choose a similar movement.' });
    }
  }
  rebuildNames();
  function defaultDays() {
    return split.map(label => ({ label, exercises: plan.filter(x => x.day === label).map(x => x.name) }));
  }
  function days() { return profile.days && profile.days.length === 7 ? profile.days : defaultDays(); }
  function dayExercises(i) {
    if (!profile.days || profile.days.length !== 7) return null;
    return profile.days[i].exercises.map(n => names.get(n)).filter(Boolean);
  }
  function dayLabel(i) { const d = days()[i]; return [d.label, ...(d.extraMuscles || [])].join(' + '); }
  function focus(i) { return days()[i].extraMuscles || []; }
  function catalog() { return [...names.values()]; }
  function findExercise(name) { return names.get(name); }
  function meals(i) {
    const rows = profile.nutritionDays?.[i];
    return Array.isArray(rows) && rows.length ? rows.map(m => ({
      key: m.key || 'Plan: ' + m.name, title: m.name, desc: window.FitnessNutrition.summary(m)
    })) : null;
  }
  function validMeals(raw) {
    return window.FitnessNutrition.normalizeMeals(raw);
  }
  function renderNutrition() {
    $('personalNutrition').classList.toggle('hidden', !profile.nutrition);
    $('personalNutritionText').textContent = profile.nutrition || '';
    nutritionStudio?.render();
  }
  function needsProfile() { return !profile.measurements.length; }
  function template(label) {
    const group = label.split(' ')[0];
    if (group === 'Rest') return [];
    if (split.includes(label)) return plan.filter(x => x.day === label).map(x => x.name);
    const push = plan.filter(x => x.day.startsWith('Push'));
    const pull = plan.filter(x => x.day.startsWith('Pull'));
    const legs = plan.filter(x => x.day.startsWith('Legs'));
    if (group === 'Upper') return [...push.slice(0, 3), ...pull.slice(0, 3)].map(x => x.name);
    if (group === 'Lower' || group === 'Legs') return legs.slice(0, 6).map(x => x.name);
    if (group === 'Push') return push.slice(0, 6).map(x => x.name);
    if (group === 'Pull') return pull.slice(0, 6).map(x => x.name);
    return [...push.slice(0, 2), ...pull.slice(0, 2), ...legs.slice(0, 2)].map(x => x.name);
  }
  function switchUser(id) {
    if (id === userId) return;
    sessionDraft = null; sessionDraftKey = ''; failedRequest = null;
    userId = id; profile = read(); rebuildNames(); loadChat(); renderNutrition(); chat = []; pending = false; draftDays = null; rankRequest++;
    $('chatMessages').replaceChildren();
    clearPhoto(); $('chatInput').value = '';
    $('sendChat').disabled = false;
    if (state.view === 'profile') fillProfile();
  }
  function receiveProfile(value) {
    if (!userId) return;
    profile = { ...blank(), ...(value || {}) }; rebuildNames(); loadChat(); cache();
    renderNutrition();
    if (state.view === 'profile') fillProfile();
  }
  async function saveProfile(next) {
    const owner = userId;
    if (owner && (state.offlineIdentity || !navigator.onLine)) throw new Error('Reconnect to save profile changes.');
    if (userId && state.sb) {
      const { error } = await state.sb.from('profiles').update({ fitness_settings: next }).eq('id', userId);
      if (error) throw new Error('Could not save your cloud profile. Run the latest SQL update and try again.');
    }
    if (owner !== userId) throw new Error('Account changed. Please try again.');
    profile = next; rebuildNames(); cache(); renderNutrition(); render();
  }
  function open(view) {
    closeAuthModal();
    state.view = view; enter(view); render(); window.scrollTo({ top: 0, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  }
  function fillProfile() {
    const latest = profile.measurements[profile.measurements.length - 1] || {};
    const fields = { fitNickname: profile.nickname || (userId ? state.profileName : '') || '', fitGoal: profile.goal, fitExperience: profile.experience, fitDiet: profile.diet, fitEquipment: profile.equipment, fitNotes: profile.notes, fitDate: stamp(new Date()), fitWeight: latest.weight || '', fitHeight: latest.height || '', fitMuscle: latest.muscle || '', fitWaist: latest.waist || '' };
    Object.entries(fields).forEach(([id, v]) => { $(id).value = v; });
    $('fitLeaderboard').checked = !!profile.leaderboard;
    $('profileFeedback').textContent = '';
    draftDays = structuredClone(days());
    draftCustom = structuredClone(profile.customExercises || []);
    portraitDraft = portraits.normalize(profile.avatarConfig);
    photoDraft = portraits.validPhoto(profile.profilePhoto) ? profile.profilePhoto : '';
    portraitSide = false; photoLoadVersion++; photoLoading = false;
    $('profilePhotoFile').value = ''; $('shareProfilePhoto').checked = !!profile.sharePhoto && !!photoDraft;
    $('portraitFeedback').textContent = '';
    drawPortraitEditor();
    drawSplitEditor();
    showHistory(); showPlan();
  }
  function drawSplitEditor() {
    const editor = $('splitEditor');
    const expanded = new Set([...editor.querySelectorAll('details[data-focus-day][open]')].map(d => Number(d.dataset.focusDay)));
    const selectedCustomDays = new Set([...$('customDays').querySelectorAll('input:checked')].map(x => Number(x.value)));
    editor.replaceChildren();
    draftDays.forEach((day, i) => {
      const card = element('div', 'split-editor-card');
      const label = element('label', 'field', dayShort[i]);
      const select = element('select');
      const choices = [...new Set([...labels, ...split, day.label])];
      choices.forEach(x => { const opt = element('option', '', x); opt.value = x; select.append(opt); });
      select.value = day.label;
      select.onchange = () => {
        draftDays[i] = { label: select.value, exercises: template(select.value), extraMuscles: [], autoAdded: {} };
        drawSplitEditor();
      };
      label.append(select); card.append(label);
      if (day.label !== 'Rest') {
        const details = element('details', 'focus-editor');
        details.dataset.focusDay = i; details.open = expanded.has(i);
        const summary = element('summary', 'focus-summary');
        summary.append(element('span', '', 'Extra / focus muscles'),
          element('span', 'focus-count', (day.extraMuscles || []).length + ' selected'));
        details.append(summary);
        const chips = element('div', 'muscle-chips');
        Object.keys(muscles).forEach(m => {
          const active = (day.extraMuscles || []).includes(m);
          const btn = element('button', 'muscle-chip' + (active ? ' selected' : ''), m);
          btn.type = 'button'; btn.setAttribute('aria-pressed', String(active));
          btn.onclick = () => {
            day.extraMuscles ||= []; day.autoAdded ||= {};
            if (active) {
              day.extraMuscles = day.extraMuscles.filter(x => x !== m);
              const remove = new Set(day.autoAdded[m] || []);
              day.exercises = day.exercises.filter(n => !remove.has(n));
              delete day.autoAdded[m];
            } else {
              day.extraMuscles.push(m);
              const added = catalog().filter(x => (x.muscle === m || muscles[m].includes(x.muscle)) && !day.exercises.includes(x.name)).slice(0, 2).map(x => x.name);
              day.exercises.push(...added); day.autoAdded[m] = added;
              if (added.length) toast('Added ' + added.join(', ') + ' to ' + dayShort[i]);
            }
            drawSplitEditor();
            const next = editor.querySelector('[data-focus-day="' + i + '"]');
            const chip = [...(next?.querySelectorAll('.muscle-chip') || [])].find(b => b.textContent === m);
            chip?.focus({ preventScroll: true });
          };
          chips.append(btn);
        });
        details.append(chips); card.append(details);
      }
      editor.append(card);
    });
    const checks = $('customDays'); checks.replaceChildren(element('span', 'focus-label', 'Add to days'));
    dayShort.forEach((d,i) => {
      const label = element('label', 'check-line');
      const input = element('input'); input.type = 'checkbox'; input.value = i; input.disabled = draftDays[i].label === 'Rest'; input.checked = !input.disabled && selectedCustomDays.has(i);
      label.append(input, document.createTextNode(d)); checks.append(label);
    });
  }
  function focusBadges(i) {
    const box = $('workFocus'); box.replaceChildren();
    focus(i).forEach(m => box.append(element('span', 'focus-badge', m)));
  }
  function drawDayEditor(i, date) {
    const box = $('dayEditor');
    const visible = editingDay && editingDate === date;
    box.classList.toggle('hidden', !visible);
    $('editDay').textContent = visible ? 'Done editing' : 'Edit day';
    if (!visible) return;
    box.replaceChildren(element('h3', '', 'Edit ' + dayShort[i] + ' exercises'));
    const current = days()[i];
    async function change(fn) {
      const next = structuredClone(days()); fn(next[i]);
      try { await saveProfile({ ...profile, days: next }); toast('Workout updated'); drawDayEditor(i, date); }
      catch (e) { toast(e.message); }
    }
    current.exercises.forEach((name, idx) => {
      const row = element('div', 'edit-exercise-row');
      row.append(element('strong', '', name));
      [-1, 1].forEach((delta,j) => {
        const btn = element('button', 'mini-btn', j ? '↓' : '↑'); btn.type = 'button';
        btn.setAttribute('aria-label', (j ? 'Move down ' : 'Move up ') + name);
        btn.disabled = idx + delta < 0 || idx + delta >= current.exercises.length;
        btn.onclick = () => change(d => {
          [d.exercises[idx], d.exercises[idx + delta]] = [d.exercises[idx + delta], d.exercises[idx]];
          for (const m of Object.keys(d.autoAdded || {})) d.autoAdded[m] = d.autoAdded[m].filter(n => n !== name);
        }); row.append(btn);
      });
      const remove = element('button', 'mini-btn', 'Remove'); remove.type = 'button';
      remove.onclick = async () => {
        if (!await askConfirm('Remove exercise?', name + ' will be removed from this day.', 'Remove')) return;
        change(d => {
          d.exercises = d.exercises.filter(n => n !== name);
          for (const m of Object.keys(d.autoAdded || {})) d.autoAdded[m] = d.autoAdded[m].filter(n => n !== name);
        });
      };
      row.append(remove); box.append(row);
    });
    const select = element('select'); select.setAttribute('aria-label', 'Exercise to add');
    catalog().filter(x => !current.exercises.includes(x.name)).forEach(x => {
      const opt = element('option', '', x.name); opt.value = x.name; select.append(opt);
    });
    const add = element('button', 'secondary compact', 'Add exercise'); add.type = 'button'; add.disabled = !select.options.length;
    add.onclick = () => change(d => { if (select.value && !d.exercises.includes(select.value)) { d.exercises.push(select.value); if (d.label === 'Rest') d.label = 'Training'; } });
    const line = element('div', 'edit-exercise-row'); line.append(select, add); box.append(line);
  }
  function toggleDayEditor(i, date) {
    editingDay = !(editingDay && editingDate === date); editingDate = date; drawDayEditor(i, date);
  }
  let bodyMetric = 'weight';
  function drawBodyChart() {
    const box = $('bodyChart'); box.replaceChildren();
    const metrics = [['weight','Weight (kg)','kg'],['muscle','Muscle (kg)','kg'],['waist','Waist (cm)','cm']];
    const controls = element('div', 'metric-pills');
    metrics.forEach(([key, label]) => {
      const btn = element('button', 'metric-pill' + (bodyMetric === key ? ' selected' : ''), label);
      btn.type = 'button'; btn.setAttribute('aria-pressed', String(bodyMetric === key));
      btn.onclick = () => { bodyMetric = key; drawBodyChart(); }; controls.append(btn);
    });
    box.append(controls);
    const unit = metrics.find(x => x[0] === bodyMetric)[2];
    const values = profile.measurements.filter(m => Number.isFinite(m[bodyMetric]) && m[bodyMetric] > 0)
      .sort((a,b) => a.date.localeCompare(b.date));
    if (!values.length) { box.append(element('p', 'sub', 'No measurements for this metric yet.')); return; }
    const first = values[0][bodyMetric], last = values[values.length - 1][bodyMetric], delta = Math.round((last-first)*10)/10;
    const pills = element('div', 'body-summary');
    [['Start', first], ['Latest', last], ['Change', (delta > 0 ? '+' : '') + delta]].forEach(([label, value]) => {
      const pill = element('div', 'body-stat'); pill.append(element('small', '', label), element('strong', '', value + ' ' + unit)); pills.append(pill);
    }); box.append(pills);
    const ns = 'http://www.w3.org/2000/svg';
    const svg = document.createElementNS(ns, 'svg'); svg.setAttribute('viewBox', '0 0 360 130');
    svg.setAttribute('role', 'img'); svg.setAttribute('aria-label', 'Measurement trend from ' + first + ' to ' + last + ' ' + unit);
    const lo = Math.min(...values.map(m => m[bodyMetric])), hi = Math.max(...values.map(m => m[bodyMetric]));
    const points = values.map((m,i) => [16 + (values.length === 1 ? 164 : i * 328/(values.length-1)), 110 - (m[bodyMetric]-lo)/(hi-lo || 1)*88]);
    for (const y of [22, 66, 110]) {
      const line = document.createElementNS(ns, 'line');
      Object.entries({ x1:16, x2:344, y1:y, y2:y, stroke:'#dbe5d7' }).forEach(([k,v]) => line.setAttribute(k,v)); svg.append(line);
    }
    const line = document.createElementNS(ns, 'polyline');
    Object.entries({ points:points.map(p => p.join(',')).join(' '), fill:'none', stroke:'#376a48', 'stroke-width':3, 'stroke-linecap':'round', 'stroke-linejoin':'round' }).forEach(([k,v]) => line.setAttribute(k,v)); svg.append(line);
    points.forEach(([x,y]) => { const dot = document.createElementNS(ns, 'circle'); dot.setAttribute('cx',x); dot.setAttribute('cy',y); dot.setAttribute('r',4); dot.setAttribute('fill','#376a48'); svg.append(dot); });
    box.append(svg);
  }
  function showHistory() {
    drawBodyChart();
    const el = $('measurementHistory'); el.replaceChildren();
    if (!profile.measurements.length) { el.textContent = 'Save a measurement to start your history.'; return; }
    [...profile.measurements].reverse().forEach(m => {
      const row = document.createElement('p'); row.className = 'history-row';
      row.append(element('span', '', [m.date, m.weight + ' kg', m.height + ' cm', m.muscle ? m.muscle + ' kg muscle' : '', m.waist ? m.waist + ' cm waist' : ''].filter(Boolean).join(' · ')));
      const del = element('button', 'mini-btn', 'Delete'); del.type = 'button';
      del.onclick = async () => {
        if (!await askConfirm('Delete measurement?', 'Remove the measurement for ' + m.date + '?', 'Delete')) return;
        try { await saveProfile({ ...profile, measurements: profile.measurements.filter(x => x.date !== m.date) }); showHistory(); toast('Measurement deleted'); }
        catch (e) { toast(e.message); }
      }; row.append(del);
      el.append(row);
    });
  }
  function element(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text != null) node.textContent = text;
    return node;
  }
  let portraitDraft = portraits.normalize(), photoDraft = '', portraitSide = false, photoLoadVersion = 0, photoLoading = false;
  function portraitFace(config, photo) {
    const face = element('span', 'portrait-face');
    if (photo && portraits.validPhoto(photo)) {
      const img = element('img'); img.src = photo; img.alt = 'Profile photo'; face.append(img);
    } else face.innerHTML = portraits.art(config);
    return face;
  }
  function setupFlip(button, config, photo, initial, onSide, shared = false) {
    let side = initial, start = null, swiped = false;
    button.replaceChildren();
    const inner = element('span', 'portrait-rotor');
    const front = portraitFace(config), back = photo ? portraitFace(null, photo) : element('span', 'portrait-face portrait-empty', shared ? 'No shared photo' : 'Add a photo in Profile');
    front.classList.add('portrait-front'); back.classList.add('portrait-back');
    inner.append(front, back); button.append(inner);
    function update() {
      button.classList.toggle('show-photo', side);
      button.setAttribute('aria-label', side ? 'Show avatar' : 'Show profile photo');
      if (onSide) onSide(side);
    }
    function flip() { side = !side; update(); }
    button.onclick = () => { if (swiped) { swiped = false; return; } flip(); };
    button.onpointerdown = e => { start = e.clientX; swiped = false; button.setPointerCapture?.(e.pointerId); };
    button.onpointerup = e => {
      if (start !== null && Math.abs(e.clientX-start) > 35) { swiped = true; flip(); }
      start = null;
    };
    button.onpointercancel = () => { start = null; };
    update();
  }
  function drawStudioPortrait() {
    setupFlip($('studioPortrait'), portraitDraft, photoDraft, portraitSide, side => {
      portraitSide = side;
      $('portraitCaption').textContent = (side ? 'Profile photo' : 'Avatar') + ' · Swipe or tap to flip';
    });
    $('removeProfilePhoto').disabled = !photoDraft;
    $('shareProfilePhoto').disabled = !photoDraft;
    if (!photoDraft) $('shareProfilePhoto').checked = false;
  }
  function drawPortraitEditor() {
    const controls = $('avatarControls'); controls.replaceChildren();
    const labels = {skin:'Skin tone', face:'Face shape', hair:'Hair color', style:'Hair style', eyes:'Eye color',
      top:'Top style',
      outfit:'Training top', accessory:'Accessories', expression:'Expression', backdrop:'Backdrop'};
    Object.entries(portraits.options).forEach(([key, choices]) => {
      const group = element('fieldset', 'portrait-options');
      group.append(element('legend', '', labels[key]));
      const row = element('div', 'portrait-option-row');
      choices.forEach((choice, i) => {
        const isColor = choice.startsWith('#');
        const btn = element('button', isColor ? 'portrait-swatch' : 'portrait-chip', isColor ? '' : choice);
        btn.type = 'button'; btn.setAttribute('aria-label', isColor ? labels[key] + ' ' + (i+1) : choice);
        btn.title = isColor ? choice : choice;
        if (isColor) btn.style.setProperty('--swatch', choice);
        btn.setAttribute('aria-pressed', String(portraitDraft[key] === choice));
        btn.onclick = () => {
          portraitDraft[key] = choice; portraitSide = false; drawStudioPortrait();
          row.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', String(b === btn)));
        };
        row.append(btn);
      });
      group.append(row); controls.append(group);
    });
    drawStudioPortrait();
  }
  function renderIdentity() {
    const config = portraits.normalize(profile.avatarConfig);
    const photo = portraits.validPhoto(profile.profilePhoto) ? profile.profilePhoto : '';
    for (const id of ['accountAvatar', 'profileAvatar']) {
      const holder = $(id); holder.replaceChildren(portraitFace(config, photo));
    }
  }
  async function loadProfilePhoto(file) {
    if (!file) return '';
    if (!['image/jpeg','image/png','image/webp'].includes(file.type) || file.size > 12*1024*1024)
      throw new Error('Choose a JPEG, PNG or WebP under 12 MB.');
    const url = URL.createObjectURL(file);
    try {
      const img = new Image(); img.src = url; await img.decode();
      const canvas = document.createElement('canvas'), ctx = canvas.getContext('2d');
      const size = Math.min(img.naturalWidth, img.naturalHeight);
      canvas.width = canvas.height = 512;
      ctx.drawImage(img, (img.naturalWidth-size)/2, (img.naturalHeight-size)/2, size, size, 0, 0, 512, 512);
      let data = canvas.toDataURL('image/jpeg', .78);
      if (!portraits.validPhoto(data)) data = canvas.toDataURL('image/jpeg', .55);
      if (!portraits.validPhoto(data)) throw new Error();
      return data;
    } catch { throw new Error('Could not prepare this photo. Try a different image.'); }
    finally { URL.revokeObjectURL(url); }
  }
  function bindPortrait() {
    $('randomPortrait').onclick = () => {
      portraitDraft = Object.fromEntries(Object.entries(portraits.options).map(([key, values]) =>
        [key, values[Math.floor(Math.random() * values.length)]]));
      portraitSide = false; drawPortraitEditor();
    };
    $('resetPortrait').onclick = () => {
      portraitDraft = portraits.normalize(); portraitSide = false; drawPortraitEditor();
    };
    $('profilePhotoFile').onchange = async () => {
      const version = ++photoLoadVersion, file = $('profilePhotoFile').files[0];
      if (!file) return;
      photoLoading = true; $('portraitFeedback').textContent = 'Preparing photo…';
      try {
        const photo = await loadProfilePhoto(file); if (version !== photoLoadVersion) return;
        photoDraft = photo; portraitSide = true; drawStudioPortrait();
        $('portraitFeedback').textContent = 'Photo ready. Save your profile to keep it.';
      } catch (err) { if (version === photoLoadVersion) $('portraitFeedback').textContent = err.message; }
      finally { if (version === photoLoadVersion) { photoLoading = false; $('profilePhotoFile').value = ''; } }
    };
    $('removeProfilePhoto').onclick = () => {
      photoLoadVersion++; photoLoading = false; photoDraft = ''; portraitSide = false; drawStudioPortrait();
      $('portraitFeedback').textContent = 'Photo removed from draft. Save your profile to apply.';
    };
    $('closeAthleteDialog').onclick = () => $('athleteDialog').close();
  }
  function planCards(box, data, preview = false) {
    box.replaceChildren();
    const root = element('div', 'plan-studio');
    const header = element('div', 'plan-intro');
    header.append(element('span', 'plan-kicker', preview ? 'AI recommendation' : 'Current plan'),
      element('h4', '', preview ? 'Review your training week' : 'Your training week'),
      element('p', '', preview ? 'Explore each day before applying this plan.' : 'Browse your saved workout and meal schedule.'));
    root.append(header);
    const tabs = element('div', 'plan-tabs');
    tabs.setAttribute('aria-label', 'Plan sections');
    const dayNav = element('div', 'plan-days');
    dayNav.setAttribute('aria-label', 'Day of the week');
    const content = element('div', 'plan-content');
    let section = 'workout', selected = 0;
    function draw() {
      tabs.replaceChildren(); dayNav.replaceChildren(); content.replaceChildren();
      ['workout', 'nutrition'].forEach(type => {
        const btn = element('button', 'plan-tab' + (section === type ? ' selected' : ''), type === 'workout' ? 'Workout' : 'Nutrition');
        btn.type = 'button'; btn.setAttribute('aria-pressed', String(section === type));
        btn.onclick = () => { section = type; draw(); tabs.children[type === 'workout' ? 0 : 1].focus(); };
        tabs.append(btn);
      });
      dayNav.hidden = section === 'nutrition' && !data.nutritionDays;
      if (!dayNav.hidden) dayShort.forEach((day, i) => {
        const btn = element('button', 'plan-day' + (i === selected ? ' selected' : ''), day);
        btn.type = 'button'; btn.setAttribute('aria-pressed', String(i === selected));
        btn.onclick = () => { selected = i; draw(); dayNav.children[i].focus(); };
        dayNav.append(btn);
      });
      if (section === 'workout') {
        const day = data.days[selected];
        content.append(element('h5', 'plan-day-title', dayShort[selected] + ' · ' + day.label));
        if (day.extraMuscles?.length) {
          const badges = element('div', 'focus-badges');
          day.extraMuscles.forEach(m => badges.append(element('span', 'focus-badge', m))); content.append(badges);
        }
        if (!day.exercises.length) content.append(element('p', 'plan-muted', 'Rest and recovery day.'));
        day.exercises.forEach((name, i) => {
          const row = element('div', 'plan-item');
          row.append(element('span', 'plan-index', String(i + 1).padStart(2, '0')));
          const copy = element('div', 'plan-item-copy');
          copy.append(element('strong', '', name), element('span', '', names.get(name)?.muscle || 'Training'));
          row.append(copy, element('span', 'plan-dose', '3 × 12–15'));
          content.append(row);
        });
      } else {
        content.append(element('h5', 'plan-day-title', data.nutritionDays ? dayShort[selected] + ' · Meals' : 'Nutrition guidance'));
        if (data.nutritionDays) data.nutritionDays[selected].forEach(meal => {
          const row = element('div', 'plan-meal');
          row.append(element('strong', '', meal.name), element('p', '', window.FitnessNutrition.summary(meal))); content.append(row);
        });
        if (data.nutrition) {
          const details = element('details', 'plan-guidance');
          const summary = element('summary', '', 'Nutrition guidance');
          details.append(summary, element('p', '', data.nutrition)); content.append(details);
          if (!data.nutritionDays) details.open = true;
        } else if (!data.nutritionDays) content.append(element('p', 'plan-muted', 'No nutrition guidance saved yet.'));
      }
    }
    root.append(tabs, dayNav, content); box.append(root); draw();
  }
  function showPlan() {
    const box = $('savedPlan');
    if (profile.days) planCards(box, { days: days(), nutrition: profile.nutrition, nutritionDays: profile.nutritionDays });
    else {
      box.replaceChildren(element('p', 'plan-empty', 'You are using the original weekly split. Ask the coach to create a personalized plan.'));
    }
  }
  function coachText(text) {
    const body = element('div', 'coach-response');
    let list = null;
    String(text).split('\n').forEach(raw => {
      const line = raw.trim().replace(/\*\*/g, '');
      if (!line) { list = null; return; }
      const bullet = line.match(/^(?:[-*•]|\d+[.)])\s+(.+)/);
      if (bullet) {
        if (!list) { list = element('ul', 'coach-list'); body.append(list); }
        list.append(element('li', '', bullet[1]));
      } else {
        list = null;
        const heading = line.match(/^#{1,6}\s+(.+)/);
        body.append(element(heading ? 'strong' : 'p', heading ? 'coach-heading' : '', heading ? heading[1] : line));
      }
    });
    return body;
  }
  let rankPeriod = 'week', rankMetric = 'points', rankRows = [];
  const metricOptions = [['points','Points'],['streak_days','Streak'],['total_volume_kg','Volume (kg)'],['training_days','Training days']];
  function ownRank() {
    const now = new Date(), utcToday = now.toISOString().slice(0,10);
    const monday = new Date(utcToday+'T00:00:00Z'); monday.setUTCDate(monday.getUTCDate()-(monday.getUTCDay()+6)%7);
    const start = rankPeriod === 'week' ? monday.toISOString().slice(0,10) : '0000-00-00';
    const checks = new Map(), sessions = new Map(), active = new Set();
    Object.keys(state.data.checks).forEach(k => {
      const [d,cat] = k.split('|'); if (!checks.has(d)) checks.set(d,{w:0,n:0});
      if (cat === 'workout') { checks.get(d).w++; active.add(d); }
      if (cat === 'nutrition') checks.get(d).n++;
    });
    state.data.sessions.forEach(s => { active.add(s.date); if (!sessions.has(s.date)) sessions.set(s.date,[]); sessions.get(s.date).push(s); });
    const previous = d => { const date = new Date(d+'T12:00:00Z'); date.setUTCDate(date.getUTCDate()-1); return date.toISOString().slice(0,10); };
    let points=0, training_days=0, sessions_count=0, total_volume_kg=0;
    new Set([...checks.keys(), ...sessions.keys()]).forEach(d => {
      if (d < start || d > utcToday) return;
      const c=checks.get(d)||{w:0,n:0}, ss=sessions.get(d)||[];
      if(c.w) training_days++;
      points += (c.w ? 10 : 0)+(c.w>=4 ? 15 : 0)+(c.n>=4 ? 10 : 0)+ss.length*25+(active.has(d)&&active.has(previous(d)) ? 20 : 0);
      sessions_count+=ss.length; ss.forEach(s => s.sets.forEach(z => { total_volume_kg+=z.weight*z.reps; }));
    });
    let streak_days=0, d=active.has(utcToday)?utcToday:previous(utcToday);
    while(active.has(d) && streak_days<10000) { streak_days++; d=previous(d); }
    return { display_name:profile.nickname || state.profileName || 'Athlete', avatar_emoji:profile.avatar || '💪', avatar_config:profile.avatarConfig,
      fitness_goal:profile.goal, points, training_days, sessions_count, total_volume_kg, streak_days, is_self:true, hidden:!profile.leaderboard };
  }
  function rankControls() {
    const periods = $('rankPeriods'), metrics = $('rankMetrics'); periods.replaceChildren(); metrics.replaceChildren();
    [['week','This Week'],['all','All Time']].forEach(([key,label]) => {
      const btn=element('button','plan-tab'+(rankPeriod===key?' selected':''),label); btn.type='button';
      btn.setAttribute('aria-pressed',String(rankPeriod===key)); btn.onclick=()=>{ rankPeriod=key; loadRank(); }; periods.append(btn);
    });
    metricOptions.forEach(([key,label]) => {
      const btn=element('button','metric-pill'+(rankMetric===key?' selected':''),label); btn.type='button';
      btn.setAttribute('aria-pressed',String(rankMetric===key)); btn.onclick=()=>{ rankMetric=key; rankControls(); drawRank(); }; metrics.append(btn);
    });
  }
  function drawRank() {
    const box=$('rankList'); box.replaceChildren();
    const publicRows=rankRows.filter(r=>!r.hidden).sort((a,b)=>Number(b[rankMetric])-Number(a[rankMetric]) || a.display_name.localeCompare(b.display_name));
    const unit = rankMetric==='total_volume_kg'?' kg':rankMetric==='points'?' pts':' days';
    const value = r => Math.round(Number(r[rankMetric])||0).toLocaleString()+unit;
    function rankPortrait(r, className) {
      const btn = element('button', className + ' rank-portrait');
      btn.type = 'button'; btn.setAttribute('aria-label', 'View ' + r.display_name + ' profile');
      btn.append(portraitFace(r.avatar_config));
      btn.onclick = () => showAthlete(r);
      return btn;
    }
    if (!publicRows.length) box.append(element('p','sub','No public athletes yet.'));
    else {
      const podium=element('div','podium');
      [1,0,2].filter(i=>i<publicRows.length).forEach(i=>{
        const r=publicRows[i], card=element('div','podium-card place-'+(i+1)+(r.is_self?' is-self':''));
        card.append(element('span','podium-place',i===0?'👑 1st':i===1?'2nd':'3rd'),rankPortrait(r,'podium-avatar'),
          element('strong','',r.display_name+(r.is_self?' · You':'')),element('span','',value(r))); podium.append(card);
      }); box.append(podium);
      publicRows.forEach((r,i)=>{
        const row=element('div','rank-row'+(r.is_self?' is-self':''));
        row.append(element('strong','rank-number','#'+(i+1)),rankPortrait(r,'rank-avatar'),
          element('span','',r.display_name+(r.is_self?' · You':'')+' · 🔥 '+r.streak_days),element('strong','rank-value',value(r))); box.append(row);
      });
    }
    const hidden=rankRows.find(r=>r.hidden);
    if(hidden) {
      const row=element('div','rank-row is-self');
      row.append(element('span','rank-avatar',hidden.avatar_emoji),element('span','','You · Hidden (only you)'),element('strong','rank-value',value(hidden)));
      const opt=element('button','mini-btn','Opt in'); opt.type='button'; opt.onclick=()=>open('profile'); row.append(opt); box.append(row);
    }
  }
  function localRecords() {
    const best = new Map();
    for (const s of state.data.sessions) {
      const weight = Math.max(...s.sets.map(z => Number(z.weight) || 0));
      best.set(s.exercise, Math.max(best.get(s.exercise) ?? -1, weight));
    }
    return [...best].sort((a,b) => b[1]-a[1]).slice(0,10).map(([exercise,weight]) => ({exercise,weight}));
  }
  async function showAthlete(row) {
    const dialog = $('athleteDialog'), content = $('athleteDialogContent');
    content.replaceChildren(element('p','sub','Loading athlete profile…'));
    if (!dialog.open) dialog.showModal();
    let data;
    try {
      if (row.is_self) data = { display_name:profile.nickname || state.profileName || 'Athlete',
        avatar_config:profile.avatarConfig, photo:profile.profilePhoto, records:localRecords(), fitness_goal:profile.goal };
      else {
        if (!row.athlete_id || !state.sb) throw new Error();
        const result = await state.sb.from('fitness_public_athletes').select('*').eq('athlete_id',row.athlete_id).maybeSingle();
        if (result.error || !result.data) throw new Error();
        data = result.data;
      }
    } catch {
      if (dialog.open) content.replaceChildren(element('p','sub','This athlete profile is unavailable. Try again later.'));
      return;
    }
    if (!dialog.open) return;
    content.replaceChildren();
    const stage = element('div','athlete-stage'), flip = element('button','portrait-flip portrait-large');
    flip.type = 'button'; setupFlip(flip,data.avatar_config,portraits.validPhoto(data.photo) ? data.photo : '',false, null, !row.is_self);
    stage.append(flip,element('small','sub','Swipe or tap to flip'));
    const title = element('h2','',data.display_name || 'Athlete');
    content.append(stage,title,element('p','sub',data.fitness_goal || 'Athlete'),element('h3','','Personal records'));
    const records = Array.isArray(data.records) ? data.records : [];
    if (!records.length) content.append(element('p','sub','No weight records yet.'));
    for (const record of records.slice(0,10)) {
      const line = element('div','record-line');
      line.append(element('span','',String(record.exercise || 'Exercise')),element('strong','',Number(record.weight || 0).toLocaleString()+' kg'));
      content.append(line);
    }
  }
  async function loadRank() {
    rankControls(); const box=$('rankList'), request=++rankRequest; rankRows=[];
    if(!state.user || !state.sb) { box.textContent='Sign in to view the shared leaderboard.'; return; }
    box.innerHTML='<div class="podium"><div class="skeleton"></div><div class="skeleton"></div><div class="skeleton"></div></div><div class="skeleton"></div><div class="skeleton"></div>';
    try {
      const {data,error}=await state.sb.from('fitness_leaderboard_stats').select('*').eq('period',rankPeriod).limit(200);
      if(request!==rankRequest) return;
      if(error) throw error;
      rankRows=(data||[]).map(r=>({...r,is_self:r.is_self===true}));
      if(!profile.leaderboard && !rankRows.some(r=>r.is_self)) rankRows.push(ownRank());
      drawRank();
    } catch {
      if(request===rankRequest) box.textContent='Leaderboard unavailable. Apply the latest database update and try again.';
    }
  }
  function enter(view) {
    if (view === 'profile') fillProfile();
    if (view === 'rank') loadRank();
    if (view === 'coach') drawChat();
  }
  function drawChat() {
    const el = $('chatMessages'); el.replaceChildren();
    if (!chat.length) {
      const welcome = document.createElement('div'); welcome.className = 'chat-bubble assistant';
      welcome.textContent = 'Welcome to Coach Studio. Ask about training, recovery or nutrition, or share a photo for respectful, goal-based feedback.';
      el.append(welcome);
    }
    chat.forEach(m => {
      const bubble = document.createElement('div'); bubble.className = 'chat-bubble ' + m.role;
      bubble.append(m.role === 'assistant' ? coachText(m.text) : element('div', '', m.text));
      if (m.retryable && failedRequest?.messageItem === m) {
        const retry = element('button', 'mini-btn', 'Retry request'); retry.type = 'button'; retry.disabled = pending;
        retry.onclick = () => sendCoachRequest(failedRequest.message, failedRequest.image, false);
        bubble.append(retry);
      }
      if (m.suggestions) m.suggestions.forEach(s => {
        const row = document.createElement('div'); row.className = 'suggestion-row';
        const select = document.createElement('select'); select.setAttribute('aria-label', 'Training day');
        dayShort.forEach((d, i) => { const o = document.createElement('option'); o.value = i; o.textContent = d + ' · ' + dayLabel(i); select.append(o); });
        select.value = String(s.day);
        const btn = document.createElement('button'); btn.type = 'button'; btn.className = 'mini-btn'; btn.textContent = 'Add ' + s.name;
        btn.onclick = async () => {
          btn.disabled = true;
          try {
            const next = structuredClone(days());
            const d = next[Number(select.value)];
            if (d.label === 'Rest') throw new Error('Choose a training day first.');
            if (d.exercises.includes(s.name)) throw new Error('This exercise is already on that day.');
            d.exercises.push(s.name); await saveProfile({ ...profile, days: next });
            btn.textContent = '✓ Added'; toast('Exercise added to your split');
          } catch (e) { btn.disabled = false; toast(e.message); }
        };
        row.append(select, btn); bubble.append(row);
      });
      el.append(bubble);
    });
    if (pending) { const loading = document.createElement('div'); loading.className = 'chat-bubble assistant'; loading.innerHTML = '<div class="skeleton"></div><div class="skeleton short"></div>'; el.append(loading); }
    el.scrollTop = el.scrollHeight;
  }
  function context() {
    const { chatMessages, chatUpdatedAt, profilePhoto, sharePhoto, avatarConfig, avatar, premium, ...coachProfile } = profile;
    return { profile: { ...coachProfile, recovery: (premium?.recovery || []).slice(-7), measurements: profile.measurements.slice(-12), days: days() },
      recentSessions: state.data.sessions.slice(-30).map(s => ({ date: s.date, exercise: s.exercise, sets: s.sets })),
      recentChecks: Object.keys(state.data.checks).slice(-100), catalog: [...names.keys()] };
  }
  async function ask(mode, message, image) {
    if (!state.user || !state.sb) throw new Error('Sign in to use AI coaching.');
    const { data, error } = await state.sb.functions.invoke('fitness-coach', {
      body: { mode, message, context: context(), history: chat.slice(-8).map(m => ({ role: m.role, text: m.text })), image }
    });
    if (error) {
      let detail;
      try { detail = await error.context?.json(); } catch {}
      throw new Error(detail?.error || detail?.message || 'Coach is unavailable. Check the Edge Function deployment and Gemini configuration.');
    }
    if (!data) throw new Error('The coach returned no response.');
    if (data.error) throw new Error(data.error);
    return data;
  }
  let preparedPhoto = null, photoVersion = 0;
  function clearPhoto() {
    photoVersion++; preparedPhoto = null; $('chatPhoto').value = ''; $('photoConsent').checked = false;
    $('photoPreview').classList.add('hidden'); $('photoThumb').removeAttribute('src');
  }
  async function preparePhoto(file) {
    if (!file) return null;
    const url = URL.createObjectURL(file);
    try {
      const img = new Image(); img.src = url;
      await img.decode();
      let scale = Math.min(1, 1024 / Math.max(img.naturalWidth, img.naturalHeight));
      const canvas = document.createElement('canvas'), ctx = canvas.getContext('2d');
      let dataUrl;
      for (let attempt=0; attempt<6; attempt++) {
        canvas.width = Math.max(1, Math.round(img.naturalWidth*scale));
        canvas.height = Math.max(1, Math.round(img.naturalHeight*scale));
        ctx.drawImage(img,0,0,canvas.width,canvas.height);
        dataUrl = canvas.toDataURL('image/jpeg', attempt ? .72 : .82);
        if (dataUrl.length * .75 <= 1024*1024) break;
        scale *= .8;
      }
      if (dataUrl.length * .75 > 1024*1024) throw new Error('Photo could not be resized below 1 MB.');
      return { url: dataUrl, bytes: Math.ceil(dataUrl.length*.75), mimeType:'image/jpeg', data:dataUrl.split(',')[1] };
    } catch { throw new Error('Could not read this photo. Try a JPEG, PNG or WebP image.'); }
    finally { URL.revokeObjectURL(url); }
  }
  async function photoData() {
    if ($('chatPhoto').files[0] && !preparedPhoto) throw new Error('Wait for the photo preview to finish.');
    if (!preparedPhoto) return null;
    if (!$('photoConsent').checked) throw new Error('Please consent before sending a photo.');
    return { mimeType:preparedPhoto.mimeType, data:preparedPhoto.data };
  }
  function chatCacheKey() { return 'daily-fitness-chat-v2:' + (userId || 'guest'); }
  function cacheChat() {
    try { localStorage.setItem(chatCacheKey(), JSON.stringify({ messages:chat.filter(m => !m.retryable).slice(-40), updatedAt:Date.now() })); } catch {}
  }
  async function persistChat() {
    cacheChat();
    try { await saveProfile({ ...profile, chatMessages:chat.filter(m => !m.retryable).slice(-40), chatUpdatedAt:Date.now() }); }
    catch { toast('Chat saved on this device for now.'); }
  }
  function loadChat() {
    chat = (profile.chatMessages || []).slice(-40);
    try {
      const local=JSON.parse(localStorage.getItem(chatCacheKey()) || 'null');
      if (local && local.updatedAt > (profile.chatUpdatedAt || 0) && Array.isArray(local.messages)) chat=local.messages.slice(-40);
    } catch {}
  }
  function bindCoachTools() {
    const prompts=['Should I increase weight today?','High-protein Indian veg dinner ideas','Review my week & weak points',
      'Swap an exercise for shoulder comfort','Design a quick 45-min version of today'];
    prompts.forEach(text => {
      const btn=element('button','metric-pill',text); btn.type='button';
      btn.onclick=()=>{ $('chatInput').value=text; $('chatInput').focus(); }; $('quickPrompts').append(btn);
    });
    $('chatPhoto').onchange=async () => {
      const file=$('chatPhoto').files[0], version=++photoVersion; preparedPhoto=null;
      $('photoPreview').classList.add('hidden');
      if (!file) return;
      try {
        const photo=await preparePhoto(file); if (version!==photoVersion) return;
        preparedPhoto=photo; $('photoThumb').src=photo.url;
        $('photoSize').textContent=Math.max(1,Math.round(photo.bytes/1024))+' KB · Ready to send';
        $('photoPreview').classList.remove('hidden');
      } catch (e) { if(version===photoVersion) { clearPhoto(); toast(e.message); } }
    };
    $('removePhoto').onclick=clearPhoto;
    $('clearChat').onclick=async () => {
      if (!await askConfirm('Clear chat?', 'This removes your saved coach conversation.', 'Clear chat')) return;
      chat=[]; failedRequest=null; drawChat(); await persistChat();
    };
  }
  function validDays(raw, preserveSchedule = false, allowed = names) {
    if (!Array.isArray(raw) || raw.length !== 7) throw new Error('The coach returned an incomplete week. Try again.');
    return raw.map((d, i) => {
      const exercises = [...new Set((Array.isArray(d?.exercises) ? d.exercises : []).filter(n => allowed.has(n)))].slice(0, 10);
      if (preserveSchedule && !days()[i].exercises.length) return { label: 'Rest', exercises: [] };
      if (preserveSchedule && !exercises.length) throw new Error('The coach omitted a training day. Try again.');
      return { label: exercises.length ? String(d.label || 'Training').slice(0, 24) : 'Rest', exercises,
        extraMuscles: (preserveSchedule ? focus(i) : (Array.isArray(d.extraMuscles) ? d.extraMuscles : [])).filter(m => muscles[m]), autoAdded: preserveSchedule ? {} : (d.autoAdded || {}) };
    });
  }
  function backupProfile() { return structuredClone(profile); }
  async function restoreProfile(raw) {
    if (!raw || typeof raw !== 'object') return;
    const next = blank();
    for (const field of ['nickname', 'goal', 'experience', 'diet', 'equipment', 'notes', 'nutrition'])
      if (typeof raw[field] === 'string') next[field] = raw[field].slice(0, 3000);
    next.leaderboard = raw.leaderboard === true && !!next.nickname;
    next.measurements = Array.isArray(raw.measurements) ? raw.measurements.filter(m =>
      m && /^\d{4}-\d{2}-\d{2}$/.test(m.date) && Number.isFinite(m.weight) && m.weight >= 20 && m.weight <= 500 &&
      Number.isFinite(m.height) && m.height >= 80 && m.height <= 260
    ).slice(-200).map(m => ({ date: m.date, weight: m.weight, height: m.height,
      muscle: Number.isFinite(m.muscle) ? m.muscle : null, waist: Number.isFinite(m.waist) ? m.waist : null })) : [];
    next.avatarConfig = portraits.normalize(raw.avatarConfig);
    next.profilePhoto = portraits.validPhoto(raw.profilePhoto) ? raw.profilePhoto : '';
    next.sharePhoto = raw.sharePhoto === true && !!next.profilePhoto;
    next.customExercises = Array.isArray(raw.customExercises) ? raw.customExercises.filter(x => x && typeof x.name === 'string' && x.name.length <= 80 && muscles[x.muscle]).slice(0, 100) : [];
    if (raw.days) next.days = validDays(raw.days, false, new Map([...names.keys(), ...next.customExercises.map(x => x.name)].map(n => [n,true])));
    next.nutritionDays = validMeals(raw.nutritionDays);
    next.nutritionTargets = window.FitnessNutrition.targets(raw.nutritionTargets);
    next.nutritionNotes = typeof raw.nutritionNotes === 'string' ? raw.nutritionNotes.slice(0,500) : '';
    next.premium = window.FitnessPremiumCore.restore(raw.premium);
    await saveProfile(next);
  }
  let sessionDraft = null, sessionDraftKey = '', sessionReturn = 'work';
  function draftKey() { return 'daily-fitness-guided-v1:' + (state.user?.id || 'guest') + ':' + state.selectedDate; }
  function saveDraft() {
    try { localStorage.setItem(sessionDraftKey, JSON.stringify(sessionDraft)); }
    catch { toast('Could not save the session draft on this device.'); }
  }
  function sessionExercises() { return workoutItemsForDayIndex(dayIndexFromDate(state.selectedDate)); }
  function readDraft() {
    const key = draftKey();
    if (sessionDraftKey === key && sessionDraft) return sessionDraft;
    sessionDraftKey = key; sessionDraft = null;
    try { sessionDraft = JSON.parse(localStorage.getItem(key) || 'null'); } catch {}
    return sessionDraft;
  }
  function freshDraft() {
    sessionDraft = { date: state.selectedDate, index: 0, entries: {} };
    sessionDraftKey = draftKey(); saveDraft(); return sessionDraft;
  }
  function entryFor(name) {
    if (!sessionDraft.entries[name]) {
      const last = state.data.sessions.filter(s => s.exercise === name && s.date <= state.selectedDate)
        .sort((a,b) => b.date.localeCompare(a.date) || String(b.createdAt).localeCompare(String(a.createdAt)))[0];
      sessionDraft.entries[name] = { logged: false, sets: Array.from({length:3}, (_,i) => ({
        weight: last ? String(last.sets[i].weight) : '', reps: last ? String(last.sets[i].reps) : '12', done: false
      })) };
    }
    return sessionDraft.entries[name];
  }
  function openSession(from) {
    if (!sessionExercises().length) { toast('No exercises scheduled for this day.'); return; }
    sessionReturn = from;
    const draft = readDraft();
    if (!draft || draft.date !== state.selectedDate || !draft.entries) freshDraft();
    open('session');
  }
  function exitSession() {
    state.view = sessionReturn; render(); window.scrollTo({ top: 0, behavior: 'auto' });
  }
  function renderSession() {
    if (!readDraft()) freshDraft();
    const exercises = sessionExercises(), card = $('sessionCard');
    card.replaceChildren();
    const completed = exercises.filter(ex => sessionDraft.entries[ex.name]?.logged).length;
    $('sessionProgress').style.width = (exercises.length ? completed / exercises.length * 100 : 0) + '%';
    $('sessionTitle').textContent = 'Guided workout';
    $('sessionMeta').textContent = state.selectedDate + ' · ' + completed + ' of ' + exercises.length + ' exercises logged';
    if (!exercises.length || completed === exercises.length) {
      card.append(element('div', 'session-finish-icon', '✓'), element('h3', '', completed ? 'Workout complete' : 'Rest day'),
        element('p', 'sub', completed ? 'Your three-set logs are saved. Take a moment to recover.' : 'No exercises are scheduled.'));
      const done = element('button', 'primary', 'Back to workout'); done.type = 'button'; done.onclick = exitSession; card.append(done);
      if (completed) {
        const again = element('button', 'secondary', 'Start another session'); again.type = 'button';
        again.onclick = async () => {
          if (await askConfirm('Start another session?', 'Your saved logs will stay in history. The guided draft will reset.', 'Start')) { freshDraft(); renderSession(); }
        }; card.append(again);
      }
      return;
    }
    const index = Math.min(Math.max(0, sessionDraft.index || 0), exercises.length - 1);
    const ex = exercises[index], entry = entryFor(ex.name);
    card.append(element('div', 'plan-kicker', 'Exercise ' + (index + 1) + ' of ' + exercises.length),
      element('h3', 'session-exercise-title', ex.name), element('p', 'sub', ex.muscle + ' · ' + ex.target));
    const cue = element('details', 'plan-guidance'); cue.append(element('summary', '', 'Form cue'), element('p', '', ex.cue));
    card.append(cue);
    if (premiumStudio) {
      const advice = premiumStudio.advice(ex.name);
      const hint = element('div','nutrition-edit-card');
      hint.append(element('strong','','Coach suggestion'),element('p','sub',advice.text));
      if(advice.suggestedWeight != null) hint.append(element('p','sub','Starting reference · '+advice.suggestedWeight+' kg · '+advice.reps+' reps'));
      card.append(hint);
    }
    if (entry.logged) card.append(element('p', 'focus-badge', '✓ Logged'));
    entry.sets.forEach((set,i) => {
      const row = element('div', 'guided-set' + (set.done ? ' is-done' : ''));
      row.append(element('strong', '', 'Set ' + (i+1)));
      [['weight','Weight (kg)',0,2000,'any'],['reps','Reps',1,1000,'1']].forEach(([key,label,min,max,step]) => {
        const field = element('label', 'field', label), input = element('input');
        input.type = 'number'; input.min = min; input.max = max; input.step = step;
        input.inputMode = key === 'weight' ? 'decimal' : 'numeric'; input.value = set[key];
        input.disabled = set.done || entry.logged;
        input.oninput = () => { set[key] = input.value; saveDraft(); }; field.append(input); row.append(field);
      });
      const mark = element('button', 'mini-btn', set.done ? 'Undo' : 'Done'); mark.type = 'button'; mark.disabled = entry.logged;
      mark.setAttribute('aria-label', (set.done ? 'Undo set ' : 'Complete set ') + (i+1));
      mark.onclick = () => {
        const w = Number(set.weight), r = Number(set.reps);
        if (!set.done && (set.weight === '' || !Number.isFinite(w) || w < 0 || w > 2000 || !Number.isInteger(r) || r < 1 || r > 1000)) {
          toast('Enter a valid weight and reps first.'); return;
        }
        set.done = !set.done; saveDraft(); renderSession();
        if (set.done && entry.sets.some(z => !z.done)) startTimer(90);
      };
      row.append(mark); card.append(row);
    });
    const save = element('button', 'primary', entry.logged ? 'Exercise logged' : 'Save exercise & tick workout');
    save.type = 'button'; save.disabled = entry.logged || entry.sets.some(z => !z.done);
    save.onclick = async () => {
      save.disabled = true;
      const ok = await recordSession(ex.name, state.selectedDate, entry.sets.map(z => ({ weight:Number(z.weight), reps:Number(z.reps) })));
      if (!ok) { save.disabled = false; return; }
      entry.logged = true;
      const next = exercises.findIndex((x,j) => j > index && !sessionDraft.entries[x.name]?.logged);
      if (next >= 0) sessionDraft.index = next;
      else {
        const first = exercises.findIndex(x => !sessionDraft.entries[x.name]?.logged);
        if (first >= 0) sessionDraft.index = first;
      }
      running = false; $('restTimer').classList.add('hidden');
      saveDraft(); toggleCheck(state.selectedDate, 'workout', ex.name, true); renderSession();
    };
    card.append(save);
    const nav = element('div', 'session-nav');
    [-1,1].forEach(delta => {
      const b = element('button', 'secondary compact', delta < 0 ? 'Previous exercise' : 'Next exercise'); b.type = 'button';
      b.disabled = index + delta < 0 || index + delta >= exercises.length;
      b.onclick = () => { sessionDraft.index = index + delta; saveDraft(); renderSession(); }; nav.append(b);
    }); card.append(nav);
  }
  let timerEnd = 0, remaining = 90, timerDuration = 90, running = false, audioContext = null;
  function paintTimer() {
    if (running) remaining = Math.max(0, Math.ceil((timerEnd - Date.now()) / 1000));
    $('timerDisplay').textContent = String(Math.floor(remaining / 60)).padStart(2,'0') + ':' + String(remaining % 60).padStart(2,'0');
    $('pauseTimer').textContent = running ? 'Pause' : 'Resume';
    if (running && remaining === 0) {
      running = false; $('pauseTimer').textContent = 'Resume';
      try { navigator.vibrate?.([120,80,120]); } catch {}
      try {
        if (audioContext?.state === 'running') {
          const osc = audioContext.createOscillator(), gain = audioContext.createGain(), now = audioContext.currentTime;
          osc.frequency.value = 660; gain.gain.setValueAtTime(.07, now); gain.gain.exponentialRampToValueAtTime(.001, now + .35);
          osc.connect(gain); gain.connect(audioContext.destination); osc.start(now); osc.stop(now + .35);
        }
      } catch {}
      toast('Rest complete');
    }
  }
  function startTimer(seconds, remember = true) {
    if (remember) timerDuration = seconds;
    remaining = seconds; timerEnd = Date.now() + seconds * 1000; running = true;
    $('restTimer').classList.remove('hidden'); $('timerPrompt').hidden = true;
    try { const Audio = window.AudioContext || window.webkitAudioContext; if (Audio) { audioContext ||= new Audio(); audioContext.resume().catch(() => {}); } } catch {}
    paintTimer();
  }
  function restPrompt() { $('timerPrompt').hidden = false; }
  function renderOverview() {
    const end = new Date(), start = new Date(end); start.setDate(start.getDate()-29);
    const first = stamp(start), last = stamp(end);
    const sessions = state.data.sessions.filter(s => s.date >= first && s.date <= last);
    const volume = s => s.sets.reduce((n,z) => n + z.weight*z.reps, 0);
    const daysTrained = new Set(sessions.map(s => s.date)).size;
    const total = sessions.reduce((n,s) => n + volume(s), 0);
    const box = $('monthlyStats'); box.replaceChildren();
    [['Training days', daysTrained], ['Exercise logs', sessions.length], ['Volume', Math.round(total).toLocaleString() + ' kg']].forEach(([label,value]) => {
      const item = element('div', 'body-stat'); item.append(element('small', '', label), element('strong', '', value)); box.append(item);
    });
    const chart = $('volumeTrend'); chart.replaceChildren();
    const buckets = Array.from({length:5}, (_,i) => {
      const a = new Date(start); a.setDate(a.getDate()+i*6);
      const b = new Date(a); b.setDate(b.getDate()+5);
      const from=stamp(a), to=stamp(b);
      return { from, to, value:sessions.filter(s=>s.date>=from && s.date<=to).reduce((n,s)=>n+volume(s),0) };
    });
    const max = Math.max(1, ...buckets.map(b=>b.value));
    chart.append(element('p', 'sub', 'Volume by 6-day interval'));
    const bars = element('div', 'volume-bars');
    buckets.forEach(b => {
      const item=element('div','volume-bar-item'), track=element('div','volume-bar-track');
      const bar=element('div','volume-bar-fill'); bar.style.height = (b.value/max*100) + '%';
      track.append(bar); item.append(element('strong','',Math.round(b.value).toLocaleString()),track,
        element('small','',b.from.slice(5))); bars.append(item);
    });
    chart.append(bars);
  }
  function gymRender() {
    const gym = ['today','work','progress','session'].includes(state.view);
    const available = sessionExercises().length > 0;
    const draft = readDraft();
    const resumable = draft && sessionExercises().some(ex => draft.entries?.[ex.name] && !draft.entries[ex.name].logged);
    $('startTodaySession').textContent = $('startWorkSession').textContent = resumable ? 'Resume guided workout' : 'Start guided workout';
    $('startTodaySession').classList.toggle('hidden', !available);
    $('startWorkSession').classList.toggle('hidden', !available);
    $('gymTools').classList.toggle('hidden', !gym);
    if (!gym) $('restTimer').classList.add('hidden');
    $('weeklyRecap').classList.toggle('hidden', !['today','progress'].includes(state.view));
    if (!['today','progress'].includes(state.view)) return;
    const now = new Date(), monday = new Date(now); monday.setDate(now.getDate() - (now.getDay()+6)%7);
    const week = Array.from({length:7}, (_,i) => { const d = new Date(monday); d.setDate(d.getDate()+i); return stamp(d); });
    const checks = Object.keys(state.data.checks), sessions = state.data.sessions;
    const completed = week.filter(d => {
      const idx = (new Date(d + 'T12:00:00').getDay()+6)%7, total = days()[idx].exercises.length;
      return total > 0 && checks.filter(k => k.startsWith(d+'|workout|')).length >= total;
    }).length;
    const scheduled = days().filter(d => d.exercises.length).length;
    const foodTotal = week.reduce((sum,_,i) => sum + (meals(i)?.length || (days()[i].exercises.length ? 7 : 6)), 0);
    const foodDone = checks.filter(k => week.includes(k.split('|')[0]) && k.split('|')[1] === 'nutrition').length;
    const volume = sessions.filter(s => week.includes(s.date)).reduce((sum,s) => sum + s.sets.reduce((v,z) => v + z.weight*z.reps,0),0);
    const best = new Map(); let pbs = 0;
    [...sessions].sort((a,b) => a.date.localeCompare(b.date) || String(a.createdAt).localeCompare(String(b.createdAt))).forEach(s => {
      const max = Math.max(...s.sets.map(z => z.weight)), previous = best.get(s.exercise);
      if (previous != null && max > previous && week.includes(s.date)) pbs++;
      best.set(s.exercise, Math.max(previous || 0, max));
    });
    const active = new Set([...checks.filter(k => k.split('|')[1] === 'workout').map(k => k.split('|')[0]), ...sessions.map(s => s.date)]);
    let streak = 0; const day = new Date();
    if (!active.has(stamp(day))) day.setDate(day.getDate()-1);
    while (active.has(stamp(day)) && streak < 10000) { streak++; day.setDate(day.getDate()-1); }
    const box = $('recapStats'); box.replaceChildren();
    [['Workouts', completed + ' / ' + scheduled], ['Nutrition', Math.min(100,Math.round(foodDone/foodTotal*100)) + '%'],
      ['Volume', Math.round(volume).toLocaleString() + ' kg'], ['Personal bests', pbs], ['Streak', streak + ' days']].forEach(([label,value]) => {
      const item = element('div', 'body-stat'); item.append(element('small', '', label), element('strong', '', value)); box.append(item);
    });
  }
  function bindTimer() {
    $('openTimer').onclick = () => startTimer(90);
    $('timerPrompt').onclick = () => startTimer(90);
    $('closeTimer').onclick = () => { running = false; $('restTimer').classList.add('hidden'); };
    document.querySelectorAll('[data-seconds]').forEach(b => { b.onclick = () => startTimer(Number(b.dataset.seconds)); });
    $('pauseTimer').onclick = () => {
      if (running) { paintTimer(); running = false; paintTimer(); }
      else startTimer(remaining || 90, false);
    };
    $('extendTimer').onclick = () => { if (running) startTimer(Math.max(0,Math.ceil((timerEnd-Date.now())/1000)) + 15, false); else { remaining += 15; paintTimer(); } };
    $('resetTimer').onclick = () => startTimer(timerDuration, false);
    setInterval(paintTimer, 250);
  }
  async function sendCoachRequest(message, image, appendUser = true) {
    if (pending) return;
    const user = userId;
    if (failedRequest) chat = chat.filter(m => m !== failedRequest.messageItem);
    failedRequest = null;
    if (appendUser) chat.push({ role:'user', text:(message || 'Please review my physique for my training goals.') + (image ? ' [Photo attached]' : '') });
    pending = true; $('sendChat').disabled = true; drawChat();
    try {
      const result = await ask('chat', message || 'Give me constructive physique coaching based on my goals.', image);
      if (user !== userId) return;
      const suggestions = (Array.isArray(result.suggestions) ? result.suggestions : [])
        .filter(s => names.has(s.name) && Number.isInteger(s.day) && s.day >= 0 && s.day < 7).slice(0,5);
      chat.push({ role:'assistant', text:String(result.answer || 'The coach returned no response.'), suggestions });
      await persistChat();
    } catch (err) {
      if (user === userId) {
        const messageItem = { role:'assistant', text:err.message, retryable:true };
        chat.push(messageItem); failedRequest = { message, image, messageItem };
      }
    } finally {
      if (user === userId) { pending = false; $('sendChat').disabled = false; drawChat(); }
    }
  }
  function bind() {
    bindTimer(); bindCoachTools(); loadChat();
    premiumStudio = window.createPremiumStudio({$, state, stamp, getProfile:() => profile, saveProfile, toast,
      catalog, openView:open, dayShort});
    nutritionStudio = window.FitnessNutrition.init({$, dayShort, getProfile:() => profile, saveProfile, toast,
      getMeals:i => profile.nutritionDays?.[i]
        ? profile.nutritionDays[i].map(m => ({...m, title:m.name, desc:m.detail, key:m.key || 'Plan: ' + m.name}))
        : mealItemsForDayIndex(i) });
    nutritionStudio.render();
    renderNutrition();
    bindPortrait();
    Object.keys(muscles).forEach(m => { const opt = element('option', '', m); opt.value = m; $('customMuscle').append(opt); });
    $('resetSplit').onclick = async () => {
      if (await askConfirm('Reset weekly split?', 'Your draft day changes will be replaced with the default Push / Pull / Legs split.', 'Reset')) {
        draftDays = defaultDays(); drawSplitEditor(); toast('Draft reset. Save your profile to apply.');
      }
    };
    $('addCustom').onclick = () => {
      const name = $('customName').value.trim(), muscle = $('customMuscle').value;
      const selected = [...$('customDays').querySelectorAll('input:checked')].map(x => Number(x.value));
      const feedback = $('customFeedback');
      if (!name || names.has(name) || draftCustom.some(x => x.name === name) || !selected.length) {
        feedback.textContent = 'Enter a unique name and select at least one training day.'; return;
      }
      draftCustom.push({ name, muscle, cue: $('customCue').value.trim() });
      selected.forEach(i => { if (!draftDays[i].exercises.includes(name)) draftDays[i].exercises.push(name); });
      $('customName').value = ''; $('customCue').value = ''; drawSplitEditor();
      feedback.textContent = name + ' added to draft. Save your profile to apply.';
    };
    document.querySelectorAll('[data-open-profile]').forEach(b => { b.onclick = () => open('profile'); });
    $('rankProfile').onclick = () => open('profile');
    $('fitnessProfileForm').onsubmit = async e => {
      e.preventDefault();
      if (photoLoading) { $('portraitFeedback').textContent = 'Wait for the photo preview before saving.'; return; }
      const measurement = { date: $('fitDate').value, weight: Number($('fitWeight').value), height: Number($('fitHeight').value), muscle: Number($('fitMuscle').value) || null, waist: Number($('fitWaist').value) || null };
      const measurements = [...profile.measurements.filter(m => m.date !== measurement.date), measurement].sort((a,b) => a.date.localeCompare(b.date));
      const next = { ...profile, nickname: $('fitNickname').value.trim(), goal: $('fitGoal').value, experience: $('fitExperience').value, diet: $('fitDiet').value.trim(), equipment: $('fitEquipment').value.trim(), notes: $('fitNotes').value.trim(), leaderboard: $('fitLeaderboard').checked, measurements, days: draftDays, customExercises: draftCustom, avatarConfig:portraits.normalize(portraitDraft), profilePhoto:photoDraft, sharePhoto:!!photoDraft && $('shareProfilePhoto').checked };
      if (next.leaderboard && !next.nickname) { $('profileFeedback').textContent = 'Enter a display name to join the leaderboard.'; return; }
      const button = e.submitter; if (button) button.disabled = true;
      try { await saveProfile(next); $('profileFeedback').textContent = 'Profile saved.'; showHistory(); showPlan(); toast('Profile saved'); }
      catch (err) { $('profileFeedback').textContent = err.message; }
      finally { if (button) button.disabled = false; }
    };
    $('generatePlan').onclick = async () => {
      const btn = $('generatePlan'); btn.disabled = true; btn.textContent = 'Building your plan…'; $('planFeedback').textContent = '';
      try {
        const result = await ask('plan', 'Build a seven-day training and nutrition plan using my saved preferences and schedule.', null);
        const proposed = validDays(result.days, true);
        const nutritionDays = validMeals(result.nutritionDays);
        const box = $('savedPlan');
        planCards(box, { days: proposed, nutritionDays, nutrition: String(result.nutrition || '') }, true);
        const actions = element('div', 'plan-actions');
        const apply = element('button', 'primary', 'Apply this plan'); apply.type = 'button';
        const cancel = element('button', 'secondary', 'Discard preview'); cancel.type = 'button';
        cancel.onclick = showPlan;
        apply.onclick = async () => {
          apply.disabled = true;
          try { await saveProfile({ ...profile, days: proposed, nutrition: String(result.nutrition || '').slice(0, 3000), nutritionDays }); fillProfile(); toast('Personalized plan applied'); }
          catch (err) { apply.disabled = false; toast(err.message); }
        };
        actions.append(apply, cancel); box.append(actions);
        box.scrollIntoView({ block: 'nearest', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
      } catch (err) { $('planFeedback').textContent = err.message + ' You can try again.'; }
      finally { btn.disabled = false; btn.textContent = 'Ask AI to build my plan'; }
    };
    $('chatForm').onsubmit = async e => {
      e.preventDefault(); if (pending) return;
      const message = $('chatInput').value.trim(); const file = $('chatPhoto').files[0];
      if (!message && !file) return;
      let image;
      try { image = await photoData(); } catch (err) { toast(err.message); return; }
      $('chatInput').value = ''; clearPhoto();
      await sendCoachRequest(message, image);
    };
  }
  return { renderPremium:() => premiumStudio?.render(), celebrate:() => premiumStudio?.celebrate(), renderIdentity, renderOverview, openSession, exitSession, renderSession, bind, enter, open, switchUser, receiveProfile, dayExercises, dayLabel, meals, needsProfile, renderNutrition, backupProfile, restoreProfile, catalog, findExercise, focus, focusBadges, drawDayEditor, toggleDayEditor, restPrompt, gymRender };
};
