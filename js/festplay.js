// The festival as part of the game: a crowd to hide in, a circle you must not ride through, people who drift up to a show and away again, and what each place sounds like.
// Every show and act here is made up.
import * as FE from './fest.js';
import {PL, X, fans, folk, turn} from './state.js';
import {BK} from './bike.js';
import {W, cell} from './world.js';
import {Walker, unseen, faces} from './folk.js';
import {ready} from './people.js';
import {shut} from './shut.js';
import {ticks} from './plug.js';
import * as PO from './polis.js';
import * as S from './sound.js';

const rnd = Math.random, pick = l => l[Math.floor(rnd() * l.length)];
const RS = new WeakMap(), AS = new WeakMap();   // what this file keeps about each ring and each act
let clock = 0, q4 = 0;
// Every ring and every act this file plays with: the new ones, and the six acts the High Street has always had
// (their rings have no cue() and no count(), and their performers do not read `stopped`: everything here allows for that).
const RINGS = [], ACTS = [];
function gather() {
  RINGS.length = 0; ACTS.length = 0;
  for (const r of FE.rings) RINGS.push(r);
  for (const a of FE.acts) if (a.kind !== 'disco') { ACTS.push(a); holds(a) }      // the disco walks: it has no circle
  const o = FE.old;
  if (o && o.rings) for (const r of o.rings) if (r && r.q && r.a) RINGS.push(r);
  if (o && o.acts) for (const a of o.acts) if (a && a.kind !== 'fly' && a.r > 0) ACTS.push(a);
}
const MUTE = /^(statue|stat|piper|pipe)$/;      // they do not speak: one is silver and one has his mouth full
const PLAYS_ON = /^(piper|pipe)$/;              // and a piper stops for nobody: his tune goes on, and so does he
const cue = (r, kind, secs) => { if (r && typeof r.cue === 'function') r.cue(kind, secs) };

// said by the performer whose circle you have just ridden or run through
const OFFICE = [
  'That\u2019s my office, pal.',
  'Mind the act! It\u2019s the only one I\u2019ve got.',
  'You\u2019re not on till the second half, pal.',
  'The show\u2019s free. Manners are extra.',
  'Whoa! The circle\u2019s the stage, big man.',
  'You\u2019ve just gone clean through my finale.',
  'Is that you joining the act, aye?',
  'Round the crowd, pal. Not through the talent.'];
const ROPE = ['There\u2019s a rope, son. It\u2019s not there for show.'];     // the magician has one
// said to whoever strolls into the circle: the volunteer. First what only that act would say, then what any of them would.
// Acts that are busy with both hands or are not speaking have none; the two who sit at their work (SITS) keep to their own.
const HELP = {
  jug: ['Count the balls for me, pal. Still three? Good.', 'If one comes your way, pal, it\u2019s part of the act.'],
  chair: ['A volunteer! No, you can\u2019t sit on it.', 'Don\u2019t lean on me, pal. That\u2019s a chair up there.'],
  fire: ['A volunteer! You\u2019ve no hairspray in, have you?', 'Stand there, pal. If you smell burning, that\u2019s normal.'],
  unicycle: ['A volunteer! If I come down, I come down on you.', 'You look tall, pal. Come and be shorter than me.'],
  escape: ['Check that padlock for me, pal. Not that well.', 'A volunteer! Did anybody give you a key? No? Good.'],
  magic: ['You\u2019re over the rope, so you\u2019re the volunteer.', 'Think of a card, pal. A simpler one.'],
  caric: ['Sit down, pal. Which side is the good one?', 'Hold still. I\u2019ll be kind. Kind of.', 'Don\u2019t smile, pal. I charge by the tooth.'],
  poet: ['A poem? Give me a word. Not that one.', 'Three minutes a poem. Four if it has to rhyme.', 'What\u2019s your name, pal? I\u2019ll find a rhyme for it.'],
  statue: null, quartet: null, acap: null, oneman: null, piper: null, disco: null, stat: null, pipe: null};
const SITS = /^(caric|poet)$/;
const ANY = ['A volunteer! Give him a hand, he looks feart.', 'You, sir. Yes, you. Hold this and don\u2019t help.',
  'A brave man steps up. What\u2019s your name? Never mind.', 'Stand there, pal. If it goes wrong, you never saw me.',
  'He came up all by himself, ladies and gentlemen!', 'A big hand for the man with nowhere to be!',
  'You\u2019ll do, pal. The last one fainted.', 'Are you here for the show, or are you the show?',
  'Here he is! We rehearsed this. He\u2019s forgotten.', 'Don\u2019t look at me, pal. Look at them. Wave.'];
