// Lettering for the can: capitals and figures as single hand strokes, their fat outline for bubble letters, and the dabs a hand would lay along them.
// Pure geometry: no game imports. Everything is in metres, x to the right, y up.

// an arc of an ellipse, angles in degrees, counter-clockwise from the right; a0 > a1 goes clockwise
const A = (cx, cy, rx, ry, a0, a1) => {
  const n = Math.max(3, Math.ceil(Math.abs(a1 - a0) / 15)), o = [];
  for (let i = 0; i <= n; i++) { const a = (a0 + (a1 - a0) * i / n) * Math.PI / 180; o.push([cx + rx * Math.cos(a), cy + ry * Math.sin(a)]); }
  return o;
};
// each glyph: w, its width, and s, its strokes in the order a hand makes them, in a box 1 high standing on y = 0
export const GLYPH = {
  ' ': { w: .34, s: [] },
  A: { w: .62, s: [[[0, 0], [.31, 1], [.62, 0]], [[.12, .36], [.5, .36]]] },
  B: { w: .6, s: [[[0, 0], [0, 1], [.3, 1], ...A(.3, .76, .26, .24, 75, -90), [0, .52]], [[.3, .52], ...A(.3, .26, .3, .26, 75, -90), [0, 0]]] },
  C: { w: .66, s: [A(.36, .5, .36, .5, 50, 310)] },
  D: { w: .62, s: [[[0, 0], [0, 1], [.22, 1], ...A(.22, .5, .4, .5, 75, -75), [.22, 0], [0, 0]]] },
  E: { w: .56, s: [[[.56, 1], [0, 1], [0, 0], [.56, 0]], [[0, .52], [.44, .52]]] },
  F: { w: .54, s: [[[.56, 1], [0, 1], [0, 0]], [[0, .52], [.42, .52]]] },
  G: { w: .72, s: [[...A(.36, .5, .36, .5, 50, 345), [.72, .5], [.42, .5]]] },
  H: { w: .62, s: [[[0, 1], [0, 0]], [[.62, 1], [.62, 0]], [[0, .52], [.62, .52]]] },
  I: { w: .3, s: [[[.15, 1], [.15, 0]]] },     // room either side, or fat neighbours swallow it
  J: { w: .5, s: [[[.5, 1], [.5, .3], ...A(.25, .3, .25, .3, -15, -180)]] },
  K: { w: .6, s: [[[0, 1], [0, 0]], [[.58, 1], [0, .42]], [[.2, .6], [.6, 0]]] },
  L: { w: .52, s: [[[0, 1], [0, 0], [.52, 0]]] },
  M: { w: .76, s: [[[0, 0], [0, 1], [.38, .3], [.76, 1], [.76, 0]]] },
  N: { w: .62, s: [[[0, 0], [0, 1], [.62, 0], [.62, 1]]] },
  O: { w: .72, s: [A(.36, .5, .36, .5, 100, 460)] },
  P: { w: .58, s: [[[0, 0], [0, 1], [.3, 1], ...A(.3, .74, .28, .26, 75, -90), [0, .48]]] },
  Q: { w: .74, s: [A(.36, .5, .36, .5, 100, 460), [[.44, .22], [.74, -.06]]] },
  R: { w: .6, s: [[[0, 0], [0, 1], [.3, 1], ...A(.3, .74, .28, .26, 75, -90), [0, .48]], [[.26, .48], [.6, 0]]] },
  S: { w: .62, s: [[...A(.31, .75, .29, .25, 30, 270), ...A(.31, .25, .31, .25, 75, -150)]] },
  T: { w: .64, s: [[[0, 1], [.64, 1]], [[.32, 1], [.32, 0]]] },
  U: { w: .62, s: [[[0, 1], [0, .32], ...A(.31, .32, .31, .32, 195, 345), [.62, .32], [.62, 1]]] },
  V: { w: .62, s: [[[0, 1], [.31, 0], [.62, 1]]] },
  W: { w: .84, s: [[[0, 1], [.2, 0], [.42, .7], [.64, 0], [.84, 1]]] },
  X: { w: .62, s: [[[0, 1], [.62, 0]], [[.62, 1], [0, 0]]] },
  Y: { w: .62, s: [[[0, 1], [.31, .5], [.62, 1]], [[.31, .5], [.31, 0]]] },
  Z: { w: .6, s: [[[0, 1], [.6, 1], [0, 0], [.6, 0]]] },
  0: { w: .6, s: [A(.3, .5, .3, .5, 100, 460)] },
  1: { w: .34, s: [[[.04, .78], [.28, 1], [.28, 0]]] },
  2: { w: .6, s: [[...A(.3, .72, .28, .28, 160, -40), [0, 0], [.6, 0]]] },
  3: { w: .6, s: [[...A(.28, .75, .28, .25, 150, -90), ...A(.28, .26, .32, .26, 75, -150)]] },
  4: { w: .62, s: [[[.46, 0], [.46, 1], [0, .32], [.62, .32]]] },
  5: { w: .6, s: [[[.56, 1], [.08, 1], [.04, .56], ...A(.28, .3, .32, .3, 120, -150)]] },
  6: { w: .6, s: [[[.5, 1], [.1, .48], ...A(.3, .3, .3, .3, 150, -210)]] },
  7: { w: .6, s: [[[0, 1], [.6, 1], [.2, 0]]] },
  8: { w: .6, s: [[...A(.3, .76, .25, .24, -90, 270), ...A(.3, .26, .3, .26, 90, 450)]] },
  9: { w: .6, s: [[...A(.3, .7, .3, .3, -30, 330), [.5, .52], [.14, 0]]] },
};

