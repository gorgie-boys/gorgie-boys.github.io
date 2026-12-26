// The hand on the can. While a heart is going up you can steer: slide the thumb that holds the button (or the mouse, or the right stick) the way the line goes,
// and the can goes that way. Where you miss, the paint goes where you sent it. Do nothing and the can finds its own way, as it always did, and that pays least.
// No game imports: a line to follow, a thumb, and what comes of it. Metres on the wall, x to the right, y up.
const hyp = Math.hypot, REACH = .11, GIVE = .40, BACK = 3.1, MOST = .20, LEAD = .10;      // REACH: how far the thumb goes for a full push, in the radians a look would turn
const smooth = v => v * v * (3 - 2 * v), clamp = (v, a, b) => v < a ? a : v > b ? b : v;

// marks: how good each bit of the line was, from how far off the can was and whether the thumb was going the right way
export const markOf = (off, tol, turn) => { const a = Math.max(0, off / tol - .15), m = 1 / (1 + (a / 1.45) ** 1.9); return m * (.62 + .38 * clamp((turn + .2) / 1.08, 0, 1)); };

// legs: the lines that are steered, one after another, each {p: [[x, y]...], t0, t1: seconds, v: metres a second}. keep: how many places along them are written down
export class Hand {
  constructor(legs, keep = 64) {
    this.legs = legs; this.keep = keep; this.k = [0, 0]; this.e = [0, 0]; this.sum = this.len = this.used = 0; this.was = null; this.on = -1; this.clean = 0; this.mark = 0;
    let L = 0; for (const l of legs) { l.d = [0]; for (let i = 1; i < l.p.length; i++) l.d.push(l.d[i - 1] + hyp(l.p[i][0] - l.p[i - 1][0], l.p[i][1] - l.p[i - 1][1])); l.L = l.d.at(-1) || .01; l.at0 = L; L += l.L; l.s = l.n = 0; }
    this.L = L || 1; this.log = [];
  }
  // the thumb has moved: the push goes with it, and trails behind it once it is out at full reach, so that rolling the thumb round turns the push round
  push(x, y) { const k = this.k; k[0] += x / REACH; k[1] += y / REACH; const l = hyp(...k); if (l > 1) { k[0] /= l; k[1] /= l; } this.moved = 1; }
  leg(t) { return this.legs.findIndex(l => t >= l.t0 && t < l.t1); }
  spot(l, t) { const s = clamp((t - l.t0) / (l.t1 - l.t0), 0, 1) * l.L, d = l.d; let a = 0, b = d.length - 1; while (b - a > 1) { const m = a + b >> 1; if (d[m] <= s) a = m; else b = m; } const f = clamp((s - d[a]) / (d[b] - d[a] || 1), 0, 1); return [l.p[a][0] + (l.p[b][0] - l.p[a][0]) * f, l.p[a][1] + (l.p[b][1] - l.p[a][1]) * f]; }
  // which way the line goes just now, seen a little way ahead and a little behind
  way(l, t) { const a = this.spot(l, t - LEAD * .55), b = this.spot(l, t + LEAD), u = b[0] - a[0], v = b[1] - a[1], m = hyp(u, v) || 1; return [u / m, v / m]; }
  // dt on, at time t of the work. Leaves in e how far off its line the can is
  step(t, dt) {
    const i = this.leg(t), e = this.e, k = this.k, back = Math.exp(-dt * (i < 0 ? 9 : BACK));
    if (i !== this.on) { const l = this.legs[this.on]; if (l && l.n > 0) { l.m = l.s / l.n; this.last = l; } this.on = i; }
    if (i < 0) { e[0] *= back; e[1] *= back; return e; }
    const l = this.legs[i], w = this.way(l, t), m = hyp(...k), tol = .042 * l.v; let turn = 0, hand = 0;
    if (m > .35) { hand = 1; turn = (k[0] * w[0] + k[1] * w[1]) / m; const g = l.v * GIVE * dt * Math.min(1, (t - l.t0) / .14); e[0] += (k[0] / m - w[0]) * g; e[1] += (k[1] / m - w[1]) * g; this.used += dt; }
    e[0] *= back; e[1] *= back; const o = hyp(...e), M = MOST * Math.min(1, l.v / 2); if (o > M) { e[0] *= M / o; e[1] *= M / o; }
    this.now = hand ? markOf(Math.min(o, M), tol, turn) : .55; l.s += this.now * dt; l.n += dt; this.sum += this.now * dt; this.len += dt;
    this.log.push([(l.at0 + l.L * clamp((t - l.t0) / (l.t1 - l.t0), 0, 1)) / this.L, e[0], e[1]]);
    return e;
  }
  // was it steered at all? A thumb that slipped for a moment is not a hand
  get steered() { return this.used > this.len * .3; }
  score() { return this.steered ? clamp(Math.round(this.sum / (this.len || 1) * 103), 20, 100) : 0; }
  // what is written down, half centimetres at even places along the way, or nothing when it was held
  notes() {
    const g = this.log, o = []; if (!(this.used > .15) || !g.length) return undefined;
    for (let i = 0, j = 0; i < this.keep; i++) { const f = (i + .5) / this.keep; while (j < g.length - 1 && g[j][0] < f) j++; const b = g[j], a = g[Math.max(0, j - 1)], k = clamp((f - a[0]) / (b[0] - a[0] || 1), 0, 1); o.push(Math.round((a[1] + (b[1] - a[1]) * k) * 200), Math.round((a[2] + (b[2] - a[2]) * k) * 200)); }
    return o;
  }
}
// how far off the line it was f of the way along everything that was steered, from the notes
export function offAt(n, f, o = [0, 0]) { if (!n || n.length < 4) { o[0] = o[1] = 0; return o; } const m = n.length >> 1, x = clamp(f * m - .5, 0, m - 1), a = Math.floor(x), b = Math.min(m - 1, a + 1), k = x - a; o[0] = (n[a * 2] * (1 - k) + n[b * 2] * k) / 200; o[1] = (n[a * 2 + 1] * (1 - k) + n[b * 2 + 1] * k) / 200; return o; }
// The clock of a design: on, its dabs on the wall [x, y, across, how much...]; hands, which of them are steered. When each dab is due (tt, seconds), the lines to
// follow (legs), and for each dab how far along them it lies (fr, -1 where nobody steers). What is not steered goes by quickly, so that the time is spent where
// your thumb is; before each line there is a moment to see where it goes
export function clock(on, hands = []) {
  const n = on.length, tt = new Float32Array(n + 1), fr = new Float32Array(n).fill(-1), legs = [], at = new Int16Array(n).fill(-1), first = new Set();
  for (const h of hands) {
    if (h.echo) continue; let f = 1;
    for (let i = h.i0; i < h.i1;) {
      while (i < h.i1 && !(on[i][3] > 0)) i++; const a = i; let L = 0; while (i < h.i1 && on[i][3] > 0) { if (i > a) L += hyp(on[i][0] - on[i - 1][0], on[i][1] - on[i - 1][1]); i++; }
      if (L < .1) continue; if (f) first.add(legs.length); f = 0; for (let j = a; j < i; j++) at[j] = legs.length; legs.push({a, b: i, v: h.v, L, p: on.slice(a, i).map(q => [q[0], q[1]])});
    }
  }
  let rest = 0; for (let i = 0; i < n; i++) if (at[i] < 0) rest++; const dt = clamp(rest / 560, 1.4, 3.2) / (rest || 1);
  let t = 0, all = 0; for (const l of legs) all += l.L; let done = 0;
  for (let i = 0; i < n; i++) {
    tt[i] = t; const j = at[i]; if (j < 0) { t += dt; continue; }
    const l = legs[j]; if (i === l.a) { t += first.has(j) ? .32 : .14; tt[i] = l.t0 = t; l.d9 = 0; }
    fr[i] = (done + l.d9) / all; const s = i + 1 < l.b ? hyp(on[i + 1][0] - on[i][0], on[i + 1][1] - on[i][1]) : 0; l.d9 += s; t += s / l.v; if (i + 1 === l.b) { l.t1 = Math.max(t, l.t0 + .05); t = l.t1; done += l.L; }
  }
  tt[n] = t;
  for (const h of hands) if (h.echo) { const l = []; for (let j = 0; j < h.i0; j++) if (fr[j] >= 0) l.push(j); if (l.length) for (let i = h.i0; i < h.i1; i++) if (on[i][3] > 0) { let b = l[0], m = 1e9; for (const j of l) { const d = (on[j][0] - on[i][0]) ** 2 + (on[j][1] - on[i][1]) ** 2; if (d < m) { m = d; b = j; } } fr[i] = fr[b]; } }
  return {tt, fr, legs, T: t};
}
export const due = (tt, t) => { let a = 0, b = tt.length - 1; while (a < b) { const m = a + b + 1 >> 1; if (tt[m] <= t) a = m; else b = m - 1; } return a; };
