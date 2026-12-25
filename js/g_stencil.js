// Kinds of graffiti for designs.js: the stencils, bought in the Kit. A cut card held on the wall and two passes of the can across it: 1874, a heart with
// wings, and the cat Jambo sitting proud. Paint lands where the card is cut, creeps a hair under the edges, and hazes past the card's outer edge.
import {register, sheetsAt, px, sheetInfo} from './designs.js';
import {rng} from './strokefont.js';
import {SV} from './save.js';

/* ---------- the cards, cut in code: metres from the middle of the card, x to the right, y up ---------- */
const line = (n, f) => Array.from({length: n + 1}, (_, i) => f(i / n));
const arc = (cx, cy, rx, ry, a0, a1, n = 9) =>
  line(n, t => { const a = (a0 + (a1 - a0) * t) * Math.PI / 180; return [cx + rx * Math.cos(a), cy + ry * Math.sin(a)]; });
const bow = (a, c, b, n = 8) =>
  line(n, t => { const u = 1 - t; return [0, 1].map(j => u * u * a[j] + 2 * u * t * c[j] + t * t * b[j]); });
// a smooth line through the points; a third number marks a sharp corner. round: it closes on itself
function smooth(p, round, n = 7) {
  const N = p.length, o = [], at = i => round ? p[(i + N) % N] : p[Math.max(0, Math.min(N - 1, i))];
  for (let i = 0; i < (round ? N : N - 1); i++) {
    const b = at(i), c = at(i + 1), a = b[2] ? b : at(i - 1), d = c[2] ? c : at(i + 2);
    for (let k = 0; k < n; k++) {
      const t = k / n, t2 = t * t, t3 = t2 * t;
      o.push([0, 1].map(j => .5 * (2 * b[j] + (c[j] - a[j]) * t
        + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t2 + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t3)));
    }
  }
  if (!round) o.push(p[N - 1].slice(0, 2));
  return o;
}
// a strip along a line, as wide each side as w(t) says, t from 0 to 1
function strip(l, w) {
  const a = [], b = [], n = l.length - 1;
  l.forEach(([x, y], i) => {
    const p = l[Math.max(0, i - 1)], q = l[Math.min(n, i + 1)], dx = q[0] - p[0], dy = q[1] - p[1], m = Math.hypot(dx, dy) || 1, r = w(i / n);
    a.push([x - dy / m * r, y + dx / m * r]); b.push([x + dy / m * r, y - dx / m * r]);
  });
  return a.concat(b.reverse());
}
const move = (s, k, x, y) => s.map(p => p.map(([a, b]) => [a * k + x, b * k + y]));
const flip = s => s.map(p => p.map(([a, b]) => [-a, b]));

// 1874: narrow figures one high. Where a figure has an inside, a bridge of card has to hold it. The 8 has one at the top and one at the
// bottom and none through its waist: with a gap from top to bottom it read as a 0 from over the street
function year() {
  const g = .028, l8 = [
    ...arc(-g, .81, .168, .19, 90, 180), ...bow([-.196, .67], [-.196, .575], [-.146, .53], 6), ...bow([-.146, .53], [-.212, .485], [-.212, .37], 6),
    ...arc(-g, .2, .184, .2, 180, 270), ...arc(-g, .2, .05, .07, 270, 180, 5), ...arc(0, .37, .078, .085, 180, 90, 7)],
    u8 = [...arc(0, .672, .066, .07, 270, 180, 7), ...arc(-g, .81, .038, .062, 180, 90, 5)], r8 = l => flip([l])[0].reverse();
  const fig = {
    1: [.25, [[[.25, 1], [.125, 1], [0, .86], [0, .7], [.1, .775], [.1, .415], [.25, .415]],
      [[.1, .415 - g * 2], [.25, .415 - g * 2], [.25, 0], [.1, 0]]]],
    8: [.424, move([[...l8, ...r8(l8), ...r8(u8), ...u8]], 1, .212, 0)],
    7: [.4, [[[0, 1], [.4, 1], [.4, .865], [0, .865]],
      [...bow([.4, .809], [.268, .46], [.255, 0]), ...bow([.1, 0], [.115, .42], [.236, .809])]]],
    4: [.47, [[[.27, 1], [.42, 1], [.42, .325], [.47, .325], [.47, .195], [.42, .195], [.42, 0], [.27, 0]],
      [[.214, .859], [0, .325], [0, .195], [.214, .195], [.214, .325], [.13, .325], [.214, .571]]]],
  };
  const out = []; let x = 0;
  for (const [d, gap] of [[1, .085], [8, .08], [7, .035], [4, 0]]) { out.push(...move(fig[d][1], 1, x, -.5)); x += fig[d][0] + gap; }
  return {card: [.9, .62], open: move(out, .47, -x * .235, 0), shut: []};
}

