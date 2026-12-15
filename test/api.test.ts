import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import request from 'supertest';
import sharp from 'sharp';
import { openDb, type Db } from '../src/db.js';
import { createApp } from '../src/app.js';
import { seedIfEmpty } from '../src/seed.js';

const H = { 'X-Requested-With': 'cristiancerveraperez' };
let db: Db;
let app: ReturnType<typeof createApp>;

beforeAll(async () => {
  db = await openDb({ url: '', pgliteDir: 'memory://' });
  await seedIfEmpty(db);
  app = createApp(db);
});
afterAll(() => db.close());

async function login() {
  const res = await request(app).post('/api/auth/login').set(H).send({ email: 'admin@cristiancerveraperez.dev', password: 'admin' });
  expect(res.status).toBe(200);
  return res.headers['set-cookie'] as unknown as string[];
}

describe('API pública', () => {
  it('devuelve el perfil y los proyectos publicados', async () => {
    const profile = await request(app).get('/api/profile');
    expect(profile.body.name).toBe('Cristian Cervera Pérez');
    const projects = await request(app).get('/api/projects');
    expect(projects.body).toHaveLength(10);
    expect(projects.body[0].slug).toBe('proppilot');
  });

  it('oculta la URL de los repositorios privados', async () => {
    const res = await request(app).get('/api/projects/bethstar');
    expect(res.body.links.every((l: { url: string }) => l.url === '')).toBe(true);
    expect(res.body.next.slug).toBe('servihostpv');
  });

  it('sirve las imágenes', async () => {
    const res = await request(app).get('/api/projects/gentree');
    const img = await request(app).get(res.body.coverUrl);
    expect(img.status).toBe(200);
    expect(img.headers['content-type']).toBe('image/webp');
  });

  it('guarda mensajes de contacto y rechaza el campo trampa', async () => {
    const ok = await request(app).post('/api/contact').set(H).send({ name: 'Ana', email: 'ana@example.com', body: 'Hola, ¿hablamos?' });
    expect(ok.status).toBe(201);
    const bot = await request(app).post('/api/contact').set(H).send({ name: 'Bot', email: 'b@example.com', body: 'spam spam', website: 'x' });
    expect(bot.status).toBe(400);
  });
});

describe('Admin', () => {
  it('exige sesión y cabecera CSRF', async () => {
    expect((await request(app).get('/api/admin/projects')).status).toBe(401);
    expect((await request(app).post('/api/auth/login').send({ email: 'x', password: 'y' })).status).toBe(403);
    expect((await request(app).post('/api/auth/login').set(H).send({ email: 'admin@cristiancerveraperez.dev', password: 'mal' })).status).toBe(401);
  });

  it('un cambio rápido solo toca los campos enviados', async () => {
    const cookie = await login();
    const all = await request(app).get('/api/admin/projects').set('Cookie', cookie);
    const p = all.body.find((x: { slug: string }) => x.slug === 'clustr');
    const res = await request(app).patch(`/api/admin/projects/${p.id}`).set(H).set('Cookie', cookie).send({ featured: true });
    expect(res.body).toMatchObject({ featured: true, status: 'published', accent: p.accent, year: p.year, coverMediaId: p.coverMediaId });
    expect(res.body.stack).toEqual(p.stack);
    await request(app).patch(`/api/admin/projects/${p.id}`).set(H).set('Cookie', cookie).send({ featured: false });
  });

  it('crea, edita, ordena y borra proyectos', async () => {
    const cookie = await login();
    const created = await request(app).post('/api/admin/projects').set(H).set('Cookie', cookie).send({ slug: 'nuevo', name: 'Nuevo' });
    expect(created.status).toBe(201);
    expect(created.body.status).toBe('draft');
    // Un borrador no sale en la web
    expect((await request(app).get('/api/projects/nuevo')).status).toBe(404);

    const dup = await request(app).post('/api/admin/projects').set(H).set('Cookie', cookie).send({ slug: 'nuevo', name: 'Otro' });
    expect(dup.status).toBe(409);

    const patched = await request(app).patch(`/api/admin/projects/${created.body.id}`).set(H).set('Cookie', cookie).send({ status: 'published', featured: true });
    expect(patched.body.status).toBe('published');
    expect(patched.body.featured).toBe(true);

    const all = await request(app).get('/api/admin/projects').set('Cookie', cookie);
    const ids = all.body.map((p: { id: number }) => p.id).reverse();
    expect((await request(app).put('/api/admin/projects/reorder').set(H).set('Cookie', cookie).send({ ids })).status).toBe(204);
    const pub = await request(app).get('/api/projects');
    expect(pub.body[0].slug).toBe('nuevo');

    expect((await request(app).delete(`/api/admin/projects/${created.body.id}`).set(H).set('Cookie', cookie)).status).toBe(204);
  });

  it('actualiza el perfil y sube imágenes', async () => {
    const cookie = await login();
    const profile = (await request(app).get('/api/admin/profile').set('Cookie', cookie)).body;
    const saved = await request(app)
      .put('/api/admin/profile')
      .set(H)
      .set('Cookie', cookie)
      .send({ ...profile, experience: [{ company: 'ACME', role: 'Dev', start: '2024', end: '' }] });
    expect(saved.status).toBe(200);
    expect(saved.body.experience[0].company).toBe('ACME');

    const png = await sharp({ create: { width: 40, height: 30, channels: 3, background: '#ff0000' } }).png().toBuffer();
    const up = await request(app).post('/api/admin/media').set(H).set('Cookie', cookie).attach('files', png, 'foto-prueba.png');
    expect(up.status).toBe(201);
    expect(up.body[0]).toMatchObject({ width: 40, height: 30, alt: 'foto prueba' });

    const stats = await request(app).get('/api/admin/stats').set('Cookie', cookie);
    expect(stats.body.projects).toBe(10);
    expect(stats.body.unread).toBe(1);
  });
});
