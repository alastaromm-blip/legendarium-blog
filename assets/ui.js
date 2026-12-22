(() => {
  const $ = s => document.querySelector(s);
  const $$ = s => Array.from(document.querySelectorAll(s));
  const theme = $('#theme');
  const media = matchMedia('(prefers-color-scheme: dark)');

  function applyTheme(night) {
    document.documentElement.classList.toggle('night', night);
    if (theme) {
      theme.setAttribute('aria-pressed', String(night));
      theme.setAttribute('aria-label', night ? 'Светлая тема' : 'Тёмная тема');
    }
  }
  let saved;
  try { saved = sessionStorage.getItem('legendarium-theme'); } catch {}
  applyTheme(saved ? saved === 'night' : media.matches);
  if (theme) {
    theme.hidden = false;
    theme.onclick = () => {
      const next = !document.documentElement.classList.contains('night');
      applyTheme(next);
      try { sessionStorage.setItem('legendarium-theme', next ? 'night' : 'light'); } catch {}
    };
  }

  // Live instant filtering across desktop & mobile search inputs + situation chips
  const clean = q => q.toLowerCase().replaceAll('ё', 'е').replace(/[^а-яa-z0-9]+/g, ' ').trim();
  const stop = new Set(['как', 'если', 'после', 'что', 'мне', 'когда', 'меня', 'или', 'могу', 'для', 'жить', 'делать', 'про', 'при']);
  const cards = $$('.post-card[data-search]');
  const inputs = $$('.live-search');
  const clears = $$('.search-clear');
  const chips = $$('.sit-chip');
  const statusEl = $('#feed-status');
  const emptyEl = $('#search-empty');
  const resetBtns = $$('.reset-search');

  const cardIndex = cards.map(el => ({
    el,
    words: clean(el.dataset.search || '').split(' ').filter(Boolean),
  }));

  function runFilter(rawQuery) {
    const q = (rawQuery || '').trim();
    inputs.forEach(inp => { if (inp.value !== q) inp.value = q; });
    clears.forEach(btn => { btn.hidden = !q; });
    chips.forEach(ch => { ch.classList.toggle('active', q && clean(ch.dataset.q || '') === clean(q)); });

    if (!cards.length) return;
    const tokens = clean(q).split(' ').filter(t => t.length >= 2 && !stop.has(t));
    let shown = 0;
    cardIndex.forEach(({ el, words }) => {
      if (!tokens.length) {
        el.hidden = false;
        shown++;
        return;
      }
      const ok = tokens.every(t => words.some(w => w === t || w.startsWith(t.slice(0, Math.max(3, t.length - 1)))));
      el.hidden = !ok;
      if (ok) shown++;
    });

    if (emptyEl) emptyEl.hidden = shown > 0;
    if (statusEl) {
      if (!tokens.length) {
        statusEl.hidden = true;
      } else {
        statusEl.hidden = false;
        const countSpan = statusEl.querySelector('b');
        if (countSpan) countSpan.textContent = String(shown);
      }
    }
  }

  inputs.forEach(inp => {
    inp.addEventListener('input', () => runFilter(inp.value));
    inp.addEventListener('keydown', e => {
      if (e.key === 'Escape') { runFilter(''); inp.blur(); }
      if (e.key === 'Enter') {
        const first = cards.find(c => !c.hidden);
        if (first) first.click();
      }
    });
  });
  clears.forEach(btn => btn.addEventListener('click', () => runFilter('')));
  resetBtns.forEach(btn => btn.addEventListener('click', () => runFilter('')));
  chips.forEach(ch => {
    ch.addEventListener('click', () => {
      const next = ch.classList.contains('active') ? '' : (ch.dataset.q || '');
      runFilter(next);
    });
  });

  // Goal tracking hook (active only on live blog.joinlegendarium.com with counter configured)
  document.addEventListener('click', e => {
    const link = e.target.closest('a[data-cta],a[data-topic],a[data-article]');
    if (!link) return;
    const goal = link.dataset.cta ? 'telegram_click' : link.dataset.article ? 'article_open' : 'topic_open';
    const params = { page: document.body.dataset.page || 'home', placement: link.dataset.cta || link.dataset.article || link.dataset.topic };
    document.dispatchEvent(new CustomEvent('legendarium-goal', { detail: { goal, params } }));
    const counter = document.body.dataset.counter;
    if (location.hostname === 'blog.joinlegendarium.com' && /^[1-9]\d+$/.test(counter) && typeof window.ym === 'function') {
      window.ym(Number(counter), 'reachGoal', goal, params);
    }
  });
})();
