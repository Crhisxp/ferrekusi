import { IndexedDbStore } from './IndexedDbStore.js';

export interface VentaOfflinePayload {
  venta_id: string;
  operario_id: string;
  tipo_comprobante: string;
  medio_pago: 'EFECTIVO' | 'TARJETA' | 'YAPE_PLIN';
  total: number;
  monto_pagado: number;
  vuelto: number;
  created_at: string;
  items: {
    producto_id: string;
    cantidad: number;
    precio_unitario: number;
  }[];
}

export class OfflineManager {
  private isSyncing = false;

  constructor(
    private readonly store: IndexedDbStore,
    private readonly apiBaseUrl: string = '/api/v1'
  ) {}

  /**
   * Procesa un cobro. Si hay red, intenta registrarlo en el servidor;
   * si falla la red o el terminal está desconectado, lo encola en IndexedDB.
   */
  public async procesarCobro(venta: VentaOfflinePayload): Promise<{ success: boolean; offline: boolean; data: any }> {
    if (navigator.onLine) {
      try {
        const response = await fetch(`${this.apiBaseUrl}/ventas`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            operario_id: venta.operario_id,
            tipo_comprobante: venta.tipo_comprobante,
            medio_pago: venta.medio_pago,
            monto_pagado: venta.monto_pagado,
            items: venta.items
          })
        });

        if (response.ok) {
          const result = await response.json();
          return { success: true, offline: false, data: result.data };
        }
        
        // Si el servidor responde un error controlado de dominio (ej. 422 stock/caja), se aborta la venta
        if (response.status === 422 || response.status === 400) {
          const errResult = await response.json();
          throw new Error(errResult.error || 'Validación fallida en servidor');
        }
      } catch (error: any) {
        // En caso de fallas de red (TypeError / Network Error), pasamos al modo contingencia offline
        if (error.message.includes('Failed to fetch') || error.message.includes('network') || error instanceof TypeError) {
          console.warn('Fallo de red detectado, procediendo con registro offline en IndexedDB.');
        } else {
          throw error; // Propagar errores reales de negocio
        }
      }
    }

    // Registro offline en IndexedDB
    await this.store.queueOfflineVenta(venta);
    return {
      success: true,
      offline: true,
      data: {
        venta_id: venta.venta_id,
        total_cobrado: venta.total,
        vuelto: venta.vuelto,
        fecha_registro: venta.created_at,
        estado: 'PENDIENTE_SINCRONIZACION',
        mensaje: 'Registrado localmente por contingencia offline. Pendiente de sincronización.'
      }
    };
  }

  /**
   * Sincroniza la cola local de IndexedDB enviando las ventas pendientes hacia el backend.
   */
  public async sincronizarCola(): Promise<{ total: number; exitosas: number; desviadas: number }> {
    if (this.isSyncing || !navigator.onLine) {
      return { total: 0, exitosas: 0, desviadas: 0 };
    }

    this.isSyncing = true;
    let exitosas = 0;
    let desviadas = 0;
    const queue = await this.store.getOfflineQueue();

    try {
      // Ordenar por fecha de creación (FIFO) para mantener consistencia cronológica
      const sortedQueue = queue.sort((a, b) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime());

      for (const venta of sortedQueue) {
        try {
          const response = await fetch(`${this.apiBaseUrl}/ventas/sync`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(venta)
          });

          if (response.ok) {
            const result = await response.json();
            await this.store.dequeueOfflineVenta(venta.venta_id);
            
            if (result.data.estado === 'CONTINGENCIA_ADMINISTRATIVA') {
              desviadas++;
            } else {
              exitosas++;
            }
          } else {
            // Si el servidor responde con error de infraestructura, paramos el bucle para reintentar después
            break;
          }
        } catch (err) {
          console.error('Error enviando venta offline:', err);
          break; // Detener bucle ante caída de red persistente
        }
      }
    } finally {
      this.isSyncing = false;
    }

    return {
      total: queue.length,
      exitosas,
      desviadas
    };
  }

  /**
   * Intenta refrescar el catálogo local trayendo los productos del backend.
   */
  public async sincronizarCatalogo(): Promise<boolean> {
    if (!navigator.onLine) return false;

    try {
      const response = await fetch(`${this.apiBaseUrl}/productos?query=`);
      if (response.ok) {
        const result = await response.json();
        // Si el backend devuelve un listado de productos, lo cacheamos en IndexedDB
        if (result.success && Array.isArray(result.data)) {
          await this.store.cacheProductos(result.data);
          return true;
        }
      }
      return false;
    } catch {
      return false;
    }
  }
}
