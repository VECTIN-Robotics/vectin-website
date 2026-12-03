const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const header = document.querySelector('.header');
const menu = document.querySelector('.menu');
const navigation = document.querySelector('#navigation');
const mobile = matchMedia('(max-width: 820px)');
const isHome = !document.body.classList.contains('detail-page');

/* menu */
const closeMenu = () => menu.setAttribute('aria-expanded', 'false');
const syncMenu = () => { menu.hidden = !mobile.matches; closeMenu(); };
syncMenu();
mobile.addEventListener('change', syncMenu);
menu.addEventListener('click', () => menu.setAttribute('aria-expanded', String(menu.getAttribute('aria-expanded') === 'false')));
navigation.addEventListener('click', (event) => {
  const link = event.target.closest('a');
  if (!link) return;
  closeMenu();
  const section = link.getAttribute('href').startsWith('#') && document.getElementById(link.hash.slice(1));
  if (section) { section.setAttribute('tabindex', '-1'); section.focus({ preventScroll: true }); }
});
document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && menu.getAttribute('aria-expanded') === 'true') { closeMenu(); menu.focus(); }
});

/* header: the logo appears once the hero logo scrolls away; the bar hides while reading down and returns on the way up */
let last = 0;
const onScroll = () => {
  const y = Math.max(0, scrollY);
  header.classList.toggle('scrolled', y > 8);
  if (y < 100 || reduced.matches || menu.getAttribute('aria-expanded') === 'true') header.classList.remove('is-tucked');
  else if (y - last > 8) header.classList.add('is-tucked');
  else if (y - last < -8) header.classList.remove('is-tucked');
  last = y;
};
addEventListener('scroll', onScroll, { passive: true });
onScroll();

/* reveal: staggered rise for siblings inside the same parent */
const reveals = document.querySelectorAll('.reveal');
reveals.forEach((el) => {
  const peers = [...el.parentElement.children].filter((c) => c.classList.contains('reveal'));
  el.style.setProperty('--d', `${peers.indexOf(el) * 0.12}s`);
});
const revealer = new IntersectionObserver((entries) => entries.forEach((e) => {
  if (e.isIntersecting) { e.target.classList.add('in'); revealer.unobserve(e.target); }
}), { threshold: 0.2, rootMargin: '0px 0px -8% 0px' });
reveals.forEach((el) => revealer.observe(el));

/* video: play only while visible; with reduced motion show a poster and native controls */
const videos = document.querySelectorAll('main video');
if (reduced.matches) videos.forEach((v) => { v.controls = true; });
else {
  const player = new IntersectionObserver((entries) => entries.forEach((e) => {
    if (e.isIntersecting && !document.hidden) e.target.play().catch(() => {});
    else e.target.pause();
  }), { threshold: 0.35 });
  videos.forEach((v) => player.observe(v));
  document.addEventListener('visibilitychange', () => { if (document.hidden) videos.forEach((v) => v.pause()); });
}