// Who said what, and how long ago, over all the acts: nothing comes twice until everything in its list has been said,
// and after that it is one of the three not heard for longest.
const TOLD = new Map();
let nth = 0;
const fresh = l => l.some(t => !TOLD.has(t));
function deal(l) {
  const o = l.map(t => [TOLD.get(t) || -1 - rnd(), t]).sort((a, b) => a[0] - b[0]);
  const t = o[o[0][0] < 0 ? 0 : Math.floor(rnd() * Math.min(3, Math.ceil(l.length / 3)))][1];
  TOLD.set(t, ++nth);
  return t;
}
// an act's own lines first, then those that anybody would say
const line = (own, any) => deal(fresh(own) ? own : own.concat(any));
// what is on, by the kind of act, for the line when you first walk into a place
const BILL = {
  unicycle: 'Somebody on a very tall unicycle is setting fire to things.',
  escape: 'A man is about to get out of some chains.',
  magic: 'A magician, inside a rope nobody may cross.',
  statue: 'A silver statue that moves for a coin.',
  piper: 'A piper, and benches to hear him from.',
  quartet: 'A string quartet. Mind the cello.',
  acap: 'Five voices and not one instrument.',
  caric: 'A caricaturist. Nobody likes their own.',
  poet: 'A poet with a typewriter. Poems while you wait.',
  oneman: 'A one-man band, every bit of him playing.',
  disco: 'A silent disco tour. All you hear is the feet.'};
// and where there is no act, or none that we know
const PLACE = {
  mile: 'Shut to traffic and open to anybody with a hat.',
  wps: 'The big circle is here. Mind the edge of it.',
  hunter: 'A small square with a large opinion of itself.',
  mound: 'Three shows at once and a queue for none of them.',
  grass: 'Tables out, music on, and the rain not yet.',
  bristo: 'A queue for everything and a flyer for the rest.',
  gsq: 'Deckchairs, a garden and a show behind every hedge.',
  meadow: 'Tents on the grass and a smell of onions.',
  band: 'The gardens, and a stage with the Castle for a backdrop.',
  sas: 'The festival has got as far as the New Town.',
  asm: 'A box office, and a queue that knows why it is there.'};
const TIER_A = ['mile', 'wps', 'hunter', 'mound', 'grass', 'bristo'];
const DOES = ['stand', 'wait', 'idle', 'stand', 'idle', 'lookabout', 'wait', 'photo', 'stand'];

/* ---------- the rings ---------- */
const count = r => {
  if (r.count) return r.count();
  let n = 0;
  for (const q of r.q) if (q.w && !q.w.gone) n++;
  return n;
};
function ringOf(r) {
  let s = RS.get(r);
  if (!s) {
    s = {d: 1e9, n: 0, by: 0, inn: 0, out: 0, len: -1, drift: 8 + rnd() * 14, come: 0, tries: 0, look: 0, ran: 0, snd: {}};
    RS.set(r, s);
    wrap(r, s);
  }
  if (s.len !== r.q.length) {
    // the band people stand in: from the performer's own circle out to a step beyond the last row
    let lo = 1e9, hi = 0;
    for (const q of r.q) { const d = Math.hypot(q.x - r.x, q.z - r.z); if (d < lo) lo = d; if (d > hi) hi = d }
    const ar = r.a && r.a.r || 0;
    s.len = r.q.length;
    s.inn = (ar && lo < 1e8 ? Math.min(ar, lo) : ar || (lo < 1e8 ? lo : 0)) - .5;
    s.out = (hi || r.r || 0) + 1;
  }
  return s;
}
// every cue of a ring is heard as well as seen, and the fuller the ring the louder
function wrap(r, s) {
  const was = r.cue;
  if (typeof was !== 'function') return;
  r.cue = function (kind, secs) {
    const out = was.apply(this, arguments);
    try { heard(r, s, kind, secs || 2.2) } catch (e) { /* no sound is no harm */ }
    return out;
  };
}
// how many of a ring stand within a couple of steps of you: a crowd is only cover if you are in among it
function beside(r) {
  let n = 0;
  for (const q of r.q) if (q.w && !q.w.gone && !q.w.walkin && Math.hypot(q.w.x - PL.x, q.w.z - PL.z) < 2.6) n++;
  return n;
}
const NEED = FE.LITE ? 4 : 6;                    // a phone's rings are a third of the size
const cover = s => s && s.n >= NEED && s.by >= 2 && s.d >= s.inn && s.d <= s.out;

