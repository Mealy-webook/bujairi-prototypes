/* =========================================================
   Option D2 · Pass-first, revised to the Diriyah feedback
   (Diriyah-only identity, diriyah.sa cards / buttons / footer)
   - 3D Diriyah Access pass: drag to spin (custom inertia +
     spring settle), idle float, angle-driven sheen, flip button
   - scroll: the stub tears along the perforation, motifs burst,
     the stub flies to a docked "Book" ticket
   - restaurants: swipeable card stack with fling + full list
   - hours with live Riyadh open-now status, FAQ
   All facts come from window.BJ (../assets/shared/data.js).
   ========================================================= */
(() => {
  const BJ = window.BJ;
  if (!BJ) return;
  const REDUCED = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const FINE = matchMedia('(hover: hover) and (pointer: fine)').matches;
  const HAS_GSAP = !!(window.gsap && window.ScrollTrigger);
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const range = (p, a, b) => clamp((p - a) / (b - a));
  const easeOut = (t) => 1 - Math.pow(1 - t, 3);
  const easeIn = (t) => t * t * t;
  const easeIO = (t) => (t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
  const pad = (n) => String(n).padStart(2, '0');
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const ROOT = '../';
  const ico = (id, cls = 'ico') => `<svg class="${cls}" aria-hidden="true"><use href="icons.svg#${id}"/></svg>`;
  const DIA = ico('m-dia', 'm m--dia');
  const TRIS = `<span class="m-col" aria-hidden="true">${ico('m-tri', 'm m--tri').repeat(3)}</span>`;

  if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
  window.scrollTo(0, 0);

  /* ---------------------------------------------------------
     Facts + links from data.js
     --------------------------------------------------------- */
  $$('[data-link]').forEach((a) => { const u = BJ.links[a.dataset.link]; if (u) a.href = u; });
  const fills = {
    entry: BJ.access.entry,
    note: BJ.access.note,
    phone: BJ.links.phoneLabel,
    kafd: BJ.facts.fromKAFD,
    ruh: BJ.facts.fromRUH,
    since: BJ.facts.since,
  };
  $$('[data-fill]').forEach((el) => {
    const k = el.dataset.fill;
    if (k === 'includes') el.innerHTML = BJ.access.includes.map((t) => `<li>${esc(t)}</li>`).join('');
    else if (k === 'welcome') el.innerHTML = BJ.facts.welcome.map((t) => `<li>${DIA}${esc(t)}</li>`).join('');
    else if (fills[k]) el.textContent = fills[k];
  });

  /* ---------------------------------------------------------
     Rough "yesterday" edges (deterministic, scale-safe)
     --------------------------------------------------------- */
  function seeded(seed) {
    let s = seed >>> 0;
    return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
  }
  function makeEdgeNoise(seed, n = 48) {
    const rnd = seeded(seed);
    const edges = [];
    for (let e = 0; e < 4; e++) {
      const ph1 = rnd() * 6.28, ph2 = rnd() * 6.28, arr = [];
      for (let i = 0; i <= n; i++) {
        const t = i / n;
        arr.push(Math.sin(t * 12.57 + ph1) * .35 + Math.sin(t * 31.4 + ph2) * .2 + (rnd() - .5) * 1.1);
      }
      edges.push(arr.map((v, i) => (arr[i - 1] ?? v) * .25 + v * .5 + (arr[i + 1] ?? v) * .25));
    }
    return edges;
  }
  function roughPoly(amp, noise, rough = { t: 1, r: 1, b: 1, l: 1 }) {
    const pts = [], n = noise[0].length - 1;
    for (let i = 0; i < n; i++) pts.push([i / n * 100, rough.t ? noise[0][i] * amp + amp : 0]);
    for (let i = 0; i < n; i++) pts.push([100 - (rough.r ? noise[1][i] * amp + amp : 0), i / n * 100]);
    for (let i = 0; i < n; i++) pts.push([100 - i / n * 100, 100 - (rough.b ? noise[2][i] * amp + amp : 0)]);
    for (let i = 0; i < n; i++) pts.push([rough.l ? noise[3][i] * amp + amp : 0, 100 - i / n * 100]);
    return 'polygon(' + pts.map(([x, y]) => `${x.toFixed(2)}% ${y.toFixed(2)}%`).join(',') + ')';
  }
  const RB = { t: 0, r: 1, b: 1, l: 0 };
  const ROUGH = {
    'hero-a': [11, .9], 'hero-win': [12, 1.2, RB],
    'pass-a': [5, 1.6], 'pass-win': [8, 1.6, RB],
    'close-a': [31, 1.1], 'close-win': [32, 1.4, RB],
  };
  function applyRough(el) {
    const k = el.dataset.rough;
    const m = /^op-(a|win)-(\d)$/.exec(k);
    const cfg = m ? [m[1] === 'a' ? 40 + +m[2] : 50 + +m[2], m[1] === 'a' ? 1.2 : 1.6, m[1] === 'a' ? undefined : RB] : ROUGH[k];
    if (cfg) el.style.clipPath = roughPoly(cfg[1], makeEdgeNoise(cfg[0]), cfg[2]);
  }

  /* ---------------------------------------------------------
     Build data-driven sections
     --------------------------------------------------------- */
  // What your pass opens — three equal panels
  const R = BJ.restaurants;
  const PANELS = [
    { title: 'Bujairi Terrace', inc: BJ.access.includes[0], txt: BJ.copy.about, img: BJ.photos.plazaDusk, href: '#visit', label: 'Opening hours' },
    { title: 'At-Turaif', inc: BJ.access.includes[1], txt: BJ.copy.turaif, img: BJ.photos.turaifDay, href: '#visit', label: 'At-Turaif hours' },
    { title: 'Cafés & restaurants', inc: BJ.access.includes[2], txt: 'From Saudi and Bahraini kitchens to Thai, French and Italian. A pass does not hold a table, so reserve the one you’d like separately.', img: BJ.photos.dining, href: '#dining', label: `Browse all ${R.length}` },
  ];
  const panelsEl = $('[data-panels]');
  panelsEl.innerHTML = PANELS.map((p) => `
    <article class="oc">
      <a class="card" href="${p.href}" aria-label="${esc(p.title)}: ${esc(p.label)}">
        <span class="card__straight" aria-hidden="true">${TRIS}</span>
        <span class="card__frame"><span class="card__img"><img src="${ROOT}${p.img}" alt="" loading="lazy" /></span><span class="card__title">${esc(p.title)}</span></span>
      </a>
      <p class="oc__inc">${esc(p.inc)}</p>
      <p class="oc__txt">${esc(p.txt).replace(/At-Turaif/g, '<span class="nb">$&</span>')}</p>
      <a class="link" href="${p.href}">${esc(p.label)}<i class="arr" aria-hidden="true"></i></a>
    </article>`).join('');

  // Restaurants: card stack + list
  const deck = $('[data-deck]');
  deck.innerHTML = R.map((r, i) => {
    const no = !!r.note;
    return `
    <article class="rc" data-i="${i}" aria-label="${esc(r.name)}, ${i + 1} of ${R.length}">
      <div class="rc__media">
        <span class="ix"><i class="ix__straight"></i><span class="ix__organic"><img src="${ROOT}${r.img}" alt="" ${i < 3 ? '' : 'loading="lazy"'} draggable="false" /></span></span>
        ${no ? `<span class="rc__flag">${esc(r.note)}</span>` : ''}
      </div>
      <div class="rc__body">
        <p class="lbl">${esc(r.type)}</p>
        <h3 class="rc__name">${esc(r.name)}</h3>
        <div class="rc__row">
          <span class="rc__pass${no ? ' is-no' : ''}">${DIA}${no ? esc(r.note) : 'Pass accepted'}</span>
          <a class="btn btn--primary btn--sm" href="${r.url}" target="_blank" rel="noopener" aria-label="Reserve at ${esc(r.name)} (opens in a new tab)"><span>Reserve</span>${ico('ext')}</a>
        </div>
      </div>
    </article>`;
  }).join('');
  const allList = $('[data-all]');
  allList.innerHTML = R.map((r, i) => `
    <li>
      <span class="all__n" aria-hidden="true">${pad(i + 1)}</span>
      <button class="all__jump" type="button" data-jump="${i}" aria-label="Show ${esc(r.name)} in the card stack"><b>${esc(r.name)}</b><small>${esc(r.type)}${r.note ? ' · ' + esc(r.note) : ''}</small></button>
      <a class="all__go${r.note ? ' is-no' : ''}" href="${r.url}" target="_blank" rel="noopener" aria-label="Reserve at ${esc(r.name)} (opens in a new tab)">Reserve${ico('ext')}</a>
    </li>`).join('');
  $('[data-total]').textContent = pad(R.length);

  // Hours
  $$('[data-hours]').forEach((dl) => {
    dl.innerHTML = BJ.hours[dl.dataset.hours].map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join('');
  });

  // FAQ (native disclosure)
  $('[data-faq]').innerHTML = BJ.faq.map(([q, a]) => `
    <details class="qa">
      <summary>${esc(q)}<span class="plus" aria-hidden="true"></span></summary>
      <div class="qa__a"><p>${esc(a)}</p></div>
    </details>`).join('');

  $$('[data-rough]').forEach(applyRough);

  // headline lines
  $$('[data-lines] > span').forEach((s, i) => {
    const ln = document.createElement('span');
    ln.className = 'ln';
    ln.style.setProperty('--i', i);
    s.replaceWith(ln);
    ln.appendChild(s);
  });

  /* ---------------------------------------------------------
     Smooth scroll
     --------------------------------------------------------- */
  const navEl = $('[data-nav]');
  let lenis = null;
  if (!REDUCED && window.Lenis) {
    lenis = new Lenis({ duration: 1.1, smoothWheel: true });
    if (HAS_GSAP) {
      lenis.on('scroll', ScrollTrigger.update);
      gsap.ticker.add((t) => lenis.raf(t * 1000));
      gsap.ticker.lagSmoothing(0);
    } else {
      const raf = (t) => { lenis.raf(t); requestAnimationFrame(raf); };
      requestAnimationFrame(raf);
    }
  }
  function scrollToEl(target) {
    const off = -navEl.offsetHeight - 8;
    if (lenis) lenis.scrollTo(target === 0 ? 0 : target, { offset: target === 0 ? 0 : off, duration: 1.4 });
    else window.scrollTo({ top: target === 0 ? 0 : target.getBoundingClientRect().top + scrollY + off, behavior: REDUCED ? 'auto' : 'smooth' });
  }
  document.addEventListener('click', (e) => {
    const a = e.target.closest('a[href^="#"]');
    if (!a) return;
    const id = a.getAttribute('href');
    if (id === '#main') return;
    const t = id === '#top' ? 0 : $(id);
    if (t === null) return;
    e.preventDefault();
    scrollToEl(t);
  });
  const onScroll = () => navEl.classList.toggle('is-scrolled', scrollY > 8);
  addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* =========================================================
     THE PASS
     ========================================================= */
  const hero = $('[data-hero]');
  const stage = $('[data-stage]');
  const pass = $('[data-pass]');
  const body = $('[data-body]');
  const mainPiece = $('.piece--main', pass);
  const stubPiece = $('[data-stub]');
  const stubFront = $('.face--front', stubPiece);
  const shadow = $('[data-shadow]');
  const burst = $('[data-burst]');
  const flipBtn = $('[data-flip]');
  const flipLabel = $('[data-flip-label]');

  // the tear: one contour shared by both pieces so they fit like a jigsaw
  function tearClip() {
    const W = pass.clientWidth;
    const Hm = mainPiece.clientHeight, Hs = stubPiece.clientHeight;
    const amp = parseFloat(getComputedStyle(stage).getPropertyValue('--amp')) || 6;
    const r = 8, a = amp * .8;
    const n = Math.max(30, Math.round(W / 4));
    const rnd = seeded(77);
    const xs = [], ys = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n;
      xs.push(r + t * (W - 2 * r));
      const v = Math.sin(t * 17 + 1.3) * .3 + Math.sin(t * 53 + .4) * .25 + (rnd() - .5) * 1.3;
      ys.push(i === 0 || i === n ? 0 : clamp(v, -1, 1) * a);
    }
    const arc = (cx, cy, a0, a1, steps = 6) => {
      const out = [];
      for (let i = 0; i <= steps; i++) { const th = (a0 + (a1 - a0) * i / steps) * Math.PI / 180; out.push([cx + r * Math.cos(th), cy + r * Math.sin(th)]); }
      return out;
    };
    const poly = (pts) => 'polygon(' + pts.map(([x, y]) => `${x.toFixed(1)}px ${y.toFixed(1)}px`).join(',') + ')';
    const build = (yy) => {
      const L = Hm - amp;
      const main = [[0, 0], [W, 0], ...arc(W, L, -90, -180)];
      for (let i = n; i >= 0; i--) main.push([xs[i], L + yy[i] + .8]);   // hairline overlap hides the AA seam
      main.push(...arc(0, L, 0, -90));
      const Ls = amp;
      const stub = [...arc(0, Ls, 90, 0)];
      for (let i = 0; i <= n; i++) stub.push([xs[i], Ls + yy[i]]);
      stub.push(...arc(W, Ls, 180, 90), [W, Hs], [0, Hs]);
      return { main: poly(main), stub: poly(stub) };
    };
    const front = build(ys), back = build(ys.slice().reverse()); // back faces are mirrored
    $$('[data-clip="main"]', pass).forEach((f) => { f.style.clipPath = f.classList.contains('face--back') ? back.main : front.main; });
    $$('[data-clip="stub"]', pass).forEach((f) => { f.style.clipPath = f.classList.contains('face--back') ? back.stub : front.stub; });
  }

  // burst particles (brand triangle motif, Tan / Ethel)
  const PARTS = [];
  {
    const rnd = seeded(2025);
    for (let i = 0; i < 26; i++) {
      const el = document.createElement('i');
      if (i % 3 === 2) el.className = 'e';
      burst.appendChild(el);
      const side = rnd() < .5 ? -1 : 1;
      const ang = (side < 0 ? Math.PI : 0) + (rnd() - .5) * 1.9;
      PARTS.push({ el, fx: rnd(), ang, dist: .35 + rnd() * .55, rot: (rnd() - .5) * 540, sc: .7 + rnd() * .9, lift: .15 + rnd() * .35, delay: rnd() * .25 });
    }
  }

  const S = {
    ry: REDUCED ? 0 : -330, rx: REDUCED ? 0 : 14, vy: 0, vx: 0, target: 0,
    drag: false, px: 0, py: 0, pt: 0, moved: 0,
    hx: 0, hy: 0, thx: 0, thy: 0, idle: 0,
    tear: 0, visible: true, running: false, W: 340,
  };

  function flipState() {
    const back = (((Math.round(S.target / 180)) % 2) + 2) % 2 === 1;
    flipBtn.setAttribute('aria-pressed', String(back));
    flipLabel.textContent = back ? 'See the front' : 'See the back';
  }
  function flip(dir = 1) {
    S.target = Math.round(S.ry / 180) * 180 + 180 * dir;
    if (REDUCED) { S.ry = S.target; render(performance.now()); }
    flipState();
  }
  flipBtn.addEventListener('click', () => flip(1));
  pass.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowRight') { e.preventDefault(); flip(1); }
    else if (e.key === 'ArrowLeft') { e.preventDefault(); flip(-1); }
    else if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); flip(1); }
  });

  // drag to spin
  pass.addEventListener('pointerdown', (e) => {
    if (e.button !== 0) return;
    S.drag = true; S.px = e.clientX; S.py = e.clientY; S.pt = performance.now(); S.vy = 0; S.vx = 0;
    pass.setPointerCapture?.(e.pointerId);
    pass.classList.add('is-dragging');
  });
  pass.addEventListener('pointermove', (e) => {
    if (!S.drag) return;
    const now = performance.now();
    const dx = e.clientX - S.px, dy = e.clientY - S.py;
    const dt = Math.max(1, now - S.pt);
    const k = 320 / Math.max(240, S.W) * .5;
    S.ry += dx * k;
    if (e.pointerType === 'mouse') S.rx = clamp(S.rx - dy * .25, -28, 28);
    const inst = (dx * k) / (dt / 16.667);
    S.vy = S.vy * .4 + inst * .6;
    S.px = e.clientX; S.py = e.clientY; S.pt = now;
    if (REDUCED) render(now);
  });
  const release = () => {
    if (!S.drag) return;
    S.drag = false;
    pass.classList.remove('is-dragging');
    if (performance.now() - S.pt > 90) S.vy *= .2;          // held still before letting go
    S.vy = clamp(S.vy, -40, 40);
    S.target = Math.round((S.ry + S.vy * 9) / 180) * 180;   // project the throw, land on a face
    if (REDUCED) { S.ry = S.target; S.rx = 0; render(performance.now()); }
    flipState();
  };
  pass.addEventListener('pointerup', release);
  pass.addEventListener('pointercancel', release);
  pass.addEventListener('lostpointercapture', release);

  // hover tilt (fine pointers)
  if (FINE && !REDUCED) {
    stage.addEventListener('pointermove', (e) => {
      const r = stage.getBoundingClientRect();
      S.thx = clamp(((e.clientX - r.left) / r.width - .5) * 2, -1, 1);
      S.thy = clamp(((e.clientY - r.top) / r.height - .5) * 2, -1, 1);
    });
    stage.addEventListener('pointerleave', () => { S.thx = 0; S.thy = 0; });
  }

  let last = performance.now();
  function render(now) {
    const dt = Math.min(64, now - last); last = now;
    const f = dt / 16.667;
    if (!REDUCED) {
      if (!S.drag) {
        if (S.tear > .02) S.target = Math.round(S.ry / 360) * 360;  // turn to the front while the stub tears
        S.vy += (S.target - S.ry) * .012 * f;   // spring toward the nearest face
        S.vy *= Math.pow(.9, f);                // friction (the inertia)
        S.ry += S.vy * f;
        S.vx += (S.thy * -6 - S.rx) * .02 * f;
        S.vx *= Math.pow(.86, f);
        S.rx += S.vx * f;
      }
      S.hx += (S.thx - S.hx) * .08 * f;
      const settled = !S.drag && Math.abs(S.vy) < .4;
      S.idle = clamp(S.idle + (settled ? .008 : -.06) * f);
    }
    const t = now / 1000;
    const fl = REDUCED ? 0 : easeIO(S.idle) * (1 - clamp(S.tear * 3));
    const fy = Math.sin(t * 1.1) * 8 * fl;
    const ry = S.ry + Math.sin(t * .55) * 7 * fl + S.hx * 9 * (1 - S.tear);
    const rx = S.rx + Math.sin(t * .8) * 3 * fl;
    const rz = Math.sin(t * .7) * 1.2 * fl;
    body.style.transform = `translate3d(0, ${fy.toFixed(2)}px, 0) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg) rotateZ(${rz.toFixed(2)}deg)`;
    const rad = ry * Math.PI / 180;
    body.style.setProperty('--sx', (50 + Math.sin(rad) * 70 + rx * 2).toFixed(1) + '%');
    body.style.setProperty('--so', (.3 + .6 * Math.abs(Math.sin(rad)) + Math.abs(rx) * .01).toFixed(3));
    const sx = Math.max(.16, Math.abs(Math.cos(rad)));
    shadow.style.transform = `translateY(${(fy * .3).toFixed(2)}px) scaleX(${sx.toFixed(3)}) scaleY(${(1 - fy / 40).toFixed(3)})`;
    shadow.style.opacity = (.85 - fy / 30).toFixed(3);
    renderTear();
  }
  function loop(now) {
    if (S.visible || S.drag) render(now);
    else last = now;
    requestAnimationFrame(loop);
  }

  /* ---------- the tear (scroll-driven) ---------- */
  let lastTear = -1;
  function renderTear() {
    const p = S.tear;
    if (p === lastTear) return;
    lastTear = p;
    const peel = easeIO(range(p, .1, .42));
    const fall = easeIn(range(p, .38, .7));
    stubPiece.style.transform = p <= 0 ? '' :
      `translate3d(${(peel * 6 + fall * 24).toFixed(2)}px, ${(peel * 22 + fall * 70).toFixed(2)}px, ${(peel * 36).toFixed(2)}px) rotateX(${(peel * 24).toFixed(2)}deg) rotateZ(${(peel * -6 - fall * 8).toFixed(2)}deg)`;
    stubPiece.style.setProperty('--fade', (1 - range(p, .5, .62)).toFixed(3));
    body.style.setProperty('--perf', (1 - peel * .8).toFixed(3));
    // motifs burst out of the tear
    const b = range(p, .12, .72);
    const W = S.W, scale = W / 340;
    for (const q of PARTS) {
      const k = range(b, q.delay, 1);
      if (k <= 0 || k >= 1) { q.el.style.opacity = 0; continue; }
      const e = easeOut(k);
      const d = q.dist * 360 * scale * e;
      const x = q.fx * W + Math.cos(q.ang) * d;
      const y = Math.sin(q.ang) * d * .7 - q.lift * 260 * scale * e + k * k * 120 * scale;
      q.el.style.opacity = (Math.min(1, k * 8) * (1 - k * k)).toFixed(3);
      q.el.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) rotate(${(q.rot * e).toFixed(1)}deg) scale(${q.sc.toFixed(2)})`;
    }
    renderDock(p);
  }

  /* ---------- the docked stub ---------- */
  const dock = $('[data-dock]');
  const dockIn = $('.dock__in', dock);
  dockIn.style.clipPath = roughPoly(5, makeEdgeNoise(303, 40), { t: 1, r: 0, b: 0, l: 0 });
  let docked = null;
  function dockEnd() {
    const W = document.documentElement.clientWidth, H = innerHeight;
    const dw = dock.offsetWidth, dh = dock.offsetHeight;
    if (W >= 1024) return { cx: W - dh / 2, cy: H / 2, r: -90, dw, dh };
    return { cx: W - 8 - dw / 2, cy: H - 8 - dh / 2, r: 0, dw, dh };
  }
  function setDocked(on) {
    if (docked === on) return;
    docked = on;
    dock.classList.toggle('is-docked', on);
    dock.setAttribute('tabindex', on ? '0' : '-1');
    dock.setAttribute('aria-hidden', on ? 'false' : 'true');
    dock.style.pointerEvents = on ? 'auto' : 'none';
  }
  function renderDock(p) {
    const f = range(p, .5, .9);
    dock.classList.toggle('is-live', p > .5);
    if (p <= .5) { dock.style.opacity = 0; setDocked(false); return; }
    const end = dockEnd();
    let cx = end.cx, cy = end.cy, r = end.r, s = 1;
    if (f < 1) {
      const sr = stubFront.getBoundingClientRect();
      const e = easeIO(f);
      cx = lerp(sr.left + sr.width / 2, end.cx, e);
      cy = lerp(sr.top + sr.height / 2, end.cy, e) - Math.sin(e * Math.PI) * 70;
      r = lerp(-12, end.r, e);
      s = lerp(sr.width / end.dw, 1, e);
    }
    dock.style.opacity = range(p, .5, .6).toFixed(3);
    dock.style.transform = `translate3d(${(cx - end.dw / 2).toFixed(1)}px, ${(cy - end.dh / 2).toFixed(1)}px, 0) rotate(${r.toFixed(2)}deg) scale(${s.toFixed(3)})`;
    setDocked(f >= 1);
  }
  // tuck it away while the closing CTA or footer is on screen
  {
    const tuckers = new Set();
    const io = new IntersectionObserver((es) => {
      es.forEach((en) => (en.isIntersecting ? tuckers.add(en.target) : tuckers.delete(en.target)));
      dock.classList.toggle('is-tucked', tuckers.size > 0);
    }, { threshold: 0 });
    [$('[data-close]'), $('.foot')].forEach((el) => el && io.observe(el));
  }

  // scroll link: pinned tear (motion) or simple appear (reduced / no GSAP)
  if (HAS_GSAP && !REDUCED) {
    gsap.registerPlugin(ScrollTrigger);
    ScrollTrigger.config({ ignoreMobileResize: true });
    ScrollTrigger.create({
      trigger: hero,
      pin: true,
      anticipatePin: 1,
      // desktop: the hero is one screen, pin it at the top. Phones: the hero is taller,
      // so pin where the pass sits centred under the nav.
      start: () => {
        if (hero.offsetHeight <= innerHeight + 2) return 'top top';
        const navH = navEl.offsetHeight;
        const r = pass.getBoundingClientRect();
        return Math.max(0, Math.round(r.top + scrollY + r.height / 2 - (navH + (innerHeight - navH) / 2)));
      },
      end: () => '+=' + Math.round(innerHeight * .9),
      invalidateOnRefresh: true,
      onUpdate: (self) => { S.tear = self.progress; if (!S.running) renderTear(); },
    });
  } else {
    const check = () => {
      const past = hero.getBoundingClientRect().bottom < innerHeight * .35;
      dock.classList.toggle('is-live', past);
      dock.style.opacity = past ? 1 : 0;
      if (past) {
        const end = dockEnd();
        dock.style.transform = `translate3d(${(end.cx - end.dw / 2).toFixed(1)}px, ${(end.cy - end.dh / 2).toFixed(1)}px, 0) rotate(${end.r}deg)`;
      }
      setDocked(past);
    };
    addEventListener('scroll', check, { passive: true });
    addEventListener('resize', check);
    check();
  }

  new IntersectionObserver(([en]) => { S.visible = en.isIntersecting; }, { threshold: 0 }).observe(hero);

  function measure() {
    S.W = pass.clientWidth;
    tearClip();
    lastTear = -1;
    if (S.tear > .5) renderTear();
  }
  measure();
  let rT;
  addEventListener('resize', () => { clearTimeout(rT); rT = setTimeout(() => { measure(); render(performance.now()); }, 120); });
  render(performance.now());

  /* =========================================================
     RESTAURANT CARD STACK
     ========================================================= */
  const cards = $$('.rc', deck);
  const N = cards.length;
  const countEl = $('[data-count]');
  let cur = 0, busy = false;
  const POSE = [
    { y: 0, r: 0, s: 1, o: 1 },
    { y: 14, r: 2, s: .955, o: 1 },
    { y: 28, r: -1.6, s: .91, o: 1 },
    { y: 28, r: 0, s: .88, o: 0 },
  ];
  function layout() {
    cards.forEach((c, i) => {
      const k = (i - cur + N) % N;
      const p = POSE[Math.min(k, 3)];
      c.style.transform = `translate3d(0, ${p.y}px, 0) rotate(${p.r}deg) scale(${p.s})`;
      c.style.opacity = p.o;
      c.style.zIndex = N - k;
      const top = k === 0;
      c.classList.toggle('is-top', top);
      c.inert = !top;
      if (top) c.removeAttribute('aria-hidden'); else c.setAttribute('aria-hidden', 'true');
    });
    countEl.textContent = pad(cur + 1);
    $$('[data-jump]', allList).forEach((b) => b.toggleAttribute('aria-current', +b.dataset.jump === cur));
  }
  function release2(card) {
    requestAnimationFrame(() => requestAnimationFrame(() => { card.classList.remove('no-t'); busy = false; }));
  }
  function toss(dir, speed = 2.2, x0 = 0, y0 = 0) {
    if (busy) return;
    const card = cards[cur];
    if (REDUCED) { cur = (cur + 1) % N; layout(); return; }
    busy = true;
    card.classList.add('no-t');
    const w = deck.clientWidth;
    let x = x0, y = y0, vx = dir * Math.max(Math.abs(speed), 1.4), t0 = performance.now();
    const step = (now) => {
      const dt = Math.min(32, now - t0); t0 = now;
      x += vx * dt; vx *= 1.012; y += .1 * dt;
      card.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) rotate(${(x * .05).toFixed(2)}deg)`;
      card.style.opacity = clamp(1.2 - Math.abs(x) / (w * 1.1)).toFixed(3);
      if (Math.abs(x) < w * 1.25) requestAnimationFrame(step);
      else { cur = (cur + 1) % N; layout(); release2(card); }
    };
    requestAnimationFrame(step);
  }
  function next() { toss(-1); }
  function prev() {
    if (busy) return;
    const i = (cur - 1 + N) % N, card = cards[i];
    if (REDUCED) { cur = i; layout(); return; }
    busy = true;
    card.classList.add('no-t');
    card.style.transform = `translate3d(${-deck.clientWidth * 1.15}px, 24px, 0) rotate(-14deg)`;
    card.style.opacity = 0;
    card.style.zIndex = N + 1;
    void card.offsetWidth;
    card.classList.remove('no-t');
    cur = i;
    layout();
    card.style.zIndex = N + 1;
    setTimeout(() => { card.style.zIndex = N; busy = false; }, 450);
  }
  $('[data-next]').addEventListener('click', next);
  $('[data-prev]').addEventListener('click', prev);
  deck.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowRight') { e.preventDefault(); next(); }
    else if (e.key === 'ArrowLeft') { e.preventDefault(); prev(); }
  });

  // swipe with fling
  {
    let st = null, suppress = false;
    deck.addEventListener('pointerdown', (e) => {
      if (busy || e.button !== 0) return;
      const card = e.target.closest('.rc.is-top');
      if (!card) return;
      st = { card, id: e.pointerId, x0: e.clientX, y0: e.clientY, dx: 0, on: false, samples: [{ x: e.clientX, t: performance.now() }] };
    });
    deck.addEventListener('pointermove', (e) => {
      if (!st || e.pointerId !== st.id) return;
      const dx = e.clientX - st.x0, dy = e.clientY - st.y0;
      if (!st.on) {
        if (Math.abs(dy) > 10 && Math.abs(dy) > Math.abs(dx)) { st = null; return; }
        if (Math.abs(dx) < 6) return;
        st.on = true;
        st.card.setPointerCapture?.(e.pointerId);
        st.card.classList.add('no-t');
        deck.classList.add('is-dragging');
      }
      st.dx = dx;
      const now = performance.now();
      st.samples.push({ x: e.clientX, t: now });
      while (st.samples.length > 2 && now - st.samples[0].t > 90) st.samples.shift();
      st.card.style.transform = `translate3d(${dx.toFixed(1)}px, ${(Math.abs(dx) * .05).toFixed(1)}px, 0) rotate(${(dx * .05).toFixed(2)}deg)`;
    });
    const end = (e) => {
      if (!st || (e && e.pointerId !== st.id)) return;
      const s = st; st = null;
      deck.classList.remove('is-dragging');
      if (!s.on) return;
      suppress = true;
      setTimeout(() => { suppress = false; }, 60);
      const a = s.samples[0], b = s.samples[s.samples.length - 1];
      const v = (b.x - a.x) / Math.max(1, b.t - a.t);       // px / ms
      const w = deck.clientWidth;
      if (Math.abs(s.dx) > w * .28 || Math.abs(v) > .45) {
        const dir = Math.sign(Math.abs(v) > .45 ? v : s.dx) || -1;
        s.card.classList.remove('no-t');
        busy = false;
        toss(dir, Math.abs(v) * 1.1, s.dx, Math.abs(s.dx) * .05);
      } else {
        s.card.classList.remove('no-t');
        layout();                                           // spring back (CSS ease)
      }
    };
    deck.addEventListener('pointerup', end);
    deck.addEventListener('pointercancel', end);
    deck.addEventListener('click', (e) => { if (suppress) { e.preventDefault(); e.stopPropagation(); } }, true);
    deck.addEventListener('dragstart', (e) => e.preventDefault());
  }

  // see-all list
  {
    const btn = $('[data-all-toggle]'), label = $('[data-all-label]');
    btn.addEventListener('click', () => {
      const open = btn.getAttribute('aria-expanded') !== 'true';
      btn.setAttribute('aria-expanded', String(open));
      allList.hidden = !open;
      label.textContent = open ? 'Hide the list' : `See all ${N} as a list`;
      if (HAS_GSAP && !REDUCED) ScrollTrigger.refresh();
      lenis?.resize?.();
    });
    label.textContent = `See all ${N} as a list`;
    allList.addEventListener('click', (e) => {
      const j = e.target.closest('[data-jump]');
      if (!j) return;
      cur = +j.dataset.jump;
      layout();
      deck.style.transition = 'none'; deck.classList.add('is-in'); void deck.offsetHeight; deck.style.transition = '';   // drop the reveal offset before measuring
      scrollToEl(deck);
      deck.focus({ preventScroll: true });
    });
  }
  layout();

  /* =========================================================
     Reveals
     ========================================================= */
  const groups = [
    ['.opens .head', '.oc'],
    ['.dining__head', '.deck', '.all'],
    ['.visit .head', '.vf__list'],
    ['.faq .head', '.faq__list'],
    ['.close__copy', '.close__tile'],
  ];
  groups.forEach((g) => {
    let d = 0;
    g.forEach((sel) => $$(sel).forEach((el) => { el.dataset.reveal = ''; el.style.setProperty('--d', d++); }));
  });
  if (!REDUCED) {
    const io = new IntersectionObserver((es) => es.forEach((en) => {
      if (en.isIntersecting) { en.target.classList.add('is-in'); io.unobserve(en.target); }
    }), { rootMargin: '0px 0px -8% 0px' });
    $$('[data-reveal]').forEach((el) => io.observe(el));
  } else {
    $$('[data-reveal]').forEach((el) => el.classList.add('is-in'));
  }

  // cards and the closing tile: the back panels slide in, the cut photo opens
  if (HAS_GSAP && !REDUCED) {
    const open = (root, back, frame, img) => gsap.timeline({ scrollTrigger: { trigger: root, start: 'top 85%', once: true } })
      .from(back, { x: 18, y: -18, duration: 1.2, ease: 'expo.out' }, 0)
      .fromTo(frame, { clipPath: 'inset(100% 0% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.2, ease: 'expo.inOut', clearProps: 'clipPath' }, .1)
      .from(img, { scale: 1.25, duration: 1.6, ease: 'expo.out' }, .1);
    $$('.oc').forEach((oc) => open(oc, $('.card__straight', oc), $('.card__img', oc), $('img', oc)));
    const t = $('.close__tile');
    open(t, $('.ix__straight', t), $('.ix__organic', t), $('img', t));
  }

  // newsletter: a prototype, so it points to diriyah.sa instead of sending anything
  const news = $('[data-news]');
  news.addEventListener('submit', (e) => {
    e.preventDefault();
    $('[data-news-note]', news).innerHTML = 'This is a design prototype. Subscribe on <a href="https://www.diriyah.sa/en" target="_blank" rel="noopener">diriyah.sa</a>.';
  });

  /* =========================================================
     Open now · Riyadh time (UTC+3), Saudi weekend Fri + Sat
     ========================================================= */
  function riyadhNow() {
    const d = new Date(Date.now() + 3 * 3600e3);
    return { day: d.getUTCDay(), min: d.getUTCHours() * 60 + d.getUTCMinutes() };
  }
  const fmt = (m) => { m %= 1440; const h = Math.floor(m / 60), mm = m % 60; if (m === 0) return '12 midnight'; const ap = h < 12 ? 'AM' : 'PM'; return `${h % 12 || 12}${mm ? ':' + pad(mm) : ''} ${ap}`; };
  const SCHEDULE = {
    bujairi: (d) => ({ open: 540, close: d === 5 || d === 6 ? 1500 : 1440 }),   // weekdays 9 AM–12 midnight, weekends to 1 AM
    turaif: (d) => ({ open: d === 5 ? 840 : 600, close: 1440, last: 1380 }),     // Fri from 2 PM, else 10 AM; last entry 11 PM
  };
  function statusFor(key) {
    const { day, min } = riyadhNow();
    const today = SCHEDULE[key](day), yest = SCHEDULE[key]((day + 6) % 7);
    if (yest.close > 1440 && min < yest.close - 1440) return { open: true, text: `Open now · until ${fmt(yest.close)}` };
    if (min >= today.open && min < today.close) {
      if (today.last && min >= today.last) return { open: true, text: `Last entry has passed · closes ${fmt(today.close)}` };
      return { open: true, text: `Open now · until ${fmt(today.close)}` };
    }
    if (min < today.open) return { open: false, text: `Closed · opens today at ${fmt(today.open)}` };
    return { open: false, text: `Closed · opens tomorrow at ${fmt(SCHEDULE[key]((day + 1) % 7).open)}` };
  }
  function paintStatus() {
    $$('[data-status]').forEach((el) => {
      const s = statusFor(el.dataset.status);
      el.classList.toggle('is-open', s.open);
      $('span', el).textContent = el.classList.contains('status--big') ? s.text.replace(' · ', '\n') : s.text;
    });
  }
  paintStatus();
  setInterval(paintStatus, 60e3);

  /* =========================================================
     Ready: never waits more than 900 ms
     ========================================================= */
  let isReady = false;
  const ready = () => {
    if (isReady) return;
    isReady = true;
    document.body.classList.add('is-ready');
    if (!REDUCED) { S.running = true; last = performance.now(); requestAnimationFrame(loop); }
    measure();
    if (HAS_GSAP) ScrollTrigger.refresh();
  };
  Promise.race([
    document.fonts ? document.fonts.ready : Promise.resolve(),
    new Promise((r) => setTimeout(r, 900)),
  ]).then(ready, ready);
  setTimeout(ready, 1200);
  addEventListener('load', () => { measure(); if (HAS_GSAP) ScrollTrigger.refresh(); });
})();
