// Importa el WordPress de fisiodual.com a las colecciones de Astro. Uso único (ya ejecutado);
// se conserva para poder repetir la migración si cambia algo en WP antes del cambio de DNS.
//
//   node scripts/wp-import.mjs <carpeta-volcado>
//
// La carpeta de volcado contiene las respuestas de la API REST (pages-1.json, posts-*.json,
// categories-1.json, tags-*.json, media-*.json). Las imágenes se descargan a public/ con la
// misma ruta que en WordPress (/wp-content/uploads/...), así sus URLs tampoco cambian.
import { readFileSync, writeFileSync, mkdirSync, existsSync, globSync } from 'node:fs';
import { dirname, join } from 'node:path';
import * as cheerio from 'cheerio';
import TurndownService from 'turndown';
import { gfm } from 'turndown-plugin-gfm';
import sharp from 'sharp';

const DUMP = process.argv[2];
if (!DUMP) throw new Error('Falta la carpeta del volcado');
const ROOT = new URL('..', import.meta.url).pathname;
const ORIGEN = 'https://www.fisiodual.com';
const load = (pat) => globSync(join(DUMP, pat)).sort().flatMap((f) => JSON.parse(readFileSync(f, 'utf8')));

const posts = load('posts-*.json');
const pages = load('pages-*.json');
const cats = load('categories-*.json');
const tags = load('tags-*.json');
const media = new Map(load('media-*.json').map((m) => [m.id, m]));
const AUTORES = { 1: 'daniel-fernandez-pastor', 2: 'daniel-fernandez-pastor', 3: 'jesus-gordillo-sanabria' };

const decode = (s) => cheerio.load(`<p>${s}</p>`)('p').text().trim();
const imagenes = new Set();

// ---------- HTML -> Markdown ----------
const td = new TurndownService({ headingStyle: 'atx', bulletListMarker: '-', codeBlockStyle: 'fenced', emDelimiter: '*' });
td.use(gfm);
// Imágenes como HTML para conservar width/height (sin CLS) y carga diferida.
td.addRule('img', {
  filter: 'img',
  replacement: (_, n) => {
    const a = (k) => n.getAttribute(k);
    const attrs = [`src="${a('src')}"`, `alt="${(a('alt') || '').replace(/"/g, '&quot;')}"`];
    if (a('width') && a('height')) attrs.push(`width="${a('width')}"`, `height="${a('height')}"`);
    return `<img ${attrs.join(' ')} loading="lazy" decoding="async" />`;
  },
});
td.addRule('iframe', {
  filter: 'iframe',
  replacement: (_, n) => {
    const src = n.getAttribute('src').replace('www.youtube.com/embed', 'www.youtube-nocookie.com/embed');
    return `\n\n<div class="video"><iframe src="${src}" title="${n.getAttribute('title') || 'Vídeo'}" loading="lazy" allowfullscreen></iframe></div>\n\n`;
  },
});

const local = (url) => url.replace(/^https?:\/\/(www\.)?fisiodual\.com/i, '');

