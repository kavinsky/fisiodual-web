import { defineCollection, reference } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

// El id de cada entrada es su ruta sin extensión, y esa ruta ES la URL:
// src/content/paginas/disciplinas/osteopatia.md -> /disciplinas/osteopatia/
const seo = {
  title: z.string().min(10).max(70),
  description: z.string().min(70).max(160),
  h1: z.string().optional(), // si falta, se usa title
  image: z.string().optional(), // ruta en /public: imagen destacada y Open Graph
  imageAlt: z.string().optional(),
  migas: z.string().optional(), // texto corto para las migas de pan
  noindex: z.boolean().default(false), // solo si Search Console confirma 0 clics
  relacionadas: z.array(reference('paginas')).default([]),
  // Taxonomías de WordPress: generan /category/<slug>/ y /tag/<slug>/ (src/data/taxonomias.json).
  categorias: z.array(z.string()).default([]),
  etiquetas: z.array(z.string()).default([]),
  pubDate: z.coerce.date().optional(),
  updatedDate: z.coerce.date().optional(), // «revisado el»: importa en contenido sanitario
};

const paginas = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/paginas' }),
  schema: z.object({
    ...seo,
    orden: z.number().optional(), // posición en los menús y listados de fichas (como en WordPress)
    tipo: z.enum(['pagina', 'especialidad', 'patologia', 'disciplina']).default('pagina'),
    // La página lista debajo de su texto las entradas de una categoría de WP (o las fichas de un tipo).
    listado: z.enum(['noticias', 'promociones', 'disciplinas', 'patologias']).optional(),
  }),
});

// Artículos del blog. La primera carpeta es la categoría de WordPress (noticias, consultas…).
const blog = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/blog' }),
  schema: z.object({
    ...seo,
    pubDate: z.coerce.date(),
    autor: reference('equipo'),
    draft: z.boolean().default(false),
  }),
});

const equipo = defineCollection({
  loader: glob({ pattern: '*.yaml', base: './src/content/equipo' }),
  schema: z.object({
    nombre: z.string(),
    cargo: z.string(),
    colegiado: z.string().optional(), // nº de colegiado del CPFCM
    bio: z.string().optional(),
  }),
});

export const collections = { paginas, blog, equipo };
