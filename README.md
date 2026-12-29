# Dangle

Make a charm, tuck in a message, and send it as a parcel that someone rips open.

**Live site:** https://dangle-charms.netlify.app

## What it does
- Build a charm for a tote bag, jeans, a bracelet or a necklace, in 3D
- Over 270 charms in seven themes, with A–Z letters, bows and knots, in any size
- Drag charms and threads to place, swap, replace or remove them
- Write a message, pick a wrapping paper and ribbon, and send a short link
- The other person pulls the ribbon, rips the paper and finds the charm and message

## How it is made
- Plain HTML, CSS and JavaScript, with [Three.js](https://threejs.org) for the 3D. Every charm is modelled in code
- Sounds are made in the browser with Web Audio
- Netlify Functions and Netlify Blobs store each parcel and give it a short link with its own preview card

## Folders
| Path | What is in it |
|---|---|
| `public/` | The website |
| `build.mjs` | Joins the scripts into one small file, in `dist/`, so the page opens quickly |
| `netlify/functions/gift.mjs` | Saves a parcel and returns its short link |
| `netlify/functions/open.mjs` | Opens a parcel and adds its preview card |

## Run it on your computer
```sh
npm install
npx netlify dev
```
