// Opens a parcel by its short name. Chat apps read the card at the top of the page, so it carries the person's name.
import { getStore } from '@netlify/blobs';
const safe = s => s.replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`); let page;
export default async (req, context) => {
  const here = new URL(req.url).origin, id = context.params.id, look = /^[a-z0-9]{8}$/.test(id) ? getStore({ name: 'gifts', consistency: 'strong' }).get(id, { type: 'json' }) : null;
  // The page and the parcel are fetched side by side, to save a wait
  const [g, r] = await Promise.all([look, page ? null : fetch(here + '/index.html')]); if (r) { if (!r.ok) return new Response('Please try again.', { status: 502 }); page = await r.text(); }
  const title = g ? (g.to ? `A parcel for ${g.to}` : 'A little parcel for you') : 'This parcel could not be found', text = g ? `${g.from ? `${g.from} sent a gift` : 'Someone sent you a gift'}. Pull the ribbon, rip the paper and see what is inside.` : 'Check the link, or make a parcel of your own.', pic = `${here}/cards/${g && g.w > 7 && g.w < 20 ? g.w : 13}.jpg`;
  const card = [['og:title', title], ['og:description', text], ['og:type', 'website'], ['og:site_name', 'Dangle'], ['og:url', `${here}/g/${id}`], ['og:image', pic], ['og:image:width', '1200'], ['og:image:height', '630']].map(([k, v]) => `<meta property="${k}" content="${safe(v)}">`).join('\n');
  const html = page.replace(/<!--card-->[\s\S]*?<!--\/card-->/, () => `<base href="/">\n${card}\n<meta name="twitter:card" content="summary_large_image">\n<meta name="robots" content="noindex">\n<script>window.GIFT=${JSON.stringify(g && /^[mn]-[0-9A-Za-z]+$/.test(g.d) ? g.d : '')}${g ? '' : ';window.LOST=1'}</script>`).replace(/<title>.*?<\/title>/, () => `<title>${safe(title)}</title>`);
  return new Response(html, { status: g ? 200 : 404, headers: { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store' } });
};
export const config = { path: '/g/:id' };
