// Threads: what charms are strung on. A design is a handle plus up to five threads,
// each with its own material, colour, length and stack of charms.
// THREADS is saved in links by position: only ever add to the end.
const TCOL = COLORS, TCOL_NAMES = COLOR_NAMES;
const strung = (curve, step, f) => { const L = curve.getLength(), n = Math.max(2, Math.round(L / step)), g = new T.Group(); for (let i = 0; i <= n; i++) { const t = i / n, o = f(i, t); if (!o) continue; const w = grp(o), d = curve.getTangentAt(t); w.position.copy(curve.getPointAt(t)); w.rotation.z = Math.atan2(d.y, d.x); g.add(w); } return g; };
const cordTube = (c, r, m) => new T.Mesh(new T.TubeGeometry(c, Math.max(12, Math.round(c.getLength() * 26)), r, 8), m);
const beadG = { chain: new T.TorusGeometry(.055, .016, 8, 18), ball: new T.SphereGeometry(.045, 14, 10), pearl: new T.SphereGeometry(.07, 18, 14), seed: new T.CylinderGeometry(.062, .062, .07, 14) };
const mesh = (g, m) => new T.Mesh(g, m);
// w: how a tail ends. t: the material trails below the last bead. r(curve, colour, isGap)
const THREADS = [
  { n: 'Wax cord', t: 'split', r: (c, k) => grp(cordTube(c, .03, matte(k))) },
  { n: 'Suede', t: 'split', r: (c, k) => flat(c, .1, suedeM(k)) },
  { n: 'Chain', r: (c, k, gap) => strung(c, .09, (i, t) => { if (gap(t)) return; const o = mesh(beadG.chain, metal(k)); o.scale.x = 1.3; o.rotation.x = i % 2 * PI / 2 + .25; return o; }) },
  { n: 'Ball chain', r: (c, k, gap) => strung(c, .098, (i, t) => gap(t) ? null : mesh(beadG.ball, metal(k))) },
  { n: 'Satin ribbon', t: .34, r: (c, k) => { const m = paintCache['sat' + k] ||= new T.MeshPhysicalMaterial({ color: k, roughness: .35, sheen: 1, clearcoat: .3, side: T.DoubleSide }); return flat(c, .2, m); } },
  { n: 'Gingham band', t: .4, cap: .32, r: (c, k) => flat(c, .32, cloth('gingham', k)) },
  { n: 'Phone strap', r: (c, k) => { const L = c.getLength(), n = 24, a = [], b = []; for (let i = 0; i <= n; i++) { const t = i / n, p = c.getPointAt(t), w = Math.sin(Math.min(1, t * L / .6) * PI) * .1; a.push([p.x - w, p.y, p.z]); b.push([p.x + w, p.y, p.z]); } const q = c.getPointAt(Math.min(1, .62 / L)); return grp(cordTube(V3(a), .018, mat(k)), cordTube(V3(b), .018, mat(k)), cyl(.05, .05, .18, metal(SILVER), q.x, q.y, q.z)); } },
  { n: 'Pearl string', r: (c, k, gap) => grp(cordTube(c, .012, matte(WAX)), strung(c, .14, (i, t) => gap(t) ? null : mesh(beadG.pearl, i % 4 === 3 ? glaze(k) : mat('#fff4e6', { roughness: .22, sheen: 1 })))) },
  { n: 'Twisted rope', t: 'knot', r: (c, k) => { const n = Math.max(20, Math.round(c.getLength() * 60)), g = new T.Group(); for (let s = 0; s < 2; s++) { const p = []; for (let i = 0; i <= n; i++) { const q = c.getPointAt(i / n), d = c.getTangentAt(i / n), a = i * .42 + s * PI; p.push([q.x - d.y * Math.cos(a) * .034, q.y + d.x * Math.cos(a) * .034, q.z + Math.sin(a) * .034]); } g.add(cordTube(V3(p), .036, matte(s ? k : shade(k, 1.25)))); } return g; } },
  { n: 'Seed beads', r: (c, k, gap) => grp(cordTube(c, .012, matte(WAX)), strung(c, .082, (i, t) => { if (gap(t)) return; const o = mesh(beadG.seed, mat([k, '#fbf1e2', k, '#f5c93a', '#8fbf3a', '#f286ad'][i % 6])); o.rotation.z = PI / 2; return o; })) },
  { n: 'Lace', t: .42, r: (c, k) => { const m = paintCache['lace' + k] ||= Object.assign(LACE().clone(), { color: new T.Color(k) }); return flat(c, .32, m); } },
  { n: 'Plain band', t: .36, cap: .24, r: (c, k) => flat(c, .24, cloth('plain', k)) },
  { n: 'Stripe band', t: .36, cap: .28, r: (c, k) => flat(c, .28, cloth('stripe', k)) },
];
const never = () => false;
const limits = o => ({ bag: [5, [8, 8, 8, 8, 8]], jeans: [4, [8, 8, 8, 8]], neck: [5, [6, 6, 6, 6, 6]], wrist: [3, [10, 7, 4]] })[o];
// How many the maker offers. Older links may hold five, and still show in full.
const MAXT = { bag: 4, jeans: 4, neck: 4, wrist: 3 }, NOUN = { bag: 'thread', jeans: 'thread', neck: 'strand', wrist: 'ring' };
const BASE = { bag: { m: 0, k: 6 }, jeans: { m: 2, k: 11 }, neck: { m: 2, k: 10 }, wrist: { m: 0, k: 6 } };
const spaceBetween = (a, b) => CHARMS[a.i].a && CHARMS[b.i].a ? .03 : CHARMS[a.i].bead && CHARMS[b.i].bead ? .07 : .12;