/* count-up for the result figure */
document.querySelectorAll('[data-count]').forEach((el) => {
  if (reduced.matches) return;
  const target = parseFloat(el.dataset.count), digits = Number(el.dataset.decimals || 0);
  el.textContent = (0).toFixed(digits);
  new IntersectionObserver(([e], obs) => {
    if (!e.isIntersecting) return;
    obs.disconnect();
    const start = performance.now();
    const tick = (now) => {
      const p = Math.min((now - start) / 1600, 1);
      el.textContent = (target * (1 - Math.pow(1 - p, 4))).toFixed(digits);
      if (p < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }, { threshold: 0.6 }).observe(el);
});

/* headlines: words brighten with scroll (CSS-driven); the hero headline rises once on load */
if (!reduced.matches) {
  let n = 0;
  const wrap = (node) => [...node.childNodes].forEach((child) => {
    if (child.nodeType === 3) {
      const frag = document.createDocumentFragment();
      child.textContent.split(/(\s+)/).forEach((part) => {
        if (!part.trim()) return frag.append(part);
        const span = document.createElement('span');
        span.className = 'w';
        span.style.setProperty('--i', n++);
        span.textContent = part;
        frag.append(span);
      });
      child.replaceWith(frag);
    } else if (child.nodeType === 1) wrap(child);
  });
  document.querySelectorAll('main h1, main h2:not(.no-split), main h3:not(.no-split), .footer-purpose').forEach((el) => { n = 0; wrap(el); });
  document.querySelector('.hero h1')?.classList.add('rise');
}

/* pinned scenes: scroll position drives the mission film and the horizontal applications track */
if (!reduced.matches) {
  const film = document.querySelector('[data-pin]');
  const rail = document.querySelector('[data-hscroll]');
  const loop = document.querySelector('[data-loop]');
  const clamp = (v) => Math.min(1, Math.max(0, v));
  const ease = (t) => t * t * (3 - 2 * t);
  const promptText = 'Inspect the north facade and bring back the same views tomorrow.';
  const route = film?.querySelector('#route-path');
  const drone = film?.querySelector('.route-drone');
  const typed = film?.querySelector('.prompt-text');
  if (film) {
    const len0 = route.getTotalLength();
    film.querySelectorAll('.route-dot').forEach((d, i, all) => { const q = route.getPointAtLength(len0 * i / (all.length - 1)); d.setAttribute('cx', q.x); d.setAttribute('cy', q.y); });
  }
  const reel = document.querySelector('[data-reel]');
  film?.classList.add('live');
  reel?.classList.add('live');
  loop?.classList.add('live');
  rail?.classList.add('live');
  const update = () => {
    if (film) {
      const r = film.getBoundingClientRect();
      const p = clamp(-r.top / (r.height - innerHeight));
      film.style.setProperty('--e', ease(clamp(p / 0.18)));
      const phase = p < 0.2 ? 0 : p < 0.45 ? 1 : p < 0.72 ? 2 : 3;
      film.dataset.phase = phase;
      typed.textContent = promptText.slice(0, Math.round(promptText.length * clamp((p - 0.2) / 0.2)));
      film.style.setProperty('--draw', clamp((p - 0.45) / 0.22));
      const fly = clamp((p - 0.72) / 0.28);
      const len = route.getTotalLength();
      const pt = route.getPointAtLength(len * fly);
      drone.setAttribute('transform', `translate(${pt.x} ${pt.y})`);
    }
    if (loop) {
      const stage = loop.querySelector('.loop-stage');
      const r = stage.getBoundingClientRect();
      const p = clamp(-r.top / (r.height - innerHeight));
      const n = loop.querySelectorAll('.loop-panel').length;
      const at = Math.min(n - 1, Math.floor(p * n));
      loop.querySelectorAll('.loop-panel').forEach((el, i) => { el.classList.toggle('on', i === at); el.inert = i !== at; });
      loop.querySelectorAll('.loop-nodes li').forEach((el, i) => { el.classList.toggle('on', i === at); el.classList.toggle('done', i < at); });
    }
    if (reel) {
      const r = reel.getBoundingClientRect();
      const items = reel.querySelectorAll('.recording');
      const at = Math.min(items.length - 1, Math.floor(clamp(-r.top / (r.height - innerHeight)) * items.length));
      items.forEach((el, i) => { el.classList.toggle('on', i === at); el.inert = i !== at; });
      reel.querySelectorAll('.reel-chips li').forEach((el, i) => el.classList.toggle('on', i === at));
    }
    document.querySelectorAll('[data-marquee]').forEach((el) => {
      const r = el.getBoundingClientRect();
      const p = (innerHeight - r.top) / (innerHeight + r.height);
      el.style.setProperty('--m', (p - 0.5) * -700 * Number(el.dataset.marquee) - (Number(el.dataset.marquee) < 0 ? 600 : 300));
    });
    if (rail) {
      const r = rail.getBoundingClientRect();
      const p = clamp(-r.top / (r.height - innerHeight));
      const track = rail.querySelector('.hscroll-track');
      rail.style.setProperty('--x', p * Math.max(0, track.scrollWidth - innerWidth + 2 * parseFloat(getComputedStyle(track).paddingLeft)));
    }
  };
  let queued = false;
  const tick = () => { if (!queued) { queued = true; requestAnimationFrame(() => { queued = false; update(); }); } };
  addEventListener('scroll', tick, { passive: true });
  addEventListener('resize', tick);
  update();
}
