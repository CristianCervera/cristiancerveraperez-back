import { Router } from 'express';
import multer from 'multer';
import { rateLimit } from 'express-rate-limit';
import { z } from 'zod';
import type { Repo } from '../repo.js';
import { mediaUrl, toProject } from '../repo.js';
import { profileSchema, projectInputSchema, projectPatchSchema, reorderSchema } from '../schemas.js';
import { checkCredentials, clearSession, issueSession, readSession, requireAdmin } from '../auth.js';
import { processImage } from '../media.js';
import { loginSchema } from '../schemas.js';

const idParam = z.coerce.number().int().positive();

function zodMessage(err: z.ZodError) {
  const first = err.issues[0];
  return first ? `${first.path.join('.') || 'dato'}: ${first.message}` : 'Datos no válidos';
}

export function authRouter() {
  const r = Router();
  r.post('/login', rateLimit({ windowMs: 15 * 60_000, limit: 10 }), async (req, res) => {
    const parsed = loginSchema.safeParse(req.body);
    if (!parsed.success || !(await checkCredentials(parsed.data.email, parsed.data.password))) {
      return void res.status(401).json({ error: 'Email o contraseña incorrectos' });
    }
    issueSession(res);
    res.json({ email: parsed.data.email.toLowerCase() });
  });
  r.post('/logout', (_req, res) => {
    clearSession(res);
    res.status(204).end();
  });
  r.get('/me', (req, res) => {
    // 200 con null si no hay sesión: el panel lo consulta al cargar y no es un error.
    res.json(readSession(req));
  });
  return r;
}

