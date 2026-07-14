-- 001_initial_schema.sql
-- Migración inicial para FerreKusi

CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 1. Tabla de Productos (Catálogo e Inventario Maestro)
CREATE TABLE IF NOT EXISTS productos (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    codigo_barras VARCHAR(50) UNIQUE,
    nombre VARCHAR(150) NOT NULL,
    precio_unitario NUMERIC(10,2) NOT NULL,
    stock_real NUMERIC(10,3) NOT NULL,
    unidad_medida VARCHAR(20) NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    CONSTRAINT chk_precio_unitario CHECK (precio_unitario >= 0),
    CONSTRAINT chk_stock_real CHECK (stock_real >= 0)
);

CREATE INDEX IF NOT EXISTS idx_productos_nombre ON productos(nombre);
CREATE INDEX IF NOT EXISTS idx_productos_codigo_barras ON productos(codigo_barras);

-- 2. Tabla de Cajas Turnos (Control de Flujo de Caja)
CREATE TABLE IF NOT EXISTS cajas_turnos (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    operario_id UUID NOT NULL,
    estado VARCHAR(20) NOT NULL,
    monto_apertura NUMERIC(10,2) NOT NULL,
    monto_cierre NUMERIC(10,2),
    apertura_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    cierre_at TIMESTAMP WITH TIME ZONE,
    CONSTRAINT chk_estado CHECK (estado IN ('ABIERTA', 'CERRADA')),
    CONSTRAINT chk_monto_apertura CHECK (monto_apertura >= 0),
    CONSTRAINT chk_monto_cierre CHECK (monto_cierre >= 0)
);

CREATE INDEX IF NOT EXISTS idx_cajas_turnos_operario ON cajas_turnos(operario_id);
CREATE INDEX IF NOT EXISTS idx_cajas_turnos_estado ON cajas_turnos(estado);
CREATE INDEX IF NOT EXISTS idx_cajas_turnos_apertura ON cajas_turnos(apertura_at);

-- 3. Tabla de Ventas (Cabecera POS)
CREATE TABLE IF NOT EXISTS ventas (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    caja_turno_id UUID NOT NULL REFERENCES cajas_turnos(id),
    tipo_comprobante VARCHAR(30) NOT NULL,
    medio_pago VARCHAR(30) NOT NULL,
    total NUMERIC(10,2) NOT NULL,
    monto_pagado NUMERIC(10,2) NOT NULL,
    vuelto NUMERIC(10,2) NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    CONSTRAINT chk_total CHECK (total >= 0),
    CONSTRAINT chk_monto_pagado CHECK (monto_pagado >= 0),
    CONSTRAINT chk_vuelto CHECK (vuelto >= 0)
);

CREATE INDEX IF NOT EXISTS idx_ventas_caja_turno ON ventas(caja_turno_id);
CREATE INDEX IF NOT EXISTS idx_ventas_created_at ON ventas(created_at);

-- 4. Tabla de Detalles de Ventas (Items Vendidos)
CREATE TABLE IF NOT EXISTS venta_detalles (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    venta_id UUID NOT NULL REFERENCES ventas(id) ON DELETE CASCADE,
    producto_id UUID NOT NULL REFERENCES productos(id),
    cantidad NUMERIC(10,3) NOT NULL,
    precio_unitario_historico NUMERIC(10,2) NOT NULL,
    CONSTRAINT chk_cantidad CHECK (cantidad > 0),
    CONSTRAINT chk_precio_historico CHECK (precio_unitario_historico >= 0)
);

CREATE INDEX IF NOT EXISTS idx_venta_detalles_venta ON venta_detalles(venta_id);
CREATE INDEX IF NOT EXISTS idx_venta_detalles_producto ON venta_detalles(producto_id);

-- 5. Tabla de Movimientos de Inventario (Kárdex e Invariante de Auditoría)
CREATE TABLE IF NOT EXISTS inventario_movimientos (
    id BIGSERIAL PRIMARY KEY,
    producto_id UUID NOT NULL REFERENCES productos(id),
    cantidad_delta NUMERIC(10,3) NOT NULL,
    tipo_operacion VARCHAR(40) NOT NULL,
    justificacion TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_inventario_mov_producto ON inventario_movimientos(producto_id);
CREATE INDEX IF NOT EXISTS idx_inventario_mov_created_at ON inventario_movimientos(created_at);
CREATE INDEX IF NOT EXISTS idx_inventario_mov_tipo ON inventario_movimientos(tipo_operacion);

-- 6. Tabla de Ordenes Web (Cola de Pedidos Remotos)
CREATE TABLE IF NOT EXISTS ordenes_web (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    telefono_contacto VARCHAR(20) NOT NULL,
    modalidad_entrega VARCHAR(30) NOT NULL,
    direccion_despacho TEXT,
    estado VARCHAR(40) NOT NULL,
    expires_at TIMESTAMP WITH TIME ZONE NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_ordenes_web_estado ON ordenes_web(estado);
CREATE INDEX IF NOT EXISTS idx_ordenes_web_expires_at ON ordenes_web(expires_at);
CREATE INDEX IF NOT EXISTS idx_ordenes_web_created_at ON ordenes_web(created_at);

-- 7. Tabla de Detalles de Ordenes Web
CREATE TABLE IF NOT EXISTS orden_detalles (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    orden_id UUID NOT NULL REFERENCES ordenes_web(id) ON DELETE CASCADE,
    producto_id UUID NOT NULL REFERENCES productos(id),
    cantidad NUMERIC(10,3) NOT NULL,
    CONSTRAINT chk_cantidad_orden CHECK (cantidad > 0)
);

CREATE INDEX IF NOT EXISTS idx_orden_detalles_orden ON orden_detalles(orden_id);
CREATE INDEX IF NOT EXISTS idx_orden_detalles_producto ON orden_detalles(producto_id);

-- Carga inicial del catálogo base (Hito 1 - Datos mínimos para pruebas)
INSERT INTO productos (id, codigo_barras, nombre, precio_unitario, stock_real, unidad_medida)
VALUES 
  ('8f4b5c72-9a1b-4c3d-8e5f-6a7b8c9d0e1f', '7750102030405', 'Cemento Sol Type I 42.5kg', 28.50, 150.000, 'UNIDAD'),
  ('3a1b2c3d-4e5f-6a7b-8c9d-0e1f2a3b4c5d', '7750102030412', 'Fierro Corrugado Arequipa 3/8', 34.20, 80.000, 'UNIDAD'),
  ('b7c8d9e0-f1a2-b3c4-d5e6-f7a8b9c0d1e2', '7750102030429', 'Clavos con cabeza para madera 3"', 6.50, 45.250, 'KG'),
  ('c8d9e0f1-a2b3-c4d5-e6f7-a8b9c0d1e2f3', '7750102030436', 'Alambre galvanizado Nro 16', 8.20, 30.700, 'KG'),
  ('d9e0f1a2-b3c4-d5e6-f7a8-b9c0d1e2f3a4', '7750102030443', 'Cable Eléctrico Indeco 14 AWG', 3.50, 120.500, 'METRO')
ON CONFLICT (id) DO NOTHING;