// a heart with two wings: every feather a cut of its own
function winged() {
  const heart = line(72, t => {
    const a = t * Math.PI * 2;
    return [.128 * Math.sin(a) ** 3, .0092 * (13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a)) - .012];
  });
  // the edges of the feathers from the top down: from the root, by way of, to the end. A feather lies between two of them, less the bridge
  const e = [
    [[14.6, 9], [20, 23.5], [43, 23]], [[15.4, 4], [22, 16.6], [39.4, 15.6]], [[14.8, -1], [21.5, 9.6], [35.2, 8.6]],
    [[13, -6.2], [19, 2.8], [30, 2]], [[11.4, -10.4], [16.4, -5.4], [24, -4.4]]];
  const wing = e.slice(0, 4).map(([r, c, t], k) => {
    const [r2, c2, t2] = e[k + 1].map(([x, y]) => [x - .5, y + 1.7]), low = bow(r2, c2, t2, 16);
    return [...bow(r, c, t, 16), ...bow(t, [t[0] + 2.6, t[1] - 4.6], t2, 8).slice(1), ...low.reverse().slice(1)];
  });
  const r = move(wing, .0092, 0, 0);
  return {card: [.9, .54], open: [heart, ...r, ...flip(r)].map(p => p.map(([x, y]) => [x, y - .02])), shut: []};
}

// Jambo, sitting proud: chin up, chest out, tail laid round the feet. In centimetres from the floor; the bare lines are the bridges
function jambo() {
  const body = smooth([
    [-11.8, 74.6, 1], [-12.6, 82.6, 1], [-7, 77.6, 1], [-2, 84.4, 1], [2, 74.5], [3.6, 68], [4.2, 61.5],
    [8.4, 53.5], [14.8, 45], [20.6, 34], [24.6, 22], [25.4, 12], [21, 5.2, 1], [18, 3.8, 1],
    [-17, 3.8, 1], [-20.6, 4.6], [-20.6, 7.6], [-16.8, 9.6], [-15.2, 17], [-15.6, 26], [-18.2, 35], [-19.2, 43],
    [-17, 50], [-13, 54.6], [-11.9, 57.4], [-13.8, 59.5], [-16.8, 60.2], [-18.5, 61.2], [-18.9, 62.6], [-19.6, 63.4],
    [-20.7, 64.6], [-20.4, 66.3, 1], [-18, 68.2], [-15.8, 70.9]], 1);
  const tail = strip(smooth([[20.8, 20], [24.9, 9.4], [21.6, 1.2], [12, -1.6], [-2, -2.2], [-15, -1.8], [-24.4, .4], [-28.8, 6.2]], 0, 8),
    t => t > .88 ? 2.5 * Math.sqrt(Math.max(0, 1 - ((t - .88) / .12) ** 2)) : 3 - .5 * t);
  const slit = (p, a, b) => strip(smooth(p, 0, 7), t => a + (b - a) * t);
  return {card: [.72, .9], open: move([body, tail], .0088, .005, -.352), shut: move([
    slit([[-2, 2], [-3.4, 10], [-1.4, 19], [5, 26], [13, 27.4], [18.6, 24]], 1.15, .25),   // the haunch
    slit([[-9.6, 2], [-9.2, 12], [-8, 23], [-8.8, 32]], 1.05, .25),                        // the front leg
    slit([[-16.6, 54.2], [-9, 51.6], [-2, 53.6], [6.4, 58.6]], 1, 1),                      // the collar
    // the eye: small and round, the pupil hanging from the lid. A loose piece of card laid on by hand, so that no bridge crosses the face
    [...arc(-12.6, 67.2, 2, 1.85, 116, 424, 24), ...arc(-12.65, 67.65, .68, .95, 420, 120, 12)],
    slit([[-6.9, 78.6], [-7.3, 75.6], [-6.6, 73.2]], .45, .12),                             // the front of the near ear, from the notch down
  ], .0088, .005, -.352)};
}
const CARDS = [year, winged, jambo];

