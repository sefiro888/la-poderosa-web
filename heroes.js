/* La Poderosa · comportamiento de las portadas (selector provisional, slider, acordeón) */
(function () {
  'use strict';
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => Array.from(c.querySelectorAll(s));
  const hero = $('.hv');
  if (!hero) return;
  const n = hero.dataset.hv;

  /* Portada fija (la 1): selector provisional desactivado */

  /* V4 · slider */
  if (n === '4') {
    const slides = $$('.hv4-slides figure');
    const btns = $$('.hv4-nav button');
    let cur = 0, timer;
    const go = (i) => {
      cur = (i + slides.length) % slides.length;
      slides.forEach((s, k) => s.classList.toggle('is-active', k === cur));
      btns.forEach((b, k) => { b.classList.remove('is-active'); b.classList.toggle('is-done', k < cur); if (k === cur) { void b.offsetWidth; b.classList.add('is-active'); } });
      clearTimeout(timer);
      timer = setTimeout(() => go(cur + 1), 6000);
    };
    btns.forEach((b, k) => b.addEventListener('click', () => go(k)));
    go(0);
  }

  /* V6 · acordeón */
  if (n === '6') {
    const panels = $$('.hv6-panels figure');
    const act = (p) => panels.forEach((x) => x.classList.toggle('is-active', x === p));
    panels.forEach((p) => {
      p.addEventListener('mouseenter', () => act(p));
      p.addEventListener('click', () => act(p));
    });
    let i = 0;
    const auto = setInterval(() => { i = (i + 1) % panels.length; act(panels[i]); }, 4500);
    hero.addEventListener('mouseenter', () => clearInterval(auto));
  }

  /* V3 · vídeo */
  const v = $('video', hero);
  if (v) { v.muted = true; v.play().catch(() => {}); }
})();
