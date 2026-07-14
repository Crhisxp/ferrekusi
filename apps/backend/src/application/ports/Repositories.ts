import { Producto } from '../../domain/entities/Producto.js';
import { CajaTurno } from '../../domain/entities/CajaTurno.js';
import { Venta } from '../../domain/entities/Venta.js';
import { InventarioMovimiento } from '../../domain/entities/InventarioMovimiento.js';
import { OrdenWeb } from '../../domain/entities/OrdenWeb.js';

export interface IProductoRepository {
  findById(id: string): Promise<Producto | null>;
  findByCodigoBarras(codigo: string): Promise<Producto | null>;
  save(producto: Producto): Promise<void>;
  search(query: string): Promise<Producto[]>;
}

export interface ICajaTurnoRepository {
  findActive(): Promise<CajaTurno | null>;
  findActiveByOperario(operarioId: string): Promise<CajaTurno | null>;
  findById(id: string): Promise<CajaTurno | null>;
  save(caja: CajaTurno): Promise<void>;
}

export interface IVentaRepository {
  findById(id: string): Promise<Venta | null>;
  save(venta: Venta): Promise<void>;
}

export interface IInventarioMovimientoRepository {
  save(movimiento: InventarioMovimiento): Promise<void>;
}

export interface IOrdenWebRepository {
  findById(id: string): Promise<OrdenWeb | null>;
  findPending(): Promise<OrdenWeb[]>;
  findExpired(now: Date): Promise<OrdenWeb[]>;
  save(orden: OrdenWeb): Promise<void>;
}

export interface ITransactionManager {
  runInTransaction<T>(work: () => Promise<T>): Promise<T>;
}
