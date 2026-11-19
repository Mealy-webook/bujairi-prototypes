/* Palm — procedural date-palm fronds for option J (Palm Canopy).
   A frond is a curved rachis with many tapered leaflets on both sides.
   Everything is traced into the current canvas path (no fill), so a whole
   canopy is filled in one call and overlaps union instead of stacking.
   All polygons share one winding direction, so nonzero fill never punches holes. */
(function () {
  'use strict';

  const TAU = Math.PI * 2;

  // small deterministic RNG (xorshift32) so a layout is the same on every load
  function rng(seed) {
    let s = (seed >>> 0) || 1;
    return function () {
      s ^= s << 13; s >>>= 0;
      s ^= s >>> 17;
      s ^= s << 5; s >>>= 0;
      return s / 4294967296;
    };
  }

  /* Static description of one frond. Lengths in CSS px. */
  function makeFrond(r, o) {
    const n = o.leaflets;
    const leaves = new Array(n);
    for (let i = 0; i < n; i++) {
      leaves[i] = {
        l: 0.82 + r() * 0.32,          // length jitter
        a: (r() - 0.5) * 0.28,         // angle jitter, left
        b: (r() - 0.5) * 0.28,         // angle jitter, right
        p: r() * TAU,                  // flutter phase
        gl: r() < o.gap,               // missing leaflet, left
        gr: r() < o.gap,               // missing leaflet, right
      };
    }
    return {
      ang: o.ang, len: o.len, bend: o.bend, n, leaves,
      ph: r() * TAU,
      leafMax: o.leafMax, leafAng: o.leafAng, width: o.width, rachisW: o.rachisW,
      // breeze spring state
      off: 0, vel: 0,
      midX: 0, midY: 0, tipX: 0, tipY: 0, dir: o.ang,
    };
  }

  /* A crown = a rosette of fronds radiating from one point. */
  function makeCrown(seed, o) {
    const r = rng(seed);
    const fronds = [];
    const k = o.fronds;
    const start = r() * TAU;
    for (let i = 0; i < k; i++) {
      const ang = start + (i / k) * TAU + (r() - 0.5) * (TAU / k) * 0.55;
      fronds.push(makeFrond(r, {
        ang,
        len: o.len * (0.78 + r() * 0.34),
        bend: (r() < 0.5 ? -1 : 1) * (0.18 + r() * 0.38),
        leaflets: o.leaflets,
        leafMax: o.leafMax * (0.85 + r() * 0.3),
        leafAng: 0.62 + r() * 0.3,
        width: o.width || 0.075,
        rachisW: o.rachisW || 3,
        gap: o.gap == null ? 0.06 : o.gap,
      }));
    }
    return { x: o.x, y: o.y, fronds, ph: r() * TAU, core: o.core || o.rachisW * 4 || 12 };
  }

  /* Rough visibility test: frond bounding circle against the view rect. */
  function frondVisible(f, bx, by, angOff, W, H) {
    const a = f.ang + angOff;
    const half = f.len * 0.5;
    const cx = bx + Math.cos(a) * half, cy = by + Math.sin(a) * half;
    const rad = half + f.leafMax + 40;
    return cx > -rad && cx < W + rad && cy > -rad && cy < H + rad;
  }

  /* Trace one frond into ctx's current path.
     st = { angOff, bendOff, flutter, t, wind:{on,x,y,r,s} } */
  function traceFrond(ctx, f, bx, by, st) {
    const N = f.n;
    const step = f.len / N;
    let a = f.ang + st.angOff;
    f.dir = a;
    let x = bx, y = by;
    const bendTotal = f.bend + st.bendOff;
    const first = Math.floor(N * 0.13);
    const wind = st.wind;
    const wr = wind && wind.on ? wind.r : 0;
    const wr2 = wr * wr;
    const fl = st.flutter, t = st.t;
    const Lx = [], Ly = [], Rx = [], Ry = [];

    for (let i = 0; i <= N; i++) {
      const s = i / N;
      const nx = -Math.sin(a), ny = Math.cos(a);
      const w = f.rachisW * (1 - s * 0.88);
      Lx.push(x + nx * w); Ly.push(y + ny * w);
      Rx.push(x - nx * w); Ry.push(y - ny * w);

      if (i >= first && i < N) {
        const lf = f.leaves[i];
        // length profile: short at the base, longest past the middle, short at the tip
        const u = (s - 0.13) / 0.87;
        const prof = Math.pow(Math.sin(Math.PI * (0.06 + u * 0.9)), 0.7) * (1 - u * 0.25);
        const L = f.leafMax * prof * lf.l;
        // breeze from the pointer: leaflets turn away from it
        let push = 0, pdx = 0, pdy = 0, pd = 1;
        if (wr2) {
          pdx = x - wind.x; pdy = y - wind.y;
          const d2 = pdx * pdx + pdy * pdy;
          if (d2 < wr2) { pd = Math.sqrt(d2) || 1; const q = 1 - pd / wr; push = q * q * wind.s; }
        }
        const flut = fl ? Math.sin(t * 2.3 + lf.p + i * 0.35) * fl : 0;
        if (!lf.gl) leaf(ctx, x, y, a - f.leafAng - lf.a + flut, L, f.width, push, pdx, pdy, pd);
        if (!lf.gr) leaf(ctx, x, y, a + f.leafAng + lf.b - flut, L, f.width, push, pdx, pdy, pd);
      }
      if (i === (N >> 1)) { f.midX = x; f.midY = y; }
      // curvature grows toward the tip, like a frond arching under its own weight
      a += (bendTotal / N) * (0.5 + s * 1.0);
      x += Math.cos(a) * step; y += Math.sin(a) * step;
    }
    f.tipX = x; f.tipY = y;

    // rachis as a tapered strip, same winding as the leaflets
    ctx.moveTo(Lx[0], Ly[0]);
    for (let i = 1; i <= N; i++) ctx.lineTo(Lx[i], Ly[i]);
    ctx.lineTo(x, y);
    for (let i = N; i >= 0; i--) ctx.lineTo(Rx[i], Ry[i]);
    ctx.closePath();
  }

  function leaf(ctx, x, y, la, L, wf, push, pdx, pdy, pd) {
    if (L < 1.5) return;
    if (push) {
      // rotate toward the "away from pointer" direction (sin of the angle between)
      const cr = (Math.cos(la) * pdy - Math.sin(la) * pdx) / pd;
      la += cr * push;
    }
    const dx = Math.cos(la), dy = Math.sin(la);
    const nx = -dy, ny = dx;
    const w = Math.max(0.6, L * wf);
    const mx = x + dx * L * 0.42, my = y + dy * L * 0.42;
    ctx.moveTo(x, y);
    ctx.lineTo(mx + nx * w, my + ny * w);
    ctx.lineTo(x + dx * L, y + dy * L);
    ctx.lineTo(mx - nx * w, my - ny * w);
    ctx.closePath();
  }

  /* Sway: slow swing + a quicker shiver + occasional gusts that travel across x. */
  function sway(t, ph, x, amp) {
    if (!amp) return 0;
    const g = Math.max(0, Math.sin(t * 0.21 + x * 0.0021 + ph * 0.2));
    return amp * (Math.sin(t * 0.52 + ph + x * 0.0027) * 0.065 + Math.sin(t * 1.37 + ph * 1.7) * 0.022 + g * g * g * 0.07);
  }

  /* Breeze spring: bend a frond away from the pointer, then let it settle. */
  function breeze(f, wind, dt) {
    let target = 0;
    if (wind && wind.on) {
      const pts = [f.midX, f.midY, f.tipX, f.tipY];
      for (let k = 0; k < 4; k += 2) {
        const rx = pts[k] - wind.x, ry = pts[k + 1] - wind.y;
        const d = Math.hypot(rx, ry);
        if (d < wind.r * 1.25 && d > 0.001) {
          const q = 1 - d / (wind.r * 1.25);
          const perp = (-Math.sin(f.dir) * rx + Math.cos(f.dir) * ry) / d;
          target += perp * q * q * wind.bend;
        }
      }
    }
    const k = Math.min(2, dt * 60);
    f.vel += (target - f.off) * 0.05 * k;
    f.vel *= Math.pow(0.88, k);
    f.off += f.vel * k;
  }

  window.Palm = { rng, makeFrond, makeCrown, traceFrond, frondVisible, sway, breeze, TAU };
})();
