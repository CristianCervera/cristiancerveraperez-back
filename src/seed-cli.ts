import { openDb } from './db.js';
import { seedIfEmpty } from './seed.js';

const db = await openDb();
const seeded = await seedIfEmpty(db);
console.log(seeded ? 'Datos iniciales cargados.' : 'La base de datos ya tenía proyectos: no se ha tocado.');
await db.close();
