import 'dotenv/config';
import { initDatabase, closeDatabase } from './config/database.js';
import { createApp } from './app.js';

const PORT = Number(process.env.PORT) || 3000;

initDatabase();
const app = createApp();

const server = app.listen(PORT, () => {
  console.log(`[Rescate API] Servidor escuchando en http://localhost:${PORT}`);
  console.log(`[Rescate API] Base de datos: ${process.env.DB_PATH || './db/rescates.sqlite'}`);
});

function gracefulShutdown() {
  server.close(() => {
    closeDatabase();
    process.exit(0);
  });
}

process.on('SIGINT', gracefulShutdown);
process.on('SIGTERM', gracefulShutdown);
