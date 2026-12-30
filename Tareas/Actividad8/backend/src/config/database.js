import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { DatabaseSync } from 'node:sqlite';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '../..');

/**
 * Registros base coherentes con el prototipo del refugio (Actividades 3, 5 y 6).
 * Se insertan automáticamente únicamente si la tabla está vacía.
 */
const SEED_RESCATES = [
  {
    codigo: 'R001',
    titulo: 'Luna — Cachorra herida en parque central',
    descripcion: 'Perra mestiza de tamaño mediano con lesión leve en pata trasera izquierda; requiere revisión veterinaria.',
    categoria: 'Perro',
    urgencia: 'Alta',
    estado: 'Reportado',
    ubicacion: 'Parque central',
    fecha_reporte: '2026-12-26',
    responsable: 'Sin asignar',
    reportante_nombre: 'Andrea Cevallos',
    reportante_correo: 'andrea.cevallos@ejemplo.com'
  },
  {
    codigo: 'R002',
    titulo: 'Milo — Gato deshidratado en barrio norte',
    descripcion: 'Gato atigrado joven hallado con signos de deshidratación moderada; en observación clínica.',
    categoria: 'Gato',
    urgencia: 'Media',
    estado: 'En Tratamiento',
    ubicacion: 'Barrio norte',
    fecha_reporte: '2026-12-27',
    responsable: 'Veterinario 1',
    reportante_nombre: 'Carlos Mendoza',
    reportante_correo: 'carlos.mendoza@ejemplo.com'
  },
  {
    codigo: 'R003',
    titulo: 'Iguana — Ejemplar de fauna silvestre junto al río',
    descripcion: 'Iguana verde desorientada cerca de vía vehicular; resguardada temporalmente para reubicación ambiental.',
    categoria: 'Silvestre',
    urgencia: 'Media',
    estado: 'Rescatado',
    ubicacion: 'Zona del río',
    fecha_reporte: '2026-12-28',
    responsable: 'Voluntario 1',
    reportante_nombre: 'Sofía Paredes',
    reportante_correo: 'sofia.paredes@ejemplo.com'
  },
  {
    codigo: 'R004',
    titulo: 'Nina — Gata esterilizada lista para adopción',
    descripcion: 'Gata doméstica de pelaje gris, vacunada, desparasitada y socializada en hogar temporal.',
    categoria: 'Gato',
    urgencia: 'Baja',
    estado: 'En Adopción',
    ubicacion: 'Sector sur',
    fecha_reporte: '2026-12-29',
    responsable: 'Voluntario 2',
    reportante_nombre: 'Luis Zambrano',
    reportante_correo: 'luis.zambrano@ejemplo.com'
  },
  {
    codigo: 'R005',
    titulo: 'Max — Perro adulto integrado a familia adoptante',
    descripcion: 'Perro mestizo recuperado por completo tras rehabilitación nutricional y entregado bajo acta de adopción.',
    categoria: 'Perro',
    urgencia: 'Baja',
    estado: 'Adoptado',
    ubicacion: 'Barrio oeste',
    fecha_reporte: '2026-12-29',
    responsable: 'Voluntario 3',
    reportante_nombre: 'Elena Bravo',
    reportante_correo: 'elena.bravo@ejemplo.com'
  }
];

let dbInstance = null;

/**
 * Inicializa la conexión SQLite, aplica el esquema SQL y carga los datos iniciales si aplica.
 * @param {string} [customPath] Ruta opcional de base de datos (por ejemplo ":memory:" en tests).
 * @returns {DatabaseSync} Instancia activa de SQLite.
 */
export function initDatabase(customPath) {
  const configuredPath = customPath || process.env.DB_PATH || './db/rescates.sqlite';
  const resolvedPath =
    configuredPath === ':memory:'
      ? ':memory:'
      : path.isAbsolute(configuredPath)
        ? configuredPath
        : path.resolve(ROOT_DIR, configuredPath);

  if (resolvedPath !== ':memory:') {
    fs.mkdirSync(path.dirname(resolvedPath), { recursive: true });
  }

  const db = new DatabaseSync(resolvedPath);
  db.exec('PRAGMA foreign_keys = ON;');

  const schemaPath = path.join(ROOT_DIR, 'db', 'schema.sql');
  const schemaSql = fs.readFileSync(schemaPath, 'utf-8');
  db.exec(schemaSql);

  const countRow = db.prepare('SELECT COUNT(*) AS total FROM rescates').get();
  if (Number(countRow.total) === 0) {
    const insertStmt = db.prepare(`
      INSERT INTO rescates (
        codigo, titulo, descripcion, categoria, urgencia, estado,
        ubicacion, fecha_reporte, responsable, reportante_nombre, reportante_correo
      ) VALUES (
        @codigo, @titulo, @descripcion, @categoria, @urgencia, @estado,
        @ubicacion, @fecha_reporte, @responsable, @reportante_nombre, @reportante_correo
      )
    `);
    for (const item of SEED_RESCATES) {
      insertStmt.run(item);
    }
  }

  dbInstance = db;
  return db;
}

/**
 * Devuelve la instancia activa de base de datos (la inicializa si aún no existe).
 * @returns {DatabaseSync}
 */
export function getDatabase() {
  if (!dbInstance) {
    return initDatabase();
  }
  return dbInstance;
}

/**
 * Cierra la conexión activa de base de datos (útil en tests y apagado limpio).
 */
export function closeDatabase() {
  if (dbInstance) {
    dbInstance.close();
    dbInstance = null;
  }
}