/* ---------- 1. a crowd to hide in ---------- */
// Who is after you, and how near. A crowd hides nobody with a hand on his collar, so with somebody this close it does not begin:
const CLOSE = 5;
// and some never lose you at all: the ones a job has set on you, a boss, a steward.
const loses = f => !f.law && !f.boss && !f.stay && !f.jobbed && !X.job;
const AFTER = {near: 1e9, any: false, rival: false, never: false};
function after() {
  AFTER.near = 1e9; AFTER.any = AFTER.rival = AFTER.never = false;
  for (const f of fans) {
    // an officer on the ground beside you: his pals know well enough where you are (js/polis.js holds to that too)
    if (f.team === 'police' && f.state === 'down' && Math.hypot(f.x - PL.x, f.z - PL.z) < 14) AFTER.never = true;
    if (f.state !== 'chase' || f.team === 'hearts' || f.team !== 'police' && f.tg && f.tg !== PL) continue;
    const d = Math.hypot(f.x - PL.x, f.z - PL.z);
    AFTER.near = Math.min(AFTER.near, d); AFTER.any = true;
    if (f.team !== 'police') { AFTER.rival = true; if (d < 45 && !loses(f)) AFTER.never = true }
  }
  return AFTER;
}
// The other lot cannot pick you out while you are hidden: whoever was after you gives it up, as he does in js/crew.js when he has not
// seen you for a while, and nobody new knows you unless he walks right into you.
function blind() {
  for (const f of fans) {
    if (f.team === 'hearts' || f.team === 'police' || !loses(f) || Math.hypot(f.x - PL.x, f.z - PL.z) < 2.2) continue;
    if (f.state === 'chase' && (!f.tg || f.tg === PL)) { f.state = 'wander'; f.node = null; f.lost = 0; f.tok = 0; f.wu = 0 }
    if (f.state !== 'chase') { f.los = false; f.lt = .3; f.seen = 0 }
  }
}
// The police have lost sight of you here: they run on past the crowd and look about there, and not at your elbow.
function past(r) {
  const P = PO.P;
  if (!P || P.st !== 'chase') return;
  let c = null, cd = 1e9;
  for (const f of P.cops || []) { const d = Math.hypot(f.x - PL.x, f.z - PL.z); if (f.state !== 'down' && d < cd) { cd = d; c = f } }
  if (!c) return;
  const out = Math.atan2(PL.x - r.x, PL.z - r.z), on = Math.atan2(PL.x - c.x, PL.z - c.z);
  let best = null, bs = -9;
  for (const o of [1.3, -1.3, .9, -.9, 1.7, -1.7]) for (const l of [20, 14]) {
    const t = out + o, x = PL.x + Math.sin(t) * l, z = PL.z + Math.cos(t) * l, k = Math.cos(turn(t, on)) + l * .02;
    if (k > bs && onFoot(x, z)) { bs = k; best = [x, z] }
  }
  if (best) { P.lx = best[0]; P.lz = best[1] }
  P.lost = Math.max(P.lost || 0, 2.6);     // out of sight long enough: js/polis.js starts to look for you
}
let still = 0, hid = null, told = -99, pulse = 0, first = 1, hp = 100, hitAt = -99;
const shuffled = [];
function crowd(dt, sp) {
  let at = null;
  if (PL.hp < hp - .5 || PL.down > 0) hitAt = clock;             // a blow gives you away
  hp = PL.hp;
  if (!BK.on && !W.room) for (const r of RINGS) if (cover(RS.get(r))) { at = r; break }
  const w = at ? after() : AFTER;
  const quiet = at && sp < .8 && PL.run < .3 && !PL.on && !X.sten && !(PL.atk < 1) && !PL.block && !(PL.down > 0)
    && !(PL.nab > 0) && clock - hitAt > 2.5 && w.near > CLOSE && !w.never;
  still = quiet ? still + dt : 0;
  if (still >= (hid === at || w.any ? 1.2 : 2)) {                // with somebody after you, heads close in a wee bit quicker
    if (hid !== at) {
      const st = PO.P && PO.P.st || 'idle', real = w.rival || /chase|search|coming|scene/.test(st);
      hid = at; pulse = 0; closeUp(at);
      if (clock - told > 20 && (real || first && st === 'idle')) { told = clock; first = 0; FE.toast('Lost in the crowd.') }
      FE.hide(3); past(at);
    }
    if ((pulse -= dt) <= 0) { pulse = 1; FE.hide(3) }
    blind();
  } else hid = null;
  // two or three of the nearest shuffle half a step towards you, and back when you go
  for (let i = shuffled.length - 1; i >= 0; i--) {
    const o = shuffled[i], w = o.w;
    if (w.gone || o.q.w !== w) { shuffled.splice(i, 1); continue }
    if (!edge(w, hid ? o.x : o.q.x, hid ? o.z : o.q.z, dt) && !hid) shuffled.splice(i, 1);
  }
}
// one small step at a time towards a point; false when they are there
function edge(w, x, z, dt) {
  const dx = x - w.x, dz = z - w.z, d = Math.hypot(dx, dz), k = Math.min(d, dt * .55);
  if (d < .02) return false;
  w.x += dx / d * k; w.z += dz / d * k;
  if (d > .06) w.v = .5;                           // feet that step, not feet that slide
  return true;
}
// whoever you shouldered out of the row steps back into it once you have moved on
function tidy(dt) {
  for (const r of RINGS) {
    const s = RS.get(r);
    if (!s || s.d > 20 + (s.out || 0)) continue;
    for (const q of r.q) {
      const w = q.w;
      if (!w || w.gone || w.walkin || !w.fixed) continue;
      const off = Math.hypot(q.x - w.x, q.z - w.z);
      if (off > .16) w.back1 = 1;
      if (!w.back1 || shuffled.some(o => o.w === w)) continue;
      if (Math.hypot(q.x - PL.x, q.z - PL.z) < .95) continue;           // you are standing in their place
      if (!edge(w, q.x, q.z, dt)) w.back1 = 0;
    }
  }
}
function closeUp(r) {
  if (shuffled.length) return;
  const l = [];
  for (const q of r.q) {
    const w = q.w;
    if (!w || w.gone || w.walkin || !w.fixed) continue;
    const d = Math.hypot(q.x - PL.x, q.z - PL.z);
    if (d > 1 && d < 2.6) l.push([d, q]);
  }
  l.sort((a, b) => a[0] - b[0]);
  for (const [d, q] of l.slice(0, 3)) {
    const k = Math.min(.5, d - .9) / d;
    shuffled.push({w: q.w, q, x: q.x + (PL.x - q.x) * k, z: q.z + (PL.z - q.z) * k});
  }
}

