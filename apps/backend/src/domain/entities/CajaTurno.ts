import { PrecioPositivo } from '../value-objects/PrecioPositivo.js';

export interface CajaTurnoProps {
  id?: string;
  operario_id: string;
  estado: 'ABIERTA' | 'CERRADA';
  monto_apertura: PrecioPositivo;
  monto_cierre?: PrecioPositivo | null;
  apertura_at?: Date;
  cierre_at?: Date | null;
}

export class CajaTurno {
  private readonly id?: string;
  private readonly operario_id: string;
  private estado: 'ABIERTA' | 'CERRADA';
  private readonly monto_apertura: PrecioPositivo;
  private monto_cierre: PrecioPositivo | null;
  private readonly apertura_at: Date;
  private cierre_at: Date | null;

  private constructor(props: CajaTurnoProps) {
    this.id = props.id;
    this.operario_id = props.operario_id;
    this.estado = props.estado;
    this.monto_apertura = props.monto_apertura;
    this.monto_cierre = props.monto_cierre || null;
    this.apertura_at = props.apertura_at || new Date();
    this.cierre_at = props.cierre_at || null;
  }

  public static create(props: CajaTurnoProps): CajaTurno {
    if (!props.operario_id || props.operario_id.trim() === '') {
      throw new Error('El operario_id es obligatorio');
    }
    if (props.estado !== 'ABIERTA' && props.estado !== 'CERRADA') {
      throw new Error('Estado de caja inválido');
    }
    if (props.estado === 'CERRADA' && !props.monto_cierre) {
      throw new Error('El monto de cierre es obligatorio al cerrar la caja');
    }
    return new CajaTurno(props);
  }

  public getId(): string | undefined {
    return this.id;
  }

  public getOperarioId(): string {
    return this.operario_id;
  }

  public getEstado(): 'ABIERTA' | 'CERRADA' {
    return this.estado;
  }

  public getMontoApertura(): PrecioPositivo {
    return this.monto_apertura;
  }

  public getMontoCierre(): PrecioPositivo | null {
    return this.monto_cierre;
  }

  public getAperturaAt(): Date {
    return this.apertura_at;
  }

  public getCierreAt(): Date | null {
    return this.cierre_at;
  }

  public cerrar(montoCierre: PrecioPositivo): void {
    if (this.estado === 'CERRADA') {
      throw new Error('La caja ya se encuentra cerrada');
    }
    this.estado = 'CERRADA';
    this.monto_cierre = montoCierre;
    this.cierre_at = new Date();
  }

  public estaAbierta(): boolean {
    return this.estado === 'ABIERTA';
  }
}
