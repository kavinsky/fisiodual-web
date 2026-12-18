# fisiodual-web

Web estática de FisioDual (Astro + Tailwind CSS v4). Sustituye al WordPress con Avada: mismo contenido, mismas URLs y sin nada que actualizar.

```sh
npm install
npm run dev       # http://localhost:4321
npm run build     # astro check + build a dist/
npm run validar   # URLs de WordPress, un H1, metas, canonical y enlaces rotos sobre dist/
npm run imagenes  # recomprime imágenes pesadas y genera miniaturas (tras subir fotos nuevas)
```

## Contenido

La ruta del archivo **es** la URL (las de WordPress, con barra final):

| Archivo | URL |
|---|---|
| `src/content/paginas/tarifas.md` | `/tarifas/` |
| `src/content/paginas/disciplinas/osteopatia.md` | `/disciplinas/osteopatia/` (ficha) |
| `src/content/blog/noticias/bursitis.md` | `/noticias/bursitis/` |

- `paginas`: páginas fijas y fichas (`tipo: disciplina | patologia`, `orden` para menús y listados). `listado` muestra bajo el texto las entradas de una categoría o las fichas (Blog, Promociones, Especialidades, ¿En qué te ayudamos?).
- `blog`: artículos; la primera carpeta es la categoría de la URL (`noticias`, `consultas`, `promociones`, `sin-categoria`).
- `equipo`: fisioterapeutas (autores, con nº de colegiado).
- `src/data/taxonomias.json`: categorías y etiquetas de WP → `/category/…/` y `/tag/…/`.
- `src/data/resenas.json`: reseñas de Google que mostraba el widget de Trustindex.

Esquema en `src/content.config.ts`: `title` (10–70) y `description` (70–160) son obligatorios; el build falla sin ellos.
`relacionadas` enlaza fichas: el artículo sale en «Artículos relacionados» de cada ficha y la ficha en «Te puede interesar».
`noindex: true` añade la meta robots y saca la URL del sitemap (solo si Search Console confirma 0 clics).

Las imágenes de WordPress están en `public/wp-content/uploads/` con la misma ruta (sus URLs tampoco cambian), recomprimidas.

## Editor del blog (Sveltia CMS)

`/admin/` abre Sveltia CMS (compatible con Decap), configurado en `public/admin/config.yml`: Noticias, Consultas y Promociones,
con título SEO y descripción obligatorios, autor, fecha de revisión, imagen y fichas relacionadas. Cada guardado es un commit en `main`
y el hosting publica solo. Acceso: con un token personal de GitHub (opción «Sign in with token») o, para la clínica,
con OAuth desplegando [sveltia-cms-auth](https://github.com/sveltia/sveltia-cms-auth) en Cloudflare Workers y poniendo su URL en `backend.base_url`.

## SEO de serie

Canonical, Open Graph/Twitter, un H1 por plantilla, migas con `BreadcrumbList`, JSON-LD `MedicalClinic` en todas,
`Article` (autor colegiado, fechas) en el blog y `MedicalWebPage` en las fichas, sitemap y robots.txt.
Redirecciones 301 en `public/_redirects` (autores, portfolio de Avada vacío, /testing-promo/ y slugs antiguos).

Datos de la clínica (NAP, WhatsApp, horario, redes): `src/consts.ts`. Los enlaces de WhatsApp y teléfono llevan `data-evento`
y se envían como eventos `clic_whatsapp` / `clic_llamar` si hay `gtag` cargado.

## Migración

`scripts/wp-import.mjs` importó la API REST de WordPress (ya ejecutado; repetible si cambia algo antes del cambio de DNS).
`scripts/datos/urls-wordpress.txt` es el sitemap de WordPress (273 URLs) contra el que valida `npm run validar`.
