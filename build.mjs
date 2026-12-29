// Joins the scripts in public/ into one small file, so that the page opens quickly. The result goes to dist/.
import { transform } from 'esbuild';
import { cp, mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
await rm('dist', { recursive: true, force: true }); await cp('public', 'dist', { recursive: true });
let page = await readFile('public/index.html', 'utf8');
const names = [...page.matchAll(/<script defer src="([a-z]+\.js)"><\/script>\n?/g)];
if (names.length < 10) throw new Error('The scripts were not found in index.html');
const all = (await Promise.all(names.map(([, n]) => readFile(`public/${n}`, 'utf8')))).join('\n;\n');
const { code } = await transform(all, { loader: 'js', minify: true, format: 'iife', target: 'es2021' });
const file = `js/dangle.${createHash('sha256').update(code).digest('hex').slice(0, 10)}.js`;
await mkdir('dist/js'); await writeFile(`dist/${file}`, code);
for (const [tag, n] of names) { page = page.replace(tag, ''); await rm(`dist/${n}`); }
// Both scripts start loading at once, from the top of the page
const three = page.match(/<script defer src="https:[^>]*><\/script>\n?/)[0];
page = page.replace(three, '').replace('</title>', () => `</title>\n${three.trim()}\n<script defer src="/${file}"></script>`);
const css = await Promise.all([...page.matchAll(/<style>([\s\S]*?)<\/style>/g)].map(async m => [m[0], (await transform(m[1], { loader: 'css', minify: true })).code]));
for (const [was, now] of css) page = page.replace(was, () => `<style>${now.trim()}</style>`);
await writeFile('dist/index.html', page); console.log(file, code.length);
