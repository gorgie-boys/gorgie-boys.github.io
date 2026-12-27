// The fancy hearts and the heart tags (g_hearts.js), each as a writer does it: a list of strokes of a can, one colour after another, laid by the paint of
// paint.js. Nothing here is a picture: what you see on the wall is what the strokes left. Pure geometry: no game imports. Metres, x to the right, y up, 0,0
// in the middle.
import {write, fat, pace, rng} from './strokefont.js';

/* ---------- the paints ---------- */
// Two cans and the wall. DEEP is the maroon of the scarves, dry; INK is black
export const PAINT = {white: [226, 223, 214], ink: [22, 18, 20]};
const {white: WHITE, ink: INK} = PAINT, DEEP = [96, 14, 36];
const mix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t], bright = c => (c[0] * .5 + c[1] + c[2] * .5) / 2;
const clamp = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v;

/* ---------- lines ---------- */
const TAU = Math.PI * 2, DEG = Math.PI / 180, hyp = Math.hypot;
const bez = (a, b, c, d, n) => Array.from({length: n + 1}, (_, i) => { const t = i / n, u = 1 - t; return [0, 1].map(k => u * u * u * a[k] + 3 * u * u * t * b[k] + 3 * u * t * t * c[k] + t * t * t * d[k]); });
const arc = (x, y, r, a, b, n = 12) => Array.from({length: n + 1}, (_, i) => { const t = a + (b - a) * i / n; return [x + r * Math.cos(t), y + r * Math.sin(t)]; });
const move = (l, x, y, k = 1) => l.map(([a, b]) => [a * k + x, b * k + y]);
const spin = (l, a) => { const c = Math.cos(a), s = Math.sin(a); return l.map(([p, q]) => [p * c - q * s, p * s + q * c]); };
const mirror = l => l.map(([x, y]) => [-x, y]);
const long = l => { let s = 0; for (let i = 1; i < l.length; i++) s += hyp(l[i][0] - l[i - 1][0], l[i][1] - l[i - 1][1]); return s; };
// the same line with a point every so often
function even(l, step) {
  const o = [l[0]]; let left = step;
  for (let i = 1; i < l.length; i++) { const [a, b] = l[i - 1], [c, d] = l[i], m = hyp(c - a, d - b); let s = left; for (; s <= m; s += step) o.push([a + (c - a) * s / m, b + (d - b) * s / m]); left = s - m; }
  if (hyp(o.at(-1)[0] - l.at(-1)[0], o.at(-1)[1] - l.at(-1)[1]) > step * .3) o.push(l.at(-1)); return o;
}
// a line pushed sideways, to its left
const beside = (l, d) => l.map(([x, y], i) => { const p = l[Math.max(0, i - 1)], q = l[Math.min(l.length - 1, i + 1)], u = q[0] - p[0], v = q[1] - p[1], m = hyp(u, v) || 1; return [x - v / m * d, y + u / m * d]; });
// Half a heart, k from the middle to its side: from the dip over the lobe and down to the point. The other half is its own mirror, and then the hand gets at both
const half = (k, {dip = .5, side = .4, low = -.02, f = 43} = {}) => {
  const a = f * DEG, n = 14;
  return [...bez([0, dip], [.09, dip + .31], [.3, .94], [.54, .94], n), ...bez([.54, .94], [.83, .94], [1, .7], [1, side], n).slice(1), ...bez([1, side], [1, low], [.02 + .8 * Math.sin(a), -.95 + .8 * Math.cos(a)], [0, -.95], n).slice(1)].map(([x, y]) => [x * k, y * k]);
};
const inner = (l, d) => beside(l, l[Math.floor(l.length / 3)][0] > 0 ? -d : d);          // the line of half a heart, d in from it
const whole = h => [...h, ...mirror(h).reverse().slice(1, -1)];
const within = (l, x, y) => { let o = false; for (let a = 0, b = l.length - 1; a < l.length; b = a++) if (l[a][1] > y !== l[b][1] > y && x < (l[b][0] - l[a][0]) * (y - l[a][1]) / (l[b][1] - l[a][1]) + l[a][0]) o = !o; return o; };
const edgeTo = (l, x, y) => { let m = 1e9; for (let a = 0, b = l.length - 1; a < l.length; b = a++) { const [p, q] = l[b], u = l[a][0] - p, v = l[a][1] - q, t = clamp(((x - p) * u + (y - q) * v) / (u * u + v * v || 1)), d = (p + u * t - x) ** 2 + (q + v * t - y) ** 2; if (d < m) m = d; } return Math.sqrt(m); };
// the parts of a line that lie inside a closed one, d in from its edge
function clip(line, shape, d = 0) {
  const out = []; let q = null;
  for (const p of even(line, .02)) if (within(shape, p[0], p[1]) && (d <= 0 || edgeTo(shape, p[0], p[1]) > d)) { if (q) q.push(p); else out.push(q = [p]); } else q = null;
  return out.filter(l => l.length > 1);
}
// To and fro over a shape without letting go of the cap, as an arm fills: gap apart, d in from the edge, leaning by tilt. No two gaps the same
function scrub(shape, gap, d, tilt, R) {
  const s = spin(shape, -tilt), ys = s.map(p => p[1]), top = Math.max(...ys) - d, low = Math.min(...ys) + d, out = []; let cur = [], flip = R() < .5 ? 1 : 0, last = null;
  for (let y = top - gap * (.02 + R() * .3); y > low; y -= gap * (.72 + R() * .56)) {
    const row = []; let a = null, b = null;
    for (let x = -1.2; x <= 1.2; x += .02) if (within(s, x, y) && edgeTo(s, x, y) > d) { a ??= x; b = x; } else if (a !== null) { if (b - a > .02) row.push([a, b]); a = null; }
    if (!row.length) continue; if (flip) row.reverse();
    for (const [p, q] of row) {
      const g = () => (R() - .5) * .05, u = flip ? q : p, v = flip ? p : q, sag = (R() - .5) * .05, l = [[u + g(), y], [(u + v) / 2, y + sag], [v + g(), y - gap * .25]];
      if (last && hyp(last[0] - l[0][0], last[1] - l[0][1]) > gap * 3) { out.push(cur); cur = []; } cur.push(...l); last = l[2];
    }
    flip ^= 1;
  }
  if (cur.length) out.push(cur); return out.map(l => spin(l, tilt));
}