// a line of capitals h metres tall, centred on 0,0. track: the gap between letters as a part of the height (negative: touching);
// slant: how far the tops lean to the right. Also gives where each letter lies: glyphs = [{ch, x0, x1, i0, i1}] (i: which strokes are its own)
export function write(text, { h = 1, track = .12, slant = 0 } = {}) {
  const T = String(text).toUpperCase(), strokes = [], glyphs = [];
  let x = 0;
  for (const ch of T) {
    const g = GLYPH[ch] || GLYPH[' '], i0 = strokes.length;
    for (const s of g.s) strokes.push(s.map(([a, b]) => [x + a, b]));
    glyphs.push({ ch, x0: x, x1: x + g.w, i0, i1: strokes.length });
    x += g.w + track;
  }
  const w = Math.max(.01, x - track), lean = Math.abs(slant);
  for (const s of strokes) for (const p of s) { p[0] = (p[0] - w / 2 + (p[1] - .5) * slant) * h; p[1] = (p[1] - .5) * h; }
  for (const g of glyphs) { g.x0 = (g.x0 - w / 2) * h; g.x1 = (g.x1 - w / 2) * h; }
  return { strokes, w: (w + lean) * h, h, glyphs };
}

const seg2 = (px, py, ax, ay, bx, by) => {
  const dx = bx - ax, dy = by - ay, l = dx * dx + dy * dy, t = l ? Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / l)) : 0, x = ax + dx * t - px, y = ay + dy * t - py;
  return x * x + y * y;
};

