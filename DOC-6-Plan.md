## §6 DOC-6 — Plan de Implementación

### Propósito

Convierte todo lo definido en los documentos
anteriores en una secuencia de construcción
concreta, ordenada y terminable. No es una
lista de tareas — es una declaración de orden
y criterio que garantiza que cada sesión
de trabajo produce algo verificable y que
el proyecto no muere por parálisis o por
scope sin límite.

> Pregunta que responde:
> ¿En qué orden se construye, qué es el MVP
> mínimo real y cómo sé que cada fase
> está terminada?

---

### Metadatos que debe llevar

    ---
    version: 0.1.0
    estado: abierto
    doc: DOC-6-Plan
    titulo: Plan de Implementación
    autor: Crhistian Flores Marquina
    fecha: 2026-07-06
    depende-de: DOC-5-Backend
    habilita: DOC-7Ejecucion
    aprobado: true
    ---

---

### Cómo se inicia

El DOC-6-Plan se inicia cuando el DOC-5-Backend está aprobado.
El punto de entrada es la correspondencia entre entidades, operaciones y estados definida en el DOC-5.
Esa correspondencia define qué debe construirse. El DOC-6-Plan define en qué orden construirlo.

El criterio de orden no es la preferencia del orquestador ni la facilidad técnica. Es la dependencia entre componentes y el valor que cada fase entrega al usuario.

La pregunta correcta en cada fase es:
¿qué puede funcionar de manera independiente y verificable al terminar esta fase?
Si la respuesta es nada, la fase está mal dividida.

---

### Secciones obligatorias

## 6.1 Estrategia de Construcción e Hitos del MVP

La construcción de FerreKusi adopta un enfoque incremental y orientado a mitigar riesgos técnicos tempranos. No se priorizarán componentes ornamentales ni mejoras secundarias hasta que el núcleo transaccional, el control de inventario decimal y la resiliencia offline se encuentren validados mediante pruebas automatizadas y criterios técnicos verificables.

### 6.1.1 Principios de Ejecución del Plan

* **Persistencia y reglas críticas primero:** Antes de consolidar flujos completos de interfaz, se deben desplegar las migraciones de base de datos con restricciones, relaciones e índices que permitan pruebas tempranas de integridad y concurrencia.
* **Construcción desacoplada por contratos:** El frontend y el backend podrán avanzar en paralelo únicamente sobre contratos DTO, estados y respuestas previamente definidos en el DOC-5, utilizando mocks controlados en el cliente mientras se completa el servidor.
* **Validación continua del núcleo:** Ningún incremento se considerará terminado si no demuestra estabilidad funcional en ventas, inventario, caja u órdenes mediante pruebas automatizadas.
* **Quality Gate bloqueante:** Ningún incremento de código se considerará `Done` si no alcanza el umbral mínimo de cobertura definido por la RNT-03 y supera los controles de análisis estático y seguridad del pipeline en Jenkins.

### 6.1.2 Cronograma de Hitos Primarios (Roadmap)

El desarrollo se estructurará en 4 sprints con entregables técnicos verificables y ordenados por criticidad operativa.

El MVP operativo mínimo se considera alcanzado al completar los hitos 1 y 2, ya que en ese punto el negocio dispone de base de datos validada, ventas POS atómicas, control de caja inicial y resiliencia offline básica.

#### Hito 1 — Core de Datos e Infraestructura Base (Sprint 1)

* **Enfoque:** Configuración del repositorio central, pipeline de validación continua, migraciones y validaciones de esquema en la base de datos central, y carga inicial del catálogo base con soporte para precisión `NUMERIC(10,3)`.
* **Entregable:** Base de datos operativa, versionada y validada por pipeline, con restricciones, índices esenciales y datos mínimos de catálogo para pruebas.
* **Criterio de aceptación:** Migraciones ejecutables de extremo a extremo, restricciones `CHECK` activas, pipeline verde y entorno base listo para pruebas de integración.

#### Hito 2 — Núcleo Transaccional del Mostrador y Mecanismo Offline (Sprint 2)

