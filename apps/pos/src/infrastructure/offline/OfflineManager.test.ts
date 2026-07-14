import { describe, it, expect, vi, beforeEach } from 'vitest';
import { OfflineManager, VentaOfflinePayload } from './OfflineManager.js';
import { IndexedDbStore } from './IndexedDbStore.js';

// --- MOCKS ---

class MockIndexedDbStore {
  public cachedProds: any[] = [];
  public queue: Map<string, any> = new Map();

  async open() { return {} as any; }
  async cacheProductos(productos: any[]) { this.cachedProds = productos; }
  async getProductosCached() { return this.cachedProds; }
  async queueOfflineVenta(venta: any) { this.queue.set(venta.venta_id, venta); }
  async getOfflineQueue() { return Array.from(this.queue.values()); }
  async dequeueOfflineVenta(ventaId: string) { this.queue.delete(ventaId); }
}

describe('OfflineManager Unit Tests', () => {
  let mockStore: MockIndexedDbStore;
  let offlineManager: OfflineManager;
  let fetchMock: any;

  beforeEach(() => {
    mockStore = new MockIndexedDbStore();
    
    // Configurar fetchMock en global
    fetchMock = vi.fn();
    global.fetch = fetchMock;

    // Mock global navigator
    Object.defineProperty(global, 'navigator', {
      value: { onLine: true },
      writable: true
    });

    offlineManager = new OfflineManager(mockStore as any as IndexedDbStore, 'http://localhost:3000/api/v1');
  });

  describe('procesarCobro', () => {
    const sampleVenta: VentaOfflinePayload = {
      venta_id: 'v-1',
      operario_id: 'oper-1',
      tipo_comprobante: 'TCI',
      medio_pago: 'EFECTIVO',
      total: 30.00,
      monto_pagado: 50.00,
      vuelto: 20.00,
      created_at: new Date().toISOString(),
      items: [{ producto_id: 'p-1', cantidad: 1, precio_unitario: 30.00 }]
    };

    it('should successfully post online if network is available', async () => {
      fetchMock.mockResolvedValueOnce({
        ok: true,
        json: async () => ({ success: true, data: { venta_id: 'v-1', total_cobrado: 30.00 } })
      });

      const res = await offlineManager.procesarCobro(sampleVenta);
      expect(res.success).toBe(true);
      expect(res.offline).toBe(false);
      expect(res.data.venta_id).toBe('v-1');
      expect(mockStore.queue.size).toBe(0); // No guardado en IndexedDB
    });

    it('should fallback to IndexedDB if fetch fails due to network error', async () => {
      fetchMock.mockRejectedValueOnce(new TypeError('Failed to fetch'));

      const res = await offlineManager.procesarCobro(sampleVenta);
      expect(res.success).toBe(true);
      expect(res.offline).toBe(true);
      expect(res.data.estado).toBe('PENDIENTE_SINCRONIZACION');
      expect(mockStore.queue.size).toBe(1);
      expect(mockStore.queue.get('v-1')).toBeDefined();
    });

    it('should save to IndexedDB immediately if navigator.onLine is false', async () => {
      Object.defineProperty(global.navigator, 'onLine', { value: false, configurable: true });

      const res = await offlineManager.procesarCobro(sampleVenta);
      expect(res.success).toBe(true);
      expect(res.offline).toBe(true);
      expect(mockStore.queue.size).toBe(1);
    });

    it('should propagate controlled server error validations (e.g. 422 stock/box closed)', async () => {
      fetchMock.mockResolvedValueOnce({
        ok: false,
        status: 422,
        json: async () => ({ success: false, error: 'Stock insuficiente' })
      });

      await expect(offlineManager.procesarCobro(sampleVenta)).rejects.toThrow('Stock insuficiente');
      expect(mockStore.queue.size).toBe(0); // No debe registrarse en IndexedDB
    });
  });

  describe('sincronizarCola', () => {
    it('should synchronize pending queue offline sales in FIFO order', async () => {
      // Registrar 2 ventas en la cola local
      const venta1 = { venta_id: 'v-1', total: 10, created_at: new Date(Date.now() - 10000).toISOString() };
      const venta2 = { venta_id: 'v-2', total: 20, created_at: new Date().toISOString() };
      await mockStore.queueOfflineVenta(venta1);
      await mockStore.queueOfflineVenta(venta2);

      fetchMock
        .mockResolvedValueOnce({
          ok: true,
          json: async () => ({ success: true, data: { estado: 'COMPLETADA' } })
        })
        .mockResolvedValueOnce({
          ok: true,
          json: async () => ({ success: true, data: { estado: 'CONTINGENCIA_ADMINISTRATIVA' } })
        });

      const report = await offlineManager.sincronizarCola();
      expect(report.total).toBe(2);
      expect(report.exitosas).toBe(1);
      expect(report.desviadas).toBe(1);
      expect(mockStore.queue.size).toBe(0); // Ambas procesadas y desencoladas
    });
  });
});
