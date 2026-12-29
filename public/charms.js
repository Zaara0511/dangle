// Everything modelled in 3D: charms, handles, stand, parcel, envelope.
// Links store list positions, so only ever ADD to the end of these lists; never reorder.
const T = THREE;
T.ColorManagement.legacyMode = false;
const PI = Math.PI;

const COLORS = ['#c4203c', '#f286ad', '#f2b632', '#3f8a5c', '#5a9fe0', '#9a7fd8', '#fbf1e2', '#2c2833', '#e8743b', '#8a5230', '#e2b04a', '#d9dce2', '#6d6f78', '#e7a48c', '#7d8a3c', '#a3cf3e', '#a3bd8f', '#1f5a41', '#9fdcc0', '#c4623d', '#1fa9bd', '#1f6fb2', '#173f6b', '#eef0f6', '#6b1426', '#cbb68a', '#1f7a5c', '#a85a1c', '#9a7a86'];
const COLOR_NAMES = ['Cherry', 'Pink', 'Butter', 'Leaf', 'Sky', 'Lilac', 'Cream', 'Ink', 'Tangerine', 'Cocoa', 'Gold', 'Silver', 'Gunmetal', 'Rose gold', 'Olive', 'Lime', 'Sage', 'Forest', 'Mint', 'Terracotta', 'Aqua', 'Ocean', 'Deep sea', 'Pearl', 'Burgundy', 'Champagne', 'Emerald', 'Amber', 'Mauve'];
const METALS = ['#e2b04a', '#d9dce2', '#e7a48c', '#c4203c', '#f286ad', '#5a9fe0', '#9a7fd8', '#2c2833', '#7fcf9a', '#7d8a3c', '#1fa9bd'];
const METAL_NAMES = ['Gold', 'Silver', 'Rose gold', 'Cherry', 'Pink', 'Sky', 'Lilac', 'Ink', 'Mint', 'Olive', 'Aqua'];

const cache = {};
const mat = (c, o = {}) => cache[c + JSON.stringify(o)] ||= new T.MeshPhysicalMaterial({ color: c, roughness: .32, clearcoat: .9, clearcoatRoughness: .14, ...o });
const metal = c => mat(c, { metalness: 1, roughness: .17, clearcoat: 0, envMapIntensity: 1.55 });
const matte = c => mat(c, { roughness: .8, clearcoat: 0, envMapIntensity: .55 });
const GOLD = () => metal('#e2b04a'), INK = () => mat('#2c2833'), CREAM = () => mat('#fbf1e2'), BLUSH = () => mat('#f59ab0');

