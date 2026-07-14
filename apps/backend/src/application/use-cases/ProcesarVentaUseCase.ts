import { 
  IProductoRepository, 
  ICajaTurnoRepository, 
  IVentaRepository, 
  IInventarioMovimientoRepository, 
  ITransactionManager 
} from '../ports/Repositories.js';
import { ProcesarVentaRequest, ProcesarVentaResponse } from '../dtos/VentaDTOs.js';
import { CantidadDecimal } from '../../domain/value-objects/CantidadDecimal.js';
import { PrecioPositivo } from '../../domain/value-objects/PrecioPositivo.js';
import { CantidadDelta } from '../../domain/value-objects/CantidadDelta.js';
import { VentaDetalle } from '../../domain/entities/VentaDetalle.js';
import { Venta } from '../../domain/entities/Venta.js';
import { InventarioMovimiento } from '../../domain/entities/InventarioMovimiento.js';

export class ProcesarVentaUseCase {
  constructor(
    private readonly productRepo: IProductoRepository,
    private readonly cajaRepo: ICajaTurnoRepository,
    private readonly ventaRepo: IVentaRepository,
    private readonly movRepo: IInventarioMovimientoRepository,
    private readonly transactionManager: ITransactionManager
  ) {}

  public async execute(request: ProcesarVentaRequest): Promise<ProcesarVentaResponse> {
    return this.transactionManager.runInTransaction(async () => {
      // 1. Verificación de caja abierta
      const caja = await this.cajaRepo.findActiveByOperario(request.operario_id);
      if (!caja || !caja.estaAbierta()) {
        throw new Error('Caja no abierta antes del cobro');
      }

      // 2. Cargar productos y validar stock
      const ventaDetalles: VentaDetalle[] = [];
      let totalCalculado = 0;

      for (const item of request.items) {
        const product = await this.productRepo.findById(item.producto_id);
        if (!product) {
          throw new Error(`Producto no encontrado: ${item.producto_id}`);
        }

        const cantidadAVender = CantidadDecimal.create(item.cantidad);
        if (product.getStockReal().getValue() < cantidadAVender.getValue()) {
          throw new Error('Stock insuficiente');
        }

        // Descontar stock
        const nuevoStockVal = product.getStockReal().getValue() - cantidadAVender.getValue();
        product.actualizarStock(CantidadDecimal.create(nuevoStockVal));
        await this.productRepo.save(product);

        // Registrar movimiento de auditoría
        const delta = CantidadDelta.create(-item.cantidad);
        const mov = InventarioMovimiento.create({
          producto_id: item.producto_id,
          cantidad_delta: delta,
          tipo_operacion: 'VENTA_POS'
        });
        await this.movRepo.save(mov);

        // Crear detalle de venta
        const detalle = VentaDetalle.create({
          producto_id: item.producto_id,
          cantidad: cantidadAVender,
          precio_unitario_historico: PrecioPositivo.create(item.precio_unitario)
        });
        ventaDetalles.push(detalle);
        totalCalculado += detalle.calcularSubtotal();
      }

      totalCalculado = Math.round(totalCalculado * 100) / 100;

      // 3. Crear y registrar la venta
      const totalPrecio = PrecioPositivo.create(totalCalculado);
      const pagadoPrecio = PrecioPositivo.create(request.monto_pagado);
      const vueltoPrecio = PrecioPositivo.create(
        request.medio_pago === 'EFECTIVO' 
          ? Math.round((request.monto_pagado - totalCalculado) * 100) / 100
          : 0
      );

      const venta = Venta.create({
        caja_turno_id: caja.getId() || 'caja-automatica',
        tipo_comprobante: request.tipo_comprobante,
        medio_pago: request.medio_pago,
        total: totalPrecio,
        monto_pagado: pagadoPrecio,
        vuelto: vueltoPrecio,
        items: ventaDetalles
      });

      await this.ventaRepo.save(venta);

      // 4. Formatear payload del ticket
      const lineasImpresion = ventaDetalles.map(
        det => `${det.getCantidad().getValue()} un x ${det.getPrecioUnitarioHistorico().getValue()} = ${det.calcularSubtotal()}`
      );

      return {
        venta_id: venta.getId() || 'nueva-venta-id',
        total_cobrado: venta.getTotal().getValue(),
        vuelto: venta.getVuelto().getValue(),
        fecha_registro: venta.getCreatedAt().toISOString(),
        ticket_payload: {
          empresa: 'FerreKusi',
          correlativo: `TCI-${Date.now().toString().slice(-7)}`,
          lineas_impresion: lineasImpresion
        }
      };
    });
  }
}
