import { mkdirSync } from 'node:fs';
import pg from 'pg';
import { config } from './config.js';

export interface Db {
  query<T = Record<string, unknown>>(sql: string, params?: unknown[]): Promise<{ rows: T[] }>;
  exec(sql: string): Promise<void>;
  close(): Promise<void>;
}

const SCHEMA = `
create table if not exists settings (
  key text primary key,
  value jsonb not null,
  updated_at timestamptz not null default now()
);

create table if not exists media (
  id serial primary key,
  mime text not null,
  width int not null default 0,
  height int not null default 0,
  alt text not null default '',
  data bytea not null,
  created_at timestamptz not null default now()
);

create table if not exists projects (
  id serial primary key,
  slug text not null unique,
  name text not null,
  tagline text not null default '',
  summary text not null default '',
  description text not null default '',
  category text not null default '',
  role text not null default '',
  year int,
  status text not null default 'draft',
  featured boolean not null default false,
  position int not null default 0,
  accent text not null default '#7c5cff',
  stack jsonb not null default '[]',
  features jsonb not null default '[]',
  links jsonb not null default '[]',
  gallery jsonb not null default '[]',
  cover_media_id int references media(id) on delete set null,
  views int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists messages (
  id serial primary key,
  name text not null,
  email text not null,
  body text not null,
  read boolean not null default false,
  created_at timestamptz not null default now()
);
`;

async function createPglite(dir: string): Promise<Db> {
  const { PGlite } = await import('@electric-sql/pglite');
  if (dir !== 'memory://') mkdirSync(dir, { recursive: true });
  const db = new PGlite(dir);
  return {
    query: async (sql, params) => {
      const res = await db.query(sql, params as unknown[] | undefined);
      return { rows: res.rows as never[] };
    },
    exec: async (sql) => {
      await db.exec(sql);
    },
    close: () => db.close(),
  };
}

function createPg(url: string, schema: string): Db {
  const pool = new pg.Pool({
    connectionString: url,
    ssl: /sslmode=require|render\.com|neon\.tech|supabase/.test(url) ? { rejectUnauthorized: false } : undefined,
  });
  // Cada conexión nueva fija su search_path una vez, antes de su primera consulta.
  const ready = new WeakSet<pg.PoolClient>();
  async function run<T>(fn: (c: pg.PoolClient) => Promise<T>): Promise<T> {
    const client = await pool.connect();
    try {
      if (schema && !ready.has(client)) {
        await client.query(`set search_path to "${schema}", public`);
        ready.add(client);
      }
      return await fn(client);
    } finally {
      client.release();
    }
  }
  return {
    query: (sql, params) => run(async (c) => ({ rows: (await c.query(sql, params as unknown[] | undefined)).rows })),
    exec: (sql) => run(async (c) => void (await c.query(sql))),
    close: () => pool.end(),
  };
}

export async function openDb(opts: { url?: string; pgliteDir?: string } = {}): Promise<Db> {
  const url = opts.url ?? config.databaseUrl;
  const schema = config.dbSchema;
  if (schema && !/^[a-z_][a-z0-9_]{0,62}$/.test(schema)) throw new Error('DB_SCHEMA solo admite minúsculas, números y _');
  const db = url ? createPg(url, schema) : await createPglite(opts.pgliteDir ?? config.pgliteDir);
  if (url && schema) await db.exec(`create schema if not exists "${schema}"`);
  await db.exec(SCHEMA);
  return db;
}