/* ---------- 2. the circle you must not ride through ---------- */
function actOf(a) {
  let s = AS.get(a);
  if (!s) AS.set(a, s = {rode: -99, huff: 0, vol: 0, how: ''});
  return s;
}
// is this act in the huff with you? (its hat is shut while it is)
export const huffy = a => { const s = AS.get(a); return !!s && s.huff > 0 };
// While an act is stopped its show stands still. Every act of ours runs its show off the act's own clock (a.t), so that clock is held
// for as long as `a.stopped` is above nothing; the performer still breathes. But nobody is stopped with his feet or his torches in the
// air: the clock runs on to the next moment in the list, and is held there. For the unicycle (js/festacts1.js: a show of 40 s, a cascade
// from 14 to 27.4 that comes round to the same picture every 2.94 s, two high throws): [from, held at], and `round`: how to leave out
// whole turns of the cascade, so that he catches all three within a few seconds. `flick`: the flames still move while he waits.
const CATCH = {unicycle: {show: 40, runs: [[10, 11.6], [13.6, 28.15], [28.24, 30.55], [30.8, 33.05], [36, 37.3]], round: [14.6, 27.4, 2.94],
  flick: [13.6, 33.5, .04]}};
function catching(a, c) {
  let u = a.t % c.show;
  const [r0, r1, turnS] = c.round;
  if (u > r0 && u < r1 - turnS) { const n = Math.floor((r1 - u) / turnS) * turnS; a.t += n; u = a.t % c.show }
  if (a.pu !== undefined) a.pu = u;                              // and no applause for it
  return c.runs.some(([from, to]) => u >= from && u < to);
}
function holds(a) {
  const d = a.def;
  if (!d || d.holds || typeof d.tick !== 'function') return;
  const was = d.tick;
  d.holds = 1;
  d.tick = function (a, dt) {
    const c = CATCH[a.kind];
    if (a.stopped > 0) {
      if (a.heldAt === undefined && !(c && catching(a, c))) a.heldAt = a.t;
      if (a.heldAt !== undefined) {
        a.t = a.heldAt;
        if (c) {
          const u = a.t % c.show;
          if (u > c.flick[0] && u < c.flick[1]) a.t += Math.sin(clock * 7) * c.flick[2];
          if (a.pu !== undefined) a.pu = a.t % c.show;
        }
      }
    } else a.heldAt = undefined;
    return was.call(this, a, dt);
  };
}
const LOCK = {x: 0, z: 0, r: 2.2, a: null};
function hatOf(a) {
  if (a.hat && a.hat.x !== undefined) return a.hat;
  if (a.kind === 'quartet' && a.x0 !== undefined) return {a, x: a.x0, z: a.z0};       // their open case
  const o = FE.old;
  if (o && o.hats) for (const h of o.hats) if (h.a === a) return h;
  return null;
}
const REACH = {poet: 1.75};                      // he sits behind a desk: whoever stands at the front of it is his customer
function circles(dt, sp) {
  let sulk = null;
  for (const a of ACTS) {
    if (a.stopped > 0) a.stopped = Math.max(0, a.stopped - dt);
    const s = AS.get(a);
    if (s && s.huff > 0) {
      if ((s.huff -= dt) <= 0 && a.hat && a.hat.until === 1e9) a.hat.until = s.was || 0;
      const h = !sulk && !BK.on && hatOf(a);
      if (h && Math.hypot(h.x - PL.x, h.z - PL.z) < 2.2) sulk = a;
    }
    if (!(a.r > 0)) continue;
    const d = Math.hypot(a.x - PL.x, a.z - PL.z);
    if (d > 64) { if (s) s.vol = 0; continue }             // a visit is over when the act is out of sight
    const near = REACH[a.kind] || a.r - .6;
    if (d >= Math.max(a.r, near) || W.room) continue;
    const v = BK.on ? Math.abs(BK.v) : sp, fast = d < a.r && (BK.on ? v > .6 : PL.run > .5 && sp > 3.2);
    if (fast) {
      if (v > 2.2) FE.slow(.5);
      if (!PLAYS_ON.test(a.kind)) a.stopped = Math.max(a.stopped || 0, 1.5);
      const t = actOf(a);
      if (clock - t.rode > 8) barge(a, t);
      t.rode = clock;
    } else if (!BK.on && d < near && sp < 3) {
      const t = actOf(a), l = a.kind in HELP ? HELP[a.kind] : [];
      if (l && !t.vol && t.huff <= 0 && !(a.stopped > 0) && X.on && !X.talk) {
        t.vol = 1; hush(a, 6);
        FE.bubble(a, line(l, SITS.test(a.kind) ? [] : ANY), 3.4);
        cue(a.ring, 'laugh', 2);
      }
    }
  }
  // the hat of an act in the huff: while you stand by it the use key is ours (see lock) and the coin stays in your pocket
  LOCK.a = sulk;
  if (sulk) { LOCK.x = PL.x; LOCK.z = PL.z }
}
function ringFor(a) {
  if (a.ring) return a.ring;
  for (const r of RINGS) if (r.a === a) return r;
  return null;
}
// their patter waits: one thing said at a time (the old acts keep that clock in `t`, ours in `sayT`)
function hush(a, secs) {
  if (a.sayT !== undefined) a.sayT = Math.max(a.sayT, secs);
  else if (!a.def && a.t !== undefined) a.t = Math.max(a.t, secs);
}
function barge(a, t) {
  if (!PLAYS_ON.test(a.kind)) a.stopped = 6;
  t.huff = 20; t.how = BK.on ? 'bike' : 'run';
  hush(a, 8);
  if (PLAYS_ON.test(a.kind)) FE.toast('The piper plays straight on, and gives you a look.');
  else if (!MUTE.test(a.kind)) FE.bubble(a, line(a.kind === 'magic' ? ROPE : [], OFFICE), 3.4);
  if (a.hat && a.hat.until < 1e8) { t.was = a.hat.until; a.hat.until = 1e9 }      // the hat is shut: see lock
  const r = ringFor(a);
  if (!r) return;
  const s = ringOf(r);
  if (r.cue) r.cue('gasp', 1.4); else try { heard(r, s, 'gasp', 1.4) } catch (e) { /* no sound is no harm */ }
  s.look = 4.2;
  for (const q of r.q) if (q.w && !q.w.gone && q.w.fixed) q.w.gawk = 2.6 + rnd() * 1.4;
}
// whoever turned to stare turns back to the show
function stares(dt) {
  for (const r of RINGS) {
    const s = RS.get(r);
    if (!s || !(s.look > 0) || (s.look -= dt) > 0) continue;
    for (const q of r.q) if (q.w && !q.w.gone && q.w.fixed) { q.w.gawk = 0; q.w.ty = q.yaw }
  }
}
// The hat sulks for twenty seconds. The hat is not ours, so this is a thing of our own that sits on top of it:
// it is wherever you are while you stand by the hat of an act in the huff, so it is always the nearest thing to use.
function lock() {
  FE.thing({
    get x() { return LOCK.x }, get z() { return LOCK.z }, r: 2.2,
    on: () => !!LOCK.a && !BK.on,
    say: () => 'Offer a coin',
    use() {
      const a = LOCK.a;
      if (!a) return;
      if (PLAYS_ON.test(a.kind)) FE.toast('He shakes his head and never misses a note.');
      else if (MUTE.test(a.kind)) FE.toast('Not a flicker. That hat is shut to you for a bit.');
      else FE.bubble(a, AS.get(a).how === 'bike' ? 'Keep it. Buy a bell for that bike.' : 'Keep it. Put it towards some manners.', 3);
    }});
}

