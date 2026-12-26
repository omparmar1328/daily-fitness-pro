(() => {
  'use strict';

  // Existing exercise selection preserved from the original app.js
  // [day, name, muscle, legacySets, legacyReps, restSec, type, cue, alternative]
  const RAW_EXERCISES = [
    ['Push A', 'Dumbbell Flat Bench Press', 'Chest', 2, '8–12', 120, 'Compound', 'Lower to chest with elbows angled in; press smoothly.', 'Machine chest press'],
    ['Push A', 'Dumbbell Incline Bench Press', 'Upper chest', 2, '8–12', 120, 'Compound', 'Set bench 20–30°; lower with wrists stacked.', 'Incline machine press'],
    ['Push A', 'Cable Chest Fly', 'Chest', 2, '10–15', 75, 'Isolation', 'Keep a soft elbow bend; bring hands together.', 'Pec deck'],
    ['Push A', 'Cable Triceps Pushdown', 'Triceps', 2, '10–15', 75, 'Isolation', 'Keep elbows near sides; straighten without swinging.', 'Band pushdown'],
    ['Push A', 'Dumbbell Lateral Raise', 'Side delts', 2, '12–15', 75, 'Isolation', 'Raise to about shoulder height with soft elbows.', 'Light cable raise'],
    ['Pull A', 'Wide-Grip Lat Pulldown', 'Lats', 2, '8–12', 120, 'Compound', 'Pull to upper chest with a comfortable grip; avoid leaning back.', 'Neutral-grip pulldown'],
    ['Pull A', 'Bent-Over Barbell Rows', 'Mid back', 2, '8–12', 120, 'Compound', 'Hinge at hips, brace and pull toward lower ribs.', 'Chest-supported row'],
    ['Pull A', 'Dumbbell Biceps Curl', 'Biceps', 2, '10–15', 75, 'Isolation', 'Keep upper arms still; turn palms up.', 'Cable curl'],
    ['Pull A', 'Hammer Curl', 'Brachialis, forearms', 2, '10–15', 75, 'Isolation', 'Keep palms facing in and elbows still.', 'Rope hammer curl'],
    ['Pull A', 'Reverse Cable Fly', 'Rear delts', 2, '12–15', 75, 'Isolation', 'Sweep arms outward at shoulder level with soft elbows.', 'Reverse pec deck'],
    ['Legs A', 'Barbell Squats', 'Quads, glutes', 3, '6–10', 150, 'Compound', 'Brace, sit between hips and keep feet planted.', 'Goblet squat'],
    ['Legs A', 'Hamstring Curls', 'Hamstrings', 2, '10–15', 90, 'Isolation', 'Align knee with machine pivot; curl slowly.', 'Seated or lying curl'],
    ['Legs A', 'Lunges', 'Quads, glutes', 2, '8–12 each', 90, 'Compound', 'Step back and lower under control; push through front foot.', 'Supported reverse lunge'],
    ['Legs A', 'Cable Lateral Raise', 'Side delts', 2, '12–15', 75, 'Isolation', 'Raise arm out to shoulder level without shrugging.', 'Dumbbell lateral raise'],
    ['Legs A', 'Reverse Crunches', 'Abs', 1, '10–15', 60, 'Isolation', 'Curl pelvis toward ribs without swinging.', 'Bent-knee pelvic tilt'],
    ['Push B', 'Barbell Flat Bench Press', 'Chest', 2, '8–12', 120, 'Compound', 'Plant feet and lower to mid chest; use a spotter or safeties.', 'Machine chest press'],
    ['Push B', 'Barbell Incline Bench Press', 'Upper chest', 2, '8–12', 120, 'Compound', 'Use a low incline and controlled touch; use safeties.', 'Incline dumbbell press'],
    ['Push B', 'Low-to-High Cable Fly', 'Upper chest', 2, '10–15', 75, 'Isolation', 'Sweep low cables up toward upper chest.', 'Low cable fly light'],
    ['Push B', 'Shoulder Press', 'Front and side delts', 2, '8–12', 120, 'Compound', 'Press overhead without arching the lower back.', 'Seated machine press'],
    ['Push B', 'Overhead Triceps Extension', 'Triceps', 2, '10–15', 75, 'Isolation', 'Keep elbows comfortable and extend from behind head.', 'Rope overhead extension'],
    ['Push B', 'Single-Dumbbell Front Raise', 'Front delts', 1, '12–15', 60, 'Isolation', 'Lift to shoulder height without swinging. Optional if fatigued.', 'Omit if front delts feel fatigued'],
    ['Pull B', 'Deadlifts', 'Glutes, hamstrings, back', 2, '5–8', 180, 'Compound', 'Brace before each rep; keep bar close and reset on floor.', 'Light kettlebell deadlift'],
    ['Pull B', 'Pull-Ups', 'Lats', 2, '5–8', 120, 'Compound', 'Pull smoothly without kicking; lower under control.', 'Assisted pull-up'],
    ['Pull B', 'Close-Grip Lat Pulldown', 'Lats', 2, '8–12', 120, 'Compound', 'Pull handle toward upper chest with elbows down.', 'Neutral-grip pulldown'],
    ['Pull B', 'Seated Cable Rows', 'Mid back', 2, '8–12', 120, 'Compound', 'Sit tall and pull toward ribs without rocking.', 'Chest-supported machine row'],
    ['Pull B', 'Cable Reverse-Grip Curl', 'Biceps, forearms', 2, '10–15', 75, 'Isolation', 'Palms down; keep wrists straight and elbows still.', 'Light reverse dumbbell curl'],
    ['Pull B', 'Rear-Delt Machine Fly', 'Rear delts', 2, '12–15', 75, 'Isolation', 'Open arms outward with soft elbows; avoid shrugging.', 'Reverse cable fly'],
    ['Legs B', 'Leg Press', 'Quads, glutes', 3, '10–15', 120, 'Compound', 'Keep hips against pad and lower only as far as comfortable.', 'Goblet squat'],
    ['Legs B', 'Leg Extensions', 'Quads', 2, '10–15', 75, 'Isolation', 'Align knees with pivot; extend smoothly.', 'Light supported squat'],
    ['Legs B', 'Seated Hamstring Curl', 'Hamstrings', 3, '10–15', 90, 'Isolation', 'Keep hips down and curl through a comfortable range.', 'Lying hamstring curl'],
    ['Legs B', 'Standing Calf Raise', 'Calves', 2, '10–15', 75, 'Isolation', 'Pause at top and lower slowly.', 'Bodyweight calf raise'],
    ['Legs B', 'Plank', 'Core', 1, '20–40 sec', 60, 'Isometric', 'Brace and breathe with a straight body.', 'Knee plank'],
    ['Legs B', 'Side Plank', 'Obliques', 1, '15–30 sec each', 60, 'Isometric', 'Stack shoulders and hips; keep breathing.', 'Bent-knee side plank'],
    ['Push A', 'Cable Crunches', 'Abs', 1, '10–15', 60, 'Isolation', 'Curl ribs toward pelvis without pulling with arms.', 'Floor crunch'],
    ['Pull B', 'Hanging Knee Raises', 'Abs', 1, '8–12', 60, 'Isolation', 'Lift knees and curl pelvis without swinging.', 'Captain’s chair knee raise']
  ];

  const SPLIT = ['Push A', 'Pull A', 'Legs A', 'Push B', 'Pull B', 'Legs B', 'Rest'];
  const SPLIT_SHORT = ['Push A', 'Pull A', 'Legs A', 'Push B', 'Pull B', 'Legs B', 'Rest'];
  const DAY_SHORT = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
  const RING_CIRCUMFERENCE = 270.18;

  const PLAN = RAW_EXERCISES.map((row) => {
    const mappedName = row[1] === 'Plank' ? 'Dead Bug' : row[1] === 'Side Plank' ? 'Side-Lying Crunch' : row[1];
    return {
      day: row[0],
      name: mappedName,
      muscle: mappedName === 'Dead Bug' || mappedName === 'Side-Lying Crunch' ? 'Core' : row[2],
      type: row[6],
      cue: mappedName === 'Dead Bug'
        ? 'Keep ribs and pelvis steady. Reach one arm and the opposite leg only as far as you can without arching.'
        : mappedName === 'Side-Lying Crunch'
          ? 'Lie on your side with hips stacked. Lift the upper ribs gently without pulling on your neck.' : row[7],
      alt: mappedName === 'Dead Bug' ? 'Heel taps' : mappedName === 'Side-Lying Crunch' ? 'Standing side bend without load' : row[8],
      target: '3 × 12–15'
    };
  });

  const PLAN_BY_NAME = new Map(PLAN.map((ex) => [ex.name, ex]));
  let features;

  const MEALS = [
    { key: 'Breakfast', title: 'Breakfast', desc: 'Oats, milk and eggs' },
    { key: 'Lunch', title: 'Lunch', desc: 'Rice or roti, dal and vegetables' },
    { key: 'Gym snack', title: 'Gym snack', desc: 'Banana before training, milk and soya after' },
    { key: 'Dinner', title: 'Dinner', desc: 'Roti, paneer or soya and vegetables' },
    { key: 'Protein goal', title: 'Protein goal', desc: '1.6–2.0 g per kg bodyweight' },
    { key: 'Water', title: 'Water', desc: 'Drink regularly and during training' },
    { key: 'Creatine', title: 'Creatine', desc: 'If using, check the serving on your label' }
  ];

  const STORAGE_KEY_V3 = 'daily-fitness-checkin-v3';
  const STORAGE_KEY_V2 = 'daily-fitness-checkin-v2';
  const STORAGE_KEY_V1 = 'daily-fitness-checkin-v1';
  const CLOUD_CACHE_PREFIX = 'daily-fitness-cloud-cache-';

  const $ = (id) => document.getElementById(id);

  // ---------- Date helpers ----------
  function stamp(d) {
    return [
      d.getFullYear(),
      String(d.getMonth() + 1).padStart(2, '0'),
      String(d.getDate()).padStart(2, '0')
    ].join('-');
  }

  function parseDate(s) {
    return new Date(s + 'T12:00:00');
  }

  function addDays(d, n) {
    const x = new Date(d);
    x.setDate(x.getDate() + n);
    return x;
  }

  function mondayOf(d) {
    return addDays(d, -((d.getDay() + 6) % 7));
  }

  function dayIndexFromDate(dateStr) {
    const jsDay = parseDate(dateStr).getDay();
    return (jsDay + 6) % 7; // Mon = 0 ... Sun = 6
  }

  function validDate(s) {
    return typeof s === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(s) && !Number.isNaN(parseDate(s).getTime()) && stamp(parseDate(s)) === s;
  }

  function diffDays(a, b) {
    const ua = Date.UTC(a.getFullYear(), a.getMonth(), a.getDate());
    const ub = Date.UTC(b.getFullYear(), b.getMonth(), b.getDate());
    return Math.round((ub - ua) / 86400000);
  }

  function formatShortDate(dateStr) {
    if (!validDate(dateStr)) return dateStr;
    return parseDate(dateStr).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' });
  }

  function formatCompactDate(dateStr) {
    if (!validDate(dateStr)) return dateStr;
    return parseDate(dateStr).toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
  }

  function formatWeight(w) {
    const n = Number(w);
    if (!Number.isFinite(n)) return '0';
    return Number.isInteger(n) ? String(n) : String(Math.round(n * 100) / 100);
  }

  function uid() {
    if (window.crypto && typeof window.crypto.randomUUID === 'function') {
      return window.crypto.randomUUID();
    }
    return 'loc-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 9);
  }

  function checkKey(dateStr, category, itemKey) {
    return `${dateStr}|${category}|${itemKey}`;
  }

  function sessionFingerprint(s) {
    const setsKey = s.sets.map((z) => `${Number(z.weight)}x${Number(z.reps)}`).join('/');
    return `${s.date}|${s.exercise}|${setsKey}`;
  }

  // ---------- Domain helpers ----------
  function workoutItemsForDayIndex(dayIdx) {
    const personalized = features && features.dayExercises(dayIdx);
    if (personalized) return personalized;
    const splitName = SPLIT[dayIdx];
    if (splitName === 'Rest') return [];
    return PLAN.filter((ex) => ex.day === splitName);
  }

  function mealItemsForDayIndex(dayIdx) {
    const personalized = features && features.meals(dayIdx);
    if (personalized) return personalized;
    return MEALS.filter((m) => workoutItemsForDayIndex(dayIdx).length > 0 || m.key !== 'Gym snack');
  }

  function getChecksMap(dataObj) {
    return dataObj && dataObj.checks && typeof dataObj.checks === 'object' ? dataObj.checks : {};
  }

  function isChecked(dateStr, category, itemKey) {
    return !!state.data.checks[checkKey(dateStr, category, itemKey)];
  }

  function dayCompletion(dateStr) {
    const dIdx = dayIndexFromDate(dateStr);
    const works = workoutItemsForDayIndex(dIdx);
    const foods = mealItemsForDayIndex(dIdx);
    const wDone = works.filter((x) => isChecked(dateStr, 'workout', x.name)).length;
    const fDone = foods.filter((x) => isChecked(dateStr, 'nutrition', x.key)).length;
    const total = works.length + foods.length;
    return {
      dIdx,
      works,
      foods,
      wDone,
      wTotal: works.length,
      fDone,
      fTotal: foods.length,
      done: wDone + fDone,
      total,
      pct: total ? Math.round((100 * (wDone + fDone)) / total) : 0
    };
  }

  // ---------- Legacy migration (v1/v2 -> v3) ----------
  function emptyData() {
    return {
      version: 3,
      start: stamp(mondayOf(new Date())),
      checks: {},
      sessions: []
    };
  }

  function normalizeChecks(rawChecks) {
    const out = {};
    if (!rawChecks || typeof rawChecks !== 'object') return out;

    for (const [k, v] of Object.entries(rawChecks)) {
      if (!v) continue;
      const parts = k.split('|');
      if (parts.length < 3 || !validDate(parts[0])) continue;
      const dateStr = parts[0];
      const cat = parts[1];
      const rest = parts.slice(2).join('|');

      // Already v3 format
      if (cat === 'workout' || cat === 'nutrition') {
        out[checkKey(dateStr, cat, rest)] = true;
        continue;
      }

      // Legacy v1/v2 index-based format: YYYY-MM-DD|work|0 or YYYY-MM-DD|food|0
      if ((cat === 'work' || cat === 'food') && /^\d+$/.test(rest)) {
        const idx = Number(rest);
        const dIdx = dayIndexFromDate(dateStr);
        if (cat === 'work') {
          const item = workoutItemsForDayIndex(dIdx)[idx];
          if (item) out[checkKey(dateStr, 'workout', item.name)] = true;
        } else {
          const item = mealItemsForDayIndex(dIdx)[idx];
          if (item) out[checkKey(dateStr, 'nutrition', item.key)] = true;
        }
      }
    }
    return out;
  }

  function normalizeSessions(rawSessions) {
    if (!Array.isArray(rawSessions)) return [];
    const out = [];
    for (let i = 0; i < rawSessions.length; i++) {
      const s = rawSessions[i];
      if (!s || !(typeof s.exercise === 'string' && s.exercise.length > 0 && s.exercise.length <= 80) || !validDate(s.date) || !Array.isArray(s.sets) || s.sets.length !== 3) {
        continue;
      }
      const cleanSets = s.sets.map((z) => ({
        weight: Number(z.weight),
        reps: Number(z.reps)
      }));
      if (cleanSets.some((z) => !Number.isFinite(z.weight) || z.weight < 0 || z.weight > 2000 || !Number.isInteger(z.reps) || z.reps < 1 || z.reps > 1000)) {
        continue;
      }
      out.push({
        id: typeof s.id === 'string' && s.id ? s.id : `mig-${i}-${s.date}-${s.exercise}`,
        exercise: s.exercise,
        date: s.date,
        sets: cleanSets,
        notes: typeof s.notes === 'string' ? s.notes.trim().slice(0, 160) : '',
        createdAt: typeof s.createdAt === 'string' && s.createdAt ? s.createdAt : `${s.date}T12:00:00.000Z`,
        source: s.source === 'cloud' ? 'cloud' : 'local'
      });
    }
    return out;
  }

  function loadLocalData() {
    const readJson = (k) => {
      try {
        const raw = localStorage.getItem(k);
        return raw ? JSON.parse(raw) : null;
      } catch {
        return null;
      }
    };

    const v3 = readJson(STORAGE_KEY_V3);
    if (v3 && validDate(v3.start)) {
      return {
        version: 3,
        start: v3.start,
        checks: normalizeChecks(v3.checks),
        sessions: normalizeSessions(v3.sessions)
      };
    }

    const v2 = readJson(STORAGE_KEY_V2);
    if (v2 && validDate(v2.start)) {
      const migrated = {
        version: 3,
        start: v2.start,
        checks: normalizeChecks(v2.checks),
        sessions: normalizeSessions(v2.sessions)
      };
      try {
        localStorage.setItem(STORAGE_KEY_V3, JSON.stringify(migrated));
      } catch {
        // Ignore storage write error during initial load
      }
      return migrated;
    }

    const v1 = readJson(STORAGE_KEY_V1);
    if (v1 && validDate(v1.start)) {
      const migrated = {
        version: 3,
        start: v1.start,
        checks: normalizeChecks(v1.checks),
        sessions: []
      };
      try {
        localStorage.setItem(STORAGE_KEY_V3, JSON.stringify(migrated));
      } catch {
        // Ignore storage write error
      }
      return migrated;
    }

    return emptyData();
  }

  function saveLocalData(dataObj) {
    try {
      localStorage.setItem(STORAGE_KEY_V3, JSON.stringify({
        version: 3,
        start: dataObj.start,
        checks: dataObj.checks,
        sessions: dataObj.sessions
      }));
      return true;
    } catch {
      return false;
    }
  }

  function loadCloudCache(userId) {
    try {
      const raw = localStorage.getItem(CLOUD_CACHE_PREFIX + userId);
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      if (!parsed || !validDate(parsed.start)) return null;
      return {
        version: 3,
        start: parsed.start,
        checks: normalizeChecks(parsed.checks),
        sessions: normalizeSessions(parsed.sessions)
      };
    } catch {
      return null;
    }
  }

  function saveCloudCache(userId, dataObj) {
    try {
      localStorage.setItem(CLOUD_CACHE_PREFIX + userId, JSON.stringify(dataObj));
      return true;
    } catch {
      return false;
    }
  }

  // ---------- Supabase initialization ----------
  function isServiceRoleKey(key) {
    const raw = String(key || '').trim();
    if (raw.startsWith('sb_secret_')) return true;
    try {
      const parts = raw.split('.');
      if (parts.length !== 3) return false;
      const payload = JSON.parse(atob(parts[1].replace(/-/g, '+').replace(/_/g, '/')));
      return payload && payload.role === 'service_role';
    } catch {
      return false;
    }
  }

  function initSupabase() {
    const cfg = window.DAILY_FITNESS_CONFIG || {};
    const url = typeof cfg.supabaseUrl === 'string' ? cfg.supabaseUrl.trim() : '';
    const key = typeof cfg.supabaseAnonKey === 'string' ? cfg.supabaseAnonKey.trim() : '';
    if (!url || !key) return { client: null, configured: false, reason: 'missing' };
    if (isServiceRoleKey(key)) {
      console.error('Refusing to initialize Supabase with a service_role key in the browser. Use the anon/publishable key.');
      return { client: null, configured: false, reason: 'unsafe_key' };
    }
    if (!window.supabase || typeof window.supabase.createClient !== 'function') {
      return { client: null, configured: true, reason: 'offline_sdk' };
    }
    try {
      const client = window.supabase.createClient(url, key, {
        auth: {
          persistSession: true,
          autoRefreshToken: true,
          detectSessionInUrl: true
        }
      });
      return { client, configured: true, reason: 'ok' };
    } catch (err) {
      console.error('Supabase init failed:', err);
      return { client: null, configured: true, reason: 'error' };
    }
  }

  // ---------- App state ----------
  const sbInfo = initSupabase();
  const initialLocal = loadLocalData();
  const todayStr = stamp(new Date());

  const state = {
    sb: sbInfo.client,
    sbConfigured: sbInfo.configured,
    user: null,
    offlineIdentity: false,
    profileName: '',
    exerciseIds: new Map(), // exercise name -> db bigint id
    localData: initialLocal,
    data: initialLocal,
    selectedDate: todayStr,
    view: 'today',
    selectedExercise: PLAN[0].name,
    chartMetric: 'maxWeight',
    selectedChartIdx: -1,
    expandedInfo: new Set(),
    authMode: 'login',
    syncStatus: sbInfo.configured ? 'local' : 'local',
    importBannerDismissed: false,
    busy: false
  };

  function cloudId() {
    if (window.crypto?.randomUUID) return window.crypto.randomUUID();
    return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, c => {
      const r = Math.floor(Math.random() * 16); return (c === 'x' ? r : (r & 3) | 8).toString(16);
    });
  }
  const syncQueue = window.createFitnessSyncQueue(localStorage, cloudId);
  const syncingAccounts = new Set();
  function pendingCount() {
    try { return state.user ? syncQueue.count(state.user.id) : 0; } catch { return 0; }
  }
  function overlayPending(data, id) {
    try { return syncQueue.overlay(id, data); } catch { return data; }
  }
  function updateSyncControls() {
    const count = pendingCount();
    $('retrySync').classList.toggle('hidden', !count);
    $('retrySync').textContent = count ? 'Retry sync (' + count + ')' : 'Retry sync';
    $('syncBanner').classList.toggle('hidden', !count);
    $('syncBannerText').textContent = count + ' ' + (count === 1 ? 'change is' : 'changes are') +
      ' saved on this device' + (!navigator.onLine ? ' and will sync when you reconnect.' : '.');
  }

  // ---------- UI utilities ----------
  let toastTimer = null;
  function toast(message) {
    const el = $('toast');
    el.textContent = message;
    el.classList.remove('hidden');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.add('hidden'), 2600);
  }

  function setStatus(mode, text) {
    state.syncStatus = mode;
    updateSyncControls();
    const dot = $('syncDot');
    dot.className = 'dot';
    if (mode === 'cloud') dot.classList.add('cloud');
    if (mode === 'syncing') dot.classList.add('syncing');
    if (mode === 'warn') dot.classList.add('warn');
    $('savedStatus').textContent = text;
    if (state.user) {
      $('profileSyncLabel').textContent = text;
    }
  }

  function getUserDisplayName() {
    if (state.profileName) return state.profileName;
    if (!state.user) return 'Account';
    const metaName = state.user.user_metadata && state.user.user_metadata.full_name;
    if (metaName && String(metaName).trim()) return String(metaName).trim();
    return (state.user.email || 'User').split('@')[0];
  }

  function initials(name) {
    const parts = String(name || 'U').trim().split(/\s+/).filter(Boolean);
    if (!parts.length) return 'U';
    if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
    return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
  }

  function persistActive() {
    if (state.user) {
      saveCloudCache(state.user.id, state.data);
      return true;
    }
    state.localData = state.data;
    const ok = saveLocalData(state.localData);
    setStatus(ok ? 'local' : 'warn', ok ? 'Saved on this device' : 'Storage unavailable — save a backup');
    return ok;
  }

  // Custom confirm dialog
  let confirmResolver = null;
  function askConfirm(title, body, okLabel = 'Delete', isDanger = true) {
    return new Promise((resolve) => {
      confirmResolver = resolve;
      $('confirmTitle').textContent = title;
      $('confirmBody').textContent = body;
      const okBtn = $('confirmOkBtn');
      okBtn.textContent = okLabel;
      okBtn.className = isDanger ? 'danger' : 'primary';
      okBtn.style.marginTop = '0';
      $('confirmModal').classList.remove('hidden');
      okBtn.focus();
    });
  }

  function closeConfirm(result) {
    $('confirmModal').classList.add('hidden');
    if (confirmResolver) {
      const r = confirmResolver;
      confirmResolver = null;
      r(result);
    }
  }

  // ---------- Cloud data operations ----------
  function countUnimportedLocalRecords() {
    if (!state.user) return { checks: 0, sessions: 0, total: 0 };
    let checks = 0;
    for (const [k, v] of Object.entries(getChecksMap(state.localData))) {
      if (v && !state.data.checks[k]) checks++;
    }
    const existingPrints = new Set(state.data.sessions.map(sessionFingerprint));
    const sessions = state.localData.sessions.filter((s) => !existingPrints.has(sessionFingerprint(s))).length;
    return { checks, sessions, total: checks + sessions };
  }

  async function ensureExerciseIds() {
    if (!state.sb) return false;
    if (state.exerciseIds.size >= PLAN.length) return true;
    const { data, error } = await state.sb.from('exercises').select('id, name');
    if (error || !Array.isArray(data)) return false;
    state.exerciseIds.clear();
    data.forEach((row) => state.exerciseIds.set(row.name, row.id));
    return state.exerciseIds.size > 0;
  }

  async function pullCloudData(showToast = false) {
    if (!state.sb || !state.user) return;
    const owner = state.user.id;
    setStatus('syncing', 'Syncing with cloud…');
    try {
      await ensureExerciseIds();

      const [profileRes, checksRes, sessionsRes] = await Promise.all([
        state.sb.from('profiles').select('full_name, start_date, fitness_settings').eq('id', state.user.id).maybeSingle(),
        state.sb.from('daily_checks').select('check_date, category, item_key, completed').eq('user_id', state.user.id),
        state.sb
          .from('workout_sessions')
          .select('id, training_date, training_day, notes, created_at, working_sets (id, set_number, weight_kg, reps, custom_exercise_name, exercises (name))')
          .eq('user_id', state.user.id)
          .order('training_date', { ascending: true })
          .order('created_at', { ascending: true })
      ]);

      if (state.user?.id !== owner) return;
      if (checksRes.error) throw checksRes.error;
      if (sessionsRes.error) throw sessionsRes.error;

      let startDate = state.data.start || stamp(mondayOf(new Date()));
      if (profileRes.error) throw profileRes.error;
      if (profileRes.data) {
        features.receiveProfile(profileRes.data.fitness_settings);
        if (profileRes.data.full_name) state.profileName = profileRes.data.full_name;
        if (validDate(profileRes.data.start_date)) {
          startDate = stamp(mondayOf(parseDate(profileRes.data.start_date)));
        }
      }

      const checks = {};
      for (const row of checksRes.data || []) {
        if (row.completed && validDate(row.check_date)) {
          checks[checkKey(row.check_date, row.category, row.item_key)] = true;
        }
      }

      const sessions = [];
      for (const row of sessionsRes.data || []) {
        const sets = (row.working_sets || []).slice().sort((a, b) => a.set_number - b.set_number);
        if (!sets.length) continue;

        // Group sets by exercise (supports single or multi-exercise sessions cleanly)
        const byExercise = new Map();
        for (const ws of sets) {
          const exName = ws.exercises?.name || ws.custom_exercise_name;
          if (!exName) continue;
          if (!byExercise.has(exName)) byExercise.set(exName, []);
          byExercise.get(exName).push({
            weight: Number(ws.weight_kg),
            reps: Number(ws.reps)
          });
        }

        for (const [exName, exSets] of byExercise.entries()) {
          if (exSets.length !== 3) continue;
          sessions.push({
            id: row.id,
            exercise: exName,
            date: row.training_date,
            sets: exSets,
            notes: row.notes || '',
            createdAt: row.created_at || `${row.training_date}T12:00:00.000Z`,
            source: 'cloud'
          });
        }
      }

      state.data = {
        version: 3,
        start: startDate,
        checks,
        sessions
      };
      overlayPending(state.data, owner);
      saveCloudCache(owner, state.data);
      setStatus(pendingCount() ? 'warn' : 'cloud', pendingCount() ? 'Saved on device · sync pending' : 'Synced to cloud');
      render();
      if (showToast) toast('Cloud data synced');
    } catch (err) {
      console.error('Cloud sync failed:', err);
      setStatus('warn', 'Offline — showing last synced copy');
      if (showToast) toast('Could not reach cloud. Showing saved copy.');
    }
  }

  async function flushSyncQueue() {
    const owner = state.user?.id;
    if (!owner || !state.sb || state.offlineIdentity || syncingAccounts.has(owner)) return;
    if (!pendingCount()) { updateSyncControls(); return; }
    if (!navigator.onLine) { setStatus('warn', 'Saved on device · waiting for internet'); return; }
    syncingAccounts.add(owner);
    let completed = false;
    setStatus('syncing', 'Uploading saved changes…');
    try {
      const pending = syncQueue.read(owner);
      for (const [key, entry] of Object.entries(pending.checks)) {
        if (state.user?.id !== owner) return;
        const [date, category, ...parts] = key.split('|');
        const { error } = await state.sb.from('daily_checks').upsert({
          user_id: owner, check_date: date, category, item_key: parts.join('|'), completed: entry.completed
        }, { onConflict: 'user_id,check_date,category,item_key' });
        if (error) throw error;
        syncQueue.ackCheck(owner, key, entry.version);
      }
      for (const session of pending.sessions) {
        if (state.user?.id !== owner) return;
        const result = await saveSessionToCloud(session, session.setIds, owner);
        if (!result.ok) throw new Error(result.error || 'Upload failed');
        syncQueue.removeSession(owner, session.id);
        if (state.user?.id === owner) {
          const saved = state.data.sessions.find(s => s.id === session.id);
          if (saved) { saved.source = 'cloud'; saved.createdAt = result.createdAt || saved.createdAt; }
        }
      }
      completed = true;
      if (state.user?.id === owner) {
        saveCloudCache(owner, state.data);
        setStatus(pendingCount() ? 'warn' : 'cloud', pendingCount() ? 'Saved on device · sync pending' : 'Synced to cloud');
      }
    } catch (err) {
      if (state.user?.id === owner) {
        setStatus('warn', 'Saved on device · sync pending');
        toast('Sync paused. Use Retry sync when you are ready.');
      }
    } finally {
      syncingAccounts.delete(owner);
      if (state.user?.id === owner) {
        updateSyncControls();
        if (completed && pendingCount()) setTimeout(flushSyncQueue, 0);
      }
    }
  }

  async function saveSessionToCloud(sessionObj, setIds = null, owner = state.user?.id) {
    if (!state.sb || !state.user) return { ok: false, localOnly: true };
    const okIds = await ensureExerciseIds();
    if (state.user?.id !== owner) return { ok: false };
    const exerciseId = state.exerciseIds.get(sessionObj.exercise);
    const custom = features.findExercise(sessionObj.exercise)?.day === 'Custom';
    if (!custom && (!okIds || !exerciseId)) {
      return { ok: false, error: 'Exercise catalog unavailable. Did you run supabase/schema.sql?' };
    }
    const exInfo = features.findExercise(sessionObj.exercise);
    const trainingDay = exInfo && exInfo.day !== 'Custom' ? exInfo.day : SPLIT[dayIndexFromDate(sessionObj.date)];

    const row = {
      user_id: owner, training_date: sessionObj.date, training_day: trainingDay, notes: sessionObj.notes || null
    };
    const query = setIds
      ? state.sb.from('workout_sessions').upsert({ ...row, id: sessionObj.id }, { onConflict: 'id' })
      : state.sb.from('workout_sessions').insert(row);
    const { data: insertedSession, error: sErr } = await query.select('id, created_at').single();

    if (sErr || !insertedSession) {
      return { ok: false, error: sErr ? sErr.message : 'Could not save workout session.' };
    }

    const setRows = sessionObj.sets.map((z, idx) => ({
      ...(setIds ? { id: setIds[idx] } : {}),
      session_id: insertedSession.id,
      exercise_id: custom ? null : exerciseId,
      custom_exercise_name: custom ? sessionObj.exercise : null,
      set_number: idx + 1,
      weight_kg: z.weight,
      reps: z.reps
    }));

    const setsQuery = setIds
      ? state.sb.from('working_sets').upsert(setRows, { onConflict: 'id' })
      : state.sb.from('working_sets').insert(setRows);
    const { error: wsErr } = await setsQuery;
    if (wsErr) {
      // Clean up orphan session row so history remains spotless
      if (!setIds) await state.sb.from('workout_sessions').delete().eq('id', insertedSession.id);
      return { ok: false, error: wsErr.message };
    }

    return { ok: true, id: insertedSession.id, createdAt: insertedSession.created_at };
  }

  async function deleteSessionFromCloud(sessionId) {
    if (!state.sb || !state.user) return true;
    const { error } = await state.sb
      .from('workout_sessions')
      .delete()
      .eq('id', sessionId)
      .eq('user_id', state.user.id);
    if (error) {
      console.error('Failed to delete cloud session:', error);
      return false;
    }
    return true;
  }

  async function importRecordsToCloud(sourceData) {
    if (!state.sb || !state.user) return;
    setStatus('syncing', 'Importing records to cloud…');

    let importedChecks = 0;
    let importedSessions = 0;

    try {
      await ensureExerciseIds();

      // 1. Batch upsert missing checks
      const checkRows = [];
      for (const [k, v] of Object.entries(getChecksMap(sourceData))) {
        if (!v || state.data.checks[k]) continue;
        const parts = k.split('|');
        if (parts.length < 3) continue;
        checkRows.push({
          user_id: state.user.id,
          check_date: parts[0],
          category: parts[1],
          item_key: parts.slice(2).join('|'),
          completed: true
        });
      }

      if (checkRows.length) {
        const chunkSize = 200;
        for (let i = 0; i < checkRows.length; i += chunkSize) {
          const { error } = await state.sb
            .from('daily_checks')
            .upsert(checkRows.slice(i, i + chunkSize), { onConflict: 'user_id,check_date,category,item_key' });
          if (error) throw error;
        }
        importedChecks = checkRows.length;
      }

      // 2. Insert missing workout sessions (fingerprint deduplication)
      const existingPrints = new Set(state.data.sessions.map(sessionFingerprint));
      const toUpload = (sourceData.sessions || []).filter((s) => !existingPrints.has(sessionFingerprint(s)));

      for (const s of toUpload) {
        const res = await saveSessionToCloud(s);
        if (res.ok) {
          importedSessions++;
          existingPrints.add(sessionFingerprint(s));
        }
      }

      await pullCloudData(false);
      state.importBannerDismissed = true;
      render();
      toast(`Imported ${importedSessions} sessions & ${importedChecks} checkmarks`);
    } catch (err) {
      console.error('Import failed:', err);
      setStatus('warn', 'Import incomplete — try again online');
      toast('Could not finish importing. Please try again.');
    }
  }

  // ---------- Rendering ----------
  function renderHeaderAndAccount() {
    const label = $('accountLabel');
    const avatar = $('accountAvatar');
    if (state.user) {
      const displayName = getUserDisplayName();
      label.textContent = displayName.split(' ')[0];
      avatar.textContent = initials(displayName);
      $('profileAvatar').textContent = initials(displayName);
      $('profileName').textContent = displayName;
      $('profileEmail').textContent = state.user.email || '';
    } else {
      label.textContent = state.sbConfigured ? 'Log in' : 'Local';
      avatar.innerHTML = '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="8" r="4"/><path d="M5 20c1.2-3.8 4-5.5 7-5.5s5.8 1.7 7 5.5"/></svg>';
    }

    features.renderIdentity?.();

    // Import banner when signed in & unimported local records exist
    const unimported = countUnimportedLocalRecords();
    const banner = $('importBanner');
    if (state.user && unimported.total > 0 && !state.importBannerDismissed) {
      banner.classList.remove('hidden');
      $('importBannerTitle').textContent = `${unimported.total} local record${unimported.total === 1 ? '' : 's'} found on this device`;
      $('importBannerText').textContent = `${unimported.sessions} workout session${unimported.sessions === 1 ? '' : 's'} and ${unimported.checks} checkmark${unimported.checks === 1 ? '' : 's'} can be copied into your account.`;
    } else {
      banner.classList.add('hidden');
    }

    // Profile modal local box
    const localBox = $('profileLocalBox');
    if (state.user && unimported.total > 0) {
      localBox.classList.remove('hidden');
      $('profileLocalTitle').textContent = `${unimported.total} local record${unimported.total === 1 ? '' : 's'} available`;
    } else {
      localBox.classList.add('hidden');
    }
  }

  function renderHeroAndCalendar() {
    const selected = parseDate(state.selectedDate);
    const comp = dayCompletion(state.selectedDate);
    const isToday = state.selectedDate === stamp(new Date());

    $('heroEyebrow').textContent = isToday ? 'Daily check-in · Today' : 'Daily check-in';
    $('heroTitle').textContent = selected.toLocaleDateString(undefined, { weekday: 'long', month: 'short', day: 'numeric' });
    $('heroSub').textContent = comp.wTotal === 0
      ? 'Rest & recovery day'
      : `${features.dayLabel(comp.dIdx)} · Training day (3 sets × 12–15)`;

    $('heroWorkPill').textContent = !comp.wTotal ? 'Rest day' : `Workout ${comp.wDone} / ${comp.wTotal}`;
    $('heroFoodPill').textContent = `Nutrition ${comp.fDone} / ${comp.fTotal}`;

    $('percent').textContent = `${comp.pct}%`;
    $('ringBar').style.strokeDashoffset = String(RING_CIRCUMFERENCE * (1 - comp.pct / 100));

    // Week metadata (works before week 1 and well past week 12)
    const weekStart = mondayOf(selected);
    const weekEnd = addDays(weekStart, 6);
    const startMonday = mondayOf(parseDate(state.data.start));
    const weekDiff = Math.floor(diffDays(startMonday, weekStart) / 7);
    $('weekLabel').textContent = weekDiff >= 0 ? `Week ${weekDiff + 1}` : 'Earlier week';
    const rangeFmt = (d) => d.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
    $('weekRange').textContent = `${rangeFmt(weekStart)} – ${rangeFmt(weekEnd)}`;
    $('jumpDate').value = state.selectedDate;

    // 7-day strip
    const daysEl = $('days');
    daysEl.replaceChildren();
    const realToday = stamp(new Date());
    for (let i = 0; i < 7; i++) {
      const dt = addDays(weekStart, i);
      const ds = stamp(dt);
      const c = dayCompletion(ds);
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'day';
      if (ds === state.selectedDate) btn.classList.add('active');
      if (ds === realToday) btn.classList.add('is-today');
      if (!c.wTotal) btn.classList.add('rest-day');
      if (c.done === c.total && c.total > 0) btn.classList.add('full');
      else if (c.done > 0) btn.classList.add('partial');
      btn.setAttribute('aria-pressed', String(ds === state.selectedDate));
      btn.setAttribute('aria-label', `${dt.toLocaleDateString(undefined, { weekday: 'long', month: 'short', day: 'numeric' })}, ${features.dayLabel(i)}, ${c.pct}% done`);

      const wd = document.createElement('span');
      wd.textContent = DAY_SHORT[i];
      const num = document.createElement('b');
      num.textContent = String(dt.getDate());
      const sp = document.createElement('em');
      sp.textContent = features.dayLabel(i).split(' ')[0];
      const dot = document.createElement('i');

      btn.append(wd, num, sp, dot);
      btn.onclick = () => selectDate(ds);
      daysEl.append(btn);
    }
  }

  function renderNav() {
    const pageNames = {today:'Overview',work:'Workout',food:'Nutrition',progress:'Progress',rank:'Leaderboard',coach:'AI Coach',profile:'Profile',session:'Workout session'};
    $('workspacePage').textContent = pageNames[state.view] || 'Overview';
    $('mobileWorkspacePage').textContent = pageNames[state.view] || 'Overview';
    document.documentElement.dataset.page = state.view;
    document.querySelectorAll('[data-view]').forEach((btn) => {
      const active = btn.dataset.view === state.view || (state.view === 'session' && btn.dataset.view === 'work');
      btn.classList.toggle('active', active);
      btn.setAttribute('aria-pressed', String(active));
    });

    const showDashboard = !['profile', 'coach', 'rank', 'session'].includes(state.view);
    $('dashboardHero').classList.toggle('hidden', state.view !== 'today');
    $('dashboardCalendar').classList.toggle('hidden', !showDashboard);
    $('sessionView').classList.toggle('hidden', state.view !== 'session');
    $('todayView').classList.toggle('hidden', state.view !== 'today');
    $('workoutView').classList.toggle('hidden', state.view !== 'work');
    $('nutritionView').classList.toggle('hidden', state.view !== 'food');
    $('progressView').classList.toggle('hidden', state.view !== 'progress');
    for (const name of ['profile', 'rank', 'coach']) $(name + 'View').classList.toggle('hidden', state.view !== name);
  }

  function toggleCheck(dateStr, category, itemKey, checked) {
    const k = checkKey(dateStr, category, itemKey);
    if (checked) state.data.checks[k] = true;
    else delete state.data.checks[k];

    persistActive();
    render();

    const comp = dayCompletion(dateStr);
    if (checked && category === 'workout') features.restPrompt();
    if (checked && category === 'workout' && comp.wTotal > 0 && comp.wDone === comp.wTotal) {
      toast('Workout checklist complete! 💪');
    } else if (checked && category === 'nutrition' && comp.fDone === comp.fTotal) {
      toast('Nutrition checklist complete!');
    }

    if (state.user) {
      try {
        syncQueue.putCheck(state.user.id, k, checked);
        setStatus('warn', 'Saved on device · sync pending');
        flushSyncQueue();
      } catch { toast('Could not queue this change. Export a backup.'); }
    }
  }

  function createWorkoutCard(ex, dateStr, showInfoToggle) {
    const done = isChecked(dateStr, 'workout', ex.name);
    const card = document.createElement('div');
    card.className = 'item-card' + (done ? ' done' : '');

    const main = document.createElement('div');
    main.className = 'item-main';

    const label = document.createElement('label');
    label.className = 'item-check';
    const box = document.createElement('input');
    box.type = 'checkbox';
    box.checked = done;
    box.onchange = () => toggleCheck(dateStr, 'workout', ex.name, box.checked);

    const text = document.createElement('span');
    text.className = 'text';
    const title = document.createElement('b');
    title.textContent = ex.name;
    const sub = document.createElement('small');
    sub.textContent = `${ex.muscle} · ${ex.target} reps`;
    text.append(title, sub);
    const last = state.data.sessions.filter(s => s.exercise === ex.name).sort((a,b) => b.date.localeCompare(a.date) || String(b.createdAt).localeCompare(String(a.createdAt)))[0];
    if (last) {
      const hint = document.createElement('small'); hint.className = 'lift-hint';
      hint.textContent = 'Last: ' + formatWeight(last.sets[0].weight) + ' kg × ' + last.sets.map(z => z.reps).join('/');
      text.append(hint);
    }
    label.append(box, text);

    const side = document.createElement('div');
    side.className = 'item-side';

    const tag = document.createElement('span');
    tag.className = 'tag';
    tag.textContent = ex.target;
    side.append(tag);

    if (showInfoToggle) {
      const infoBtn = document.createElement('button');
      infoBtn.type = 'button';
      infoBtn.className = 'mini-btn info-btn';
      infoBtn.textContent = state.expandedInfo.has(ex.name) ? 'Hide' : 'Tip';
      infoBtn.setAttribute('aria-expanded', String(state.expandedInfo.has(ex.name)));
      infoBtn.onclick = () => {
        if (state.expandedInfo.has(ex.name)) state.expandedInfo.delete(ex.name);
        else state.expandedInfo.add(ex.name);
        renderWorkoutView();
      };
      side.append(infoBtn);
    }

    const logBtn = document.createElement('button');
    logBtn.type = 'button';
    logBtn.className = 'mini-btn';
    logBtn.textContent = 'Log';
    logBtn.setAttribute('aria-label', `Log weights for ${ex.name}`);
    logBtn.onclick = () => {
      state.selectedExercise = ex.name;
      state.view = 'progress';
      state.selectedChartIdx = -1;
      $('logDate').value = state.selectedDate;
      render();
      loadProgressForm();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    };
    side.append(logBtn);

    main.append(label, side);
    card.append(main);

    if (showInfoToggle && state.expandedInfo.has(ex.name)) {
      const detail = document.createElement('div');
      detail.className = 'item-detail';
      const cueLine = document.createElement('div');
      const cueStrong = document.createElement('strong');
      cueStrong.textContent = 'Form tip: ';
      cueLine.append(cueStrong, document.createTextNode(ex.cue));
      const altLine = document.createElement('div');
      const altStrong = document.createElement('strong');
      altStrong.textContent = 'Alternative: ';
      altLine.append(altStrong, document.createTextNode(ex.alt));
      detail.append(cueLine, altLine);
      card.append(detail);
    }

    return card;
  }

  function createMealCard(meal, dateStr) {
    const done = isChecked(dateStr, 'nutrition', meal.key);
    const card = document.createElement('div');
    card.className = 'item-card' + (done ? ' done' : '');

    const main = document.createElement('div');
    main.className = 'item-main';

    const label = document.createElement('label');
    label.className = 'item-check';
    const box = document.createElement('input');
    box.type = 'checkbox';
    box.checked = done;
    box.onchange = () => toggleCheck(dateStr, 'nutrition', meal.key, box.checked);

    const text = document.createElement('span');
    text.className = 'text';
    const title = document.createElement('b');
    title.textContent = meal.title;
    const sub = document.createElement('small');
    sub.textContent = meal.desc;
    text.append(title, sub);
    label.append(box, text);

    main.append(label);
    card.append(main);
    return card;
  }

  function createRestDayEmpty() {
    const el = document.createElement('div');
    el.className = 'empty';
    const strong = document.createElement('strong');
    strong.textContent = 'Rest day';
    const p = document.createTextNode('No lifting scheduled today. Light walk, stretching, good food, and sleep.');
    el.append(strong, p);
    return el;
  }

  function setBadge(el, done, total) {
    el.textContent = total === 0 ? 'Rest day' : `${done} / ${total} done`;
    el.classList.toggle('all-done', total > 0 && done === total);
  }

  function renderTodayView() {
    const comp = dayCompletion(state.selectedDate);
    $('todayWorkTitle').textContent = !comp.wTotal ? 'Rest day' : `${features.dayLabel(comp.dIdx)} workout`;
    $('todayWorkSub').textContent = comp.wTotal === 0
      ? 'Recover before your next training day.'
      : 'Tick each exercise after 3 sets × 12–15 reps.';
    setBadge($('todayWorkBadge'), comp.wDone, comp.wTotal);

    const workList = $('todayWorkList');
    workList.replaceChildren();
    if (!comp.works.length) {
      workList.append(createRestDayEmpty());
    } else {
      comp.works.forEach((ex) => workList.append(createWorkoutCard(ex, state.selectedDate, false)));
    }

    const actionEl = $('todayWorkAction');
    actionEl.replaceChildren();
    if (comp.works.length) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'quiet';
      btn.textContent = 'Log weights for this workout →';
      btn.onclick = () => {
        state.selectedExercise = comp.works[0].name;
        state.view = 'progress';
        state.selectedChartIdx = -1;
        $('logDate').value = state.selectedDate;
        render();
        loadProgressForm();
      };
      actionEl.append(btn);
    }

    setBadge($('todayFoodBadge'), comp.fDone, comp.fTotal);
    $('todayFoodSub').textContent = comp.wTotal === 0
      ? 'Focus on regular meals and recovery.'
      : 'Tick each meal or habit as you complete it.';
    const foodList = $('todayFoodList');
    foodList.replaceChildren();
    comp.foods.forEach((m) => foodList.append(createMealCard(m, state.selectedDate)));

    $('todayNote').textContent = comp.wTotal === 0
      ? 'Recovery matters as much as training. Keep protein and water steady on rest days.'
      : 'Checklist ticks and weight logs are stored separately. Tap "Log" next to any exercise to record your 3 working sets.';
  }

  function renderWorkoutView() {
    const comp = dayCompletion(state.selectedDate);
    const weekStart = mondayOf(parseDate(state.selectedDate));
    features.focusBadges(comp.dIdx);
    features.drawDayEditor(comp.dIdx, state.selectedDate);
    const grid = $('scheduleGrid');
    grid.replaceChildren();
    for (let i = 0; i < 7; i++) {
      const pill = document.createElement('button');
      pill.type = 'button';
      pill.className = 'split-pill' + (i === comp.dIdx ? ' active' : '');
      const daySpan = document.createElement('span');
      daySpan.textContent = DAY_SHORT[i];
      const nameStrong = document.createElement('strong');
      nameStrong.textContent = features.dayLabel(i);
      pill.append(daySpan, nameStrong);
      pill.onclick = () => selectDate(stamp(addDays(weekStart, i)));
      grid.append(pill);
    }

    $('workSectionTitle').textContent = comp.wTotal === 0 ? 'Rest day' : `${features.dayLabel(comp.dIdx)} workout`;
    $('workSectionSub').textContent = comp.wTotal === 0
      ? 'No lifting scheduled today.'
      : `${comp.works.length} exercises · 3 sets × 12–15 reps each`;
    setBadge($('workBadge'), comp.wDone, comp.wTotal);
    $('workProgressFill').style.width = comp.wTotal ? `${Math.round((100 * comp.wDone) / comp.wTotal)}%` : '0%';

    const list = $('workList');
    list.replaceChildren();
    if (!comp.works.length) {
      list.append(createRestDayEmpty());
    } else {
      comp.works.forEach((ex) => list.append(createWorkoutCard(ex, state.selectedDate, true)));
    }

    $('workNote').textContent = comp.wTotal === 0
      ? 'Rest and recover before your next training day.'
      : 'Tap "Tip" on any exercise for a quick form cue and alternative, or "Log" to enter weights and reps.';
  }

  function renderNutritionView() {
    const comp = dayCompletion(state.selectedDate);
    setBadge($('foodBadge'), comp.fDone, comp.fTotal);
    $('foodSectionSub').textContent = comp.wTotal === 0
      ? 'Rest day nutrition.'
      : 'Tick each item as you complete it.';
    $('foodProgressFill').style.width = comp.fTotal ? `${Math.round((100 * comp.fDone) / comp.fTotal)}%` : '0%';

    const list = $('foodList');
    list.replaceChildren();
    comp.foods.forEach((m) => list.append(createMealCard(m, state.selectedDate)));

    $('foodNote').textContent = comp.wTotal === 0
      ? 'Focus on protein, water, and regular meals on rest days.'
      : 'Adjust portions to your needs and preferences. Keep hydration and regular meals consistent.';
  }

  // ---------- Progression ----------
  function fillExerciseSelect() {
    const sel = $('exerciseSelect');
    const catalog = features.catalog();
    const signature = catalog.map(x => x.name).join('|');
    if (sel.dataset.catalog !== signature) {
      sel.replaceChildren();
      for (const dayName of [...SPLIT.slice(0, 6), 'Custom']) {
        const group = document.createElement('optgroup'); group.label = dayName;
        for (const ex of catalog.filter(x => x.day === dayName)) {
          const opt = document.createElement('option'); opt.value = ex.name; opt.textContent = ex.name; group.append(opt);
        }
        if (group.children.length) sel.append(group);
      }
      sel.dataset.catalog = signature;
    }
    sel.value = state.selectedExercise;
  }

  function sessionsForSelected() {
    return state.data.sessions
      .filter((s) => s.exercise === state.selectedExercise)
      .sort((a, b) => {
        const cmp = a.date.localeCompare(b.date);
        if (cmp !== 0) return cmp;
        return String(a.createdAt || '').localeCompare(String(b.createdAt || ''));
      });
  }

  function sessionMaxWeight(s) {
    return Math.max(...s.sets.map((z) => Number(z.weight)));
  }

  function sessionVolume(s) {
    return Math.round(s.sets.reduce((acc, z) => acc + Number(z.weight) * Number(z.reps), 0));
  }

  function computePersonalBest(history) {
    if (!history.length) return null;
    let best = null;
    for (const s of history) {
      const maxW = sessionMaxWeight(s);
      const maxRepAtBest = Math.max(...s.sets.filter((z) => z.weight === maxW).map((z) => z.reps));
      const vol = sessionVolume(s);
      if (
        !best ||
        maxW > best.weight ||
        (maxW === best.weight && maxRepAtBest > best.reps) ||
        (maxW === best.weight && maxRepAtBest === best.reps && vol > best.volume)
      ) {
        best = { weight: maxW, reps: maxRepAtBest, date: s.date, volume: vol, id: s.id };
      }
    }
    return best;
  }

  function computeSuggestion(history) {
    if (!history.length) {
      return {
        kind: 'neutral',
        text: 'Start with a comfortable weight you can control. Use 0 kg for bodyweight, and for dumbbells enter the weight per hand.'
      };
    }
    const last = history[history.length - 1];
    const all15 = last.sets.every((z) => z.reps >= 15);
    const all12 = last.sets.every((z) => z.reps >= 12);
    const sameWeight = last.sets.every((z) => z.weight === last.sets[0].weight);

    if (all15) {
      const topW = sessionMaxWeight(last);
      const inc = topW === 0 ? 'a small added load' : topW < 20 ? '+1 to +2.5 kg' : '+2.5 kg';
      return {
        kind: 'ready',
        text: sameWeight
          ? `Ready to progress! All 3 sets hit 15+ reps at ${formatWeight(last.sets[0].weight)} kg — try increasing slightly (${inc}) next time while keeping clean form.`
          : `Ready to progress! All 3 sets hit 15+ reps — try increasing slightly (${inc}) next time while keeping clean form.`
      };
    }
    if (all12) {
      return {
        kind: 'neutral',
        text: 'Great rep zone (12–15)! Keep this weight and add 1 clean rep per set until all 3 sets reach 15 reps comfortably.'
      };
    }
    return {
      kind: 'build',
      text: 'Focus on smooth control at this weight until all 3 sets comfortably reach 12+ clean reps.'
    };
  }

  function loadProgressForm() {
    fillExerciseSelect();
    if (!validDate($('logDate').value)) $('logDate').value = state.selectedDate;

    const history = sessionsForSelected();
    const last = history[history.length - 1];
    const box = $('setsInputs');
    box.replaceChildren();

    for (let i = 0; i < 3; i++) {
      const row = document.createElement('div');
      row.className = 'setrow';

      const num = document.createElement('span');
      num.className = 'setno';
      num.textContent = `Set ${i + 1}`;
      row.append(num);

      const wLabel = document.createElement('label');
      wLabel.className = 'field';
      wLabel.textContent = 'Weight (kg)';
      const wInput = document.createElement('input');
      wInput.type = 'number';
      wInput.inputMode = 'decimal';
      wInput.min = '0';
      wInput.max = '2000';
      wInput.step = 'any';
      wInput.placeholder = '0';
      wInput.value = last ? String(last.sets[i].weight) : '';
      wInput.dataset.kind = 'weight';
      wInput.required = true;
      wLabel.append(wInput);

      const rLabel = document.createElement('label');
      rLabel.className = 'field';
      rLabel.textContent = 'Reps';
      const rInput = document.createElement('input');
      rInput.type = 'number';
      rInput.inputMode = 'numeric';
      rInput.min = '1';
      rInput.max = '1000';
      rInput.step = '1';
      rInput.placeholder = '12';
      rInput.value = '12';
      rInput.dataset.kind = 'reps';
      rInput.required = true;
      rLabel.append(rInput);

      row.append(wLabel, rLabel);
      box.append(row);
    }

    renderProgressStatsAndHistory();
  }

  function renderProgressStatsAndHistory() {
    fillExerciseSelect();
    const history = sessionsForSelected();
    const exInfo = features.findExercise(state.selectedExercise);
    const pb = computePersonalBest(history);
    const last = history[history.length - 1];

    $('sessionCount').textContent = String(history.length);
    $('exerciseMuscle').textContent = exInfo ? `${exInfo.muscle} · 3 × 12–15` : 'Target: 3 × 12–15';

    if (pb) {
      $('pbWeight').textContent = `${formatWeight(pb.weight)} kg`;
      $('pbMeta').textContent = `${pb.reps} reps · ${formatCompactDate(pb.date)}`;
    } else {
      $('pbWeight').textContent = '—';
      $('pbMeta').textContent = 'No records yet';
    }

    if (last) {
      $('prevWeight').textContent = `${formatWeight(sessionMaxWeight(last))} kg`;
      $('prevMeta').textContent = `${formatCompactDate(last.date)} · ${last.sets.map((z) => `${formatWeight(z.weight)}×${z.reps}`).join(' / ')}`;
    } else {
      $('prevWeight').textContent = '—';
      $('prevMeta').textContent = 'First time logging';
    }

    const sug = computeSuggestion(history);
    const sugEl = $('suggestion');
    sugEl.className = 'suggestion' + (sug.kind === 'ready' ? ' ready' : sug.kind === 'build' ? ' build' : '');
    sugEl.textContent = sug.text;

    $('historySub').textContent = `${history.length} saved session${history.length === 1 ? '' : 's'} for ${state.selectedExercise}`;

    // Chart metric toggles
    document.querySelectorAll('[data-metric]').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.metric === state.chartMetric);
    });

    renderChart(history);
    renderHistoryCards(history, pb);
  }

  function renderChart(history) {
    const svg = $('plot');
    const emptyEl = $('chartEmpty');
    const readout = $('chartReadout');
    svg.replaceChildren();

    if (!history.length) {
      svg.classList.add('hidden');
      emptyEl.classList.remove('hidden');
      readout.textContent = '';
      return;
    }

    svg.classList.remove('hidden');
    emptyEl.classList.add('hidden');

    const ns = 'http://www.w3.org/2000/svg';
    const el = (tag, attrs) => {
      const node = document.createElementNS(ns, tag);
      for (const [k, v] of Object.entries(attrs)) node.setAttribute(k, String(v));
      return node;
    };

    const metric = state.chartMetric;
    const vals = history.map((s) => (metric === 'volume' ? sessionVolume(s) : sessionMaxWeight(s)));
    const rawMin = Math.min(...vals);
    const rawMax = Math.max(...vals);
    const min = rawMin === rawMax ? Math.max(0, Math.floor(rawMin - (metric === 'volume' ? 50 : 2))) : Math.max(0, rawMin * 0.9);
    const max = rawMin === rawMax ? rawMax + (metric === 'volume' ? 50 : 2) : rawMax * 1.08;
    const span = Math.max(max - min, 1);

    const W = 560;
    const H = 190;
    const padL = 46;
    const padR = 20;
    const padT = 18;
    const padB = 30;
    const plotW = W - padL - padR;
    const plotH = H - padT - padB;

    const xAt = (i) => (history.length === 1 ? padL + plotW / 2 : padL + (i * plotW) / (history.length - 1));
    const yAt = (v) => padT + plotH - ((v - min) / span) * plotH;

    // Gradient fill
    const defs = el('defs', {});
    const grad = el('linearGradient', { id: 'dfAreaGrad', x1: '0', y1: '0', x2: '0', y2: '1' });
    grad.append(el('stop', { offset: '0%', 'stop-color': '#315a40', 'stop-opacity': '0.26' }));
    grad.append(el('stop', { offset: '100%', 'stop-color': '#d9f29c', 'stop-opacity': '0.02' }));
    defs.append(grad);
    svg.append(defs);

    // Y gridlines & labels
    const ticks = 4;
    for (let i = 0; i <= ticks; i++) {
      const tVal = min + (span * i) / ticks;
      const y = yAt(tVal);
      svg.append(el('line', {
        x1: padL,
        y1: y,
        x2: W - padR,
        y2: y,
        stroke: '#e3e8dc',
        'stroke-width': 1
      }));
      const txt = el('text', {
        x: padL - 8,
        y: y + 4,
        'text-anchor': 'end',
        fill: '#6b7b6f',
        'font-size': 11,
        'font-weight': 600
      });
      txt.textContent = metric === 'volume' ? String(Math.round(tVal)) : formatWeight(Math.round(tVal * 10) / 10);
      svg.append(txt);
    }

    const pts = vals.map((v, i) => [xAt(i), yAt(v)]);

    if (pts.length > 1) {
      const areaD = [
        `M ${pts[0][0]} ${padT + plotH}`,
        ...pts.map((p) => `L ${p[0]} ${p[1]}`),
        `L ${pts[pts.length - 1][0]} ${padT + plotH}`,
        'Z'
      ].join(' ');
      svg.append(el('path', { d: areaD, fill: 'url(#dfAreaGrad)' }));

      svg.append(el('polyline', {
        points: pts.map((p) => p.join(',')).join(' '),
        fill: 'none',
        stroke: '#23483b',
        'stroke-width': 3,
        'stroke-linecap': 'round',
        'stroke-linejoin': 'round'
      }));
    }

    // X labels (first, middle, last)
    const xIndexes = new Set([0, history.length - 1]);
    if (history.length >= 4) xIndexes.add(Math.floor((history.length - 1) / 2));
    xIndexes.forEach((idx) => {
      const label = el('text', {
        x: xAt(idx),
        y: H - 8,
        'text-anchor': idx === 0 && history.length > 1 ? 'start' : idx === history.length - 1 && history.length > 1 ? 'end' : 'middle',
        fill: '#6b7b6f',
        'font-size': 11,
        'font-weight': 600
      });
      label.textContent = formatCompactDate(history[idx].date);
      svg.append(label);
    });

    const activeIdx = state.selectedChartIdx >= 0 && state.selectedChartIdx < history.length
      ? state.selectedChartIdx
      : history.length - 1;

    const updateReadout = (idx) => {
      const s = history[idx];
      const setsText = s.sets.map((z) => `${formatWeight(z.weight)}×${z.reps}`).join(' / ');
      readout.textContent = metric === 'volume'
        ? `${formatShortDate(s.date)} · ${sessionVolume(s)} kg volume · ${setsText}`
        : `${formatShortDate(s.date)} · Max ${formatWeight(sessionMaxWeight(s))} kg · ${setsText}`;
    };
    updateReadout(activeIdx);

    pts.forEach((p, idx) => {
      const isSelected = idx === activeIdx;
      const hit = el('circle', {
        cx: p[0],
        cy: p[1],
        r: 13,
        fill: 'transparent',
        style: 'cursor:pointer'
      });
      const dot = el('circle', {
        cx: p[0],
        cy: p[1],
        r: isSelected ? 6.5 : 4.5,
        fill: isSelected ? '#d9f29c' : '#23483b',
        stroke: '#23483b',
        'stroke-width': isSelected ? 2.5 : 1.5,
        style: 'cursor:pointer'
      });
      const selectPoint = () => {
        state.selectedChartIdx = idx;
        renderChart(history);
      };
      hit.addEventListener('click', selectPoint);
      dot.addEventListener('click', selectPoint);
      svg.append(dot, hit);
    });
  }

  function renderHistoryCards(history, pb) {
    const list = $('historyList');
    list.replaceChildren();

    if (!history.length) {
      const empty = document.createElement('div');
      empty.className = 'empty';
      const strong = document.createElement('strong');
      strong.textContent = 'No sessions logged yet';
      empty.append(strong, document.createTextNode('Enter your three working sets above and tap "Save new session".'));
      list.append(empty);
      return;
    }

    const pbMax = pb ? pb.weight : -1;

    for (const s of [...history].reverse()) {
      const maxW = sessionMaxWeight(s);
      const vol = sessionVolume(s);
      const isPb = pb && s.id === pb.id && maxW === pbMax;

      const card = document.createElement('article');
      card.className = 'history-card' + (isPb ? ' is-pb' : '');

      const top = document.createElement('div');
      top.className = 'history-top';

      const left = document.createElement('div');
      const dateRow = document.createElement('div');
      dateRow.className = 'history-date';
      const strong = document.createElement('strong');
      strong.textContent = formatShortDate(s.date);
      dateRow.append(strong);
      if (isPb) {
        const pbTag = document.createElement('span');
        pbTag.className = 'pb-badge';
        pbTag.textContent = 'PB';
        dateRow.append(pbTag);
      }
      const meta = document.createElement('div');
      meta.className = 'history-meta';
      meta.textContent = `Top weight: ${formatWeight(maxW)} kg · Volume: ${vol} kg`;
      left.append(dateRow, meta);

      const delBtn = document.createElement('button');
      delBtn.type = 'button';
      delBtn.className = 'icon-delete';
      delBtn.textContent = 'Delete';
      delBtn.setAttribute('aria-label', `Delete session from ${formatShortDate(s.date)}`);
      delBtn.onclick = async () => {
        const confirmed = await askConfirm(
          'Delete this session?',
          `Remove ${s.exercise} on ${formatShortDate(s.date)} (${s.sets.map((z) => `${formatWeight(z.weight)}×${z.reps}`).join(' / ')}) from your history?`,
          'Delete',
          true
        );
        if (!confirmed) return;
        await handleDeleteSession(s);
      };

      top.append(left, delBtn);
      card.append(top);

      const pills = document.createElement('div');
      pills.className = 'set-pills';
      s.sets.forEach((z, idx) => {
        const pill = document.createElement('div');
        pill.className = 'set-pill';
        const lbl = document.createElement('span');
        lbl.textContent = `Set ${idx + 1}`;
        const val = document.createElement('strong');
        val.textContent = `${formatWeight(z.weight)} kg × ${z.reps}`;
        pill.append(lbl, val);
        pills.append(pill);
      });
      card.append(pills);

      if (s.notes) {
        const note = document.createElement('p');
        note.className = 'history-note';
        note.textContent = s.notes;
        card.append(note);
      }

      list.append(card);
    }
  }

  async function recordSession(exercise, date, sets, notes = '') {
    const previous = state.data.sessions.filter(s => s.exercise === exercise && s.date <= date);
    const best = previous.length ? Math.max(...previous.flatMap(s => s.sets.map(z => z.weight))) : null;
    const newBest = best !== null && Math.max(...sets.map(z => z.weight)) > best;
    const owner = state.user?.id;
    const session = { id: owner ? cloudId() : uid(), exercise, date, sets, notes,
      createdAt: new Date().toISOString(), source: owner ? 'pending' : 'local' };
    if (owner) {
      try { syncQueue.putSession(owner, session); }
      catch { toast('Device storage is unavailable. Session was not saved.'); return false; }
      state.data.sessions.push(session);
      saveCloudCache(owner, state.data);
      setStatus('warn', 'Saved on device · sync pending');
      toast('Session saved on device');
      flushSyncQueue();
    } else {
      state.data.sessions.push(session);
      if (!persistActive()) { state.data.sessions.pop(); toast('Storage unavailable. Export a backup.'); return false; }
      toast('New session added to history');
    }
    if (newBest) features.celebrate();
    return true;
  }

  async function handleSaveSession() {
    if (state.busy) return;
    const date = $('logDate').value;
    if (!validDate(date)) {
      toast('Choose a valid date');
      return;
    }

    const rawSets = [...$('setsInputs').querySelectorAll('.setrow')].map((row) => ({
      weight: row.querySelector('[data-kind="weight"]').value.trim(),
      reps: row.querySelector('[data-kind="reps"]').value.trim()
    }));

    const invalid = rawSets.some((s) => {
      if (s.weight === '' || s.reps === '') return true;
      const w = Number(s.weight);
      const r = Number(s.reps);
      return !Number.isFinite(w) || w < 0 || w > 2000 || !Number.isInteger(r) || r < 1 || r > 1000;
    });

    if (invalid) {
      toast('Enter valid weight and reps for all 3 sets');
      return;
    }

    const btn = $('saveSessionBtn');
    btn.disabled = true;
    btn.textContent = 'Saving…';
    state.busy = true;
    try {
      const saved = await recordSession(state.selectedExercise, date,
        rawSets.map(s => ({ weight: Number(s.weight), reps: Number(s.reps) })), $('sessionNote').value.trim().slice(0, 160));
      if (!saved) return;
      $('sessionNote').value = '';
      state.selectedChartIdx = -1;
      renderProgressStatsAndHistory(); features.renderOverview();
    } finally {
      state.busy = false; btn.disabled = false; btn.textContent = 'Save new session';
    }
  }

  async function handleDeleteSession(sessionObj) {
    if (state.user && sessionObj.source === 'pending') {
      if (syncingAccounts.has(state.user.id)) { toast('Wait for the current sync to finish.'); return; }
      try { syncQueue.removeSession(state.user.id, sessionObj.id); }
      catch { toast('Could not remove the pending session.'); return; }
      updateSyncControls();
    }
    if (state.user && state.sb && sessionObj.source === 'cloud') {
      setStatus('syncing', 'Deleting from cloud…');
      const ok = await deleteSessionFromCloud(sessionObj.id);
      if (!ok) {
        setStatus('warn', 'Could not delete from cloud');
        toast('Could not delete right now. Check connection.');
        return;
      }
      setStatus('cloud', 'Synced to cloud');
    }

    state.data.sessions = state.data.sessions.filter((s) => s.id !== sessionObj.id);
    if (!state.user) {
      persistActive();
    } else {
      saveCloudCache(state.user.id, state.data);
    }
    state.selectedChartIdx = -1;
    renderProgressStatsAndHistory(); features.renderOverview();
    toast('Session deleted');
  }

  function selectDate(ds) {
    if (!validDate(ds)) return;
    state.selectedDate = ds;
    if (state.view === 'progress') {
      $('logDate').value = ds;
    }
    render();
  }

  function render() {
    renderHeaderAndAccount();
    renderHeroAndCalendar();
    renderNav();
    features.renderPremium();
    if (state.view === 'today') renderTodayView();
    if (state.view === 'work') renderWorkoutView();
    if (state.view === 'food') renderNutritionView();
    if (state.view === 'progress') { renderProgressStatsAndHistory(); features.renderOverview(); }
    features.gymRender();
    if (state.view === 'session') features.renderSession();
  }

  // ---------- Auth Modal ----------
  function setAuthMode(mode) {
    state.authMode = mode;
    const isSignup = mode === 'signup';
    $('loginModeBtn').classList.toggle('active', !isSignup);
    $('signupModeBtn').classList.toggle('active', isSignup);
    $('nameField').classList.toggle('hidden', !isSignup);
    $('authName').required = isSignup;
    $('authPassword').autocomplete = isSignup ? 'new-password' : 'current-password';
    $('authSubmitBtn').textContent = isSignup ? 'Create account' : 'Log in';
    $('authMessage').classList.add('hidden');
  }

  function showAuthMessage(msg, isSuccess = false) {
    const el = $('authMessage');
    el.textContent = msg;
    el.className = 'auth-message' + (isSuccess ? ' success' : '');
    el.classList.remove('hidden');
  }

  function openAuthModal() {
    const modal = $('authModal');
    const notCfg = $('authNotConfigured');
    const formPane = $('authFormPane');
    const profilePane = $('authProfilePane');

    notCfg.classList.add('hidden');
    formPane.classList.add('hidden');
    profilePane.classList.add('hidden');
    $('authMessage').classList.add('hidden');

    if (state.user) {
      $('authModalTitle').textContent = 'Your account';
      profilePane.classList.remove('hidden');
      renderHeaderAndAccount();
    } else if (!state.sbConfigured || !state.sb) {
      $('authModalTitle').textContent = 'Local mode';
      notCfg.classList.remove('hidden');
    } else {
      $('authModalTitle').textContent = state.authMode === 'signup' ? 'Create account' : 'Log in';
      formPane.classList.remove('hidden');
    }
    modal.classList.remove('hidden');
  }

  function closeAuthModal() {
    $('authModal').classList.add('hidden');
  }

  async function handleAuthSubmit(e) {
    e.preventDefault();
    if (!state.sb) return;

    const name = $('authName').value.trim();
    const email = $('authEmail').value.trim();
    const password = $('authPassword').value;

    if (state.authMode === 'signup' && name.length < 1) {
      showAuthMessage('Please enter your name.');
      return;
    }
    if (!email || !email.includes('@')) {
      showAuthMessage('Please enter a valid email address.');
      return;
    }
    if (password.length < 6) {
      showAuthMessage('Password must be at least 6 characters.');
      return;
    }

    const submit = $('authSubmitBtn');
    submit.disabled = true;
    submit.textContent = state.authMode === 'signup' ? 'Creating…' : 'Logging in…';
    $('authMessage').classList.add('hidden');

    try {
      if (state.authMode === 'signup') {
        const { data, error } = await state.sb.auth.signUp({
          email,
          password,
          options: {
            data: { full_name: name }
          }
        });
        if (error) {
          showAuthMessage(error.message);
          return;
        }
        if (data.session && data.user) {
          state.profileName = name;
          await onSignedIn(data.user);
          closeAuthModal();
          toast(`Welcome, ${name.split(' ')[0]}!`);
          features.open('profile');
        } else {
          showAuthMessage('Account created! Please check your email to confirm your account, then log in.', true);
          setAuthMode('login');
        }
      } else {
        const { data, error } = await state.sb.auth.signInWithPassword({ email, password });
        if (error) {
          showAuthMessage(error.message);
          return;
        }
        if (data.user) {
          await onSignedIn(data.user);
          closeAuthModal();
          toast(`Welcome back, ${getUserDisplayName().split(' ')[0]}!`);
        }
      }
    } catch (err) {
      showAuthMessage(err && err.message ? err.message : 'Something went wrong. Please try again.');
    } finally {
      submit.disabled = false;
      submit.textContent = state.authMode === 'signup' ? 'Create account' : 'Log in';
    }
  }

  const LAST_ACCOUNT_KEY = 'daily-fitness-last-account-v1';
  function rememberAccount(user) {
    try { localStorage.setItem(LAST_ACCOUNT_KEY, JSON.stringify({ id: user.id, name: state.profileName || '' })); } catch {}
  }
  function forgetAccount() { try { localStorage.removeItem(LAST_ACCOUNT_KEY); } catch {} }
  function restoreOfflineAccount() {
    if (navigator.onLine) return false;
    try {
      const last = JSON.parse(localStorage.getItem(LAST_ACCOUNT_KEY) || 'null');
      const cached = last?.id && loadCloudCache(last.id);
      if (!cached) return false;
      state.user = { id: last.id }; state.profileName = last.name || ''; state.offlineIdentity = true;
      features.switchUser(last.id); state.data = overlayPending(cached, last.id);
      setStatus('warn', 'Offline · saved account data on this device'); render(); return true;
    } catch { return false; }
  }
  async function resumeOnline() {
    if (state.offlineIdentity) {
      if (!state.sb) { setStatus('warn', 'Reconnect and reload to resume cloud sync'); return; }
      try {
        const { data } = await state.sb.auth.getSession();
        if (!data?.session?.user || data.session.user.id !== state.user?.id) {
          setStatus('warn', 'Log in again to sync saved changes'); return;
        }
        await onSignedIn(data.session.user);
      } catch { setStatus('warn', 'Could not reconnect. Retry sync when online.'); }
    } else await flushSyncQueue();
  }
  async function onSignedIn(user) {
    state.user = user;
    state.offlineIdentity = false;
    features.switchUser(user.id);
    state.importBannerDismissed = false;
    const cached = loadCloudCache(user.id);
    state.data = overlayPending(cached || emptyData(), user.id);
    render();
    await pullCloudData(false);
    if (state.user?.id === user.id) { rememberAccount(user); flushSyncQueue(); }
    if (features.needsProfile() && state.user?.id === user.id) features.open('profile');
  }

  async function handleLogout() {
    forgetAccount();
    if (state.sb) {
      await state.sb.auth.signOut();
    }
    state.user = null;
    state.offlineIdentity = false;
    features.switchUser(null);
    state.profileName = '';
    state.data = state.localData;
    state.selectedChartIdx = -1;
    setStatus('local', 'Saved on this device');
    closeAuthModal();
    render();
    toast('Logged out');
  }

  function exportCsv() {
    const rows = [['Date', 'Exercise', 'Set', 'Weight (kg)', 'Reps', 'Notes']];
    for (const session of state.data.sessions) session.sets.forEach((set, i) =>
      rows.push([session.date, session.exercise, i + 1, set.weight, set.reps, session.notes || '']));
    const csv = rows.map(row => row.map(v => '"' + String(v).replaceAll('"', '""') + '"').join(',')).join('\r\n');
    const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }));
    const link = document.createElement('a'); link.href = url; link.download = 'fitness-sessions-' + stamp(new Date()) + '.csv'; link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  // ---------- Backup & Restore ----------
  function exportBackup() {
    const payload = {
      version: 3,
      exportedAt: new Date().toISOString(),
      start: state.data.start,
      checks: state.data.checks,
      sessions: state.data.sessions,
      fitnessProfile: features.backupProfile()
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `daily-fitness-backup-${stamp(new Date())}.json`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    toast('Backup downloaded');
  }

  async function handleRestoreFile(file) {
    if (!file) return;
    try {
      const parsed = JSON.parse(await file.text());
      if (!parsed || !validDate(parsed.start) || !parsed.checks || typeof parsed.checks !== 'object') {
        throw new Error('Invalid backup structure');
      }
      const restored = {
        version: 3,
        start: parsed.start,
        checks: normalizeChecks(parsed.checks),
        sessions: normalizeSessions(parsed.sessions || [])
      };

      const msg = state.user
        ? `Import ${restored.sessions.length} workout sessions and ${Object.keys(restored.checks).length} checkmarks into your cloud account?`
        : `Replace local data with ${restored.sessions.length} workout sessions and ${Object.keys(restored.checks).length} checkmarks from this backup?`;

      const ok = await askConfirm('Restore backup?', msg + (parsed.fitnessProfile ? ' The saved fitness profile will also replace your current profile.' : ''), state.user ? 'Import' : 'Restore', false);
      if (!ok) return;
      if (parsed.fitnessProfile) await features.restoreProfile(parsed.fitnessProfile);

      if (state.user && state.sb) {
        await importRecordsToCloud(restored);
      } else {
        state.localData = restored;
        state.data = restored;
        saveLocalData(state.localData);
        state.selectedChartIdx = -1;
        state.selectedDate = stamp(new Date());
        state.view = 'today';
        render();
        toast('Backup restored');
      }
    } catch {
      toast('Could not read that backup file');
    }
  }

  // ---------- Event wiring ----------
  function bindEvents() {
    document.querySelectorAll('[data-view]').forEach((btn) => {
      btn.onclick = () => {
        const nextView = btn.dataset.view;
        state.view = nextView;
        features.enter(nextView);
        if (nextView === 'progress') {
          const todaysWork = workoutItemsForDayIndex(dayIndexFromDate(state.selectedDate));
          if (todaysWork.length && !todaysWork.some((x) => x.name === state.selectedExercise)) {
            state.selectedExercise = todaysWork[0].name;
          }
          $('logDate').value = state.selectedDate;
          state.selectedChartIdx = -1;
          render();
          loadProgressForm();
          window.scrollTo({ top: 0, behavior: 'auto' });
          return;
        }
        render();
        window.scrollTo({ top: 0, behavior: 'auto' });
      };
    });

    $('heroWorkPill').onclick = () => {
      state.view = 'work';
      render();
    };
    $('heroFoodPill').onclick = () => {
      state.view = 'food';
      render();
    };

    $('todayBtn').onclick = () => selectDate(stamp(new Date()));
    $('prevWeek').onclick = () => selectDate(stamp(addDays(parseDate(state.selectedDate), -7)));
    $('nextWeek').onclick = () => selectDate(stamp(addDays(parseDate(state.selectedDate), 7)));
    $('jumpDate').onchange = (e) => {
      if (validDate(e.target.value)) selectDate(e.target.value);
    };

    $('exerciseSelect').onchange = (e) => {
      state.selectedExercise = e.target.value;
      state.selectedChartIdx = -1;
      loadProgressForm();
    };
    $('saveSessionBtn').onclick = handleSaveSession;
    $('startTodaySession').onclick = () => features.openSession('today');
    $('startWorkSession').onclick = () => features.openSession('work');
    $('exitSession').onclick = () => features.exitSession();
    $('editDay').onclick = () => features.toggleDayEditor(dayIndexFromDate(state.selectedDate), state.selectedDate);
    $('exportCsv').onclick = exportCsv;

    document.querySelectorAll('[data-metric]').forEach((btn) => {
      btn.onclick = () => {
        state.chartMetric = btn.dataset.metric;
        renderProgressStatsAndHistory();
      };
    });

    // Account modal
    $('accountBtn').onclick = openAuthModal;
    $('closeAuthBtn').onclick = closeAuthModal;
    $('continueLocalBtn').onclick = closeAuthModal;
    $('guestContinueBtn').onclick = closeAuthModal;
    $('authModal').onclick = (e) => {
      if (e.target === $('authModal')) closeAuthModal();
    };
    $('loginModeBtn').onclick = () => {
      $('authModalTitle').textContent = 'Log in';
      setAuthMode('login');
    };
    $('signupModeBtn').onclick = () => {
      $('authModalTitle').textContent = 'Create account';
      setAuthMode('signup');
    };
    $('togglePwBtn').onclick = () => {
      const input = $('authPassword');
      const showing = input.type === 'text';
      input.type = showing ? 'password' : 'text';
      $('togglePwBtn').textContent = showing ? 'Show' : 'Hide';
    };
    $('authForm').onsubmit = handleAuthSubmit;
    $('logoutBtn').onclick = handleLogout;
    $('syncNowBtn').onclick = async () => { await resumeOnline(); if (!state.offlineIdentity) await pullCloudData(true); };
    $('retrySync').onclick = () => navigator.onLine ? resumeOnline() : flushSyncQueue();
    $('retrySyncBanner').onclick = () => navigator.onLine ? resumeOnline() : flushSyncQueue();
    window.addEventListener('offline', () => { if (pendingCount()) setStatus('warn', 'Saved on device · waiting for internet'); });
    window.addEventListener('online', () => resumeOnline());
    document.addEventListener('visibilitychange', () => { if (!document.hidden) flushSyncQueue(); });

    // Local import buttons
    $('importBannerBtn').onclick = () => importRecordsToCloud(state.localData);
    $('importDismissBtn').onclick = () => {
      state.importBannerDismissed = true;
      renderHeaderAndAccount();
    };
    $('profileImportBtn').onclick = () => importRecordsToCloud(state.localData);

    // Backup & Restore
    const triggerRestore = () => $('restoreFile').click();
    $('backupBtn').onclick = exportBackup;
    $('localBackupBtn').onclick = exportBackup;
    $('cloudBackupBtn').onclick = exportBackup;
    $('restoreBtn').onclick = triggerRestore;
    $('localRestoreBtn').onclick = triggerRestore;
    $('cloudRestoreBtn').onclick = triggerRestore;
    $('restoreFile').onchange = async (e) => {
      await handleRestoreFile(e.target.files[0]);
      e.target.value = '';
    };

    // Confirm modal
    $('confirmCancelBtn').onclick = () => closeConfirm(false);
    $('confirmOkBtn').onclick = () => closeConfirm(true);
    $('confirmModal').onclick = (e) => {
      if (e.target === $('confirmModal')) closeConfirm(false);
    };

    // Keyboard Escape closes modals
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        if (!$('confirmModal').classList.contains('hidden')) closeConfirm(false);
        else if (!$('authModal').classList.contains('hidden')) closeAuthModal();
      }
    });
  }

  features = window.createFitnessFeatures({ state, plan: PLAN, split: SPLIT, dayShort: DAY_SHORT, render, toast, closeAuthModal, stamp, $, askConfirm, workoutItemsForDayIndex, mealItemsForDayIndex, dayIndexFromDate, recordSession, toggleCheck });

  // ---------- Boot ----------
  async function boot() {
    if (navigator.userAgent.includes('DailyFitnessApp')) {
      $('backupBtn').classList.add('hidden');
      $('restoreBtn').classList.add('hidden');
    }

    bindEvents();
    features.bind();
    fillExerciseSelect();
    $('logDate').value = state.selectedDate;
    render();
    // The local dashboard is ready while cloud session restoration continues.
    $('bootLoading').classList.add('hidden');

    const offlineRestored = restoreOfflineAccount();
    if (state.sb) {
      if (!offlineRestored) {
        setStatus('local', 'Local mode · Sign in to sync');
        const { data } = await state.sb.auth.getSession();
        if (data && data.session && data.session.user) await onSignedIn(data.session.user);
      }

      state.sb.auth.onAuthStateChange((event, session) => {
        if (event === 'SIGNED_OUT') {
          if (state.offlineIdentity && !navigator.onLine) return;
          forgetAccount();
          state.offlineIdentity = false;
          state.user = null;
          features.switchUser(null);
          state.profileName = '';
          state.data = state.localData;
          setStatus('local', 'Saved on this device');
          render();
        } else if (event === 'TOKEN_REFRESHED' && session && session.user) {
          state.user = session.user;
        }
      });
    } else if (offlineRestored) {
      setStatus('warn', 'Offline · saved account data on this device');
    } else if (sbInfo.reason === 'unsafe_key') {
      setStatus('warn', 'Unsafe key blocked — use anon key');
    } else if (sbInfo.reason === 'offline_sdk') {
      setStatus('local', 'Offline — saved on this device');
    } else {
      setStatus('local', 'Local mode · Cloud not connected yet');
    }
  }

  async function startApp() {
    if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost' || location.hostname === '127.0.0.1')) {
      navigator.serviceWorker.register('./sw.js', { updateViaCache: 'none' }).catch(() => {});
    }
    try { await boot(); }
    catch (err) { console.error('Startup failed:', err); setStatus('warn', 'Could not finish cloud startup'); }
    finally { $('bootLoading').classList.add('hidden'); }
  }
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', startApp);
  } else {
    startApp();
  }
})();
