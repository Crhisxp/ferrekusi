import { describe, it, expect } from 'vitest';
import { Producto } from './Producto.js';
import { CajaTurno } from './CajaTurno.js';
import { Venta } from './Venta.js';
import { VentaDetalle } from './VentaDetalle.js';
import { InventarioMovimiento } from './InventarioMovimiento.js';
import { OrdenWeb } from './OrdenWeb.js';
import { OrdenDetalle } from './OrdenDetalle.js';
import { CantidadDecimal } from '../value-objects/CantidadDecimal.js';
import { PrecioPositivo } from '../value-objects/PrecioPositivo.js';
import { CantidadDelta } from '../value-objects/CantidadDelta.js';

describe('Domain Entities Unit Tests', () => {
  
  describe('Producto Entity', () => {
    it('should create a valid product and test getters', () => {
      const date = new Date();
      const p = Producto.create({
        id: 'uuid-prod',
        codigo_barras: '7750000000000',
        nombre: 'Cemento Sol',
        precio_unitario: PrecioPositivo.create(28.50),
        stock_real: CantidadDecimal.create(100),
        unidad_medida: 'unidad',
        created_at: date
      });
      expect(p.getId()).toBe('uuid-prod');
      expect(p.getCodigoBarras()).toBe('7750000000000');
      expect(p.getNombre()).toBe('Cemento Sol');
      expect(p.getUnidadMedida()).toBe('UNIDAD');
      expect(p.getPrecioUnitario().getValue()).toBe(28.50);
      expect(p.getStockReal().getValue()).toBe(100.000);
      expect(p.getCreatedAt()).toBe(date);
    });

    it('should handle null/optional properties', () => {
      const p = Producto.create({
        nombre: 'Fierro',
        precio_unitario: PrecioPositivo.create(10),
        stock_real: CantidadDecimal.create(5),
        unidad_medida: 'UNIDAD'
      });
      expect(p.getId()).toBeUndefined();
      expect(p.getCodigoBarras()).toBeNull();
      expect(p.getCreatedAt()).toBeInstanceOf(Date);
    });

    it('should fail with empty name', () => {
      expect(() => Producto.create({
        nombre: '',
        precio_unitario: PrecioPositivo.create(28.5),
        stock_real: CantidadDecimal.create(10),
        unidad_medida: 'UNIDAD'
      })).toThrow('El nombre del producto no puede estar vacío');
    });

    it('should fail with empty unit', () => {
      expect(() => Producto.create({
        nombre: 'Fierro',
        precio_unitario: PrecioPositivo.create(28.5),
        stock_real: CantidadDecimal.create(10),
        unidad_medida: ''
      })).toThrow('La unidad de medida es obligatoria');
    });

    it('should update stock and price correctly', () => {
      const p = Producto.create({
        nombre: 'Clavos',
        precio_unitario: PrecioPositivo.create(6.5),
        stock_real: CantidadDecimal.create(10),
        unidad_medida: 'KG'
      });
      p.actualizarStock(CantidadDecimal.create(15.5));
      p.actualizarPrecio(PrecioPositivo.create(7.20));
      expect(p.getStockReal().getValue()).toBe(15.5);
      expect(p.getPrecioUnitario().getValue()).toBe(7.20);
    });
  });

  describe('CajaTurno Entity', () => {
    it('should create a valid open cash shift and test getters', () => {
      const date = new Date();
      const c = CajaTurno.create({
        id: 'caja-uuid',
        operario_id: 'operario-123',
        estado: 'ABIERTA',
        monto_apertura: PrecioPositivo.create(100),
        apertura_at: date
      });
      expect(c.getId()).toBe('caja-uuid');
      expect(c.getOperarioId()).toBe('operario-123');
      expect(c.getEstado()).toBe('ABIERTA');
      expect(c.getMontoApertura().getValue()).toBe(100);
      expect(c.estaAbierta()).toBe(true);
      expect(c.getAperturaAt()).toBe(date);
      expect(c.getMontoCierre()).toBeNull();
      expect(c.getCierreAt()).toBeNull();
    });

    it('should fail if operario_id is empty', () => {
      expect(() => CajaTurno.create({
        operario_id: '',
        estado: 'ABIERTA',
        monto_apertura: PrecioPositivo.create(100)
      })).toThrow('El operario_id es obligatorio');
    });

    it('should fail with invalid state status', () => {
      expect(() => CajaTurno.create({
        operario_id: 'oper-1',
        estado: 'INVALID_STATUS' as any,
        monto_apertura: PrecioPositivo.create(100)
      })).toThrow('Estado de caja inválido');
    });

    it('should fail if closed state has no closure amount', () => {
      expect(() => CajaTurno.create({
        operario_id: 'oper-1',
        estado: 'CERRADA',
        monto_apertura: PrecioPositivo.create(100)
      })).toThrow('El monto de cierre es obligatorio al cerrar la caja');
    });

    it('should close cash shift correctly', () => {
      const c = CajaTurno.create({
        operario_id: 'operario-123',
        estado: 'ABIERTA',
        monto_apertura: PrecioPositivo.create(100)
      });
      c.cerrar(PrecioPositivo.create(250.50));
      expect(c.getEstado()).toBe('CERRADA');
      expect(c.getMontoCierre()?.getValue()).toBe(250.50);
      expect(c.getCierreAt()).toBeInstanceOf(Date);
      expect(() => c.cerrar(PrecioPositivo.create(300))).toThrow('La caja ya se encuentra cerrada');
    });
  });

  describe('Venta and VentaDetalle Entities', () => {
    it('should calculate subtotal correctly in details and verify getters', () => {
      const det = VentaDetalle.create({
        id: 'det-id',
        venta_id: 'venta-id',
        producto_id: 'prod-1',
        cantidad: CantidadDecimal.create(2.500),
        precio_unitario_historico: PrecioPositivo.create(50)
      });
      expect(det.getId()).toBe('det-id');
      expect(det.getVentaId()).toBe('venta-id');
      expect(det.getProductoId()).toBe('prod-1');
      expect(det.getCantidad().getValue()).toBe(2.5);
      expect(det.getPrecioUnitarioHistorico().getValue()).toBe(50);
      expect(det.calcularSubtotal()).toBe(125.00);
    });

    it('should fail detail creation with invalid quantities', () => {
      expect(() => VentaDetalle.create({
        producto_id: '',
        cantidad: CantidadDecimal.create(2),
        precio_unitario_historico: PrecioPositivo.create(10)
      })).toThrow('El producto_id del detalle es obligatorio');

      expect(() => VentaDetalle.create({
        producto_id: 'prod-1',
        fancy_prop: 'prod-1',
        cantidad: CantidadDecimal.create(0),
        precio_unitario_historico: PrecioPositivo.create(10)
      } as any)).toThrow('La cantidad de venta debe ser mayor a cero');
    });

    it('should create valid sale with exact matching total and change and verify getters', () => {
      const date = new Date();
      const det1 = VentaDetalle.create({
        producto_id: 'prod-1',
        cantidad: CantidadDecimal.create(2.500),
        precio_unitario_historico: PrecioPositivo.create(50)
      }); // 125.00
      const det2 = VentaDetalle.create({
        producto_id: 'prod-2',
        cantidad: CantidadDecimal.create(1),
        precio_unitario_historico: PrecioPositivo.create(25)
      }); // 25.00

      const v = Venta.create({
        id: 'uuid-venta',
        caja_turno_id: 'caja-1',
        tipo_comprobante: 'TICKET_CONTROL_INTERNO',
        medio_pago: 'EFECTIVO',
        total: PrecioPositivo.create(150),
        monto_pagado: PrecioPositivo.create(200),
        vuelto: PrecioPositivo.create(50),
        created_at: date,
        items: [det1, det2]
      });

      expect(v.getId()).toBe('uuid-venta');
      expect(v.getCajaTurnoId()).toBe('caja-1');
      expect(v.getTipoComprobante()).toBe('TICKET_CONTROL_INTERNO');
      expect(v.getMedioPago()).toBe('EFECTIVO');
      expect(v.getTotal().getValue()).toBe(150.00);
      expect(v.getMontoPagado().getValue()).toBe(200.00);
      expect(v.getVuelto().getValue()).toBe(50.00);
      expect(v.getCreatedAt()).toBe(date);
      expect(v.getItems().length).toBe(2);
    });

    it('should fail sale creation with mismatching totals or missing params', () => {
      const det = VentaDetalle.create({
        producto_id: 'prod-1',
        cantidad: CantidadDecimal.create(1),
        precio_unitario_historico: PrecioPositivo.create(50)
      });
      expect(() => Venta.create({
        caja_turno_id: '',
        tipo_comprobante: 'TCI',
        medio_pago: 'EFECTIVO',
        total: PrecioPositivo.create(50),
        monto_pagado: PrecioPositivo.create(50),
        vuelto: PrecioPositivo.create(0),
        items: [det]
      })).toThrow('El caja_turno_id es obligatorio');

      expect(() => Venta.create({
        caja_turno_id: 'caja-1',
        tipo_comprobante: 'TCI',
        medio_pago: 'EFECTIVO',
        total: PrecioPositivo.create(50),
        monto_pagado: PrecioPositivo.create(50),
        vuelto: PrecioPositivo.create(0),
        items: []
      })).toThrow('La venta debe contener al menos un item');

      expect(() => Venta.create({
        caja_turno_id: 'caja-1',
        tipo_comprobante: '',
        medio_pago: 'EFECTIVO',
        total: PrecioPositivo.create(50),
        monto_pagado: PrecioPositivo.create(50),
        vuelto: PrecioPositivo.create(0),
        items: [det]
      })).toThrow('El tipo de comprobante es obligatorio');

      expect(() => Venta.create({
        caja_turno_id: 'caja-1',
        tipo_comprobante: 'TICKET_CONTROL_INTERNO',
        medio_pago: 'EFECTIVO',
        total: PrecioPositivo.create(100), // Mismatch
        monto_pagado: PrecioPositivo.create(100),
        vuelto: PrecioPositivo.create(0),
        items: [det]
      })).toThrow('El total de la venta no coincide con la suma de los items');
    });

    it('should fail cash sale if amount paid is insufficient', () => {
      const det = VentaDetalle.create({
        producto_id: 'prod-1',
        cantidad: CantidadDecimal.create(1),
        precio_unitario_historico: PrecioPositivo.create(50)
      });
      expect(() => Venta.create({
        caja_turno_id: 'caja-1',
        tipo_comprobante: 'TICKET_CONTROL_INTERNO',
        medio_pago: 'EFECTIVO',
        total: PrecioPositivo.create(50),
        monto_pagado: PrecioPositivo.create(40), // Insufficient
        vuelto: PrecioPositivo.create(10),
        items: [det]
      })).toThrow('El monto pagado no cubre el total de la venta');
    });

    it('should fail cash sale if change is wrong', () => {
      const det = VentaDetalle.create({
        producto_id: 'prod-1',
        cantidad: CantidadDecimal.create(1),
        precio_unitario_historico: PrecioPositivo.create(50)
      });
      expect(() => Venta.create({
        caja_turno_id: 'caja-1',
        tipo_comprobante: 'TICKET_CONTROL_INTERNO',
        medio_pago: 'EFECTIVO',
        total: PrecioPositivo.create(50),
        monto_pagado: PrecioPositivo.create(100),
        vuelto: PrecioPositivo.create(40), // Wrong change (should be 50)
        items: [det]
      })).toThrow('El vuelto calculado es incorrecto');
    });

    it('should validate non-cash payments have match total and zero change', () => {
      const det = VentaDetalle.create({
        producto_id: 'prod-1',
        cantidad: CantidadDecimal.create(1),
        precio_unitario_historico: PrecioPositivo.create(50)
      });
      
      expect(() => Venta.create({
        caja_turno_id: 'caja-1',
        tipo_comprobante: 'TICKET_CONTROL_INTERNO',
        medio_pago: 'TARJETA',
        total: PrecioPositivo.create(50),
        monto_pagado: PrecioPositivo.create(100), // Mismatch for card
        vuelto: PrecioPositivo.create(0),
        items: [det]
      })).toThrow('El monto pagado debe ser igual al total para este medio de pago');

      expect(() => Venta.create({
        caja_turno_id: 'caja-1',
        tipo_comprobante: 'TICKET_CONTROL_INTERNO',
        medio_pago: 'TARJETA',
        total: PrecioPositivo.create(50),
        monto_pagado: PrecioPositivo.create(50),
        vuelto: PrecioPositivo.create(10), // Non-zero change
        items: [det]
      })).toThrow('El vuelto debe ser cero para este medio de pago');
    });
  });

  describe('InventarioMovimiento Entity', () => {
    it('should create valid stock movement and verify getters', () => {
      const date = new Date();
      const m = InventarioMovimiento.create({
        id: 1001,
        producto_id: 'prod-1',
        cantidad_delta: CantidadDelta.create(-5),
        tipo_operacion: 'VENTA_POS',
        justificacion: 'Venta regular',
        created_at: date
      });
      expect(m.getId()).toBe(1001);
      expect(m.getProductoId()).toBe('prod-1');
      expect(m.getCantidadDelta().getValue()).toBe(-5);
      expect(m.getTipoOperacion()).toBe('VENTA_POS');
      expect(m.getJustificacion()).toBe('Venta regular');
      expect(m.getCreatedAt()).toBe(date);
    });

    it('should fail if product_id is empty', () => {
      expect(() => InventarioMovimiento.create({
        producto_id: '',
        cantidad_delta: CantidadDelta.create(2),
        tipo_operacion: 'VENTA_POS'
      })).toThrow('El producto_id del movimiento es obligatorio');
    });

    it('should require justification for manual adjustments', () => {
      expect(() => InventarioMovimiento.create({
        producto_id: 'prod-1',
        cantidad_delta: CantidadDelta.create(10),
        tipo_operacion: 'AJUSTE_MANUAL',
        justificacion: 'corta'
      })).toThrow('La justificación para ajustes manuales es obligatoria y debe tener al menos 15 caracteres');
    });
  });

  describe('OrdenWeb and OrdenDetalle Entities', () => {
    it('should create a valid web order and handle Recojo en tienda and verify getters', () => {
      const date = new Date();
      const det = OrdenDetalle.create({
        id: 'det-id',
        orden_id: 'ord-id',
        producto_id: 'prod-1',
        cantidad: CantidadDecimal.create(5)
      });
      expect(det.getId()).toBe('det-id');
      expect(det.getOrdenId()).toBe('ord-id');
      expect(det.getProductoId()).toBe('prod-1');
      expect(det.getCantidad().getValue()).toBe(5);

      const o = OrdenWeb.create({
        id: 'ord-id',
        telefono_contacto: '+51999999999',
        modalidad_entrega: 'RECOJO_TIENDA',
        estado: 'ORDEN_REGISTRADA_PENDIENTE',
        direccion_despacho: null,
        created_at: date,
        items: [det]
      });
      expect(o.getId()).toBe('ord-id');
      expect(o.getTelefonoContacto()).toBe('+51999999999');
      expect(o.getModalidadEntrega()).toBe('RECOJO_TIENDA');
      expect(o.getDireccionDespacho()).toBeNull();
      expect(o.getEstado()).toBe('ORDEN_REGISTRADA_PENDIENTE');
      expect(o.getCreatedAt()).toBe(date);
      expect(o.getExpiresAt()).toBeInstanceOf(Date);
      expect(o.getItems().length).toBe(1);
    });

    it('should fail order details creation with invalid params', () => {
      expect(() => OrdenDetalle.create({
        producto_id: '',
        cantidad: CantidadDecimal.create(5)
      })).toThrow('El producto_id del detalle de orden es obligatorio');

      expect(() => OrdenDetalle.create({
        producto_id: 'prod-1',
        cantidad: CantidadDecimal.create(0)
      })).toThrow('La cantidad de la orden debe ser mayor a cero');
    });

    it('should require delivery address for Despacho Obra or validation constraints', () => {
      const det = OrdenDetalle.create({
        producto_id: 'prod-1',
        cantidad: CantidadDecimal.create(5)
      });
      expect(() => OrdenWeb.create({
        telefono_contacto: '',
        modalidad_entrega: 'RECOJO_TIENDA',
        estado: 'ORDEN_REGISTRADA_PENDIENTE',
        items: [det]
      })).toThrow('El teléfono de contacto es obligatorio');

      expect(() => OrdenWeb.create({
        telefono_contacto: '+51999999999',
        modalidad_entrega: 'DESPACHO_OBRA',
        estado: 'ORDEN_REGISTRADA_PENDIENTE',
        items: [det]
      })).toThrow('La dirección de despacho es obligatoria para la modalidad DESPACHO_OBRA');

      expect(() => OrdenWeb.create({
        telefono_contacto: '+51999999999',
        modalidad_entrega: 'RECOJO_TIENDA',
        estado: 'ORDEN_REGISTRADA_PENDIENTE',
        items: []
      })).toThrow('La orden debe contener al menos un item');
    });

    it('should process status transitions and check expiration', () => {
      const det = OrdenDetalle.create({
        producto_id: 'prod-1',
        cantidad: CantidadDecimal.create(5)
      });
      const o = OrdenWeb.create({
        telefono_contacto: '+51999999999',
        modalidad_entrega: 'RECOJO_TIENDA',
        estado: 'ORDEN_REGISTRADA_PENDIENTE',
        items: [det]
      });
      
      o.transicionarA('PREPARACION_EN_CURSO');
      expect(o.getEstado()).toBe('PREPARACION_EN_CURSO');

      // Simular expiración de la fecha
      const futureDate = new Date(Date.now() + 50 * 60 * 60 * 1000); // 50 hours later
      expect(o.verificarExpiracion(futureDate)).toBe(true);
      expect(o.getEstado()).toBe('EXPIRADA');

      // Intentar transicionar expirada
      expect(() => o.transicionarA('ORDEN_ATENDIDA')).toThrow('No se pueden modificar órdenes expiradas');
    });

    it('should prevent modifications on already attended orders', () => {
      const det = OrdenDetalle.create({
        producto_id: 'prod-1',
        cantidad: CantidadDecimal.create(5)
      });
      const o = OrdenWeb.create({
        telefono_contacto: '+51999999999',
        modalidad_entrega: 'RECOJO_TIENDA',
        estado: 'ORDEN_ATENDIDA',
        items: [det]
      });
      expect(() => o.transicionarA('PREPARACION_EN_CURSO')).toThrow('No se pueden modificar órdenes ya atendidas');
    });
  });

});
