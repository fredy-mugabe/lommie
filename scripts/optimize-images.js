/* Makes light WebP copies of the product photos in public/images/opt:
     name-s.webp (240px, cart and thumbnails), name-m.webp (720px, cards), name-l.webp (up to 1080px, product page)
   Runs by itself before `npm run dev` and `npm run build`; photos that already have fresh copies are skipped. */
import { mkdir, stat } from "node:fs/promises";
import { basename, extname } from "node:path";
import sharp from "sharp";
import { PRODUCTS } from "../src/catalog.js";

const OUT = "public/images/opt";
const SIZES = [["s", 240, 72], ["m", 720, 76], ["l", 1080, 82]];
const time = f => stat(f).then(s => s.mtimeMs, () => 0);

await mkdir(OUT, { recursive: true });
const photos = [...new Set(PRODUCTS.flatMap(p => p.imgs))];
const made = await Promise.all(photos.map(async photo => {
  const src = "public/" + photo, name = basename(photo, extname(photo));
  let n = 0;
  for (const [size, width, quality] of SIZES) {
    const out = `${OUT}/${name}-${size}.webp`;
    // git doesn't keep file dates, so on the build server the committed copies are used as they are
    if (await time(out) && (process.env.CI || process.env.VERCEL || await time(out) >= await time(src))) continue;
    await sharp(src).resize({ width, withoutEnlargement: true }).webp({ quality, effort: 5 }).toFile(out);
    n++;
  }
  return n;
}));
const total = made.reduce((a, b) => a + b, 0);
if (total) console.log(`[lommie] made ${total} light photo copies in ${OUT}`);
