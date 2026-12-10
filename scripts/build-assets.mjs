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
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><rect width="32" height="32" fill="#000"/><rect x="6" y="6.5" width="6.2" height="19" fill="#fff"/><rect x="6" y="6.5" width="15" height="5.2" fill="#fff"/><rect x="6" y="14.4" width="12" height="4.6" fill="#fff"/><circle cx="24.2" cy="22.6" r="3" fill="#fa0af1"/></svg>`,
  );
  await sharp(icon, { density: 600 }).resize(180, 180).png().toFile(path.join(root, 'app', 'apple-icon.png'));
  process.stdout.write('share images\n');
}

// ------------------------------------------------------------------ worn-print textures
// ink-mask: an alpha mask for type — mostly solid, with the specks and thin patches of an old print.
// grain: light specks to lay over charcoal surfaces.
async function textures() {
  const dest = path.join(out, 'texture');
  await mkdir(dest, { recursive: true });
  const N = 320;
  let seed = 7;
  const rand = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  // low-frequency field so the wear clusters instead of looking like digital noise
  const cells = 10;
  const field = Array.from({ length: (cells + 1) * (cells + 1) }, rand);
  const smooth = (x, y) => {
    const gx = (x / N) * cells, gy = (y / N) * cells;
    const x0 = Math.floor(gx), y0 = Math.floor(gy), fx = gx - x0, fy = gy - y0;
    const at = (i, j) => field[((j % cells) * (cells + 1)) + (i % cells)];
    const a = at(x0, y0), b = at(x0 + 1, y0), c = at(x0, y0 + 1), d = at(x0 + 1, y0 + 1);
    const sx = fx * fx * (3 - 2 * fx), sy = fy * fy * (3 - 2 * fy);
    return a + (b - a) * sx + (c - a) * sy + (a - b - c + d) * sx * sy;
  };
  const mask = Buffer.alloc(N * N * 4);
  const grain = Buffer.alloc(N * N * 4);
  for (let y = 0; y < N; y++) {
    for (let x = 0; x < N; x++) {
      const i = (y * N + x) * 4;
      // wear concentrates in a few patches; most of the ink is solid
      const wear = Math.pow(smooth(x, y), 4);
      const r = rand();
      let alpha = 255;
      if (r < 0.015 + wear * 0.22) alpha = 185 + Math.floor(rand() * 50); // thin ink
      if (r < 0.002 + wear * 0.05) alpha = 60 + Math.floor(rand() * 80); // paper showing through
      mask[i] = mask[i + 1] = mask[i + 2] = 0;
      mask[i + 3] = alpha;
      const g = rand();
      grain[i] = grain[i + 1] = grain[i + 2] = 255;
      grain[i + 3] = g > 0.86 ? Math.floor((g - 0.86) * 260) : 0;
    }
  }
  await sharp(mask, { raw: { width: N, height: N, channels: 4 } }).png({ compressionLevel: 9 }).toFile(path.join(dest, 'ink-mask.png'));
  await sharp(grain, { raw: { width: N, height: N, channels: 4 } }).png({ compressionLevel: 9 }).toFile(path.join(dest, 'grain.png'));
  process.stdout.write('textures\n');
}

await textures();
await shareImages();
