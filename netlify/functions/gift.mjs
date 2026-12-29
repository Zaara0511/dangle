// Puts a parcel on the shelf and hands back its short name
import { getStore } from '@netlify/blobs';
const ABC = 'abcdefghjkmnpqrstuvwxyz23456789', say = (o, status = 200) => Response.json(o, { status, headers: { 'cache-control': 'no-store' } });
const name = () => { let s = ''; while (s.length < 8) for (const b of crypto.getRandomValues(new Uint8Array(16))) if (b < 248 && s.length < 8) s += ABC[b % 31]; return s; };
const line = v => [...(typeof v === 'string' ? v : '')].slice(0, 40).join('');
export default async req => {
  if (req.method !== 'POST') return say({ error: 'post only' }, 405);
  const from = req.headers.get('origin'); if (from && from !== new URL(req.url).origin) return say({ error: 'not from here' }, 403);
  const body = await req.text(); if (body.length > 9000) return say({ error: 'too big' }, 413);
  let q; try { q = JSON.parse(body); } catch { return say({ error: 'unreadable' }, 400); }
  if (typeof q?.d !== 'string' || !/^[mn]-[0-9A-Za-z]{3,6000}$/.test(q.d)) return say({ error: 'not a parcel' }, 400);
  const shelf = getStore({ name: 'gifts', consistency: 'strong' }), gift = { d: q.d, to: line(q.to), from: line(q.from), w: Number.isInteger(q.w) ? q.w : 13 };
  for (let i = 0; i < 5; i++) { const id = name(), r = await shelf.setJSON(id, gift, { onlyIfNew: true }); if (r?.modified !== false) return say({ id }); }
  return say({ error: 'try again' }, 503);
};
export const config = { path: '/api/gift', rateLimit: { windowLimit: 20, windowSize: 60, aggregateBy: ['ip', 'domain'] } };
