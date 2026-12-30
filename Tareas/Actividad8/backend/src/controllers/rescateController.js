import { RescateModel } from '../models/rescateModel.js';

export const CATEGORIAS_VALIDAS = ['Perro', 'Gato', 'Silvestre'];
export const URGENCIAS_VALIDAS = ['Alta', 'Media', 'Baja'];
export const ESTADOS_VALIDOS = ['Reportado', 'Rescatado', 'En Tratamiento', 'En Adopción', 'Adoptado'];

/**
 * Elimina etiquetas HTML básicas para mitigar XSS persistente.
 * @param {unknown} value
 * @returns {string}
 */
function sanitizeText(value) {
  if (typeof value !== 'string') {
    return '';
  }
  return value.replace(/<[^>]*>/g, '').trim();
}

/**
 * Normaliza aliases comunes del frontend hacia los valores canónicos de la base de datos.
 */
function normalizeCategoria(raw) {
  const clean = sanitizeText(raw).toLowerCase();
  if (clean === 'perro' || clean === 'perros') return 'Perro';
  if (clean === 'gato' || clean === 'gatos') return 'Gato';
  if (clean === 'silvestre' || clean === 'fauna silvestre' || clean === 'fauna-silvestre') return 'Silvestre';
  return sanitizeText(raw);
}

function normalizeUrgencia(raw) {
  const clean = sanitizeText(raw).toLowerCase();
  if (clean === 'alta') return 'Alta';
  if (clean === 'media') return 'Media';
  if (clean === 'baja') return 'Baja';
  return sanitizeText(raw);
}

function normalizeEstado(raw) {
  const clean = sanitizeText(raw).toLowerCase();
  if (clean === 'reportado') return 'Reportado';
  if (clean === 'rescatado') return 'Rescatado';
  if (clean === 'en tratamiento') return 'En Tratamiento';
  if (clean === 'en adopción' || clean === 'en adopcion' || clean === 'adopción' || clean === 'adopcion') {
    return 'En Adopción';
  }
  if (clean === 'adoptado') return 'Adoptado';
  return sanitizeText(raw);
}

/**
 * Valida la carga útil de creación o actualización de un rescate.
 * @param {object} body Cuerpo de la petición HTTP.
 * @param {boolean} isPartial Si es true (PUT parcial), solo valida los campos presentes.
 * @param {object | null} existing Registro previo para reglas combinadas.
 */
function validatePayload(body, isPartial = false, existing = null) {
  const errors = [];
  const data = {};

  if (!isPartial || body.titulo !== undefined) {
    const titulo = sanitizeText(body.titulo);
    if (!titulo || titulo.length < 3) {
      errors.push('El campo "titulo" es obligatorio y debe tener al menos 3 caracteres.');
    } else {
      data.titulo = titulo;
    }
  }

  if (!isPartial || body.descripcion !== undefined) {
    const descripcion = sanitizeText(body.descripcion);
    if (!descripcion || descripcion.length < 5) {
      errors.push('El campo "descripcion" es obligatorio y debe tener al menos 5 caracteres.');
    } else {
      data.descripcion = descripcion;
    }
  }

  if (!isPartial || body.categoria !== undefined) {
    const categoria = normalizeCategoria(body.categoria);
    if (!CATEGORIAS_VALIDAS.includes(categoria)) {
      errors.push(`El campo "categoria" debe ser uno de: ${CATEGORIAS_VALIDAS.join(', ')}.`);
    } else {
      data.categoria = categoria;
    }
  }

  if (!isPartial || body.urgencia !== undefined) {
    const urgencia = normalizeUrgencia(body.urgencia);
    if (!URGENCIAS_VALIDAS.includes(urgencia)) {
      errors.push(`El campo "urgencia" debe ser uno de: ${URGENCIAS_VALIDAS.join(', ')}.`);
    } else {
      data.urgencia = urgencia;
    }
  }

  if (body.estado !== undefined) {
    const estado = normalizeEstado(body.estado);
    if (!ESTADOS_VALIDOS.includes(estado)) {
      errors.push(`El campo "estado" debe ser uno de: ${ESTADOS_VALIDOS.join(', ')}.`);
    } else {
      data.estado = estado;
    }
  } else if (!isPartial) {
    data.estado = 'Rescatado';
  }

  // Regla de dominio del refugio: la fauna silvestre no se entrega en adopción
  const finalCategoria = data.categoria ?? existing?.categoria;
  const finalEstado = data.estado ?? existing?.estado;
  if (finalCategoria === 'Silvestre' && (finalEstado === 'En Adopción' || finalEstado === 'Adoptado')) {
    errors.push('La fauna silvestre no puede pasar a "En Adopción" ni "Adoptado"; debe coordinarse su reubicación.');
  }

  if (body.ubicacion !== undefined) {
    data.ubicacion = sanitizeText(body.ubicacion) || 'No especificada';
  } else if (!isPartial) {
    data.ubicacion = 'No especificada';
  }

  if (body.fecha_reporte !== undefined) {
    const fecha = sanitizeText(body.fecha_reporte);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(fecha)) {
      errors.push('El campo "fecha_reporte" debe tener formato YYYY-MM-DD.');
    } else {
      data.fecha_reporte = fecha;
    }
  } else if (!isPartial) {
    data.fecha_reporte = new Date().toISOString().slice(0, 10);
  }

  if (body.responsable !== undefined) {
    data.responsable = sanitizeText(body.responsable) || 'Sin asignar';
  } else if (!isPartial) {
    data.responsable = 'Sin asignar';
  }

  if (body.reportante_nombre !== undefined) {
    data.reportante_nombre = sanitizeText(body.reportante_nombre);
  } else if (!isPartial) {
    data.reportante_nombre = '';
  }

  if (body.reportante_correo !== undefined) {
    const correo = sanitizeText(body.reportante_correo);
    if (correo && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(correo)) {
      errors.push('El campo "reportante_correo" no tiene un formato de correo válido.');
    } else {
      data.reportante_correo = correo;
    }
  } else if (!isPartial) {
    data.reportante_correo = '';
  }

  return { errors, data };
}

