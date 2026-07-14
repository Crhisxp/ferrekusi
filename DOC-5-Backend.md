## §5 DOC-5 — Esquema de Backend

### Propósito

Define la lógica invisible que hace funcionar
todo lo visible. No es la implementación técnica
del servidor — es la declaración de qué datos
existen en el sistema, cómo se relacionan,
cómo se transforman y qué reglas gobiernan
su acceso y modificación.

> Pregunta que responde:
> ¿Cómo funciona lo que nadie ve y qué datos
> respaldan cada pantalla y cada acción del usuario?

---

### Metadatos que debe llevar

    ---
    version: 0.1.0
    estado: abierto
    doc: DOC-5-Backend
    titulo: Esquema de Backend
    autor: Crhistian Flores Marquina
    fecha: 2026-07-06
    depende-de: DOC-4-AppFlow
    habilita: DOC-6-Plan
    aprobado: true
    ---

---

### Cómo se inicia

El DOC-5-Backend se inicia cuando el DOC-4-AppFlow está aprobado.
El punto de entrada es la lectura del AppFlow
buscando datos — no pantallas. La pregunta
correcta en cada transición y en cada estado
del flujo es: ¿qué información necesita el sistema
para que esto funcione y de dónde viene?

Cada pantalla del inventario muestra algo.
Ese algo tiene que existir en algún lugar
del sistema. El DOC-5-Backend define exactamente
dónde vive, quién puede verlo, quién puede
modificarlo y qué reglas gobiernan esas acciones.

Si una pantalla del AppFlow muestra información
que no tiene entidad de datos correspondiente
en el DOC-5-Backend, el sistema no puede construirse
de manera coherente.

---

### Secciones obligatorias

## 5.1 Arquitectura del Servidor y Estructura de Capas

El backend de FerreKusi está desarrollado en Node.js con TypeScript y sigue los principios de Clean Architecture. El objetivo principal es aislar las reglas de negocio de los detalles de infraestructura, como el framework HTTP, el cliente de Supabase, la persistencia y las librerías de integración, de modo que el núcleo sea testeable de forma aislada con Vitest. 

### 5.1.1 Estructura del Árbol de Directorios (`src/`)

Para mantener el desacoplamiento estricto definido en la ADR correspondiente, el código del servidor se organiza en cuatro bloques funcionales:

```text
src/
├── domain/                         # Núcleo del negocio, sin dependencias externas
│   ├── entities/                   # Entidades del dominio: Venta, Producto, Caja, Orden
│   └── value-objects/              # Reglas atómicas: CantidadDecimal, PrecioPositivo
│
├── application/                    # Casos de uso y orquestación del negocio
│   ├── use-cases/                  # ProcesarVenta, ReconciliarVentaOffline, RegistrarPedidoWeb
│   ├── dtos/                       # Objetos de entrada y salida tipados
│   └── ports/                      # Contratos abstractos: repositorios, notificaciones, impresión
│
├── infrastructure/                 # Implementaciones técnicas y adaptadores de salida
│   ├── repositories/               # Persistencia Supabase/PostgreSQL
│   ├── services/                   # Integraciones externas y servicios técnicos
│   └── database/                   # Conexión, migraciones y soporte de base de datos
│
└── presentation/                   # Adaptadores de entrada HTTP y composición de aplicación
    ├── http/
    │   ├── controllers/            # Controladores: VentaController, AuthController
    │   ├── middlewares/            # Validación de schemas y RBAC
    │   └── routes/                 # Definición de rutas /api/v1/...
    └── server.ts                   # Punto de arranque del servicio
```

### 5.1.2 Regla de dependencias

El `domain` no depende de ninguna otra capa. La `application` depende del `domain` y de los puertos abstractos. La `infrastructure` y la `presentation` dependen hacia adentro y nunca al revés. Ningún detalle técnico debe invadir el núcleo de negocio ni condicionar sus reglas. 

### 5.1.3 Responsabilidad por capa

* **Domain:** Define entidades, invariantes y reglas esenciales del negocio. 
* **Application:** Orquesta los casos de uso y coordina el flujo entre dominio y puertos. 
* **Infrastructure:** Implementa persistencia, integraciones externas y detalles técnicos. 
* **Presentation:** Expone la API HTTP, valida entradas y traduce solicitudes externas a casos de uso.

### 5.1.4 Equivalencias Semánticas de Estados