/* ---------- 3. drift: one leaves, one comes ---------- */
// a straight walk that crosses no building and no open road
function onFoot(x, z) {
  const c = cell(x, z);
  return c === 0 || c === 1 && (shut(x, z) || !!FE.openAt && FE.openAt(x, z));      // openAt: West Parliament Square is no road
}
function clearWalk(ax, az, bx, bz) {
  const n = Math.ceil(Math.hypot(bx - ax, bz - az) * 2);
  for (let i = 0; i <= n; i++) if (!onFoot(ax + (bx - ax) * i / n, az + (bz - az) * i / n)) return false;
  return true;
}
function drift(dt) {
  for (const r of RINGS) {
    const s = RS.get(r);
    if (!s || s.d > 70) continue;
    if (s.come > 0 && (s.come -= dt) <= 0) arrive(r, s);
    if ((s.drift -= dt) > 0) continue;
    s.drift = (12 + rnd() * 18) * (s.len < 10 ? 2 : 1);      // a handful round an easel do not come and go like a big ring
    if (s.n >= Math.max(5, s.len * .7)) leave(r);    // the ring never thins below seven in ten through us
    s.come = 3 + rnd() * 5; s.tries = 4;
  }
}
function leave(r) {
  let best = null, bd = -1;
  for (const q of r.q) {
    const w = q.w;
    if (!w || w.gone || w.walkin || !w.fixed || w.gawk > 0 || Math.hypot(q.x - PL.x, q.z - PL.z) < 3) continue;
    const d = (q.row || 0) * 10 + Math.hypot(q.x - r.x, q.z - r.z) + rnd() * .6;   // the back row first
    if (d > bd) { bd = d; best = q }
  }
  if (!best) return;
  const w = best.w, ox = w.x, oz = w.z, out = Math.atan2(w.x - r.x, w.z - r.z);
  let yaw = null;
  for (const o of [0, .45, -.45, .9, -.9]) {
    const t = out + o + (rnd() - .5) * .2;
    if (clearWalk(ox, oz, ox + Math.sin(t) * 12.5, oz + Math.cos(t) * 12.5)) { yaw = t; break }
  }
  if (yaw === null) return;
  best.w = null; w.shy = 0;
  w.fixed = 0; w.stay = 0; w.keep = 0; w.rest = 0; w.stand = null; w.does = 'idle'; w.off = 0; w.way = null;
  // straight out for twelve metres, then one of the passers-by again: the street takes them from there
  w.think = function (dt) {
    this.wait = 0; this.off += dt;
    if (this.fear > 0 || this.off > 20 || Math.hypot(this.x - ox, this.z - oz) > 12) { delete this.think; return }
    this.ty = yaw; this.want = this.pace;
  };
}
// One arrives. Best of all somebody who is passing by anyway: they stop and come over. Failing that somebody new, from where you are
// not looking. Either way they come straight in from behind: nobody walks across the performer.
function arrive(r, s) {
  const empty = [];
  for (const q of r.q) if (!q.w || q.w.gone) empty.push(q);
  if (!empty.length || !faces().some(ready)) return;
  const b = passer(r, empty);
  if (b) { comeOver(b[0], b[1]); return }
  for (let k = 0; k < 14; k++) {
    const q = pick(empty), t = Math.atan2(q.x - r.x, q.z - r.z) + (rnd() - .5) * 2.2, l = 10 + rnd() * 16;
    const x = q.x + Math.sin(t) * l, z = q.z + Math.cos(t) * l;
    if (!onFoot(x, z) || !unseen(x, z, Math.hypot(x - PL.x, z - PL.z)) || !clearWalk(x, z, q.x, q.z)) continue;
    comeOver(new Walker({x, z}, {yaw: Math.atan2(q.x - x, q.z - z), does: 'stand', name: FE.who(q.x, q.z, r.q)}), q);
    return;
  }
  if (--s.tries > 0) s.come = 2.5;
}
// the nearest single passer-by within thirty metres who could walk straight to an empty place, and that place
function passer(r, empty) {
  const near = [];
  for (const w of folk) {
    if (w.gone || w.keep || w.stay || w.fixed || w.post || w.pal || w.grp || w.sat || w.goal || w.net || w.pram || w.dog || w.fear > 0) continue;
    if (w.team !== 'folk' || w.off || w.hasOwnProperty('think')) continue;
    const dx = w.x - r.x, dz = w.z - r.z, d = Math.hypot(dx, dz);
    if (d < 30 && d >= r.r + 1.5) near.push([d, w, Math.atan2(dx, dz)]);
  }
  // the long looks (is the way clear, does anybody walk with them) only for the nearest few, and never beside somebody with the same body
  near.sort((a, b) => a[0] - b[0]);
  for (const [, w, t] of near.slice(0, 6)) {
    let q = null, qa = 1.1;
    for (const e of empty) { const u = Math.abs(turn(Math.atan2(e.x - r.x, e.z - r.z), t)); if (u < qa && !twin(r, e, w.name)) { qa = u; q = e } }
    if (!q || !clearWalk(w.x, w.z, q.x, q.z) || folk.some(f => f.pal === w)) continue;
    return [w, q];
  }
  return null;
}
const twin = (r, e, name) => r.q.some(o => o.w && !o.w.gone && o.w.name === name && Math.hypot(o.x - e.x, o.z - e.z) < 1.3);
function comeOver(n, q) {
  n.keep = 1; n.walkin = 1; n.own2 = 'stand'; n.i2 = Math.floor(rnd() * 8); n.off = 0; n.way = null; n.rest = 0; q.w = n;
  n.think = function (dt) {
    this.wait = 0; this.off += dt;
    const dx = q.x - this.x, dz = q.z - this.z, d = Math.hypot(dx, dz);
    if (this.fear > 0 || this.off > 45 || q.w !== this) {     // never got there: a passer-by after all
      if (q.w === this) q.w = null;
      this.keep = 0; this.walkin = 0; this.shy = 0; delete this.think; return;
    }
    if (d < .3) {                                      // in the row: one of the audience from here on
      this.x = q.x; this.z = q.z; this.ty = q.yaw; this.want = 0; this.rest = 1e6; this.stay = 1; this.fixed = 1; this.walkin = 0;
      this.off = 0; this.does = this.own2 = pick(DOES);
      delete this.think; FE.calm(this); return;
    }
    this.ty = Math.atan2(dx, dz); this.want = Math.min(this.pace, .4 + d);
  };
}

