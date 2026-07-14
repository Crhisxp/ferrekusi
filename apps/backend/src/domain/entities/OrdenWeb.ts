import { OrdenDetalle } from './OrdenDetalle.js';

export interface OrdenWebProps {
  id?: string;
  telefono_contacto: string;
  modalidad_entrega: 'RECOJO_TIENDA' | 'DESPACHO_OBRA';
  direccion_despacho?: string | null;
  estado: 'ORDEN_REGISTRADA_PENDIENTE' | 'PREPARACION_EN_CURSO' | 'ORDEN_ATENDIDA' | 'CONTINGENCIA_ADMINISTRATIVA' | 'EXPIRADA';
  expires_at?: Date;
  created_at?: Date;
  items: OrdenDetalle[];
}

export class OrdenWeb {
  private readonly id?: string;
  private readonly telefono_contacto: string;
  private readonly modalidad_entrega: 'RECOJO_TIENDA' | 'DESPACHO_OBRA';
  private readonly direccion_despacho: string | null;
  private estado: 'ORDEN_REGISTRADA_PENDIENTE' | 'PREPARACION_EN_CURSO' | 'ORDEN_ATENDIDA' | 'CONTINGENCIA_ADMINISTRATIVA' | 'EXPIRADA';
  private readonly expires_at: Date;
  private readonly created_at: Date;
  private readonly items: OrdenDetalle[];

  private constructor(props: OrdenWebProps) {
    this.id = props.id;
    this.telefono_contacto = props.telefono_contacto;
    this.modalidad_entrega = props.modalidad_entrega;
    this.direccion_despacho = props.direccion_despacho || null;
    this.estado = props.estado;
    this.created_at = props.created_at || new Date();
    // SLA de expiración: 48 horas desde creación
    this.expires_at = props.expires_at || new Date(this.created_at.getTime() + 48 * 60 * 60 * 1000);
    this.items = props.items;
  }

  public static create(props: OrdenWebProps): OrdenWeb {
    if (!props.telefono_contacto || props.telefono_contacto.trim() === '') {
      throw new Error('El teléfono de contacto es obligatorio');
    }
    if (props.modalidad_entrega === 'DESPACHO_OBRA' && (!props.direccion_despacho || props.direccion_despacho.trim() === '')) {
      throw new Error('La dirección de despacho es obligatoria para la modalidad DESPACHO_OBRA');
    }
    if (!props.items || props.items.length === 0) {
      throw new Error('La orden debe contener al menos un item');
    }
    return new OrdenWeb(props);
  }

  public getId(): string | undefined {
    return this.id;
  }

  public getTelefonoContacto(): string {
    return this.telefono_contacto;
  }

  public getModalidadEntrega(): 'RECOJO_TIENDA' | 'DESPACHO_OBRA' {
    return this.modalidad_entrega;
  }

  public getDireccionDespacho(): string | null {
    return this.direccion_despacho;
  }

  public getEstado(): 'ORDEN_REGISTRADA_PENDIENTE' | 'PREPARACION_EN_CURSO' | 'ORDEN_ATENDIDA' | 'CONTINGENCIA_ADMINISTRATIVA' | 'EXPIRADA' {
    return this.estado;
  }

  public getExpiresAt(): Date {
    return this.expires_at;
  }

  public getCreatedAt(): Date {
    return this.created_at;
  }

  public getItems(): OrdenDetalle[] {
    return [...this.items];
  }

  public transicionarA(nuevoEstado: 'ORDEN_REGISTRADA_PENDIENTE' | 'PREPARACION_EN_CURSO' | 'ORDEN_ATENDIDA' | 'CONTINGENCIA_ADMINISTRATIVA' | 'EXPIRADA'): void {
    // Validar expiración implícita
    if (this.estado === 'EXPIRADA') {
      throw new Error('No se pueden modificar órdenes expiradas');
    }
    if (this.estado === 'ORDEN_ATENDIDA') {
      throw new Error('No se pueden modificar órdenes ya atendidas');
    }
    this.estado = nuevoEstado;
  }

  public verificarExpiracion(fechaActual: Date): boolean {
    if (fechaActual.getTime() > this.expires_at.getTime()) {
      this.estado = 'EXPIRADA';
      return true;
    }
    return false;
  }
}