Para mantener coherencia documental entre PRD, UI/UX, AppFlow y Backend, los estados operativos del sistema se normalizan de la siguiente manera:

| Concepto | DOC-5 recomendado | Observación | 
| --- | --- | --- |
| Orden registrada | `ORDEN_REGISTRADA_PENDIENTE` | Estado canónico del backend; en UI puede presentarse como “Pendiente de Despacho”. |
| Orden en preparación | `PREPARACION_EN_CURSO` | Estado operativo ya definido en AppFlow y mantenido sin cambios en backend. |
| Conflicto de preparación | `CONTINGENCIA_ADMINISTRATIVA` | Usar este nombre también en la sincronización offline para no duplicar semánticas. |
| Orden expirada | `EXPIRADA` | Correcto y suficiente. |

---
## 5.2 Especificación de la API REST y Contratos de DTOs

Todos los endpoints de la API REST operan bajo el prefijo `/api/v1` y manejan estrictamente el formato JSON. Las solicitudes entrantes pasan obligatoriamente por middlewares de validación de esquemas en la capa de presentación antes de invocar el caso de uso correspondiente.

La validación estructural de entrada se ejecuta mediante esquemas tipados, mientras que las reglas de negocio definitivas —como stock suficiente, caja abierta, consistencia de totales, permisos de operación y transiciones válidas de estado— se resuelven en la capa de aplicación y dominio.

### 5.2.1 Convenciones Generales de Contrato

* **Formato de intercambio:** `application/json`. 
* **Versionado de rutas:** prefijo fijo `/api/v1`.
* **Formato de respuesta estándar:** toda respuesta expone una envoltura con `success` y un bloque `data` o un bloque `error`, según corresponda. 
* **Normalización de fechas:** todos los timestamps se expresan en formato ISO 8601 UTC.
* **Identificadores:** los recursos primarios del sistema se identifican mediante UUID.
* **Precisión decimal:** los campos numéricos asociados a cantidades fraccionadas aceptan hasta 3 decimales, de acuerdo con las reglas de negocio del inventario ferretero.
* **Errores de validación:** los errores estructurales del request se rechazan antes de ejecutar el caso de uso. 
* **Errores de negocio:** las violaciones de reglas operativas se responden con códigos semánticos del dominio, sin mutar el estado persistido cuando la operación no es válida.

### 5.2.2 Módulo de Ventas Mostrador (POS)

* **Endpoint:** `POST /api/v1/ventas` 
* **Descripción:** Procesa de forma atómica una venta directa realizada en el mostrador físico.
* **Autenticación requerida:** JWT con rol interno (`VENDEDOR` o `ADMINISTRADOR`). 

#### Request DTO (Entrada)

```json
{
  "tipo_comprobante": "TICKET_CONTROL_INTERNO",
  "medio_pago": "EFECTIVO",
  "monto_pagado": 150.00,
  "items": [
    {
      "producto_id": "8f4b5c72-9a1b-4c3d-8e5f-6g7h8i9j0k1l",
      "cantidad": 2.500,
      "precio_unitario": 50.00
    },
    {
      "producto_id": "3a1b2c3d-4e5f-6g7h-8i9j-0k1l2m3n4o5p",
      "cantidad": 1.000,
      "precio_unitario": 25.00
    }
  ]
}
```

#### Reglas del contrato

* `tipo_comprobante` queda restringido en esta fase a comprobantes operativos internos permitidos por el alcance del proyecto, como `TICKET_CONTROL_INTERNO` o `NOTA_DESPACHO_INTERNA`.
* No se incluyen comprobantes fiscales ni integraciones tributarias, en coherencia con el alcance WONT del PRD. 
* `monto_pagado` debe ser mayor o igual al total calculado cuando el medio de pago requiera validación inmediata de vuelto. 
* `items` debe contener al menos un elemento válido.
* Cada `cantidad` debe ser mayor que cero y respetar la precisión decimal máxima permitida por el dominio.
* El backend recalcula el total de la operación con base en los datos válidos y no confía ciegamente en cálculos previos del cliente. 

#### Response DTO (Salida Exitosa - HTTP 201)

