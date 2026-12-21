/* La Poderosa Lab Atelier · social.js — dock de redes anclado en todas las páginas */
(function () {
  if (document.querySelector('.social-dock')) return;

  const lang = (document.documentElement.lang || 'es').slice(0, 2);
  const T = {
    es: { label: 'Síguenos', ig: 'Instagram', fb: 'Facebook', wa: 'WhatsApp', mail: 'Escríbenos', aria: 'Redes sociales' },
    en: { label: 'Follow', ig: 'Instagram', fb: 'Facebook', wa: 'WhatsApp', mail: 'Email us', aria: 'Social media' },
    ca: { label: 'Segueix-nos', ig: 'Instagram', fb: 'Facebook', wa: 'WhatsApp', mail: 'Escriu-nos', aria: 'Xarxes socials' }
  };
  const t = T[lang] || T.es;

  const icons = {
    ig: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5.2" fill="none" stroke="currentColor" stroke-width="1.8"/><circle cx="12" cy="12" r="4.1" fill="none" stroke="currentColor" stroke-width="1.8"/><circle cx="17.2" cy="6.8" r="1.2"/></svg>',
    fb: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M13.5 21v-7.700h2.600l.4-3h-3V8.400c0-.9.2-1.500 1.500-1.500h1.600V4.200c-.3 0-1.200-.1-2.300-.1-2.300 0-3.900 1.400-3.900 4v2.200H7.800v3h2.600V21h3.100z"/></svg>',
    wa: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2a10 10 0 0 0-8.600 15.100L2 22l5-1.300A10 10 0 1 0 12 2zm0 18.200c-1.500 0-3-.4-4.200-1.200l-.3-.2-3 .8.8-2.900-.2-.3A8.200 8.200 0 1 1 12 20.200zm4.500-6.100c-.2-.1-1.500-.7-1.700-.8-.2-.1-.4-.1-.6.100l-.8 1c-.1.200-.3.200-.5.100a6.700 6.700 0 0 1-3.300-2.900c-.2-.4.200-.4.700-1.300.1-.2 0-.3 0-.4l-.8-1.800c-.2-.5-.4-.4-.6-.4h-.5c-.2 0-.5.100-.7.300-.2.300-.9.900-.9 2.200s.9 2.500 1.100 2.700c.1.200 1.800 2.800 4.400 3.900 1.600.7 2.200.7 3 .6.500-.1 1.500-.6 1.700-1.200.2-.6.2-1.100.2-1.200-.1-.1-.3-.2-.5-.3z"/></svg>',
    mail: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 5h16a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2zm0 2v.5l8 5 8-5V7H4zm16 10V9.900l-8 5-8-5V17h16z"/></svg>'
  };

  const links = [
    { k: 'ig', cls: 'is-ig', href: 'https://www.instagram.com/la_poderosa_lab/', label: t.ig },
    { k: 'fb', cls: 'is-fb', href: 'https://www.facebook.com/LaPoderosa.dressmaker/', label: t.fb },
    { k: 'wa', cls: 'is-wa', href: 'https://wa.me/34680674225', label: t.wa },
    { k: 'mail', cls: 'is-mail', href: 'mailto:roscianocarmela@gmail.com', label: t.mail }
  ];

  const nav = document.createElement('nav');
  nav.className = 'social-dock';
  nav.setAttribute('aria-label', t.aria);
  nav.innerHTML =
    '<button type="button" class="social-dock__toggle" aria-expanded="false" aria-label="' + t.label + '"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21s-7.5-4.6-9.5-9.2C1.200 8.800 3 5.500 6.200 5.500c2 0 3.200 1 3.800 2.100.6-1.100 1.800-2.100 3.800-2.100 3.200 0 5 3.300 3.700 6.300C19.500 16.400 12 21 12 21z"/></svg></button>' +
    '<span class="social-dock__label">' + t.label + '</span>' +
    '<span class="social-dock__thread" aria-hidden="true"></span>' +
    links.map(function (l) {
      const ext = l.href.indexOf('http') === 0 ? ' target="_blank" rel="noopener"' : '';
      return '<a class="' + l.cls + '" href="' + l.href + '"' + ext + ' aria-label="' + l.label + '" data-tip="' + l.label + '">' + icons[l.k] + '</a>';
    }).join('');
  document.body.appendChild(nav);

  // Móvil: el dock se pliega en un botón y se abre al tocarlo
  const tog = nav.querySelector('.social-dock__toggle');
  tog.addEventListener('click', function (e) {
    e.stopPropagation();
    const open = nav.classList.toggle('is-open');
    tog.setAttribute('aria-expanded', open ? 'true' : 'false');
  });
  document.addEventListener('click', function (e) {
    if (!nav.contains(e.target)) { nav.classList.remove('is-open'); tog.setAttribute('aria-expanded', 'false'); }
  });

  // Aparece con una pequeña entrada una vez cargada la página
  window.setTimeout(function () { nav.classList.add('is-visible'); }, 1400);
})();
