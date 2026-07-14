import { 
  IProductoRepository, 
  ICajaTurnoRepository, 
  IVentaRepository, 
  IInventarioMovimientoRepository, 
  ITransactionManager 
} from '../ports/Repositories.js';
import { SincronizarVentaOfflineRequest, SincronizarVentaOfflineResponse } from '../dtos/VentaDTOs.js';
import { CantidadDecimal } from '../../domain/value-objects/CantidadDecimal.js';
import { PrecioPositivo } from '../../domain/value-objects/PrecioPositivo.js';
import { CantidadDelta } from '../../domain/value-objects/CantidadDelta.js';
import { VentaDetalle } from '../../domain/entities/VentaDetalle.js';
import { Venta } from '../../domain/entities/Venta.js';
import { InventarioMovimiento } from '../../domain/entities/InventarioMovimiento.js';

export class SincronizarVentaOfflineUseCase {
  constructor(
    private readonly productRepo: IProductoRepository,
    private readonly cajaRepo: ICajaTurnoRepository,
    private readonly ventaRepo: IVentaRepository,
    private readonly movRepo: IInventarioMovimientoRepository,
    private readonly transactionManager: ITransactionManager
  ) {}

  public async execute(request: SincronizarVentaOfflineRequest): Promise<SincronizarVentaOfflineResponse> {
    return this.transactionManager.runInTransaction(async () => {
      // 1. Validar caja activa
      const caja = await this.cajaRepo.findActiveByOperario(request.operario_id);
      if (!caja || !caja.estaAbierta()) {
        return {
          venta_id: request.venta_id || 'offline-venta-id',
          estado: 'CONTINGENCIA_ADMINISTRATIVA',
          sincronizada: false,
          mensaje: 'Error de reconciliación: No existe caja abierta activa para el operario.'
        };
      }

      // 2. Validar stock de todos los productos
      const ventaDetalles: VentaDetalle[] = [];
      let stockConflict = false;

      for (const item of request.items) {
        const product = await this.productRepo.findById(item.producto_id);
        if (!product || product.getStockReal().getValue() < item.cantidad) {
          stockConflict = true;
          break;
        }
        
        ventaDetalles.push(
          VentaDetalle.create({
            producto_id: item.producto_id,
            cantidad: CantidadDecimal.create(item.cantidad),
            precio_unitario_historico: PrecioPositivo.create(item.precio_unitario)
          })
        );
      }

      // Si hay conflicto de stock, abortar actualización automática y desviar a revisión
      if (stockConflict) {
        return {
          venta_id: request.venta_id || 'offline-venta-id',
          estado: 'CONTINGENCIA_ADMINISTRATIVA',
          sincronizada: false,
          mensaje: 'Alerta: Venta offline en conflicto por stock insuficiente. Pendiente de resolución administrativa.'
        };
      }

      // 3. Modificar existencias y guardar
      for (let i = 0; i < request.items.length; i++) {
        const item = request.items[i];
        const product = (await this.productRepo.findById(item.producto_id))!;
        
        const nuevoStockVal = product.getStockReal().getValue() - item.cantidad;
        product.actualizarStock(CantidadDecimal.create(nuevoStockVal));
        await this.productRepo.save(product);

        // Kárdex
        const delta = CantidadDelta.create(-item.cantidad);
        const mov = InventarioMovimiento.create({
          producto_id: item.producto_id,
          cantidad_delta: delta,
          tipo_operacion: 'VENTA_POS'
        });
        await this.movRepo.save(mov);
      }

      // 4. Registrar venta
      const venta = Venta.create({
        id: request.venta_id,
        caja_turno_id: caja.getId() || 'caja-automatica',
        tipo_comprobante: request.tipo_comprobante,
        medio_pago: request.medio_pago,
        total: PrecioPositivo.create(request.total),
        monto_pagado: PrecioPositivo.create(request.monto_pagado),
        vuelto: PrecioPositivo.create(request.vuelto),
        created_at: new Date(request.created_at),
        items: ventaDetalles
      });

      await this.ventaRepo.save(venta);

      return {
        venta_id: venta.getId() || 'offline-venta-id',
        estado: 'ORDEN_ATENDIDA',
        sincronizada: true,
        mensaje: 'Venta offline sincronizada con éxito.'
      };
    });
  }
}
