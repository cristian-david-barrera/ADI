import express from 'express';
import { authenticateToken } from '../middleware/auth';
import {
  getAllBoletas,
  getBoletaById,
  createBoleta,
  updateBoleta,
  deleteBoleta,
  getBoletaStats,
  markAsPaid
} from '../controllers/boletaController';

const router = express.Router();

// Todas las rutas requieren autenticación
router.use(authenticateToken);

// Rutas de boletas
router.get('/', getAllBoletas);           // GET /api/boletas - Obtener todas las boletas con filtros
router.get('/stats', getBoletaStats);     // GET /api/boletas/stats - Obtener estadísticas
router.get('/:id', getBoletaById);        // GET /api/boletas/:id - Obtener boleta por ID
router.post('/', createBoleta);           // POST /api/boletas - Crear nueva boleta
router.put('/:id', updateBoleta);         // PUT /api/boletas/:id - Actualizar boleta
router.delete('/:id', deleteBoleta);      // DELETE /api/boletas/:id - Anular boleta
router.patch('/:id/pay', markAsPaid);     // PATCH /api/boletas/:id/pay - Marcar como pagada

export default router;

