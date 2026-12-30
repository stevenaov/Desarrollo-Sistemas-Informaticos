/**
 * Middleware para rutas no encontradas (404).
 */
export function notFoundHandler(req, res) {
  return res.status(404).json({
    ok: false,
    error: `Ruta no encontrada: ${req.method} ${req.originalUrl}`
  });
}

/**
 * Middleware centralizado para manejo de errores (incluye JSON malformado).
 */
export function errorHandler(err, _req, res, _next) {
  if (err instanceof SyntaxError && err.status === 400 && 'body' in err) {
    return res.status(400).json({
      ok: false,
      error: 'El cuerpo de la solicitud no contiene un JSON válido.'
    });
  }

  console.error('[API Error]', err);
  return res.status(500).json({
    ok: false,
    error: 'Error interno del servidor.'
  });
}
