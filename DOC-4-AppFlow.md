# §4 DOC-4 — AppFlow

### Propósito

Mapea cada pantalla, cada decisión y cada camino
posible dentro de la aplicación. No describe cómo
se ve el sistema — describe cómo se mueve.
Es el documento donde aparecen todos los caminos
que el diseño no dibujó y que el código
tendrá que resolver de todas formas.

> Pregunta que responde:
> ¿Por dónde camina el usuario y qué ocurre
> en cada paso posible?

---

### Metadatos que debe llevar

    ---
    version: 0.1.0
    estado: abierto
    doc: DOC-4-AppFlow
    titulo: AppFlow
    autor: Crhistian Flores Marquina
    fecha: 2026-07-06
    depende-de: DOC-3-UI/UX
    habilita: DOC-5-Backend
    aprobado: true
    ---

---

### Cómo se inicia

El DOC-4-AppFlow se inicia cuando el DOC-3-UI/UX está aprobado.  
El punto de entrada es el inventario de pantallas definido en el §3.3 del diseño UI/UX, tomado como base de trazabilidad funcional para descubrir estados, transiciones, validaciones y caminos alternativos.

El AppFlow no agrega pantallas por creatividad ni redefine la experiencia visual.  
Su función es identificar, a partir de cada pantalla ya aprobada, qué ocurre antes de entrar, qué condiciones habilitan la transición, qué excepciones pueden desviarla y qué estado adquiere el sistema al salir.

Aplicada de forma sistemática, esta lectura convierte el inventario visual en un mapa operativo verificable, evitando que decisiones críticas de flujo queden implícitas, se resuelvan tarde en desarrollo o se transformen en bugs de comportamiento.

---

### Secciones obligatorias

## 4.1 Estructura de Flujos y Estados Globales

El comportamiento dinámico de FerreKusi se modela mediante flujos de aplicación explícitos que coordinan las operaciones del mostrador físico, el portal web y la persistencia centralizada. El estado global del sistema debe asegurar consistencia operativa, tolerancia a fallas de red y separación clara entre ventas directas en POS y pedidos diferidos registrados desde el canal web.

### 4.1.1 Ciclo de Estados de una Venta en Mostrador (POS)

El flujo de una venta directa en la terminal POS transita por los siguientes estados lógicos:

1. **`Venta_Iniciada`**  
   Estado inicial por defecto. La interfaz limpia el contexto anterior, restablece el carrito y asigna el foco al buscador predictivo.

2. **`Captura_Items`**  
   El operario añade productos desde el buscador o ajusta cantidades dentro del carrito. El sistema recalcula subtotales y totales en tiempo real, preservando precisión decimal de hasta 3 posiciones para unidades fraccionadas.

3. **`Validación_Previa`**  
   Antes del cobro, el sistema valida reglas bloqueantes: caja abierta, carrito no vacío, cantidades válidas, stock suficiente y datos mínimos del comprobante interno según corresponda.

4. **`Configuración_Cobro`**  
   El operario define el tipo de comprobante operativo permitido y el medio de pago. El sistema actualiza el total, vuelto o saldo aplicable según el contexto de cobro.

5. **`Procesamiento_Online`**  
   Si existe conectividad disponible, la venta se envía al backend para validación y persistencia transaccional.

6. **`Registro_Offline_Pendiente`**  
   Si ocurre una falla de red o timeout recuperable, la venta se registra localmente en la cola offline del POS y queda pendiente de sincronización posterior, sin bloquear la continuidad operativa del mostrador.

7. **`Venta_Offline_Pendiente`**  
   Estado alcanzado cuando la venta fue aceptada localmente por la terminal y almacenada de forma segura en la cola offline (`IndexedDB`), quedando pendiente de sincronización posterior con el backend. En este estado la operación no debe considerarse aún persistida en la base de datos central.

8. **`Venta_Persistida`**  
   Estado alcanzado cuando el backend acepta la venta, ejecuta la transacción ACID correspondiente y confirma la persistencia centralizada de la operación, incluyendo su impacto en stock, caja y auditoría.
   
9. **`Post_Venta`**  
   La interfaz desbloquea la operación, emite el comprobante interno correspondiente y restablece el sistema a `Venta_Iniciada`.

10. **`Error_Bloqueante`**  
   Estado de excepción para validaciones definitivas no recuperables en el flujo inmediato, como inconsistencia crítica, datos inválidos o rechazo de negocio que impida continuar.

### 4.1.2 Ciclo de Estados de un Pedido en el Portal Web

Los pedidos registrados por clientes externos siguen un flujo asíncrono controlado por backend para evitar descalces entre la demanda remota y la atención inmediata en mostrador:

1. **`Carrito_Web_Activo`**  
   El cliente agrega productos al carrito visualizando disponibilidad referencial y mensajes preventivos sobre stock estimado.

2. **`Checkout_En_Progreso`**  
   El cliente completa el formulario mínimo requerido, incluyendo teléfono de contacto, modalidad de entrega y dirección cuando corresponda.

