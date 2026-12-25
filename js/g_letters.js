// Kinds of graffiti for designs.js: the throw-up (fat overlapping letters, outlined, filled, outlined again) and the roller slogan (plain capitals laid with a small roller, high up).
import {register, sheetsAt, sheetInfo, spray, px} from './designs.js';
import {write, fat, pace, GLYPH} from './strokefont.js';
import {SV} from './save.js';

const rgb = c => typeof c === 'string' ? c.split(',').map(Number) : c;
const bright = c => { const q = rgb(c); return q[0] * .3 + q[1] * .59 + q[2] * .11; };

/* ---------- the throw-up ---------- */
const THROW = {hearts: ['GORGIE', 'JAMBOS', 'HEARTS'], hibs: ['HIBEES', 'LEITH'], celtic: ['HOOPS']};
const throwWord = (team, v) => { const l = THROW[team] || THROW.hearts; return l[v % l.length]; };
const TW = 3.36, TH = .82, TR = .118, LINE = .044;                // how wide it may be; letter height, half a letter's limb, half the outline
const MAROON = [57, 13, 32];
// an A with a flat top and its feet apart: a pointed one closes up when it is this fat
const FATA = {w: .78, s: [[[0, 0], [.22, 1], [.56, 1], [.78, 0]], [[.13, .33], [.65, .33]]]};
// corners cut once, so that the fat shape bends where a hand bends it
const soft = s => {
  if (s.length < 3) return s;
  const o = [s[0]];
  for (let i = 1; i < s.length - 1; i++) {
    const [a, b] = s[i - 1], [c, d] = s[i], [e, f] = s[i + 1];
    o.push([c + (a - c) * .16, d + (b - d) * .16], [c + (e - c) * .16, d + (f - d) * .16]);
  }
  o.push(s[s.length - 1]);
  return o;
};
// the letters, left to right, each a little behind the one before it: where it goes, its edge, and the lines that fill it
function letters(word, R) {
  const G = [...word].map(ch => ch === 'A' ? FATA : {w: GLYPH[ch].w, s: write(ch, {h: 1}).strokes.map(s => s.map(([x, y]) => [x + GLYPH[ch].w / 2, y + .5]))});
  const gap = TR * 2 - .07, sum = G.reduce((n, g) => n + g.w, 0) * TH, k = Math.min(1, (TW - 2 * (TR + LINE) - gap * (G.length - 1)) / sum);
  const wide = sum * k + gap * (G.length - 1), out = [];
  let x = -wide / 2;
  G.forEach((g, i) => {
    const w = g.w * TH * k, big = i ? .97 + R() * .05 : 1.05, a = (R() - .5) * .1, dy = (i % 2 ? -.018 : .018) + (R() - .5) * .02, cs = Math.cos(a), sn = Math.sin(a);
    const strokes = g.s.map(s => soft(s).map(([p, q]) => { const X = p * TH * k - w / 2, Y = (q - .5) * TH * big; return [x + w / 2 + X * cs - Y * sn, dy + X * sn + Y * cs]; }));
    out.push({edge: fat(strokes, TR, .025), fill: fat(strokes, TR - .05, .025, .062)});
    x += w + gap;
  });
  return out;
}
// what is left of a line once the letters in front of it have hidden their part
function seen(line, hid) {
  const o = []; let run = null;
  for (const p of line) { if (hid(p[0], p[1])) run = null; else { if (!run) o.push(run = []); run.push(p); } }
  return o.filter(r => r.length > 2);
}
const cutUp = ([[a, b], [c, d]]) => { const n = Math.max(1, Math.ceil(Math.hypot(c - a, d - b) / .02)); return Array.from({length: n + 1}, (_, i) => [a + (c - a) * i / n, b + (d - b) * i / n]); };
// where the outline runs: a few of the heavy corners along the bottom, with bare wall under them, and no two alike. [x, y, how much paint, which letter]
function heavy(lines, L, R) {
  const at = [], out = [];
  lines.forEach((l, i) => l.forEach(s => s.forEach(([x, y], n) => {
    if (y > -.2 || n < 2 || n > s.length - 3) return;
    for (let k = Math.max(0, n - 5); k < Math.min(s.length, n + 6); k++) if (s[k][1] < y) return;
    for (const d of [.06, .1, .16, .24]) if (L.some(q => q.edge.inside(x, y - d))) return;
    if (!at.some(q => Math.hypot(q[0] - x, q[1] - y) < .1)) at.push([x + (R() - .5) * .03, y, i]);
  })));
  for (let i = at.length - 1; i > 0; i--) { const j = R() * (i + 1) | 0; [at[i], at[j]] = [at[j], at[i]]; }
  // one long, one middling, the rest hardly started; beside the long one often a small one that never caught up
  const much = [72 + R() * 34, 30 + R() * 16, 8 + R() * 5, 14 + R() * 7]; if (R() < .5) much.push(6 + R() * 3);
  at.slice(0, much.length).forEach(([x, y, i], n) => { out.push([x, y, much[n], i]); if (!n && R() < .6) out.push([x + (R() < .5 ? -1 : 1) * (.02 + R() * .012), y, 8 + R() * 9, i]); });
  return out;
}
function throwPlan(o) {
  const R = o.rnd, own = rgb(o.cols.own), L = letters(throwWord(o.team, o.v), R);
  const front = i => (x, y) => { for (let j = 0; j < i; j++) if (L[j].edge.inside(x, y)) return true; return false; };
  const lines = [], holes = [], fills = [];
  L.forEach((l, i) => {
    const hid = front(i), mine = [], hole = [];
    for (const [n0, loop] of [...l.edge.outline].sort((a, b) => b.length - a.length).entries()) {
      // begin where it comes out from behind the letter in front, or else at the top
      const pts = loop.slice(0, -1); let k = pts.findIndex((p, n) => hid(...pts[(n + pts.length - 1) % pts.length]) && !hid(...p));
      if (k < 0) k = pts.reduce((m, p, n) => p[1] > pts[m][1] ? n : m, 0);
      (n0 ? hole : mine).push(...seen([...pts.slice(k), ...pts.slice(0, k + 1)], hid));
    }
    lines.push(mine); holes.push(hole);
    for (const r of l.fill.rows) fills.push(...seen(cutUp(r), hid).map(s => [s[0], s[s.length - 1]]));
  });
  const sketch = [], fill = [], line = [], shine = [], all = lines.flatMap((q, i) => [...q, ...holes[i]]);
  const runs = heavy(lines, L, R);
  // a quick thin outline to place it: the hand is loose, the paint hardly covers
  pace(all, {r: .036, flow: .62, ci: 0, speed: 2.4, ends: .85, wob: .014, rnd: R}, sketch);
  // side to side with a fat cap
  pace(fills, {r: .1, flow: .3, ci: 1, speed: .95, ends: .9, wob: .012, rnd: R}, fill);
  // the outline again, slowly, with all the paint the can has
  lines.forEach((s, i) => {
    pace(s, {r: LINE, flow: .92, ci: 0, speed: 1.35, ends: .7, wob: .005, rnd: R}, line);
    pace(holes[i], {r: LINE * .94, flow: .66, ci: 0, speed: 1.35, ends: 1, wob: .004, rnd: R}, line);
    // where the hand was too slow at the turn there is more paint than the wall can hold: that is where it runs
    for (const [x, y, m, near] of runs) if (near === i) {
      for (let n = m / 9; n > 0; n--) line.push([x + (R() - .5) * .02, y + (R() - .5) * .01, LINE * .8, 1.1, 0]);
      line.push([x, y - LINE * .3, LINE, 0, 0, {m, ph: R() * 9}]);
    }
  });
  // two ticks of light on the shoulder of the first letter and of the last
  const tick = (l, a, b) => {
    const loop = l.edge.outline.reduce((m, q) => q.length > m.length ? q : m), [x0, x1, y0, y1] = l.edge.box, cx = (x0 + x1) / 2, cy = (y0 + y1) / 2;
    const far = loop.map(([x, y]) => [Math.atan2(y - cy, x - cx), Math.hypot(x - cx, y - cy), x, y]).filter(q => q[0] > a && q[0] < b), m = Math.max(...far.map(q => q[1]));
    return far.filter(q => q[1] > m * .8).sort((p, q) => q[0] - p[0]).map(q => [q[2], q[3]]);
  };
  pace([tick(L[0], 1.95, 2.3), tick(L[L.length - 1], 1.15, 1.45)].filter(s => s.length > 1), {r: .017, flow: .95, ci: 2, speed: 1.6, ends: .9, wob: .001, rnd: R, taper: .55}, shine);
  const pale = bright(own) > 110;                                 // white or gold in the can: they need a dark letter behind them
  return {w: TW, h: 1.2, cols: [own, pale ? MAROON : o.cols.white, bright(own) > 190 ? MAROON : o.cols.white], stages: [{name: 'Throw-up', dabs: [...sketch, ...fill, ...line, ...shine]}], guide: all};
}

