/* Option J — Palm Canopy
   - hero: looking up through date-palm fronds at a dusk sky; the fronds part on scroll onto the terrace
   - shade: a fixed canopy of frond shadows over the page, cool by day → warm toward evening
   - lamplight: at night the terrace lamps become the light source, shadows sharper and steadier
   - the pointer is a breeze: fronds and headline letters bend away from it */
(() => {
  'use strict';

  const BJ = window.BJ, Palm = window.Palm;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const root = document.documentElement;
  const REDUCED = root.classList.contains('is-reduced');
  const STILL = root.classList.contains('is-still');
  const STATIC = REDUCED || STILL;           // no time-based motion
  const PHONE = matchMedia('(max-width: 760px)').matches;
  const FINE = matchMedia('(pointer: fine)').matches;
  const gsap = window.gsap;
  const ST = window.ScrollTrigger;
  const ANIM = !!(gsap && ST);
  if (ANIM) gsap.registerPlugin(ST);

  const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
  const lerp = (a, b, t) => a + (b - a) * t;
  const smooth = (a, b, v) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); };
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  /* =========================================================
     Content from the shared, fact-checked data
     ========================================================= */
  $$('[data-link]').forEach((a) => { const u = BJ.links[a.dataset.link]; if (u) a.href = u; });
  $$('[data-phone]').forEach((a) => {
    const t = a.textContent.trim();
    a.textContent = t ? `${t} ${BJ.links.phoneLabel}` : BJ.links.phoneLabel;
  });
  $$('[data-copy]').forEach((p) => { p.textContent = BJ.copy[p.dataset.copy]; });
  $$('[data-fact]').forEach((el) => { el.textContent = BJ.facts[el.dataset.fact]; });

  $('[data-facts]').innerHTML = [
    ['Since', BJ.facts.since],
    ['Restaurants & cafés', String(BJ.restaurants.length)],
    ['Where', BJ.facts.city],
  ].map(([k, v]) => `<li><span class="label">${esc(k)}</span><strong>${esc(v)}</strong></li>`).join('');

  $('[data-includes]').innerHTML = BJ.access.includes.map((t) => `<li><span>${esc(t)}</span></li>`).join('');
  $('[data-entry]').textContent = BJ.access.entry;
  $('[data-note]').textContent = BJ.access.note;

  const arrow = '<svg viewBox="0 0 12 12" aria-hidden="true"><path d="M2 10 10 2M4 2h6v6" fill="none" stroke="currentColor" stroke-width="1.2"/></svg>';
  $('[data-restaurants]').innerHTML = BJ.restaurants.map((r) => `
    <li class="card" data-rise>
      <a href="${esc(r.url)}" target="_blank" rel="noopener" aria-label="${esc(r.name)}, ${esc(r.type)}${r.note ? `. ${esc(r.note)}` : ''}. Reservation page, opens in a new tab">
        <div class="card__img"><img src="../${esc(r.img)}" alt="" width="1000" height="365" loading="lazy" decoding="async" /></div>
        <div class="card__body calm">
          <p class="label">${esc(r.type)}</p>
          <h3 class="card__name">${esc(r.name)}</h3>
          <div class="card__foot">
            ${r.note ? `<span class="label card__note">${esc(r.note)}</span>` : '<span class="label">Reserve a table</span>'}
            <span class="label card__go">${arrow}</span>
          </div>
        </div>
      </a>
    </li>`).join('');

  $$('[data-hours]').forEach((dl) => {
    dl.innerHTML = BJ.hours[dl.dataset.hours].map(([d, h]) => `<dt>${esc(d)}</dt><dd>${esc(h)}</dd>`).join('');
  });

  $('[data-welcome]').innerHTML = BJ.facts.welcome.map((w) => `<li><span class="bj-tri" aria-hidden="true"></span>${esc(w)}</li>`).join('');

  $('[data-faq]').innerHTML = BJ.faq.map(([q, a], i) => `
    <div class="faq__item">
      <h3><button class="faq__q" type="button" id="faq-q-${i}" aria-expanded="false" aria-controls="faq-a-${i}">
        <span>${esc(q)}</span><span class="faq__icon" aria-hidden="true"></span>
      </button></h3>
      <div class="faq__a" id="faq-a-${i}" role="region" aria-labelledby="faq-q-${i}" hidden><p class="body">${esc(a)}</p></div>
    </div>`).join('');

  /* =========================================================
     Botanical plate: a fine-line date palm drawn from the same frond logic
     ========================================================= */
  function drawPlate(svg) {
    const r = Palm.rng(23);
    const cx = 200, cy = 176, bottom = 506;
    const out = [];
    const f2 = (n) => n.toFixed(1);
    // trunk: two edges + the diamond pattern of old leaf bases
    const tx = (y) => cx - 14 * Math.pow((y - cy) / (bottom - cy), 1.4);
    const tw = (y) => 8 + 7 * ((y - cy) / (bottom - cy));
    let L = '', R = '', scars = '';
    for (let y = cy + 10; y <= bottom; y += 6) {
      L += `${L ? 'L' : 'M'}${f2(tx(y) - tw(y))} ${f2(y)}`;
      R += `${R ? 'L' : 'M'}${f2(tx(y) + tw(y))} ${f2(y)}`;
    }
    for (let y = cy + 22; y < bottom - 6; y += 11) {
      const x = tx(y), w = tw(y) * 0.92;
      scars += `M${f2(x - w)} ${f2(y)}L${f2(x)} ${f2(y + 6)}L${f2(x + w)} ${f2(y)}`;
    }
    out.push({ d: L, w: 1.1 }, { d: R, w: 1.1 }, { d: scars, w: 0.6 });
    // fronds
    const K = 15;
    for (let i = 0; i < K; i++) {
      const a0 = (-205 + (i / (K - 1)) * 230) * Math.PI / 180 + (r() - 0.5) * 0.1;
      const len = 150 + r() * 34 - Math.abs(Math.sin(a0)) * -6;
      const N = 30, step = len / N;
      let a = a0, x = cx + Math.cos(a0) * 6, y = cy + Math.sin(a0) * 4;
      let rach = `M${f2(x)} ${f2(y)}`, leaves = '';
      for (let k = 1; k <= N; k++) {
        a += 0.05 * Math.cos(a);
        x += Math.cos(a) * step; y += Math.sin(a) * step;
        rach += `L${f2(x)} ${f2(y)}`;
        if (k > 4 && k < N) {
          const s = k / N;
          const ll = 30 * Math.pow(Math.sin(Math.PI * (0.08 + s * 0.88)), 0.7) * (0.85 + r() * 0.3);
          for (const sg of [-1, 1]) {
            const la = a + sg * (0.72 + (r() - 0.5) * 0.25);
            leaves += `M${f2(x)} ${f2(y)}L${f2(x + Math.cos(la) * ll)} ${f2(y + Math.sin(la) * ll)}`;
          }
        }
      }
      out.push({ d: rach, w: 1 }, { d: leaves, w: 0.55 });
    }
    // a hanging cluster of dates
    let stems = '', dates = '';
    for (let k = 0; k < 9; k++) {
      const sx = cx + 10 + k * 2.4, sy = cy + 14;
      const ex = sx + 4 + r() * 10, ey = sy + 26 + r() * 22;
      stems += `M${f2(sx)} ${f2(sy)}Q${f2(sx + 10)} ${f2(sy + 8)} ${f2(ex)} ${f2(ey)}`;
      dates += `<circle cx="${f2(ex)}" cy="${f2(ey + 3)}" r="3.2"/>`;
    }
    out.push({ d: stems, w: 0.6 });
    out.push({ d: `M${cx - 92} ${bottom + 1}L${cx + 80} ${bottom + 1}`, w: 0.8 });
    svg.innerHTML = out.map((p) => `<path d="${p.d}" stroke-width="${p.w}" pathLength="1"/>`).join('') +
      `<g class="plate__dates" fill="none" stroke="currentColor" stroke-width="0.6">${dates}</g>`;
  }
  const plate = $('[data-plate]');
  if (plate) drawPlate(plate);

  /* =========================================================
     Headlines: split into letters (they rustle in, and lean away from the breeze)
     ========================================================= */
  const RUS = $$('[data-rustle]').map((h) => {
    const text = h.textContent.trim().replace(/\s+/g, ' ');
    h.setAttribute('aria-label', text);
    h.innerHTML = text.split(' ')
      .map((w) => `<span class="rw" aria-hidden="true">${Array.from(w).map((c) => `<span class="rc">${esc(c)}</span>`).join('')}</span>`)
      .join(' ');
    return { el: h, chars: $$('.rc', h).map((el) => ({ el, cx: 0, cy: 0, rot: null })), ready: STATIC || !ANIM, active: false };
  });

  /* =========================================================
     Smooth scroll (Lenis) + ScrollTrigger
     ========================================================= */
  let lenis = null;
  if (!STATIC && window.Lenis) {
    lenis = new window.Lenis({ duration: 1.15, easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)) });
    if (ANIM) {
      lenis.on('scroll', ST.update);
      gsap.ticker.add((t) => lenis.raf(t * 1000));
      gsap.ticker.lagSmoothing(0);
    } else {
      const loop = (t) => { lenis.raf(t); requestAnimationFrame(loop); };
      requestAnimationFrame(loop);
    }
  }
  if (ANIM) ST.config({ ignoreMobileResize: true });

  const nav = $('[data-nav]');
  document.addEventListener('click', (e) => {
    const a = e.target.closest('a[href^="#"]');
    if (!a || a.classList.contains('skip')) return;
    const id = a.getAttribute('href');
    if (id.length < 2) return;
    const el = $(id);
    if (!el) return;
    e.preventDefault();
    const off = id === '#top' ? 0 : nav.offsetHeight;
    const top = id === '#top' ? 0 : el.getBoundingClientRect().top + scrollY - off;
    if (lenis) lenis.scrollTo(top, { duration: 1.4 });
    else window.scrollTo({ top, behavior: REDUCED ? 'auto' : 'smooth' });
  });

  /* =========================================================
     Shared state: viewport, measurements, the pointer breeze
     ========================================================= */
  let W = innerWidth, H = innerHeight;
  const heroEl = $('.hero');
  const M = { heroEnd: 0, aboutTop: 0, closingTop: 0, closingBottom: 0, calm: [], lamps: [] };

  function measure() {
    const y = scrollY;
    M.heroEnd = heroEl.getBoundingClientRect().bottom + y;
    M.aboutTop = $('#about').getBoundingClientRect().top + y;
    const cr = $('#closing').getBoundingClientRect();
    M.closingTop = cr.top + y;
    M.closingBottom = cr.bottom + y;
    M.calm = [];
    $$('.calm').forEach((el) => {
      const r = el.getBoundingClientRect();
      if (r.width && r.height) M.calm.push({ x: r.left, y: r.top + y, w: r.width, h: r.height });
    });
    M.lamps = [];
    $$('[data-lamp] i').forEach((el) => {
      const r = el.getBoundingClientRect();
      if (r.width) M.lamps.push({ x: r.left + r.width / 2, y: r.top + r.height / 2 + y });
    });
    RUS.forEach(cacheRustle);
    maskY = null;
  }
  function cacheRustle(h) {
    if (!h.ready) return;
    const hr = h.el.getBoundingClientRect();
    h.chars.forEach((c) => {
      const r = c.el.getBoundingClientRect();
      c.cx = r.left + r.width / 2 - hr.left;
      c.cy = r.top + r.height * 0.85 - hr.top;
    });
  }

  const wind = { on: false, x: -9999, y: -9999, r: PHONE ? 140 : 200, s: 0.5, bend: 0.12, speed: 0 };
  const BREEZE = !REDUCED && !STILL;
  if (BREEZE) {
    addEventListener('pointermove', (e) => {
      if (wind.on) wind.speed = Math.min(80, wind.speed * 0.6 + Math.hypot(e.clientX - wind.x, e.clientY - wind.y) * 0.4);
      wind.x = e.clientX; wind.y = e.clientY; wind.on = true;
      if (FINE) rustleHover(e.clientX, e.clientY);
    }, { passive: true });
    root.addEventListener('pointerleave', () => { wind.on = false; });
    addEventListener('pointerup', (e) => { if (e.pointerType === 'touch') wind.on = false; }, { passive: true });
    addEventListener('pointercancel', () => { wind.on = false; }, { passive: true });
  }

  /* =========================================================
     Hero canopy: looking up through fronds; they part on scroll
     ========================================================= */
  const stage = $('.hero__stage');
  const hc = $('.hero__canopy'), hctx = hc.getContext('2d');
  const HERO = { W: 0, H: 0, dpr: 1, big: 1, front: [], back: [], p: 0, visible: true, drawn: -1 };

  function layoutHero() {
    const w = stage.clientWidth, h = stage.clientHeight;
    const dpr = Math.min(window.devicePixelRatio || 1, PHONE ? 1.5 : 2);
    hc.width = Math.round(w * dpr); hc.height = Math.round(h * dpr);
    const big = Math.hypot(w, h);
    const len = big * (PHONE ? 0.5 : 0.4);
    const unit = len / 600;
    const leaflets = PHONE ? 34 : 52;
    const front = PHONE
      ? [[-0.1, -0.03], [1.1, 0.12], [-0.12, 0.82], [1.12, 1.03]]
      : [[-0.05, -0.1], [1.05, 0.0], [0.62, -0.46], [-0.07, 1.08], [1.06, 0.97]];
    const back = PHONE
      ? [[0.55, -0.3], [-0.24, 0.44]]
      : [[0.2, -0.32], [0.92, -0.28], [-0.24, 0.48], [1.24, 0.52]];
    HERO.front = front.map((s, i) => Palm.makeCrown(101 + i * 17, { x: s[0] * w, y: s[1] * h, fronds: 13, len, leaflets, leafMax: len * 0.2, rachisW: 3.4 * unit, width: 0.07, gap: 0.05 }));
    HERO.back = back.map((s, i) => Palm.makeCrown(301 + i * 13, { x: s[0] * w, y: s[1] * h, fronds: 11, len: len * 0.82, leaflets: Math.round(leaflets * 0.75), leafMax: len * 0.16, rachisW: 2.6 * unit, width: 0.07, gap: 0.05 }));
    Object.assign(HERO, { W: w, H: h, dpr, big, drawn: -1 });
  }

  const wrapA = (a) => { a %= Palm.TAU; if (a > Math.PI) a -= Palm.TAU; if (a < -Math.PI) a += Palm.TAU; return a; };

  /* trace one crown's fronds into ctx's current path */
  function traceCrown(ctx, c, cx, cy, o) {
    const toC = o.spread ? Math.atan2(o.H / 2 - cy, o.W / 2 - cx) : 0;
    for (const f of c.fronds) {
      let angOff = Palm.sway(o.t, f.ph + c.ph, cx + cy, o.amp);
      if (o.spread) {
        const d = wrapA(f.ang - toC);
        angOff += (d >= 0 ? 1 : -1) * o.spread * (1 - (Math.abs(d) / Math.PI) * 0.6);
      }
      if (!Palm.frondVisible(f, cx, cy, angOff, o.W, o.H)) continue;
      if (o.wind) Palm.breeze(f, o.wind, o.dt);
      Palm.traceFrond(ctx, f, cx, cy, {
        angOff,
        bendOff: Palm.sway(o.t * 1.13 + 3, f.ph * 1.3, cy, o.amp) * 1.2 + f.off,
        flutter: o.flutter, t: o.t, wind: o.wind,
      });
    }
  }

  function renderHero(t, dt) {
    const { W: w, H: h, dpr, big } = HERO;
    const e = smooth(0.3, 0.94, HERO.p);
    hctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    hctx.clearRect(0, 0, w, h);
    if (e >= 0.999) return;
    const wnd = wind.on && BREEZE ? wind : null;
    const base = { W: w, H: h, t, dt, amp: 1, flutter: STATIC ? 0 : 0.05, wind: wnd };
    const place = (c, k) => {
      const dx = c.x - w / 2, dy = c.y - h / 2, d = Math.hypot(dx, dy) || 1;
      const m = e * big * k;
      return [c.x + (dx / d) * m, c.y + (dy / d) * m];
    };
    hctx.beginPath();
    for (const c of HERO.back) { const [x, y] = place(c, 0.5); traceCrown(hctx, c, x, y, { ...base, spread: e * 1.25, amp: 0.8 }); }
    hctx.fillStyle = 'rgba(30, 31, 57, .5)';
    hctx.fill();
    hctx.beginPath();
    for (const c of HERO.front) { const [x, y] = place(c, 0.4); traceCrown(hctx, c, x, y, { ...base, spread: e * 1.05 }); }
    hctx.fillStyle = '#0B1C22';
    hctx.fill();
  }

  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([en]) => { HERO.visible = en.isIntersecting; }, { rootMargin: '0px' }).observe(stage);
  }

  /* =========================================================
     Page shade (multiply) + lamplight (screen)
     ========================================================= */
  const sc = $('.shade'), sctx = sc.getContext('2d');
  const lc = $('.lamplight'), lctx = lc.getContext('2d');
  const SH = { res: 0, P: 1000, len: 500, crowns: [], op: -1 };
  const LA = { scale: 1, R: 300, crowns: [], op: -1 };

  // shade colour: cool day → plum dusk → warm evening
  const TINT = [[0, [78, 98, 146]], [0.5, [132, 88, 104]], [1, [150, 94, 58]]];
  function tint(t) {
    for (let i = 1; i < TINT.length; i++) {
      if (t <= TINT[i][0]) {
        const a = TINT[i - 1], b = TINT[i], k = (t - a[0]) / (b[0] - a[0]);
        return `rgb(${Math.round(lerp(a[1][0], b[1][0], k))},${Math.round(lerp(a[1][1], b[1][1], k))},${Math.round(lerp(a[1][2], b[1][2], k))})`;
      }
    }
    return 'rgb(150,94,58)';
  }

  function layoutShade() {
    const len = clamp(Math.max(W, H) * 0.42, 300, 640);
    SH.len = len;
    SH.P = Math.round(Math.max(H * 1.6, len * 2.6));
    const spots = PHONE
      ? [[-0.08, 0.12], [1.08, 0.58]]
      : [[-0.03, 0.08], [1.03, 0.4], [0.5, 0.75]];
    SH.crowns = spots.map((s, i) => {
      const c = Palm.makeCrown(501 + i * 29, {
        x: s[0] * W, y: s[1] * SH.P, fronds: PHONE ? 8 : 11,
        len: len * (i === 2 ? 0.8 : 1), leaflets: PHONE ? 24 : 34,
        leafMax: len * 0.22, rachisW: 3 * len / 600, width: 0.08, gap: 0.08,
      });
      return c;
    });
    SH.res = 0;
    setShadeRes(0.2);

    LA.scale = Math.min(window.devicePixelRatio || 1, 2) * (PHONE ? 0.5 : 0.75);
    lc.width = Math.round(W * LA.scale); lc.height = Math.round(H * LA.scale);
    LA.R = clamp(W * 0.32, 220, 460);
    LA.crowns = [0, 1, 2].map((i) => Palm.makeCrown(701 + i * 7, {
      x: 0, y: 0, fronds: 9, len: LA.R * 0.85, leaflets: PHONE ? 22 : 28,
      leafMax: LA.R * 0.85 * 0.22, rachisW: 2.4, width: 0.08, gap: 0.08,
    }));
  }
  function setShadeRes(s) {
    s = Math.round(s * 40) / 40;
    if (s === SH.res) return;
    SH.res = s;
    sc.width = Math.max(2, Math.round(W * s));
    sc.height = Math.max(2, Math.round(H * s));
  }

  // keep shade off body text: knock the canopy out over every .calm block.
  // The rects are drawn into a tiny canvas and scaled up, which feathers their edges.
  const mk = document.createElement('canvas'), mctx = mk.getContext('2d');
  const MS = 1 / 16;
  let maskY = null;
  function buildMask(y) {
    if (maskY === y && mk.width === Math.ceil(W * MS) + 2) return;
    maskY = y;
    const w = Math.ceil(W * MS) + 2, h = Math.ceil(H * MS) + 2;
    if (mk.width !== w || mk.height !== h) { mk.width = w; mk.height = h; }
    mctx.setTransform(MS, 0, 0, MS, 0, 0);
    mctx.clearRect(0, 0, W + 64, H + 64);
    mctx.fillStyle = '#000';
    const pad = 20;
    for (const r of M.calm) {
      const top = r.y - y;
      if (top > H + pad || top + r.h < -pad) continue;
      mctx.fillRect(r.x - pad, top - pad, r.w + pad * 2, r.h + pad * 2);
    }
  }
  function maskCalm(ctx, y, alpha) {
    buildMask(y);
    ctx.save();
    ctx.globalCompositeOperation = 'destination-out';
    ctx.globalAlpha = alpha;
    ctx.imageSmoothingEnabled = true;
    ctx.drawImage(mk, 0, 0, mk.width / MS, mk.height / MS);
    ctx.restore();
  }

  function setOpacity(el, store, v) {
    const q = Math.round(v * 1000) / 1000;
    if (store.op !== q) { store.op = q; el.style.opacity = q; }
  }

  function renderShade(t, dt, y, tod, heroFade, lampM) {
    if (heroFade <= 0.001) { setOpacity(sc, SH, 0); return; }
    setShadeRes(lerp(0.17, 0.42, smooth(0.3, 1, tod)));   // softer by day, crisper toward evening
    const s = SH.res;
    sctx.setTransform(s, 0, 0, s, 0, 0);
    sctx.clearRect(0, 0, W, H);
    const P = SH.P, len = SH.len;
    const base = STATIC ? -P * 0.12 : (((-y * 0.5) % P) + P) % P - P;   // canopy drifts at half scroll speed
    const amp = lerp(1, 0.55, smooth(0, 1, tod)) * (1 - lampM * 0.5);
    const o = {
      W, H, t, dt, amp, flutter: STATIC ? 0 : lerp(0.07, 0.025, tod),
      wind: wind.on && BREEZE ? wind : null,
    };
    sctx.beginPath();
    const kMax = Math.ceil((H + len * 2) / P) + 1;
    for (let k = 0; k <= kMax; k++) {
      for (const c of SH.crowns) {
        const cy = c.y + base + k * P;
        if (cy < -len * 1.3 || cy > H + len * 1.3) continue;
        traceCrown(sctx, c, c.x, cy, o);
      }
    }
    sctx.fillStyle = tint(tod);
    sctx.fill();
    maskCalm(sctx, y, 0.88);
    setOpacity(sc, SH, lerp(0.19, 0.22, tod) * heroFade * (1 - lampM * 0.7));
  }

  function renderLamps(t, dt, y, m) {
    if (m <= 0.001) { if (LA.op !== 0) { lctx.setTransform(1, 0, 0, 1, 0, 0); lctx.clearRect(0, 0, lc.width, lc.height); } setOpacity(lc, LA, 0); return; }
    const ls = LA.scale, R = LA.R;
    lctx.setTransform(ls, 0, 0, ls, 0, 0);
    lctx.globalCompositeOperation = 'source-over';
    lctx.clearRect(0, 0, W, H);
    lctx.save();
    lctx.beginPath();
    lctx.rect(0, M.closingTop - y, W, M.closingBottom - M.closingTop);
    lctx.clip();
    const lamps = M.lamps.map((l) => ({ x: l.x, y: l.y - y })).filter((l) => l.y > -R && l.y < H + R);
    for (const l of lamps) {
      const g = lctx.createRadialGradient(l.x, l.y, 0, l.x, l.y, R);
      g.addColorStop(0, 'rgba(255, 238, 212, .95)');
      g.addColorStop(0.14, 'rgba(226, 172, 112, .72)');
      g.addColorStop(0.5, 'rgba(199, 132, 72, .26)');
      g.addColorStop(1, 'rgba(199, 132, 72, 0)');
      lctx.fillStyle = g;
      lctx.fillRect(l.x - R, l.y - R, R * 2, R * 2);
    }
    // a palm beside each lamp: its fronds cut crisp, steady shadows out of the light
    lctx.globalCompositeOperation = 'destination-out';
    lctx.fillStyle = '#000';
    const o = { W, H, t, dt, amp: 0.25, flutter: STATIC ? 0 : 0.012, wind: wind.on && BREEZE ? wind : null };
    lamps.forEach((l, i) => {
      const c = LA.crowns[i % LA.crowns.length];
      const cx = l.x + (l.x < W / 2 ? R * 0.24 : -R * 0.24);
      const cy = l.y - R * 0.46;
      lctx.beginPath();
      traceCrown(lctx, c, cx, cy, o);
      lctx.fill();
    });
    lctx.restore();
    lctx.globalCompositeOperation = 'source-over';
    maskCalm(lctx, y, 0.9);
    const breathe = STATIC ? 1 : 1 + 0.025 * Math.sin(t * 5.3) * Math.sin(t * 1.9);
    setOpacity(lc, LA, m * 0.8 * breathe);
  }

  /* =========================================================
     Nav theme
     ========================================================= */
  let navMode = null;
  function navTheme(y) {
    const probe = y + nav.offsetHeight / 2;
    const mode = probe < M.heroEnd ? 'dark' : probe >= M.closingTop ? 'night' : 'day';
    if (mode === navMode) return;
    navMode = mode;
    nav.classList.toggle('is-dark', mode === 'dark');
    nav.classList.toggle('is-night', mode === 'night');
  }

  /* =========================================================
     Frame loop
     ========================================================= */
  let T = STATIC ? 4.2 : 0, last = performance.now(), tick = 0;
  function frame(now) {
    const dt = Math.min(0.05, Math.max(0.001, (now - last) / 1000));
    last = now;
    if (!STATIC) T += dt;
    tick++;
    wind.speed *= 0.9;
    wind.s = 0.45 + Math.min(0.7, wind.speed * 0.02);
    wind.bend = 0.1 + Math.min(0.3, wind.speed * 0.008);

    const y = scrollY;
    if (HERO.visible) {
      // once fully parted the hero canvas is cleared and left alone
      const parted = smooth(0.3, 0.94, HERO.p) >= 0.999;
      if (!parted || HERO.drawn !== 1) { renderHero(T, dt); HERO.drawn = parted ? 1 : 0; }
    }
    const tod = clamp((y + H * 0.5 - M.aboutTop) / Math.max(1, M.closingTop - M.aboutTop));
    const heroFade = clamp((y - (M.heroEnd - H * 1.35)) / (H * 0.35));
    const lampM = clamp((y + H - M.closingTop) / (H * 0.75));
    // phones: canopy at 30 fps
    if (!PHONE || STATIC || tick % 2 === 0) renderShade(T, dt, y, tod, heroFade, lampM);
    renderLamps(T, dt, y, lampM);
    navTheme(y);
  }

  let raf = 0;
  function requestRender() {
    if (raf) return;
    raf = requestAnimationFrame((n) => { raf = 0; frame(n); });
  }

  function layoutAll() {
    W = innerWidth; H = innerHeight;
    layoutHero();
    layoutShade();
    measure();
    requestRender();
  }

  /* =========================================================
     Hero timeline: fronds part, sky gives way to the terrace
     ========================================================= */
  if (ANIM && !REDUCED) {
    const tl = gsap.timeline({
      defaults: { ease: 'none' },
      scrollTrigger: {
        trigger: heroEl, start: 'top top', end: 'bottom bottom', scrub: STILL ? true : 0.5,
        onUpdate: (s) => { HERO.p = s.progress; if (STATIC) requestRender(); },
      },
    });
    tl.to('.hero__cue', { autoAlpha: 0, duration: 0.08 }, 0)
      .to('.hero__copy', { autoAlpha: 0, y: -64, duration: 0.26 }, 0.08)
      // the terrace appears behind the fronds first, then the fronds part
      .fromTo('.hero__photo', { opacity: 0 }, { opacity: 1, duration: 0.34 }, 0.14)
      .fromTo('.hero__photo img', { scale: 1.25 }, { scale: 1, duration: 0.86 }, 0.14)
      .fromTo('.hero__veil', { opacity: 0 }, { opacity: 1, duration: 0.3 }, 0.5)
      .fromTo('.hero__arrive', { autoAlpha: 0, y: 32 }, { autoAlpha: 1, y: 0, duration: 0.16 }, 0.74)
      .to({}, { duration: 0.1 }, 0.9);
  }

  /* =========================================================
     Entrances: headlines rustle in letter by letter; cards and photos rise
     ========================================================= */
  if (ANIM && !STATIC) {
    const rnd = (a, b) => a + Math.random() * (b - a);
    RUS.forEach((h, idx) => {
      const isHero = h.el.classList.contains('hero__title');
      const vars = {
        stagger: { each: isHero ? 0.05 : 0.035 },
        delay: isHero ? 0.25 : 0,
      };
      const st = isHero ? undefined : { trigger: h.el, start: 'top 88%', once: true };
      gsap.fromTo(h.chars.map((c) => c.el), { opacity: 0 }, { opacity: 1, duration: 0.5, ease: 'power2.out', ...vars, scrollTrigger: st });
      gsap.fromTo(h.chars.map((c) => c.el),
        { yPercent: 50, rotation: () => rnd(-18, 18), skewX: () => rnd(-10, 10) },
        {
          yPercent: 0, rotation: 0, skewX: 0, duration: 1.5, ease: 'elastic.out(1, 0.45)', ...vars,
          scrollTrigger: st,
          onComplete: () => {
            h.ready = true;
            h.chars.forEach((c) => { c.rot = gsap.quickTo(c.el, 'rotation', { duration: 1.1, ease: 'elastic.out(1, 0.35)' }); });
            cacheRustle(h);
          },
        });
      void idx;
    });

    ST.batch('[data-rise]', {
      start: 'top 92%', once: true,
      onEnter: (els) => gsap.to(els, { opacity: 1, y: 0, duration: 1, ease: 'power3.out', stagger: 0.06 }),
    });

    $$('.about__photo img, .turaif__photo img, .visit__photo img').forEach((img) => {
      gsap.fromTo(img, { scale: 1.14, yPercent: -5 }, {
        yPercent: 5, ease: 'none',
        scrollTrigger: { trigger: img.parentElement, start: 'top bottom', end: 'bottom top', scrub: true },
      });
    });

    if (plate) {
      const paths = $$('path', plate);
      paths.forEach((p) => { p.style.strokeDasharray = '1'; p.style.strokeDashoffset = '1'; });
      gsap.set('.plate__dates', { opacity: 0 });
      gsap.timeline({ scrollTrigger: { trigger: plate, start: 'top 85%', once: true } })
        .to(paths, { strokeDashoffset: 0, duration: 2.2, ease: 'power2.inOut', stagger: 0.035 })
        .to('.plate__dates', { opacity: 1, duration: 0.8 }, '-=0.8');
    }
  } else {
    $$('[data-rise]').forEach((el) => el.removeAttribute('data-rise'));
  }

  /* letters lean away from the pointer, then spring back */
  function rustleHover(px, py) {
    const RAD = 150;
    for (const h of RUS) {
      if (!h.ready || !h.chars[0].rot) continue;
      const hr = h.el.getBoundingClientRect();
      const near = px > hr.left - RAD && px < hr.right + RAD && py > hr.top - RAD && py < hr.bottom + RAD;
      if (!near) {
        if (h.active) { h.chars.forEach((c) => c.rot(0)); h.active = false; }
        continue;
      }
      h.active = true;
      for (const c of h.chars) {
        const dx = hr.left + c.cx - px, dy = hr.top + c.cy - py;
        const d = Math.hypot(dx, dy);
        const q = d < RAD ? (1 - d / RAD) : 0;
        c.rot(q * q * 12 * (dx >= 0 ? 1 : -1));
      }
    }
  }

  /* =========================================================
     FAQ: accessible disclosure
     ========================================================= */
  const afterLayoutChange = () => { measure(); if (ANIM) ST.refresh(); requestRender(); };
  $$('.faq__q').forEach((btn) => {
    const panel = document.getElementById(btn.getAttribute('aria-controls'));
    btn.addEventListener('click', () => {
      const open = btn.getAttribute('aria-expanded') === 'true';
      btn.setAttribute('aria-expanded', String(!open));
      const anim = ANIM && !REDUCED;
      if (!open) {
        panel.hidden = false;
        if (anim) gsap.fromTo(panel, { height: 0 }, { height: 'auto', duration: 0.55, ease: 'power3.out', onComplete: afterLayoutChange });
        else afterLayoutChange();
      } else if (anim) {
        gsap.to(panel, { height: 0, duration: 0.4, ease: 'power3.inOut', onComplete: () => { panel.hidden = true; panel.style.height = ''; afterLayoutChange(); } });
      } else { panel.hidden = true; afterLayoutChange(); }
    });
  });

  /* =========================================================
     Open now — Riyadh time (UTC+3), from the published hours
     ========================================================= */
  function riyadhNow() {
    const d = new Date(Date.now() + 3 * 3600e3);
    return { day: d.getUTCDay(), min: d.getUTCHours() * 60 + d.getUTCMinutes() };
  }
  const fmt = (m) => {
    m %= 1440;
    if (m === 0) return '12 midnight';
    const h = Math.floor(m / 60), mm = m % 60;
    return `${h % 12 || 12}${mm ? ':' + String(mm).padStart(2, '0') : ''} ${h < 12 ? 'AM' : 'PM'}`;
  };
  // Saudi weekend: Fri (5) + Sat (6); Bujairi closes 1 AM on weekends; At-Turaif last entry 11 PM
  const SCHEDULE = {
    bujairi: (d) => ({ open: 540, close: d === 5 || d === 6 ? 1500 : 1440 }),
    turaif: (d) => ({ open: d === 5 ? 840 : 600, close: 1440, last: 1380 }),
  };
  function statusFor(key) {
    const { day, min } = riyadhNow();
    const today = SCHEDULE[key](day), yest = SCHEDULE[key]((day + 6) % 7);
    if (yest.close > 1440 && min < yest.close - 1440) return { open: true, text: `Open now · until ${fmt(yest.close)}` };
    if (min >= today.open && min < today.close) {
      if (today.last && min >= today.last) return { open: true, text: `Open · last entry has passed · closes ${fmt(today.close)}` };
      return { open: true, text: `Open now · until ${fmt(today.close)}` };
    }
    if (min < today.open) return { open: false, text: `Closed · opens today at ${fmt(today.open)}` };
    return { open: false, text: `Closed · opens tomorrow at ${fmt(SCHEDULE[key]((day + 1) % 7).open)}` };
  }
  function paintStatus() {
    $$('[data-status]').forEach((el) => {
      const s = statusFor(el.dataset.status);
      el.classList.toggle('is-open', s.open);
      $('span', el).textContent = s.text;
    });
  }
  paintStatus();
  setInterval(paintStatus, 60e3);

  /* =========================================================
     Boot
     ========================================================= */
  layoutAll();
  if (!STATIC) {
    if (ANIM) gsap.ticker.add(() => frame(performance.now()));
    else { const loop = (n) => { frame(n); requestAnimationFrame(loop); }; requestAnimationFrame(loop); }
  } else {
    addEventListener('scroll', requestRender, { passive: true });
  }

  let rz = 0, lastW = W, lastH = H;
  addEventListener('resize', () => {
    clearTimeout(rz);
    rz = setTimeout(() => {
      // phones fire resize as the URL bar moves; only rebuild for real size changes
      if (innerWidth === lastW && Math.abs(innerHeight - lastH) < 120) { H = innerHeight; measure(); requestRender(); return; }
      lastW = innerWidth; lastH = innerHeight;
      layoutAll();
      if (ANIM) ST.refresh();
    }, 150);
  });
  if (ANIM) ST.addEventListener('refresh', () => { measure(); requestRender(); });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { measure(); if (ANIM) ST.refresh(); requestRender(); });
  if ('ResizeObserver' in window) {
    let pending = false;
    new ResizeObserver(() => {
      if (pending) return;
      pending = true;
      requestAnimationFrame(() => { pending = false; measure(); requestRender(); });
    }).observe(document.body);
  }
  // cards/photos settle after their entrances; refresh the calm-mask rects now and then
  setInterval(() => { if (!document.hidden) measure(); }, 2000);
  window.scrollTo(0, 0);
})();