/* ---------- a card held up to the wall ---------- */
// at(i, j): how open it is over a point of the sheet, 0 to 1. A straight edge first: the wall is open on the left of a to b. No card lies flat on stone, so
// the spray creeps under it a little, further in some places than others
const ruler = (a, b, lift = .004) => ({
  on(K, cx, cy) {
    const m = hyp(b[0] - a[0], b[1] - a[1]) || 1, nx = -(b[1] - a[1]) / m, ny = (b[0] - a[0]) / m, d0 = (a[0] * K + cx) * nx + (a[1] * K + cy) * ny, s = 1 / Math.max(.8, lift * K * 1.4), tx = ny, ty = -nx, t0 = (a[0] * K + cx) * tx + (a[1] * K + cy) * ty, L = m * K, k = 9 / K;
    return {at: (i, j) => { const t = i * tx + j * ty - t0; if (t < -L * .12 || t > L * 1.12) return 1; const v = (i * nx + j * ny - d0) * s + .5 + .55 * Math.sin(t * k + a[0] * 40) * Math.sin(t * k * .37); return v <= 0 ? 0 : v >= 1 ? 1 : v; }};
  }});
// closed lines filled as one, how much of each point of a w by h sheet they cover
function raster(ll, w, h, K, cx, cy) {
  const A = new Float32Array(w * h), acc = new Float32Array(w + 3), E = []; let ya = 1e9, yb = -1e9, xa = 1e9, xb = -1e9;
  for (const l of ll) for (let i = 0, n = l.length; i < n; i++) {
    const p = l[i], q = l[(i + 1) % n]; let ax = p[0] * K + cx + .5, ay = p[1] * K + cy + .5, bx = q[0] * K + cx + .5, by = q[1] * K + cy + .5, d = 1;
    if (ax < xa) xa = ax; if (ax > xb) xb = ax; if (ay < ya) ya = ay; if (ay > yb) yb = ay; if (ay === by || ay < 0 && by < 0 || ay > h && by > h) continue;
    if (ay > by) { [ax, ay, bx, by] = [bx, by, ax, ay]; d = -1; } E.push([ax, ay, by, (bx - ax) / (by - ay), d]);
  }
  const j0 = Math.max(0, Math.floor(ya)), j1 = Math.min(h - 1, Math.floor(yb)), i0 = Math.max(0, Math.floor(xa)), i1 = Math.min(w - 1, Math.floor(xb)); if (i1 < i0 || j1 < j0) return A;
  E.sort((a, b) => a[1] - b[1]); const X = [];
  for (let j = j0; j <= j1; j++) {
    let any = false;
    for (let s = 0; s < 4; s++) {
      const y = j + (s + .5) / 4; X.length = 0;
      for (const e of E) { if (e[1] > y) break; if (e[2] > y) X.push([e[0] + (y - e[1]) * e[3], e[4]]); }
      if (X.length < 2) continue; X.sort((a, b) => a[0] - b[0]); let k = 0, x0 = 0;
      for (const [x, d] of X) {
        if (!k) x0 = x; k += d; if (k || x <= x0) continue;
        const a = clamp(x0, 0, w), b = clamp(x, 0, w), p = Math.floor(a), q = Math.floor(b); any = true;
        if (p === q) acc[p] += b - a; else { acc[p] += p + 1 - a; for (let i = p + 1; i < q; i++) acc[i]++; acc[q] += b - q; }
      }
    }
    if (any) { for (let i = i0; i <= i1; i++) A[j * w + i] = Math.min(1, acc[i] * .25); acc.fill(0); }
  }
  return A;
}
function blur(A, w, h, n) { const t = new Float32Array(A.length); for (let r = 0; r < n; r++) for (const d of [1, w]) { t.set(A); for (let i = d; i < A.length - d; i++) A[i] = t[i] * .5 + (t[i - d] + t[i + d]) * .25; } return A; }
// A cut card: holes is what is cut out of it, box its own size [x0, y0, x1, y1], up: places where it stood off the wall, [x, y, how far round]
const stencil = (holes, box, up = [], turn = [0, 0, 0]) => {
  const put = l => move(spin(l, turn[2]), turn[0], turn[1]), hh = holes.map(put), q = put([[box[0], box[1]], [box[2], box[1]], [box[2], box[3]], [box[0], box[3]]]), ups = up.map(([x, y, r]) => [...put([[x, y]])[0], r]);
  return {on(K, cx, cy) {
    const m = 4, xs = q.map(p => p[0] * K + cx), ys = q.map(p => p[1] * K + cy), X = Math.floor(Math.min(...xs)) - m, Y = Math.floor(Math.min(...ys)) - m, w = Math.ceil(Math.max(...xs)) + m - X, h = Math.ceil(Math.max(...ys)) + m - Y;
    const A = raster(hh, w, h, K, cx - X, cy - Y), C = raster([q], w, h, K, cx - X, cy - Y);
    if (K > 150) blur(A, w, h, 1); const far = blur(A.slice(), w, h, Math.max(2, Math.round(9 * (K / 197) ** 2)));       // where it lifts, the spray gets in under it
    for (let j = 0, o = 0; j < h; j++) for (let i = 0; i < w; i++, o++) {
      let u = .10; for (const [a, b, r] of ups) { const d = hyp((i + X - cx) / K - a, (j + Y - cy) / K - b) / r; if (d < 1) u = Math.max(u, 1 - d * d); }
      A[o] = Math.min(1, A[o] * (1 - u * .6) + far[o] * u) * C[o] + (1 - C[o]);
    }
    return {at: (i, j) => { i -= X; j -= Y; return i < 0 || j < 0 || i >= w || j >= h ? 1 : A[j * w + i]; }};
  }};
};

