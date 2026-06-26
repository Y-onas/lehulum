/**
 * Converts large public/images assets to resized WebP for faster loads on Render.
 * Run automatically before production builds; safe to re-run (skips up-to-date files).
 */
import fs from 'fs/promises';
import path from 'path';
import sharp from 'sharp';

const IMAGES_DIR = path.resolve('public/images');
const MIN_BYTES = 60 * 1024;
const HERO_WIDTH = 1920;
const CARD_WIDTH = 1200;
const LOGO_WIDTH = 256;

async function shouldSkip(srcPath, outPath) {
  try {
    const [srcStat, outStat] = await Promise.all([fs.stat(srcPath), fs.stat(outPath)]);
    return outStat.mtimeMs >= srcStat.mtimeMs;
  } catch {
    return false;
  }
}

async function optimizeFile(filename) {
  const ext = path.extname(filename).toLowerCase();
  if (!['.png', '.jpg', '.jpeg'].includes(ext)) return;

  const srcPath = path.join(IMAGES_DIR, filename);
  const stat = await fs.stat(srcPath);
  const isLogo = /logo/i.test(filename);
  const isPng = ext === '.png';

  if (!isLogo && !isPng && stat.size < MIN_BYTES) return;

  const base = path.basename(filename, ext);
  const outPath = path.join(IMAGES_DIR, `${base}.webp`);

  if (await shouldSkip(srcPath, outPath)) {
    return;
  }

  const maxWidth = isLogo ? LOGO_WIDTH : stat.size > 500 * 1024 ? HERO_WIDTH : CARD_WIDTH;

  await sharp(srcPath)
    .rotate()
    .resize({ width: maxWidth, withoutEnlargement: true })
    .webp({ quality: 82, effort: 4 })
    .toFile(outPath);

  const outStat = await fs.stat(outPath);
  console.log(
    `  ${filename} (${Math.round(stat.size / 1024)}KB) → ${base}.webp (${Math.round(outStat.size / 1024)}KB)`,
  );
}

async function main() {
  const files = await fs.readdir(IMAGES_DIR);
  console.log('Optimizing images in public/images…');
  for (const file of files) {
    await optimizeFile(file);
  }
  console.log('Done.');
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
