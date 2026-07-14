import { PrecioPositivo } from '../value-objects/PrecioPositivo.js';
import { VentaDetalle } from './VentaDetalle.js';

export interface VentaProps {
  id?: string;
  caja_turno_id: string;
  tipo_comprobante: string;
  medio_pago: 'EFECTIVO' | 'TARJETA' | 'YAPE_PLIN';
  total: PrecioPositivo;
  monto_pagado: PrecioPositivo;
  vuelto: PrecioPositivo;
  created_at?: Date;
  items: VentaDetalle[];
}

export class Venta {
  private readonly id?: string;
  private readonly caja_turno_id: string;
  private readonly tipo_comprobante: string;
  private readonly medio_pago: 'EFECTIVO' | 'TARJETA' | 'YAPE_PLIN';
  private readonly total: PrecioPositivo;
  private readonly monto_pagado: PrecioPositivo;
  private readonly vuelto: PrecioPositivo;
  private readonly created_at: Date;
  private readonly items: VentaDetalle[];

  private constructor(props: VentaProps) {
    this.id = props.id;
    this.caja_turno_id = props.caja_turno_id;
    this.tipo_comprobante = props.tipo_comprobante.toUpperCase();
    this.medio_pago = props.medio_pago;
    this.total = props.total;
    this.monto_pagado = props.monto_pagado;
    this.vuelto = props.vuelto;
    this.created_at = props.created_at || new Date();
    this.items = props.items;
  }

  public static create(props: VentaProps): Venta {
    if (!props.caja_turno_id || props.caja_turno_id.trim() === '') {
      throw new Error('El caja_turno_id es obligatorio');
    }
    if (!props.items || props.items.length === 0) {
      throw new Error('La venta debe contener al menos un item');
    }
    if (!props.tipo_comprobante || props.tipo_comprobante.trim() === '') {
      throw new Error('El tipo de comprobante es obligatorio');
    }

    // Calcular el total real basado en los subtotales de los items
    let totalCalculado = 0;
    for (const item of props.items) {
      totalCalculado += item.calcularSubtotal();
    }
    totalCalculado = Math.round(totalCalculado * 100) / 100;

    if (Math.abs(props.total.getValue() - totalCalculado) > 1e-9) {
      throw new Error('El total de la venta no coincide con la suma de los items');
    }

    // Reglas de cobro y vuelto
    if (props.medio_pago === 'EFECTIVO') {
      if (props.monto_pagado.getValue() < props.total.getValue()) {
        throw new Error('El monto pagado no cubre el total de la venta');
      }
      const vueltoCalculado = Math.round((props.monto_pagado.getValue() - props.total.getValue()) * 100) / 100;
      if (Math.abs(props.vuelto.getValue() - vueltoCalculado) > 1e-9) {
        throw new Error('El vuelto calculado es incorrecto');
      }
    } else {
      // Para otros medios de pago (tarjeta, yape, plin), el monto pagado debe ser igual al total y el vuelto debe ser 0
      if (props.monto_pagado.getValue() !== props.total.getValue()) {
        throw new Error('El monto pagado debe ser igual al total para este medio de pago');
      }
      if (props.vuelto.getValue() !== 0) {
        throw new Error('El vuelto debe ser cero para este medio de pago');
      }
    }

    return new Venta(props);
  }

  public getId(): string | undefined {
    return this.id;
  }

  public getCajaTurnoId(): string {
    return this.caja_turno_id;
  }

  public getTipoComprobante(): string {
    return this.tipo_comprobante;
  }

  public getMedioPago(): 'EFECTIVO' | 'TARJETA' | 'YAPE_PLIN' {
    return this.medio_pago;
  }

  public getTotal(): PrecioPositivo {
    return this.total;
  }

  public getMontoPagado(): PrecioPositivo {
    return this.monto_pagado;
  }

  public getVuelto(): PrecioPositivo {
    return this.vuelto;
  }

  public getCreatedAt(): Date {
    return this.created_at;
  }

  public getItems(): VentaDetalle[] {
    return [...this.items];
  }
}
