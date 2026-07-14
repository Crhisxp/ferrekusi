export interface PedidoItemDTO {
  producto_id: string;
  cantidad: number;
}

export interface RegistrarPedidoWebRequest {
  telefono_contacto: string;
  modalidad_entrega: 'RECOJO_TIENDA' | 'DESPACHO_OBRA';
  direccion_despacho?: string | null;
  items: PedidoItemDTO[];
}

export interface RegistrarPedidoWebResponse {
  orden_id: string;
  estado: string;
  SLA_expiracion: string;
  mensaje: string;
}
