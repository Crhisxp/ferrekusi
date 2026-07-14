import { describe, it, expect, beforeEach } from 'vitest';
import { ProcesarVentaUseCase } from './ProcesarVentaUseCase.js';
import { SincronizarVentaOfflineUseCase } from './SincronizarVentaOfflineUseCase.js';
import { RegistrarPedidoWebUseCase } from './RegistrarPedidoWebUseCase.js';
import { 
  IProductoRepository, 
  ICajaTurnoRepository, 
  IVentaRepository, 
  IInventarioMovimientoRepository, 
  IOrdenWebRepository, 
  ITransactionManager 
} from '../ports/Repositories.js';
import { Producto } from '../../domain/entities/Producto.js';
import { CajaTurno } from '../../domain/entities/CajaTurno.js';
import { Venta } from '../../domain/entities/Venta.js';
import { InventarioMovimiento } from '../../domain/entities/InventarioMovimiento.js';
import { OrdenWeb } from '../../domain/entities/OrdenWeb.js';
import { CantidadDecimal } from '../../domain/value-objects/CantidadDecimal.js';
import { PrecioPositivo } from '../../domain/value-objects/PrecioPositivo.js';

// --- MOCKS DE PUERTOS (IN-MEMORY REPOSITORIES) ---

class MockProductoRepository implements IProductoRepository {
  public products: Map<string, Producto> = new Map();

  async findById(id: string): Promise<Producto | null> {
    return this.products.get(id) || null;
  }
  async findByCodigoBarras(codigo: string): Promise<Producto | null> {
    for (const p of this.products.values()) {
      if (p.getCodigoBarras() === codigo) return p;
    }
    return null;
  }
  async save(producto: Producto): Promise<void> {
    const id = producto.getId() || 'prod-' + Math.random().toString(36).slice(2, 9);
    if (!producto.getId()) {
      Object.defineProperty(producto, 'id', { value: id });
    }
    this.products.set(id, producto);
  }
  async search(query: string): Promise<Producto[]> {
    return Array.from(this.products.values()).filter(p => p.getNombre().includes(query));
  }
}

class MockCajaTurnoRepository implements ICajaTurnoRepository {
  public cajas: Map<string, CajaTurno> = new Map();

  async findActive(): Promise<CajaTurno | null> {
    for (const c of this.cajas.values()) {
      if (c.estaAbierta()) return c;
    }
    return null;
  }
  async findActiveByOperario(operarioId: string): Promise<CajaTurno | null> {
    for (const c of this.cajas.values()) {
      if (c.getOperarioId() === operarioId && c.estaAbierta()) return c;
    }
    return null;
  }
  async findById(id: string): Promise<CajaTurno | null> {
    return this.cajas.get(id) || null;
  }
  async save(caja: CajaTurno): Promise<void> {
    const id = caja.getId() || 'caja-' + Math.random().toString(36).slice(2, 9);
    if (!caja.getId()) {
      Object.defineProperty(caja, 'id', { value: id });
    }
    this.cajas.set(id, caja);
  }
}

class MockVentaRepository implements IVentaRepository {
  public ventas: Map<string, Venta> = new Map();

  async findById(id: string): Promise<Venta | null> {
    return this.ventas.get(id) || null;
  }
  async save(venta: Venta): Promise<void> {
    const id = venta.getId() || 'venta-' + Math.random().toString(36).slice(2, 9);
    if (!venta.getId()) {
      Object.defineProperty(venta, 'id', { value: id });
    }
    this.ventas.set(id, venta);
  }
}

class MockInventarioMovimientoRepository implements IInventarioMovimientoRepository {
  public movimientos: InventarioMovimiento[] = [];

  async save(movimiento: InventarioMovimiento): Promise<void> {
    this.movimientos.push(movimiento);
  }
}

class MockOrdenWebRepository implements IOrdenWebRepository {
  public ordenes: Map<string, OrdenWeb> = new Map();

  async findById(id: string): Promise<OrdenWeb | null> {
    return this.ordenes.get(id) || null;
  }
  async findPending(): Promise<OrdenWeb[]> {
    return Array.from(this.ordenes.values()).filter(o => o.getEstado() === 'ORDEN_REGISTRADA_PENDIENTE');
  }
  async findExpired(now: Date): Promise<OrdenWeb[]> {
    return Array.from(this.ordenes.values()).filter(o => o.getExpiresAt().getTime() < now.getTime());
  }
  async save(orden: OrdenWeb): Promise<void> {
    const id = orden.getId() || 'orden-' + Math.random().toString(36).slice(2, 9);
    if (!orden.getId()) {
      Object.defineProperty(orden, 'id', { value: id });
    }
    this.ordenes.set(id, orden);
  }
}

class MockTransactionManager implements ITransactionManager {
  async runInTransaction<T>(work: () => Promise<T>): Promise<T> {
    return await work();
  }
}

// --- SUITE DE PRUEBAS ---

