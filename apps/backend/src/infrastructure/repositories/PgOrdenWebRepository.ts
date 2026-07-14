import { IOrdenWebRepository } from '../../application/ports/Repositories.js';
import { OrdenWeb } from '../../domain/entities/OrdenWeb.js';
import { OrdenDetalle } from '../../domain/entities/OrdenDetalle.js';
import { CantidadDecimal } from '../../domain/value-objects/CantidadDecimal.js';
import { getDbClient } from '../database/PgTransactionManager.js';

export class PgOrdenWebRepository implements IOrdenWebRepository {
  private async mapRowToEntity(row: any): Promise<OrdenWeb> {
    const client = getDbClient();
    
    // Cargar los detalles de la orden
    const detResult = await client.query('SELECT * FROM orden_detalles WHERE orden_id = $1', [row.id]);
    const items = detResult.rows.map(det => {
      return OrdenDetalle.create({
        id: det.id,
        orden_id: det.orden_id,
        producto_id: det.producto_id,
        cantidad: CantidadDecimal.create(Number(det.cantidad))
      });
    });

    return OrdenWeb.create({
      id: row.id,
      telefono_contacto: row.telefono_contacto,
      modalidad_entrega: row.modalidad_entrega as 'RECOJO_TIENDA' | 'DESPACHO_OBRA',
      direccion_despacho: row.direccion_despacho,
      estado: row.estado as any,
      expires_at: new Date(row.expires_at),
      created_at: new Date(row.created_at),
      items
    });
  }

  public async findById(id: string): Promise<OrdenWeb | null> {
    const client = getDbClient();
    const result = await client.query('SELECT * FROM ordenes_web WHERE id = $1', [id]);
    if (result.rows.length === 0) return null;
    return this.mapRowToEntity(result.rows[0]);
  }

  public async findPending(): Promise<OrdenWeb[]> {
    const client = getDbClient();
    const result = await client.query(
      "SELECT * FROM ordenes_web WHERE estado = 'ORDEN_REGISTRADA_PENDIENTE' ORDER BY created_at ASC"
    );
    const list: OrdenWeb[] = [];
    for (const row of result.rows) {
      list.push(await this.mapRowToEntity(row));
    }
    return list;
  }

  public async findExpired(now: Date): Promise<OrdenWeb[]> {
    const client = getDbClient();
    const result = await client.query(
      "SELECT * FROM ordenes_web WHERE estado = 'ORDEN_REGISTRADA_PENDIENTE' AND expires_at < $1",
      [now]
    );
    const list: OrdenWeb[] = [];
    for (const row of result.rows) {
      list.push(await this.mapRowToEntity(row));
    }
    return list;
  }

  public async save(orden: OrdenWeb): Promise<void> {
    const client = getDbClient();
    
    if (orden.getId()) {
      // Actualizar estado de la orden
      await client.query(
        'UPDATE ordenes_web SET estado = $1 WHERE id = $2',
        [orden.getEstado(), orden.getId()]
      );
    } else {
      // Registrar nueva orden
      const res = await client.query(
        'INSERT INTO ordenes_web (telefono_contacto, modalidad_entrega, direccion_despacho, estado, expires_at, created_at) VALUES ($1, $2, $3, $4, $5, $6) RETURNING id',
        [
          orden.getTelefonoContacto(),
          orden.getModalidadEntrega(),
          orden.getDireccionDespacho(),
          orden.getEstado(),
          orden.getExpiresAt(),
          orden.getCreatedAt()
        ]
      );
      
      Object.defineProperty(orden, 'id', { value: res.rows[0].id });

      // Guardar detalles
      for (const item of orden.getItems()) {
        await client.query(
          'INSERT INTO orden_detalles (orden_id, producto_id, cantidad) VALUES ($1, $2, $3)',
          [orden.getId(), item.getProductoId(), item.getCantidad().getValue()]
        );
      }
    }
  }
}
