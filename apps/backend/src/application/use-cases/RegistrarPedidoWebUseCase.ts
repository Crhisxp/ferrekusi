import { IOrdenWebRepository } from '../ports/Repositories.js';
import { RegistrarPedidoWebRequest, RegistrarPedidoWebResponse } from '../dtos/PedidoDTOs.js';
import { CantidadDecimal } from '../../domain/value-objects/CantidadDecimal.js';
import { OrdenDetalle } from '../../domain/entities/OrdenDetalle.js';
import { OrdenWeb } from '../../domain/entities/OrdenWeb.js';

export class RegistrarPedidoWebUseCase {
  constructor(
    private readonly ordenRepo: IOrdenWebRepository
  ) {}

  public async execute(request: RegistrarPedidoWebRequest): Promise<RegistrarPedidoWebResponse> {
    if (!request.items || request.items.length === 0) {
      throw new Error('La orden debe contener al menos un item');
    }

    // 1. Mapear items a detalles de orden de dominio
    const ordenDetalles = request.items.map(item => {
      return OrdenDetalle.create({
        producto_id: item.producto_id,
        cantidad: CantidadDecimal.create(item.cantidad)
      });
    });

    // 2. Crear entidad OrdenWeb con estado inicial y SLA automático de 48h
    const orden = OrdenWeb.create({
      telefono_contacto: request.telefono_contacto,
      modalidad_entrega: request.modalidad_entrega,
      direccion_despacho: request.direccion_despacho,
      estado: 'ORDEN_REGISTRADA_PENDIENTE',
      items: ordenDetalles
    });

    // 3. Persistir orden
    await this.ordenRepo.save(orden);

    return {
      orden_id: orden.getId() || 'nueva-orden-web-id',
      estado: orden.getEstado(),
      SLA_expiracion: orden.getExpiresAt().toISOString(),
      mensaje: 'Pedido recibido. Sujeto a disponibilidad física en tienda durante la preparación.'
    };
  }
}