* **Enfoque:** Implementación en backend del `ProcesarVentaUseCase`, validación de caja abierta, persistencia atómica de ventas, doble escritura de auditoría e incorporación en el POS del mecanismo local de persistencia para contingencia offline.
* **Entregable:** Terminal POS capaz de capturar productos, operar por teclado, procesar ventas síncronas y registrar operaciones pendientes de sincronización sin bloquear la atención.
* **Criterio de aceptación:** Venta POS validada de punta a punta, rollback probado ante stock insuficiente o caja cerrada, y persistencia offline confirmada ante caída controlada de red.

#### Hito 3 — Portal Web, Flujos Asíncronos y SLA Operativo (Sprint 3)

* **Enfoque:** Desarrollo del portal web para clientes, implementación del `RegistrarPedidoWebUseCase`, registro de órdenes sin reserva preventiva de stock, cálculo del SLA de 48 horas y visualización de la cola operativa de pedidos web en el entorno interno de tienda.
* **Entregable:** Portal web funcional para registro de pedidos remotos y flujo interno capaz de recibir, listar y revisar órdenes pendientes.
* **Criterio de aceptación:** Registro exitoso de pedidos desde móvil, generación correcta de estados iniciales y expiración operativa calculada por backend.

#### Hito 4 — Cierre de Caja, Ajustes Administrativos y Endurecimiento Final (Sprint 4)

* **Enfoque:** Implementación de apertura y cierre de caja, arqueo diario, ajustes manuales de stock con justificación obligatoria, reconciliación de contingencias y ejecución de pruebas integrales de concurrencia, auditoría y calidad.
* **Entregable:** MVP completo de FerreKusi, con control operativo de caja, trazabilidad de inventario, endurecimiento de calidad y preparación para despliegue.
* **Criterio de aceptación:** Flujo de caja funcional, ajustes auditables, pruebas críticas aprobadas, cobertura conforme al umbral exigido y pipeline final en estado satisfactorio.
---
## 6.2 Matriz de Riesgos Técnicos y Mitigación Operativa

Para asegurar que los plazos de los sprints se cumplan sin comprometer la calidad de la arquitectura ni la operación real del negocio, se identifican los siguientes riesgos técnicos críticos y sus mecanismos de mitigación preventiva.

| Riesgo Técnico Identificado | Impacto en el MVP | Estrategia de Mitigación Preventiva |
| :--- | :--- | :--- |
| **Conflictos de concurrencia y serialización** | Alto (ventas rechazadas, reintentos fallidos o demoras operativas en mostrador ante operaciones simultáneas sobre stock). | Diseñar transacciones cortas, mantener un orden consistente de acceso a registros críticos, aplicar reintentos controlados ante conflictos de serialización y derivar a contingencia administrativa cuando la regularización automática no sea segura. |
| **Pérdida o inconsistencia de la cola offline local** | Crítico (riesgo de pérdida operativa durante cortes prolongados de red). | Diseñar una cola local inmutable y versionada en IndexedDB, con validación estructural del payload, marca de estado por transacción y verificación previa a la sincronización con backend. |
| **Mutación de stock sin trazabilidad auditable** | Crítico (descalce entre stock real y kárdex histórico). | Restringir toda modificación de inventario a través de casos de uso transaccionales controlados, exigiendo la persistencia simultánea del movimiento correspondiente en `inventario_movimientos` dentro de la misma operación atómica. |
| **Degradación del rendimiento en la PC del mostrador** | Medio (lentitud o congelamiento del POS en hardware de bajos recursos). | Limitar el renderizado simultáneo del catálogo, optimizar el buscador predictivo para resultados acotados, evitar cálculos innecesarios en tiempo real y reducir al mínimo la carga visual y reactiva de la interfaz. |

### 6.2.1 Protocolo de Contingencia para Sincronización Offline Extensa

En caso de que el mostrador físico opere en estado `Offline Parcial` durante periodos prolongados (por ejemplo, más de 4 horas) y la cola local acumule un volumen elevado de transacciones pendientes, el sistema activará el siguiente comportamiento de protección:

