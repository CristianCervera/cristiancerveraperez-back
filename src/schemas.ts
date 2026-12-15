import { z } from 'zod';

const text = (max: number) => z.string().trim().max(max);
const url = z.string().trim().max(500).refine((v) => v === '' || /^(https?:\/\/|mailto:|\/)/.test(v), 'URL no válida');

export const linkSchema = z.object({
  label: text(80).min(1),
  url,
  kind: z.enum(['live', 'repo', 'docs', 'other']).default('other'),
  private: z.boolean().default(false),
});

export const galleryItemSchema = z.object({
  mediaId: z.number().int().positive(),
  caption: text(200).default(''),
});

export const projectInputSchema = z.object({
  slug: z
    .string()
    .trim()
    .min(1)
    .max(80)
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'Solo minúsculas, números y guiones'),
  name: text(120).min(1),
  tagline: text(200).default(''),
  summary: text(600).default(''),
  description: text(20000).default(''),
  category: text(60).default(''),
  role: text(120).default(''),
  year: z.number().int().min(1990).max(2100).nullable().default(null),
  status: z.enum(['draft', 'published', 'archived']).default('draft'),
  featured: z.boolean().default(false),
  accent: z.string().regex(/^#[0-9a-fA-F]{6}$/).default('#7c5cff'),
  stack: z.array(text(40).min(1)).max(40).default([]),
  features: z
    .array(z.object({ title: text(120).min(1), body: text(800).default('') }))
    .max(40)
    .default([]),
  links: z.array(linkSchema).max(12).default([]),
  gallery: z.array(galleryItemSchema).max(40).default([]),
  coverMediaId: z.number().int().positive().nullable().default(null),
});
export type ProjectInput = z.infer<typeof projectInputSchema>;

export const projectPatchSchema = projectInputSchema.partial();

export const reorderSchema = z.object({ ids: z.array(z.number().int().positive()).max(500) });

export const profileSchema = z.object({
  name: text(120).min(1),
  headline: text(200).default(''),
  /** Frase corta bajo el nombre en la portada. */
  tagline: text(300).default(''),
  location: text(120).default(''),
  availability: text(160).default(''),
  about: text(6000).default(''),
  email: z.union([z.literal(''), z.email().max(200)]).default(''),
  avatarMediaId: z.number().int().positive().nullable().default(null),
  /** Cifras destacadas de «Sobre mí» (7+ · años con Vue…). */
  highlights: z.array(z.object({ value: text(12).min(1), label: text(80).min(1) })).max(6).default([]),
  /** Clientes o empresas para los que has trabajado. */
  clients: z.array(text(60).min(1)).max(40).default([]),
  socials: z.array(z.object({ label: text(40).min(1), url })).max(12).default([]),
  experience: z
    .array(
      z.object({
        company: text(120).min(1),
        role: text(120).min(1),
        location: text(120).default(''),
        start: text(20).default(''),
        end: text(20).default(''),
        description: text(3000).default(''),
      }),
    )
    .max(40)
    .default([]),
  education: z
    .array(
      z.object({
        school: text(160).min(1),
        degree: text(200).default(''),
        start: text(20).default(''),
        end: text(20).default(''),
        description: text(2000).default(''),
      }),
    )
    .max(20)
    .default([]),
  skills: z
    .array(z.object({ group: text(60).min(1), items: z.array(text(40).min(1)).max(40) }))
    .max(20)
    .default([]),
  languages: z.array(z.object({ name: text(40).min(1), level: text(60).default('') })).max(12).default([]),
  certifications: z
    .array(z.object({ name: text(160).min(1), issuer: text(120).default(''), year: text(10).default('') }))
    .max(30)
    .default([]),
});
export type Profile = z.infer<typeof profileSchema>;

export const loginSchema = z.object({ email: z.string().trim().max(200), password: z.string().max(200) });

export const contactSchema = z.object({
  name: text(120).min(1),
  email: z.email().max(200),
  body: text(4000).min(5),
  /** Campo trampa: los humanos lo dejan vacío. */
  website: z.string().max(0).optional().default(''),
});
