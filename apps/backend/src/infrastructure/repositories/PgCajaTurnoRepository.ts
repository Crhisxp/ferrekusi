import { ICajaTurnoRepository } from '../../application/ports/Repositories.js';
import { CajaTurno } from '../../domain/entities/CajaTurno.js';
import { PrecioPositivo } from '../../domain/value-objects/PrecioPositivo.js';
import { getDbClient } from '../database/PgTransactionManager.js';

export class PgCajaTurnoRepository implements ICajaTurnoRepository {
  private mapRowToEntity(row: any): CajaTurno {
    return CajaTurno.create({
      id: row.id,
      operario_id: row.operario_id,
      estado: row.estado as 'ABIERTA' | 'CERRADA',
      monto_apertura: PrecioPositivo.create(Number(row.monto_apertura)),
      monto_cierre: row.monto_cierre ? PrecioPositivo.create(Number(row.monto_cierre)) : null,
      apertura_at: new Date(row.apertura_at),
      cierre_at: row.cierre_at ? new Date(row.cierre_at) : null
    });
  }

  public async findActive(): Promise<CajaTurno | null> {
    const client = getDbClient();
    const result = await client.query("SELECT * FROM cajas_turnos WHERE estado = 'ABIERTA' LIMIT 1");
    if (result.rows.length === 0) return null;
    return this.mapRowToEntity(result.rows[0]);
  }

  public async findActiveByOperario(operarioId: string): Promise<CajaTurno | null> {
    const client = getDbClient();
    const result = await client.query(
      "SELECT * FROM cajas_turnos WHERE operario_id = $1 AND estado = 'ABIERTA' LIMIT 1",
      [operarioId]
    );
    if (result.rows.length === 0) return null;
    return this.mapRowToEntity(result.rows[0]);
  }

  public async findById(id: string): Promise<CajaTurno | null> {
    const client = getDbClient();
    const result = await client.query('SELECT * FROM cajas_turnos WHERE id = $1', [id]);
    if (result.rows.length === 0) return null;
    return this.mapRowToEntity(result.rows[0]);
  }

  public async save(caja: CajaTurno): Promise<void> {
    const client = getDbClient();
    if (caja.getId()) {
      await client.query(
        'UPDATE cajas_turnos SET estado = $1, monto_cierre = $2, cierre_at = $3 WHERE id = $4',
        [
          caja.getEstado(),
          caja.getMontoCierre() ? caja.getMontoCierre()!.getValue() : null,
          caja.getCierreAt(),
          caja.getId()
        ]
      );
    } else {
      await client.query(
        'INSERT INTO cajas_turnos (operario_id, estado, monto_apertura) VALUES ($1, $2, $3)',
        [
          caja.getOperarioId(),
          caja.getEstado(),
          caja.getMontoApertura().getValue()
        ]
      );
    }
  }
}
