// The clock of a design, and where the can strayed. In release 12 the thumb could steer it; that is gone, but hearts painted then are put back as they were.
// No game imports. Metres on the wall, x to the right, y up.
const hyp = Math.hypot, clamp = (v, a, b) => v < a ? a : v > b ? b : v;

// how far off the line it was f of the way along everything that was steered, from the notes
export function offAt(n, f, o = [0, 0]) { if (!n || n.length < 4) { o[0] = o[1] = 0; return o; } const m = n.length >> 1, x = clamp(f * m - .5, 0, m - 1), a = Math.floor(x), b = Math.min(m - 1, a + 1), k = x - a; o[0] = (n[a * 2] * (1 - k) + n[b * 2] * k) / 200; o[1] = (n[a * 2 + 1] * (1 - k) + n[b * 2 + 1] * k) / 200; return o; }
// The clock of a design: on, its dabs on the wall [x, y, across, how much...]; hands, which of them are steered. When each dab is due (tt, seconds), the lines to
// follow (legs), and for each dab how far along them it lies (fr, -1 where nobody steered)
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