/* ---------- the writer: what the hand does ---------- */
// caps, by the width of the line they leave: a skinny one 1.5 to 2.5 cm, a medium one 4 to 6, a fat one 9 to 14
const SKINNY = .02, MEDIUM = .05, FAT = .115;
class Hand {
  constructor(o) {
    this.R = rng(o.seed); this.o = o; this.dabs = []; this.styles = []; this.c = null; this.cans = 0; this.hands = [];
    // the white at the end, where the light would catch it: about every second one has any, and not always in the same spot
    const q = rng(o.seed ^ 0x2f1b77); q(); this.shine = q() < .5 ? [q() < .3 ? 1 : -1, (q() - .5) * .18, .75 + q() * .6, q() < .5] : null;
    // this hand, today: the whole of it leans a little, and bulges where it should not. The same for every colour, or nothing would meet
    const R = this.R, a = (R() - .5) * .09, p = [R() * 6, R() * 6, R() * 6, R() * 6], g = .75 + R() * .5, ca = Math.cos(a), sa = Math.sin(a);
    this.bend = l => l.map(([x, y]) => { const u = x + g * (.014 * Math.sin(y * 4.1 + p[0]) + .008 * Math.sin(y * 9.3 + p[1])), v = y + g * (.016 * Math.sin(x * 3.7 + p[2]) + .008 * Math.sin(x * 8.9 + p[3])); return [u * ca - v * sa, u * sa + v * ca]; });
  }
  // another can. hide: how well it covers what is there; pull: how much of the wet paint under it comes along
  can(c, {hide = bright(c) > 130 ? .8 : bright(c) > 70 ? .95 : 1.1, pull = .10} = {}) {
    const k = c.slice(); k.hide = hide; k.pull = pull; const q = this.dabs.at(-1); this.c = k; this.cans++;
    if (q) for (let i = 1; i <= 7; i++) this.dabs.push([q[0] * (1 - i * .03), q[1] - .02 * Math.sin(i / 7 * 3.14), .02, 0, this.styles.length, .01]);       // the one goes in the pocket, the other gets a shake
    return this;
  }
  // The can along a line (or lines). w: how wide the line is; p: pressure; v: speed, 1.6 an ordinary arm; far: how far off the wall beyond the usual hand's breadth, 0 to 3;
  // card: what is held up; err: how far off its mark the whole stroke may be; spit: the droplets a cap coughs up first; raw: exactly where it is told
  go(lines, {w = MEDIUM, p = 1, v = 1.6, far = 0, card = null, err = .006, wob = null, taper = 1, dwell = 1, ends = .5, spit = .5, raw = 0, lively = .22} = {}) {
    if (!lines.length) return this; if (!Array.isArray(lines[0][0])) lines = [lines];
    const R = this.R, sg = w / 3.2 * (1 + far), li = this.styles.length, thin = 1 / (1 + far * 1.15), i0 = this.dabs.length;
    this.styles.push({c: this.c, card, can: this.cans, mist: far > 0 ? .5 : .85 + w * 2, sg});
    for (let l of lines) {
      if (!raw) { const ex = (R() - .5) * 2 * err, ey = (R() - .5) * 2 * err; l = this.bend(l).map(([x, y]) => [x + ex, y + ey]); }
      const n0 = this.dabs.length, L = []; pace([l], {r: sg / .46, flow: 1, ci: li, speed: v, ends, wob: wob ?? .003 + w * .05, rnd: R, taper, dwell, lift: 0}, L);
      for (let i = 1; i < L.length; i++) { const a = L[i - 1], b = L[i]; if (!a[5] && hyp(a[0] - b[0], a[1] - b[1]) < sg * 1.3) { a[0] = (a[0] + b[0]) / 2; a[1] = (a[1] + b[1]) / 2; a[3] += b[3]; a[5] = 1; L.splice(i, 1); } }       // two puffs so close are one
      const last = this.dabs.at(-1);
      if (last && L.length) { const d = hyp(L[0][0] - last[0], L[0][1] - last[1]), n = Math.min(5, Math.floor(d / .16)); for (let i = 1; i <= n; i++) this.dabs.push([last[0] + (L[0][0] - last[0]) * i / (n + 1), last[1] + (L[0][1] - last[1]) * i / (n + 1), .02, 0, li, sg]); }
      // no arm keeps one speed: the line swells where it lingers and thins where it hurries
      const a = R() * 6, b = R() * 6, f1 = 2.2 + R() * 1.6, f2 = 6 + R() * 3; let s = 0;
      L.forEach((d, i) => { if (i) s += hyp(d[0] - L[i - 1][0], d[1] - L[i - 1][1]); const k = 1 + lively * (.65 * Math.sin(s * f1 + a) + .35 * Math.sin(s * f2 + b)); this.dabs.push([d[0], d[1], .02, .52 * d[3] * p * thin * k, li, d[2] * .46 * (1 + (k - 1) * .5)]); });
      if (spit && L.length) { const d = this.dabs[Math.min(this.dabs.length - 1, n0 + 6)]; if (d) d[6] = spit; }
    }
    return this;
  }
  // what fn lays is steered by the thumb (hand.js), v metres a second; echo: laid by itself, but it goes with the steered line it lies along
  hand(v, fn, echo = 0) { const i0 = this.dabs.length; fn(); this.hands.push({i0, i1: this.dabs.length, v, echo}); return this; }
  // a loose mist from well back: no edge to it at all
  mist(lines, {w = .16, p = .5, v = 3, ...k} = {}) { return this.go(lines, {w: w / 2, far: 1, p, v, err: .02, spit: 0, dwell: 0, ends: .9, lively: .35, ...k}); }
  // the can held still for a moment: a dot, and what runs from it
  dot(at, {w = MEDIUM, p = 1, n = 5, ...k} = {}) { return this.go(at.map(q => [q, [q[0] + .004, q[1]]]), {w, p, dwell: n, spit: .3, ...k}); }
  // How far down a run of length L from c can still be seen when all the cans are done. Where another coat goes over it for more than a thin line's breadth, or
  // over its end, it stops: no bead is left on the far side with nothing above it
  bare(c, L) {
    const st = .01, n = Math.ceil(L / st) + 1, cov = new Float32Array(n), D = this.dabs, can = this.styles[D[c.n][4]].can;
    for (let i = c.n + 1; i < D.length; i++) {
      const d = D[i], q = this.styles[d[4]]; if (!(d[3] > 0) || q.can === can) continue; const s = d[5], u = d[0] - c.x, r = s * 2.4; if (Math.abs(u) > r) continue;
      const v = c.y - d[1], a = Math.max(0, Math.ceil((v - r) / st)), b = Math.min(n - 1, Math.floor((v + r) / st)), k = 1 / (2 * s * s), p = d[3] * (q.c.hide || 1) * Math.exp(-u * u * k);
      for (let j = a; j <= b; j++) cov[j] += p * Math.exp(-((j * st - v) ** 2) * k);
    }
    for (let j = 0; j < n; j++) if (cov[j] > .4) { let e = j; while (e < n && cov[e] > .4) e++; if (e - j > 5 || e > n - 5 || !j) return j * st < .09 ? 0 : j * st - .025; j = e; }
    return L;
  }
  // Where it has gone on too thick it runs: how much paint of one can lies on each bit of wall is added up, dab by dab, and what the wall will not hold goes down it
  end({w, h, guide, most = 9, hold = 1.5, z = 1, apart = .034}) {
    const G = .015, nx = Math.ceil(w / G) + 40, ny = Math.ceil(h / G) + 40, F = new Float32Array(nx * ny), S = new Int32Array(nx * ny), at = new Map(), D = this.dabs, R = rng(this.o.seed ^ 0x3c6ef35);
    D.forEach((d, n) => {
      const st = this.styles[d[4]]; if (!(d[3] > 0) || st.card) return; const s = d[5], r = Math.max(G * .8, s * 1.6), u = d[0] / G + nx / 2, v = d[1] / G + ny / 2, q = r / G, k = 1 / (2 * s * s + G * G * .5);
      for (let j = Math.max(0, Math.ceil(v - q)); j <= Math.min(ny - 1, v + q); j++) for (let i = Math.max(0, Math.ceil(u - q)); i <= Math.min(nx - 1, u + q); i++) {
        const o = j * nx + i; if (S[o] !== st.can) { S[o] = st.can; F[o] *= .18; } F[o] += d[3] * Math.exp(-((i - u) ** 2 + (j - v) ** 2) * G * G * k) * (s < .0075 ? .72 : 1);
        if (F[o] > hold) { const c = at.get(o); if (c) { c.f = F[o]; } else at.set(o, {x: (i - nx / 2) * G, y: (j - ny / 2) * G, n, f: F[o], c: st.c, s}); }
      }
    });
    const runs = []; for (const c of [...at.values()].map(c => ({...c, q: (c.f - hold) * (.35 + R())})).sort((a, b) => b.q - a.q)) {
      if (runs.length >= most) break; if (runs.some(r => Math.abs(r.x - c.x) < apart && Math.abs(r.y - c.y) < .3)) continue;
      const m = clamp(c.q * .9, 0, 1), L = this.bare(c, .035 + (.05 + .36 * R() ** 1.6) * (.35 + .65 * m)); if (L < .03) continue; runs.push({i: Math.min(D.length - 1, c.n + 4), x: c.x + (R() - .5) * G, y: c.y - c.s * .5, L, w: .0075 + .0065 * R() ** 2 + (c.s > .02 ? .002 : 0), c: c.c, ph: R() * 9, jig: .35 + R() * 1.1});
    }
    const g = (guide || []).map(l => this.bend(l)); this.runs = runs;
    return {w, h, z, beat: 5.3 / D.length, hands: this.hands, dabs: D, styles: this.styles, runs, guide: g.map(l => l.map(([x, y]) => [x * z, y * z]))};
  }
}

