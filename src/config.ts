import 'dotenv/config';

const isProd = process.env.NODE_ENV === 'production';

// En producción faltar cualquiera de estas es un error: se avisa de todas a la vez.
// DATABASE_URL también, porque sin ella se usaría la base embebida, que se borra en cada despliegue.
if (isProd) {
  const missing = ['ADMIN_EMAIL', 'ADMIN_PASSWORD', 'JWT_SECRET', 'DATABASE_URL'].filter((k) => !process.env[k]);
  if (missing.length) {
    throw new Error(`Faltan variables de entorno: ${missing.join(', ')}. Añádelas en Render › cristiancerveraperez-api › Environment.`);
  }
}

function required(name: string, devDefault: string): string {
  const value = process.env[name];
  if (value) return value;
  if (isProd) throw new Error(`Falta la variable de entorno ${name}`);
  return devDefault;
}

export const config = {
  isProd,
  port: Number(process.env.PORT ?? 3000),
  databaseUrl: process.env.DATABASE_URL ?? '',
  /** Esquema de PostgreSQL donde van las tablas: permite compartir una base de datos con otros proyectos. */
  dbSchema: process.env.DB_SCHEMA ?? '',
  pgliteDir: process.env.PGLITE_DIR ?? './data/pglite',
  adminEmail: required('ADMIN_EMAIL', 'admin@cristiancerveraperez.dev').toLowerCase(),
  adminPassword: required('ADMIN_PASSWORD', 'admin'),
  jwtSecret: required('JWT_SECRET', 'dev-secret-no-usar-en-produccion'),
  corsOrigins: (process.env.CORS_ORIGINS ?? '').split(',').map((s) => s.trim()).filter(Boolean),
  cookieSecure: process.env.COOKIE_SECURE ? process.env.COOKIE_SECURE === 'true' : isProd,
  /** Carpeta con el build del front para servirlo desde el mismo origen (opcional). */
  staticDir: process.env.STATIC_DIR ?? '',
};
