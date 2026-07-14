export interface VentaItemDTO {
  producto_id: string;
  cantidad: number;
  precio_unitario: number;
}

export interface ProcesarVentaRequest {
  operario_id: string; // requerido para auditar y ubicar la caja
  tipo_comprobante: string;
  medio_pago: 'EFECTIVO' | 'TARJETA' | 'YAPE_PLIN';
  monto_pagado: number;
  items: VentaItemDTO[];
}

export interface ProcesarVentaResponse {
  venta_id: string;
  total_cobrado: number;
  vuelto: number;
  fecha_registro: string;
  ticket_payload: {
    empresa: string;
    correlativo: string;
    lineas_impresion: string[];
  };
}

export interface SincronizarVentaOfflineRequest {
  venta_id?: string;
  operario_id: string;
  tipo_comprobante: string;
  medio_pago: 'EFECTIVO' | 'TARJETA' | 'YAPE_PLIN';
  total: number;
  monto_pagado: number;
  vuelto: number;
  created_at: string; // marca de tiempo original del navegador
  items: VentaItemDTO[];
}

export interface SincronizarVentaOfflineResponse {
  venta_id: string;
  estado: 'ORDEN_REGISTRADA_PENDIENTE' | 'PREPARACION_EN_CURSO' | 'ORDEN_ATENDIDA' | 'CONTINGENCIA_ADMINISTRATIVA' | 'EXPIRADA' | 'COMPLETADA';
  sincronizada: boolean;
  mensaje: string;
}
