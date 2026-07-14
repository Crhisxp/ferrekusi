import { IProductoRepository } from '../../application/ports/Repositories.js';
import { Producto } from '../../domain/entities/Producto.js';
import { CantidadDecimal } from '../../domain/value-objects/CantidadDecimal.js';
import { PrecioPositivo } from '../../domain/value-objects/PrecioPositivo.js';
import { getDbClient } from '../database/PgTransactionManager.js';

export class PgProductoRepository implements IProductoRepository {
  private mapRowToEntity(row: any): Producto {
    return Producto.create({
      id: row.id,
      codigo_barras: row.codigo_barras,
      nombre: row.nombre,
      precio_unitario: PrecioPositivo.create(Number(row.precio_unitario)),
      stock_real: CantidadDecimal.create(Number(row.stock_real)),
      unidad_medida: row.unidad_medida,
      created_at: new Date(row.created_at)
    });
  }

  public async findById(id: string): Promise<Producto | null> {
    const client = getDbClient();
    const result = await client.query('SELECT * FROM productos WHERE id = $1', [id]);
    if (result.rows.length === 0) return null;
    return this.mapRowToEntity(result.rows[0]);
  }

  public async findByCodigoBarras(codigo: string): Promise<Producto | null> {
    const client = getDbClient();
    const result = await client.query('SELECT * FROM productos WHERE codigo_barras = $1', [codigo]);
    if (result.rows.length === 0) return null;
    return this.mapRowToEntity(result.rows[0]);
  }

  public async save(producto: Producto): Promise<void> {
    const client = getDbClient();
    if (producto.getId()) {
      // Si ya tiene ID, se actualiza (por ejemplo el stock o precio)
      await client.query(
        'UPDATE productos SET nombre = $1, precio_unitario = $2, stock_real = $3, unidad_medida = $4 WHERE id = $5',
        [
          producto.getNombre(),
          producto.getPrecioUnitario().getValue(),
          producto.getStockReal().getValue(),
          producto.getUnidadMedida(),
          producto.getId()
        ]
      );
    } else {
      // Inserción inicial
      await client.query(
        'INSERT INTO productos (codigo_barras, nombre, precio_unitario, stock_real, unidad_medida) VALUES ($1, $2, $3, $4, $5)',
        [
          producto.getCodigoBarras(),
          producto.getNombre(),
          producto.getPrecioUnitario().getValue(),
          producto.getStockReal().getValue(),
          producto.getUnidadMedida()
        ]
      );
    }
  }

  public async search(query: string): Promise<Producto[]> {
    const client = getDbClient();
    const result = await client.query(
      'SELECT * FROM productos WHERE nombre ILIKE $1 OR codigo_barras = $2',
      [`%${query}%`, query]
    );
    return result.rows.map(row => this.mapRowToEntity(row));
  }
}