* **Congelamiento de refresco no crítico:** La terminal POS suspenderá la actualización remota de catálogo y otros datos no esenciales, operando temporalmente con la última réplica local disponible para reducir consumo de recursos.
* **Persistencia priorizada de ventas:** La interfaz continuará privilegiando el registro seguro de ventas locales pendientes por encima de cualquier sincronización secundaria.
* **Sincronización por lotes controlados:** Cuando la conectividad se restablezca, la cola offline se enviará en lotes pequeños y orden cronológico, evitando ráfagas masivas de escritura sobre el backend.
* **Reconciliación con control de errores:** Cada lote se procesará bajo el caso de uso de sincronización offline. Si una transacción presenta conflicto de stock o inconsistencia de caja, deberá separarse del lote y derivarse a contingencia sin bloquear el resto de operaciones válidas.
* **Trazabilidad de recuperación:** El sistema deberá conservar evidencia del volumen sincronizado, pendientes restantes y operaciones desviadas a revisión administrativa.

## 6.3 Criterios de Aceptación Globales y Control de Cierre

El Plan de Desarrollo se considera la hoja de ruta definitiva cuando se encuentra alineado con las restricciones del TRD, con la secuencia de construcción del MVP y con la disponibilidad operativa del entorno real de ejecución.

El plan no se considera terminado si el núcleo transaccional no está validado antes de habilitar el portal web como componente principal de operación.

---

### Relaciones cruzadas

| Documento    | Relación                                                                                                              |
|--------------|-----------------------------------------------------------------------------------------------------------------------|
| DOC-1-PRD    | Los criterios de éxito del PRD son el criterio de aceptación de la Fase 3 del plan.                                  |
| DOC-2-TRD    | El stack elegido en el TRD determina los pasos de la estrategia de despliegue.                                       |
| DOC-4-AppFlow| Los flujos críticos del AppFlow son el criterio de terminado de la Fase 1.                                          |
| DOC-5-Backend| La tabla de correspondencia del DOC-5 es el criterio de terminado de la Fase 2.                                     |
| DOC-7-Ejecucion | El DOC-7 traduce el plan en una guía de ejecución, calidad, automatización y seguridad mínima para la construcción asistida. |

---

### Señales de que el Plan de Desarrollo no está cerrado

- Se planifican desarrollos de interfaz visual complejos o módulos de reporte avanzados antes de validar el núcleo de persistencia transaccional.
- El cronograma asume conectividad e infraestructura óptimas de red, sin holguras para probar fallas controladas, contingencias o sincronización offline.
- Los criterios de aceptación de los hitos se definen de manera ambigua o subjetiva en lugar de usar métricas técnicas, pruebas automatizadas o evidencias de pipeline.
- No se detallan protocolos de contingencia ante escenarios de alta acumulación de datos en la memoria local del navegador.
- El plan no exige validación mínima de cobertura, análisis estático y calidad de integración antes de considerar un hito como terminado.

### Criterio de cierre y aprobación

El DOC-6 está aprobado cuando el orquestador puede responder con certeza:

1. ¿Cuáles son los 4 frentes de desarrollo estructurados cronológicamente y qué entregable técnico genera el primero?
2. ¿Cómo avanza el equipo en paralelo para construir frontend y backend sin bloquearse por falta de contratos definidos?
3. ¿Qué prueba o evidencia valida el hito de resiliencia offline antes de pasar a la integración del portal web?
4. ¿Qué acciones ejecuta el protocolo de contingencia cuando la cola local offline experimenta una sincronización masiva y prolongada?
5. ¿Qué controles del pipeline en Jenkins actúan como barrera bloqueante automática para impedir la integración de código que viole los umbrales establecidos?

Adicionalmente, el plan solo se considera cerrado si:
- el pipeline de Jenkins se ejecuta en verde,
- la cobertura mínima de pruebas queda dentro del umbral definido,
- no existen hallazgos críticos en análisis estático de seguridad,
- y el núcleo transaccional del MVP queda validado antes de habilitar el despliegue del portal web como componente principal.

Si el roadmap se gestiona como una lista informal de tareas sin controles de calidad automatizados ni mitigaciones frente a fallas concurrentes, el documento permanece abierto. No se habilita el DOC-7 hasta tener las respuestas aprobadas y verificables.

    estado: aprobado
    habilita: DOC-7-Ejecucion
