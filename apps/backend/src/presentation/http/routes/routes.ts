import { Router } from 'express';
import { PgProductoRepository } from '../../../infrastructure/repositories/PgProductoRepository.js';
import { PgCajaTurnoRepository } from '../../../infrastructure/repositories/PgCajaTurnoRepository.js';
import { PgVentaRepository } from '../../../infrastructure/repositories/PgVentaRepository.js';
import { PgInventarioMovimientoRepository } from '../../../infrastructure/repositories/PgInventarioMovimientoRepository.js';
import { PgOrdenWebRepository } from '../../../infrastructure/repositories/PgOrdenWebRepository.js';
import { PgTransactionManager } from '../../../infrastructure/database/PgTransactionManager.js';
import { ProcesarVentaUseCase } from '../../../application/use-cases/ProcesarVentaUseCase.js';
import { SincronizarVentaOfflineUseCase } from '../../../application/use-cases/SincronizarVentaOfflineUseCase.js';
import { RegistrarPedidoWebUseCase } from '../../../application/use-cases/RegistrarPedidoWebUseCase.js';
import { VentaController } from '../controllers/VentaController.js';
import { OrdenWebController } from '../controllers/OrdenWebController.js';

const router = Router();

// 1. Instanciación de componentes de infraestructura
const productRepo = new PgProductoRepository();
const cajaRepo = new PgCajaTurnoRepository();
const ventaRepo = new PgVentaRepository();
const movRepo = new PgInventarioMovimientoRepository();
const ordenRepo = new PgOrdenWebRepository();
const txManager = new PgTransactionManager();

// 2. Instanciación de casos de uso
const procesarVentaUseCase = new ProcesarVentaUseCase(productRepo, cajaRepo, ventaRepo, movRepo, txManager);
const sincronizarVentaUseCase = new SincronizarVentaOfflineUseCase(productRepo, cajaRepo, ventaRepo, movRepo, txManager);
const registrarPedidoUseCase = new RegistrarPedidoWebUseCase(ordenRepo);

// 3. Instanciación de controladores
const ventaController = new VentaController(procesarVentaUseCase, sincronizarVentaUseCase);
const ordenController = new OrdenWebController(registrarPedidoUseCase);

// 4. Mapeo de endpoints de la API REST (versión v1)
router.get('/productos', async (req, res) => {
  try {
    const query = (req.query.query as string) || '';
    const productos = await productRepo.search(query);
    res.json({ success: true, data: productos });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message });
  }
});

router.post('/ventas', (req, res) => ventaController.procesarVenta(req, res));
router.post('/ventas/sync', (req, res) => ventaController.sincronizarVentaOffline(req, res));
router.post('/ordenes', (req, res) => ordenController.registrarPedidoWeb(req, res));

export { router };