/* ---------- 4. what each place sounds like ---------- */
let own = 0, bufs = null;
// a murmur by place, through the same door the Mile and the match use; we only ever raise it
function murmur() {
  let v = 0;
  if (!W.room) {
    for (const r of RINGS) {
      const s = RS.get(r);      // the old rings of the Mile count in full, as js/fringe.js counts them
      if (s && s.d < 60 && s.len) v = Math.max(v, .26 * (1 - s.d / 60) * (r.fest ? .35 + .65 * Math.min(1, s.n / Math.max(6, s.len * .7)) : 1));
    }
    for (const p of FE.places) if (p.near) v = Math.max(v, .13 * (1 - p.d / (p.r + 30)));
  }
  v = v < .02 ? 0 : Math.round(v * 50) / 50;
  if (!X.floor || X.floor === own || v > X.floor) X.floor = own = v;
  else own = 0;
}
// The murmur must not outlast the place. Our own tick stops when no place is near and never runs indoors,
// so this one small check rides on the game's list of add-ons instead: if the murmur is ours and you have gone, it stops.
let wd = 0;
function festplayAway() {
  if (!own) return;
  if (X.floor !== own) { own = 0; return }
  if (W.room) { X.floor = own = 0; return }
  if ((wd = (wd + 1) % 20)) return;
  for (const p of FE.places) if (p.near) return;
  X.floor = own = 0;
}
// hands, laughter and a drawn breath: three short stretches of made noise, built the first time one is wanted
function make(A) {
  const sr = A.sampleRate, buf = secs => A.createBuffer(1, Math.floor(sr * secs), sr);
  // clapping: some thirty pairs of hands, each at its own pace, each clap a few thousandths of a second of noise
  const clap = buf(2.4), c = clap.getChannelData(0);
  for (let h = 0; h < 30; h++) {
    const gap = sr / (3 + rnd() * 1.8), amp = .35 + rnd() * .65;
    for (let t = rnd() * gap; t < c.length - 600; t += gap * (.92 + rnd() * .16)) {
      const i0 = Math.floor(t);
      for (let i = 0; i < 560; i++) c[i0 + i] += (rnd() * 2 - 1) * amp * Math.exp(-i / 110);
    }
  }
  for (let i = 0; i < c.length; i++) c[i] *= .22;
  // laughter: a dozen people, each a run of four to seven falling "ha"s
  const laugh = buf(2.2), l = laugh.getChannelData(0);
  for (let p = 0; p < 12; p++) {
    let f = 150 + rnd() * 210, t = rnd() * .7 * sr, a = .5 + rnd() * .5;
    const beat = sr / (4.4 + rnd() * 2), n = 4 + Math.floor(rnd() * 4), len = Math.floor(beat * .55);
    for (let k = 0; k < n && t + len < l.length; k++, t += beat, f *= .955, a *= .84) {
      const i0 = Math.floor(t);
      for (let i = 0; i < len; i++) {
        const ph = i / sr * f, e = Math.sin(Math.PI * i / len) ** 1.5;
        l[i0 + i] += ((ph % 1) * 2 - 1 + (rnd() - .5) * .9) * e * a * .12;
      }
    }
  }
  // a breath drawn by everybody at once: plain noise, shaped when it is played
  const air = buf(1), b = air.getChannelData(0);
  for (let i = 0; i < b.length; i++) b[i] = rnd() * 2 - 1;
  return {clap, laugh, air};
}
// kind -> [which noise, filter, its pitch, its sharpness, how loud, shortest and longest it lasts]
const NOISE = {
  clap: ['clap', 'bandpass', 1750, .7, .5, 1.4, 5], cheer: ['clap', 'bandpass', 1750, .7, .42, 1.6, 5],
  laugh: ['laugh', 'bandpass', 950, .55, .5, 1.2, 2.1], gasp: ['air', 'bandpass', 520, 1.4, .22, .55, .7]};