// the shape you get by running a marker r wide along the strokes: its edge as closed polylines, lines to fill it side to side,
// and a test for being inside. cell is how fine it is worked out; gap is how far apart the fill lines lie
export function fat(strokes, r, cell = .03, gap = .09) {
  let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
  for (const s of strokes) for (const [x, y] of s) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
  if (x1 < x0) return { outline: [], rows: [], inside: () => false };
  const pad = r + cell * 2; x0 -= pad; y0 -= pad;
  const nx = Math.ceil((x1 + pad - x0) / cell) + 1, ny = Math.ceil((y1 + pad - y0) / cell) + 1, F = new Float32Array(nx * ny).fill(1e9), R = Math.ceil(r / cell) + 1;
  // F: the square of the distance from each grid point to the nearest stroke
  for (const s of strokes) for (let k = 0; k < Math.max(1, s.length - 1); k++) {
    const [ax, ay] = s[k], [bx, by] = s[Math.min(s.length - 1, k + 1)];
    const i0 = Math.max(0, Math.floor((Math.min(ax, bx) - x0) / cell) - R), i1 = Math.min(nx - 1, Math.ceil((Math.max(ax, bx) - x0) / cell) + R);
    const j0 = Math.max(0, Math.floor((Math.min(ay, by) - y0) / cell) - R), j1 = Math.min(ny - 1, Math.ceil((Math.max(ay, by) - y0) / cell) + R);
    for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) { const d = seg2(x0 + i * cell, y0 + j * cell, ax, ay, bx, by), o = j * nx + i; if (d < F[o]) F[o] = d; }
  }
  const f = (i, j) => r - Math.sqrt(F[j * nx + i]);          // above nought inside
  const inside = (x, y) => {
    const gx = (x - x0) / cell, gy = (y - y0) / cell, i = Math.floor(gx), j = Math.floor(gy);
    if (i < 0 || j < 0 || i >= nx - 1 || j >= ny - 1) return false;
    const u = gx - i, v = gy - j;
    return (f(i, j) * (1 - u) + f(i + 1, j) * u) * (1 - v) + (f(i, j + 1) * (1 - u) + f(i + 1, j + 1) * u) * v > 0;
  };
  // marching squares: every cell edge the outline crosses is a point; each cell joins its points in pairs; the pairs chain into loops
  const pt = new Map(), link = new Map();
  const edge = (i, j, hz) => {                               // hz 1: from (i,j) to (i+1,j); 0: from (i,j) to (i,j+1)
    const k = (j * nx + i) * 2 + hz;
    if (!pt.has(k)) { const a = f(i, j), b = hz ? f(i + 1, j) : f(i, j + 1), t = a === b ? .5 : a / (a - b); pt.set(k, hz ? [x0 + (i + t) * cell, y0 + j * cell] : [x0 + i * cell, y0 + (j + t) * cell]); }
    return k;
  };
  const join = (a, b) => { (link.get(a) || link.set(a, []).get(a)).push(b); (link.get(b) || link.set(b, []).get(b)).push(a); };
  for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) {
    const c = (f(i, j) > 0 ? 1 : 0) | (f(i + 1, j) > 0 ? 2 : 0) | (f(i + 1, j + 1) > 0 ? 4 : 0) | (f(i, j + 1) > 0 ? 8 : 0);
    if (!c || c === 15) continue;
    const B = () => edge(i, j, 1), Rt = () => edge(i + 1, j, 0), Tp = () => edge(i, j + 1, 1), L = () => edge(i, j, 0);
    switch (c) {
      case 1: case 14: join(L(), B()); break;
      case 2: case 13: join(B(), Rt()); break;
      case 3: case 12: join(L(), Rt()); break;
      case 4: case 11: join(Rt(), Tp()); break;
      case 6: case 9: join(B(), Tp()); break;
      case 7: case 8: join(L(), Tp()); break;
      case 5: join(L(), Tp()); join(B(), Rt()); break;
      case 10: join(L(), B()); join(Rt(), Tp()); break;
    }
  }
  const outline = [], seen = new Set();
  for (const k0 of link.keys()) {
    if (seen.has(k0)) continue;
    const loop = []; let k = k0, from = -1;
    for (let n = 0; n < 100000 && k !== undefined && !seen.has(k); n++) { seen.add(k); loop.push(pt.get(k)); const l = link.get(k), nx2 = l[0] !== from && !seen.has(l[0]) ? l[0] : l[1]; from = k; k = nx2; }
    if (loop.length > 3) { loop.push(loop[0]); outline.push(loop); }
  }
  // fill lines from the top down, each the other way to the one before, as an arm does it
  const rows = []; let flip = 0;
  for (let y = y1 + pad - gap * .5; y > y0; y -= gap) {
    let a = null; const row = [];
    for (let x = x0; x <= x1 + pad + cell; x += cell * .5) {
      const In = inside(x, y);
      if (In && a === null) a = x; else if (!In && a !== null) { if (x - a > cell) row.push([[a, y], [x - cell * .5, y]]); a = null; }
    }
    if (!row.length) continue;
    if (flip) { row.reverse(); for (const s of row) s.reverse(); }
    flip ^= 1; rows.push(...row);
  }
  return { outline, rows, inside, box: [x0 + pad - r, x1 + r, y0 + pad - r, y1 + r] };
}

