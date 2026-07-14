import { IVentaRepository } from '../../application/ports/Repositories.js';
import { Venta } from '../../domain/entities/Venta.js';
import { VentaDetalle } from '../../domain/entities/VentaDetalle.js';
import { CantidadDecimal } from '../../domain/value-objects/CantidadDecimal.js';
import { PrecioPositivo } from '../../domain/value-objects/PrecioPositivo.js';
import { getDbClient } from '../database/PgTransactionManager.js';

export class PgVentaRepository implements IVentaRepository {
  public async findById(id: string): Promise<Venta | null> {
    const client = getDbClient();
    
    // Cargar cabecera de la venta
    const ventaResult = await client.query('SELECT * FROM ventas WHERE id = $1', [id]);
    if (ventaResult.rows.length === 0) return null;
    const vRow = ventaResult.rows[0];

    // Cargar detalles de la venta
    const detallesResult = await client.query('SELECT * FROM venta_detalles WHERE venta_id = $1', [id]);
    const items = detallesResult.rows.map(row => {
      return VentaDetalle.create({
        id: row.id,
        venta_id: row.venta_id,
        producto_id: row.producto_id,
        cantidad: CantidadDecimal.create(Number(row.cantidad)),
        precio_unitario_historico: PrecioPositivo.create(Number(row.precio_unitario_historico))
      });
    });

    return Venta.create({
      id: vRow.id,
      caja_turno_id: vRow.caja_turno_id,
      tipo_comprobante: vRow.tipo_comprobante,
      medio_pago: vRow.medio_pago as 'EFECTIVO' | 'TARJETA' | 'YAPE_PLIN',
      total: PrecioPositivo.create(Number(vRow.total)),
      monto_pagado: PrecioPositivo.create(Number(vRow.monto_pagado)),
      vuelto: PrecioPositivo.create(Number(vRow.vuelto)),
      created_at: new Date(vRow.created_at),
      items
    });
  }

  public async save(venta: Venta): Promise<void> {
    const client = getDbClient();
    
    const ventaId = venta.getId() || 'temp-venta-id';
    
    // 1. Guardar la cabecera
    if (venta.getId()) {
      await client.query(
        'UPDATE ventas SET caja_turno_id = $1, tipo_comprobante = $2, medio_pago = $3, total = $4, monto_pagado = $5, vuelto = $6, created_at = $7 WHERE id = $8',
        [
          venta.getCajaTurnoId(),
          venta.getTipoComprobante(),
          venta.getMedioPago(),
          venta.getTotal().getValue(),
          venta.getMontoPagado().getValue(),
          venta.getVuelto().getValue(),
          venta.getCreatedAt(),
          venta.getId()
        ]
      );
    } else {
      const res = await client.query(
        'INSERT INTO ventas (caja_turno_id, tipo_comprobante, medio_pago, total, monto_pagado, vuelto, created_at) VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING id',
        [
          venta.getCajaTurnoId(),
          venta.getTipoComprobante(),
          venta.getMedioPago(),
          venta.getTotal().getValue(),
          venta.getMontoPagado().getValue(),
          venta.getVuelto().getValue(),
          venta.getCreatedAt()
        ]
      );
      // Inyectar el ID generado por PostgreSQL
      Object.defineProperty(venta, 'id', { value: res.rows[0].id });
    }

    // 2. Guardar los detalles (con el ID de la venta asignado)
    for (const item of venta.getItems()) {
      await client.query(
        'INSERT INTO venta_detalles (venta_id, producto_id, cantidad, precio_unitario_historico) VALUES ($1, $2, $3, $4)',
        [
          venta.getId(),
          item.getProductoId(),
          item.getCantidad().getValue(),
          item.getPrecioUnitarioHistorico().getValue()
        ]
      );
    }
  }
}