/* ---------- the plan: the card a little off level, and the hand going across it, down and then back up ---------- */
const SG = .07, STEP = .036, ROW = .14, COAT = 1.18;   // the spread of the spray, how far apart the dabs and the rows are, how thick a coat it leaves
const PUFF = COAT / 2 * STEP * ROW / (2 * Math.PI * SG * SG);
const within = (p, x, y) => {
  let c = false;
  for (let i = 0, j = p.length - 1; i < p.length; j = i++) { const [a, b] = p[i], [d, e] = p[j]; if (b > y !== e > y && x < (d - a) * (y - b) / (e - b) + a) c = !c; }
  return c;
};
const cut = [];                                        // each card is worked out once
function plan(o) {
  const v = (o.v | 0) % CARDS.length, c = cut[v] ||= CARDS[v](), R = o.rnd, [w, h] = c.card;
  const a = (R() - .5) * .05, cs = Math.cos(a), sn = Math.sin(a), turn = ([x, y]) => [x * cs - y * sn, x * sn + y * cs];
  const all = l => l.map(p => p.map(turn)), open = all(c.open), shut = all(c.shut);
  const card = [[-w / 2, -h / 2], [w / 2, -h / 2], [w / 2, h / 2], [-w / 2, h / 2]].map(turn);
  const dabs = [], stray = [], more = new Map(), rows = Math.round(h / ROW), n = Math.ceil((w + .06) / STEP);
  for (let pass = 0; pass < 2; pass++) for (let j = 0; j <= rows - pass; j++) for (let i = 0; i <= n; i++) {
    // the second pass runs back up between the rows of the first
    const e = i / n - .5, y = (h / 2 + .02) * (1 - 2 * (j + pass / 2) / rows), wob = Math.sin(i * .31 + j * 2.1 + pass) * .008;
    dabs.push([...turn([(j + pass & 1 ? -e : e) * (w + .06), (pass ? -y : y) + wob]), .02, PUFF * (.92 + R() * .16), 0]);
  }
  const put = (i, b) => more.has(i) ? more.get(i).push(b) : more.set(i, [b]);
  // stray droplets round the outside of the card, thinner the further out
  for (let k = 0; k < 26; k++) {
    const t = R() * (w + h) * 2, d = .008 + .13 * R() * R();
    const q = t < w ? [t - w / 2, h / 2 + d] : t < w * 2 ? [t - w * 1.5, -h / 2 - d]
      : t < w * 2 + h ? [w / 2 + d, t - w * 2 - h / 2] : [-w / 2 - d, t - w * 2 - h * 1.5];
    R(); stray.push([...turn(q), .0014 + .0028 * R() ** 5, d]); R();   // two numbers not used: the runs below stay where saved works have them
  }
  // the bottom of a cut is where wet paint gathers: more often than not one of them lets go of a short run
  for (let k = R() < .62 ? R() < .25 ? 2 : 1 : 0; k > 0; k--) {
    const p = open[Math.floor(R() * open.length)], lo = Math.min(...p.map(q => q[1])), t = R(), when = .6 + R() * .3, much = 8 + R() * 11;
    const l = p.filter(q => q[1] < lo + .02).map(q => q[0]), x0 = Math.min(...l), x = x0 + (Math.max(...l) - x0) * (.2 + t * .6);
    for (let y = lo + .004; y < lo + .04; y += .004) {
      if (within(p, x - .01, y) && within(p, x + .01, y)) { put(Math.floor(dabs.length * when), [x, y + .008, much]); break; }
    }
  }
  return {w: w + .06, h: h + .06, cols: [o.cols.own], stages: [{name: 'Stencil', dabs}], guide: [card, ...open, ...shut].map(p => [...p, p[0]]),
    open, shut, card, more, cs, sn, W: w / 2, H: h / 2, mist: mist(w / 2, h / 2, cs, sn, stray, o.seed | 0)};
}

