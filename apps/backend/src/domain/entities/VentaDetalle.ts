import { CantidadDecimal } from '../value-objects/CantidadDecimal.js';
import { PrecioPositivo } from '../value-objects/PrecioPositivo.js';

export interface VentaDetalleProps {
  id?: string;
  venta_id?: string;
  producto_id: string;
  cantidad: CantidadDecimal;
  precio_unitario_historico: PrecioPositivo;
}

export class VentaDetalle {
  private readonly id?: string;
  private readonly venta_id?: string;
  private readonly producto_id: string;
  private readonly cantidad: CantidadDecimal;
  private readonly precio_unitario_historico: PrecioPositivo;

  private constructor(props: VentaDetalleProps) {
    this.id = props.id;
    this.venta_id = props.venta_id;
    this.producto_id = props.producto_id;
    this.cantidad = props.cantidad;
    this.precio_unitario_historico = props.precio_unitario_historico;
  }

  public static create(props: VentaDetalleProps): VentaDetalle {
    if (!props.producto_id || props.producto_id.trim() === '') {
      throw new Error('El producto_id del detalle es obligatorio');
    }
    if (props.cantidad.getValue() <= 0) {
      throw new Error('La cantidad de venta debe ser mayor a cero');
    }
    return new VentaDetalle(props);
  }

  public getId(): string | undefined {
    return this.id;
  }

  public getVentaId(): string | undefined {
    return this.venta_id;
  }

  public getProductoId(): string {
    return this.producto_id;
  }

  public getCantidad(): CantidadDecimal {
    return this.cantidad;
  }

  public getPrecioUnitarioHistorico(): PrecioPositivo {
    return this.precio_unitario_historico;
  }

  public calcularSubtotal(): number {
    // Calculo seguro de subtotal multiplicando cantidad y precio
    const subtotal = this.cantidad.getValue() * this.precio_unitario_historico.getValue();
    return Math.round(subtotal * 100) / 100;
  }
}
