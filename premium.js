/* La Poderosa Lab Atelier · premium.js — ornamentos, barra móvil, pasillo arrastrable */
(function () {
  'use strict';
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => Array.from(c.querySelectorAll(s));
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* Parallax suave de los ornamentos de línea */
  const orns = $$('.orn');
  function moveOrns() {
    if (reduce) return;
    const vh = window.innerHeight;
    orns.forEach((el, i) => {
      const r = el.parentElement.getBoundingClientRect();
      if (r.bottom < 0 || r.top > vh) return;
      const p = (r.top + r.height / 2 - vh / 2) / vh;
      el.style.transform = `translate3d(0, ${p * 46}px, 0) rotate(${p * (i % 2 ? -6 : 6)}deg)`;
    });
  }

  /* Barra de acciones en móvil */
  const bar = $('.cta-bar');
  function toggleBar() {
    if (!bar) return;
    bar.classList.toggle('is-visible', window.scrollY > window.innerHeight * 0.5);
  }

  window.addEventListener('scroll', () => requestAnimationFrame(() => { moveOrns(); toggleBar(); }), { passive: true });
  moveOrns(); toggleBar();

  /* Pasillo horizontal arrastrable */
  $$('.hscroll').forEach((el) => {
    let down = false, sx = 0, sl = 0, moved = false;
    el.addEventListener('pointerdown', (e) => {
      if (e.pointerType !== 'mouse') return;
      down = true; moved = false; sx = e.clientX; sl = el.scrollLeft; el.classList.add('is-dragging');
    });
    window.addEventListener('pointermove', (e) => {
      if (!down) return;
      const dx = e.clientX - sx;
      if (Math.abs(dx) > 4) moved = true;
      el.scrollLeft = sl - dx;
    });
    window.addEventListener('pointerup', () => { down = false; el.classList.remove('is-dragging'); });
    el.addEventListener('click', (e) => { if (moved) { e.preventDefault(); e.stopPropagation(); } }, true);
  });

  /* Tarjetas de ocasión: preseleccionan el servicio en cita.html (?servicio=) */
  const params = new URLSearchParams(location.search);
  const wanted = params.get('servicio');
  if (wanted) {
    const radio = $(`#appointment-form input[value="${CSS.escape(wanted)}"]`);
    if (radio) radio.checked = true;
  }
})();
