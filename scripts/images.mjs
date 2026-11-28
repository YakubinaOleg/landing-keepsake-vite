import { mkdir, readdir } from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';

const sourceDir = 'images-src';
const outDir = 'src/assets/images';

const sets = [
  { prefix: 'work-', widths: [400, 714] },
  { prefix: 'journal-', widths: [150, 300] },
];

const formats = [
  { ext: 'avif', method: 'avif', options: { quality: 50 } },
  { ext: 'webp', method: 'webp', options: { quality: 75 } },
  { ext: 'jpg', method: 'jpeg', options: { quality: 80, mozjpeg: true } },
];

await mkdir(outDir, { recursive: true });

const files = (await readdir(sourceDir)).filter((file) => /\.(webp|png|jpe?g)$/i.test(file));

for (const file of files) {
  const name = path.parse(file).name;
  const set = sets.find((item) => name.startsWith(item.prefix));

  if (!set) {
    continue;
  }

  for (const width of set.widths) {
    const image = sharp(path.join(sourceDir, file)).resize({ width, withoutEnlargement: true });

    for (const format of formats) {
      await image
        .clone()
        [format.method](format.options)
        .toFile(path.join(outDir, `${name}-${width}.${format.ext}`));
    }
  }

  console.log(`${name}: done`);
}