const grp = (...k) => { const g = new T.Group(); if (k.length) g.add(...k); return g; };
const at = (m, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) => { m.position.set(x, y, z); m.rotation.set(rx, ry, rz); return m; };
const ball = (r, m, x, y, z, sx = 1, sy = 1, sz = 1) => { const o = at(new T.Mesh(new T.SphereGeometry(r, 28, 20), m), x, y, z); o.scale.set(sx, sy, sz); return o; };
const cyl = (a, b, h, m, x, y, z) => at(new T.Mesh(new T.CylinderGeometry(a, b, h, 36), m), x, y, z);
const tor = (r, t, m, x, y, z, arc = PI * 2) => at(new T.Mesh(new T.TorusGeometry(r, t, 12, 40, arc), m), x, y, z);
// Profiles may be listed top-down or bottom-up; the lathe needs bottom-up to face outwards
const lathe = (pts, m) => new T.Mesh(new T.LatheGeometry((pts[0][1] > pts.at(-1)[1] ? [...pts].reverse() : pts).map(p => new T.Vector2(...p)), 48), m);
const tube = (pts, r, m, closed = false, n = 40) => new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(p => new T.Vector3(...p)), closed), n, r, 10, closed), m);
// A puffy enamel slab from a flat outline
const puff = (s, m, d = .1, b = .1, z = 0) => {
  const g = new T.ExtrudeGeometry(s, { depth: d, bevelThickness: b, bevelSize: b * .8, bevelOffset: -b * .4, bevelSegments: 6, curveSegments: 20 });
  g.translate(0, 0, -d / 2 + z); return new T.Mesh(g, m);
};
const shape = f => { const s = new T.Shape(); f(s); return s; };
const poly = (n, f) => shape(s => { for (let i = 0; i <= n; i++) { const [r, a] = f(i / n); s[i ? 'lineTo' : 'moveTo'](r * Math.sin(a), r * Math.cos(a)); } });
const round = (w, h, r) => shape(s => { const x = w / 2, y = h / 2; s.moveTo(-x + r, -y); s.lineTo(x - r, -y); s.quadraticCurveTo(x, -y, x, -y + r); s.lineTo(x, y - r); s.quadraticCurveTo(x, y, x - r, y); s.lineTo(-x + r, y); s.quadraticCurveTo(-x, y, -x, y - r); s.lineTo(-x, -y + r); s.quadraticCurveTo(-x, -y, -x + r, -y); });
const heartS = k => shape(s => { s.moveTo(0, .28 * k); s.bezierCurveTo(.12 * k, .62 * k, .62 * k, .56 * k, .56 * k, .14 * k); s.bezierCurveTo(.52 * k, -.16 * k, .2 * k, -.36 * k, 0, -.56 * k); s.bezierCurveTo(-.2 * k, -.36 * k, -.52 * k, -.16 * k, -.56 * k, .14 * k); s.bezierCurveTo(-.62 * k, .56 * k, -.12 * k, .62 * k, 0, .28 * k); });
const starS = (k, inner = .55) => poly(10, t => [Math.round(t * 10) % 2 ? k * inner : k, t * 2 * PI]);
const flower = (n, r, m, core, z = 0) => { const g = new T.Group(); for (let i = 0; i < n; i++) { const a = i / n * 2 * PI, p = ball(r * .42, m, Math.sin(a) * r * .6, Math.cos(a) * r * .6, z, .78, 1.1, .4); p.rotation.z = -a; g.add(p); } g.add(ball(r * .32, core, 0, 0, z + r * .08, 1, 1, .6)); return g; };
const face = (z, y = 0, w = .15, blush = true) => { const g = grp(ball(.042, INK(), -w, y, z), ball(.042, INK(), w, y, z), tor(.045, .013, INK(), 0, y - .05, z + .01, PI)); g.children[2].rotation.z = PI; if (blush) g.add(ball(.05, BLUSH(), -w - .1, y - .08, z - .02, 1, .7, .4), ball(.05, BLUSH(), w + .1, y - .08, z - .02, 1, .7, .4)); return g; };
// Flat band swept along a path; w is its width in z
function band(pts, w, m, closed) {
  const c = new T.CatmullRomCurve3(pts.map(p => new T.Vector3(...p)), closed), n = 90, v = [], ix = [];
  for (let i = 0; i <= n; i++) { const p = c.getPointAt(i / n); v.push(p.x, p.y, p.z - w / 2, p.x, p.y, p.z + w / 2); if (i < n) { const a = i * 2; ix.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(v, 3)); g.setIndex(ix); g.computeVertexNormals();
  const mm = m.clone(); mm.side = T.DoubleSide; return new T.Mesh(g, mm);
}
function bow(m, k = 1) {
  const loop = s => puff(shape(p => { p.moveTo(0, .03); p.bezierCurveTo(s * .2, .36, s * .62, .4, s * .6, .05); p.bezierCurveTo(s * .6, -.24, s * .2, -.2, 0, -.03); }), m, .1, .08);
  const tail = s => puff(shape(p => { p.moveTo(0, 0); p.quadraticCurveTo(s * .1, -.3, s * .34, -.56); p.lineTo(s * .3, -.42); p.lineTo(s * .13, -.5); p.quadraticCurveTo(0, -.3, -s * .04, 0); }), m, .04, .04, -.05);
  const g = grp(loop(1), loop(-1), tail(1), tail(-1), ball(.12, m, 0, 0, .06, .9, 1.1, .9)); g.scale.setScalar(k); return g;
}
function textTex(ch, fg, bg) {
  const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d');
  x.fillStyle = bg; x.fillRect(0, 0, 256, 256); x.fillStyle = fg; x.font = 'italic 190px Newsreader, Georgia, serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(ch, 124, 138, 230);
  const t = new T.CanvasTexture(c); t.encoding = T.sRGBEncoding; t.anisotropy = 4; return t;
}
const dark = c => { const k = new T.Color(c), h = {}; k.getHSL(h, T.SRGBColorSpace); return h.l > .6 ? '#2c2833' : '#fbf1e2'; };

// n name, g group, c default colour, b(main material, colour, letter) => object
const CHARMS = [
  { n: 'Heart', g: 'Sweet', c: 0, b: m => puff(heartS(1), m, .06, .2) },
  { n: 'Star', g: 'Sweet', c: 2, b: m => grp(puff(starS(.6, .6), m, .08, .17), face(.24, .03)) },
  { n: 'Moon', g: 'Sweet', c: 2, b: m => grp(puff(shape(s => { s.absarc(0, 0, .55, PI * .5, PI * 1.72, false); s.absarc(.2, .1, .43, PI * 1.62, PI * .62, true); }), m, .08, .1), ball(.05, INK(), -.32, .08, .14), ball(.045, BLUSH(), -.27, -.05, .14, 1, .7, .4)) },
  { n: 'Bow', g: 'Sweet', c: 1, b: m => bow(m) },
  { n: 'Cloud', g: 'Sweet', c: 6, b: m => grp(ball(.34, m, 0, .06, 0, 1, 1, .7), ball(.25, m, -.34, -.06, 0, 1, 1, .7), ball(.25, m, .34, -.06, 0, 1, 1, .7), ball(.28, m, 0, -.12, 0, 1.6, .75, .7), face(.26, -.02)) },
  { n: 'Gem', g: 'Sweet', c: 4, b: (m, c) => { const f = mat(c, { flatShading: true, roughness: .08, metalness: .15 }); return grp(at(new T.Mesh(new T.CylinderGeometry(.32, .52, .22, 8), f), 0, .21), at(new T.Mesh(new T.ConeGeometry(.52, .62, 8), f), 0, -.21, 0, PI)); } },
  { n: 'Cherries', g: 'Garden', c: 0, b: m => { const s = mat('#3f8a5c'); return grp(ball(.27, m, -.24, -.38, 0), ball(.27, m, .27, -.26, .05), tube([[0, .5, 0], [-.05, .2, 0], [-.23, -.14, 0]], .025, s), tube([[0, .5, 0], [.12, .25, 0], [.27, -.02, .05]], .025, s), puff(shape(p => { p.moveTo(0, .46); p.quadraticCurveTo(.2, .66, .46, .48); p.quadraticCurveTo(.24, .3, 0, .46); }), s, .02, .03)); } },
  { n: 'Strawberry', g: 'Garden', c: 0, b: m => { const g = grp(lathe([[0, -.56], [.12, -.52], [.32, -.22], [.42, .1], [.36, .3], [.18, .38], [0, .39]], m)); for (let i = 0; i < 26; i++) { const y = -.4 + (i % 5) * .15, r = [.2, .3, .375, .415, .41][i % 5], a = i * 2.4; g.add(ball(.022, mat('#f7d774'), Math.sin(a) * r, y, Math.cos(a) * r, 1, 1.6, 1)); } const l = flower(6, .36, mat('#3f8a5c'), mat('#3f8a5c')); l.rotation.x = -PI / 2; l.position.y = .4; g.add(l); return g; } },
  { n: 'Daisy', g: 'Garden', c: 6, b: m => flower(9, .62, m, mat('#f2b632')) },
  { n: 'Mushroom', g: 'Garden', c: 0, b: m => { const g = grp(lathe([[0, .52], [.2, .49], [.42, .32], [.54, .06], [.5, -.02], [.2, .02], [0, .02]], m), lathe([[.16, .04], [.17, -.2], [.23, -.42], [.16, -.52], [0, -.53]], CREAM()), face(.19, -.2, .08, false)); for (const [a, y, r, s] of [[.1, .24, .46, .1], [1.1, .16, .5, .075], [-.8, .12, .51, .085], [2.6, .24, .46, .1], [-2, .16, .5, .08], [-.35, .43, .29, .06]]) g.add(ball(s, CREAM(), Math.sin(a) * r, y, Math.cos(a) * r, 1, 1, .8)); return g; } },
  { n: 'Tulip', g: 'Garden', c: 1, b: m => { const g = new T.Group(), s = mat('#3f8a5c'); for (let i = 0; i < 5; i++) { const a = i / 5 * 2 * PI; const p = ball(.22, m, Math.sin(a) * .13, .28, Math.cos(a) * .13, .85, 1.45, .6); p.rotation.y = a; g.add(p); } g.add(tube([[0, .1, 0], [.02, -.3, 0], [0, -.66, 0]], .035, s), puff(shape(p => { p.moveTo(0, -.6); p.quadraticCurveTo(.4, -.4, .34, .02); p.quadraticCurveTo(.06, -.2, 0, -.6); }), s, .02, .03), puff(shape(p => { p.moveTo(0, -.6); p.quadraticCurveTo(-.34, -.46, -.32, -.14); p.quadraticCurveTo(-.06, -.3, 0, -.6); }), s, .02, .03)); return g; } },
  { n: 'Butterfly', g: 'Garden', c: 4, b: (m, c) => { const wing = s => { const w = grp(puff(shape(p => { p.moveTo(0, 0); p.bezierCurveTo(s * .1, .5, s * .66, .62, s * .62, .2); p.bezierCurveTo(s * .58, 0, s * .2, -.04, 0, 0); }), m, .03, .06), puff(shape(p => { p.moveTo(0, 0); p.bezierCurveTo(s * .3, 0, s * .54, -.16, s * .4, -.42); p.bezierCurveTo(s * .24, -.56, s * .04, -.3, 0, 0); }), m, .03, .06), ball(.09, CREAM(), s * .42, .26, .07, 1, 1, .3), ball(.06, CREAM(), s * .28, -.27, .07, 1, 1, .3)); w.rotation.y = -s * .35; return w; }; return grp(wing(1), wing(-1), ball(.07, INK(), 0, 0, .04, 1, 4, 1)); } },
  { n: 'Cat', g: 'Friends', c: 7, b: (m, c) => { const e = dark(c) === '#2c2833' ? INK() : mat('#f7d774'), ear = s => at(new T.Mesh(new T.ConeGeometry(.17, .34, 24), m), s * .28, .38, 0, 0, 0, -s * .3), g = grp(ball(.48, m, 0, 0, 0, 1.08, .92, .72), ear(1), ear(-1), ball(.062, e, -.18, .04, .32, 1, 1.25, .6), ball(.062, e, .18, .04, .32, 1, 1.25, .6), ball(.035, BLUSH(), 0, -.06, .345)); for (const s of [1, -1]) for (const k of [0, 1]) g.add(tube([[s * .26, -.09 - k * .06, .29], [s * .56, -.04 - k * .12, .24]], .009, dark(c) === '#2c2833' ? INK() : CREAM(), false, 4)); return g; } },
  { n: 'Bear', g: 'Friends', c: 9, b: m => grp(ball(.46, m, 0, 0, 0, 1.05, .95, .75), ball(.16, m, -.34, .34, 0, 1, 1, .7), ball(.16, m, .34, .34, 0, 1, 1, .7), ball(.09, BLUSH(), -.34, .34, .07, 1, 1, .6), ball(.09, BLUSH(), .34, .34, .07, 1, 1, .6), ball(.18, CREAM(), 0, -.12, .28, 1.1, .85, .6), ball(.05, INK(), 0, -.06, .385, 1.3, 1, 1), ball(.045, INK(), -.19, .07, .31), ball(.045, INK(), .19, .07, .31)) },
  { n: 'Bunny', g: 'Friends', c: 6, b: m => { const ear = s => { const e = grp(ball(.13, m, 0, .26, 0, 1, 2.3, .7), ball(.07, BLUSH(), 0, .27, .065, 1, 2.6, .5)); e.position.set(s * .15, .24, 0); e.rotation.z = -s * .16; return e; }; return grp(ball(.4, m, 0, 0, 0, 1.08, .95, .78), ear(1), ear(-1), face(.31, .02, .15)); } },
  { n: 'Duck', g: 'Friends', c: 2, b: m => { const o = mat('#e8743b'); return grp(ball(.4, m, 0, -.2, 0, 1.1, .8, .85), ball(.29, m, 0, .26, .05), ball(.12, o, 0, .19, .34, 1.25, .5, .9), ball(.04, INK(), -.12, .32, .3), ball(.04, INK(), .12, .32, .3), ball(.2, m, -.42, -.17, 0, .45, .9, 1.1), ball(.2, m, .42, -.17, 0, .45, .9, 1.1), ball(.09, o, -.15, -.52, .12, 1.1, .5, 1.5), ball(.09, o, .15, -.52, .12, 1.1, .5, 1.5)); } },
  { n: 'Ginger', g: 'Festive', c: 9, b: () => { const m = mat('#b5682f', { roughness: .6, clearcoat: .2 }), w = CREAM(), limb = (x, y, a) => { const l = ball(.15, m, x, y, 0, 1, 1.7, .75); l.rotation.z = a; return l; }; const ice = (x, y, a) => { const t = tor(.12, .018, w, x, y, .1, PI); t.rotation.z = a; return t; }; return grp(ball(.27, m, 0, .34, 0, 1, 1, .5), ball(.25, m, 0, -.08, 0, 1, 1.2, .5), limb(-.3, .06, 1.2), limb(.3, .06, -1.2), limb(-.16, -.42, -.25), limb(.16, -.42, .25), ball(.03, w, -.09, .38, .13), ball(.03, w, .09, .38, .13), at(tor(.09, .016, w, 0, .31, .13, PI), 0, .31, .13, 0, 0, PI), ball(.035, mat('#c4203c'), 0, .02, .13), ball(.035, mat('#3f8a5c'), 0, -.13, .13), ice(-.42, .06, PI / 2), ice(.42, .06, -PI / 2), ice(-.18, -.5, 0), ice(.18, -.5, 0)); } },
  { n: 'Bauble', g: 'Festive', c: 3, b: m => { const g = grp(ball(.47, m, 0, -.06, 0), cyl(.12, .13, .14, GOLD(), 0, .44, 0)); for (let i = 0; i < 14; i++) { const a = i / 14 * 2 * PI; g.add(ball(.035, GOLD(), Math.sin(a) * .475, -.06 + (i % 2 ? .07 : -.07), Math.cos(a) * .475)); } return g; } },
  { n: 'Snowman', g: 'Festive', c: 0, b: m => { const w = mat('#ffffff', { roughness: .55, clearcoat: .2 }); return grp(ball(.36, w, 0, -.32, 0), ball(.26, w, 0, .18, 0), at(tor(.2, .06, m, 0, 0, 0), 0, 0, 0, PI / 2), ball(.07, m, .16, -.12, .22, .8, 1.9, .6), at(new T.Mesh(new T.ConeGeometry(.04, .2, 16), mat('#e8743b')), 0, .17, .32, PI / 2), ball(.03, INK(), -.09, .24, .23), ball(.03, INK(), .09, .24, .23), ball(.035, INK(), 0, -.26, .355), ball(.035, INK(), 0, -.4, .345), cyl(.18, .18, .22, INK(), 0, .5, 0), cyl(.28, .28, .035, INK(), 0, .39, 0)); } },
  { n: 'Candy cane', g: 'Festive', c: 0, b: m => { const c = new T.CatmullRomCurve3([[.2, -.65, 0], [.2, -.2, 0], [.2, .2, 0], [.12, .44, 0], [-.08, .52, 0], [-.27, .42, 0], [-.32, .22, 0]].map(p => new T.Vector3(...p))), g = new T.Group(), n = 14; for (let i = 0; i < n; i++) { const pts = []; for (let k = 0; k < 4; k++) pts.push(c.getPointAt((i + k / 3) / n)); g.add(new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts), 6, .1, 16), i % 2 ? m : CREAM())); } g.add(ball(.1, CREAM(), .2, -.65, 0), ball(.1, m, -.32, .22, 0)); g.children.forEach(o => o.position.x -= 0); return g; } },
  { n: 'Bell', g: 'Festive', c: 2, b: (m, c) => { const k = metal(c); return grp(lathe([[0, .46], [.13, .44], [.24, .3], [.29, 0], [.36, -.24], [.5, -.36], [.5, -.42], [.42, -.42], [.3, -.26], [0, -.2]], k), ball(.12, k, 0, -.45, 0), at(bow(mat('#c4203c'), .55), 0, .4, .14)); } },
  { n: 'Diya', g: 'Festive', c: 8, b: m => { const g = grp(lathe([[0, -.3], [.24, -.3], [.44, -.12], [.56, .08], [.52, .12], [.38, -.02], [0, -.06]], m), ball(.14, mat('#f2b632', { emissive: '#ff9d1e', emissiveIntensity: .9 }), 0, .28, 0, .85, 1.9, .85), ball(.075, mat('#fff3c4', { emissive: '#ffe08a', emissiveIntensity: 1 }), 0, .2, .08, 1, 1.7, .8)); for (let i = 0; i < 14; i++) { const a = i / 14 * 2 * PI; g.add(ball(.035, i % 2 ? GOLD() : CREAM(), Math.sin(a) * .47, -.06, Math.cos(a) * .47)); } return g; } },
  { n: 'Lucky eye', g: 'Keepsakes', c: 4, b: () => { const disc = (r, c, z) => { const o = ball(r, mat(c), 0, 0, z, 1, 1, .28); return o; }; return grp(disc(.52, '#1c3fa8', 0), disc(.36, '#ffffff', .075), disc(.24, '#6fc1ee', .125), disc(.12, '#17151d', .172)); } },
  { n: 'Chai', g: 'Keepsakes', c: 8, b: m => { const g = grp(lathe([[0, -.42], [.25, -.42], [.3, -.36], [.4, .34], [.36, .36], [.34, .25], [0, .25]], m), cyl(.345, .345, .02, mat('#b9783f'), 0, .27, 0), at(tor(.19, .05, m), .42, -.02, 0), face(.355, .02, .11)); return g; } },
  { n: 'Letter', g: 'Keepsakes', c: 1, b: (m, c, ch) => { const t = textTex(ch || 'A', dark(c), c), f = new T.MeshPhysicalMaterial({ map: t, roughness: .35, clearcoat: .8 }), p = z => { const q = new T.Mesh(new T.PlaneGeometry(.68, .68), f); q.position.z = z; if (z < 0) q.rotation.y = PI; return q; }; return grp(puff(round(.92, .92, .2), m, .2, .07), p(.175), p(-.175)); } },
  { n: 'Planet', g: 'Keepsakes', c: 5, b: m => grp(ball(.4, m, 0, 0, 0), at(tor(.6, .05, GOLD()), 0, 0, 0, PI / 2 - .35, .3, 0), ball(.06, CREAM(), .15, .16, .33, 1, 1, .5), ball(.04, CREAM(), -.12, -.16, .35, 1, 1, .5)) },
];
const LETTER = CHARMS.findIndex(c => c.n === 'Letter');

