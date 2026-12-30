import { Router } from 'express';
import { RescateController } from '../controllers/rescateController.js';

const router = Router();

// Endpoints CRUD RESTful para la colección Rescates
router.get('/', RescateController.listar);
router.get('/:id', RescateController.obtenerPorId);
router.post('/', RescateController.crear);
router.put('/:id', RescateController.actualizar);
router.delete('/:id', RescateController.eliminar);

export default router;