function heard(r, s, kind, secs) {
  const N = NOISE[kind], k = N && S.desk && S.desk();
  if (!N || !k || !k.A || k.A.state !== 'running' || !k.G || X.quiet || W.room) return;
  const dx = r.x - PL.x, dz = r.z - PL.z, d = Math.hypot(dx, dz);
  if (d > 40 || s.snd[kind] > clock) return;
  const full = r.q.length ? Math.min(1, count(r) / Math.max(8, r.q.length * .75)) : 0;
  if (full <= 0) return;
  const A = k.A, t = A.currentTime, dur = Math.min(N[6], Math.max(N[5], secs)), g = N[4] * (1 - d / 40) ** 1.5 * (.25 + .75 * full);
  if (g < .004) return;
  s.snd[kind] = clock + dur * .7;
  if (!bufs) bufs = make(A);
  const src = A.createBufferSource(), f = A.createBiquadFilter(), v = A.createGain(), p = A.createStereoPanner(), b = bufs[N[0]];
  src.buffer = b; src.loop = dur > b.duration - .3;
  f.type = N[1]; f.frequency.value = N[2]; f.Q.value = N[3];
  v.gain.setValueAtTime(0, t);
  v.gain.linearRampToValueAtTime(g, t + (kind === 'gasp' ? .09 : .22));
  v.gain.setValueAtTime(g, t + dur * .55);
  v.gain.linearRampToValueAtTime(0, t + dur);
  p.pan.value = Math.max(-1, Math.min(1, (dx * Math.cos(PL.yaw) - dz * Math.sin(PL.yaw)) / Math.max(d, 5))) * .7;
  src.connect(f).connect(v).connect(p).connect(k.G.world || k.G.hits);
  src.start(t, src.loop ? rnd() * (b.duration - .2) : 0);
  src.stop(t + dur + .05);
}

