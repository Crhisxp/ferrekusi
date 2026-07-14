import { CantidadDecimal } from '../value-objects/CantidadDecimal.js';
import { PrecioPositivo } from '../value-objects/PrecioPositivo.js';

export interface ProductoProps {
  id?: string;
  codigo_barras?: string | null;
  nombre: string;
  precio_unitario: PrecioPositivo;
  stock_real: CantidadDecimal;
  unidad_medida: string;
  created_at?: Date;
}

export class Producto {
  private readonly id?: string;
  private readonly codigo_barras: string | null;
  private readonly nombre: string;
  private precio_unitario: PrecioPositivo;
  private stock_real: CantidadDecimal;
  private readonly unidad_medida: string;
  private readonly created_at: Date;

  private constructor(props: ProductoProps) {
    this.id = props.id;
    this.codigo_barras = props.codigo_barras || null;
    this.nombre = props.nombre;
    this.precio_unitario = props.precio_unitario;
    this.stock_real = props.stock_real;
    this.unidad_medida = props.unidad_medida.toUpperCase();
    this.created_at = props.created_at || new Date();
  }

  public static create(props: ProductoProps): Producto {
    if (!props.nombre || props.nombre.trim() === '') {
      throw new Error('El nombre del producto no puede estar vacío');
    }
    if (!props.unidad_medida || props.unidad_medida.trim() === '') {
      throw new Error('La unidad de medida es obligatoria');
    }
    return new Producto(props);
  }

  public getId(): string | undefined {
    return this.id;
  }

  public getCodigoBarras(): string | null {
    return this.codigo_barras;
  }

  public getNombre(): string {
    return this.nombre;
  }

  public getPrecioUnitario(): PrecioPositivo {
    return this.precio_unitario;
  }

  public getStockReal(): CantidadDecimal {
    return this.stock_real;
  }

  public getUnidadMedida(): string {
    return this.unidad_medida;
  }

  public getCreatedAt(): Date {
    return this.created_at;
  }

  public actualizarStock(nuevoStock: CantidadDecimal): void {
    this.stock_real = nuevoStock;
  }

  public actualizarPrecio(nuevoPrecio: PrecioPositivo): void {
    this.precio_unitario = nuevoPrecio;
  }
}
