// Hearts with more to them than the plain one, and words with a heart in them. Each takes the street as any heart does (finish, in claims.js).
// The pictures themselves are in heartart.js; which of them you have goes by the paint you have bought
import {SV, THINGS} from './save.js';
import {X, PL} from './state.js';
import {register, sheetsAt, px, sheetInfo} from './designs.js';
import {art, dab, reach, small, PAINT} from './heartart.js';
import {rng} from './strokefont.js';
import * as S from './sound.js';
import {ticks} from './plug.js';
import {clock, offAt} from './hand.js';
import * as P from './paint.js';

// silver and pink are in the shop before every part of the game knows them as a colour
for (const k in PAINT) P.COL[k] ??= PAINT[k];

/* ---------- what opens what ---------- */
const sold = id => THINGS.some(t => t[0] === id && t[4] === 'paint'), LETTER = {white: 'w', gold: 'g', silver: 's', pink: 'p'}, paints = () => Object.keys(LETTER).filter(sold);
export const has = () => Object.keys(LETTER).filter(k => SV.own[k]).map(k => LETTER[k]).join('');
const tin = id => ({need: LETTER[id], off: () => !sold(id), lock: () => { if (SV.own[id]) return ''; const t = THINGS.find(q => q[0] === id); return `With ${id} paint${t ? `, \u00a3${t[3]} in the Kit` : ''}`; }});
// once open it stays open, whatever they take back off you
const streets = (n, id) => ({lock: () => SV.hearts.length >= n || SV.kinds && SV.kinds[id] ? '' : `Claim ${n} streets`}), free = {lock: () => ''};
const most = () => Math.min(3, paints().length), all = {need: 'wgsp', off: () => paints().length < 2, lock: () => has().length >= most() ? '' : `With any ${most()} paints from the Kit`};

// The place in the list is what the save keeps: add at the end, never in between
const HEARTS = [
  {art: 'midlothian', name: 'Heart of Midlothian', pay: 3, said: 'The Heart of Midlothian, stone for stone.', ...free},
  {art: 'solid', name: 'Cut stone heart', pay: 2, said: 'Cut like a jewel.', ...streets(4, 'hearts1')},
  {art: 'ribbon', name: 'Ribbon heart', pay: 3, said: 'Heart and ribbon up.', ...tin('white')},
  {art: 'tartan', name: 'Tartan heart', pay: 3, said: 'Tartan up. Yer granny would greet.', ...tin('white')},
  {art: 'crowned', name: 'Crowned heart', pay: 4, said: 'Crown on it. Quite right.', ...tin('gold')},
  {art: 'winged', name: 'Winged heart', pay: 4, said: 'Wings on it. Away it goes.', ...tin('silver')},
  {art: 'hoops', name: 'Primrose and pink', pay: 4, said: 'Primrose and pink. Dead smart.', ...tin('pink')},
  {art: 'rainbow', name: 'Every colour heart', pay: 5, said: 'Every colour ye own. Belter.', ...all},
];
const TAGS = [
  {art: 'jambos', name: 'Jambos tag', pay: 2, said: 'Jambos up, wi\u2019 a heart in it.', ...streets(2, 'htag0')},
  {art: 'gorgie', name: 'Gorgie tag', pay: 3, said: 'Gorgie in gold.', ...tin('gold')},
  {art: 'hearts', name: 'Hearts tag', pay: 3, said: 'Hearts in silver. That shines.', ...tin('silver')},
  {art: 'boys', name: 'Boys tag', pay: 3, said: 'Boys in maroon, white round the edge. Pure class.', ...tin('white'), lock: () => SV.own.pink ? '' : tin('white').lock()},      // (it came with the pink tin once: who has that keeps it)
];