/* ---------- what more than one of them has ---------- */
// The heart as a hand would draw it round: two strokes, each from the dip, over its lobe and down past the point. They miss each other a little at both ends
function outline(H, h, {w = MEDIUM, p = 1, d = 0, gap = .012, past = .075, ends = .72, ...k} = {}) {
  const l = d ? inner(h, d) : h, e = l.at(-1), q = l.at(-4), u = e[0] - q[0], v = e[1] - q[1], m = hyp(u, v) || 1, t = R => (past * (.5 + R() * .8)) / m;
  const one = [...l.slice(1), [e[0] + u * t(H.R), e[1] + v * t(H.R)]], two = [[l[0][0] + gap, l[0][1] + gap * 2], ...l.slice(1, -1 - Math.floor(H.R() * 2))];
  return H.go(mirror(one), {w, p, ends, err: .008, spit: 1, lively: .4, ...k}).go(two, {w, p, ends, err: .008, lively: .4, ...k});
}
// which way the arm goes to and fro: some fill downhill to the left, some to the right, some nearly level and some steep
const lean = R => (R() < .5 ? -1 : 1) * (.06 + R() ** 1.3 * .95);
// the heart filled: cut in round the edge with a medium cap, then over it with a fat one
const fill = (H, h, {w = FAT, p = .72, gap = .088, in: d = .042, tilt = null} = {}) => H.go([h, mirror(h)].map(l => inner(l, d)), {w: .06, p: .8, v: 2.2, err: .005}).go(scrub(whole(h), gap, d + .035, tilt ?? lean(H.R), H.R), {w, p, v: 2.3, ends: .7, wob: .012});
// on past the end of a line, the way it was going
const away = (l, d = .06) => { const e = l.at(-1), q = l.at(-4), u = e[0] - q[0], v = e[1] - q[1], m = hyp(u, v) || 1; return [...l, [e[0] + u / m * d, e[1] + v / m * d]]; };

