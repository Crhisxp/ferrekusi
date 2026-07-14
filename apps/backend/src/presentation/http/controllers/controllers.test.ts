import { describe, it, expect, vi, beforeEach } from 'vitest';
import request from 'supertest';

// Resolver problema de hoisting en Vitest con mock inteligente condicional
const { mockQuery } = vi.hoisted(() => {
  const fn = vi.fn((sql: string, params?: any[]) => {
    const queryStr = sql.toUpperCase();
    
    if (queryStr.includes('BEGIN') || queryStr.includes('COMMIT') || queryStr.includes('ROLLBACK') || queryStr.includes('UPDATE')) {
      return Promise.resolve({ rows: [] });
    }
    
    if (queryStr.includes('CAJAS_TURNOS')) {
      // Simular caja cerrada si el operario es 'oper-sin-caja'
      if (params && params[0] === 'oper-sin-caja') {
        return Promise.resolve({ rows: [] });
      }
      return Promise.resolve({
        rows: [{
          id: 'caja-1',
          operario_id: params ? params[0] : 'oper-1',
          estado: 'ABIERTA',
          monto_apertura: '100.00',
          apertura_at: new Date().toISOString()
        }]
      });
    }
    
    if (queryStr.includes('PRODUCTOS')) {
      // Simular stock insuficiente si el producto es 'prod-sin-stock'
      if (params && params[0] === 'prod-sin-stock') {
        return Promise.resolve({
          rows: [{
            id: 'prod-sin-stock',
            nombre: 'Cemento Sin Stock',
            precio_unitario: '30.00',
            stock_real: '0.000',
            unidad_medida: 'UNIDAD',
            created_at: new Date().toISOString()
          }]
        });
      }
      return Promise.resolve({
        rows: [{
          id: 'prod-1',
          nombre: 'Cemento Sol',
          precio_unitario: '30.00',
          stock_real: '100.000',
          unidad_medida: 'UNIDAD',
          created_at: new Date().toISOString()
        }]
      });
    }
    
    if (queryStr.includes('INSERT INTO VENTAS')) {
      return Promise.resolve({ rows: [{ id: 'venta-1' }] });
    }
    
    if (queryStr.includes('INSERT INTO INVENTARIO_MOVIMIENTOS')) {
      return Promise.resolve({ rows: [{ id: '123' }] });
    }
    
    if (queryStr.includes('INSERT INTO ORDENES_WEB')) {
      return Promise.resolve({ rows: [{ id: 'order-123' }] });
    }
    
    return Promise.resolve({ rows: [] });
  });

  return { mockQuery: fn };
});

vi.mock('pg', () => {
  return {
    default: {
      Pool: vi.fn(() => ({
        connect: vi.fn(() => ({
          query: mockQuery,
          release: vi.fn()
        })),
        query: mockQuery
      }))
    }
  };
});

import { app } from '../../../server.js';

describe('HTTP Presentation Layer Integration Tests', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('POST /api/v1/ventas (Procesar Venta)', () => {
    it('should process a POS sale successfully (Status 201)', async () => {
      const response = await request(app)
        .post('/api/v1/ventas')
        .send({
          operario_id: 'oper-1',
          tipo_comprobante: 'TICKET_CONTROL_INTERNO',
          medio_pago: 'EFECTIVO',
          monto_pagado: 100,
          items: [{
            producto_id: 'prod-1',
            cantidad: 2,
            precio_unitario: 30
          }]
        });

      expect(response.status).toBe(201);
      expect(response.body.success).toBe(true);
      expect(response.body.data.total_cobrado).toBe(60.00);
      expect(response.body.data.vuelto).toBe(40.00);
    });

    it('should fail with 400 Bad Request on missing structural parameters', async () => {
      const response = await request(app)
        .post('/api/v1/ventas')
        .send({
          tipo_comprobante: 'TCI'
        });

      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
      expect(response.body.error).toContain('Faltan parámetros obligatorios');
    });

    it('should fail with 422 if box shift is closed', async () => {
      const response = await request(app)
        .post('/api/v1/ventas')
        .send({
          operario_id: 'oper-sin-caja', // Despierta la simulación de caja cerrada
          tipo_comprobante: 'TCI',
          medio_pago: 'EFECTIVO',
          monto_pagado: 100,
          items: [{ producto_id: 'prod-1', cantidad: 2, precio_unitario: 30 }]
        });

      expect(response.status).toBe(422);
      expect(response.body.error).toBe('Caja no abierta antes del cobro');
    });
  });

  describe('POST /api/v1/ventas/sync (Sincronizar Venta Offline)', () => {
    it('should successfully synchronize offline sale (Status 200)', async () => {
      const response = await request(app)
        .post('/api/v1/ventas/sync')
        .send({
          venta_id: 'sale-offline-1',
          operario_id: 'oper-1',
          tipo_comprobante: 'TCI',
          medio_pago: 'EFECTIVO',
          total: 30,
          monto_pagado: 50,
          vuelto: 20,
          created_at: new Date().toISOString(),
          items: [{
            producto_id: 'prod-1',
            cantidad: 1,
            precio_unitario: 30
          }]
        });

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.data.sincronizada).toBe(true);
    });

    it('should return warnings and success code on CONTINGENCIA_ADMINISTRATIVA', async () => {
      const response = await request(app)
        .post('/api/v1/ventas/sync')
        .send({
          venta_id: 'sale-offline-2',
          operario_id: 'oper-sin-caja', // Fuerza error de caja cerrada en sincronización
          tipo_comprobante: 'TCI',
          medio_pago: 'EFECTIVO',
          total: 30,
          monto_pagado: 30,
          vuelto: 0,
          created_at: new Date().toISOString(),
          items: [{ producto_id: 'prod-1', cantidad: 1, precio_unitario: 30 }]
        });

      expect(response.status).toBe(200);
      expect(response.body.data.sincronizada).toBe(false);
      expect(response.body.data.estado).toBe('CONTINGENCIA_ADMINISTRATIVA');
      expect(response.body.warning).toBeDefined();
    });
  });

  describe('POST /api/v1/ordenes (Registrar Pedido Web)', () => {
    it('should register a web order successfully (Status 201)', async () => {
      const response = await request(app)
        .post('/api/v1/ordenes')
        .send({
          telefono_contacto: '+51999999999',
          modalidad_entrega: 'RECOJO_TIENDA',
          items: [{
            producto_id: 'prod-1',
            fancy_prop: 'prod-1',
            cantidad: 5
          }]
        });

      expect(response.status).toBe(201);
      expect(response.body.success).toBe(true);
      expect(response.body.data.orden_id).toBe('order-123');
    });

    it('should fail with 422 if business validation criteria is not met', async () => {
      const response = await request(app)
        .post('/api/v1/ordenes')
        .send({
          telefono_contacto: '+51999999999',
          modalidad_entrega: 'DESPACHO_OBRA', // Falla porque no hay dirección
          items: [{ producto_id: 'prod-1', cantidad: 5 }]
        });

      expect(response.status).toBe(422);
      expect(response.body.success).toBe(false);
    });
  });
});
