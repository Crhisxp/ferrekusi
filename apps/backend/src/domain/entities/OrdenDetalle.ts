import { CantidadDecimal } from '../value-objects/CantidadDecimal.js';

export interface OrdenDetalleProps {
  id?: string;
  orden_id?: string;
  producto_id: string;
  cantidad: CantidadDecimal;
}

export class OrdenDetalle {
  private readonly id?: string;
  private readonly orden_id?: string;
  private readonly producto_id: string;
  private readonly cantidad: CantidadDecimal;

  private constructor(props: OrdenDetalleProps) {
    this.id = props.id;
    this.orden_id = props.orden_id;
    this.producto_id = props.producto_id;
    this.cantidad = props.cantidad;
  }

  public static create(props: OrdenDetalleProps): OrdenDetalle {
    if (!props.producto_id || props.producto_id.trim() === '') {
      throw new Error('El producto_id del detalle de orden es obligatorio');
    }
    if (props.cantidad.getValue() <= 0) {
      throw new Error('La cantidad de la orden debe ser mayor a cero');
    }
    return new OrdenDetalle(props);
  }

  public getId(): string | undefined {
    return this.id;
  }

  public getOrdenId(): string | undefined {
    return this.orden_id;
  }

  public getProductoId(): string {
    return this.producto_id;
  }

  public getCantidad(): CantidadDecimal {
    return this.cantidad;
  }
}
