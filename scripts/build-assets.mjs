// Generates optimised, responsive copies of the original artwork.
// Source files (assets-src/) are the untouched originals pulled from the official Spotify profile.
// Output: public/media/** in AVIF + WebP at fixed widths, plus share images.
import sharp from 'sharp';
import { mkdir, readdir, stat } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const src = path.join(root, 'assets-src');
const out = path.join(root, 'public', 'media');

const COVER_WIDTHS = [480, 960, 1440];

async function exists(p) {
  try {
    await stat(p);
    return true;
  } catch {
    return false;
  }
}

async function emit(input, dest, width, { force = false } = {}) {
  const base = dest.replace(/\.[a-z]+$/, '');
  const avif = `${base}.avif`;
  const webp = `${base}.webp`;
  if (!force && (await exists(avif)) && (await exists(webp))) return;
  const pipeline = sharp(input).resize({ width, withoutEnlargement: true });
  await pipeline.clone().avif({ quality: 58, effort: 6, chromaSubsampling: '4:4:4' }).toFile(avif);
  await pipeline.clone().webp({ quality: 82, effort: 6 }).toFile(webp);
}

/**
 * A few white-ground covers were exported at 254/254/254 instead of 255. On a #fff page that shows as a
 * faint square around the object. For those covers only, background pixels that are already near-white
 * (every channel >= 251) are set to pure white in the web copies. Nothing else in the artwork changes,
 * and the originals in assets-src/ stay untouched.
 */
const WHITE_GROUND = new Set([
  'agosto',
  'alta',
  'based',
  'enfants-riches-deprimes',
  'evento-raro',
  'foton',
  'grammy',
  'jogados-no-quarto',
  'mood',
]);

async function whitePointInput(file) {
  const { data, info } = await sharp(file).removeAlpha().raw().toBuffer({ resolveWithObject: true });
  for (let i = 0; i < data.length; i += 3) {
    if (data[i] >= 251 && data[i + 1] >= 251 && data[i + 2] >= 251) {
      data[i] = 255;
      data[i + 1] = 255;
      data[i + 2] = 255;
    }
  }
  return sharp(data, { raw: { width: info.width, height: info.height, channels: 3 } }).png().toBuffer();
}

async function covers() {
  const dir = path.join(src, 'covers');
  const dest = path.join(out, 'covers');
  await mkdir(dest, { recursive: true });
  const files = (await readdir(dir)).filter((f) => f.endsWith('.jpg'));
  const force = process.argv.includes('--force');
  for (const file of files) {
    const slug = file.replace(/\.jpg$/, '');
    const input = WHITE_GROUND.has(slug) ? await whitePointInput(path.join(dir, file)) : path.join(dir, file);
    for (const w of COVER_WIDTHS) {
      await emit(input, path.join(dest, `${slug}-${w}`), w, { force });
    }
    process.stdout.write(`cover ${slug}\n`);
  }
}

async function artist() {
  const dest = path.join(out, 'artist');
  await mkdir(dest, { recursive: true });
  for (const w of [800, 1493]) {
    await emit(path.join(src, 'artist', 'banner.webp'), path.join(dest, `banner-${w}`), w);
  }
  for (const w of [320, 627]) {
    await emit(path.join(src, 'artist', 'avatar.jpg'), path.join(dest, `avatar-${w}`), w);
  }
  process.stdout.write('artist images\n');
}

await covers();
await artist();

// ------------------------------------------------------------------ share + touch icons
async function shareImages() {
  const fonts = path.join(src, 'fonts');
  const covers = path.join(src, 'covers');
  const W = 1200;
  const H = 630;
  const M = 44;

  // the name, set in Mona Sans Expanded Black, filling the width like the hero
  const mark = await sharp({
    text: {
      text: '<span foreground="#000000" letter_spacing="-2000">FLST</span>',
      fontfile: path.join(fonts, 'MonaSans-ExpandedBlack.ttf'),
      font: 'Mona Sans Expanded Black',
      rgba: true,
      dpi: 900,
    },
  })
    .trim()
    .png()
    .toBuffer();
  const markMeta = await sharp(mark).metadata();
  const markW = W - M * 2;
  const markH = Math.round((markMeta.height / markMeta.width) * markW);
  const markImg = await sharp(mark).resize(markW, markH).png().toBuffer();

  const place = async (slug, size, left, top) => ({
    input: await sharp(await whitePointInput(path.join(covers, `${slug}.jpg`)))
      .resize(size, size)
      .png()
      .toBuffer(),
    left,
    top,
    blend: 'multiply',
  });

  const markTop = H - M - markH;
  const objects = await Promise.all([
    place('evento-raro', 230, 40, markTop - 196),
    place('enfants-riches-deprimes', 170, 300, 26),
    place('jogados-no-quarto', 190, 560, 10),
    place('foton', 260, 470, markTop - 214),
    place('mood', 260, 860, 16),
  ]);

  await sharp({ create: { width: W, height: H, channels: 3, background: '#ffffff' } })
    .composite([...objects, { input: markImg, left: M, top: markTop }])
    .png({ compressionLevel: 9 })
    .toFile(path.join(root, 'public', 'og.png'));

  // touch icon: same drawing as app/icon.svg
  const icon = Buffer.from(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><rect width="32" height="32" fill="#fff"/><path fill="#000" d="M8.2 27V12.9C8.2 8.3 10.7 5.6 15.2 5.6H18.4V10.1H16C14.5 10.1 13.6 10.9 13.6 12.6V27Z"/><rect x="4.6" y="13.2" width="12.8" height="4.4" fill="#000"/><rect x="20.2" y="21.6" width="5.4" height="5.4" rx="0.5" fill="#000"/></svg>`,
  );
  await sharp(icon, { density: 600 }).resize(180, 180).png().toFile(path.join(root, 'app', 'apple-icon.png'));
  process.stdout.write('share images\n');
}

await shareImages();