/* ---------- the paint ---------- */
const grain = new Float32Array(65536), OUT = .17;       // OUT: how far past the card the haze is worked out
{ const r = rng(1874); for (let i = 0; i < 65536; i++) { let s = 0; for (let k = 0; k < 3; k++) s -= Math.log(1 - r() * .9999); grain[i] = s / 3; } }
const mix = (x, y, sd) => {
  let k = Math.imul(x, 73856093) ^ Math.imul(y, 19349663) ^ Math.imul(sd, 83492791);
  k = Math.imul(k ^ k >>> 15, 1274126177); return (k ^ k >>> 14) >>> 0;
};
const pick = (x, y, sd) => grain[mix(x, y, sd) & 65535];
// soft blotches about a hand across, 0 to 1
const cloud = (x, y, seed) => {
  const i = Math.floor(x), j = Math.floor(y), s = t => t * t * (3 - 2 * t), u = s(x - i), v = s(y - j), h = (a, b) => mix(a, b, seed) / 4294967296;
  return (h(i, j) * (1 - u) + h(i + 1, j) * u) * (1 - v) + (h(i, j + 1) * (1 - u) + h(i + 1, j + 1) * u) * v;
};
// The droplets that miss the card: x, y, how big (metres) and how far out, thicker the nearer the card. Most are finer than a point of the sheet
// and a few are fat, as from a real can; in metres, so that every sheet and the phone build have the same ones
const THICK = 80000, FALL = .035;                      // droplets to a square metre where they lie thickest; how soon they thin out
function mist(W, H, cs, sn, stray, sd) {
  const r = rng(sd ^ 0x2f6e2b1), l = stray.flat(), side = 4 * (W + H), most = side + 2 * Math.PI * OUT;
  for (let n = Math.round(THICK * most * (1.9 * FALL + .006 * OUT)); n > 0; n--) {
    // how far out, then where along the line that runs round the card at that distance; a few land anywhere
    const far = r() < .015, d = far ? r() * OUT : -Math.log(1 - r()) * FALL, s = r() * most, a = (s - side) / d; if (d > OUT || a >= 2 * Math.PI) continue;
    const [u, v] = s < 2 * W ? [s - W, H + d] : s < 4 * W ? [s - 3 * W, -H - d] : s < 4 * W + 2 * H ? [W + d, s - 4 * W - H] : s < side ? [-W - d, s - 4 * W - 3 * H]
      : [Math.sign(Math.cos(a)) * W + Math.cos(a) * d, Math.sign(Math.sin(a)) * H + Math.sin(a) * d];
    const x = u * cs - v * sn, y = u * sn + v * cs;
    if (far || r() < (.24 + .76 * cloud(x * 6, y * 6, sd + 3)) ** 1.7) l.push(x, y, .0006 + .0009 * r() + .0034 * r() ** 11, d);
  }
  return Float32Array.from(l);
}
let cv = null;
// How much of the spray gets to each point of a sheet: the card drawn at that sheet's own points, so a cut's edge is one point wide
function mask(job, p) {
  const {N, K} = sheetInfo(p), pl = job.plan, [cx, cy] = px(p, job, 0, 0), rx = (pl.w / 2 + OUT) * K, ry = (pl.h / 2 + OUT) * K;
  const x0 = Math.max(0, Math.floor(cx - rx)), y0 = Math.max(0, Math.floor(cy - ry));
  const w = Math.min(N, Math.ceil(cx + rx)) - x0, h = Math.min(N, Math.ceil(cy + ry)) - y0;
  if (w < 1 || h < 1) return {x0, y0, w: 0, h: 0, F: null};
  cv ||= document.createElement('canvas'); cv.width = w; cv.height = h;
  const c = cv.getContext('2d', {willReadFrequently: true});
  const fill = (l, col, how) => {
    c.globalCompositeOperation = how; c.fillStyle = col;
    for (const q of l) { c.beginPath(); for (const [x, y] of q) c.lineTo(x * K, y * K); c.closePath(); c.fill(); }
  };
  c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = 'source-over'; c.fillStyle = '#000'; c.fillRect(0, 0, w, h);
  c.setTransform(1, 0, 0, 1, cx - x0, cy - y0);                    // row 0 of the canvas is the lowest row of the sheet
  fill([pl.card], '#0f0', 'source-over'); fill(pl.open, '#f00', 'lighter'); fill(pl.shut, '#0f0', 'multiply');
  const D = c.getImageData(0, 0, w, h).data, n = w * h, M = new Float32Array(n), F = new Float32Array(n), G = K < 250 ? .62 : 1;
  for (let i = 0; i < n; i++) M[i] = D[i * 4] / 255;
  // what creeps under: the cuts, a little blurred
  let a = M.slice(), b = new Float32Array(n);
  for (const d of [1, w, 1, w]) { for (let i = d; i < n - d; i++) b[i] = a[i] * .46 + (a[i - d] + a[i + d]) * .27; [a, b] = [b, a]; }
  const C = 1 - Math.exp(-2.3 * COAT), sd = job.seed | 0;
  for (let j = 0, i = 0; j < h; j++) for (let k = 0; k < w; k++, i++) {
    const x = (x0 + k - cx) / K, y = (y0 + j - cy) / K, m = M[i], on = D[i * 4 + 1] / 255;
    if (on >= 1 && m <= .02 && a[i] <= .01) continue;                  // card, with nothing cut near
    const g = pick(x0 + k, y0 + j, sd) - 1;
    let f = 0;
    // half open lets half of the coat's strength through; and no coat is even
    if (m > .02) f = -Math.log(1 - m * C) / (2.3 * COAT) * (1 + (cloud(x * 9, y * 9, sd) - .55) * .42 + g * .1 * G);
    if (m < .98 && a[i] > .01) { const q = cloud(x * 24, y * 24, sd + 7); f += a[i] * (1 - m) * 1.5 * q * q * Math.max(.2, 1 + g * .6 * G); }
    if (on < 1) {
      // past the card: a thin fog, thicker the nearer the card, so its edge shows as a line where it stops
      const X = Math.max(0, Math.abs(x * pl.cs + y * pl.sn) - pl.W), Y = Math.max(0, Math.abs(y * pl.cs - x * pl.sn) - pl.H), d = Math.hypot(X, Y);
      const near = Math.exp(-d / .06) * (.35 + 1.1 * cloud(x * 6, y * 6, sd + 3));
      f = f * on + (1 - on) * .24 * near * (1 + g * .25 * G) * Math.min(4, Math.exp((d / .085) ** 2));   // the spray falls off out here
    }
    F[i] = Math.max(0, f);
  }
  // and the droplets in it: round and soft at the edge; one finer than a point of the sheet is a fainter dot, not a square
  const L = pl.mist;
  for (let q = 0; q < L.length; q += 4) {
    const X = cx + L[q] * K - x0, Y = cy + L[q + 1] * K - y0, r = L[q + 2] * K, s = Math.max(.56, r / 1.75), R = s * 2.6;
    const much = 1.25 * Math.min(1, r / .98) ** 1.5 * Math.min(5, Math.exp((L[q + 3] / .085) ** 2));
    for (let j = Math.max(0, Math.ceil(Y - R)); j <= Math.min(h - 1, Y + R); j++) for (let k = Math.max(0, Math.ceil(X - R)); k <= Math.min(w - 1, X + R); k++) {
      const i = j * w + k, on = D[i * 4 + 1] / 255; if (on < 1) F[i] += (1 - on) * much * Math.exp(-((k - X) ** 2 + (j - Y) ** 2) / (2 * s * s));
    }
  }
  return {x0, y0, w, h, F};
}
const masks = new WeakMap(), E = Float32Array.from({length: 256}, (_, i) => Math.exp(-i / 255 * 4.2));
function paint(job, stage, i0, i1) {
  const D = job.plan.stages[stage].dabs, c = job.cols[0], reach = SG * 2.9;
  let mm = masks.get(job); if (!mm) masks.set(job, mm = new Map());
  for (let i = i0; i < i1; i++) {
    const [x, y, , flow] = D[i]; if (!(flow > 0)) continue;
    for (const p of sheetsAt(job, x, y, reach)) {
      let m = mm.get(p); if (!m) mm.set(p, m = mask(job, p)); if (!m.F) continue;
      const {N, K} = sheetInfo(p), [X, Y] = px(p, job, x, y), R = reach * K, s = SG * K, k = 255 / 4.2 / (2 * s * s), F = m.F;
      const xa = Math.max(m.x0, Math.ceil(X - R)), xb = Math.min(m.x0 + m.w - 1, Math.floor(X + R));
      const ya = Math.max(m.y0, Math.ceil(Y - R)), yb = Math.min(m.y0 + m.h - 1, Math.floor(Y + R));
      if (xb < xa || yb < ya) continue;
      p.wake(); p.first(c); p.wetT = 26; p.last = job.team || 'hearts';
      let r = Math.imul(i + 1, 40503) + job.seed & 65535;
      for (let b = ya; b <= yb; b++) {
        const dy = b - Y; r = r + 7919 & 65535;
        for (let a = xa, o = (b - m.y0) * m.w + xa - m.x0; a <= xb; a++, o++) {
          const f = F[o]; if (f < .004) continue;
          const dx = a - X, e = (dx * dx + dy * dy) * k; if (e >= 255) continue;
          p.put(b * N + a, flow * f * E[e | 0] * (1 + (grain[r + a * 31 & 65535] - 1) * (.24 + e * .0012)), c);
        }
      }
      p.mark(xa, ya, xb, yb);
    }
    for (const [u, v, m] of job.plan.more.get(i) || []) for (const p of sheetsAt(job, u, v, .01)) {
      const [X, Y] = px(p, job, u, v); p.wake(); p.first(c); p.wetT = 26; p.dr.push({x: X, y: Y, m, v: 0, c, age: 0, ph: (job.seed & 63) / 7});
    }
  }
}

const SAID = ['1874 up. Crisp.', 'A heart wi\u2019 wings, up.', 'Jambo\u2019s up. Sitting proud.'];
register({
  id: 'stencil', name: 'Stencil', words: 'Cut cards for the can: 1874, a winged heart, Jambo', w: .9, h: .9, where: 'low',
  T: 3.5, cost: 9, pay: 3, heat: 6, price: 20, variants: CARDS.length, rival: 0,
  lock: () => SV.own.stencil ? '' : '\u00a320 in the Kit', plan, paint, done: job => SAID[job.v % SAID.length],
  icon: '<path fill-rule="evenodd" d="M2.5 2.5h19v19h-19zM12 18.6c4.5-3.2 6.6-5.6 6.6-8.4 0-2.1-1.6-3.8-3.6-3.8-1.2 0-2.3.6-3 1.7-.7-1.1-1.8-1.7-3-1.7-2 0-3.6 1.7-3.6 3.8 0 2.8 2.1 5.2 6.6 8.4z"/>',
});