/* ---------- 5. arriving ---------- */
const met = {};
let nextLine = 0;
function arrivals() {
  if (!X.on || X.talk || X.job || X.shot || X.quiet || W.room || clock < nextLine) return;     // not in the middle of something: it keeps
  const m = FE.mem(), seen = m.seen || (m.seen = {}), got = m.got || (m.got = {});
  if (!got.round && TIER_A.every(k => seen[k])) {
    got.round = 1; nextLine = clock + 8;
    if (FE.SV) FE.SV.quid = (FE.SV.quid || 0) + 10;
    FE.toast('Every big pitch of the festival seen. One flyer had \u00a310 folded in it.', 1);
    FE.keep();
    return;
  }
  // one line at a time, the smallest place first. The High Street runs through the squares: its own line waits till you are out of them
  let p = null, others = 0;
  for (const q of FE.places) if (q.here && q.id !== 'mile') others++;
  for (const q of FE.places) {
    if (!q.here || met[q.id] || q.id === 'mile' && others) continue;
    if (seen[q.id]) { met[q.id] = 1; continue }
    if (!p || q.r < p.r) p = q;
  }
  if (!p) return;
  met[p.id] = seen[p.id] = 1; nextLine = clock + 8;
  let what = PLACE[p.id] || '';
  if (p.id !== 'mile') for (const a of FE.acts) {
    if ((a.place && a.place.id || a.place) !== p.id || !BILL[a.kind] || a.def && a.def.standIn) continue;
    what = BILL[a.kind]; break;
  }
  FE.toast(`${p.name || 'The festival'}. ${what}`.trim(), 1);
  FE.keep();
}

/* ---------- 6. in a chase a crowd is cover ---------- */
let wasChased = false;
function chase() {
  const c = !!FE.chased() && !BK.on && !W.room;
  if (!c) { if (wasChased) for (const r of RINGS) { const s = RS.get(r); if (s) s.ran = 0 } wasChased = false; return }
  wasChased = true;
  if (PL.nab > 0 || after().near < CLOSE) return;            // too close: they see where you went
  for (const r of RINGS) {
    const s = RS.get(r);
    if (!s || s.ran || !cover(s)) continue;
    s.ran = 1;
    FE.hide(1.5);
  }
}

/* ---------- every frame, while a place is near ---------- */
export function tick(dt) {
  clock += dt;
  const sp = Math.hypot(PL.vx, PL.vz);
  if ((q4 -= dt) <= 0) {
    q4 = .25;
    gather();
    for (const r of RINGS) {
      const s = ringOf(r);
      s.d = Math.hypot(r.x - PL.x, r.z - PL.z);
      if (s.d < 80) s.n = count(r);
      s.by = s.d <= s.out + 1 ? beside(r) : 0;
    }
    murmur();
    arrivals();
    chase();
  } else for (const r of RINGS) { const s = RS.get(r); if (s) s.d = Math.hypot(r.x - PL.x, r.z - PL.z) }
  crowd(dt, sp);
  tidy(dt);
  circles(dt, sp);
  stares(dt);
  if (!FE.LITE) drift(dt);
}
// for whoever tests this: what the file thinks is going on
export const peek = () => ({hid: !!hid, still: +still.toFixed(2), lock: !!LOCK.a, near5: AFTER.near < CLOSE, own, rings: RINGS.length, acts: ACTS.length,
  near: RINGS.map(r => { const s = RS.get(r) || {}; return [Math.round(s.d), s.n, s.by, +(s.inn || 0).toFixed(1), +(s.out || 0).toFixed(1)] }),
  huff: ACTS.map(a => { const s = AS.get(a) || {}; return [a.kind, +(a.stopped || 0).toFixed(1), +(s.huff > 0 ? s.huff : 0).toFixed(1), s.vol || 0, s.how || ''] })});

let begun = 0;
export function init() {
  if (begun) return;
  begun = 1;
  FE.every(tick);
  lock();
  ticks.push(festplayAway);
}
