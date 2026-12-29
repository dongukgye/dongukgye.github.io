(() => {
  const params = new URLSearchParams(location.search);
  const isStatic = params.has('static');
  const root = document.documentElement;
  if (isStatic) root.classList.add('static');

  // ---------- i18n ----------
  const nodes = [...document.querySelectorAll('[data-i18n]')];
  const ko = {};
  nodes.forEach(n => { ko[n.dataset.i18n] = n.innerHTML; });
  const dict = { ko, en: window.I18N.en };
  const langBtn = document.querySelector('.lang');
  function setLang(l) {
    nodes.forEach(n => { const v = dict[l][n.dataset.i18n]; if (v != null) n.innerHTML = v; });
    root.lang = l;
    langBtn.querySelectorAll('span').forEach(s => s.classList.toggle('on', s.dataset.l === l));
    try { localStorage.setItem('lang', l); } catch (e) {}
    if (window.ScrollTrigger) ScrollTrigger.refresh();
  }
  const start = params.get('lang') || (() => { try { return localStorage.getItem('lang'); } catch (e) { return null; } })() || 'ko';
  setLang(start === 'en' ? 'en' : 'ko');
  langBtn.addEventListener('click', () => setLang(root.lang === 'ko' ? 'en' : 'ko'));

  // ---------- counters ----------
  const counters = [...document.querySelectorAll('.count')];
  const fmt = v => Math.round(v).toLocaleString('en-US');

  if (isStatic || !window.gsap || matchMedia('(prefers-reduced-motion: reduce)').matches) {
    counters.forEach(c => { c.textContent = fmt(+c.dataset.to); });
    return;
  }

  gsap.registerPlugin(ScrollTrigger);
  const ease = 'power4.out';

  // hero intro
  const tl = gsap.timeline({ defaults: { ease } });
  tl.from('.hero__title .split', { yPercent: 115, rotate: 3, duration: 1.3, stagger: 0.12 })
    .from('.hero .reveal-up', { y: 24, opacity: 0, duration: 1, stagger: 0.1 }, '-=0.9')
    .from('.hero__orb', { scale: 0.6, opacity: 0, duration: 2, ease: 'power2.out' }, 0)
    .from('.nav', { y: -20, opacity: 0, duration: 0.8 }, 0.3);

  // orb drift on scroll
  gsap.to('.hero__orb', { yPercent: 40, xPercent: -10, ease: 'none',
    scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });
  gsap.to('.hero__title', { yPercent: -18, opacity: 0.2, ease: 'none',
    scrollTrigger: { trigger: '.hero', start: 'center center', end: 'bottom top', scrub: true } });


  // hero layered screenshots — move the whole frame (CSS var → `translate`, so the 3D tilt in CSS stays)
  gsap.from('.hs', { '--ty': '180px', opacity: 0, duration: 1.8, stagger: 0.12, ease: 'expo.out', delay: 0.3 });
  gsap.from('.hero__outline', { xPercent: -8, opacity: 0, duration: 2, ease: 'power3.out', delay: 0.6 });
  gsap.utils.toArray('.hs').forEach((h, i) => {
    gsap.fromTo(h, { '--py': '0px' }, { '--py': `${-(60 + i * 45)}px`, ease: 'none', immediateRender: false,
      scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });
  });
  gsap.to('.hero__outline', { xPercent: -14, ease: 'none',
    scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });

  // ghost section numbers drift
  gsap.utils.toArray('.sec-ghost').forEach(g => {
    gsap.fromTo(g, { yPercent: -30 }, { yPercent: -80, ease: 'none',
      scrollTrigger: { trigger: g.parentElement, start: 'top bottom', end: 'bottom top', scrub: true } });
  });

  // stage depth
  gsap.utils.toArray('.stage').forEach(st => {
    const bg = st.querySelector('.stage__bg');
    if (bg) gsap.fromTo(bg, { backgroundPosition: 'center 20%' }, { backgroundPosition: 'center 70%', ease: 'none',
      scrollTrigger: { trigger: st, start: 'top bottom', end: 'bottom top', scrub: true } });
    const back = st.querySelector('.st-back, .hp-1');
    if (back) gsap.to(back, { y: 60, ease: 'none', scrollTrigger: { trigger: st, start: 'top bottom', end: 'bottom top', scrub: true } });
    gsap.from(st.querySelectorAll('.stage__badge, .stage__note'), { y: 60, opacity: 0, duration: 1.2, ease,
      scrollTrigger: { trigger: st, start: 'top 60%' } });
    gsap.from(st, { scale: 0.94, duration: 1.6, ease: 'expo.out', scrollTrigger: { trigger: st, start: 'top 90%' } });
  });

  // intro
  gsap.from('.intro__photo', { y: 80, rotate: -4, opacity: 0, duration: 1.4, ease, scrollTrigger: { trigger: '.intro', start: 'top 85%' } });
  gsap.from('.intro__text > *', { y: 40, opacity: 0, duration: 1.1, stagger: 0.08, ease, scrollTrigger: { trigger: '.intro', start: 'top 80%' } });
  gsap.fromTo('.intro__photo img', { yPercent: -2, scale: 1.05 }, { yPercent: 2, scale: 1.05, ease: 'none', scrollTrigger: { trigger: '.intro', start: 'top bottom', end: 'bottom top', scrub: true } });

  // counters
  counters.forEach(c => {
    const o = { v: 0 };
    gsap.to(o, { v: +c.dataset.to, duration: 1.8, ease: 'power2.out', onUpdate: () => { c.textContent = fmt(o.v); },
      scrollTrigger: { trigger: c, start: 'top 85%', once: true } });
  });
  gsap.from('.stat', { y: 40, opacity: 0, duration: 1, stagger: 0.1, ease,
    scrollTrigger: { trigger: '.stats', start: 'top 85%' } });

  // generic reveals (outside hero)
  gsap.utils.toArray('section:not(.hero) .reveal-up').forEach(el => {
    gsap.from(el, { y: 50, opacity: 0, duration: 1.1, ease, scrollTrigger: { trigger: el, start: 'top 88%' } });
  });
  gsap.utils.toArray('.about__grid, .others__row').forEach(g => {
    gsap.from(g.querySelectorAll('.reveal-card'), { y: 70, opacity: 0, duration: 1.1, stagger: 0.12, ease,
      scrollTrigger: { trigger: g, start: 'top 82%' } });
  });

  // projects
  gsap.utils.toArray('.project').forEach(p => {
    gsap.from(p.querySelector('.project__name .split'), { yPercent: 105, duration: 1.2, ease,
      scrollTrigger: { trigger: p, start: 'top 80%' } });
    gsap.from(p.querySelectorAll('.project__meta, .project__name small, .lead, .feat li, .stack, .mini-stats, .links'),
      { y: 30, opacity: 0, duration: 0.9, stagger: 0.05, ease, scrollTrigger: { trigger: p.querySelector('.project__body'), start: 'top 80%' } });
    p.querySelectorAll('.clip').forEach((f, i) => {
      gsap.fromTo(f, { clipPath: 'inset(100% 0% 0% 0% round 16px)' },
        { clipPath: 'inset(0% 0% 0% 0% round 16px)', duration: 1.4, delay: i * 0.15, ease: 'expo.out',
          scrollTrigger: { trigger: f, start: 'top 85%' } });
      gsap.fromTo(f.querySelector('img'), { scale: 1.25 }, { scale: 1, duration: 1.8, delay: i * 0.15, ease: 'expo.out',
        scrollTrigger: { trigger: f, start: 'top 85%' } });
    });
    p.querySelectorAll('.parallax').forEach(f => {
      gsap.to(f, { yPercent: -18, ease: 'none', scrollTrigger: { trigger: p, start: 'top bottom', end: 'bottom top', scrub: true } });
    });
  });

  // timeline line draw + items
  gsap.fromTo('.timeline__line span', { scaleY: 0 }, { scaleY: 1, ease: 'none',
    scrollTrigger: { trigger: '.timeline', start: 'top 70%', end: 'bottom 70%', scrub: true } });
  root.classList.add('hl-anim');
  gsap.utils.toArray('.tl').forEach(t => {
    gsap.from(t, { x: 40, opacity: 0, duration: 1, ease, scrollTrigger: { trigger: t, start: 'top 85%', onEnter: () => t.classList.add('on') } });
  });

  // contact
  gsap.from('.contact__title .split', { yPercent: 105, duration: 1.3, ease, scrollTrigger: { trigger: '.contact', start: 'top 75%' } });
  gsap.from('.contact__links .btn', { y: 30, opacity: 0, duration: 1, stagger: 0.1, ease, clearProps: 'transform', scrollTrigger: { trigger: '.contact', start: 'top 75%' } });

  // recompute trigger positions once images and fonts have loaded
  addEventListener('load', () => ScrollTrigger.refresh());
})();