// Charm sizes, from tiny to huge. MID is the normal size, the same however many charms there are.
const SIZES = [.5, .62, .74, .87, 1, 1.22, 1.48, 1.8, 2.2], MID = 4, sizeOf = c => SIZES[c.s ?? MID];
// One hanging thread. It leaves the clip, drifts sideways to dx, then drops straight.
function makeThread(th, i, dx, dz, room, kmax, base, unit = kmax) {
  const M = THREADS[th.m], col = TCOL[th.k], n = th.c.length, last = n && !CHARMS[th.c[n - 1].i].bead, g = grp(), obs = [];
  const made = th.c.map((c, j) => makeCharm(c.i, c.k, c.l, !(last && j === n - 1))), gaps = th.c.map((c, j) => j ? spaceBetween(th.c[j - 1], c) : 0), free = th.c.map((c, j) => !CHARMS[c.i].bead && n > 1 && !(j === n - 1));
  let G, H, near = 1; const tail =last ? 0 : M.t === 'split' ? .34 : M.t === 'knot' ? .22 : M.t || (n ? .06 : 0);
  const start = base + [0, .34, .7][th.z] + (n ? 0 : .75); let lead, fit;
  // When a thread gets crowded its charms sit closer, left and right of the cord like a real cluster, before any of them shrink
  for (const c of unit === kmax ? [1] : [1, .9, .8, .7, .6, .5, .42]) {
    near = c; G = gaps.reduce((a, b, j) => a + b * (free[j] || free[j - 1] ? c : 1), 0); H = made.reduce((a, o, j) => a + o.size * sizeOf(th.c[j]) * (free[j] ? c : 1), 0);
    const over = start + G + H * unit + tail - room; lead = over > 0 ? Math.max(n ? base * .85 : .5, start - over) : start; fit = n ? Math.max(.2, Math.min(unit, (room - lead - G - tail) / H)) : 1; if (fit > unit * .97) break;
  }
  let y = -lead, side = 1; const holes = [];
  made.forEach((o, j) => { gaps[j] *= free[j] || free[j - 1] ? near : 1; y -= gaps[j]; const k = fit * sizeOf(th.c[j]), h = o.size * k, step = free[j] ? h * near : h, out = free[j] && near < 1 ? (side = -side) * o.wide * k * Math.min(.52, (1 - near) * 1.1) : 0, hang = last && j === n - 1; o.position.set(dx + out, hang ? y + .03 : y - step / 2, dz + .05 + (out ? (j % 3) * .05 : 0)); if (out) g.add(tor(.045, .013, metal(SILVER), dx + out * .16, y - step / 2, dz + .04)); holes.push([y, y - step]); y -= step; g.add(o); obs.push({ ob: o, k, grow: 1, gv: 0, j, size: h, hang }); });
  const end = last ? holes[n - 1][0] - .02 : y - tail, c = V3([[0, 0, 0], [dx * .55, -lead * .42, dz * .8], [dx, -lead * .86, dz], [dx, (-lead + end) / 2 - .02, dz], [dx, end, dz]]);
  const spots = holes.map(([a], j) => new T.Vector3(dx, a + (j ? gaps[j] / 2 : .04), dz + .1)); spots.push(new T.Vector3(dx, n ? holes[n - 1][1] - .12 : -lead * .92, dz + .1));
  const beads = M.r(c, col, t => { const p = c.getPointAt(Math.min(1, t)).y; return holes.some(([a, b], j) => CHARMS[th.c[j].i].bead && p < a - .02 && p > b + .02); }); g.add(beads);
  if (M.cap) g.add(at(clamp(M.cap), 0, -.03, .02));
  else if (typeof M.t === 'string') { const m = matte(col); g.add(ball(.07, m, 0, -.02, .01, 1.1, 1, 1)); if (n && !last) { g.add(ball(.055, m, dx, y - .03, dz, 1.1, .8, 1)); if (M.t === 'split') g.add(M.r(V3([[dx, y - .02, dz + .01], [dx + .05, y - .2, dz + .03], [dx + .14, end + .06, dz + .02]]), col, never)); } else if (M.t === 'knot' && !n) g.add(ball(.09, m, dx, end, dz)); }
  else if (!last && !n) g.add(ball(.07, metal(SILVER), dx, end, dz));
  g.traverse(o => o.userData.i = i); obs.forEach(e => e.ob.traverse(o => { o.userData.i = i; o.userData.j = e.j; }));
  return Object.assign(g, { ax: 0, az: 0, vx: 0, vz: 0, len: .8 + (lead - y) * .3, obs, i, spots, tight: n > 0 && fit < unit - .01 });
}