// Charm object scaled to a common size, hung from (0,0,0), or centred there when threaded on a bracelet
function makeCharm(id, col, ch, thread) {
  const q = CHARMS[id], c = COLORS[col], o = q.b(mat(c), c, ch), b = new T.Box3().setFromObject(o), s = b.getSize(new T.Vector3()), k = Math.min((q.h || 1.02) / s.y, (q.w || .98) / s.x), n = q.n;
  o.scale.multiplyScalar(k); o.position.y = thread ? -(b.max.y + b.min.y) / 2 * k : -.1 - b.max.y * k; if (n === 'Candy cane') o.position.x = .08;
  const g = grp(o); if (!thread) g.add(tor(.07, .018, q.th ? metal(SILVER) : GOLD(), 0, -.05, 0)); g.size = s.y * k + (thread ? 0 : .1); g.wide = s.x * k; return g;
}

// ---- Handles: closed loops hanging from (0,0) ----
const loopPt = (t, R, H, k) => { const a = t * 2 * PI; return new T.Vector3(R * Math.sin(a) * (k ? 1.1 * Math.pow(Math.sin(a / 2), k) : 1), -H / 2 * (1 - Math.cos(a)), 0); };
const loopCurve = (R, H, k) => { const p = []; for (let i = 0; i < 48; i++) p.push(loopPt(i / 48, R, H, k)); return new T.CatmullRomCurve3(p, true); };
const along = (c, n, f) => { const g = new T.Group(); for (let i = 0; i < n; i++) { const t = i / n, p = c.getPointAt(t), d = c.getTangentAt(t), o = f(i, t); if (!o) continue; const w = grp(o); w.position.copy(p); w.rotation.z = Math.atan2(d.y, d.x); g.add(w); } return g; };
const DROP = [1.35, 2.5, .6], RING = [1.28, 2.5, 0];
const HANDLES = [
  { n: 'Key ring', l: RING, b: (c, col) => { const m = metal(col), a = new T.Mesh(new T.TubeGeometry(c, 120, .055, 12, true), m), b = a.clone(); b.position.z = .1; return grp(a, b, at(cyl(.09, .09, .3, m), .9, -.36, .05, 0, 0, .9)); } },
  { n: 'Chain', l: DROP, b: (c, col) => { const m = metal(col), g = new T.TorusGeometry(.1, .032, 10, 24); return along(c, 44, i => { const o = new T.Mesh(g, m); o.scale.x = 1.35; if (i % 2) o.rotation.x = PI / 2; return o; }); } },
  { n: 'Pearls', l: DROP, b: (c, col) => { const m = mat(new T.Color('#fff8ee').lerp(new T.Color(col), .16).getStyle(), { roughness: .22, sheen: 1, sheenColor: new T.Color(col) }), g = new T.SphereGeometry(.088, 22, 16); return along(c, 40, i => i % 8 === 4 ? ball(.055, GOLD()) : new T.Mesh(g, m)); } },
  { n: 'Candy beads', l: DROP, b: (c, col) => along(c, 38, i => { const m = i % 3 === 0 ? mat(col) : mat(COLORS[[1, 2, 4, 5, 6, 8][i * 5 % 6]]); if (i % 3 === 1) { const o = cyl(.12, .12, .07, m); o.rotation.z = PI / 2; return o; } return i % 6 === 0 ? puff(starS(.13, .6), m, .05, .04) : ball(.095, m); }) },
  { n: 'Ribbon', l: DROP, b: (c, col) => { const m = mat(col, { roughness: .42, clearcoat: .3, sheen: 1 }), p = []; for (let i = 0; i <= 40; i++) { const q = c.getPointAt(Math.min(i / 40, .9999)); p.push([q.x, q.y, 0]); } return grp(band(p, .24, m, false), at(bow(m, .85), 0, -.12, .16)); } },
  { n: 'Cord', l: DROP, b: (c, col) => { const g = new T.Group(); for (let s = 0; s < 3; s++) { const p = []; for (let i = 0; i < 200; i++) { const t = i / 200, q = c.getPointAt(t), d = c.getTangentAt(t), a = t * 2 * PI * 22 + s * 2 * PI / 3; p.push([q.x - d.y * Math.cos(a) * .05, q.y + d.x * Math.cos(a) * .05, Math.sin(a) * .05]); } g.add(tube(p, .042, matte(s ? col : '#fbf1e2'), true, 420)); } g.add(ball(.15, matte(col), 0, -.16, 0, 1, 1.2, 1)); return g; } },
  { n: 'Carabiner', l: [1.15, 2.5, 0], b: (c, col) => { const m = metal(col); return grp(new T.Mesh(new T.TubeGeometry(c, 120, .1, 14, true), m), at(cyl(.15, .15, .62, metal('#d9dce2')), 1.1, -1.05, 0, 0, 0, .12), at(tor(.15, .025, m), 1.13, -.78, 0, PI / 2, .12)); } },
  { n: 'Daisy chain', l: DROP, b: (c, col) => along(c, 32, i => i % 4 === 2 ? flower(7, .23, mat('#fffaf0'), mat('#f2b632'), .05) : ball(.06, mat(i % 2 ? '#3f8a5c' : col))) },
];
function makeStand() {
  const m = GOLD(), g = grp(tube([[0, .02, -1], [0, 2.2, -1], [0, 4.6, -.98], [0, 5.12, -.6], [0, 5.12, -.18], [0, 4.92, 0], [0, 4.86, .1], [0, 4.94, .16]], .055, m, false, 90), cyl(.4, .46, .1, m, 0, .05, -1), ball(.075, m, 0, 4.95, .16));
  g.traverse(o => { if (o.isMesh) o.castShadow = true; }); return g;
}

