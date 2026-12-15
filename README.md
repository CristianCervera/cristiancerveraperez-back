# cristiancerveraperez-back

API de la web personal de Cristian Cervera Pérez: perfil, proyectos, imágenes y mensajes de contacto, y el acceso al panel `/admin`.
El front está en [cristiancerveraperez](https://github.com/CristianCervera/cristiancerveraperez).

Node 22 · Express 5 · TypeScript · PostgreSQL (o PGlite embebido en local) · Zod · sharp · Vitest.

## Arrancar

```bash
npm install
cp .env.example .env      # cambia ADMIN_PASSWORD y JWT_SECRET
npm run dev               # http://localhost:3000
```

Sin `DATABASE_URL` usa una base de datos PostgreSQL embebida en `./data` (no hace falta instalar nada).
La primera vez carga el perfil y los 10 proyectos iniciales con sus imágenes (`seed/`). Para empezar de cero: borra `./data`.

| Script | |
| --- | --- |
| `npm run dev` | Desarrollo con recarga |
| `npm test` | Tests de la API (base de datos en memoria) |
| `npm run build` / `npm start` | Producción |

## API

Pública: `GET /api/profile`, `GET /api/projects`, `GET /api/projects/:slug`, `POST /api/projects/:slug/view`, `GET /api/media/:id`, `POST /api/contact`.

Panel (con sesión): `POST /api/auth/login|logout`, `GET /api/auth/me`, y bajo `/api/admin`: `stats`, `projects` (CRUD, `PATCH` para cambios rápidos, `PUT projects/reorder`), `profile`, `media` (subida múltiple, se guardan en WebP en la base de datos) y `messages`.

## Seguridad

- Un único administrador, definido por `ADMIN_EMAIL` y `ADMIN_PASSWORD` (vale también un hash bcrypt que empiece por `$2`).
- Sesión JWT en cookie `HttpOnly; SameSite=Strict` limitada a `/api`, 12 h.
- Toda petición que cambia algo debe llevar `X-Requested-With: cristiancerveraperez` (anti-CSRF).
- Límites de intentos en login, contacto y visitas; validación con Zod; `helmet`.
- Las URLs de repositorios marcados como privados no salen en la API pública.

## Despliegue

`render.yaml` crea en Render la API y la web estática (que reenvía `/api/*` a la API). Al crearlo pide `ADMIN_EMAIL`, `ADMIN_PASSWORD` y `DATABASE_URL`: cualquier PostgreSQL vale (Neon, Supabase o una base de Render que ya tengas). Las tablas van en el esquema `DB_SCHEMA` (`portfolio`), así que se puede compartir la base de datos con otro proyecto sin que choquen.
También puedes servir el front desde la API: `STATIC_DIR=../cristiancerveraperez/dist npm start`.