// Handle plus threads
function makeRig(s) {
  const h = HANDLES[s.h], root = new T.Group(), sw = new T.Group(), col = METALS[s.hc], n = s.s.length; root.add(sw); root.swing = sw; root.charms = []; root.spots = [];
  const put = (g, x, y, z) => { g.position.set(x, y, z); sw.add(g); root.charms.push(g); g.spots?.forEach((p, j) => root.spots.push({ i: g.i, j, g, p })); };
  if (h.o === 'wrist') s.s.forEach((th, i) => {
    const R = [1.62, .98, .5][i], C = 2 * PI * R, km = (i ? .54 : .84) * (s.old ? 1 : .8), m = th.c.map(c => makeCharm(c.i, c.k, c.l, true)), sp = m.map((_, j) => j ? CHARMS[th.c[j].i].a && CHARMS[th.c[j - 1].i].a ? .05 : i ? .22 : .34 : 0); let W = m.reduce((a, o, j) => a + o.wide * sizeOf(th.c[j]), 0), P = sp.reduce((a, b) => a + b, 0); const f = Math.min(1, C * .9 / (W * km + P)), kf = km * f; W *= kf; P *= f; let a = -(W + P) / 2; const cut = [];
    m.forEach((o, j) => { a += sp[j] * f; const k = kf * sizeOf(th.c[j]), w = o.wide * k, t = .5 - (a + w / 2) / C; cut.push([t - w / 2 / C, t + w / 2 / C]); a += w; const p = loopPt(t, R, 2 * R, 0), g = grp(o); if (CHARMS[th.c[j].i].bead) o.rotation.z = (.5 - t) * 2 * PI; Object.assign(g, { ax: 0, az: 0, vx: 0, vz: 0, len: .8, soft: .5, i, tight: f < .99, obs: [{ ob: o, k, grow: 1, gv: 0, j, size: o.size * k }] }); g.traverse(q => { q.userData.i = i; q.userData.j = j; }); put(g, p.x, p.y - (1.62 - R), .07); });
    for (let j = 0; j <= m.length; j++) { const u = !m.length ? .5 : !j ? cut[0][1] + .022 : j === m.length ? cut[j - 1][0] - .022 : (cut[j - 1][0] + cut[j][1]) / 2, q = loopPt(u, R, 2 * R, 0); root.spots.push({ i, j, g: sw, p: new T.Vector3(q.x, q.y - (1.62 - R), .16) }); }
    const gap = t => cut.some(([x, y]) => t > x + .004 && t < y - .004);
    if (!i) sw.add(h.b(col, gap)); else { const c = V3(Array.from({ length: 49 }, (_, q) => { const p = loopPt(q / 48, R, 2 * R, 0); return [p.x, p.y - (1.62 - R), 0]; })), r = THREADS[th.m].r(c, TCOL[th.k], gap); r.traverse(q => { q.userData.i = i; }); sw.add(r, at(ball(.08, metal(SILVER), 0, 0, 0), 0, -(1.62 - R), .02)); }
  });
  else if (h.o === 'neck') {
    const [R, H, k] = h.l; sw.add(at(h.b(loopCurve(R, H, k), col), 0, -.36), at(tor(.13, .03, GOLD()), 0, -.13, 0, 0, PI / 2), at(tor(.1, .03, GOLD()), 0, -.32));
    s.s.forEach((th, i) => { const o = i - (n - 1) / 2, p = loopPt(.5 - o * (n > 3 ? .105 : n === 3 ? .115 : .13), R, H, k); put(makeThread(th, i, 0, i % 2 ? .05 : .12, 4.86 - .36 + p.y - .12, n > 3 ? .92 : 1, s.x ? .5 : .2, s.old ? undefined : .72), p.x, p.y - .36, 0); });
    // a necklace also takes charms on bare stretches of the loop, as a new strand
    for (const [i, o] of n ? [[0, -(n + 1) / 2], [n, (n + 1) / 2]] : []) { const p = loopPt(.5 - o * .115, R, H, k); root.spots.push({ i, j: 0, fresh: true, g: sw, p: new T.Vector3(p.x, p.y - .62, .1) }); }
  } else {
    sw.add(h.b(col, never)); const gap = [0, .95, .92, .8, .64, .54][n], jeans = h.o === 'jeans';
    s.s.forEach((th, i) => { const o = i - (n - 1) / 2, fan = jeans ? .2 : .13; put(Object.assign(makeThread(th, i, o * (gap - fan), i % 2 ? .1 : .2, (jeans ? 4.35 : 2.9) - h.d, [1, 1, .9, .84, .74, .66][n], (jeans ? .55 : .62) + (s.x ? .28 : 0), s.old ? undefined : jeans ? .68 : [.64, .64, .64, .62, .58, .52][n]), { wall: true, soft: .7 }), o * fan, -h.d + Math.abs(o) * .03, 0); if (jeans) sw.add(tor(.1, .022, metal(SILVER), o * fan, -h.d + .04, 0)); });
  }
  // the big piece sits where everything meets: at the clip, the clasp, or the middle of a necklace
  const spot = h.o === 'wrist' ? [0, .02, .2] : h.o === 'neck' ? [0, loopPt(.5, ...h.l).y - .36, .2] : [0, -h.d + .06, .34]; root.big = { i: 'x', j: 0, big: true, g: sw, p: new T.Vector3(...spot) };
  if (s.x) { const ob = makeBig(s.x), g = grp(ob), k = BIGK[h.o]; g.traverse(q => { q.userData.i = 'x'; q.userData.j = 0; }); put(Object.assign(g, { ax: 0, az: 0, vx: 0, vz: 0, len: 1.1, soft: .35, wall: h.o !== 'neck', i: 'x', obs: [{ ob, k, grow: 1, gv: 0, j: 0, size: 1.4 * k }] }), ...spot); }
  root.traverse(m => { if (m.isMesh) m.castShadow = true; }); return root;
}