```json
{
  "success": true,
  "data": {
    "venta_id": "a1b2c3d4-e5f6-7g8h-9i0j-k1l2m3n4o5p6",
    "total_cobrado": 150.00,
    "vuelto": 0.00,
    "fecha_registro": "2026-07-04T23:24:00Z",
    "ticket_payload": {
      "empresa": "FerreKusi",
      "correlativo": "TCI-0001245",
      "lineas_impresion": [
        "2.500 kg x 50.00 = 125.00",
        "1.000 un x 25.00 = 25.00"
      ]
    }
  }
}
```

#### Respuestas de error relevantes

* **`400 Bad Request`**: request mal formado o campos obligatorios ausentes.
* **`401 Unauthorized`**: token ausente, inválido o expirado. 
* **`403 Forbidden`**: el rol autenticado no tiene permiso para ejecutar ventas de mostrador.
* **`409 Conflict`**: conflicto concurrente detectado durante la persistencia de la operación.
* **`422 Unprocessable Entity`**: violación de regla de negocio, como stock insuficiente, caja no abierta o datos operativos inconsistentes. 

#### Consideraciones operativas

* La operación debe ejecutarse como una unidad transaccional atómica.
* Si cualquier validación crítica falla, no debe persistirse parcialmente la venta ni alterarse el inventario.
* La respuesta exitosa debe contener toda la información mínima necesaria para impresión operativa inmediata en POS.

### 5.2.3 Módulo de Pedidos del Portal Web

* **Endpoint:** `POST /api/v1/ordenes` 
* **Descripción:** Registra un pedido asíncrono desde el portal web con estado inicial pendiente de despacho.
* **Autenticación requerida:** token emitido por el servicio de autenticación configurado para el canal web público. 

#### Request DTO (Entrada)

```json
{
  "telefono_contacto": "+51987654321",
  "modalidad_entrega": "RECOJO_TIENDA",
  "direccion_despacho": null,
  "items": [
    {
      "producto_id": "8f4b5c72-9a1b-4c3d-8e5f-6g7h8i9j0k1l",
      "cantidad": 5.000
    }
  ]
}
```

#### Reglas del contrato

* `telefono_contacto` es obligatorio por ser el dato mínimo crítico de comunicación definido por el PRD. 
* `modalidad_entrega` acepta los valores `RECOJO_TIENDA` o `DESPACHO_OBRA`.
* `direccion_despacho` es obligatoria cuando `modalidad_entrega` sea `DESPACHO_OBRA`. 
* La `cantidad` representa una demanda registrada del cliente y no implica reserva inmediata ni bloqueo preventivo del stock del mostrador.
* El backend asigna el estado inicial de la orden y calcula de forma centralizada su ventana de expiración operativa. 

#### Response DTO (Salida Exitosa - HTTP 201)

```json
{
  "success": true,
  "data": {
    "orden_id": "b2c3d4e5-f6g7-8h9i-0j1k-l2m3n4o5p6q7",
    "estado": "ORDEN_REGISTRADA_PENDIENTE"(se presenta como “pendiente de despacho” o “pendiente de atención”),
    "SLA_expiracion": "2026-07-06T23:24:00Z",
    "mensaje": "Pedido recibido. Sujeto a disponibilidad física en tienda durante la preparación."
  }
}
```

#### Respuestas de error relevantes

* **`400 Bad Request`**: payload inválido o inconsistente a nivel estructural.
* **`401 Unauthorized`**: token ausente, inválido o no aceptado por el backend. 
* **`422 Unprocessable Entity`**: datos de negocio inválidos, como carrito vacío o modalidad incompatible con los datos enviados.

#### Consideraciones operativas

* La creación de la orden no debe bloquear anticipadamente el stock físico destinado al mostrador.
* La orden se registra como demanda pendiente de atención y será resuelta posteriormente por el flujo operativo interno.
* El mensaje de salida debe recordar explícitamente que la disponibilidad final se confirma durante la preparación o revisión en tienda.
---

## 5.3 Definición de Casos de Uso y Transacciones ACID

La capa de aplicación orquesta la ejecución de las reglas de negocio mediante Casos de Uso (Interactores). Para garantizar que el inventario ferretero y el dinero en caja no se descalcen, todas las mutaciones críticas del sistema deben ejecutarse dentro de transacciones ACID sobre PostgreSQL, aplicando un nivel de aislamiento estricto en las operaciones sensibles a concurrencia.

### 5.3.1 Caso de Uso: Procesar Venta Mostrador (`ProcesarVentaUseCase`)

Este interactor orquesta el núcleo operativo de la terminal POS cuando se confirma una transacción directa.