describe('Application Layer Use Cases Unit Tests', () => {
  let productRepo: MockProductoRepository;
  let cajaRepo: MockCajaTurnoRepository;
  let ventaRepo: MockVentaRepository;
  let movRepo: MockInventarioMovimientoRepository;
  let ordenRepo: MockOrdenWebRepository;
  let txManager: ITransactionManager;

  beforeEach(() => {
    productRepo = new MockProductoRepository();
    cajaRepo = new MockCajaTurnoRepository();
    ventaRepo = new MockVentaRepository();
    movRepo = new MockInventarioMovimientoRepository();
    ordenRepo = new MockOrdenWebRepository();
    txManager = new MockTransactionManager();
  });

  describe('ProcesarVentaUseCase', () => {
    it('should successfully process a POS sale and update stock and auditor logs', async () => {
      // Setup base data
      const prod = Producto.create({
        id: 'prod-sol',
        nombre: 'Cemento Sol',
        precio_unitario: PrecioPositivo.create(30.00),
        stock_real: CantidadDecimal.create(100),
        unidad_medida: 'UNIDAD'
      });
      await productRepo.save(prod);

      const caja = CajaTurno.create({
        id: 'caja-active',
        operario_id: 'oper-cajero',
        estado: 'ABIERTA',
        monto_apertura: PrecioPositivo.create(100)
      });
      await cajaRepo.save(caja);

      const useCase = new ProcesarVentaUseCase(productRepo, cajaRepo, ventaRepo, movRepo, txManager);
      const res = await useCase.execute({
        operario_id: 'oper-cajero',
        tipo_comprobante: 'TICKET_CONTROL_INTERNO',
        medio_pago: 'EFECTIVO',
        monto_pagado: 100.00,
        items: [{
          producto_id: 'prod-sol',
          cantidad: 2,
          precio_unitario: 30.00
        }]
      });

      expect(res.total_cobrado).toBe(60.00);
      expect(res.vuelto).toBe(40.00);
      
      // Validar actualización de stock
      const prodUpdated = await productRepo.findById('prod-sol');
      expect(prodUpdated?.getStockReal().getValue()).toBe(98);

      // Validar log de auditoría
      expect(movRepo.movimientos.length).toBe(1);
      expect(movRepo.movimientos[0].getCantidadDelta().getValue()).toBe(-2);
    });

    it('should throw error if cash register shift is closed', async () => {
      const prod = Producto.create({
        id: 'prod-sol',
        nombre: 'Cemento Sol',
        precio_unitario: PrecioPositivo.create(30),
        stock_real: CantidadDecimal.create(10),
        unidad_medida: 'UNIDAD'
      });
      await productRepo.save(prod);

      const useCase = new ProcesarVentaUseCase(productRepo, cajaRepo, ventaRepo, movRepo, txManager);
      await expect(useCase.execute({
        operario_id: 'oper-cajero-sin-caja',
        tipo_comprobante: 'TCI',
        medio_pago: 'EFECTIVO',
        monto_pagado: 50,
        items: [{ producto_id: 'prod-sol', cantidad: 1, precio_unitario: 30 }]
      })).rejects.toThrow('Caja no abierta antes del cobro');
    });

    it('should throw error if stock is insufficient', async () => {
      const prod = Producto.create({
        id: 'prod-sol',
        nombre: 'Cemento Sol',
        precio_unitario: PrecioPositivo.create(30),
        stock_real: CantidadDecimal.create(1),
        unidad_medida: 'UNIDAD'
      });
      await productRepo.save(prod);

      const caja = CajaTurno.create({
        id: 'caja-active',
        operario_id: 'oper-cajero',
        estado: 'ABIERTA',
        monto_apertura: PrecioPositivo.create(100)
      });
      await cajaRepo.save(caja);

      const useCase = new ProcesarVentaUseCase(productRepo, cajaRepo, ventaRepo, movRepo, txManager);
      await expect(useCase.execute({
        operario_id: 'oper-cajero',
        tipo_comprobante: 'TCI',
        medio_pago: 'EFECTIVO',
        monto_pagado: 100,
        items: [{ producto_id: 'prod-sol', cantidad: 5, precio_unitario: 30 }]
      })).rejects.toThrow('Stock insuficiente');
    });

    it('should throw error if product does not exist', async () => {
      const caja = CajaTurno.create({
        id: 'caja-active',
        operario_id: 'oper-cajero',
        estado: 'ABIERTA',
        monto_apertura: PrecioPositivo.create(100)
      });
      await cajaRepo.save(caja);

      const useCase = new ProcesarVentaUseCase(productRepo, cajaRepo, ventaRepo, movRepo, txManager);
      await expect(useCase.execute({
        operario_id: 'oper-cajero',
        tipo_comprobante: 'TCI',
        medio_pago: 'EFECTIVO',
        monto_pagado: 100,
        items: [{ producto_id: 'non-existing', cantidad: 1, precio_unitario: 30 }]
      })).rejects.toThrow('Producto no encontrado: non-existing');
    });
  });

  describe('RegistrarPedidoWebUseCase', () => {
    it('should register web order with SLA and status pending', async () => {
      const useCase = new RegistrarPedidoWebUseCase(ordenRepo);
      const res = await useCase.execute({
        telefono_contacto: '+51999999999',
        modalidad_entrega: 'RECOJO_TIENDA',
        items: [{ producto_id: 'prod-1', cantidad: 5.5 }]
      });

      expect(res.estado).toBe('ORDEN_REGISTRADA_PENDIENTE');
      expect(res.SLA_expiracion).toBeDefined();

      const savedOrden = await ordenRepo.findById(res.orden_id);
      expect(savedOrden).toBeDefined();
      expect(savedOrden?.getItems().length).toBe(1);
    });

    it('should fail web order registration if items are empty', async () => {
      const useCase = new RegistrarPedidoWebUseCase(ordenRepo);
      await expect(useCase.execute({
        telefono_contacto: '+51999999999',
        modalidad_entrega: 'RECOJO_TIENDA',
        items: []
      })).rejects.toThrow('La orden debe contener al menos un item');
    });
  });

  describe('SincronizarVentaOfflineUseCase', () => {
    it('should synchronize offline sale if stock and cash register are active', async () => {
      const prod = Producto.create({
        id: 'prod-sol',
        nombre: 'Cemento Sol',
        precio_unitario: PrecioPositivo.create(30.00),
        stock_real: CantidadDecimal.create(100),
        unidad_medida: 'UNIDAD'
      });
      await productRepo.save(prod);

      const caja = CajaTurno.create({
        id: 'caja-active',
        operario_id: 'oper-cajero',
        estado: 'ABIERTA',
        monto_apertura: PrecioPositivo.create(100)
      });
      await cajaRepo.save(caja);

      const useCase = new SincronizarVentaOfflineUseCase(productRepo, cajaRepo, ventaRepo, movRepo, txManager);
      const res = await useCase.execute({
        venta_id: 'offline-sale-1',
        operario_id: 'oper-cajero',
        tipo_comprobante: 'TCI',
        medio_pago: 'EFECTIVO',
        total: 30.00,
        monto_pagado: 50.00,
        vuelto: 20.00,
        created_at: new Date().toISOString(),
        items: [{ producto_id: 'prod-sol', cantidad: 1, precio_unitario: 30.00 }]
      });

      expect(res.sincronizada).toBe(true);
      expect(res.estado).toBe('ORDEN_ATENDIDA');

      const prodUpdated = await productRepo.findById('prod-sol');
      expect(prodUpdated?.getStockReal().getValue()).toBe(99);
    });

    it('should redirect synchronization to CONTINGENCIA_ADMINISTRATIVA if active register shift is closed', async () => {
      const useCase = new SincronizarVentaOfflineUseCase(productRepo, cajaRepo, ventaRepo, movRepo, txManager);
      const res = await useCase.execute({
        venta_id: 'offline-sale-2',
        operario_id: 'oper-cajero-sin-caja',
        tipo_comprobante: 'TCI',
        medio_pago: 'EFECTIVO',
        total: 30,
        monto_pagado: 30,
        vuelto: 0,
        created_at: new Date().toISOString(),
        items: [{ producto_id: 'prod-sol', cantidad: 1, precio_unitario: 30 }]
      });

      expect(res.sincronizada).toBe(false);
      expect(res.estado).toBe('CONTINGENCIA_ADMINISTRATIVA');
      expect(res.mensaje).toContain('No existe caja abierta activa');
    });

    it('should redirect synchronization to CONTINGENCIA_ADMINISTRATIVA if stock is insufficient', async () => {
      const prod = Producto.create({
        id: 'prod-sol',
        nombre: 'Cemento Sol',
        precio_unitario: PrecioPositivo.create(30.00),
        stock_real: CantidadDecimal.create(0), // No stock
        unidad_medida: 'UNIDAD'
      });
      await productRepo.save(prod);

      const caja = CajaTurno.create({
        id: 'caja-active',
        operario_id: 'oper-cajero',
        estado: 'ABIERTA',
        monto_apertura: PrecioPositivo.create(100)
      });
      await cajaRepo.save(caja);

      const useCase = new SincronizarVentaOfflineUseCase(productRepo, cajaRepo, ventaRepo, movRepo, txManager);
      const res = await useCase.execute({
        venta_id: 'offline-sale-3',
        operario_id: 'oper-cajero',
        tipo_comprobante: 'TCI',
        medio_pago: 'EFECTIVO',
        total: 30.00,
        monto_pagado: 30.00,
        vuelto: 0.00,
        created_at: new Date().toISOString(),
        items: [{ producto_id: 'prod-sol', cantidad: 1, precio_unitario: 30.00 }]
      });

      expect(res.sincronizada).toBe(false);
      expect(res.estado).toBe('CONTINGENCIA_ADMINISTRATIVA');
      expect(res.mensaje).toContain('Venta offline en conflicto por stock insuficiente');
    });
  });
});
