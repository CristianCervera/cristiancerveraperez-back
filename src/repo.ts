import type { Db } from './db.js';
import type { Profile, ProjectInput } from './schemas.js';

export interface ProjectRow {
  id: number;
  slug: string;
  name: string;
  tagline: string;
  summary: string;
  description: string;
  category: string;
  role: string;
  year: number | null;
  status: string;
  featured: boolean;
  position: number;
  accent: string;
  stack: string[];
  features: { title: string; body: string }[];
  links: { label: string; url: string; kind: string; private: boolean }[];
  gallery: { mediaId: number; caption: string }[];
  cover_media_id: number | null;
  views: number;
  created_at: string;
  updated_at: string;
}

export const mediaUrl = (id: number | null | undefined) => (id ? `/api/media/${id}` : null);

/** Proyecto tal y como lo ve el front. */
export function toProject(row: ProjectRow, opts: { admin?: boolean } = {}) {
  return {
    id: row.id,
    slug: row.slug,
    name: row.name,
    tagline: row.tagline,
    summary: row.summary,
    description: row.description,
    category: row.category,
    role: row.role,
    year: row.year,
    status: row.status,
    featured: row.featured,
    position: row.position,
    accent: row.accent,
    stack: row.stack,
    features: row.features,
    // En la web pública, los repositorios privados se muestran sin enlace.
    links: opts.admin ? row.links : row.links.map((l) => (l.private ? { ...l, url: '' } : l)),
    gallery: row.gallery.map((g) => ({ ...g, url: mediaUrl(g.mediaId)! })),
    coverMediaId: row.cover_media_id,
    coverUrl: mediaUrl(row.cover_media_id),
    ...(opts.admin ? { views: row.views, createdAt: row.created_at, updatedAt: row.updated_at } : {}),
  };
}

const COLUMNS = `slug, name, tagline, summary, description, category, role, year, status, featured, accent,
  stack, features, links, gallery, cover_media_id`;

function values(p: ProjectInput): unknown[] {
  return [
    p.slug,
    p.name,
    p.tagline,
    p.summary,
    p.description,
    p.category,
    p.role,
    p.year,
    p.status,
    p.featured,
    p.accent,
    JSON.stringify(p.stack),
    JSON.stringify(p.features),
    JSON.stringify(p.links),
    JSON.stringify(p.gallery),
    p.coverMediaId,
  ];
}

export function createRepo(db: Db) {
  return {
    async listProjects(opts: { publishedOnly: boolean }) {
      const where = opts.publishedOnly ? `where status = 'published'` : '';
      const { rows } = await db.query<ProjectRow>(`select * from projects ${where} order by position, id`);
      return rows;
    },
    async getProjectBySlug(slug: string) {
      const { rows } = await db.query<ProjectRow>('select * from projects where slug = $1', [slug]);
      return rows[0] ?? null;
    },
    async getProject(id: number) {
      const { rows } = await db.query<ProjectRow>('select * from projects where id = $1', [id]);
      return rows[0] ?? null;
    },
    async createProject(p: ProjectInput) {
      const { rows } = await db.query<ProjectRow>(
        `insert into projects (${COLUMNS}, position)
         values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,
                 (select coalesce(max(position), -1) + 1 from projects))
         returning *`,
        values(p),
      );
      return rows[0]!;
    },
    async updateProject(id: number, p: ProjectInput) {
      const { rows } = await db.query<ProjectRow>(
        `update projects set (${COLUMNS}, updated_at) =
           ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16, now())
         where id = $17 returning *`,
        [...values(p), id],
      );
      return rows[0] ?? null;
    },
    async deleteProject(id: number) {
      const { rows } = await db.query('delete from projects where id = $1 returning id', [id]);
      return rows.length > 0;
    },
    async reorder(ids: number[]) {
      for (const [i, id] of ids.entries()) {
        await db.query('update projects set position = $1 where id = $2', [i, id]);
      }
    },
    async addView(id: number) {
      await db.query('update projects set views = views + 1 where id = $1', [id]);
    },
    async slugTaken(slug: string, exceptId?: number) {
      const { rows } = await db.query('select id from projects where slug = $1 and id <> $2', [slug, exceptId ?? 0]);
      return rows.length > 0;
    },

    async getProfile(): Promise<Profile | null> {
      const { rows } = await db.query<{ value: Profile }>(`select value from settings where key = 'profile'`);
      return rows[0]?.value ?? null;
    },
    async saveProfile(profile: Profile) {
      await db.query(
        `insert into settings (key, value) values ('profile', $1)
         on conflict (key) do update set value = excluded.value, updated_at = now()`,
        [JSON.stringify(profile)],
      );
    },

    async insertMedia(m: { mime: string; width: number; height: number; alt: string; data: Buffer }) {
      const { rows } = await db.query<{ id: number }>(
        'insert into media (mime, width, height, alt, data) values ($1,$2,$3,$4,$5) returning id',
        [m.mime, m.width, m.height, m.alt, m.data],
      );
      return rows[0]!.id;
    },
    async getMedia(id: number) {
      const { rows } = await db.query<{ mime: string; data: Uint8Array; created_at: string }>(
        'select mime, data, created_at from media where id = $1',
        [id],
      );
      return rows[0] ?? null;
    },
    async listMedia() {
      const { rows } = await db.query<{ id: number; mime: string; width: number; height: number; alt: string; size: number; created_at: string }>(
        'select id, mime, width, height, alt, length(data) as size, created_at from media order by id desc',
      );
      return rows.map((r) => ({ ...r, size: Number(r.size), url: mediaUrl(r.id) }));
    },
    async deleteMedia(id: number) {
      const { rows } = await db.query('delete from media where id = $1 returning id', [id]);
      return rows.length > 0;
    },

    async insertMessage(m: { name: string; email: string; body: string }) {
      await db.query('insert into messages (name, email, body) values ($1,$2,$3)', [m.name, m.email, m.body]);
    },
    async listMessages() {
      const { rows } = await db.query('select * from messages order by created_at desc limit 500');
      return rows;
    },
    async setMessageRead(id: number, read: boolean) {
      const { rows } = await db.query('update messages set read = $1 where id = $2 returning id', [read, id]);
      return rows.length > 0;
    },
    async deleteMessage(id: number) {
      const { rows } = await db.query('delete from messages where id = $1 returning id', [id]);
      return rows.length > 0;
    },

    async stats() {
      const { rows } = await db.query<Record<string, string | number>>(`
        select
          (select count(*) from projects) as projects,
          (select count(*) from projects where status = 'published') as published,
          (select count(*) from projects where status = 'draft') as drafts,
          (select count(*) from projects where featured) as featured,
          (select coalesce(sum(views), 0) from projects) as views,
          (select count(*) from messages where not read) as unread,
          (select count(*) from media) as media`);
      const r = rows[0]!;
      return Object.fromEntries(Object.entries(r).map(([k, v]) => [k, Number(v)]));
    },
  };
}
export type Repo = ReturnType<typeof createRepo>;