function limpiar(html) {
  const $ = cheerio.load(html, null, false);
  $('script, style, noscript, button, .fusion-sharing-box').remove();
  // Ningún H1 en el cuerpo: el H1 lo pone la plantilla.
  $('h1').each((_, el) => { el.tagName = 'h2'; });
  $('h5, h6').each((_, el) => { el.tagName = 'p'; });
  $('a[href]').each((_, el) => {
    let href = $(el).attr('href').trim();
    if (/^https?:\/\/(www\.)?fisiodual\.com/i.test(href)) {
      href = local(href) || '/';
      if (href.startsWith('/wp-content/uploads/')) imagenes.add(href.split('?')[0]);
      else if (!/[?#.]/.test(href.split('/').pop()) && !href.endsWith('/')) href += '/';
    }
    $(el).attr('href', href);
    $(el).removeAttr('target rel title aria-label');
  });
  $('img').each((_, el) => {
    const src = local($(el).attr('src') || '').split('?')[0];
    $(el).attr('src', src);
    if (src.startsWith('/wp-content/uploads/')) imagenes.add(src);
  });
  $('p').each((_, el) => { if (!$(el).text().trim() && !$(el).find('img, iframe').length) $(el).remove(); });
  return $.html();
}

const aMd = (html) => td.turndown(limpiar(html))
  .replace(/\u00a0/g, ' ')
  .replace(/^(#+ \d+)\\\./gm, '$1.')
  .replace(/[ \t]+\n/g, '\n')
  .replace(/\n{3,}/g, '\n\n')
  .trim() + '\n';

// ---------- SEO ----------
function descripcion(html) {
  const $ = cheerio.load(html, null, false);
  const parrafos = $('p, li').map((_, el) => $(el).text().replace(/\s+/g, ' ').trim()).get().filter((t) => t.length > 40);
  const texto = parrafos.join(' ');
  let out = '';
  for (const frase of texto.match(/[^.!?]+[.!?]+/g) ?? [texto]) {
    if ((out + frase).trim().length > 158) break;
    out = (out + frase).trim() + ' ';
  }
  out = out.trim();
  if (out.length < 70) {
    out = texto.slice(0, 156);
    out = out.slice(0, out.lastIndexOf(' ')).replace(/[,;:]$/, '') + '…';
  }
  return out;
}

const tituloSeo = (t, madrid) => {
  let s = madrid && !/madrid/i.test(t) && t.length <= 58 ? `${t} en Madrid` : t;
  if (s.length < 10) s = `${s}: fisioterapia en Madrid`;
  if (s.length > 70) s = s.slice(0, s.lastIndexOf(' ', 70));
  return s;
};

const yaml = (v) => JSON.stringify(v); // JSON es YAML válido y escapa comillas y dos puntos.
function frontmatter(obj) {
  return '---\n' + Object.entries(obj).filter(([, v]) => v !== undefined && !(Array.isArray(v) && !v.length))
    .map(([k, v]) => Array.isArray(v) ? `${k}:\n${v.map((x) => `  - ${yaml(x)}`).join('\n')}` : `${k}: ${v instanceof Date ? v.toISOString().slice(0, 10) : yaml(v)}`)
    .join('\n') + '\n---\n\n';
}

function escribir(ruta, contenido) {
  mkdirSync(dirname(ruta), { recursive: true });
  writeFileSync(ruta, contenido);
}

const catSlug = new Map(cats.map((c) => [c.id, c.slug]));
const tagSlug = new Map(tags.map((t) => [t.id, t.slug]));

function imagenDestacada(id, titulo) {
  const m = media.get(id);
  if (!m) return {};
  const src = local(m.source_url);
  imagenes.add(src);
  return { image: src, imageAlt: decode(m.alt_text || '') || titulo };
}

// ---------- Entradas ----------
for (const p of posts) {
  const id = new URL(p.link).pathname.replace(/^\/|\/$/g, '');
  const [cat] = id.split('/');
  const ficha = cat === 'disciplinas' || cat === 'patologias';
  const titulo = decode(p.title.rendered);
  const pub = new Date(p.date);
  const mod = new Date(p.modified);
  const fm = {
    title: tituloSeo(titulo, ficha),
    description: descripcion(p.content.rendered),
    h1: titulo,
    ...(ficha ? { tipo: cat === 'disciplinas' ? 'disciplina' : 'patologia' } : {}),
    pubDate: pub,
    updatedDate: mod.toISOString().slice(0, 10) !== pub.toISOString().slice(0, 10) ? mod : undefined,
    autor: ficha ? undefined : AUTORES[p.author],
    ...imagenDestacada(p.featured_media, titulo),
    categorias: p.categories.map((c) => catSlug.get(c)),
    etiquetas: p.tags.map((t) => tagSlug.get(t)).filter(Boolean),
  };
  const coleccion = ficha ? 'paginas' : 'blog';
  escribir(join(ROOT, 'src/content', coleccion, `${id}.md`), frontmatter(fm) + aMd(p.content.rendered));
}

// ---------- Páginas (Avada): se convierten y luego se repasan a mano ----------
const SIN_PAGINA = new Set(['', 'testing-promo']); // portada = index.astro; testing-promo pasa a borrador (301)
for (const p of pages) {
  const id = new URL(p.link).pathname.replace(/^\/|\/$/g, '');
  if (SIN_PAGINA.has(id)) continue;
  const ruta = join(ROOT, 'src/content/paginas', `${id}.md`);
  if (existsSync(ruta) && !process.env.SOBRESCRIBIR) continue; // no pisar el repaso manual
  const titulo = decode(p.title.rendered);
  escribir(ruta, frontmatter({ title: tituloSeo(titulo, true), description: descripcion(p.content.rendered), h1: titulo }) + aMd(p.content.rendered));
}

// ---------- Taxonomías ----------
escribir(join(ROOT, 'src/data/taxonomias.json'), JSON.stringify({
  categorias: cats.filter((c) => c.count > 0 || cats.some((h) => h.parent === c.id)).map((c) => ({ slug: c.slug, nombre: decode(c.name), padre: catSlug.get(c.parent) ?? null, descripcion: decode(c.description || '') || undefined })),
  etiquetas: tags.filter((t) => t.count > 0).map((t) => ({ slug: t.slug, nombre: decode(t.name) })),
}, null, 2) + '\n');

// ---------- Imágenes ----------
let bajadas = 0;
for (const src of imagenes) {
  const destino = join(ROOT, 'public', decodeURI(src));
  if (existsSync(destino)) continue;
  const r = await fetch(ORIGEN + src);
  if (!r.ok) { console.warn('No se pudo bajar', src, r.status); continue; }
  escribir(destino, Buffer.from(await r.arrayBuffer()));
  bajadas++;
}

// width/height en las <img> que no los traen, leídos del archivo.
for (const f of globSync(join(ROOT, 'src/content/**/*.md'))) {
  const md = readFileSync(f, 'utf8');
  const tags = [...md.matchAll(/<img src="([^"]+)"(?![^>]*width=)[^>]*>/g)];
  let out = md;
  for (const [tag, src] of tags) {
    const archivo = join(ROOT, 'public', decodeURI(src));
    if (!existsSync(archivo)) continue;
    const { width, height } = await sharp(archivo).metadata();
    out = out.replace(tag, tag.replace(' loading=', ` width="${width}" height="${height}" loading=`));
  }
  if (out !== md) writeFileSync(f, out);
}

console.log(`${posts.length} entradas, ${pages.length} páginas, ${imagenes.size} imágenes (${bajadas} nuevas)`);
