-- Esquema relacional SQLite para el Sistema de Control de Rescate y Adopción Animal
-- Asignatura: Desarrollo de Sistemas Informáticos (UTM 2026-2)
-- Autor: Steven Alejandro Ortiz Vite

CREATE TABLE IF NOT EXISTS rescates (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  codigo TEXT UNIQUE,
  titulo TEXT NOT NULL,
  descripcion TEXT NOT NULL,
  categoria TEXT NOT NULL CHECK (categoria IN ('Perro', 'Gato', 'Silvestre')),
  urgencia TEXT NOT NULL CHECK (urgencia IN ('Alta', 'Media', 'Baja')),
  estado TEXT NOT NULL DEFAULT 'Rescatado'
    CHECK (estado IN ('Reportado', 'Rescatado', 'En Tratamiento', 'En Adopción', 'Adoptado')),
  ubicacion TEXT NOT NULL DEFAULT 'No especificada',
  fecha_reporte TEXT NOT NULL,
  responsable TEXT NOT NULL DEFAULT 'Sin asignar',
  reportante_nombre TEXT DEFAULT '',
  reportante_correo TEXT DEFAULT '',
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_rescates_categoria ON rescates (categoria);
CREATE INDEX IF NOT EXISTS idx_rescates_urgencia ON rescates (urgencia);
CREATE INDEX IF NOT EXISTS idx_rescates_estado ON rescates (estado);