* **Flujo Transaccional Obligatorio (Bloque ACID):**
  1. **Apertura de transacción:** Inicializa el bloque con un nivel de aislamiento alto para mitigar anomalías de lectura en operaciones concurrentes sobre stock fraccionado. 
  2. **Verificación de caja:** Consulta el estado actual de la caja del día. Si no existe un registro con estado `ABIERTA`, aborta inmediatamente con rollback lanzando `CajaNoAbiertaException`.
  3. **Lectura y bloqueo de stock:** Recupera los productos incluidos en el carrito y bloquea temporalmente sus filas para evitar escrituras concurrentes durante la validación.
  4. **Validación de existencias:** El dominio evalúa si la `cantidad` solicitada, con precisión de hasta 3 decimales, es menor o igual al stock real disponible. Si algún ítem rompe la invariante, aborta lanzando `StockInsuficienteException`. 
  5. **Mutación de existencias:** Decrementa las unidades físicas en el registro de inventario correspondiente.
  6. **Inserción de auditoría inmutable:** Inserta obligatoriamente un registro en `inventario_movimientos` con el delta negativo correspondiente (`cantidad_delta`), el `tipo_operacion: 'VENTA_POS'` y el ID del operario, manteniendo trazabilidad completa. 
  7. **Registro de venta y flujo de caja:** Inserta la cabecera y el detalle de la venta, e incrementa el saldo del arqueo diario con el total cobrado.
  8. **Commit transaccional:** Confirma todas las escrituras de manera atómica. Si el motor SQL detecta un conflicto de concurrencia serializable, el sistema puede reintentar la operación de forma controlada antes de responder con error al cliente. 

### 5.3.2 Caso de Uso: Sincronizar Venta Offline (`SincronizarVentaOfflineUseCase`)

Este interactor resuelve las transacciones almacenadas en la cola local IndexedDB del POS cuando la terminal recupera la conectividad de red.

* **Flujo Operacional y Control de Contingencias:** 
  1. **Apertura de transacción:** Inicializa el bloque atómico.
  2. **Validación de reconciliación:** El servidor verifica si el stock maestro aún puede cubrir el carrito offline y si la caja correspondiente sigue abierta. 
  3. **Escenario exitoso:** Si existe stock real suficiente, la venta se regulariza bajo las mismas reglas del `ProcesarVentaUseCase`, conservando la marca de tiempo original capturada por el navegador para efectos de auditoría.
  4. **Escenario de conflicto:** Si el stock físico real varió durante el periodo offline y ya no cubre el carrito, el backend aborta la regularización automática, cancela la mutación de inventario y registra la operación en estado `CONTINGENCIA_ADMINISTRATIVA`, generando una alerta para intervención manual del administrador.

### 5.3.3 Caso de Uso: Registrar Pedido Web (`RegistrarPedidoWebUseCase`)

Orquesta el registro asíncrono de las demandas de material por parte de clientes remotos.

* **Flujo Operacional:** 
  1. **Escritura simple y auditable:** Inserta la orden en la tabla de pedidos con estado `ORDEN_REGISTRADA_PENDIENTE`. En coherencia absoluta con la ADR correspondiente, esta operación no ejecuta bloqueos de stock ni inserciones en la tabla de movimientos, preservando las existencias para la fluidez del mostrador.
  2. **Inyección del SLA:** Calcula e inyecta en la base de datos el timestamp exacto de expiración en `expires_at`, sumando un intervalo estricto de 48 horas a partir de `created_at`.

---

## 5.4 Diseño del Modelo de Datos (Esquema Relacional)

El almacenamiento centralizado en PostgreSQL (Supabase) se estructura mediante un modelo relacional normalizado que asegura integridad referencial, trazabilidad operativa y rendimiento adecuado en operaciones concurrentes de POS, caja e ինտencionalmente pedidos web.

### 5.4.1 Tabla: `productos` (Catálogo e Inventario Maestro)

Almacena la información base del catálogo ferretero y las existencias físicas reales de la tienda.

