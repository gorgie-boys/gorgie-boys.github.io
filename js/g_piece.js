// A kind of graffiti for designs.js: the piece. HEARTS or GORGIE in big letters over a whole bare wall, in four holds of the key: sketch, fill, outline, shine.
// Below it, the other lot's variety: about half of the scribbles they have in a district are done again in their other styles.
import {register, rival, spray, sheetInfo, KINDS} from './designs.js';
import {write, fat, pace} from './strokefont.js';
import {patches} from './paint.js';
import {PL, X} from './state.js';
import {SV} from './save.js';

/* ---------- the letters ---------- */
const WORDS = ['HEARTS', 'GORGIE'];
const WIDE = 4.02, TALL = 1.66, PEN = .13, FLAT = .66, LAP = .035;   // the word without its shadow; the pen is taller than it is wide (PEN / FLAT)
const SILVER = [178, 183, 192], DROP = [.115, -.095];                                          // which way the shadow falls
// the polyline cut into the parts for which keep(x, y) is true
function parts(line, keep, shift = [0, 0], out = []) {
  let run = null;
  for (const [a, b] of line) {
    const x = a + shift[0], y = b + shift[1];
    if (keep(x, y)) { if (run) run.push([x, y]); else out.push(run = [[x, y]]); } else run = null;
  }
  return out;
}
const long = s => { let l = 0; for (let i = 1; i < s.length; i++) l += Math.hypot(s[i][0] - s[i - 1][0], s[i][1] - s[i - 1][1]); return l; };
// a closed edge begun at its highest point on the left, where a hand would begin it
function fromTop(loop) {
  const l = loop.slice(0, -1); let b = 0;
  l.forEach((p, i) => { if (p[1] - p[0] * .3 > l[b][1] - l[b][0] * .3) b = i; });
  const o = [...l.slice(b), ...l.slice(0, b)]; o.push(o[0]); return o;
}
// each letter leans, sits and swells a little differently, and the one before lies over the one after. Shapes are worked out in a squashed space
// (y times FLAT) and stretched back, which gives a broad pen: thick across, less so down
function letters(word, R) {
  const raw = [...word].map(ch => { const s = write(ch).strokes, xs = s.flat().map(p => p[0]); return {ch, s, w: Math.max(...xs) - Math.min(...xs), m: (Math.max(...xs) + Math.min(...xs)) / 2}; });
  const n = raw.length, sx = (WIDE - n * PEN * 2 + (n - 1) * LAP) / raw.reduce((a, l) => a + l.w, 0), hh = TALL - PEN * 2 / FLAT;
  let x = -WIDE / 2;
  return raw.map((l, i) => {
    const end = i === 0 || i === n - 1, big = end ? 1 : .925 + R() * .035, up = end ? 0 : (i % 2 ? 1 : -1) * (TALL * (1 - big) / 2), tip = (i % 2 ? -1 : 1) * (.012 + R() * .022);
    const cx = x + PEN + l.w * sx / 2; x += l.w * sx + PEN * 2 - LAP;
    const pts = l.s.map(s => s.map(([a, b]) => { const p = (a - l.m) * sx, q = b * hh * big; return [cx + p - q * tip, (up + q + p * tip) * FLAT]; }));
    const f = fat(pts, PEN, .022), back = s => s.map(([a, b]) => [a, b / FLAT]);
    return {ch: l.ch, pts, inside: (a, b) => f.inside(a, b * FLAT), edge: f.outline.map(o => fromTop(back(o))), rows: fat(pts, PEN - .04, .022, .036).rows.map(back), put: (p, q) => back([[cx + p - q * tip, (up + q + p * tip) * FLAT]])[0], hh: hh * big};
  });
}
// which way is out, at each point of an edge
function outward(line, inside) {
  return line.map((p, i) => {
    const a = line[Math.max(0, i - 2)], b = line[Math.min(line.length - 1, i + 2)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, n = [(b[1] - a[1]) / l, -(b[0] - a[0]) / l];
    return inside(p[0] + n[0] * .03, p[1] + n[1] * .03) ? [-n[0], -n[1]] : n;
  });
}

/* ---------- the plan: four stages ---------- */
function plan(o) {
  const R = o.rnd, word = WORDS[(o.v || 0) % WORDS.length], L = letters(word, R), {own, ink, white, gold, chalk} = o.cols;
  // white above on HEARTS, silver on GORGIE; gold when it is white that is in the can (gold run into maroon comes out orange)
  const pale = own[0] + own[1] + own[2] > 560, top = pale ? gold : word === 'HEARTS' ? white : SILVER, light = !pale;
  const cols = [own, top, ink, white, chalk], OWN = 0, TOP = 1, INK = 2, WHITE = 3, CHALK = 4;
  const any = (x, y) => L.some(l => l.inside(x, y)), yTop = TALL / 2, f = y => (y + yTop) / TALL;
  const edges = L.map((l, i) => l.edge.flatMap(e => parts(e, (x, y) => !L.slice(0, i).some(q => q.inside(x, y)))).filter(s => long(s) > .05));

  // 1: the letters found with a thin pale line, gone over twice where the hand was not sure
  const sketch = [];
  for (const l of L) {
    pace(l.edge, {r: .021, flow: 1, ci: CHALK, speed: 2.2, ends: .7, wob: .009, rnd: R}, sketch);
    pace(l.edge.slice(0, 1).flatMap(e => parts(e, (x, y) => f(y) > .55 || f(y) < .2)).filter(s => long(s) > .3), {r: .017, flow: .7, ci: CHALK, speed: 2.8, ends: .8, wob: .03, taper: .6, rnd: R}, sketch);
  }

  // 2: the can's colour from the feet up, then back along the word with the light one from the top down, thinner as it comes down over the other
  const fill = [], row = (l, on, opt) => { for (const s of l.rows) { const y = f(s[0][1]), k = on(y); if (k > 0) pace([s], {r: .075, speed: 1.7, ends: .75, wob: .006, rnd: R, lift: 0, ...opt, flow: opt.flow * k}, fill); } };
  for (const l of L) row({rows: l.rows.slice().reverse()}, y => y < .62 ? 1 : 0, {flow: .74, ci: OWN});
  for (const l of L.slice().reverse()) {
    row(l, y => y > .6 ? 1 : y > .36 ? .06 + .8 * Math.pow((y - .36) / .24, 1.7) : 0, {flow: .78, ci: TOP});
    // three blobs of it lower down
    const [x0, x1] = [Math.min(...l.pts.flat().map(p => p[0])), Math.max(...l.pts.flat().map(p => p[0]))];
    for (let k = 0, t = 0; k < 3 && t < 40; t++) {
      const x = x0 + (x1 - x0) * R(), y = -yTop + TALL * (.12 + .26 * R()), r = .018 + .016 * R();
      if (![[.07, 0], [-.07, 0], [0, .07], [0, -.07]].every(([a, b]) => l.inside(x + a, y + b))) continue;
      k++; for (let q = 0; q < 11; q++) { const a = q * .628, d = q < 10 ? r * .62 : 0; fill.push([x + Math.cos(a) * d, y + Math.sin(a) * d, r * .8, .62, TOP]); }
    }
  }

  // 3: the shadow, letter by letter, then the dark line round each
  const dark = [];
  L.forEach((l, i) => {
    const out = [];
    for (const t of [.25, .5, .75, 1]) for (const e of l.edge) parts(e, (x, y) => !any(x, y), [DROP[0] * t, DROP[1] * t], out);
    pace(out.filter(s => long(s) > .04), {r: .037, flow: .72, ci: INK, speed: 2.6, ends: .85, wob: .004, rnd: R, lift: 0}, dark);
    pace(edges[i], {r: .038, flow: .9, ci: INK, speed: 2.2, ends: .75, wob: .004, rnd: R}, dark);
    // an A this fat has no hole left in it: a slit does for one
    if (l.ch === 'A') pace([[l.put(0, l.hh * .16), l.put(0, -l.hh * .03)]], {r: .03, flow: .95, ci: INK, speed: 1.6, rnd: R, taper: .8}, dark);
  });

  // 4: a white line round the lot, a shine down the left of each letter, and stars
  const shine = [], all = L.flatMap(l => l.pts), low = all.map(s => s.map(([x, y]) => [x + DROP[0], y + DROP[1] * FLAT]));
  const wide = s => { const xs = s.map(p => p[0]); return Math.max(...xs) - Math.min(...xs); };
  const ring = fat([...all, ...low], PEN + .072, .03).outline.map(s => s.map(([a, b]) => [a, b / FLAT])).filter(s => wide(s) > 1).map(fromTop);
  pace(ring, {r: .026, flow: 1.05, ci: WHITE, speed: 2.2, ends: .7, wob: .006, rnd: R}, shine);
  for (const l of L) {
    const e = l.edge[0], n = outward(e, l.inside), runs = []; let run = null;
    e.forEach(([x, y], i) => {
      const [a, b] = n[i], q = [x - a * .085, y - b * .1], ok = b * .55 - a * .85 > .72 && (light ? f(y) < .5 : f(y) > .2) && l.inside(q[0], q[1]);
      if (ok) { if (run) run.push(q); else runs.push(run = [q]); } else run = null;
    });
    for (const s of runs.filter(s => long(s) > .14).sort((a, b) => long(b) - long(a)).slice(0, 2)) {
      const m = s.length, a = s.slice(Math.floor(m * .08), Math.ceil(m * .62)), d = s[Math.floor(m * .8)];
      pace([a], {r: .022, flow: 1.05, ci: WHITE, speed: 1.6, ends: .6, wob: .003, taper: .55, rnd: R}, shine);
      if (d && m > 12) for (let q = 0; q < 3; q++) shine.push([d[0], d[1], .02, .9, WHITE]);
    }
  }
  const star = (x, y, s) => {
    const a = R() * .3 - .15, ray = (t, l) => { const c = Math.cos(a + t), d = Math.sin(a + t); pace([[[x, y], [x + c * l, y + d * l]]], {r: .021, flow: 1.05, ci: WHITE, speed: 1.6, ends: .8, wob: 0, taper: .3, rnd: R}, shine); };
    ray(1.571, s); ray(-1.571, s); ray(0, s * .72); ray(3.142, s * .72); for (let q = 0; q < 4; q++) shine.push([x, y, .036, .8, WHITE]);
  };
  // on a corner of the first, the middle and the last letter, where the light would catch it
  for (const [i, sx, sy, s] of [[0, -1, 1, .15], [3, 1, 1, .12], [5, 1, .35, .16], [2, -1, -1, .1]]) {
    const e = L[i].edge[0]; let b = e[0]; for (const p of e) if (p[0] * sx + p[1] * sy > b[0] * sx + b[1] * sy) b = p;
    star(b[0] + sx * .01, b[1] + sy * .01, s);
  }
  return {w: 4.4, h: 2.06, cols, guide: edges.flat(), stages: [{name: 'Sketch', dabs: sketch}, {name: 'Fill', dabs: fill}, {name: 'Outline', dabs: dark}, {name: 'Shine', dabs: shine}]};
}

// The core's own dab, and two things a work of this size needs. The chalk plan goes once there is paint to go by. And the runs: each one that is
// still moving keeps its part of the sheet being sent to the card every frame, so there are never more than three on a sheet, and none older than five seconds
const LIVE = 3;
function paint(job, stage, i0, i1) {
  const D = job.plan.stages[stage].dabs;
  if (job.plan.guide.length) job.plan.guide = [];
  for (let i = i0; i < i1; i++) {
    const d = D[i]; spray(job, d[0], d[1], d[2], d[4], d[3]);
    for (const p of job.sheets) if (p.dr.length > LIVE) p.dr.length = LIVE;
  }
  for (const p of job.sheets) if (p.dr.some(d => d.age > 5)) p.dr = p.dr.filter(d => { if (d.age <= 5) return true; if (d.m > 3) p.drop(d.x, d.y, 1.6, .8, d.c); return false; });
}

register({
  id: 'piece', name: 'Piece', w: 4.4, h: 2.06, T: [30, 30, 30, 30], cost: [45, 45, 45, 45], heat: [10, 10, 10, 10], pay: 40, where: 'blank', variants: WORDS.length, plan, paint,
  lock: () => SV.done.derby ? '' : 'After the derby',
  done: () => 'That\u2019s a proper piece. Folk will stop and look.',
  icon: '<path d="M2.6 5.2 7.4 4v5.2l4-.6V3.3L16.2 2v13.6l-4.8 1v-4.4l-4 .7v4.6l-4.8 1z"/><path d="M17.8 5v12.2l-12 2.7v1.9l14.6-3.2V4.4z" opacity=".55"/>'});

/* ---------- their variety ---------- */
// Once the district is in and no job is on: every second scribble of theirs that is out of the way is done again with the can, as a throw-up where
// there is room for one and as a tag where there is not. The words are the ones designs.js and the throw-up already have for them.
const known = new WeakSet(), list = [], FAR = 25 * 25, PHONE = sheetInfo().N < 700;
let turn = 0, wait = 6, busy = null, v = 0, bigs = 0;
const away = p => (p.px - PL.x) ** 2 + (p.pz - PL.z) ** 2 > FAR;
// the shutter by the ground belongs to the first job, and so does whatever is on any shutter
const held = p => Math.hypot(p.px + 90.9, p.pz - 131.4) < 9 || (p.s.ar || []).some(a => a[5] === 'shutter' && a[0] < p.u + .6 && a[1] > p.u - .6 && a[2] < p.y + .5 && a[3] > p.y - .5);
// nothing but wall over that much of it
const bare = (s, u, y, w, h) => u - w / 2 > .1 && u + w / 2 < s.L - .1 && !(s.bays || []).some(b => b[0] < u + w / 2 && b[1] > u - w / 2)
  && !(s.ar || []).some(a => /glass|door|sign|paint|shutter|plank/.test(a[5]) && a[0] < u + w / 2 && a[1] > u - w / 2 && a[2] < y + h / 2 && a[3] > y - h / 2);
function swap(p) {
  // a throw-up takes two sheets of paint where the scribble took one: four of them at most, and none on a phone, which has half as many to spare
  const h = {s: p.s, u: p.u, y: p.y}, big = PHONE || bigs > 3 ? null : KINDS.find(k => k.rival && k.id !== 'tag' && bare(p.s, p.u, p.y, k.w, k.h)), k = big || KINDS.find(q => q.id === 'tag');
  if (!k) return null;
  if (big) bigs++;
  patches.splice(patches.indexOf(p), 1); p.m.removeFromParent(); p.m.geometry.dispose(); p.m.material.dispose(); p.ta.dispose(); p.tb.dispose();
  const q = rival(h, p.team, k.id, v, 1 + Math.floor(Math.abs(p.px * 31 + p.pz * 17)) + v); v++;
  if (q) known.add(q);
  return q;
}
function look() {
  if (!X.on || X.job || X.shot || X.talk) { wait = Math.max(wait, 4); return; }
  if (--wait > 0) return;
  if (busy && (!busy.m.visible || busy.wetT > 0) && patches.includes(busy)) return;       // one at a time: the last is still going on
  busy = null;
  for (const p of patches) {
    if (known.has(p)) continue; known.add(p);
    if ((p.team === 'hibs' || p.team === 'celtic') && p.tag && !p.kind && !held(p) && turn++ % 2 === 0) list.push(p);
  }
  for (let i = 0; i < list.length; i++) {
    const p = list[i];
    if (!patches.includes(p) || p.team === 'hearts' || p.last === 'hearts') { list.splice(i--, 1); continue; }
    if (!away(p) || PL.on || X.sten) continue;
    list.splice(i, 1); busy = swap(p); wait = 2; return;
  }
}
const clock = setInterval(() => { try { look(); } catch (e) { clearInterval(clock); console.warn('their variety left out', e); } }, 1000);
if (new URLSearchParams(location.search).has('test')) window.PIECE = {plan, list, state: () => ({list: list.length, turn, v, wait, busy: !!busy})};