// ---- Wrapping paper ----
const WRAPS = [['Hearts', '#d63a55', '#ffd9df'], ['Gingham', '#f7e6ea', '#d8436a'], ['Dots', '#2f7a5a', '#fff3dc'], ['Candy stripe', '#fff4ea', '#e0566f'], ['Daisies', '#7fb4e6', '#ffffff'], ['Starry', '#34306b', '#f5c955'], ['Kraft', '#c99a68', '#7a4f2b'], ['Confetti', '#fbeecb', '#e8743b']];
const RIBBONS = ['#c4203c', '#fbf1e2', '#e2b04a', '#f286ad', '#3f8a5c', '#5a9fe0', '#2c2833'], RIBBON_NAMES = ['Cherry', 'Cream', 'Gold', 'Pink', 'Leaf', 'Sky', 'Ink'];
function wrapCanvas(i) {
  const [, a, b, q] = WRAPS[i], c = document.createElement('canvas'), N = q ? 512 : 256; c.width = c.height = N; const x = c.getContext('2d'); x.fillStyle = a; x.fillRect(0, 0, N, N); x.fillStyle = b; if (q) { q.f(x); return c; }
  const spots = f => [[64, 64], [192, 192]].forEach(([u, v], k) => { x.save(); x.translate(u, v); f(k); x.restore(); }), dot = (u, v, r) => { x.beginPath(); x.arc(u, v, r, 0, 7); x.fill(); };
  [() => spots(() => { x.beginPath(); x.moveTo(0, 34); x.bezierCurveTo(-60, -8, -30, -46, 0, -16); x.bezierCurveTo(30, -46, 60, -8, 0, 34); x.fill(); }),
   () => { x.globalAlpha = .45; for (const k of [0, 128]) { x.fillRect(k, 0, 64, 256); x.fillRect(0, k, 256, 64); } },
   () => { spots(() => dot(0, 0, 22)); [[192, 64], [64, 192]].forEach(p => dot(...p, 9)); },
   () => { for (let k = -256; k < 256; k += 64) { x.beginPath(); x.moveTo(k, 256); x.lineTo(k + 256, 0); x.lineTo(k + 288, 0); x.lineTo(k + 32, 256); x.fill(); } },
   () => spots(() => { x.fillStyle = b; for (let k = 0; k < 7; k++) { x.rotate(2 * PI / 7); x.beginPath(); x.ellipse(0, -28, 11, 20, 0, 0, 7); x.fill(); } x.fillStyle = '#f2b632'; dot(0, 0, 14); }),
   () => { spots(k => { x.beginPath(); for (let j = 0; j < 10; j++) { const r = j % 2 ? 12 : 30, q = j * PI / 5 + k; x.lineTo(Math.sin(q) * r, -Math.cos(q) * r); } x.fill(); }); [[190, 50], [50, 190], [120, 128], [230, 120]].forEach(p => dot(...p, 5)); },
   () => { x.globalAlpha = .16; for (let k = 0; k < 500; k++) x.fillRect(k * 67 % 256, k * 131 % 256, 9, 1.5); },
   () => { const q = ['#e8743b', '#c4203c', '#5a9fe0', '#3f8a5c', '#9a7fd8']; for (let k = 0; k < 22; k++) { x.save(); x.fillStyle = q[k % 5]; x.translate(20 + k * 97 % 216, 20 + k * 57 % 216); x.rotate(k); x.fillRect(-11, -4, 22, 8); x.restore(); } }][i]();
  return c;
}
const wrapTex = i => { const t = new T.CanvasTexture(wrapCanvas(i)); t.wrapS = t.wrapT = T.RepeatWrapping; t.encoding = T.sRGBEncoding; t.anisotropy = 4; return t; };