* **Campos y tipos:**
  * `id`: `UUID` (PRIMARY KEY, DEFAULT `gen_random_uuid()`) 
  * `codigo_barras`: `VARCHAR(50)` (UNIQUE, NULLABLE) — para escaneo opcional.
  * `nombre`: `VARCHAR(150)` (NOT NULL) 
  * `precio_unitario`: `NUMERIC(10,2)` (NOT NULL, `CHECK (precio_unitario >= 0)`)
  * `stock_real`: `NUMERIC(10,3)` (NOT NULL, `CHECK (stock_real >= 0)`) 
  * `unidad_medida`: `VARCHAR(20)` (NOT NULL) — por ejemplo: `KG`, `UNIDAD`, `METRO`.
  * `created_at`: `TIMESTAMP WITH TIME ZONE` (DEFAULT `NOW()`) 

* **Índices sugeridos:** 
  * `codigo_barras`
  * `nombre` para búsquedas del catálogo 

### 5.4.2 Tabla: `cajas_turnos` (Control de Flujo de Caja)

Registra la apertura, balance operativo diario y cierre de la terminal física.

* **Campos y tipos:** 
  * `id`: `UUID` (PRIMARY KEY)
  * `operario_id`: `UUID` (NOT NULL) 
  * `estado`: `VARCHAR(20)` (NOT NULL, `CHECK (estado IN ('ABIERTA', 'CERRADA'))`)
  * `monto_apertura`: `NUMERIC(10,2)` (NOT NULL, `CHECK (monto_apertura >= 0)`) 
  * `monto_cierre`: `NUMERIC(10,2)` (NULLABLE, `CHECK (monto_cierre >= 0)`)
  * `apertura_at`: `TIMESTAMP WITH TIME ZONE` (DEFAULT `NOW()`)
  * `cierre_at`: `TIMESTAMP WITH TIME ZONE` (NULLABLE) 

* **Índices sugeridos:** 
  * `operario_id`
  * `estado`
  * `apertura_at` 

### 5.4.3 Tabla: `ventas` (Cabecera de Transacciones POS)

* **Campos y tipos:** 
  * `id`: `UUID` (PRIMARY KEY)
  * `caja_turno_id`: `UUID` (NOT NULL, FOREIGN KEY REFERENCES `cajas_turnos(id)`)
  * `tipo_comprobante`: `VARCHAR(30)` (NOT NULL) 
  * `medio_pago`: `VARCHAR(30)` (NOT NULL)
  * `total`: `NUMERIC(10,2)` (NOT NULL, `CHECK (total >= 0)`) 
  * `monto_pagado`: `NUMERIC(10,2)` (NOT NULL, `CHECK (monto_pagado >= 0)`)
  * `vuelto`: `NUMERIC(10,2)` (NOT NULL, `CHECK (vuelto >= 0)`)
  * `created_at`: `TIMESTAMP WITH TIME ZONE` (NOT NULL, DEFAULT `NOW()`) 

* **Notas de negocio:** 
  * `tipo_comprobante` se limita a comprobantes operativos internos.
  * `created_at` preserva la fecha original en sincronizaciones offline.

* **Índices sugeridos:** 
  * `caja_turno_id`
  * `created_at` 

### 5.4.4 Tabla: `venta_detalles` (Desglose de Ítems Vendidos)

* **Campos y tipos:** 
  * `id`: `UUID` (PRIMARY KEY)
  * `venta_id`: `UUID` (NOT NULL, FOREIGN KEY REFERENCES `ventas(id)` ON DELETE CASCADE) 
  * `producto_id`: `UUID` (NOT NULL, FOREIGN KEY REFERENCES `productos(id)`)
  * `cantidad`: `NUMERIC(10,3)` (NOT NULL, `CHECK (cantidad > 0)`) 
  * `precio_unitario_historico`: `NUMERIC(10,2)` (NOT NULL, `CHECK (precio_unitario_historico >= 0)`)

* **Índices sugeridos:** 
  * `venta_id`
  * `producto_id` 

### 5.4.5 Tabla: `inventario_movimientos` (Kárdex e Invariante de Auditoría)

Garantiza la trazabilidad matemática inalterable de cada alteración física según la ADR correspondiente.

* **Campos y tipos:** 
  * `id`: `BIGSERIAL` (PRIMARY KEY)
  * `producto_id`: `UUID` (NOT NULL, FOREIGN KEY REFERENCES `productos(id)`) 
  * `cantidad_delta`: `NUMERIC(10,3)` (NOT NULL)
  * `tipo_operacion`: `VARCHAR(40)` (NOT NULL) 
  * `justificacion`: `TEXT` (NULLABLE)
  * `created_at`: `TIMESTAMP WITH TIME ZONE` (DEFAULT `NOW()`) 