/* ---------- the hearts: one lad, one or two cans, not long to do it ---------- */
// The filling as it comes out when nobody is taking care: to and fro with a fat cap, the wall showing between the passes, thicker where he lingered
function rough(H, h, c, {gap = .115, w = .115, p = .66, d = .02} = {}) {
  const R = H.R, all = whole(h), t = lean(R);
  H.can(c); H.go([inner(h, .03), inner(mirror(h), .03)], {w: .075, p: .75, v: 2, err: .012, wob: .012, spit: 1, lively: .5}).go(scrub(all, gap, d + .03, t, R), {w, p, v: 2.3, ends: .8, wob: .02, lively: .55, spit: .8});
  // and a few loose ones over the thin bits, never all of them
  const again = scrub(all, gap * 1.9, .12, t + .5 + R() * .4, R); H.go(again.filter(() => R() < .7), {w: w * .9, p: p * .55, far: .3, v: 2.6, wob: .02, lively: .6, spit: .3}); return H;
}
// round it in two pulls, each from the dip down to the point. One goes past, the other stops where it meets it, or a bit before
function twice(H, h, w, k = {}) {
  const R = H.R, e = h.at(-1), q = h.at(-4), u = e[0] - q[0], v = e[1] - q[1], m = hyp(u, v) || 1, t = (.04 + R() * .09) / m, one = [...h.slice(1), [e[0] + u * t, e[1] + v * t]], two = [[h[0][0] + (R() - .3) * .05, h[0][1] + .02 + R() * .04], ...h.slice(1, R() < .3 ? -3 : undefined)], left = R() < .5;
  return H.hand(1.7, () => H.go([left ? mirror(one) : one, left ? two : mirror(two)], {w, p: 1.02, v: 1.8, ends: .85, wob: .008, lively: .45, spit: 1, ...k}));
}
const HALF = (R, k = .68) => half(k * (.97 + R() * .06), {dip: .46 + R() * .1, side: .34 + R() * .12, f: 40 + R() * 8});
function heart1(o, inC, edgeC, {w = .062, hard = 0} = {}) {
  const H = new Hand(o), h = HALF(H.R); rough(H, h, inC, hard ? {gap: .10, p: .74} : {});
  H.can(edgeC, bright(edgeC) > 130 ? {hide: 1.15, pull: .03} : {hide: 1.2, pull: .02}); twice(H, h, w, {err: .012});
  // round once more where the first line came out thin: not all the way
  const q = H.R() < .5 ? h : mirror(h), a = Math.floor(q.length * H.R() * .4); H.go(beside(q, .012).slice(a, a + Math.floor(q.length * .5)), {w: w * .8, p: .8, v: 2.4, err: .01, lively: .5, spit: .4});
  return H.end({w: 1.72, h: 1.62, z: o.z, guide: [h, mirror(h)], most: 6, hold: 1.4, apart: .075});
}
const edged = o => heart1(o, DEEP, WHITE), pale = o => heart1(o, WHITE, DEEP, {hard: 1}), black = o => heart1(o, DEEP, INK, {w: .07});
// no filling: twice round in one colour and away
function line(o) {
  const H = new Hand(o), R = H.R, h = HALF(R), c = o.own;
  H.can(c); twice(H, h, .075, {err: .012}); const g = HALF(R, .665); H.go([mirror(g).slice(1), g.slice(2, -2 - Math.floor(R() * 8))], {w: .06, p: .8, v: 2.8, err: .03, wob: .012, lively: .5, spit: .6, ends: .8});
  return H.end({w: 1.72, h: 1.62, z: o.z, guide: [h, mirror(h)], most: 6, hold: 1.4, apart: .075});
}