/**
 * Parsea y valida el parámetro de ruta :id como entero positivo.
 */
function parseId(rawId) {
  const parsed = Number(rawId);
  if (!Number.isInteger(parsed) || parsed <= 0) {
    return null;
  }
  return parsed;
}

/**
 * Controlador REST para los endpoints /rescates.
 */
export const RescateController = {
  /** GET /rescates — Lista todos los casos con filtros opcionales y resumen estadístico. */
  listar(req, res) {
    const filters = {
      categoria: req.query.categoria ? normalizeCategoria(req.query.categoria) : undefined,
      urgencia: req.query.urgencia ? normalizeUrgencia(req.query.urgencia) : undefined,
      estado: req.query.estado ? normalizeEstado(req.query.estado) : undefined,
      q: req.query.q ? sanitizeText(req.query.q) : undefined
    };

    const rescates = RescateModel.findAll(filters);
    const resumen = RescateModel.getSummary();

    return res.status(200).json({
      ok: true,
      total: rescates.length,
      resumen,
      data: rescates
    });
  },

  /** GET /rescates/:id — Consulta un caso específico por su ID. */
  obtenerPorId(req, res) {
    const id = parseId(req.params.id);
    if (!id) {
      return res.status(400).json({
        ok: false,
        error: 'El parámetro "id" debe ser un número entero positivo.'
      });
    }

    const rescate = RescateModel.findById(id);
    if (!rescate) {
      return res.status(404).json({
        ok: false,
        error: `No se encontró ningún rescate con el id ${id}.`
      });
    }

    return res.status(200).json({
      ok: true,
      data: rescate
    });
  },

  /** POST /rescates — Registra un nuevo caso de rescate animal. */
  crear(req, res) {
    const { errors, data } = validatePayload(req.body || {}, false, null);
    if (errors.length > 0) {
      return res.status(400).json({
        ok: false,
        error: 'Error de validación en los datos enviados.',
        detalles: errors
      });
    }

    const creado = RescateModel.create(data);
    return res.status(201).json({
      ok: true,
      mensaje: 'Caso de rescate registrado correctamente.',
      data: creado
    });
  },

  /** PUT /rescates/:id — Actualiza el estado o detalles de un expediente existente. */
  actualizar(req, res) {
    const id = parseId(req.params.id);
    if (!id) {
      return res.status(400).json({
        ok: false,
        error: 'El parámetro "id" debe ser un número entero positivo.'
      });
    }

    const existing = RescateModel.findById(id);
    if (!existing) {
      return res.status(404).json({
        ok: false,
        error: `No se encontró ningún rescate con el id ${id}.`
      });
    }

    if (!req.body || Object.keys(req.body).length === 0) {
      return res.status(400).json({
        ok: false,
        error: 'Debe enviar al menos un campo válido para actualizar.'
      });
    }

    const { errors, data } = validatePayload(req.body, true, existing);
    if (errors.length > 0) {
      return res.status(400).json({
        ok: false,
        error: 'Error de validación en los datos de actualización.',
        detalles: errors
      });
    }

    const actualizado = RescateModel.update(id, data);
    return res.status(200).json({
      ok: true,
      mensaje: `Expediente ${actualizado.codigo} actualizado correctamente.`,
      data: actualizado
    });
  },

  /** DELETE /rescates/:id — Elimina un expediente de rescate de la base de datos. */
  eliminar(req, res) {
    const id = parseId(req.params.id);
    if (!id) {
      return res.status(400).json({
        ok: false,
        error: 'El parámetro "id" debe ser un número entero positivo.'
      });
    }

    const existing = RescateModel.findById(id);
    if (!existing) {
      return res.status(404).json({
        ok: false,
        error: `No se encontró ningún rescate con el id ${id}.`
      });
    }

    RescateModel.remove(id);
    return res.status(200).json({
      ok: true,
      mensaje: `Expediente ${existing.codigo} (id ${id}) eliminado correctamente.`,
      eliminado: existing
    });
  }
};
