// Squeezes a whole parcel into a short run of letters and digits.
// PRIME teaches the compressor what gift notes sound like. Changing even one letter of it,
// or the weights in odds(), breaks every link already sent.
const PRIME = `Happy birthday! Happy new year! Merry Christmas! Happy Diwali! Happy anniversary my love. I love you so much. I miss you. Thank you for being my best friend. I saw this and thought of you. Thank you for always being there for me. You are the best thing that happened to me this year. I hope this makes you smile. This is a little something for you, because you deserve all the good things. I made this for you with love. Congratulations on your new job, I am so proud of you! Good luck with your exams, you will do great. Get well soon. Can't wait to see you again. I know it has been a hard week, so here is a tiny charm to keep with you. Remember that day at the beach? We should do that again soon. You make every day better. Sending you a big hug from far away. I am so lucky to have you in my life. Sorry I could not be there with you today, but I am thinking of you. Because you are my sunshine. For good luck. For your bag. For the days when you feel low. Because you love cats. Our first coffee together. You are a star. Sweet like you. My heart is yours. To the moon and back. Tum bahut acchi ho. Bahut saara pyaar. Didi, bhai, mummy, papa, yaar, jaan. I just wanted to say that I really appreciate everything you do. What would I do without you? Let's meet when you are back, there is so much to tell you. Hope you like it! It is not much, but it is from the heart. Stay happy, keep smiling, and don't forget to call me. Take care of yourself. Love always, your favourite person. नमस्ते। जन्मदिन मुबारक हो। बहुत सारा प्यार। तुम बहुत अच्छी हो। मैं तुमसे प्यार करता हूँ। दिवाली की शुभकामनाएँ।`;
const A62 = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz', DAY0 = Date.UTC(2026, 0, 1);
let primed;
function model() {
  const learn = (o, b, h) => { for (let n = 0; n < 5; n++) { const k = n + ':' + h.slice(h.length - n).join(); (o.get(k) || o.set(k, new Map()).get(k)).set(b, (o.get(k).get(b) || 0) + 1); } h.push(b); if (h.length > 4) h.shift(); };
  if (!primed) { primed = new Map(); const h = [0, 0, 0, 0]; for (const b of new TextEncoder().encode(PRIME)) learn(primed, b, h); }
  const own = new Map(), h = [0, 0, 0, 0];
  return { odds() { const f = new Array(256).fill(1); f[0] = 12; [2, 24, 160, 900, 4000].forEach((w, n) => { const k = n + ':' + h.slice(4 - n).join(); for (const m of [primed, own]) m.get(k)?.forEach((c, b) => f[b] += c * w); }); return f; }, learn: b => learn(own, b, h) };
}
// Every value is written as [start, share, total]: likely values take a bigger share and so fewer characters.
// The list sizes here are part of the n- format, with room for 500 charms, 60 threads, 90 handles and 40 colours.
const even = (v, n) => [v, 1, n], coin = (yes, a, b) => yes ? [0, a, a + b] : [a, b, a + b];
function pack(s) {
  const now = new Date(), day = Math.max(0, Math.min(4095, Math.round((Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()) - DAY0) / 864e5)));
  const ops = [even(s.p, 6), even(s.h, 90), even(s.hc, 12), even(s.b, 10), even(s.w, 60), even(s.r, 40), even(day, 4096)], words = [s.to, s.from, s.note];
  const size = c => { const z = c.s ?? MID; ops.push(coin(z === MID, 5, 1), ...(z === MID ? [] : [even(z, 9)])); };
  const one = c => { const d = CHARMS[c.i], note = c.t.trim(); ops.push(even(c.i, 500), coin(c.k === d.c, 3, 1), ...(c.k === d.c ? [] : [even(c.k, 40)])); size(c); ops.push(coin(!note, 15, 1)); if (d.a) ops.push(even(Math.max(0, ALPHA.indexOf(c.l)), 40)); if (d.x) words.push(c.l); if (note) words.push(note); };
  ops.push(coin(!s.x, 3, 1)); if (s.x) { ops.push(even(s.x.b, 60)); s.x.b ? ops.push(even(s.x.k, 40)) : one(s.x.c); }
  ops.push(even(s.s.length, 6));
  for (const t of s.s) { ops.push(even(t.m, 60), even(t.k, 40), even(t.z, 3), even(t.c.length, 11)); let last;
    for (const c of t.c) { const d = CHARMS[c.i]; if (last) { const same = c.i === last.i && c.k === last.k && (c.s ?? MID) === (last.s ?? MID); ops.push(coin(same, 7, 1)); if (!same) ops.push(even(c.i, 500), coin(c.k === d.c, 3, 1), ...(c.k === d.c ? [] : [even(c.k, 40)])), same || size(c); } else { ops.push(even(c.i, 500), coin(c.k === d.c, 3, 1), ...(c.k === d.c ? [] : [even(c.k, 40)])); size(c); }
      const note = c.t.trim(); ops.push(coin(!note, 15, 1)); if (d.a) ops.push(even(Math.max(0, ALPHA.indexOf(c.l)), 40)); if (d.x) words.push(c.l); if (note) words.push(note); last = d.a ? c : null; } }
  const m = model(); for (const b of new TextEncoder().encode(words.map(t => t.replace(/\0/g, '').trim() + '\0').join(''))) { const f = m.odds(); let lo = 0; for (let i = 0; i < b; i++) lo += f[i]; ops.push([lo, f[b], f.reduce((a, c) => a + c)]); m.learn(b); }
  let x = 1n; for (const [lo, f, t] of ops.reverse()) x = x / BigInt(f) * BigInt(t) + BigInt(lo) + x % BigInt(f);
  let o = ''; while (x) { o = A62[Number(x % 62n)] + o; x /= 62n; } return 'n-' + o;
}
const LINK = /^#?[gdefhkmn]-[0-9A-Za-z]{3,6000}$/;
// n- links hold charm sizes. m- links have room for more papers and ribbons. k- links add the big piece. h-, f- and e- links hold threads. d- and g- links came before threads and still open.
function unpack(h) {
  try {
    if (!LINK.test(h)) return null; const t = h.replace('#', ''); let x = 0n; for (const c of t.slice(2)) x = x * 62n + BigInt(A62.indexOf(c));
    const num = n => { const v = Number(x % BigInt(n)); x /= BigInt(n); return v; }, flip = (a, b) => { const r = Number(x % BigInt(a + b)), yes = r < a; x = BigInt(yes ? a : b) * (x / BigInt(a + b)) + BigInt(yes ? r : r - a); return yes; }, now = 'efhkmn'.includes(t[0]), big = 'fhkmn'.includes(t[0]), size = c => { if (t[0] === 'n') c.s = flip(5, 1) ? MID : num(9); }, hues = 'hkmn'.includes(t[0]) ? 40 : 16;
    const s = now ? { p: num(6), h: num(big ? 90 : 40), hc: num(12), b: num(10), w: num('mn'.includes(t[0]) ? 60 : 16), r: num('mn'.includes(t[0]) ? 40 : 10) } : { p: t[0] === 'g' ? 0 : num(8), h: num(32), hc: num(16), b: num(16), w: num(16), r: num(16) }, d = new Date(DAY0 + num(4096) * 864e5); s.d = d.getUTCFullYear() * 1e4 + (d.getUTCMonth() + 1) * 100 + d.getUTCDate();
    const flat = []; // every charm in reading order
    if ('kmn'.includes(t[0]) && !flip(3, 1)) { const b = num(60); if (b) s.x = { b, k: num(40) }; else { const c = { i: num(500) }; if (!CHARMS[c.i]) throw 0; c.k = flip(3, 1) ? CHARMS[c.i].c : num(40); size(c); c.t = !flip(15, 1); if (CHARMS[c.i].a) c.l = ALPHA[num(40)]; flat.push(c); s.x = { b, k: 0, c }; } }
    if (now) s.s = Array.from({ length: num(6) }, () => { const q = { m: num(big ? 60 : 24), k: num(hues), z: num(3) }; let last; q.c = Array.from({ length: num(11) }, () => { const c = {}; if (last && flip(7, 1)) { c.i = last.i; c.k = last.k; c.s = last.s; } else { c.i = num(big ? 500 : 140); if (!CHARMS[c.i]) throw 0; c.k = flip(3, 1) ? CHARMS[c.i].c : num(hues); size(c); } c.t = !flip(15, 1); if (CHARMS[c.i].a) c.l = ALPHA[num(40)]; flat.push(c); last = CHARMS[c.i].a ? c : null; return c; }); return q; });
    else { s.c = Array.from({ length: num(5) + 1 }); s.c = s.c.map(() => { const c = { i: num(64), k: num(16), t: true }; flat.push(c); return c; }); }
    const m = model(), left = 3 + flat.reduce((a, c) => a + (CHARMS[c.i].x ? 1 : 0) + (c.t ? 1 : 0), 0), out = [[]]; s.old = t[0] !== 'n';
    while (out.length <= left) { if (out.length > 1 && x < 1n || out.at(-1).length > 4000) return null; const f = m.odds(), T = f.reduce((a, c) => a + c), r = Number(x % BigInt(T)); let b = 0, lo = 0; while (lo + f[b] <= r) lo += f[b++]; x = BigInt(f[b]) * (x / BigInt(T)) + BigInt(r - lo); m.learn(b); b ? out.at(-1).push(b) : out.push([]); }
    if (x !== 1n) return null; // damaged or cut-off link
    const w = out.map(b => new TextDecoder().decode(new Uint8Array(b))); [s.to, s.from, s.note] = w.splice(0, 3); for (const c of flat) { if (CHARMS[c.i].x) c.l = w.shift(); c.t = c.t ? w.shift() : ''; } return s;
  } catch { return null; }
}
