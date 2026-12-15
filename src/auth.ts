import { timingSafeEqual, createHash } from 'node:crypto';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import type { NextFunction, Request, Response } from 'express';
import { config } from './config.js';

export const SESSION_COOKIE = 'cc_session';
const SESSION_HOURS = 12;

// La contraseña del admin vive en el entorno: se guarda su hash al arrancar para comparar siempre igual.
const passwordHash = config.adminPassword.startsWith('$2')
  ? config.adminPassword
  : bcrypt.hashSync(config.adminPassword, 10);

const sha = (s: string) => createHash('sha256').update(s).digest();

export async function checkCredentials(email: string, password: string) {
  const emailOk = timingSafeEqual(sha(email.trim().toLowerCase()), sha(config.adminEmail));
  const passOk = await bcrypt.compare(password, passwordHash);
  return emailOk && passOk;
}

export function issueSession(res: Response) {
  const token = jwt.sign({ sub: config.adminEmail, role: 'admin' }, config.jwtSecret, {
    expiresIn: `${SESSION_HOURS}h`,
  });
  res.cookie(SESSION_COOKIE, token, {
    httpOnly: true,
    secure: config.cookieSecure,
    sameSite: 'strict',
    path: '/api',
    maxAge: SESSION_HOURS * 3600 * 1000,
  });
}

export function clearSession(res: Response) {
  res.clearCookie(SESSION_COOKIE, { path: '/api' });
}

export function readSession(req: Request): { email: string } | null {
  const token = req.cookies?.[SESSION_COOKIE];
  if (!token) return null;
  try {
    const payload = jwt.verify(token, config.jwtSecret) as { sub: string; role: string };
    return payload.role === 'admin' ? { email: payload.sub } : null;
  } catch {
    return null;
  }
}

export function requireAdmin(req: Request, res: Response, next: NextFunction) {
  if (!readSession(req)) {
    res.status(401).json({ error: 'No has iniciado sesión' });
    return;
  }
  next();
}

/** Protección CSRF: las peticiones que cambian algo deben llevar esta cabecera (un formulario externo no puede ponerla). */
export function requireCsrfHeader(req: Request, res: Response, next: NextFunction) {
  if (['GET', 'HEAD', 'OPTIONS'].includes(req.method)) return next();
  if (req.get('X-Requested-With') !== 'cristiancerveraperez') {
    res.status(403).json({ error: 'Petición no permitida' });
    return;
  }
  next();
}
