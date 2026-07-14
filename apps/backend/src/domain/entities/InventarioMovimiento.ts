import { CantidadDelta } from '../value-objects/CantidadDelta.js';

export interface InventarioMovimientoProps {
  id?: number;
  producto_id: string;
  cantidad_delta: CantidadDelta;
  tipo_operacion: 'VENTA_POS' | 'PEDIDO_WEB_DESPACHO' | 'AJUSTE_MANUAL' | 'EXPIRACION_ORDEN';
  justificacion?: string | null;
  created_at?: Date;
}

export class InventarioMovimiento {
  private readonly id?: number;
  private readonly producto_id: string;
  private readonly cantidad_delta: CantidadDelta;
  private readonly tipo_operacion: 'VENTA_POS' | 'PEDIDO_WEB_DESPACHO' | 'AJUSTE_MANUAL' | 'EXPIRACION_ORDEN';
  private readonly justificacion: string | null;
  private readonly created_at: Date;

  private constructor(props: InventarioMovimientoProps) {
    this.id = props.id;
    this.producto_id = props.producto_id;
    this.cantidad_delta = props.cantidad_delta;
    this.tipo_operacion = props.tipo_operacion;
    this.justificacion = props.justificacion || null;
    this.created_at = props.created_at || new Date();
  }

  public static create(props: InventarioMovimientoProps): InventarioMovimiento {
    if (!props.producto_id || props.producto_id.trim() === '') {
      throw new Error('El producto_id del movimiento es obligatorio');
    }
    
    // Reglas de justificación obligatoria para ajustes manuales o negativos
    if (props.tipo_operacion === 'AJUSTE_MANUAL') {
      if (!props.justificacion || props.justificacion.trim().length < 15) {
        throw new Error('La justificación para ajustes manuales es obligatoria y debe tener al menos 15 caracteres');
      }
    }

    return new InventarioMovimiento(props);
  }

  public getId(): number | undefined {
    return this.id;
  }

  public getProductoId(): string {
    return this.producto_id;
  }

  public getCantidadDelta(): CantidadDelta {
    return this.cantidad_delta;
  }

  public getTipoOperacion(): 'VENTA_POS' | 'PEDIDO_WEB_DESPACHO' | 'AJUSTE_MANUAL' | 'EXPIRACION_ORDEN' {
    return this.tipo_operacion;
  }

  public getJustificacion(): string | null {
    return this.justificacion;
  }

  public getCreatedAt(): Date {
    return this.created_at;
  }
}
