window.createFitnessFeatures = function ({ state, plan, split, dayShort, render, toast, closeAuthModal, stamp, $ }) {
  const names = new Map(plan.map(x => [x.name, x]));
  const labels = ['Push', 'Pull', 'Legs', 'Upper', 'Lower', 'Full body', 'Rest'];
  const blank = () => ({ nickname: '', goal: 'Build muscle', experience: 'Beginner', diet: '', equipment: '', notes: '', leaderboard: false, measurements: [], days: null, nutrition: '', nutritionDays: null });
  let userId = null, profile = blank(), chat = [], pending = false, rankRequest = 0;
  let draftDays = null;
  const key = () => 'daily-fitness-profile-v1:' + (userId || 'guest');
  function read() {
    try { return { ...blank(), ...JSON.parse(localStorage.getItem(key()) || '{}') }; }
    catch { return blank(); }
  }
  function cache() { try { localStorage.setItem(key(), JSON.stringify(profile)); } catch {} }
  profile = read();
  function defaultDays() {
    return split.map(label => ({ label, exercises: plan.filter(x => x.day === label).map(x => x.name) }));
  }
  function days() { return profile.days && profile.days.length === 7 ? profile.days : defaultDays(); }
  function dayExercises(i) {
    if (!profile.days || profile.days.length !== 7) return null;
    return profile.days[i].exercises.map(n => names.get(n)).filter(Boolean);
  }
  function dayLabel(i) { return days()[i].label; }
  function meals(i) {
    const rows = profile.nutritionDays?.[i];
    return Array.isArray(rows) && rows.length ? rows.map(m => ({
      key: 'Plan: ' + m.name, title: m.name, desc: m.detail
    })) : null;
  }
  function validMeals(raw) {
    if (!Array.isArray(raw) || raw.length !== 7) return null;
    const result = raw.map(day => {
      if (!Array.isArray(day)) return [];
      const seen = new Set();
      return day.filter(m => m && typeof m.name === 'string' && typeof m.detail === 'string')
        .slice(0, 6).map(m => ({ name: m.name.trim().slice(0, 50), detail: m.detail.trim().slice(0, 300) }))
        .filter(m => m.name && !seen.has(m.name) && seen.add(m.name));
    });
    return result.every(day => day.length) ? result : null;
  }
  function renderNutrition() {
    $('personalNutrition').classList.toggle('hidden', !profile.nutrition);
    $('personalNutritionText').textContent = profile.nutrition || '';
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
    userId = id; profile = read(); renderNutrition(); chat = []; pending = false; draftDays = null; rankRequest++;
    $('chatMessages').replaceChildren();
    $('chatPhoto').value = ''; $('photoConsent').checked = false; $('chatInput').value = '';
    $('sendChat').disabled = false;
    if (state.view === 'profile') fillProfile();
  }
  function receiveProfile(value) {
    if (!userId) return;
    profile = { ...blank(), ...(value || {}) }; cache();
    renderNutrition();
    if (state.view === 'profile') fillProfile();
  }
  async function saveProfile(next) {
    const owner = userId;
    if (userId && state.sb) {
      const { error } = await state.sb.from('profiles').update({ fitness_settings: next }).eq('id', userId);
      if (error) throw new Error('Could not save your cloud profile. Run the latest SQL update and try again.');
    }
    if (owner !== userId) throw new Error('Account changed. Please try again.');
    profile = next; cache(); renderNutrition(); render();
  }
  function open(view) {
    closeAuthModal();
    state.view = view; enter(view); render(); window.scrollTo({ top: 0, behavior: 'smooth' });
  }
  function fillProfile() {
    const latest = profile.measurements[profile.measurements.length - 1] || {};
    const fields = { fitNickname: profile.nickname || (userId ? state.profileName : '') || '', fitGoal: profile.goal, fitExperience: profile.experience, fitDiet: profile.diet, fitEquipment: profile.equipment, fitNotes: profile.notes, fitDate: stamp(new Date()), fitWeight: latest.weight || '', fitHeight: latest.height || '', fitMuscle: latest.muscle || '', fitWaist: latest.waist || '' };
    Object.entries(fields).forEach(([id, v]) => { $(id).value = v; });
    $('fitLeaderboard').checked = !!profile.leaderboard;
    $('profileFeedback').textContent = '';
    draftDays = days().map(d => ({ label: d.label, exercises: [...d.exercises] }));
    const editor = $('splitEditor'); editor.replaceChildren();
    draftDays.forEach((day, i) => {
      const label = document.createElement('label'); label.className = 'field'; label.textContent = dayShort[i];
      const select = document.createElement('select');
      const choices = [...new Set([...labels, ...split])];
      if (!choices.includes(day.label)) choices.push(day.label);
      choices.forEach(x => { const opt = document.createElement('option'); opt.value = x; opt.textContent = x; select.append(opt); });
      select.value = day.label;
      select.onchange = () => { draftDays[i] = { label: select.value, exercises: template(select.value) }; };
      label.append(select); editor.append(label);
    });
    showHistory(); showPlan();
  }
  function showHistory() {
    const el = $('measurementHistory'); el.replaceChildren();
    if (!profile.measurements.length) { el.textContent = 'Save a measurement to start your history.'; return; }
    [...profile.measurements].reverse().forEach(m => {
      const row = document.createElement('p'); row.className = 'history-row';
      row.textContent = [m.date, m.weight + ' kg', m.height + ' cm', m.muscle ? m.muscle + ' kg muscle' : '', m.waist ? m.waist + ' cm waist' : ''].filter(Boolean).join(' · ');
      el.append(row);
    });
  }
  function element(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text != null) node.textContent = text;
    return node;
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
          row.append(element('strong', '', meal.name), element('p', '', meal.detail)); content.append(row);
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
  async function loadRank() {
    const el = $('rankList'); const request = ++rankRequest;
    if (!state.user || !state.sb) { el.textContent = 'Sign in to join the shared leaderboard. Your local workouts remain available.'; return; }
    el.innerHTML = '<div class="skeleton"></div><div class="skeleton"></div><div class="skeleton"></div>';
    const { data, error } = await state.sb.from('weekly_fitness_leaderboard').select('display_name,points,training_days,rank').order('rank').order('display_name').limit(100);
    if (request !== rankRequest) return;
    el.replaceChildren();
    if (error) { el.textContent = 'Leaderboard unavailable. Apply the latest Supabase SQL update.'; return; }
    if (!data || !data.length) { el.textContent = 'No athletes have joined yet. Be the first.'; return; }
    data.forEach(r => {
      const row = document.createElement('div'); row.className = 'rank-row';
      const badge = document.createElement('strong'); badge.className = 'rank-number'; badge.textContent = '#' + r.rank;
      const name = document.createElement('span'); name.textContent = r.display_name + ' · ' + r.training_days + ' training days';
      const points = document.createElement('strong'); points.textContent = r.points + ' pts';
      row.append(badge, name, points); el.append(row);
    });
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
      if (m.suggestions) m.suggestions.forEach(s => {
        const row = document.createElement('div'); row.className = 'suggestion-row';
        const select = document.createElement('select'); select.setAttribute('aria-label', 'Training day');
        dayShort.forEach((d, i) => { const o = document.createElement('option'); o.value = i; o.textContent = d; select.append(o); });
        select.value = String(s.day);
        const btn = document.createElement('button'); btn.type = 'button'; btn.className = 'mini-btn'; btn.textContent = 'Add ' + s.name;
        btn.onclick = async () => {
          btn.disabled = true;
          try {
            const next = days().map(d => ({ label: d.label, exercises: [...d.exercises] }));
            const d = next[Number(select.value)];
            if (d.label === 'Rest') throw new Error('Choose a training day first.');
            if (d.exercises.includes(s.name)) throw new Error('This exercise is already on that day.');
            d.exercises.push(s.name); await saveProfile({ ...profile, days: next });
            btn.textContent = 'Added'; toast('Exercise added to your split');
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
    return { profile: { ...profile, measurements: profile.measurements.slice(-12), days: days() },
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
  async function photoData(file) {
    if (!file) return null;
    if (!$('photoConsent').checked) throw new Error('Please consent before sending a photo.');
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type) || file.size > 4 * 1024 * 1024) throw new Error('Choose a JPEG, PNG or WebP under 4 MB.');
    return new Promise((resolve, reject) => {
      const reader = new FileReader(); reader.onload = () => resolve({ mimeType: file.type, data: String(reader.result).split(',')[1] });
      reader.onerror = () => reject(new Error('Could not read photo.')); reader.readAsDataURL(file);
    });
  }
  function validDays(raw, preserveSchedule = false) {
    if (!Array.isArray(raw) || raw.length !== 7) throw new Error('The coach returned an incomplete week. Try again.');
    return raw.map((d, i) => {
      const exercises = [...new Set((Array.isArray(d?.exercises) ? d.exercises : []).filter(n => names.has(n)))].slice(0, 10);
      if (preserveSchedule && !days()[i].exercises.length) return { label: 'Rest', exercises: [] };
      if (preserveSchedule && !exercises.length) throw new Error('The coach omitted a training day. Try again.');
      return { label: exercises.length ? String(d.label || 'Training').slice(0, 24) : 'Rest', exercises };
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
    if (raw.days) next.days = validDays(raw.days);
    next.nutritionDays = validMeals(raw.nutritionDays);
    await saveProfile(next);
  }
  function bind() {
    renderNutrition();
    document.querySelectorAll('[data-open-profile]').forEach(b => { b.onclick = () => open('profile'); });
    $('rankProfile').onclick = () => open('profile');
    $('fitnessProfileForm').onsubmit = async e => {
      e.preventDefault();
      const measurement = { date: $('fitDate').value, weight: Number($('fitWeight').value), height: Number($('fitHeight').value), muscle: Number($('fitMuscle').value) || null, waist: Number($('fitWaist').value) || null };
      const measurements = [...profile.measurements.filter(m => m.date !== measurement.date), measurement].sort((a,b) => a.date.localeCompare(b.date));
      const next = { ...profile, nickname: $('fitNickname').value.trim(), goal: $('fitGoal').value, experience: $('fitExperience').value, diet: $('fitDiet').value.trim(), equipment: $('fitEquipment').value.trim(), notes: $('fitNotes').value.trim(), leaderboard: $('fitLeaderboard').checked, measurements, days: draftDays };
      if (next.leaderboard && !next.nickname) { $('profileFeedback').textContent = 'Enter a display name to join the leaderboard.'; return; }
      const button = e.submitter; if (button) button.disabled = true;
      try { await saveProfile(next); $('profileFeedback').textContent = 'Profile saved.'; showHistory(); showPlan(); toast('Profile saved'); }
      catch (err) { $('profileFeedback').textContent = err.message; }
      finally { if (button) button.disabled = false; }
    };
    $('generatePlan').onclick = async () => {
      const btn = $('generatePlan'); btn.disabled = true; btn.textContent = 'Building your plan…';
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
        box.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
      } catch (err) { toast(err.message); }
      finally { btn.disabled = false; btn.textContent = 'Ask AI to build my plan'; }
    };
    $('chatForm').onsubmit = async e => {
      e.preventDefault(); if (pending) return;
      const message = $('chatInput').value.trim(); const file = $('chatPhoto').files[0];
      if (!message && !file) return;
      let image;
      try { image = await photoData(file); } catch (err) { toast(err.message); return; }
      const user = userId;
      chat.push({ role: 'user', text: (message || 'Please review my physique for my training goals.') + (file ? ' [Photo attached]' : '') });
      pending = true; $('sendChat').disabled = true; $('chatInput').value = ''; $('chatPhoto').value = ''; $('photoConsent').checked = false; drawChat();
      try {
        const result = await ask('chat', message || 'Give me constructive physique coaching based on my goals.', image);
        if (user !== userId) return;
        const suggestions = (Array.isArray(result.suggestions) ? result.suggestions : []).filter(s => names.has(s.name) && Number.isInteger(s.day) && s.day >= 0 && s.day < 7).slice(0, 5);
        chat.push({ role: 'assistant', text: String(result.answer || 'No coaching response was returned.'), suggestions });
      } catch (err) { if (user === userId) chat.push({ role: 'assistant', text: err.message }); }
      finally { pending = false; $('sendChat').disabled = false; drawChat(); }
    };
  }
  return { bind, enter, open, switchUser, receiveProfile, dayExercises, dayLabel, meals, needsProfile, renderNutrition, backupProfile, restoreProfile };
};
