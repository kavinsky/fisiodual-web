// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import tailwindcss from '@tailwindcss/vite';
import { globSync, readFileSync } from 'node:fs';

const SITE = 'https://www.fisiodual.com';

// URLs con `noindex: true` en el frontmatter: fuera del sitemap.
const noindex = new Set(
  globSync('src/content/{paginas,blog}/**/*.md')
    .filter((f) => /^noindex:\s*true\s*$/m.test(readFileSync(f, 'utf8')))
    .map((f) => `${SITE}/${f.replace(/^src\/content\/(paginas|blog)\//, '').replace(/\.md$/, '')}/`),
);

export default defineConfig({
  site: SITE,
  // Las URLs de WordPress terminan en barra: se replican tal cual.
  trailingSlash: 'always',
  build: { format: 'directory' },
  integrations: [sitemap({ filter: (page) => !noindex.has(page) })],
  vite: { plugins: [tailwindcss()] },
});
