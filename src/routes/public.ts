import { Router } from 'express';
import { rateLimit } from 'express-rate-limit';
import type { Repo } from '../repo.js';
import { mediaUrl, toProject } from '../repo.js';
import { contactSchema } from '../schemas.js';

export function publicRouter(repo: Repo) {
  const r = Router();

  r.get('/profile', async (_req, res) => {
    const profile = await repo.getProfile();
    if (!profile) return void res.status(404).json({ error: 'Perfil sin configurar' });
    res.json({ ...profile, avatarUrl: mediaUrl(profile.avatarMediaId) });
  });

  r.get('/projects', async (_req, res) => {
    const rows = await repo.listProjects({ publishedOnly: true });
    res.json(rows.map((row) => toProject(row)));
  });

  r.get('/projects/:slug', async (req, res) => {
    const row = await repo.getProjectBySlug(req.params.slug);
    if (!row || row.status !== 'published') return void res.status(404).json({ error: 'Proyecto no encontrado' });
    const all = await repo.listProjects({ publishedOnly: true });
    const i = all.findIndex((p) => p.id === row.id);
    const next = all[(i + 1) % all.length];
    const prev = all[(i - 1 + all.length) % all.length];
    const brief = (p: typeof row | undefined) =>
      p && p.id !== row.id ? { slug: p.slug, name: p.name, tagline: p.tagline, accent: p.accent, coverUrl: mediaUrl(p.cover_media_id) } : null;
    res.json({ ...toProject(row), next: brief(next), prev: brief(prev) });
  });

  // Cuenta una visita a la ficha (el front la llama una vez por visita).
  r.post('/projects/:slug/view', rateLimit({ windowMs: 60_000, limit: 30 }), async (req, res) => {
    const row = await repo.getProjectBySlug(req.params.slug);
    if (row?.status === 'published') await repo.addView(row.id);
    res.status(204).end();
  });

  r.get('/media/:id', async (req, res) => {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) return void res.status(404).end();
    const media = await repo.getMedia(id);
    if (!media) return void res.status(404).end();
    res.set('Content-Type', media.mime);
    res.set('Cache-Control', 'public, max-age=31536000, immutable');
    res.send(Buffer.from(media.data));
  });

  r.post('/contact', rateLimit({ windowMs: 15 * 60_000, limit: 5 }), async (req, res) => {
    const parsed = contactSchema.safeParse(req.body);
    if (!parsed.success) return void res.status(400).json({ error: 'Revisa los campos del formulario' });
    const { name, email, body } = parsed.data;
    await repo.insertMessage({ name, email, body });
    res.status(201).json({ ok: true });
  });

  return r;
}
