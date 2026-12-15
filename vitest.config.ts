import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    // Los tests no leen tu .env: usan siempre estas credenciales y una base de datos en memoria.
    env: { ADMIN_EMAIL: 'admin@cristiancerveraperez.dev', ADMIN_PASSWORD: 'admin', JWT_SECRET: 'test', NODE_ENV: 'test' },
  },
});