/* ---------- the plan and the paint ---------- */
const plan = L => o => {
  const a = art(L[o.v % 100].art, {seed: o.seed, own: o.cols.own, has: o.has || '', turn: Math.floor(o.v / 100), z: o.z || 1});
  const on = a.z === 1 ? a.dabs : a.dabs.map(([x, y, ...k]) => [x * a.z, y * a.z, ...k]);          // the same dabs, where they are on the wall: for the hand and the eye
  return {time: clock(on, a.hands), w: a.w * a.z, h: a.h * a.z, cols: [o.cols.own], stages: [{name: 'Heart', dabs: on}], guide: a.guide, art: a, on};
};
const cards = new WeakMap();                       // for each work, the card in the hand as it lies over each of its sheets
let live = null, can9 = 0;                         // the work in the hand, and which of its cans
// another can: a shake or a click, and what comes out of it is another colour
function change(job, st) {
  if (live === job && can9 === st.can) return; const was = live === job; live = job; can9 = st.can;
  if (was) (st.can & 1 ? S.rattle : S.tap)(); P.ink(st.c); ring9(st.c);
}
const ring9 = c => { const v = X.G && X.G.vcan && X.G.vcan.children[0]; if (v && v.userData.ink) v.userData.ink(c); };
ticks.push(function whichCan() { if (live && !(X.sten && !X.sten.off && X.sten.job === live)) { live = null; P.ink(null); ring9(null); } });
function paint(job, stage, i0, i1, back) {
  const {art: a, on, time} = job.plan, {K} = sheetInfo(), off = [0, 0]; let mine = cards.get(job); if (!mine) cards.set(job, mine = new Map());
  for (let i = i0; i < i1; i++) {
    const d = a.dabs[i]; if (!back) change(job, a.styles[d[4]]);
    astray(job, i, back, off);
    if (d[3] > 0) for (const p of sheetsAt(job, on[i][0] + off[0], on[i][1] + off[1], reach(a, d))) {
      let h = mine.get(p); if (!h) mine.set(p, h = {of: null, is: null, at: px(p, job, 0, 0)});
      p.wake(); p.first(a.styles[0].c); p.fine.value = 1; dab(p, a, i, K, h.at[0], h.at[1], job.seed & 0xffff, h, off[0] * K, off[1] * K); p.wetT = 26; p.last = job.team || 'hearts';
    }
    for (const r of a.runs) if (r.i === i) { astray(job, Math.max(0, r.i - 4), back, off); for (const p of sheetsAt(job, r.x * a.z + off[0], r.y * a.z + off[1], .01)) drip(job, p, r, K * a.z, off); }
    // The runs go on by the dab, so that what goes over a run and what a run goes over are the same when it is put back. Stop for a moment and they go by the clock
    if ((i & 3) === 3 && job.wet9) for (const q of job.wet9) if (!q.d.dead) { q.d.age = Math.max(q.d.age, (i - q.i) * a.beat); q.d.hold = back ? 99 : .3; q.p.wake(); q.p.trickle(q.d); }
  }
  if (i1 >= a.dabs.length) { cards.delete(job); if (job.wet9) for (const q of job.wet9) q.d.hold = 0; job.wet9 = null; }
}
// Put back as it was: the same dabs, a few a call; false once it is all there
function whole(job) { const n = job.plan.art.dabs.length, i = job.at9 | 0; if (i >= n) return false; paint(job, 0, i, job.at9 = Math.min(n, i + 6), 1); return true; }
// how far off its place dab i went, where you were steering (hand.js): from the thumb now, from the notes when it is put back
function astray(job, i, back, off) {
  const f = job.plan.time.fr[i], n = job.hd || job.rec && job.rec.hd; off[0] = off[1] = 0; if (f < 0) return;
  if (!back && job.ex) { off[0] = job.ex[i * 2]; off[1] = job.ex[i * 2 + 1]; } else if (n) offAt(n, f, off);
}
function drip(job, p, r, k, off) {
  const [X, Y] = px(p, job, r.x * job.plan.art.z + off[0], r.y * job.plan.art.z + off[1]), d = {x: X, y: Y, L: r.L * k, w: Math.max(1.3, r.w * k), c: r.c, age: 0, ph: r.ph, jig: r.jig, hold: .3};
  p.wake(); p.wetT = 26; p.dr.push(d); (job.wet9 ||= []).push({p, d, i: r.i});
}

