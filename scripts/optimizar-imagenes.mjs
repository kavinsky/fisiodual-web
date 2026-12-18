// Recomprime en el sitio (misma ruta y formato, así no cambia ninguna URL) las imágenes pesadas de public/.
//   node scripts/optimizar-imagenes.mjs
import { globSync, statSync, writeFileSync } from 'node:fs';
import sharp from 'sharp';

const MAX_ANCHO = 1600;
let antes = 0, despues = 0;
for (const f of globSync('public/**/*.{jpg,jpeg,png,JPG,JPEG,PNG}')) {
  const tam = statSync(f).size;
  if (tam < 150_000) continue;
  const img = sharp(f, { failOn: 'none' }).rotate().resize({ width: MAX_ANCHO, withoutEnlargement: true });
  const buf = /\.png$/i.test(f)
    ? await img.png({ palette: true, quality: 80, effort: 8 }).toBuffer()
    : await img.jpeg({ quality: 78, mozjpeg: true }).toBuffer();
  if (buf.length < tam) { writeFileSync(f, buf); antes += tam; despues += buf.length; }
}
console.log(`${(antes / 1e6).toFixed(1)} MB -> ${(despues / 1e6).toFixed(1)} MB`);

// Miniaturas WebP de las imágenes destacadas (frontmatter `image:`) para las tarjetas de los listados.
// Tarjetas.astro usa /miniaturas/<ruta>.webp si existe y, si no, la imagen original.
import { readFileSync, existsSync, mkdirSync } from 'node:fs';
import { dirname } from 'node:path';
let mini = 0;
for (const md of globSync('src/content/**/*.md')) {
  const src = readFileSync(md, 'utf8').match(/^image:\s*"?([^"\n]+)"?$/m)?.[1];
  if (!src || !existsSync(`public${src}`)) continue;
  const destino = `public/miniaturas${src}.webp`;
  if (existsSync(destino)) continue;
  mkdirSync(dirname(destino), { recursive: true });
  await sharp(`public${src}`).resize({ width: 480, height: 270, fit: 'cover' }).webp({ quality: 72 }).toFile(destino);
  mini++;
}
console.log(`${mini} miniaturas nuevas`);