// The parcel: kraft box, four tearable strips of paper, ribbon and tag
const BW = 2.5, BH = 1.9;
function makeParcel(s) {
  const root = new T.Group(), kraft = matte('#c79e70'), half = BW / 2, e = .012;
  const box = new T.Group(); for (const [x, z, w, d] of [[0, half - .05, BW - .04, .05], [0, -half + .05, BW - .04, .05], [half - .05, 0, .05, BW - .04], [-half + .05, 0, .05, BW - .04]]) box.add(at(new T.Mesh(new T.BoxGeometry(w, BH - .04, d), kraft), x, BH / 2, z));
  box.add(at(new T.Mesh(new T.BoxGeometry(BW - .1, .05, BW - .1), kraft), 0, .03, 0));
  for (let i = 0; i < 9; i++) box.add(ball(.42, matte('#fbe3e8'), (i % 3 - 1) * .72, BH - .5, (Math.floor(i / 3) - 1) * .72, 1, .7, 1));
  const lid = grp(at(new T.Mesh(new T.BoxGeometry(BW - .02, .06, BW - .02), kraft), 0, 0, 0)); lid.position.y = BH - .04;
  const paper = new T.MeshPhysicalMaterial({ map: wrapTex(s.w), roughness: .5, clearcoat: .15, envMapIntensity: .45 }), inner = new T.MeshStandardMaterial({ color: '#fff7f2', roughness: .9, side: T.BackSide });
  const jag = (k, u) => k === 0 ? BH + e : k === 3 ? .01 : BH * (1 - k / 3) + (Math.abs((u * 34 + k * .3) % 1 - .5) - .25) * .16 + Math.sin(u * 40 + k * 9) * .045;
  // path(u) gives point, tangent, outward normal around the box starting front left
  const P = 4 * BW, side = u => { const q = Math.min(u * 4, 3.9999), f = Math.floor(q), v = (q - f) * BW - half, H = half + e; return [[v, H, 1, 0, 0, 1], [H, -v, 0, -1, 1, 0], [-v, -H, -1, 0, 0, -1], [-H, v, 0, 1, -1, 0]][f]; };
  const strips = [], K = WRAPS[s.w][3]?.k || .8;
  const strip = (N, len, edge, frame, uv) => {
    const g = new T.BufferGeometry(), pos = new Float32Array((N + 1) * 6), uvs = [], ix = [];
    for (let i = 0; i <= N; i++) { const u = i / N, [a, b] = edge(u); uvs.push(...uv(u, a), ...uv(u, b)); if (i < N) { const q = i * 2; ix.push(q, q + 1, q + 2, q + 1, q + 3, q + 2); } }
    g.setAttribute('position', new T.BufferAttribute(pos, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uvs, 2)); g.setIndex(ix);
    const m1 = new T.Mesh(g, paper.clone()), m2 = new T.Mesh(g, inner.clone()), o = grp(m1, m2); m1.castShadow = true; m1.frustumCulled = m2.frustumCulled = false;
    o.p = 0;
    o.set = p => { o.p = p; const A = frame(Math.min(p, 1)); for (let i = 0; i <= N; i++) { const u = i / N, [a, b] = edge(u), d = (p - u) * len; let x, y, z; const F = d > 0 ? A : frame(u);
        if (d > 0) { const r = .2 + d * .035, th = d / r, n = r * (1 - Math.cos(th)) + .01, q = -r * Math.sin(th); x = F.p.x + F.n.x * n + F.t.x * q; y = F.p.y + F.n.y * n + F.t.y * q; z = F.p.z + F.n.z * n + F.t.z * q; } else ({ x, y, z } = F.p);
        for (const [k, w] of [[0, a], [1, b]]) { const j = i * 6 + k * 3; pos[j] = x + F.w.x * w; pos[j + 1] = y + F.w.y * w; pos[j + 2] = z + F.w.z * w; } }
      g.attributes.position.needsUpdate = true; g.computeVertexNormals(); };
    o.set(0); root.add(o); strips.push(o); return o;
  };
  const V = (x, y, z) => new T.Vector3(x, y, z);
  strip(40, BW, () => [-half - e, half + e], u => ({ p: V(-half + u * BW, BH + e, 0), t: V(1, 0, 0), n: V(0, 1, 0), w: V(0, 0, 1) }), (u, w) => [u * BW * K, -w * K]);
  for (let k = 0; k < 3; k++) strip(136, P, u => [jag(k, u), jag(k + 1, u)], u => { const [x, z, tx, tz, nx, nz] = side(u); return { p: V(x, 0, z), t: V(tx, 0, tz), n: V(nx, 0, nz), w: V(0, 1, 0) }; }, (u, y) => [u * P * K, y * K]);
  const rib = [...tieUp(s.r), giftTag(WRAPS[s.w][3]?.tag || 'plain', s.to)]; root.add(...rib);
  root.add(box, lid); root.traverse(m => { if (m.isMesh && m.material !== inner) m.castShadow = true; });
  return Object.assign(root, { box, lid, strips, rib });
}

function makeEnvelope() {
  const m = matte('#f6a9bd'), g = grp(new T.Mesh(new T.BoxGeometry(1.15, .78, .04), m), puff(shape(s => { s.moveTo(-.56, .38); s.lineTo(.56, .38); s.lineTo(0, -.06); }), matte('#fbd3dc'), .01, .008, .035), puff(heartS(.2), mat('#c4203c'), .03, .03, .07));
  g.traverse(o => { if (o.isMesh) o.castShadow = true; }); return g;
}