export function adminRouter(repo: Repo) {
  const r = Router();
  r.use(requireAdmin);
  const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 15 * 1024 * 1024, files: 10 } });

  r.get('/stats', async (_req, res) => {
    const [stats, rows] = await Promise.all([repo.stats(), repo.listProjects({ publishedOnly: false })]);
    const top = [...rows]
      .sort((a, b) => b.views - a.views)
      .slice(0, 5)
      .map((p) => ({ id: p.id, name: p.name, slug: p.slug, views: p.views, accent: p.accent }));
    res.json({ ...stats, top });
  });

  // Proyectos
  r.get('/projects', async (_req, res) => {
    const rows = await repo.listProjects({ publishedOnly: false });
    res.json(rows.map((row) => toProject(row, { admin: true })));
  });

  r.get('/projects/:id', async (req, res) => {
    const id = idParam.safeParse(req.params.id);
    const row = id.success ? await repo.getProject(id.data) : null;
    if (!row) return void res.status(404).json({ error: 'Proyecto no encontrado' });
    res.json(toProject(row, { admin: true }));
  });

  r.post('/projects', async (req, res) => {
    const parsed = projectInputSchema.safeParse(req.body);
    if (!parsed.success) return void res.status(400).json({ error: zodMessage(parsed.error) });
    if (await repo.slugTaken(parsed.data.slug)) return void res.status(409).json({ error: 'Ya hay un proyecto con esa URL' });
    const row = await repo.createProject(parsed.data);
    res.status(201).json(toProject(row, { admin: true }));
  });

  r.put('/projects/reorder', async (req, res) => {
    const parsed = reorderSchema.safeParse(req.body);
    if (!parsed.success) return void res.status(400).json({ error: zodMessage(parsed.error) });
    await repo.reorder(parsed.data.ids);
    res.status(204).end();
  });

  r.put('/projects/:id', async (req, res) => {
    const id = idParam.safeParse(req.params.id);
    if (!id.success) return void res.status(404).json({ error: 'Proyecto no encontrado' });
    const parsed = projectInputSchema.safeParse(req.body);
    if (!parsed.success) return void res.status(400).json({ error: zodMessage(parsed.error) });
    if (await repo.slugTaken(parsed.data.slug, id.data)) return void res.status(409).json({ error: 'Ya hay un proyecto con esa URL' });
    const row = await repo.updateProject(id.data, parsed.data);
    if (!row) return void res.status(404).json({ error: 'Proyecto no encontrado' });
    res.json(toProject(row, { admin: true }));
  });

  // Cambios rápidos desde la lista (estado, destacado…): mezcla con lo que ya hay y valida el resultado completo.
  r.patch('/projects/:id', async (req, res) => {
    const id = idParam.safeParse(req.params.id);
    const current = id.success ? await repo.getProject(id.data) : null;
    if (!current) return void res.status(404).json({ error: 'Proyecto no encontrado' });
    const patch = projectPatchSchema.safeParse(req.body);
    if (!patch.success) return void res.status(400).json({ error: zodMessage(patch.error) });
    // Solo los campos que llegan: el esquema parcial rellenaría el resto con sus valores por defecto.
    const sent = Object.fromEntries(Object.entries(patch.data).filter(([k]) => k in (req.body ?? {})));
    const { cover_media_id, ...rest } = current;
    const merged = projectInputSchema.parse({ ...rest, coverMediaId: cover_media_id, ...sent });
    if (await repo.slugTaken(merged.slug, current.id)) return void res.status(409).json({ error: 'Ya hay un proyecto con esa URL' });
    const row = await repo.updateProject(current.id, merged);
    res.json(toProject(row!, { admin: true }));
  });

  r.delete('/projects/:id', async (req, res) => {
    const id = idParam.safeParse(req.params.id);
    if (!id.success || !(await repo.deleteProject(id.data))) return void res.status(404).json({ error: 'Proyecto no encontrado' });
    res.status(204).end();
  });

  // Perfil
  r.get('/profile', async (_req, res) => {
    const profile = await repo.getProfile();
    res.json(profile ? { ...profile, avatarUrl: mediaUrl(profile.avatarMediaId) } : null);
  });

  r.put('/profile', async (req, res) => {
    const parsed = profileSchema.safeParse(req.body);
    if (!parsed.success) return void res.status(400).json({ error: zodMessage(parsed.error) });
    await repo.saveProfile(parsed.data);
    res.json({ ...parsed.data, avatarUrl: mediaUrl(parsed.data.avatarMediaId) });
  });

  // Imágenes
  r.get('/media', async (_req, res) => {
    res.json(await repo.listMedia());
  });

  r.post('/media', upload.array('files', 10), async (req, res) => {
    const files = (req.files as Express.Multer.File[] | undefined) ?? [];
    if (!files.length) return void res.status(400).json({ error: 'No has enviado ninguna imagen' });
    const out = [];
    for (const file of files) {
      try {
        const img = await processImage(file.buffer);
        const alt = file.originalname.replace(/\.[^.]+$/, '').replace(/[-_]+/g, ' ').slice(0, 200);
        const id = await repo.insertMedia({ ...img, alt });
        out.push({ id, url: mediaUrl(id), width: img.width, height: img.height, alt });
      } catch {
        return void res.status(400).json({ error: `«${file.originalname}» no es una imagen válida` });
      }
    }
    res.status(201).json(out);
  });

  r.delete('/media/:id', async (req, res) => {
    const id = idParam.safeParse(req.params.id);
    if (!id.success || !(await repo.deleteMedia(id.data))) return void res.status(404).json({ error: 'Imagen no encontrada' });
    res.status(204).end();
  });

  // Mensajes del formulario de contacto
  r.get('/messages', async (_req, res) => {
    res.json(await repo.listMessages());
  });

  r.patch('/messages/:id', async (req, res) => {
    const id = idParam.safeParse(req.params.id);
    const body = z.object({ read: z.boolean() }).safeParse(req.body);
    if (!id.success || !body.success) return void res.status(400).json({ error: 'Datos no válidos' });
    if (!(await repo.setMessageRead(id.data, body.data.read))) return void res.status(404).json({ error: 'Mensaje no encontrado' });
    res.status(204).end();
  });

  r.delete('/messages/:id', async (req, res) => {
    const id = idParam.safeParse(req.params.id);
    if (!id.success || !(await repo.deleteMessage(id.data))) return void res.status(404).json({ error: 'Mensaje no encontrado' });
    res.status(204).end();
  });

  return r;
}
