import { config } from './config.js';
import { openDb } from './db.js';
import { createApp } from './app.js';
import { seedIfEmpty } from './seed.js';

const db = await openDb();
await seedIfEmpty(db);
const app = createApp(db);

app.listen(config.port, () => {
  console.log(`API escuchando en http://localhost:${config.port}`);
});
