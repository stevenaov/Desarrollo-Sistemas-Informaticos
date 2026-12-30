import express from 'express';
import cors from 'cors';
import rescateRoutes from './routes/rescateRoutes.js';
import { notFoundHandler, errorHandler } from './middlewares/errorHandler.js';

/**
 * Construye y configura la instancia de Express (separada de server.js para pruebas automatizadas).
 */
export function createApp() {
  const app = express();

  const corsOrigin = process.env.CORS_ORIGIN || '*';
  const corsOptions =
    corsOrigin === '*'
      ? { origin: '*' }
      : {
          origin: corsOrigin.split(',').map((o) => o.trim())
        };

  app.use(cors(corsOptions));
  app.use(express.json({ limit: '100kb' }));

  // Endpoint raíz informativo y de verificación de estado
  app.get('/', (_req, res) => {
    res.status(200).json({
      ok: true,
      servicio: 'API REST — Sistema de Control de Rescate y Adopción Animal',
      version: '1.0.0',
      endpoints: [
        'GET /rescates',
        'GET /rescates/:id',
        'POST /rescates',
        'PUT /rescates/:id',
        'DELETE /rescates/:id',
        'GET /health'
      ]
    });
  });

  app.get('/health', (_req, res) => {
    res.status(200).json({
      ok: true,
      estado: 'activo',
      timestamp: new Date().toISOString()
    });
  });

  // Rutas principales solicitadas por la guía y alias /api/rescates para integración SPA
  app.use('/rescates', rescateRoutes);
  app.use('/api/rescates', rescateRoutes);

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}
