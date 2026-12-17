# fisiodual-web

Web estática de FisioDual con Astro + Tailwind CSS v4. Sustituye al WordPress actual.

```sh
npm install
npm run dev      # http://localhost:4321
npm run build    # astro check + build a dist/
```

## Contenido

La ruta del archivo **es** la URL (se mantienen las de WordPress, con barra final):

| Archivo | URL |
|---|---|
| `src/content/paginas/disciplinas/osteopatia.md` | `/disciplinas/osteopatia/` |
| `src/content/blog/noticias/bursitis.md` | `/noticias/bursitis/` |

- `paginas`: páginas fijas (especialidades, patologías, disciplinas, legales…).
- `blog`: artículos; la primera carpeta es la categoría (`noticias`, `consultas`…) y genera su listado.
- `equipo`: fisioterapeutas (autores de los artículos).

El esquema está en `src/content.config.ts`: `title` (10–70) y `description` (70–160) son obligatorios, el build falla sin ellos.
`relacionadas` enlaza páginas entre sí; los artículos que apuntan a una página salen en ella como «Artículos relacionados».
`noindex: true` añade la meta robots y saca la URL del sitemap (solo si Search Console confirma 0 clics).

## SEO de serie

Canonical, Open Graph/Twitter, un H1 por plantilla, migas con `BreadcrumbList`, JSON-LD `MedicalClinic` en todas,
`Article` en el blog y `MedicalWebPage` en las patologías, sitemap y robots.txt. Redirecciones 301 en `public/_redirects`.

Datos de la clínica (NAP, WhatsApp, horario): `src/consts.ts`.
Los enlaces de WhatsApp y teléfono llevan `data-evento` para medirlos como conversiones.
