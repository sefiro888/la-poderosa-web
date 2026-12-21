/* La Poderosa Lab Atelier · interactions v2 */
(function () {
  'use strict';

  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => Array.from(c.querySelectorAll(s));
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ------------------------------------------------------------------
     Preloader
     ------------------------------------------------------------------ */
  const preloader = $('#preloader');
  let loadedOnce = false;
  function finishLoading() {
    if (loadedOnce) return;
    loadedOnce = true;
    preloader && preloader.classList.add('is-done');
    document.body.classList.add('is-loaded');
    startHero();
  }
  window.addEventListener('load', () => setTimeout(finishLoading, 650));
  setTimeout(finishLoading, 2600);

  /* ------------------------------------------------------------------
     i18n (Spanish lives in the HTML; other languages in i18n.js)
     ------------------------------------------------------------------ */
  const DICT = window.TRANSLATIONS || {};
  const ES = {};
  $$('[data-i18n]').forEach((el) => { if (!(el.dataset.i18n in ES)) ES[el.dataset.i18n] = el.innerHTML; });
  $$('[data-i18n-ph]').forEach((el) => { ES[el.dataset.i18nPh] = el.getAttribute('placeholder'); });
  $$('[data-i18n-aria]').forEach((el) => { ES[el.dataset.i18nAria] = el.getAttribute('aria-label'); });
  let lang = 'es';

  const t = (key) => (lang !== 'es' && DICT[lang] && DICT[lang][key]) || ES[key] || '';

  function setLang(next) {
    lang = DICT[next] || next === 'es' ? next : 'es';
    document.documentElement.lang = lang;
    $$('[data-i18n]').forEach((el) => {
      const v = t(el.dataset.i18n);
      if (v) el.innerHTML = v;
    });
    $$('[data-i18n-ph]').forEach((el) => el.setAttribute('placeholder', t(el.dataset.i18nPh)));
    $$('[data-i18n-aria]').forEach((el) => el.setAttribute('aria-label', t(el.dataset.i18nAria)));
    $$('.langs button').forEach((b) => b.classList.toggle('is-active', b.dataset.lang === lang));
    splitStatement();
    updateFilterCounts();
    updateOpenNow();
    soundLabel();
    try { localStorage.setItem('lpl-lang', lang); } catch (e) { /* ignore */ }
  }
  $$('.langs button').forEach((b) => b.addEventListener('click', () => setLang(b.dataset.lang)));

  /* ------------------------------------------------------------------
     Header, progress thread, FAB
     ------------------------------------------------------------------ */
  const header = $('#header');
  const progress = $('#thread-progress');
  const fab = $('#fab-wa');
  const hero = $('.hv') || $('.hero') || $('.fhero');
  const statement = $('#statement');
  const parallaxEls = $$('.parallax');
  const strip = $('#strip-track');
  const revealTargets = $$('.reveal, .reveal-img, [data-count]');
  let words = [];
  let lastY = window.scrollY;

  function onScroll() {
    const y = window.scrollY;
    const heroH = hero ? hero.offsetHeight - 90 : 0;
    const lightCover = hero && (hero.dataset.light === '1' || ['2', '4'].includes(hero.dataset.cover));
    header.classList.toggle('is-solid', !hero || lightCover || y > heroH * 0.85 || document.body.classList.contains('drawer-open'));
    const goingDown = y > lastY + 4;
    const goingUp = y < lastY - 4;
    if (hero && y > heroH && goingDown && !document.body.classList.contains('drawer-open')) header.classList.add('is-hidden');
    if (!hero || goingUp || y < heroH) header.classList.remove('is-hidden');
    lastY = y;

    const max = document.documentElement.scrollHeight - window.innerHeight;
    if (progress) progress.style.transform = `scaleX(${max > 0 ? y / max : 0})`;
    if (fab) fab.classList.toggle('is-visible', y > heroH * 0.6);

    statementProgress();
    parallax();
    stripMove();
    revealOnScrollFallback();
  }
  window.addEventListener('scroll', () => requestAnimationFrame(onScroll), { passive: true });

  /* Drawer */
  const burger = $('#burger');
  const drawer = $('#drawer');
  function setDrawer(open) {
    burger.classList.toggle('is-open', open);
    drawer.classList.toggle('is-open', open);
    burger.setAttribute('aria-expanded', String(open));
    drawer.setAttribute('aria-hidden', String(!open));
    document.body.classList.toggle('is-locked', open);
    document.body.classList.toggle('drawer-open', open);
    onScroll();
  }
  burger && burger.addEventListener('click', () => setDrawer(!drawer.classList.contains('is-open')));
  $$('#drawer a').forEach((a) => a.addEventListener('click', () => setDrawer(false)));

  /* Current section highlight */
  const navLinks = $$('.nav a[href^="#"]');
  if ('IntersectionObserver' in window && navLinks.length) {
    const map = new Map(navLinks.map((a) => [a.getAttribute('href').slice(1), a]));
    const io = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        if (en.isIntersecting && map.has(en.target.id)) {
          navLinks.forEach((a) => a.classList.remove('is-current'));
          map.get(en.target.id).classList.add('is-current');
        }
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    map.forEach((_, id) => { const s = document.getElementById(id); s && io.observe(s); });
  }

  /* ------------------------------------------------------------------
     HERO motion banner
     ------------------------------------------------------------------ */
  const heroCols = $$('.hero-col[data-col]');
  const dots = $$('.hero-dot');
  const soundBtn = $('#hero-sound');
  const heroVideo = $('#hero-video');
  const SLIDE_MS = 7000;
  const chapters = dots.length || 4;
  let current = -1;
  let timer = null;
  let heroMuted = true;

  function goTo(i) {
    const next = (i + chapters) % chapters;
    heroCols.forEach((col) => {
      const s = $$('.hero-slide', col);
      s.forEach((slide, idx) => {
        const active = idx === next % s.length;
        slide.classList.toggle('is-active', active);
        const img = $('img', slide);
        if (img && active) { img.style.animation = 'none'; void img.offsetWidth; img.style.animation = ''; }
      });
    });
    dots.forEach((d, idx) => { d.classList.remove('is-active'); d.classList.toggle('is-done', idx < next); });
    document.documentElement.style.setProperty('--slide-ms', SLIDE_MS + 'ms');
    if (dots[next]) { void dots[next].offsetWidth; dots[next].classList.add('is-active'); }
    current = next;
    clearTimeout(timer);
    if (!reduceMotion) timer = setTimeout(() => goTo(current + 1), SLIDE_MS);
  }
  function startHero() {
    if (!hero) return;
    document.documentElement.style.setProperty('--slides', chapters);
    if (heroVideo) heroVideo.play().catch(() => {});
    goTo(0);
  }

  /* 5-Cover Switcher */
  const coverBtns = $$('.cover-btn');
  function setCover(num) {
    if (!hero) return;
    const n = ['1', '2', '3', '4', '5'].includes(String(num)) ? String(num) : '1';
    hero.dataset.cover = n;
    coverBtns.forEach((b) => b.classList.toggle('is-active', b.dataset.cover === n));
    $$('video', hero).forEach((v) => {
      const visible = v.offsetParent !== null;
      if (visible) { v.muted = heroMuted; v.play().catch(() => {}); }
      else v.pause();
    });
    onScroll();
    try { localStorage.setItem('lpl-cover', n); } catch (e) { /* ignore */ }
  }
  coverBtns.forEach((b) => b.addEventListener('click', () => setCover(b.dataset.cover)));
  dots.forEach((d, idx) => d.addEventListener('click', () => goTo(idx)));
  function soundLabel() {
    const el = soundBtn && soundBtn.querySelector('[data-state]');
    if (el) el.textContent = heroMuted ? t('hero.soundOn') : t('hero.soundOff');
    soundBtn && soundBtn.setAttribute('aria-pressed', String(!heroMuted));
  }
  soundBtn && soundBtn.addEventListener('click', () => {
    heroMuted = !heroMuted;
    $$('video', hero).forEach((v) => {
      v.muted = heroMuted;
      if (v.offsetParent !== null) v.play().catch(() => {});
    });
    soundLabel();
  });
  if (hero && heroVideo && 'IntersectionObserver' in window) {
    new IntersectionObserver(([en]) => {
      en.isIntersecting ? heroVideo.play().catch(() => {}) : heroVideo.pause();
    }, { threshold: 0.1 }).observe(hero);
  }

  /* ------------------------------------------------------------------
     Marquees (clone for seamless loop)
     ------------------------------------------------------------------ */
  $$('.marquee-track').forEach((track) => {
    const group = $('.marquee-group', track);
    if (!group) return;
    const clone = group.cloneNode(true);
    clone.setAttribute('aria-hidden', 'true');
    track.appendChild(clone);
  });

  /* ------------------------------------------------------------------
     Statement word-by-word reveal
     ------------------------------------------------------------------ */
  function splitStatement() {
    if (!statement) return;
    const walk = (node) => {
      Array.from(node.childNodes).forEach((n) => {
        if (n.nodeType === 3) {
          const frag = document.createDocumentFragment();
          n.textContent.split(/(\s+)/).forEach((part) => {
            if (!part) return;
            if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(part)); return; }
            const s = document.createElement('span');
            s.className = 'w';
            s.textContent = part;
            frag.appendChild(s);
          });
          n.replaceWith(frag);
        } else if (n.nodeType === 1 && !n.classList.contains('w')) {
          walk(n);
        }
      });
    };
    walk(statement);
    words = $$('.w', statement);
    statementProgress();
  }
  function statementProgress() {
    if (!statement || !words.length) return;
    const r = statement.getBoundingClientRect();
    const vh = window.innerHeight;
    const p = Math.min(1, Math.max(0, (vh * 0.85 - r.top) / (r.height + vh * 0.35)));
    const n = Math.round(p * words.length);
    words.forEach((w, i) => w.classList.toggle('is-on', i < n));
  }

  /* ------------------------------------------------------------------
     Reveal on scroll + counters + lazy media
     ------------------------------------------------------------------ */
  const revealIO = 'IntersectionObserver' in window ? new IntersectionObserver((entries) => {
    entries.forEach((en) => {
      if (!en.isIntersecting) return;
      en.target.classList.add('is-visible');
      if (en.target.dataset.count) countUp(en.target);
      revealIO.unobserve(en.target);
    });
  }, { threshold: 0.04, rootMargin: '0px 0px 40px 0px' }) : null;

  revealTargets.forEach((el) => {
    revealIO ? revealIO.observe(el) : el.classList.add('is-visible');
  });

  function revealOnScrollFallback() {
    const vh = window.innerHeight;
    revealTargets.forEach((el) => {
      if (el.classList.contains('is-visible')) return;
      const r = el.getBoundingClientRect();
      if (r.top < vh * 0.98 && r.bottom > 0) {
        el.classList.add('is-visible');
        if (el.dataset.count) countUp(el);
        revealIO && revealIO.unobserve(el);
      }
    });
  }

  function countUp(el) {
    const target = parseFloat(el.dataset.count);
    const dur = 1600;
    const start = performance.now();
    const suffix = el.dataset.suffix || '';
    const step = (now) => {
      const k = Math.min(1, (now - start) / dur);
      const eased = 1 - Math.pow(1 - k, 3);
      el.firstChild.textContent = Math.round(target * eased);
      if (k < 1) requestAnimationFrame(step);
      else el.firstChild.textContent = String(target);
    };
    if (!el.firstChild || el.firstChild.nodeType !== 3) el.prepend(document.createTextNode('0'));
    if (suffix && !el.querySelector('sup')) { const s = document.createElement('sup'); s.textContent = suffix; el.appendChild(s); }
    reduceMotion ? (el.firstChild.textContent = String(target)) : requestAnimationFrame(step);
  }

  // Lazy video sources (reels & masonry videos)
  const lazyVideoIO = 'IntersectionObserver' in window ? new IntersectionObserver((entries) => {
    entries.forEach((en) => {
      const v = en.target;
      if (en.isIntersecting) {
        if (!v.src && v.dataset.src) { v.src = v.dataset.src; }
        if (v.dataset.autoplay !== 'false') v.play().catch(() => {});
      } else if (!v.paused && !v.closest('.reel.is-sound')) {
        v.pause();
      }
    });
  }, { rootMargin: '200px 0px' }) : null;
  $$('video[data-src]:not(.hero-slide video)').forEach((v) => lazyVideoIO ? lazyVideoIO.observe(v) : (v.src = v.dataset.src));

  /* ------------------------------------------------------------------
     Timeline drag + buttons
     ------------------------------------------------------------------ */
  const tl = $('#timeline');
  if (tl) {
    let down = false, startX = 0, startScroll = 0, moved = false;
    tl.addEventListener('pointerdown', (e) => {
      if (e.pointerType !== 'mouse') return;
      down = true; moved = false; startX = e.clientX; startScroll = tl.scrollLeft; tl.classList.add('is-dragging');
    });
    window.addEventListener('pointermove', (e) => {
      if (!down) return;
      const dx = e.clientX - startX;
      if (Math.abs(dx) > 3) moved = true;
      tl.scrollLeft = startScroll - dx;
    });
    window.addEventListener('pointerup', () => { down = false; tl.classList.remove('is-dragging'); });
    tl.addEventListener('click', (e) => { if (moved) e.preventDefault(); }, true);
    const stepW = () => (tl.querySelector('.tl-item') || { offsetWidth: 300 }).offsetWidth;
    $('#tl-prev') && $('#tl-prev').addEventListener('click', () => tl.scrollBy({ left: -stepW(), behavior: 'smooth' }));
    $('#tl-next') && $('#tl-next').addEventListener('click', () => tl.scrollBy({ left: stepW(), behavior: 'smooth' }));
  }

  /* ------------------------------------------------------------------
     Parallax + horizontal strip
     ------------------------------------------------------------------ */
  function parallax() {
    if (reduceMotion) return;
    parallaxEls.forEach((el) => {
      const r = el.parentElement.getBoundingClientRect();
      if (r.bottom < 0 || r.top > window.innerHeight) return;
      const p = (r.top + r.height / 2 - window.innerHeight / 2) / window.innerHeight;
      el.style.transform = `translate3d(0, ${p * -60}px, 0)`;
    });
  }
  function stripMove() {
    if (!strip || reduceMotion) return;
    const r = strip.parentElement.getBoundingClientRect();
    if (r.bottom < 0 || r.top > window.innerHeight) return;
    const p = 1 - (r.bottom / (window.innerHeight + r.height));
    const maxShift = Math.max(0, strip.scrollWidth - window.innerWidth);
    strip.style.transform = `translate3d(${-p * maxShift}px, 0, 0)`;
  }

  /* ------------------------------------------------------------------
     Reels (click = play with sound / pause)
     ------------------------------------------------------------------ */
  // Service CTA buttons preselect the service in the form
  $$('[data-service-link]').forEach((a) => a.addEventListener('click', () => {
    const radio = $(`#appointment-form input[value="${a.dataset.serviceLink}"]`);
    if (radio) radio.checked = true;
  }));

  // Lookbook videos: preview on hover
  $$('.look-video').forEach((l) => {
    const v = $('video', l);
    l.addEventListener('mouseenter', () => { if (!v.src) v.src = v.dataset.src; v.play().catch(() => {}); });
    l.addEventListener('mouseleave', () => v.pause());
  });

  $$('.reel').forEach((reel) => {
    const v = $('video', reel);
    if (!v) return;
    v.addEventListener('play', () => reel.classList.add('is-playing'));
    v.addEventListener('pause', () => reel.classList.remove('is-playing'));
    reel.addEventListener('click', () => {
      if (!v.src && v.dataset.src) v.src = v.dataset.src;
      const withSound = !reel.classList.contains('is-sound');
      $$('.reel.is-sound').forEach((r) => { r.classList.remove('is-sound'); const rv = $('video', r); rv.muted = true; });
      if (withSound) {
        reel.classList.add('is-sound');
        v.muted = false;
        v.currentTime = 0;
        v.play().catch(() => {});
      } else {
        v.muted = true;
      }
    });
  });

  /* ------------------------------------------------------------------
     Process sticky image switcher
     ------------------------------------------------------------------ */
  const pSteps = $$('.p-step');
  const pImgs = $$('.process-frame img');
  const pCounter = $('#process-counter');
  if (pSteps.length && 'IntersectionObserver' in window) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        if (!en.isIntersecting) return;
        const idx = pSteps.indexOf(en.target);
        pSteps.forEach((s, i) => s.classList.toggle('is-active', i === idx));
        pImgs.forEach((im, i) => im.classList.toggle('is-active', i === idx));
        if (pCounter) pCounter.textContent = `0${idx + 1} / 0${pSteps.length}`;
      });
    }, { rootMargin: '-40% 0px -45% 0px' });
    pSteps.forEach((s) => io.observe(s));
  }

  /* ------------------------------------------------------------------
     Lookbook filters + lightbox
     ------------------------------------------------------------------ */
  const looks = $$('.look');
  const filters = $$('.filter');
  let visibleLooks = looks.slice();

  function updateFilterCounts() {
    filters.forEach((f) => {
      const cat = f.dataset.filter;
      const n = cat === 'all' ? looks.length : looks.filter((l) => l.dataset.cat.split(' ').includes(cat)).length;
      let sup = $('sup', f);
      if (!sup) { sup = document.createElement('sup'); f.appendChild(sup); }
      sup.textContent = n;
    });
  }
  filters.forEach((f) => f.addEventListener('click', () => {
    const cat = f.dataset.filter;
    filters.forEach((x) => x.classList.toggle('is-active', x === f));
    looks.forEach((l) => {
      const show = cat === 'all' || l.dataset.cat.split(' ').includes(cat);
      l.classList.toggle('is-hidden', !show);
      if (show) { l.classList.remove('is-visible'); requestAnimationFrame(() => l.classList.add('is-visible')); }
    });
    visibleLooks = looks.filter((l) => !l.classList.contains('is-hidden'));
  }));

  const lb = $('#lightbox');
  const lbMedia = $('#lb-media');
  const lbTag = $('#lb-tag');
  const lbTitle = $('#lb-title');
  const lbDesc = $('#lb-desc');
  const lbCount = $('#lb-count');
  let lbIndex = 0;

  function renderLB() {
    const item = visibleLooks[lbIndex];
    if (!item) return;
    lbMedia.innerHTML = '';
    const vid = $('video', item);
    if (vid) {
      const v = document.createElement('video');
      v.src = vid.dataset.src || vid.src;
      v.controls = true; v.autoplay = true; v.playsInline = true; v.loop = true;
      lbMedia.appendChild(v);
    } else {
      const src = $('img', item);
      const img = document.createElement('img');
      img.src = src.currentSrc || src.src;
      img.alt = src.alt;
      lbMedia.appendChild(img);
    }
    lbTag.textContent = ($('.tag', item) || {}).textContent || '';
    lbTitle.textContent = ($('h3', item) || {}).textContent || '';
    lbDesc.textContent = (lang !== 'es' && DICT[lang] && DICT[lang]['desc.' + item.dataset.id]) || item.dataset.desc || '';
    lbCount.textContent = `${String(lbIndex + 1).padStart(2, '0')} / ${String(visibleLooks.length).padStart(2, '0')}`;
  }
  function openLB(item) {
    lbIndex = Math.max(0, visibleLooks.indexOf(item));
    renderLB();
    lb.classList.add('is-open');
    lb.setAttribute('aria-hidden', 'false');
    document.body.classList.add('is-locked');
    $('#lb-close').focus();
  }
  function closeLB() {
    lb.classList.remove('is-open');
    lb.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('is-locked');
    setTimeout(() => { lbMedia.innerHTML = ''; }, 400);
  }
  looks.forEach((l) => {
    l.addEventListener('click', () => openLB(l));
    l.addEventListener('keydown', (e) => { if (e.key === 'Enter') openLB(l); });
  });
  $('#lb-close') && $('#lb-close').addEventListener('click', closeLB);
  $('#lb-prev') && $('#lb-prev').addEventListener('click', () => { lbIndex = (lbIndex - 1 + visibleLooks.length) % visibleLooks.length; renderLB(); });
  $('#lb-next') && $('#lb-next').addEventListener('click', () => { lbIndex = (lbIndex + 1) % visibleLooks.length; renderLB(); });
  lb && lb.addEventListener('click', (e) => { if (e.target === lb) closeLB(); });
  document.addEventListener('keydown', (e) => {
    if (!lb || !lb.classList.contains('is-open')) {
      if (e.key === 'Escape' && drawer.classList.contains('is-open')) setDrawer(false);
      return;
    }
    if (e.key === 'Escape') closeLB();
    if (e.key === 'ArrowRight') $('#lb-next').click();
    if (e.key === 'ArrowLeft') $('#lb-prev').click();
  });

  /* ------------------------------------------------------------------
     FAQ: one open at a time
     ------------------------------------------------------------------ */
  $$('.faq-item').forEach((d) => d.addEventListener('toggle', () => {
    if (d.open) $$('.faq-item').forEach((o) => { if (o !== d) o.open = false; });
  }));

  /* ------------------------------------------------------------------
     Open-now indicator (Europe/Madrid)
     ------------------------------------------------------------------ */
  const openEl = $('#open-now');
  function updateOpenNow() {
    if (!openEl) return;
    let schedule;
    try {
      schedule = JSON.parse(openEl.dataset.hours || '{}');
      const special = JSON.parse(openEl.dataset.special || 'null');
      if (special && special.until) {
        const today = new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Madrid' }).format(new Date());
        if (today <= special.until) schedule = special;
      }
    } catch (e) { return; }
    const parts = new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Madrid', weekday: 'short', hour: '2-digit', minute: '2-digit', hour12: false }).formatToParts(new Date());
    const wd = parts.find((p) => p.type === 'weekday').value.toLowerCase().slice(0, 3);
    const hh = parseInt(parts.find((p) => p.type === 'hour').value, 10);
    const mm = parseInt(parts.find((p) => p.type === 'minute').value, 10);
    const now = hh * 60 + mm;
    const ranges = schedule[wd] || [];
    const open = ranges.some(([a, b]) => {
      const [ah, am] = a.split(':').map(Number);
      const [bh, bm] = b.split(':').map(Number);
      return now >= ah * 60 + am && now < bh * 60 + bm;
    });
    openEl.classList.toggle('is-open', open);
    $('span', openEl).textContent = open ? t('visit.openNow') : t('visit.closedNow');
  }

  /* ------------------------------------------------------------------
     Appointment form -> WhatsApp
     ------------------------------------------------------------------ */
  const form = $('#appointment-form');
  const feedback = $('#form-feedback');
  form && form.addEventListener('submit', (e) => {
    e.preventDefault();
    const data = new FormData(form);
    if (!String(data.get('name') || '').trim() || !String(data.get('contact') || '').trim() || !String(data.get('message') || '').trim()) {
      feedback.textContent = t('form.error');
      return;
    }
    const service = data.get('service') || '';
    const lines = [
      `Hola Carmela 👋`,
      `Nombre: ${data.get('name') || ''}`,
      `Contacto: ${data.get('contact') || ''}`,
      `Servicio: ${service}`,
      data.get('garment') ? `Prenda: ${data.get('garment')}` : '',
      data.get('date') ? `Fecha deseada: ${data.get('date')}` : '',
      `Mensaje: ${data.get('message') || ''}`,
    ].filter(Boolean);
    feedback.textContent = t('form.success');
    window.open(`https://wa.me/34680674225?text=${encodeURIComponent(lines.join('\n'))}`, '_blank', 'noopener');
  });

  /* ------------------------------------------------------------------
     Dynamic magnetic buttons & tactile tilt cards (desktop)
     ------------------------------------------------------------------ */
  if (window.matchMedia('(hover: hover) and (pointer: fine)').matches && !reduceMotion) {
    $$('.btn, .circle-btn').forEach((el) => {
      el.addEventListener('mousemove', (e) => {
        const r = el.getBoundingClientRect();
        const dx = (e.clientX - r.left - r.width / 2) * 0.16;
        const dy = (e.clientY - r.top - r.height / 2) * 0.16;
        el.style.transform = `translate3d(${dx}px, ${dy}px, 0)`;
      });
      el.addEventListener('mouseleave', () => { el.style.transform = ''; });
    });

    $$('.material, .spec-card').forEach((card) => {
      card.addEventListener('mousemove', (e) => {
        const r = card.getBoundingClientRect();
        const rx = ((e.clientY - r.top) / r.height - 0.5) * -4;
        const ry = ((e.clientX - r.left) / r.width - 0.5) * 4;
        card.style.transform = `perspective(700px) rotateX(${rx}deg) rotateY(${ry}deg)`;
      });
      card.addEventListener('mouseleave', () => { card.style.transform = ''; });
    });
  }

  /* ------------------------------------------------------------------
     Interactive Garment Anatomy (6 bespoke pins)
     ------------------------------------------------------------------ */
  const pins = $$('.anatomy-pin');
  const anatomyItems = $$('.anatomy-item');
  function setAnatomy(idx) {
    pins.forEach((p) => p.classList.toggle('is-active', p.dataset.pin === idx));
    anatomyItems.forEach((it) => it.classList.toggle('is-active', it.dataset.pin === idx));
  }
  pins.forEach((p) => {
    p.addEventListener('click', () => setAnatomy(p.dataset.pin));
    p.addEventListener('mouseenter', () => setAnatomy(p.dataset.pin));
  });
  anatomyItems.forEach((it) => {
    it.addEventListener('click', () => setAnatomy(it.dataset.pin));
    it.addEventListener('mouseenter', () => setAnatomy(it.dataset.pin));
  });

  /* ------------------------------------------------------------------
     Floating Chapter Rail (desktop)
     ------------------------------------------------------------------ */
  const chapterDots = $$('.chapter-dot');
  if (chapterDots.length && 'IntersectionObserver' in window) {
    const chMap = new Map(chapterDots.map((d) => [d.getAttribute('href').slice(1), d]));
    const chIO = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        if (en.isIntersecting && chMap.has(en.target.id)) {
          chapterDots.forEach((d) => d.classList.remove('is-active'));
          chMap.get(en.target.id).classList.add('is-active');
        }
      });
    }, { rootMargin: '-40% 0px -50% 0px' });
    chMap.forEach((_, id) => { const s = document.getElementById(id); s && chIO.observe(s); });
  }

  /* ------------------------------------------------------------------
     Custom cursor
     ------------------------------------------------------------------ */
  const cursor = $('#cursor');
  if (cursor && window.matchMedia('(hover: hover) and (pointer: fine)').matches && !reduceMotion) {
    let x = -100, y = -100, cx = -100, cy = -100;
    window.addEventListener('mousemove', (e) => { x = e.clientX; y = e.clientY; cursor.classList.add('is-active'); });
    document.addEventListener('mouseleave', () => cursor.classList.remove('is-active'));
    const loop = () => {
      cx += (x - cx) * 0.2; cy += (y - cy) * 0.2;
      cursor.style.transform = `translate3d(${cx}px, ${cy}px, 0)`;
      requestAnimationFrame(loop);
    };
    loop();
    const label = $('.cursor-label', cursor);
    document.addEventListener('mouseover', (e) => {
      const target = e.target.closest('[data-cursor]');
      cursor.classList.toggle('is-hover', !!target);
      if (label) label.textContent = target ? t(target.dataset.cursor) || '' : '';
    });
  }

  /* ------------------------------------------------------------------
     Init
     ------------------------------------------------------------------ */
  const year = $('#year');
  if (year) year.textContent = new Date().getFullYear();

  if (hero && coverBtns.length) {
    let savedCover = '1';
    try { savedCover = localStorage.getItem('lpl-cover') || '1'; } catch (e) { /* ignore */ }
    setCover(savedCover);
  }

  let saved = 'es';
  try { saved = localStorage.getItem('lpl-lang') || ''; } catch (e) { /* ignore */ }
  if (!saved) {
    const nav = (navigator.language || 'es').slice(0, 2);
    saved = ['es', 'ca', 'it', 'en'].includes(nav) ? nav : 'es';
  }
  setLang(saved);
  onScroll();
})();
