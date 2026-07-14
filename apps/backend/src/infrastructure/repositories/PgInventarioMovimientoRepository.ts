import { IInventarioMovimientoRepository } from '../../application/ports/Repositories.js';
import { InventarioMovimiento } from '../../domain/entities/InventarioMovimiento.js';
import { getDbClient } from '../database/PgTransactionManager.js';

export class PgInventarioMovimientoRepository implements IInventarioMovimientoRepository {
  public async save(movimiento: InventarioMovimiento): Promise<void> {
    const client = getDbClient();
    const res = await client.query(
      'INSERT INTO inventario_movimientos (producto_id, cantidad_delta, tipo_operacion, justificacion, created_at) VALUES ($1, $2, $3, $4, $5) RETURNING id',
      [
        movimiento.getProductoId(),
        movimiento.getCantidadDelta().getValue(),
        movimiento.getTipoOperacion(),
        movimiento.getJustificacion(),
        movimiento.getCreatedAt()
      ]
    );
    // Asignar el ID autogenerado BIGSERIAL al objeto de dominio para consistencia
    Object.defineProperty(movimiento, 'id', { value: Number(res.rows[0].id) });
  }
}
