// Validación del build (dist/): node scripts/validar.mjs [urls-wordpress.txt]
// - Cada URL del sitemap de WordPress existe en dist/ o tiene su 301 en public/_redirects.
// - Un solo <h1>, <title> y meta description en cada página; títulos duplicados.
// - Enlaces y recursos internos rotos.
// - Restos de WordPress (shortcodes, emails públicos fuera de las páginas legales).
import { readFileSync, existsSync, globSync } from 'node:fs';
import * as cheerio from 'cheerio';

const DIST = 'dist';
const LEGALES = /^\/(politica-de-privacidad|condiciones-de-uso|politica-de-cookies|mas-informacion-sobre-las-cookies)\/$/;
const errores = [];
const avisos = [];

const redirects = new Map(
  readFileSync('public/_redirects', 'utf8').split('\n')
    .filter((l) => l.trim() && !l.startsWith('#'))
    .map((l) => l.trim().split(/\s+/)),
);
const existe = (ruta) => {
  const p = decodeURI(ruta.split(/[?#]/)[0]);
  if (redirects.has(p)) return true;
  if (p.endsWith('/')) return existsSync(`${DIST}${p}index.html`);
  return existsSync(`${DIST}${p}`) || existsSync(`${DIST}${p}/index.html`);
};

// 1. URLs de WordPress
const listaWp = process.argv[2];
if (listaWp) {
  const urls = readFileSync(listaWp, 'utf8').split('\n').filter(Boolean).map((u) => new URL(u).pathname);
  const faltan = urls.filter((u) => !existe(u));
  const conRedireccion = urls.filter((u) => redirects.has(u));
  console.log(`URLs de WordPress: ${urls.length} · generadas ${urls.length - faltan.length - conRedireccion.length} · con 301 ${conRedireccion.length} · faltan ${faltan.length}`);
  faltan.forEach((u) => errores.push(`Falta la URL de WordPress ${u}`));
}

// 2-4. Páginas generadas
const titulos = new Map();
const paginas = globSync(`${DIST}/**/*.html`).filter((f) => !f.startsWith(`${DIST}/admin/`));
for (const f of paginas) {
  const ruta = f.slice(DIST.length).replace(/index\.html$/, '');
  const $ = cheerio.load(readFileSync(f, 'utf8'));
  const h1 = $('h1').length;
  if (h1 !== 1) errores.push(`${ruta}: ${h1} <h1>`);
  const titulo = $('title').text().trim();
  const desc = $('meta[name="description"]').attr('content')?.trim();
  if (!titulo) errores.push(`${ruta}: sin <title>`);
  if (!desc) errores.push(`${ruta}: sin meta description`);
  else if (desc.length > 160) avisos.push(`${ruta}: description de ${desc.length} caracteres`);
  if (!$('link[rel="canonical"]').attr('href')) errores.push(`${ruta}: sin canonical`);
  if (titulo && !$('meta[name="robots"][content*="noindex"]').length) {
    titulos.set(titulo, [...(titulos.get(titulo) ?? []), ruta]);
  }
  $('a[href], img[src], link[href], script[src], iframe[src]').each((_, el) => {
    const url = $(el).attr('href') ?? $(el).attr('src');
    if (!url || /^(https?:|mailto:|tel:|#|data:)/.test(url) || url.startsWith('//')) return;
    if (!url.startsWith('/')) return avisos.push(`${ruta}: enlace relativo ${url}`);
    if (!existe(url)) errores.push(`${ruta}: enlace roto ${url}`);
  });
  $('a[href^="https://www.fisiodual.com"], a[href^="http://www.fisiodual.com"], a[href^="https://fisiodual.com"]').each((_, el) => {
    avisos.push(`${ruta}: enlace absoluto a fisiodual.com ${$(el).attr('href')}`);
  });
  const texto = $('main').text();
  if (/\[(wpforms|fusion_|contact-form|vc_|smartslider)/i.test(texto)) errores.push(`${ruta}: shortcode de WordPress visible`);
  if (!LEGALES.test(ruta) && /info@fisiodual\.com/i.test($('main').html() ?? '')) errores.push(`${ruta}: email público`);
}
for (const [t, rutas] of titulos) if (rutas.length > 1) avisos.push(`Título duplicado «${t}»: ${rutas.join(', ')}`);

console.log(`Páginas comprobadas: ${paginas.length}`);
avisos.forEach((a) => console.log('AVISO', a));
errores.forEach((e) => console.log('ERROR', e));
console.log(`${errores.length} errores, ${avisos.length} avisos`);
process.exit(errores.length ? 1 : 0);