3. **`Orden_Registrada_Pendiente`**  
   La orden se persiste en backend con estado pendiente de atención, sin bloquear preventivamente el stock del mostrador.

4. **`En_Revision_Operativa`**  
   El personal de tienda visualiza la orden entrante y evalúa disponibilidad real para preparación o atención.

5. **`Preparacion_En_Curso`**  
   La tienda inicia la recolección física de los materiales requeridos.

6. **`Orden_Atendida`**  
   La orden fue procesada satisfactoriamente, convertida en atención efectiva y resuelta operativamente por tienda.

7. **`Contingencia_Administrativa`**  
   La orden no puede resolverse normalmente por falta de stock real, inconsistencia operativa u otra causa que requiera intervención manual del administrador.

8. **`Expirada`**  
   Si la orden supera la ventana operativa máxima definida por backend sin atención efectiva, el sistema la marca como expirada y la excluye de la cola activa de trabajo. En la versión actual del sistema, dicha ventana corresponde a **48 horas**, calculadas desde `created_at` y persistidas mediante el campo `expires_at`.

## 4.2 Diagramas de Flujo Procedimentales (Caminos Felices y Excepciones)

Los siguientes flujos describen la secuencia de operaciones e interacciones entre la interfaz, la lógica de aplicación y la persistencia, desde que se gatilla un evento en pantalla hasta que el sistema confirma o difiere la operación.

### 4.2.1 Flujo 01 — Venta Directa en Mostrador POS (Camino Feliz Online)

Este flujo representa la venta estándar cuando la terminal POS cuenta con conectividad estable y el stock está disponible.

```text
[Terminal POS] -> Inicia venta -> Captura ítems -> Valida pago y stock -> Envía venta al backend -> Venta_Persistida -> Imprime ticket -> Reinicia estado
```

1. El operario inicia una nueva venta desde el POS.
2. El sistema captura productos y cantidades decimales desde el carrito.
3. La interfaz valida las reglas mínimas de venta antes de procesar.
4. La venta se envía al backend para persistencia centralizada.
5. Si la operación es aceptada, el sistema confirma la venta y genera el comprobante interno.
6. La interfaz retorna al estado inicial lista para una nueva atención.

### 4.2.2 Flujo 02 — Venta Directa en Mostrador POS (Desvío Offline Parcial)

Este flujo se activa cuando la terminal detecta una caída temporal de conectividad durante el procesamiento de la venta.

```text
[Terminal POS] -> Intenta enviar venta -> Detecta error de red -> Procesamiento_Offline -> Venta_Offline_Pendiente -> Actualiza indicador visual -> Retorna al estado inicial
```

1. El operario ejecuta el cobro desde el POS.
2. El sistema intenta enviar la venta al backend.
3. Si ocurre un error de red recuperable, la operación se guarda localmente en la cola offline.
4. La interfaz marca la venta como pendiente de sincronización.
5. El contador visual de pendientes se incrementa.
6. El POS permite continuar atendiendo sin bloquear el mostrador.

### 4.2.3 Flujo 03 — Procesamiento de Pedido Web y Excepción Concurrente

Este flujo inicia cuando el operario revisa una orden registrada desde el portal web público. La verificación de disponibilidad real ocurre en tienda y no implica una resolución automática del stock por parte del operario, sino una decisión operativa de continuar o derivar el caso.

```text
[POS] -> Abre cola web -> Revisa orden -> Verifica stock real -> Prepara pedido o marca conflicto -> Deriva a contingencia administrativa
```

1. El operario abre la cola de órdenes web pendientes.
2. El sistema muestra la orden registrada para revisión operativa.
3. El operario contrasta la demanda solicitada contra la disponibilidad física real en tienda.
4. Si existe disponibilidad suficiente, la orden avanza a `Preparacion_En_Curso` y continúa su atención normal.
5. Si la disponibilidad real es insuficiente, el operario no modifica manualmente el stock ni fuerza una resolución local de la orden.
6. En dicho caso, el operario marca la orden como conflictiva y el sistema la transiciona a `Contingencia_Administrativa`.
7. La orden sale de la cola activa de preparación y queda pendiente de resolución administrativa posterior.

### 4.2.4 Flujo 04 — Expiración de Pedido Web

Este flujo modela la caducidad de una orden que no fue atendida dentro del plazo operativo definido.

```text
[Orden pendiente] -> Supera `expires_at` (48h desde `created_at`) -> Cambia a `Expirada` -> Sale de la cola activa -> Requiere nuevo pedido
```

1. La orden permanece pendiente sin atención efectiva.
2. El backend calcula desde su creación una ventana máxima de atención de **48 horas** y persiste ese valor en `expires_at`.
3. Al superarse dicho umbral sin atención operativa, la orden cambia al estado `Expirada`.
4. La orden se excluye automáticamente de la cola de trabajo activa.
5. El cliente debe registrar un nuevo pedido si aún desea continuar la compra.

---

