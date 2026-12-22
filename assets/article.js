(() => {
  const root = document.documentElement;
  const theme = document.querySelector('#theme');
  const dark = window.matchMedia('(prefers-color-scheme: dark)');
  function setTheme(value) {
    root.classList.toggle('night', value);
    theme.setAttribute('aria-pressed', String(value));
    theme.setAttribute('aria-label', value ? 'Светлая тема' : 'Тёмная тема');
  }
  let saved;
  try { saved = sessionStorage.getItem('legendarium-theme'); } catch {}
  theme.hidden = false;
  setTheme(saved ? saved === 'night' : dark.matches);
  theme.addEventListener('click', () => {
    const next = !root.classList.contains('night');
    setTheme(next);
    try { sessionStorage.setItem('legendarium-theme', next ? 'night' : 'light'); } catch {}
  });
  const links = Array.from(document.querySelectorAll('#menu a'));
  const sections = links.map(a => document.querySelector(a.hash));
  let active = -1;
  function refresh() {
    const next = sections.findLastIndex(section => section && section.getBoundingClientRect().top <= Math.min(190, innerHeight * 0.3));
    if (active === next) return;
    if (active >= 0) links[active].removeAttribute('aria-current');
    active = next;
    if (active >= 0) links[active].setAttribute('aria-current', 'location');
  }
  addEventListener('scroll', refresh, { passive: true });
  addEventListener('resize', refresh);
  refresh();
  document.addEventListener('click', e => {
    const link = e.target.closest('a[data-event="telegram_click"]');
    if (!link) return;
    const params = { page: link.dataset.article || 'article', placement: 'video_card' };
    document.dispatchEvent(new CustomEvent('legendarium-goal', { detail: { goal: 'telegram_click', params } }));
    const counter = document.body.dataset.counter;
    if (location.hostname === 'blog.joinlegendarium.com' && /^[1-9]\d+$/.test(counter) && typeof window.ym === 'function') {
      window.ym(Number(counter), 'reachGoal', 'telegram_click', params);
    }
  });
})();