const seeded = s => () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
export const rng = seeded;

// The dabs a hand lays along the strokes, one for each equal moment of time: [x, y, r, flow, ci] added to out.
// The hand is slow where a stroke starts, ends and turns a corner and quick in between, so the dabs crowd together there:
// more paint, a solid line, a run. Where it is quick the line is thin and grainy.
// speed: 1.6 is an ordinary arm; more is a flick. ends: how slow the slow parts are (a part of the speed). wob: how far the line wanders.
// taper: the line narrows to this part of r by the end of each stroke. dwell: extra dabs where each stroke starts.
// Between two strokes the hand travels with the cap up: those dabs have flow 0 (nothing is laid; the can and the eye still follow them).
export function pace(strokes, { r = .05, flow = 1, ci = 0, speed = 1.6, ends = .45, wob = .01, rnd, taper = 1, dwell = 0, lift = 1 } = {}, out = []) {
  const R = rnd || seeded(7), base = r * .55 * speed / 1.6, ramp = Math.max(r * 2.6, .07);
  for (const s of strokes) {
    if (!s || !s.length) continue;
    // how far along each point is, and where the corners are
    const L = [0], slow = [0];
    for (let i = 1; i < s.length; i++) L.push(L[i - 1] + Math.hypot(s[i][0] - s[i - 1][0], s[i][1] - s[i - 1][1]));
    const len = L[L.length - 1];
    for (let i = 1; i < s.length - 1; i++) {
      const ax = s[i][0] - s[i - 1][0], ay = s[i][1] - s[i - 1][1], bx = s[i + 1][0] - s[i][0], by = s[i + 1][1] - s[i][1], la = Math.hypot(ax, ay), lb = Math.hypot(bx, by);
      if (la > 1e-6 && lb > 1e-6 && (ax * bx + ay * by) / (la * lb) < .8) slow.push(L[i]);
    }
    slow.push(len);
    if (lift && out.length) {                                 // the cap is up on the way over
      const q = out[out.length - 1], d = Math.hypot(s[0][0] - q[0], s[0][1] - q[1]), n = Math.min(8, Math.floor(d / (base * 4)));
      for (let i = 1; i <= n; i++) out.push([q[0] + (s[0][0] - q[0]) * i / (n + 1), q[1] + (s[0][1] - q[1]) * i / (n + 1), r, 0, ci]);
    }
    const p1 = R() * 6.28, p2 = R() * 6.28, k1 = 9 + R() * 6, k2 = 23 + R() * 9;
    let d = 0, i = 1, first = 1;
    for (let guard = 0; guard < 20000; guard++) {
      while (i < s.length - 1 && L[i] < d) i++;
      const a = s[i - 1] || s[0], b = s[i] || s[0], sl = L[i] - L[i - 1] || 1, t = Math.max(0, Math.min(1, (d - L[i - 1]) / sl));
      let tx = (b[0] - a[0]) / sl, ty = (b[1] - a[1]) / sl; if (!(tx || ty)) tx = 1;
      const w = wob * (Math.sin(d * k1 + p1) * .7 + Math.sin(d * k2 + p2) * .3) + (R() - .5) * wob * .5;
      const rr = r * (1 - (1 - taper) * (len ? d / len : 0)) * (.95 + R() * .1);
      const x = a[0] + (b[0] - a[0]) * t - ty * w, y = a[1] + (b[1] - a[1]) * t + tx * w;
      let m = 1; for (const q of slow) m = Math.min(m, Math.abs(q - d) / ramp);
      // dabs further apart than half their width would show as beads: a quick hand lays a thinner line, not a dotted one
      const want = Math.max(.004, base * (ends + (1 - ends) * m)), step = Math.min(want, rr * .5);
      for (let n = first ? 1 + dwell : 1; n > 0; n--) out.push([x, y, rr, flow * Math.max(.6, step / want), ci]);
      first = 0;
      if (d >= len) break;
      d = Math.min(len, d + step);
    }
  }
  return out;
}
