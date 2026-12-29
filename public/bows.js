// Bows, knots and other showpieces. They are charms like any other, and show up under every theme.
// Saved in links by position: only ever add to the end.
const EVERY = '*', BOWS = 'Bows & knots', FIRSTBOW = CHARMS.length;
BIGS.slice(1).forEach((x, i) => CHARMS.push({ n: CHARMS.some(c => c.n === x.n) ? 'Big ' + x.n.toLowerCase() : x.n, th: EVERY, g: BOWS, c: x.c, h: 1.3, w: 1.45, v: bigVoice({ b: i + 1 }), b: (_, c) => x.b(c) }));
for (const g of Object.values(THEMES)) g.push(BOWS);
const inTheme = (c, t) => t === 'All' || (t === BOWS ? c.th === EVERY : themeOf(c) === t || c.th === EVERY);
// Older designs and the ready-made sets keep one showpiece apart from the threads. This hangs it on the emptiest thread instead.
function intoCharms(s) {
  const x = s.x, most = limits(useOf(s.h))[1]; if (!x) return; s.x = null;
  const c = x.b ? { i: FIRSTBOW + x.b - 1, k: x.k, l: '', t: '', s: MID } : { ...x.c, s: 6 };
  const i = s.s.map((t, i) => [t.c.length, i]).filter(([n, i]) => n < most[i]).sort((a, b) => a[0] - b[0])[0]?.[1]; if (i !== undefined) s.s[i].c.unshift(c);
}