/* ---------- the wee pictures on the card ---------- */
const shots = new Map(); let wee = null, wall9 = null;      // wee: the one that is being made
// what they are sprayed on: a bit of pale stone, so that maroon and black can be told apart on the dark card
function stone9() {
  const c = wall9 = document.createElement('canvas'), n = c.width = c.height = 144, x = c.getContext('2d'), I = x.createImageData(n, n), R = rng(11), g = Array.from({length: 100}, () => R() - .5);
  const soft = (u, v) => { const a = Math.floor(u), b = Math.floor(v), s = u - a, t = v - b, q = (i, j) => g[(i % 10) + (j % 10) * 10]; return (q(a, b) * (1 - s) + q(a + 1, b) * s) * (1 - t) + (q(a, b + 1) * (1 - s) + q(a + 1, b + 1) * s) * t; };
  for (let j = 0, o = 0; j < n; j++) for (let i = 0; i < n; i++, o += 4) { const v = 1 + soft(i / 17, j / 17) * .16 + soft(i / 5, j / 5) * .08 + (R() - .5) * .10; I.data[o] = 186 * v; I.data[o + 1] = 174 * v; I.data[o + 2] = 152 * v; I.data[o + 3] = 255; }
  x.putImageData(I, 0, 0); return c;
}
// A bit of it each time it is asked for (ms thousandths of a second), so that nothing jolts. Sprayed on a wee sheet somewhat larger than it is shown and brought down
function shot(L, i, make, ms = 13) {
  const l = L[i], own = P.COL.hearts, k = [l.art, own.join(), has()].join('|'), old = shots.get(l.art);
  if (old && old.k === k || !make) return old ? old.c : null;
  const n = 184; if (!wee || wee.k !== k) wee = {k, p: new P.Wee(n), a: art(l.art, {seed: 7, own, has: has() + (l.lock() && l.need || ''), turn: 0, z: 1})};
  const {a, p} = wee, wide = L === TAGS, m = Math.max(a.w, a.h) * (wide ? 1.04 : 1.11), d = small(p, a, m, ms); if (!d) return null; wee = null;
  const t = document.createElement('canvas'), c = document.createElement('canvas'), h = wide ? 82 : 144, sh = n * h / 144;
  t.width = t.height = n; t.getContext('2d').putImageData(new ImageData(d, n, n), 0, 0);
  c.width = 144; c.height = h; const x = c.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(wall9 || stone9(), 0, 0); x.drawImage(t, 0, (n - sh) / 2, n, sh, 0, 0, 144, h);
  shots.set(l.art, {k, c}); return c;
}
// They are made while the can is in the hand and nothing is being sprayed, a little a picture, so that they are there when the card opens
let nap9 = 1.5;
ticks.push(function cardPictures(dt) {
  if (PL.mode !== 'can' || PL.on || X.sten && !X.sten.off || (nap9 -= dt) > 0 || document.documentElement.classList.contains('picking')) return;      // (while the card is up it asks for its own)
  for (const L of [HEARTS, TAGS]) for (let i = 0; i < L.length; i++) {
    const l = L[i], old = shots.get(l.art); if (l.off && l.off() || old && old.k === [l.art, P.COL.hearts.join(), has()].join('|')) continue;
    shot(L, i, 1, 3); return;
  }
  nap9 = 2;                                        // all there: look again in a while, for a new tin of paint or a new colour
});

const kind = (o, L) => register({w: 1.8, h: 1.7, sizes: [1, .84, .7, .58], wee: .42, grand: 1.3, heat: 8, pay: 5, claim: 1, where: 'wall', has, looks: L, shot: (i, make) => shot(L, i, make), plan: plan(L), paint, whole, ...o,
  lock: () => L.some(l => !l.lock()) ? '' : L[0].lock()});
kind({
  id: 'hearts', name: 'Fancy heart', words: 'Takes the street, as any heart does', T: 5.5, cost: 34,
  icon: '<path fill-rule="evenodd" d="M12 21.6C5 16.2 1.8 12.6 1.8 8.3 1.8 5 4.3 2.7 7.2 2.7c2 0 3.7 1 4.8 2.8 1.1-1.8 2.8-2.8 4.8-2.8 2.9 0 5.4 2.3 5.4 5.6 0 4.3-3.2 7.9-10.2 13.3zm0-3.2c4.9-4 7.6-7 7.6-10 0-1.9-1.3-3.2-2.9-3.2-1.9 0-3.2 1.2-4.7 3.7-1.5-2.5-2.8-3.7-4.7-3.7-1.6 0-2.9 1.3-2.9 3.2 0 3 2.7 6 7.6 10zM12 8.6l1.5 2.5 2.6.8-1.7 2.1.1 2.7-2.5-1-2.5 1 .1-2.7-1.7-2.1 2.6-.8z"/>',
}, HEARTS);
kind({
  id: 'htag', name: 'Heart tag', words: 'A word wi\u2019 a heart in it. Takes the street', w: 2, h: 1, T: 5, cost: 28,
  icon: '<path d="M1.5 5.5h2.8v4.7h2.6V5.5h2.8v13H6.9v-5.5H4.3v5.5H1.5zM16.8 18.3c-4-3.1-5.7-5-5.7-7.3 0-1.8 1.3-3.1 2.9-3.1 1.1 0 2.1.6 2.8 1.7.7-1.1 1.7-1.7 2.8-1.7 1.6 0 2.9 1.3 2.9 3.1 0 2.3-1.7 4.2-5.7 7.3z"/>',
}, TAGS);

// what a tin of paint opens is said where it is sold
const OPENS = {white: 'Ribbon and tartan hearts, Boys tag', gold: 'Crowned heart, Gorgie tag', silver: 'Winged heart, Hearts tag', pink: 'Primrose heart'};
for (const t of THINGS) if (t[4] === 'paint' && OPENS[t[0]] && !t[2].includes(OPENS[t[0]])) t[2] += `. ${OPENS[t[0]]}`;
if (X.test) window.HART = {HEARTS, TAGS, has};