/* ---------- the words ---------- */
// Capitals by hand: each its own height, a bit up or down, a bit squint. rows: [[word, h]...] from the top. Gives a list of letters, each with its strokes
function capitals(R, rows, r, {wide = 1.74, air = .4} = {}) {
  const out = []; let H9 = 0; for (const [, h] of rows) H9 += h; H9 += (rows.length - 1) * r * 1.9; let y = H9 / 2;
  for (const [word, h, at = 0] of rows) {
    const L = []; let x = 0;
    for (const ch of word) {
      const hi = h * (.84 + R() * .3), g = write(ch, {h: hi}), q = (ch === 'I' || ch === '1' ? .85 : ch === '4' ? 1.05 : .76) * (.9 + R() * .2), w = g.w * q, t = (R() - .5) * .20, dy = (R() - .5) * h * .16;
      L.push(g.strokes.map(s => spin((s.length > 1 && s.length < 7 ? even(s, .05) : s).map(([a, b]) => [a * q + b * .06, b]), t).map(([a, b]) => [x + r + w / 2 + a, y - h / 2 + b + dy]))); x += w + r * (1.7 + air * (.6 + R() * .8));
    }
    const k = Math.min(1, wide / x); out.push(...L.map(l => l.map(s => s.map(([a, b]) => [(a - x / 2) * k + at, b])))); y -= h + r * 1.9;
  }
  const t = (R() - .35) * .08; return out.map(l => l.map(s => spin(s, t)));
}
// how he ends it: a slash under it, or nothing
const slash = (R, w, y) => { const s = R() < .5 ? 1 : -1; return [[-w * s, y - .01], [-w * .2 * s, y + .015 - R() * .03], [w * .75 * s, y + .02], [w * (1 + R() * .1) * s, y + .05]]; };
// in: the letters' colour, edge: the line round them (none: one can and that is it), r: half a letter's stroke
function word(o, rows, {fill: F, edge = null, r = .05, w = 2.0, h = 1.06, under = .5, wide, air}) {
  const H = new Hand(o), R = H.R, L = capitals(R, rows, r, {wide, air}), S = L.flat(), pale9 = bright(F) > 130;
  H.can(F, pale9 ? {hide: 1, pull: .05} : {});
  // a letter at a time, some of them thin where the can wanted shaking
  const lay = () => { for (const l of L) { const dry = R() < .28; H.go(l, {w: r * 2.1, p: dry ? .5 : .85 + R() * .3, v: 1.9 + R() * .7, err: .008, wob: .009, lively: .45, ends: .7, spit: .8}); } };
  if (edge) {
    // (it is the letters you steer; going round them he does by himself)
    H.hand(2.1, lay); H.go(S.filter(() => R() < .55), {w: r * 1.5, p: .5, v: 2.6, err: .012, spit: .2, lively: .5});
    H.can(edge, bright(edge) > 130 ? {hide: 1.2, pull: .02} : {hide: 1.2, pull: .02});
    const loops = L.flatMap(l => fat(l, r * 1.12, .016).outline).filter(l => long(l) > .12).map(l => { const m = even(l, .022), a = Math.floor(R() * m.length), n = m.length + 1 - Math.floor(R() < .4 ? R() * m.length * .16 : 0); return [...m.slice(a), ...m.slice(1, a + 1)].slice(0, n); });
    H.go(loops, {w: edge === WHITE ? .022 : .027, p: .95, v: 2, err: .012, wob: .008, ends: .75, lively: .5, spit: .6});
  } else H.hand(1.8, lay);
  if (R() < under) { const y = Math.min(...S.flat().map(p => p[1])) - r - .085; H.go(slash(R, Math.max(...S.flat().map(p => p[0])) * .9, y), {w: edge ? .045 : r * 1.6, p: 1, v: 2.8, err: .01, taper: .6, lively: .4, spit: 1}); }
  return H.end({w, h, z: o.z, guide: S, most: 7, hold: 1.35, apart: .06});
}
const jambos = o => word(o, [['JAMBOS', .50]], {fill: DEEP, edge: WHITE, r: .056});
const gorgie = o => word(o, [['GORGIE', .50]], {fill: WHITE, edge: DEEP, r: .054});
const hearts = o => word(o, [['HEARTS', .50]], {fill: DEEP, edge: INK});
const boys = o => word(o, [['GORGIE', .36], ['BOYS', .40, .04]], {fill: DEEP, edge: WHITE, r: .050, h: 1.24, wide: 1.8, under: 0});
const hmfc = o => word(o, [['HMFC', .56]], {fill: o.own, r: .042, under: 1, wide: 1.6, air: 1.6});
const year = o => word(o, [['1874', .50]], {fill: WHITE, edge: INK, r: .052, under: .2, wide: 1.5});
// A bar scarf, flat along the wall: maroon and white blocks, a rough edge, the tassels flicked down at both ends
function scarf(o) {
  const H = new Hand(o), R = H.R, W = .86, T = .15, n = 7, sag = x => -.035 * Math.cos(x * 1.6) + .02, st = W * 2 / n, bar = i => -W + st * i;
  const block = i => { const a = bar(i) + .035, b = bar(i + 1) - .035, l = []; let f = R() < .5; for (let y = T - .04; y > -T + .02; y -= .062 * (.8 + R() * .4)) { const p = [a + (R() - .5) * .03, y + sag(a)], q = [b + (R() - .5) * .03, y + sag(b)]; l.push(...(f ? [p, q] : [q, p])); f = !f; } return l; };
  H.can(WHITE, {hide: 1, pull: .05}); H.go([1, 3, 5].map(block), {w: .085, p: .85, v: 2.3, wob: .01, lively: .5, spit: .8});
  H.can(DEEP); H.go([0, 2, 4, 6].map(block), {w: .09, p: .85, v: 2.2, wob: .01, lively: .5, spit: .8});
  const top = [], low = []; for (let x = -W; x <= W + .01; x += .08) { top.push([x, T + sag(x)]); low.push([x, -T + sag(x)]); }
  H.can(INK, {hide: 1.2, pull: .02}); H.hand(1.9, () => H.go([[...top, ...low.slice().reverse(), top[0], top[1]]], {w: .04, p: 1, v: 2, err: .008, wob: .006, lively: .4, spit: .6}));
  H.go([1, 2, 3, 4, 5, 6].map(i => [[bar(i), T - .01 + sag(bar(i))], [bar(i) + (R() - .5) * .02, -T + .01 + sag(bar(i))]]), {w: .03, p: .9, v: 2.4, err: .006, spit: .2});
  // tassels
  for (const s of [-1, 1]) H.go(Array.from({length: 6}, (_, i) => { const y = T - .03 - i * (T * 2 - .06) / 5; return [[s * W, y + sag(W)], [s * (W + .07 + R() * .03), y + sag(W) - .015 - R() * .03]]; }), {w: .026, p: 1, v: 2.6, err: .004, taper: .7, spit: .1});
  return H.end({w: 2.05, h: .62, z: o.z, guide: [[...top, ...low.slice().reverse(), top[0]], ...[1, 2, 3, 4, 5, 6].map(i => [[bar(i), T + sag(bar(i))], [bar(i), -T + sag(bar(i))]])], most: 7, hold: 1.3});
}