// The can's paint starts a run by itself wherever it lies thick, and an outline this fat is thick all the way round: twenty alike, some of them
// white. So here the sheets start none, and only the runs of the plan go. Each carries no more than its share, however deep the pool it leaves
const still = () => {};
function sprayThrow(job, st, i0, i1) {
  const D = job.plan.stages[st].dabs;
  for (const p of job.sheets) p.run = still;
  try { for (let n = i0; n < i1; n++) spray(job, D[n][0], D[n][1], D[n][2], D[n][4], D[n][3]); } finally { for (const p of job.sheets) delete p.run; }
  for (let n = i0; n < i1; n++) {
    const d = D[n], g = d[5]; if (!g) continue;
    for (const p of sheetsAt(job, d[0], d[1], .02)) {
      const [x, y] = px(p, job, d[0], d[1]); let m = g.m; p.wake();
      p.dr.push({x, y, v: 0, c: job.cols[d[4]], age: 0, ph: g.ph, get m() { return m; }, set m(v) { m = Math.min(v, g.m); }});
    }
  }
}

/* ---------- the roller: letters made of straight pulls and turned corners ---------- */
const SLOGANS = ['GORGIE BOYS', 'MON THE HEARTS'];
const RH = .7, RW = 4.36;
// Each letter in a box 1 by 1: w how wide against the rest, s its pulls. A third number is a corner the roller is steered round, and how wide;
// the others are a new pull. A letter that comes twice in a slogan is made another way the second time, as a hand does
const BLOCK = {
  G: [{w: 1.04, s: [[[1, .97], [0, 1.02, 1.3], [0, 0, 1.1], [1, 0, .8], [1, .45]], [[1.05, .46], [.5, .43]]]},
    {w: .92, s: [[[.96, 1], [.02, .95, .8], [0, .03, 1.5], [.86, -.01]], [[.5, .5], [1.08, .46]], [[.98, .46], [.95, -.03]]]}],
  // the O is round at all four corners whatever else it does: with one of them square it is a D
  O: [{w: 1, s: [[[.5, 1], [0, 1, 1.5], [0, 0, 1.2], [.5, 0]], [[.42, 1.01], [1, .98, 1.1], [1, 0, 1.6], [.42, 0]]]},
    {w: .88, s: [[[.7, 1.02], [0, .97, 1.3], [.04, 0, 1.6], [.4, .01]], [[.55, .98], [.98, 1.02, 1.5], [.95, .02, 1.1], [.3, 0]]]},
    {w: 1.08, s: [[[.4, 1.03], [0, .96, 1.6], [.03, .01, 1.1], [1, .02, 1.6], [.97, 1.02, 1.2], [.25, .97]]]}],
  R: [{w: .96, s: [[[0, 1], [.02, 0]], [[-.02, .98], [.96, 1, 1.2], [.9, .46, 1], [0, .45]], [[.4, .46], [1.04, 0]]]}],
  I: [{w: 0, s: [[[0, 1], [0, 0]]]}],
  E: [{w: .82, s: [[[0, 1], [0, 0]], [[0, .97], [.96, 1.02]], [[0, .52], [.78, .54]], [[0, .02], [1.08, 0]]]},
    {w: .9, s: [[[1, 1.02], [.02, .97, .7], [0, .02, .9], [.94, 0]], [[.02, .47], [.88, .5]]]}],
  B: [{w: 1, s: [[[0, 1], [.02, 0]], [[-.02, 1], [.84, .97, 1.2], [.86, .54, 1], [0, .53]], [[.4, .53], [1.02, .51, 1.1], [1, 0, 1.4], [0, .01]]]}],
  Y: [{w: 1.1, s: [[[0, 1.02], [.52, .44]], [[1.03, .98], [.5, .46]], [[.5, .5], [.46, 0]]]}],
  S: [{w: .96, s: [[[1.02, .95], [0, 1.03, 1.3], [.02, .54, 1], [1, .5, 1.1], [.97, 0, 1.4], [-.04, .03]]]}],
  M: [{w: 1.42, s: [[[.02, 0], [0, 1]], [[0, 1], [.48, .34]], [[.47, .36], [1, 1.03]], [[1, 1], [1.03, 0]]]}],
  N: [{w: 1.08, s: [[[0, 0], [.02, 1]], [[0, 1], [1, .02]], [[1, 0], [.98, 1.03]]]}],
  T: [{w: 1.04, s: [[[0, .97], [1, 1.02]], [[.5, 1], [.52, 0]]]}, {w: .92, s: [[[-.05, 1.02], [1.08, .98]], [[.55, 1], [.48, -.02]]]}],
  H: [{w: 1, s: [[[0, 1], [.02, 0]], [[1, 1.02], [.98, 0]], [[0, .54], [1, .51]]]}, {w: .9, s: [[[.03, 1.02], [0, 0]], [[1, .97], [1.02, .02]], [[0, .42], [1, .47]]]}],
  A: [{w: 1.14, s: [[[.38, 1], [0, 0]], [[.6, 1.02], [1.02, 0]], [[.36, 1], [.64, 1.01]], [[.15, .34], [.88, .31]]]}],
};
// smooth noise, 0 to 1, the same for ever: the paint must come out the same however it is cut into pieces, and on every sheet it touches
const NT = new Float32Array(65536);
for (let i = 0, s = 77; i < 65536; i++) { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; NT[i] = ((t ^ t >>> 14) >>> 0) / 4294967296; }
const noise = (x, y) => {
  const i = Math.floor(x), j = Math.floor(y); let u = x - i, v = y - j; u *= u * (3 - 2 * u); v *= v * (3 - 2 * v);
  const a = (j & 255) << 8, b = (j + 1 & 255) << 8, c = i & 255, d = i + 1 & 255;
  return (NT[a + c] * (1 - u) + NT[a + d] * u) * (1 - v) + (NT[b + c] * (1 - u) + NT[b + d] * u) * v;
};
// one pull as evenly spaced points with the way the roller faces at each. half: half its width. The arm swings a little, and no end stops where the last did
function pull(s, half, R) {
  const P = [], far = s.slice(1).map((p, i) => Math.hypot(p[0] - s[i][0], p[1] - s[i][1]) * .48);
  s.forEach((p, i) => {
    if (!p[2] || !i || i === s.length - 1) { P.push([p[0], p[1]]); return; }
    const a = s[i - 1], c = s[i + 1], la = Math.hypot(a[0] - p[0], a[1] - p[1]), lc = Math.hypot(c[0] - p[0], c[1] - p[1]), q = Math.min(far[i - 1], far[i], Math.max(half * 1.35, .1 * p[2] * (.8 + R() * .4)));
    for (let n = 0; n <= 8; n++) { const t = n / 8 * Math.PI / 2, A = q * (1 - Math.sin(t)) / la, C = q * (1 - Math.cos(t)) / lc; P.push([p[0] + (a[0] - p[0]) * A + (c[0] - p[0]) * C, p[1] + (a[1] - p[1]) * A + (c[1] - p[1]) * C]); }
  });
  // about half a roller past each end, so that corners fill: now a nub sticks out, now there is a bite missing
  const past = (a, b) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, m = half * (.7 + R() * .75); return [b[0] + (b[0] - a[0]) / l * m, b[1] + (b[1] - a[1]) / l * m]; };
  P.unshift(past(P[1], P[0])); P.push(past(P[P.length - 2], P[P.length - 1]));
  const L = [0]; for (let i = 1; i < P.length; i++) L.push(L[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]));
  const len = L[L.length - 1], n = Math.max(2, Math.round(len / .015)), o = [];
  for (let i = 0, k = 1; i <= n; i++) { const d = len * i / n; while (k < L.length - 1 && L[k] < d) k++; const t = (d - L[k - 1]) / (L[k] - L[k - 1] || 1); o.push([P[k - 1][0] + (P[k][0] - P[k - 1][0]) * t, P[k - 1][1] + (P[k][1] - P[k - 1][1]) * t]); }
  const face = () => o.map((p, i) => { const a = o[Math.max(0, i - 1)], b = o[Math.min(n, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [(b[0] - a[0]) / l, (b[1] - a[1]) / l]; });
  const f0 = face(), bow = (R() - .5) * .05 * Math.min(1, len / .6), a1 = R() * 6.28, k1 = 7 + R() * 5;
  o.forEach((p, i) => { const d = len * i / n, w = bow * Math.sin(Math.PI * i / n) + .004 * Math.sin(d * k1 + a1); p[0] -= f0[i][1] * w; p[1] += f0[i][0] * w; });
  return {o, f: face(), len, n};
}
function rollPlan(o) {
  const R = o.rnd, word = SLOGANS[o.v % SLOGANS.length], long = word.length > 11, band = long ? .08 : .09, H = RH - band, gap = band + (long ? .052 : .054), space = long ? .15 : .2;
  // every letter its own size, before any is painted, so that the line still fits: roomy at the start, squeezed towards the end where the wall runs out
  const nth = {}, first = R() * 6 | 0, set = [...word].map((ch, i) => {
    if (ch === ' ') return null;
    const l = BLOCK[ch], g = l[(first + (nth[ch] = (nth[ch] ?? -1) + 1)) % l.length], t = i / (word.length - 1);
    return {g, w: g.w * (1.1 - .18 * t) * (.9 + R() * .2), gap: i ? gap * (.9 + R() * .25) : 0};
  });
  let units = 0, fixed = 0; for (const q of set) if (q) { units += q.w; fixed += q.gap; } else fixed += space;
  const unit = Math.min(.4, (RW - band * 1.6 - fixed) / units), wide = units * unit + fixed, wave = R() * 6.28, lean = .015 + R() * .05;
  let x = -wide / 2, load = 0, LOAD = 0, last = null;
  const dabs = [], guide = [], top = RH / 2 + .05;
  const lay = (P, half) => {
    if (last) { const [p, q] = P.o[0], d = Math.hypot(p - last[0], q - last[1]), n = Math.min(14, Math.ceil(d / .05)); for (let k = 1; k < n; k++) dabs.push([last[0] + (p - last[0]) * k / n, last[1] + (q - last[1]) * k / n, 0, 0, 0]); }
    // back to the tray when it is nearly dry
    let fresh = 0; if (!load || load + P.len > LOAD) { load = 0; LOAD = 2 + R() * .9; fresh = 1; }
    const id = R() * 200, bead = fresh && R() < .55, at0 = dabs.length, a = R() * 6.28, k0 = 4 + R() * 5, press = k => half * (1 + .07 * Math.sin(P.len * k / P.n * k0 + a));
    for (let k = 1; k <= P.n; k++) {
      const A = P.o[k - 1], B = P.o[k], d = P.len * k / P.n, h = press(k);
      dabs.push([B[0], B[1], h * Math.abs(P.f[k][0]), 1, 0, {A, B, fa: P.f[k - 1], fb: P.f[k], at: d - P.len / P.n, to: d, len: P.len, dry: Math.min(1, (load + d) / LOAD), id, half: h, drop: 0, bead: 0}]);
    }
    // a full roller spits, and what it squeezes out at the edge gathers and runs
    if (fresh) dabs[at0 + 1][5].drop = 2 + R() * 4 | 0;
    if (bead) dabs[at0 + (P.n * (.45 + R() * .3) | 0)][5].bead = R() < .5 ? 1 : -1;
    load += P.len; last = P.o[P.n];
  };
  set.forEach((q, i) => {
    if (!q) { x += space; return; }
    x += q.gap;
    // where it stands, how tall it is, how far it leans, how it is turned
    const w = q.w * unit, h = H * (.93 + R() * .16), up = .016 * Math.sin(i * .9 + wave) + (R() - .5) * .036, sl = lean + (R() - .5) * (long ? .1 : .13), a = (R() - .5) * .05;
    for (const s of q.g.s) {
      const half = band / 2 * (.88 + R() * .24), lim = top - half * 1.5;
      const pts = s.map(([p, r, c]) => {
        const X = (p - .5) * w, Y = (r - .5) * h, y = up + Y + X * a + (R() - .5) * .022;
        return [x + w / 2 + X + Y * (sl - a) + (R() - .5) * .022, Math.max(-lim, Math.min(lim, y)), c];
      }), P = pull(pts, half, R);
      guide.push(P.o.filter((_, n) => n % 3 === 0 || n === P.n));
      lay(P, half);
      // now and then a pull is gone over again, not quite where it was: the limb comes out fatter, with a step in it
      if (s.length === 2 && P.len > .3 && R() < (long ? .16 : .28)) {
        const side = (R() < .5 ? -1 : 1) * half * (.3 + R() * .3), t0 = R() * .3, t1 = .65 + R() * .3, [A, B] = pts, l = Math.hypot(B[0] - A[0], B[1] - A[1]) || 1, nx = -(B[1] - A[1]) / l * side, ny = (B[0] - A[0]) / l * side;
        const on = t => [A[0] + (B[0] - A[0]) * t + nx, A[1] + (B[1] - A[1]) * t + ny];
        lay(pull([on(t1), on(t0)], half, R), half);
      }
    }
    x += w;
  });
  // as wide as the paint reaches, middled on the wall
  let x0 = 9, x1 = -9; for (const d of dabs) if (d[5]) { const r = d[5].half * Math.abs(d[5].fb[1]); x0 = Math.min(x0, d[0] - r); x1 = Math.max(x1, d[0] + r); }
  return {w: 2 * Math.max(-x0, x1), h: .8, cols: [rgb(o.cols.own)], stages: [{name: 'Slogan', dabs}], guide};
}
// A flat band, no mist: an even coat, thicker along its two edges, thinner and broken as the load runs out, ragged by a millimetre or two
function roll(job, st, i0, i1) {
  const D = job.plan.stages[st].dabs, {N, K} = sheetInfo(), c = job.cols[0];
  for (let n = i0; n < i1; n++) {
    const d = D[n], g = d[5]; if (!(d[3] > 0) || !g) continue;
    const {A, B, fa, fb, half, id, dry} = g, m = half * 1.06, dx = B[0] - A[0], dy = B[1] - A[1], bx = half * 1.1;
    for (const p of sheetsAt(job, d[0], d[1], half * 1.3 + .03)) {
      p.wake(); p.first(c); p.wetT = Math.max(p.wetT, 20); p.last = job.team || 'hearts';
      const ox = p.x0 - job.h.u, oy = p.y0 - job.h.y;
      const x0 = Math.max(0, Math.floor((Math.min(A[0], B[0]) - bx - ox) * K)), x1 = Math.min(N - 1, Math.ceil((Math.max(A[0], B[0]) + bx - ox) * K));
      const y0 = Math.max(0, Math.floor((Math.min(A[1], B[1]) - bx - oy) * K)), y1 = Math.min(N - 1, Math.ceil((Math.max(A[1], B[1]) + bx - oy) * K));
      if (x1 < x0 || y1 < y0) continue;
      for (let j = y0; j <= y1; j++) for (let i = x0; i <= x1; i++) {
        const x = i / K + ox, y = j / K + oy, s0 = (x - A[0]) * fa[0] + (y - A[1]) * fa[1], s1 = (x - B[0]) * fb[0] + (y - B[1]) * fb[1];
        if (s0 < 0 || s1 >= 0) continue;                          // each point of the band belongs to one step of it, so nothing is laid twice
        const t = s0 / (s0 - s1), across = -(x - A[0] - dx * t) * (fa[1] + (fb[1] - fa[1]) * t) + (y - A[1] - dy * t) * (fa[0] + (fb[0] - fa[0]) * t);
        if (across > m || across < -m) continue;
        const s = g.at + (g.to - g.at) * t, side = across > 0 ? 31 : 7, e = half * (1.02 - .1 * noise(s * 55 + id, side) - .07 * noise(s * 230, side + id));
        let k = Math.min(1, (e - Math.abs(across)) * K + .5); if (k <= 0) continue;
        const lift = g.len - s, a0 = noise(across * 160 + id, 3) * .007; if (s < a0 || lift < a0 * 1.6) continue;
        // how broken the coat is here: a little always, more as the roller dries, most where it is lifted off
        const thin = .05 + .36 * dry * dry * dry + (lift < .03 ? .22 * (1 - lift / .03) : 0), v = across / half;
        const hole = noise(x * 210 + 40, y * 210 + 40) * .55 + noise(s * 9 + id, v * 7 + id) * .45 - thin; if (hole < .12) k *= Math.max(.12, .5 + hole * 4);
        const rim = Math.abs(v) > .84 ? 1 + .32 * (1 - dry) : 1;
        const at = j * N + i, w0 = p.wet[at], f0 = p.film[at];
        p.put(at, k * rim * (1.14 - .42 * dry * dry) * (.82 + .3 * noise(x * 38 + id, y * 38)), c);
        // wall paint rolled out: a thin matt skin that shows the stone, damp at first, never the gloss of a spray can
        p.film[at] = f0 + (p.film[at] - f0) * .4; p.wet[at] = Math.max(w0, Math.min(p.wet[at], .32));
      }
      const S = (u, v) => [(u - ox) * K, (v - oy) * K];
      for (let q = 0; q < g.drop; q++) { const a = noise(id + q * 5.3, 11) * 6.283, r = half * (1.25 + 2.2 * noise(id + q * 3.7, 23)), [X, Y] = S(B[0] + Math.cos(a) * r, B[1] + Math.sin(a) * r - half); p.drop(X, Y, (.0012 + .003 * noise(q * 7.7, id) ** 3) * K, 1, c); }
      if (g.bead) { const [X, Y] = S(B[0] - fb[1] * half * .86 * g.bead, B[1] + fb[0] * half * .86 * g.bead); p.drop(X, Y, .009 * K, 2.4, c); p.run(X, Y, c); }
      p.mark(x0 - 2, y0 - 2, x1 + 2, y1 + 2);
    }
  }
}

register({id: 'throw', name: 'Bubble writing', w: 3.4, h: 1.2, T: 9, cost: 34, pay: 6, heat: 12, where: 'low', variants: THROW.hearts, rival: 1, plan: throwPlan, paint: sprayThrow,
  lock: () => SV.hearts.length >= 3 || SV.kinds && SV.kinds.throw ? '' : 'Claim 3 streets', done: j => `${throwWord('hearts', j.v)}, big and fat.`,
  icon: '<path fill-rule="evenodd" d="M7.6 3.2h3.4a3.4 3.4 0 0 1 3.4 3.4 3.4 3.4 0 0 1-.7 2.1h1.9a3.6 3.6 0 0 1 3.6 3.6v3.9a4.6 4.6 0 0 1-4.6 4.6h-7A4.6 4.6 0 0 1 3 16.2V7.8a4.6 4.6 0 0 1 4.6-4.6zM8.4 7v2.2h2.4V7zm0 6v3.4h5.2V13z"/>'});
// The roller slogan is switched off: neighbouring letters can run into each other (the H and E of HEARTS share an upright). ?roller in the address shows it
if (new URLSearchParams(location.search).has('roller')) register({id: 'roller', name: 'Roller slogan', words: 'Big plain letters, high up', w: 4.4, h: .8, T: 12, cost: 40, pay: 8, heat: 14, price: 30, where: 'high', variants: SLOGANS, plan: rollPlan, paint: roll,
  done: j => `${SLOGANS[j.v % SLOGANS.length]}. They\u2019ll see that from the bus.`,
  icon: '<path d="M3 3.5h15v6H3zM18 5.4h3.4v7.2H13v2.6h1v6.3h-4v-6.3h1v-4.4h8.4V7.2H18z"/>'});