* **Notas de negocio:** 
  * Los valores negativos representan salidas de inventario por venta o despacho.
  * Los valores positivos representan ingresos o ajustes de stock.
  * La justificación es obligatoria para movimientos administrativos.

* **Índices sugeridos:** 
  * `producto_id`
  * `created_at`
  * `tipo_operacion` 

### 5.4.6 Tabla: `ordenes_web` (Cola de Pedidos Remotos)

* **Campos y tipos:** 
  * `id`: `UUID` (PRIMARY KEY)
  * `telefono_contacto`: `VARCHAR(20)` (NOT NULL)
  * `modalidad_entrega`: `VARCHAR(30)` (NOT NULL) 
  * `direccion_despacho`: `TEXT` (NULLABLE)
  * `estado`: `VARCHAR(40)` (NOT NULL) 
  * `expires_at`: `TIMESTAMP WITH TIME ZONE` (NOT NULL)
  * `created_at`: `TIMESTAMP WITH TIME ZONE` (DEFAULT `NOW()`) 

* **Notas de negocio:** 
  * `direccion_despacho` es obligatoria cuando `modalidad_entrega = 'DESPACHO_OBRA'`.
  * `estado` incluye valores como `ORDEN_REGISTRADA_PENDIENTE`, `PREPARACION_EN_CURSO`, `ORDEN_ATENDIDA`, `CONTINGENCIA_ADMINISTRATIVA` y `EXPIRADA`.
  * `expires_at` representa la ventana operativa máxima de atención del pedido.
  * Al superar `expires_at`, la orden transita automáticamente a `EXPIRADA`.

* **Índices sugeridos:**
  * `estado`
  * `expires_at`
  * `created_at` 

### 5.4.7 Tabla: `orden_detalles` (Ítems de Pedidos Web)

* **Campos y tipos:** 
  * `id`: `UUID` (PRIMARY KEY)
  * `orden_id`: `UUID` (NOT NULL, FOREIGN KEY REFERENCES `ordenes_web(id)` ON DELETE CASCADE) 
  * `producto_id`: `UUID` (NOT NULL, FOREIGN KEY REFERENCES `productos(id)`)
  * `cantidad`: `NUMERIC(10,3)` (NOT NULL, `CHECK (cantidad > 0)`) 

* **Índices sugeridos:** 
  * `orden_id`
  * `producto_id` 

---

## 5.5 Estrategia de Pruebas Unitarias y Cobertura Backend

En cumplimiento estricto con la **RNT-03**, la suite de pruebas automatizadas en Vitest actuará como un Quality Gate bloqueante en el pipeline. Las pruebas se organizarán siguiendo el desacoplamiento de capas para garantizar ejecución determinista, trazabilidad de fallos y validación prioritaria del núcleo crítico del negocio.

### 5.5.1 Principios de la Estrategia de Pruebas

* **Cobertura obligatoria del núcleo crítico:** La cobertura mínima exigida se aplicará con prioridad sobre los casos de uso y reglas de negocio asociados a ventas POS, inventario decimal, caja, pedidos web y reconciliación offline.
* **Aislamiento por capas:** Las pruebas del dominio y de aplicación deben ejecutarse sin dependencia directa de infraestructura real, red o servicios externos. 
* **Separación de responsabilidades:** Las reglas de negocio se validan con pruebas unitarias; la persistencia, concurrencia y atomicidad se validan con pruebas de integración controladas.
* **Entornos deterministas:** Ninguna prueba automatizada debe depender de datos manuales preexistentes, estados residuales ni bases compartidas con otros entornos. 

### 5.5.2 Aislamiento de Pruebas en la Capa de Aplicación

* **Uso de dobles de prueba en puertos:** Para probar los casos de uso sin depender de una conexión activa a Supabase ni de integraciones externas, se implementarán mocks, stubs o fakes sobre las interfaces definidas en `application/ports/`, como `IProductoRepository`, `IVentaRepository` o `ICajaRepository`.
* **Inyección controlada de dependencias:** Cada caso de uso deberá construirse mediante inyección explícita de sus dependencias para permitir sustitución por dobles de prueba durante la ejecución de Vitest. 
* **Pruebas de invariantes del dominio:** Se diseñarán suites específicas sin efectos de red para verificar de forma aislada:
  * el cálculo exacto de cantidades fraccionadas con precisión de hasta 3 decimales;
  * la validación de formatos monetarios y cantidades válidas;
  * el bloqueo inmediato del flujo cuando la caja no se encuentre abierta;
  * la detección de stock insuficiente antes de cualquier mutación persistente.