/* ---------- all of them ---------- */
const DRAW = {edged, line, pale, black, jambos, gorgie, hearts, boys, hmfc, year, scarf};
// name, and {seed, own: the colour in the can, has: the bought ones as letters (w g s p), turn: how many of these there have been, z: how large, 1 as drawn}
export const art = (name, o) => DRAW[name](o);

/* ---------- on to a sheet ---------- */
// Dab i of a on sheet p, whose points are K to the metre, the middle of the work at cx, cy. hold: the cards as they lie over this sheet, one kept at a time. ax, ay: how far astray, in points
export function dab(p, a, i, K, cx, cy, seed, hold, ax = 0, ay = 0) {
  const d = a.dabs[i]; K *= a.z; if (!(d[3] > 0)) return;
  const st = a.styles[d[4]], X = cx + d[0] * K + ax, Y = cy + d[1] * K + ay, S = d[5] * K; let card = null;
  if (st.card) { if (hold.of !== st.card) { hold.of = st.card; hold.is = st.card.on(K, cx, cy); } card = hold.is; }
  p.puff(X, Y, S, d[3], st.c, seed + i * 613, cx, cy, card);
  // what misses: a wide haze round every puff, half as often and twice as much, and a few droplets that fly further
  if (st.mist && i % 2 === 0) p.puff(X, Y, S * 2.3 + .008 * K, d[3] * .065 * st.mist, st.c, seed + i * 977 + 5, cx, cy, card, 1.5);
  const R = rng(seed * 31 + i * 7919), n = d[6] ? 3 + Math.floor(R() * 9 * d[6]) : R() < .3 * st.mist ? 1 : 0;
  for (let k = 0; k < n; k++) { const t = R() * TAU, r = S * (1.5 + (d[6] ? 4 : 3) * R() * R()) + .01 * K * R(), q = R(), x = X + Math.cos(t) * r, y = Y + Math.sin(t) * r; if (card && card.at(Math.round(x), Math.round(y)) < .5) continue; p.fleck(x, y, (.0006 + .0042 * q ** 5) * K, .25 + .5 * R(), st.c); }
}
// a small picture of it on a wee sheet p of n by n points, w metres across: four bytes a point, top row first. A few thousandths of a second at a time (ms): null
// until it is done. p.i: how far it has got
export function small(p, a, w, ms) {
  const n = p.n, K = n / w, hold = p.hold ||= {}, t0 = performance.now(), from = p.i | 0;
  for (let i = from; i < a.dabs.length; i++) {
    if (!(i & 15) && i > from && performance.now() - t0 > ms) { p.i = i; return null; }
    dab(p, a, i, K, n / 2, n / 2, 7, hold); for (const r of a.runs) if (r.i === i) for (let s = 0; s < r.L; s += .008) p.puff(n / 2 + r.x * K, n / 2 + (r.y - s) * K, .0045 * K, .5, r.c, i, 0, 0, null, .2); }
  const d = new Uint8ClampedArray(n * n * 4);
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const q = (n - 1 - j) * n + i, o = (j * n + i) * 4; for (let k = 0; k < 3; k++) d[o + k] = p.col[q * 3 + k]; const v = p.cov[q]; d[o + 3] = 255 * v * v * (3 - 2 * v); }
  return d;
}
export const reach = (a, d) => (d[5] * 6.6 + .03) * a.z;
