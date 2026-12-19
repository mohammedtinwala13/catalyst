/*
 * CATALYST landing journey controller. No animation library required.
 *  - Atmosphere: eight fixed colour layers cross-fade (opacity only) as you move between chapters.
 *  - Progress rail (desktop) and compact indicator + chapter sheet (mobile), both real links.
 *  - Reveals via IntersectionObserver; subtle parallax via the CSS `translate` property.
 *  - Everything motion-related is skipped under prefers-reduced-motion.
 */
(function () {
  'use strict';
  const App = window.CatalystApp;
  const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  const clamp = (n, a, b) => Math.min(b, Math.max(a, n));
  const smooth = (t) => t * t * (3 - 2 * t);

  App.pages.home = {
    title: 'Connect. Build. Scale.', access: 'public', instant: true,
    render: async () => App.homeHtml(),
    bind: () => initJourney()
  };

  function initJourney() {
    const root = document.querySelector('[data-journey]');
    if (!root) return;
    const motion = !reduced();
    const chapters = [...root.querySelectorAll('.journey-chapter')];
    const N = chapters.length;
    const html = document.documentElement;
    if (motion && 'IntersectionObserver' in window) html.classList.add('js-motion');

    /* ---- atmosphere layers ---- */
    const atmo = root.querySelector('.journey-atmosphere');
    const layers = chapters.map((_, i) => { const d = document.createElement('div'); d.className = 'atm atm-' + i; atmo.append(d); return d; });

    /* ---- rail + compact indicator ---- */
    const label = (c, i) => `${String(i + 1).padStart(2, '0')} · ${c.dataset.chapter}`;
    const rail = document.createElement('nav');
    rail.className = 'journey-rail'; rail.setAttribute('aria-label', 'Page chapters');
    rail.innerHTML = `<ol>${chapters.map((c, i) => `<li><a href="#${c.id}" data-i="${i}"><span class="rail-label" aria-hidden="true">${c.dataset.chapter}</span><span class="rail-dot" aria-hidden="true"></span><span class="sr-only">Chapter ${i + 1} of ${N}: ${c.dataset.chapter}</span></a></li>`).join('')}</ol>`;
    const compact = document.createElement('nav');
    compact.className = 'journey-compact'; compact.setAttribute('aria-label', 'Page chapters');
    compact.innerHTML = `<button type="button" class="jc-button" aria-expanded="false" aria-controls="chapter-sheet"><span class="jc-count" data-jc-count>01 / ${String(N).padStart(2, '0')}</span><span class="jc-label" data-jc-label>${chapters[0].dataset.chapter}</span><span class="jc-chevron" aria-hidden="true">⌃</span><span class="jc-bar" aria-hidden="true"><i data-jc-bar></i></span></button>
      <ol id="chapter-sheet" class="jc-sheet" hidden>${chapters.map((c, i) => `<li><a href="#${c.id}" data-i="${i}"><span>${String(i + 1).padStart(2, '0')}</span>${c.dataset.chapter}</a></li>`).join('')}</ol>`;
    document.body.append(rail, compact);
    const railLinks = [...rail.querySelectorAll('a')], sheetLinks = [...compact.querySelectorAll('.jc-sheet a')];
    const btn = compact.querySelector('.jc-button'), sheet = compact.querySelector('.jc-sheet');
    const setSheet = (open) => { btn.setAttribute('aria-expanded', String(open)); sheet.hidden = !open; compact.classList.toggle('is-open', open); };
    btn.addEventListener('click', () => setSheet(sheet.hidden));
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !sheet.hidden) { setSheet(false); btn.focus(); } });
    document.addEventListener('click', (e) => { if (!sheet.hidden && !compact.contains(e.target)) setSheet(false); });

    // Jump links: native anchor scrolling does the movement (smooth unless reduced motion); we move focus to the chapter.
    const jump = (e) => {
      const a = e.target.closest('a[href^="#"]'); if (!a) return;
      const target = document.getElementById(a.getAttribute('href').slice(1)); if (!target) return;
      setSheet(false);
      if (!target.hasAttribute('tabindex')) target.setAttribute('tabindex', '-1');
      requestAnimationFrame(() => target.focus({ preventScroll: true }));
    };
    document.addEventListener('click', jump);

    /* ---- position tracking ---- */
    let anchors = [], docH = 1, active = -1;
    const measure = () => {
      const y = window.scrollY;
      anchors = chapters.map((c) => c.getBoundingClientRect().top + y + Math.min(c.offsetHeight * 0.3, window.innerHeight * 0.35));
      docH = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    };
    const position = () => {
      const y = window.scrollY + window.innerHeight * 0.5;
      if (y <= anchors[0]) return 0;
      for (let i = 0; i < N - 1; i++) if (y < anchors[i + 1]) return i + (y - anchors[i]) / Math.max(1, anchors[i + 1] - anchors[i]);
      return N - 1;
    };
    const paint = () => {
      const pos = position();
      layers.forEach((l, i) => {
        const o = i === 0 ? 1 : (motion ? smooth(clamp(pos - (i - 1), 0, 1)) : (pos >= i - 0.5 ? 1 : 0));
        l.style.opacity = o;
      });
      const idx = clamp(Math.round(pos), 0, N - 1);
      const progress = clamp(window.scrollY / docH, 0, 1);
      rail.style.setProperty('--p', progress.toFixed(4));
      compact.style.setProperty('--p', progress.toFixed(4));
      if (idx !== active) {
        active = idx;
        railLinks.forEach((a, i) => (i === idx ? a.setAttribute('aria-current', 'location') : a.removeAttribute('aria-current')));
        sheetLinks.forEach((a, i) => (i === idx ? a.setAttribute('aria-current', 'location') : a.removeAttribute('aria-current')));
        compact.querySelector('[data-jc-count]').textContent = `${String(idx + 1).padStart(2, '0')} / ${String(N).padStart(2, '0')}`;
        compact.querySelector('[data-jc-label]').textContent = chapters[idx].dataset.chapter;
        rail.dataset.active = idx; compact.classList.toggle('is-hero', idx === 0);
      }
    };

    /* ---- parallax ---- */
    const parallax = motion ? [...root.querySelectorAll('[data-parallax]')].map((el) => ({ el, k: parseFloat(el.dataset.parallax) || 0, visible: false })) : [];
    if (parallax.length && 'IntersectionObserver' in window) {
      const po = new IntersectionObserver((es) => es.forEach((e) => { const p = parallax.find((x) => x.el === e.target); if (p) p.visible = e.isIntersecting; }), { rootMargin: '15% 0px' });
      parallax.forEach((p) => po.observe(p.el));
    }
    const applyParallax = () => {
      const vh = window.innerHeight, amp = window.innerWidth < 760 ? 0.5 : 1;
      parallax.forEach((p) => {
        if (!p.visible) return;
        const r = p.el.parentElement.getBoundingClientRect();
        const off = (r.top + r.height / 2 - vh / 2) * -p.k * amp;
        p.el.style.setProperty('--py', clamp(off, -90, 90).toFixed(1) + 'px');
      });
    };

    /* ---- reveals ---- */
    if (html.classList.contains('js-motion')) {
      const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -12% 0px', threshold: 0.08 });
      root.querySelectorAll('.motion-reveal').forEach((el) => io.observe(el));
      requestAnimationFrame(() => html.classList.add('hero-ready'));
    }

    /* ---- frame loop (only while scrolling) ---- */
    let ticking = false;
    const flow = initFlow(root, motion);
    const frame = () => { ticking = false; paint(); if (motion) applyParallax(); flow(); };
    const request = () => { if (!ticking) { ticking = true; requestAnimationFrame(frame); } };
    window.addEventListener('scroll', request, { passive: true });
    window.addEventListener('resize', () => { measure(); request(); }, { passive: true });
    if ('ResizeObserver' in window) new ResizeObserver(() => { measure(); request(); }).observe(document.body);
    window.addEventListener('load', () => { measure(); request(); });
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { measure(); request(); });
    measure(); paint(); if (motion) applyParallax();

    initParticles(root, motion);
  }

  /* Scroll-linked neural paths: a few fine curves and connection points move through the viewport. */
  function initFlow(root, motion) {
    const canvas = root.querySelector('.network-flow'), ctx = canvas && canvas.getContext('2d');
    if (!ctx) return () => {};
    let w = 0, h = 0, dpr = 1;
    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 1.5); w = window.innerWidth; h = window.innerHeight;
      canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr); ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    const draw = () => {
      ctx.clearRect(0, 0, w, h);
      const y = motion ? window.scrollY * 0.0012 : 0, blue = getComputedStyle(document.documentElement).getPropertyValue('--catalyst-blue').trim() || '#287bff';
      const network = [];
      for (let lane = 0; lane < 5; lane++) {
        const points = [];
        for (let n = 0; n <= 8; n++) {
          const x = (w / 8) * n + Math.sin(y + lane * 1.4 + n * .7) * 30;
          const py = h * (.16 + lane * .16) + Math.sin(y * 1.5 + n * .72 + lane * 1.1) * Math.min(58, h * .07);
          points.push([x, py]);
        }
        ctx.beginPath(); ctx.moveTo(points[0][0], points[0][1]);
        for (let n = 1; n < points.length - 1; n++) {
          const mx = (points[n][0] + points[n + 1][0]) / 2, my = (points[n][1] + points[n + 1][1]) / 2;
          ctx.quadraticCurveTo(points[n][0], points[n][1], mx, my);
        }
        ctx.strokeStyle = blue; ctx.globalAlpha = .10; ctx.lineWidth = 1; ctx.stroke();
        network.push(points);
        points.forEach(([x, py], n) => {
          if (n % 2) return;
          ctx.beginPath(); ctx.arc(x, py, 2.1, 0, Math.PI * 2); ctx.globalAlpha = .30; ctx.fillStyle = blue; ctx.fill();
        });
      }
      for (let lane = 0; lane < network.length - 1; lane++) {
        for (let n = 0; n < network[lane].length; n++) {
          const a = network[lane][n], b = network[lane + 1][Math.min(n + (lane % 2), 8)];
          ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]);
          ctx.strokeStyle = blue; ctx.globalAlpha = .07; ctx.lineWidth = 1; ctx.stroke();
        }
      }
      ctx.globalAlpha = 1;
    };
    resize(); draw(); window.addEventListener('resize', () => { resize(); draw(); }, { passive: true });
    return draw;
  }

  /* Ambient particles: runs only while the hero is on screen and never under reduced motion. */
  function initParticles(root, motion) {
    const hero = root.querySelector('.catalyst-hero'), canvas = hero && hero.querySelector('.hero-particles');
    const ctx = canvas && canvas.getContext('2d');
    if (!ctx) return;
    let w = 0, h = 0, pts = [], raf = 0, onScreen = true;
    const resize = () => {
      const r = hero.getBoundingClientRect(), dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      w = r.width; h = r.height; canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr); ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const count = Math.min(60, Math.max(22, Math.floor((w * h) / 20000)));
      pts = Array.from({ length: count }, () => ({ x: Math.random() * w, y: Math.random() * h, r: 0.45 + Math.random() * 1.1, a: 0.18 + Math.random() * 0.45, s: 0.08 + Math.random() * 0.22, p: Math.random() * 6.28, v: Math.random() < 0.5 }));
      draw(0);
    };
    const draw = (t) => {
      ctx.clearRect(0, 0, w, h);
      for (const q of pts) {
        const tw = 0.72 + Math.sin(t * 0.0007 + q.p) * 0.28;
        ctx.beginPath(); ctx.arc(q.x, q.y, q.r, 0, Math.PI * 2); ctx.fillStyle = `rgba(${q.v ? '116,157,255' : '183,140,255'},${(q.a * tw).toFixed(3)})`; ctx.fill();
        if (motion) { q.y -= q.s * 0.28; if (q.y < -4) q.y = h + 4; }
      }
      if (motion && onScreen && !document.hidden) raf = requestAnimationFrame(draw); else raf = 0;
    };
    const start = () => { if (motion && !raf) raf = requestAnimationFrame(draw); };
    resize(); start();
    window.addEventListener('resize', resize, { passive: true });
    if ('IntersectionObserver' in window) new IntersectionObserver(([e]) => { onScreen = e.isIntersecting; if (onScreen) start(); }).observe(hero);
    document.addEventListener('visibilitychange', () => { if (!document.hidden) start(); });
  }
})();