### 5.5.3 Pruebas de Integración y Transaccionalidad

* **Pruebas de integración sobre persistencia aislada:** Los repositorios y flujos críticos deberán validarse contra una base de datos de prueba aislada o efímera, nunca contra producción. 
* **Simulación de operaciones concurrentes:** Se ejecutarán pruebas que disparen solicitudes simultáneas sobre ventas POS y procesamiento relacionado para verificar que PostgreSQL resuelva de forma atómica, o falle de forma controlada ante conflictos de serialización.
* **Verificación de rollback transaccional:** Se diseñarán casos de prueba donde una falla intermedia obligue a revertir la operación completa, asegurando que no existan escrituras parciales en ventas, stock o caja. 
* **Verificación de auditoría obligatoria:** Se validará que toda mutación válida sobre inventario persista de forma consistente su correspondiente registro en `inventario_movimientos`. Si la escritura de auditoría falla, la transacción completa debe revertirse.

### 5.5.4 Criterios de Aceptación de la Suite Backend

* **Cobertura mínima bloqueante:** La suite no podrá aprobar si el umbral de cobertura cae por debajo del valor definido por la RNT-03. 
* **Sin dependencias de producción:** Ninguna prueba automatizada debe conectarse a servicios o datos del entorno productivo.
* **Pruebas repetibles:** La misma suite debe producir resultados consistentes al ejecutarse múltiples veces en local y en CI. 
* **Foco en regresión del núcleo:** Toda corrección sobre ventas, caja, stock, órdenes o sincronización offline debe incorporar o actualizar pruebas automatizadas asociadas.

---

### Relaciones cruzadas

| Documento    | Relación                                                                                             |
|--------------|------------------------------------------------------------------------------------------------------|
| DOC-1-PRD    | Los datos que el sistema debe producir nacen del problema y el alcance definidos en el PRD.        |
| DOC-2-TRD    | La arquitectura por capas y las RNT del TRD determinan la estructura del backend.                  |
| DOC-3-UI/UX  | La interfaz consume casos de uso y DTO definidos en el backend.                                     |
| DOC-4-AppFlow| Cada flujo del AppFlow se implementa mediante casos de uso y operaciones del backend.              |
| DOC-6-Plan   | El plan usa la tabla de correspondencia del backend como criterio de terminado de la Fase 2.       |
| DOC-7-Ejecucion | La ejecución exige que la lógica crítica viva en el backend y se valide mediante pruebas y pipeline. |

---

### Señales de que el Backend Design no está cerrado

- La estructura de directorios permite que un caso de uso dependa directamente de una librería HTTP o del cliente concreto de persistencia.
- Los Request DTOs no especifican enumerados estrictos para campos críticos como tipos de comprobante o medios de pago.
- Las tablas del esquema relacional no incluyen restricciones `CHECK` para evitar valores monetarios o de stock negativos directamente en el motor.
- La estrategia de pruebas no diferencia entre pruebas unitarias aisladas y pruebas de integración con persistencia controlada.
- Existen flujos críticos sin cobertura automatizada sobre rollback, concurrencia o auditoría de inventario.

---

### Criterio de cierre y aprobación

El DOC-5 está aprobado cuando el orquestador puede responder con certeza:

1. ¿Cómo se estructuran las 4 capas de Clean Architecture en el árbol de directorios y qué dirección toman las dependencias?
2. ¿Qué campos componen el Request y Response JSON exacto para el cobro en mostrador y qué errores HTTP semánticos devuelve?
3. ¿Qué pasos lógicos sigue el interactor de venta física para validar la caja, bloquear las filas de stock y registrar la auditoría de forma atómica?
4. ¿Qué tipo de dato, restricciones y relaciones posee la tabla inmutable de movimientos para asegurar el kárdex del local?
5. ¿Qué estrategia de inyección se utilizará en Vitest para probar la lógica del negocio de forma aislada de la infraestructura?

Si existen controladores que inyecten lógica directamente en la persistencia sin pasar por un caso de uso del dominio, el documento permanece abierto. No se inicia el DOC-6 hasta tener las cinco respuestas aprobadas.

    estado: aprobado
    habilita: DOC-6-Plan