## 4.3 Matriz de Control de Errores y Validaciones Críticas

Para asegurar la robustez de los flujos, el sistema interceptará las excepciones operativas en la capa correspondiente, evitando que estados inconsistentes lleguen a la persistencia o queden visibles como operaciones válidas para el usuario.

| Evento de Falla / Excepción                              | Capa de Intercepción           | Comportamiento del Sistema y Respuesta                                                                                                                                                                                                                                          |
| :------------------------------------------------------- | :----------------------------- | :------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| **Caja no abierta antes del cobro**                      | Dominio / Aplicación           | El sistema bloquea la venta, muestra una advertencia operativa y obliga a registrar la apertura válida antes de continuar.                                                                                                                                                      |
| **Stock decimal insuficiente**                           | Dominio / Aplicación           | El backend rechaza la transacción con `HTTP 422 Unprocessable Entity`. El POS detiene el flujo y muestra una alerta visual sin afectar la base de datos.                                                                                                                        |
| **Error de red / Timeout en POS**                        | Infraestructura (Frontend)     | El Service Worker intercepta el error de red, desvía la transacción a `Procesamiento_Offline`, la persiste en IndexedDB bajo el estado `Venta_Offline_Pendiente`, incrementa el contador visual de pendientes y permite continuar la venta.                                     |
| **Conflicto concurrente de persistencia**                | Infraestructura / Aplicación   | El sistema responde con `HTTP 409 Conflict` y requiere reintento controlado o revisión de la operación afectada.                                                                                                                                                                |
| **Orden web expirada (ventana operativa backend: 48h)**  | Aplicación                     | Un proceso de fondo evalúa las órdenes pendientes contra el campo `expires_at`; si la orden supera la ventana de 48 horas definida por backend sin atención efectiva, cambia su estado a `Expirada` y la excluye de la cola activa de atención.                                 |
| **Inconsistencia crítica post-offline**                  | Aplicación / Reconciliación    | Al sincronizar, si el stock real ya cambió, el backend aborta la mutación automática, cambia el estado a `Contingencia_Administrativa` y genera la alerta correspondiente en el panel.                                                                                          |
| **Falta de stock real durante preparación de orden web** | Aplicación / Operación interna | El operario no resuelve manualmente la discrepancia ni ajusta existencias desde la cola de pedidos. El sistema obliga a marcar la orden como conflictiva, la transiciona a `Contingencia_Administrativa` y la retira de la cola activa de preparación hasta revisión posterior. |

---

### Relaciones cruzadas


| Documento    | Relación                                                                                              |
|--------------|-------------------------------------------------------------------------------------------------------|
| DOC-1-PRD    | Las funcionalidades MUST del PRD se convierten en flujos y pantallas obligatorias en el AppFlow.     |
| DOC-2-TRD    | Los flujos deben respetar la arquitectura y los contratos definidos en el TRD.                       |
| DOC-3-UI/UX  | El AppFlow implementa los principios de interfaz y experiencia definidos en el DOC-3.               |
| DOC-5-Backend| Cada flujo se apoya en casos de uso y entidades descritos en el DOC-5-Backend.                       |
| DOC-6-Plan   | El plan usa el AppFlow como criterio de terminado de la fase de flujos críticos.                     |
| DOC-7-Ejecucion | DOC-7 exige que todos los flujos críticos del AppFlow sean ejecutables y verificables en producción. |

---

### Señales de que el AppFlow no está cerrado

- Existen estados en el ciclo de venta que permiten que un operario cobre sin que se verifique previamente la apertura de caja.
- Los diagramas procedimentales no detallan qué componente físico (IndexedDB, Backend, Service Worker) se hace cargo del dato durante un desvío.
- El flujo de excepciones concurrentes web/POS asume una resolución automática de stock en lugar de derivar a contingencia administrativa.
- No se definen los códigos de estado o respuestas HTTP esperadas ante fallos lógicos en los flujos del servidor.

---

### Criterio de cierre y aprobación

El DOC-4 está aprobado cuando el orquestador puede responder con certeza:

1. ¿Cuáles son los 10 estados exactos por los que transita una venta en el mostrador POS y qué valida el sistema antes del cobro?
2. ¿Qué componente intercepta el fallo de red en la tienda y bajo qué estado exacto se indexa el JSON en el navegador?
3. ¿Cómo interactúan espacialmente el flujo del despacho web y la venta POS para evitar el interbloqueo (*deadlock*) en la base de datos?
4. ¿Qué estado adquiere un pedido web que supera las 48 horas de inactividad y cómo impacta eso la cola visible del operario?
5. ¿Qué código HTTP y qué comportamiento visual se activa cuando el backend rechaza una venta por stock insuficiente?

Si el flujo de datos depende de supuestos de red "siempre online" o se obvian los rollbacks ante errores concurrentes, el documento permanece abierto. No se habilita el DOC-5-Backend hasta tener las cinco respuestas aprobadas.



    estado: aprobado
    habilita: DOC-5-Backend
