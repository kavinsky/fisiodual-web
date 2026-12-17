import { defineCollection, reference } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

// El id de cada entrada es su ruta sin extensión, y esa ruta ES la URL:
// src/content/paginas/disciplinas/osteopatia.md -> /disciplinas/osteopatia/
const seo = {
  title: z.string().min(10).max(70),
  description: z.string().min(70).max(160),
  h1: z.string().optional(), // si falta, se usa title
  image: z.string().optional(), // ruta en /public para Open Graph
  migas: z.string().optional(), // texto corto para las migas de pan
  noindex: z.boolean().default(false), // solo si Search Console confirma 0 clics
  relacionadas: z.array(reference('paginas')).default([]),
};

const paginas = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/paginas' }),
  schema: z.object({
    ...seo,
    tipo: z.enum(['pagina', 'especialidad', 'patologia', 'disciplina']).default('pagina'),
  }),
});

// Artículos del blog. La primera carpeta es la categoría de WordPress (noticias, consultas…).
const blog = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/blog' }),
  schema: z.object({
    ...seo,
    pubDate: z.coerce.date(),
    updatedDate: z.coerce.date().optional(), // «revisado el»: importa en contenido sanitario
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
