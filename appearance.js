(function () {
  const key = 'fitness-theme', media = matchMedia('(prefers-color-scheme: dark)');
  const select = document.getElementById('themeSelect');
  const textSize = document.getElementById('textScaleSelect');
  let size = 'normal';
  try { size = localStorage.getItem('fitness-text-size') || 'normal'; } catch {}
  if (!['normal','large','extra'].includes(size)) size = 'normal';
  document.documentElement.dataset.textSize = size; textSize.value = size;
  textSize.addEventListener('change', () => {
    document.documentElement.dataset.textSize = textSize.value;
    try { localStorage.setItem('fitness-text-size', textSize.value); } catch {}
  });
  let transitionTimer;
  let preference = 'system';
  try { preference = localStorage.getItem(key) || 'system'; } catch {}
  if (!['system','light','dark'].includes(preference)) preference = 'system';
  function apply(animate = false) {
    if (animate === true && !mediaForReducedMotion()) {
      document.documentElement.classList.add('theme-changing');
      clearTimeout(transitionTimer);
      transitionTimer = setTimeout(() => document.documentElement.classList.remove('theme-changing'), 350);
    }
    const theme = preference === 'system' ? (media.matches ? 'dark' : 'light') : preference;
    document.documentElement.dataset.theme = theme;
    document.querySelector('meta[name="theme-color"]').content = theme === 'dark' ? '#14251f' : '#23483b';
    select.value = preference;
  }
  function mediaForReducedMotion() { return matchMedia('(prefers-reduced-motion: reduce)').matches; }
  select.addEventListener('change', () => {
    preference = select.value;
    try { localStorage.setItem(key, preference); } catch {}
    apply(true);
  });
  media.addEventListener('change', () => { if (preference === 'system') apply(true); });
  apply();
})();