// ---- Ready-made starting points, and older designs brought forward ----
const it = (n, k, l) => { const i = cid(n), c = CHARMS[i]; return { i, k: k ?? c.c, l: l || (c.a ? 'A' : c.d || { Letter: 'A', 'Name beads': 'LOVE', Badge: 'BE HAPPY', 'Dog tag': 'RIDE' }[n] || ''), t: '' }; };
const spell = (w, n, ks) => [...w].map((l, i) => it(n, ks[i % ks.length], l));
const START = {
  bag: () => [{ m: 5, k: 0, z: 2, c: [] }, { m: 0, k: 1, z: 0, c: [it('Dotted bead', 4), it('Flower bead', 1), it('Barrel bead', 2), it('Stripe bead', 1)] }, { m: 0, k: 6, z: 1, c: spell('CUTE', 'Cube letter', [0, 6, 3, 1]) }, { m: 2, k: 11, z: 0, c: [it('UFO'), it('Cow')] }],
  jeans: () => [{ m: 2, k: 11, z: 0, c: [it('Dice'), it('Eight ball')] }, { m: 3, k: 11, z: 1, c: [it('Dog tag', 7, 'RIDE')] }, { m: 12, k: 0, z: 1, c: [] }, { m: 2, k: 11, z: 0, c: [it('Tiger fish', 8)] }],
  wrist: () => [{ m: 0, k: 6, z: 0, c: [it('Fried egg'), it('Flower bead', 5), ...spell('LOVE', 'Balloon letter', [0, 2, 3, 4]), it('Clover'), it('Star')] }, { m: 7, k: 1, z: 0, c: [it('Heart bead', 1), it('Goldfish'), it('Heart bead', 0)] }],
  neck: () => [it('Moon'), it('Strawberry'), it('Cat'), it('Star', 5)].map((c, i) => ({ m: 2, k: 10, z: i % 2 ? 1 : 0, c: [c] })),
};
const bringForward = s => { if (!s || s.s || !Array.isArray(s.c)) return s; const o = HANDLES[s.h]?.o || 'neck'; return { ...s, s: o === 'wrist' ? [{ m: 0, k: 6, z: 0, c: s.c }] : s.c.map((c, i) => ({ m: o === 'bag' ? 0 : 2, k: { bag: 6, jeans: 11, neck: 10 }[o], z: i % 2, c: [c] })) }; };
