import { getDatabase } from '../config/database.js';

/**
 * Modelo de acceso a datos para la entidad Rescate.
 * Todas las consultas SQL usan parámetros enlazados para evitar inyección SQL.
 */
export const RescateModel = {
  /**
   * Lista los rescates aplicando filtros opcionales por categoría, urgencia, estado o búsqueda libre.
   * @param {{ categoria?: string, urgencia?: string, estado?: string, q?: string }} filters
   * @returns {Array<object>}
   */
  findAll(filters = {}) {
    const db = getDatabase();
    const conditions = [];
    const params = {};

    if (filters.categoria) {
      conditions.push('categoria = @categoria');
      params.categoria = filters.categoria;
    }
    if (filters.urgencia) {
      conditions.push('urgencia = @urgencia');
      params.urgencia = filters.urgencia;
    }
    if (filters.estado) {
      conditions.push('estado = @estado');
      params.estado = filters.estado;
    }
    if (filters.q) {
      conditions.push('(titulo LIKE @q OR descripcion LIKE @q OR ubicacion LIKE @q OR codigo LIKE @q)');
      params.q = `%${filters.q}%`;
    }

    const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
    const sql = `SELECT * FROM rescates ${whereClause} ORDER BY id ASC`;
    return db.prepare(sql).all(params);
  },

  /**
   * Obtiene métricas agregadas por estado y urgencia para el Dashboard del refugio.
   * @returns {{ total: number, porEstado: Record<string, number>, porUrgencia: Record<string, number> }}
   */
  getSummary() {
    const db = getDatabase();
    const totalRow = db.prepare('SELECT COUNT(*) AS total FROM rescates').get();
    const stateRows = db.prepare('SELECT estado, COUNT(*) AS cantidad FROM rescates GROUP BY estado').all();
    const urgencyRows = db.prepare('SELECT urgencia, COUNT(*) AS cantidad FROM rescates GROUP BY urgencia').all();

    const porEstado = {};
    for (const row of stateRows) {
      porEstado[row.estado] = Number(row.cantidad);
    }
    const porUrgencia = {};
    for (const row of urgencyRows) {
      porUrgencia[row.urgencia] = Number(row.cantidad);
    }

    return {
      total: Number(totalRow.total),
      porEstado,
      porUrgencia
    };
  },

  /**
   * Busca un rescate por su identificador numérico.
   * @param {number} id
   * @returns {object | undefined}
   */
  findById(id) {
    const db = getDatabase();
    return db.prepare('SELECT * FROM rescates WHERE id = ?').get(id);
  },

  /**
   * Inserta un nuevo expediente de rescate y genera su código correlativo (R00X).
   * @param {object} data
   * @returns {object} Registro recién creado.
   */
  create(data) {
    const db = getDatabase();
    const insertStmt = db.prepare(`
      INSERT INTO rescates (
        titulo, descripcion, categoria, urgencia, estado,
        ubicacion, fecha_reporte, responsable, reportante_nombre, reportante_correo
      ) VALUES (
        @titulo, @descripcion, @categoria, @urgencia, @estado,
        @ubicacion, @fecha_reporte, @responsable, @reportante_nombre, @reportante_correo
      )
    `);

    const result = insertStmt.run(data);
    const newId = Number(result.lastInsertRowid);
    const codigo = `R${String(newId).padStart(3, '0')}`;

    db.prepare('UPDATE rescates SET codigo = ? WHERE id = ?').run(codigo, newId);
    return this.findById(newId);
  },

  /**
   * Actualiza los campos de un rescate existente y refresca updated_at.
   * @param {number} id
   * @param {object} data
   * @returns {object | null} Registro actualizado o null si no existe.
   */
  update(id, data) {
    const db = getDatabase();
    const existing = this.findById(id);
    if (!existing) {
      return null;
    }

    const updated = {
      id,
      titulo: data.titulo ?? existing.titulo,
      descripcion: data.descripcion ?? existing.descripcion,
      categoria: data.categoria ?? existing.categoria,
      urgencia: data.urgencia ?? existing.urgencia,
      estado: data.estado ?? existing.estado,
      ubicacion: data.ubicacion ?? existing.ubicacion,
      fecha_reporte: data.fecha_reporte ?? existing.fecha_reporte,
      responsable: data.responsable ?? existing.responsable,
      reportante_nombre: data.reportante_nombre ?? existing.reportante_nombre,
      reportante_correo: data.reportante_correo ?? existing.reportante_correo
    };

    db.prepare(`
      UPDATE rescates
      SET titulo = @titulo,
          descripcion = @descripcion,
          categoria = @categoria,
          urgencia = @urgencia,
          estado = @estado,
          ubicacion = @ubicacion,
          fecha_reporte = @fecha_reporte,
          responsable = @responsable,
          reportante_nombre = @reportante_nombre,
          reportante_correo = @reportante_correo,
          updated_at = datetime('now')
      WHERE id = @id
    `).run(updated);

    return this.findById(id);
  },

  /**
   * Elimina un rescate por ID.
   * @param {number} id
   * @returns {boolean} true si existía y fue eliminado.
   */
  remove(id) {
    const db = getDatabase();
    const result = db.prepare('DELETE FROM rescates WHERE id = ?').run(id);
    return Number(result.changes) > 0;
  }
};
