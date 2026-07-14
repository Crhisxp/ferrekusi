# §2 DOC-2 — TRD (Technical Requirements Document)

### Propósito

Traduce cada decisión del PRD al lenguaje técnico.
No elige tecnología por preferencia — la justifica
desde el problema, el usuario y las restricciones
que el PRD definió. Es el documento que convierte
criterio de negocio en criterio técnico.

> Pregunta que responde:
> ¿Cómo se construye, con qué herramientas
> y bajo qué restricciones no negociables?

---

### Metadatos que debe llevar

    ---
    version: 0.1.6
    estado: abierto
    doc: DOC-2-TRD
    titulo: Technical Requirements Document
    autor: Crhistian Emanuel Flores Marquina
    fecha: 2026-07-02
    depende-de: DOC-1-PRD
    habilita: DOC-3-UI/UX
    aprobado: true
    ---

---

### Cómo se inicia

El TRD se inicia únicamente cuando el DOC-1-PRD
está en estado aprobado. El punto de entrada
es la lectura crítica del PRD buscando responder:

- ¿Qué restricciones técnicas impone el contexto
  del usuario — dispositivo, conectividad, nivel técnico?
- ¿Qué volumen de datos y operaciones implica
  el alcance MUST del PRD?
- ¿Qué decisiones técnicas son consecuencia directa
  del problema y cuáles son preferencias sin respaldo?

Si una decisión técnica no puede trazarse hasta
el PRD, no tiene lugar en el TRD todavía.

---

## 2.1 Stack Tecnológico y Herramientas con Justificación

La selección tecnológica para FerreKusi responde a restricciones operativas del mostrador (hardware de gama baja y conectividad intermitente), la necesidad de una experiencia móvil ligera para clientes externos, la exigencia de mantener la lógica transaccional centralizada y auditable, y los umbrales obligatorios de calidad y seguridad definidos en el PRD.

### 2.1.1 Capa Cliente (Frontend Híbrido)

* **Tecnología POS interno:** React (SPA) + Vite + TypeScript + Tailwind CSS.
* **Tecnología Portal web público:** React (SPA responsiva) compartiendo toolchain (Vite + TypeScript + Tailwind), optimizada para cargas estáticas desde CDN y layouts móviles ligeros.
* **Justificación:** la arquitectura SPA con Vite minimiza la complejidad de infraestructura y reduce la sobrecarga en entornos de memoria limitada; la entrega estática desde CDN reduce latencia y consumo de datos para el alcance MVP; TypeScript asegura contratos de tipado que ayudan a evitar errores en la manipulación de stock decimal; Tailwind facilita componentes compactos y reutilizables con bajo impacto en el peso final.
* **Nota operativa obligatoria:** el frontend POS incluirá mecanismos de degradación operativa (cola local indexada, validaciones preliminares y UI no bloqueante) para garantizar continuidad de atención en caso de microcortes de red; la aplicación debe poder iniciar y mantener operaciones básicas sin dependencia inmediata de la red en el día a día.

### 2.1.2 Capa Servidor (Backend Estructurado)

* **Tecnología:** Node.js + TypeScript, organizado bajo Clean Architecture (capas de dominio, aplicación e infraestructura).
* **Justificación:** La lógica crítica (reglas de stock decimal, orquestación atómica de ventas, conciliación de caja) debe permanecer centralizada y desacoplada de detalles de persistencia e interfaces, permitiendo pruebas unitarias aisladas, SAST efectivo y trazabilidad humana y automatizada.

### 2.1.3 Capa de Persistencia y Base de Datos

* **Tecnología:** PostgreSQL gestionado mediante Supabase.
* **Justificación:**  Las operaciones financieras y de inventario fraccionado requieren garantías ACID y tipos numéricos exactos (NUMERIC/DECIMAL) para evitar desviaciones por redondeo; Supabase provee PostgreSQL gestionado y servicios complementarios (auth) mientras el acceso a la base de datos queda mediado exclusivamente por el backend para evitar exposición directa en cliente público.
* **Directriz de seguridad de datos:** Las tablas sensibles en Supabase deberán protegerse mediante políticas RLS por rol, de forma que todo acceso a datos administrativos se realice desde el backend autenticado, nunca desde clientes públicos.

### 2.1.4 Marco de Testing y Calidad

* **Tecnología:** Vitest para pruebas unitarias, de integración y generación de reportes de cobertura.
* **Justificación:** Vitest es nativo del ecosistema Vite, reduce la latencia de ejecución en desarrollo y permite unificar pipelines de pruebas para dominio, casos de uso y componentes; los reportes automatizados servirán al pipeline para verificar el umbral de cobertura bloqueante.

### 2.1.5 Componente de Seguridad y Análisis Estático

* **Tecnología:** SonarQube, Semgrep, Trivy, OWASP Dependency-Check, orquestadas desde Jenkins.
* **Justificación:** Estas herramientas ejecutadas en CI detectan vulnerabilidades de código, patrones inseguros y dependencias con fallas conocidas antes de construir artefactos, cumpliendo el requisito del PRD de un quality gate de seguridad rígido.

### 2.1.6 Despliegue de Infraestructura Mínima

* **Infraestructura:** Frontends (POS y Portal) desplegados como artefactos estáticos en Vercel (CDN), backend en contenedor Node-Alpine desplegado en el entorno de staging/producción correspondiente, persistencia y auth en Supabase.
* **Justificación:** Separación clara de responsabilidades — entrega rápida y distribuida de IU, backend como perímetro seguro y Supabase para persistencia gestionada — minimizando coste operativo y complejidad para el MVP.
* **Aclaración de resiliencia:** Aunque los frontends se sirven desde CDN, el POS debe diseñarse para funcionar con capacidades offline parciales (cola local, sincronización diferida), de modo que la dependencia de la red no impida la continuidad operativa en tienda.

### 2.1.7 Decisiones de Descarte en esta Fase

* **Rechazadas:** Ejecutar lógica crítica directamente desde el frontend hacia servicios gestionados (p. ej. acceso directo a Supabase desde UI para reglas transaccionales), adoptar SSR (Next.js) para este MVP, o relajar el enforcement de cobertura de pruebas.
* **Justificación:**  Rechazar estas decisiones preserva la seguridad, la consistencia de reglas de negocio y la simplicidad operativa necesaria para alcanzar las métricas del PRD.

### 2.1.8 Conclusión Técnica del Tramo

El stack satisface los ejes rectores del proyecto: ligereza operativa, separación de responsabilidades, auditabilidad y enforcement automatizado de calidad y seguridad.

#### Mapeo de Requerimientos Obligatorios a Componentes Testeables

| Requerimiento PRD                  | Componente Técnico Principal                                   | Tipo de Prueba Obligatoria                    |
| ---------------------------------- | -------------------------------------------------------------- | --------------------------------------------- |
| Buscador predictivo POS            | Módulo de búsqueda local + API                                 | Unitaria + integración                        |
| Control de inventario fraccionado  | Servicio de reglas de stock (`Domain`)                         | Unitaria crítica                              |
| Carrito de ventas y flujo atómico  | Orquestador de venta (caso de uso) + repositorio transaccional | Integración crítica                           |
| Módulo de arqueo diario            | Servicio de conciliación y reporte                             | Unitaria crítica + integración                |
| Catálogo y registro de pedidos web | Controlador de órdenes + bandeja backend                       | Integración crítica + componente              |
| Cobertura ≥ 95%                | Vitest + reportes                                              | Validación automatizada de cobertura          |
| Integración DevSecOps              | Jenkins + SonarQube/Semgrep/Trivy                              | Análisis estático de seguridad y dependencias |

#### Cierre de la Sección 2.1

El núcleo lógico transaccional de FerreKusi se protegerá mediante una suite automatizada en Vitest con un objetivo de cobertura innegociable $\ge$ 95% de cobertura, implementando un servidor en Node.js desacoplado para posibilitar las auditorías de seguridad en Jenkins sin sobrecargar la PC de mostrador.

## 2.2 Arquitectura base del sistema y Estrategia de Pruebas

FerreKusi adopta una arquitectura por capas (Clean Architecture) que aísla reglas de negocio puras de los adaptadores técnicos y permite garantizar comportamiento consistente entre canales (POS y Portal Web) con pruebas verificables.

### 2.2.1 Organización General de Capas

* **Capa de Dominio:** Entidades puras, invariantes y tipos (p. ej. representación segura del stock decimal, reglas de validación de arqueo, modelos inmutables). No tiene dependencias a librerías de infraestructura.
* **Capa de Aplicación:** Casos de uso que implementan orquestación de ventas, registro de pedidos pendientes, ajustes de stock y consolidación de arqueos; se comunica con repositorios y adaptadores mediante interfaces definidas.
* **Capa de Infraestructura y Adaptadores:** Controladores HTTP, repositorios SQL (PostgreSQL via Supabase), envío a impresoras/ticketera y adaptadores de persistencia local para POS (cola indexada en navegador). Esta capa contiene las implementaciones concretas y detalles de I/O.

### 2.2.2 Flujo Base de una Operación Típica

* **Canal Físico (POS):** El cliente mantiene estado local del carrito y realiza validaciones de formato localmente; al confirmar cobro, envía una petición transaccional al backend; el backend valida disponibilidad decimal y ejecuta una transacción ACID que inserta comprobantes, ajusta stock y registra movimientos de caja; la respuesta informa éxito y datos para la impresión del ticket interno.
* **Canal Digital (Portal Web):** El cliente crea una orden que ingresa a la base de datos con estado "Pendiente de Despacho". Importante: la semántica de afectación de inventario debe definirse explícitamente en la especificación de reglas de inventario del backend. La semántica de afectación de inventario para pedidos web será de registro sin reserva: la orden registra demanda, pero la afectación de stock se realiza en el proceso de preparación/despacho, tal como formaliza el diseño backend.

### 2.2.3 Estrategia de Verificación de Calidad

* **Pruebas Unitarias:** En la capa de dominio (algoritmos de stock decimal, reglas de redondeo, validaciones de arqueo). Estas pruebas son la primera línea para alcanzar el umbral de cobertura.
* **Pruebas de Integración:** Interaccionan con repositorios y base de datos (PostgreSQL en entornos de prueba o contenedores), verificando atomicidad y consistencia bajo concurrencia (ventas POS simultáneas y ordenes web). Tests de integración deberán simular condiciones de contención y fallos de I/O para validar compensaciones y rollback.
* **Pruebas de contrato/API:** Validan controladores HTTP y contratos entre frontend/backend (schemas, códigos de estado, semántica de errores) — útiles para CI y pruebas de integración entre equipos.
* **Pruebas de componente (frontend):**  verifican componentes críticos del POS (atajos de teclado, flujo de carrito, rendering) y formularios del portal web; medir latencia percibida mediante pruebas automatizadas cuando aplique.
* **Cobertura bloqueante:** el núcleo transaccional (POS, inventario decimal, procesamiento de pedidos, arqueo) requiere ≥ 95% cobertura para permitir integración y despliegue en el pipeline

### 2.2.4 Directrices de Compatibilidad Multiplataforma

* **Resolución de Rutas del Sistema:** Toda la gestión de archivos, cargas de imágenes o lectura de directorios locales en el backend deberá resolverse utilizando el módulo estándar `path` de Node.js (`path.join`, `path.resolve`), prohibiendo de forma estricta concatenaciones manuales de strings con slashes (`/`) o backslashes (`\`) para prevenir fallas de ejecución al conmutar entre servidores Windows y Linux.
* **Scripts y Comandos de Entorno:** El aprovisionamiento de variables de entorno, tokens o configuraciones compartidas en los archivos `package.json` del ecosistema deberá implementarse de manera agnóstica mediante la utilidad `cross-env`, garantizando que las suites de pruebas en Vitest y los comandos de construcción compilen de manera homogénea en cualquier host de desarrollo.

### 2.2.5 Delimitación de Alcance de esta Sección

Esta sección define la arquitectura y la estrategia de pruebas a nivel conceptual; detalles de repositorio, estructura de carpetas y pipeline CI/CD se documentarán en artefactos técnicos específicos (README de repo, Jenkinsfile, terraform/infra-as-code, etc.).

---
## 2.3 Restricciones Técnicas No Negociables (RNT)

Las siguientes restricciones son mandatos de diseño y operación; deben aceptarse y aplicarse en todo el ciclo de vida del proyecto:

* **RNT-01 - Control y Aislamiento de Secretos:** Quedará estrictamente prohibido codificar de forma explícita o versionar credenciales de Supabase, tokens de acceso, llaves criptográficas o cadenas de conexión en el código fuente del repositorio. Su consumo se inyectará dinámicamente mediante variables de entorno en el entorno seguro de ejecución, asegurando que el cliente web público jamás tenga visibilidad de las llaves del backend.
* **RNT-02 - Mitigación por Degradación de Red (Resiliencia Híbrida):** Las solicitudes del frontend POS hacia el backend deben implementar políticas de expiración (timeouts) acotadas y control de errores riguroso. Ante caídas de conectividad o lentitud de red en la tienda, la terminal POS interceptará la falla y desviará el registro a una persistencia local temporal en el navegador, impidiendo que la latencia bloquee la interfaz operativa o detenga la atención en mostrador.
* **RNT-03 - Condición de Aceptación de Código (Quality Gate Interno):** Se establece como restricción de diseño e ingeniería que ninguna pieza de software del núcleo transaccional (POS, inventario decimal, procesamiento de órdenes y arqueo de caja) será integrada o considerada válida si la suite automatizada en Vitest cae por debajo del umbral mínimo de **≥ 95% de cobertura**. El pipeline de Jenkins abortará la construcción de forma inmediata ante cualquier infracción.
* **RNT-04 - Condición de Bloqueo de Despliegue (Security Gate):** Queda prohibida la promoción, empaquetado o liberación a producción de cualquier artefacto de FerreKusi si las herramientas de análisis estático y de dependencias detectan al menos un hallazgo CRITICAL o HIGH en el código fuente, imágenes contenedoras o dependencias de terceros. El pipeline de Jenkins deberá abortar automáticamente el proceso hasta que el hallazgo sea corregido, mitigado formalmente o descartado mediante aprobación técnica explícita, de acuerdo con la política de seguridad del proyecto.

---
## 2.4 Decisiones de Arquitectura Registradas (ADRs)

Las decisiones de arquitectura quedan registradas aquí para justificar la selección de alternativas técnicas frente a opciones descartadas, garantizando el cumplimiento de las restricciones de hardware en mostrador, el aislamiento de la lógica de negocio y la consistencia transaccional del modelo híbrido.

### 2.4.1 ADR-001 — Adopción de React (SPA) + Vite frente a Frameworks SSR (Next.js)

* **Decisión:** Desarrollar tanto la Terminal POS (interna) como el Portal Web (público) como Single Page Applications (SPA) independientes utilizando React y Vite, descartando Next.js o arquitecturas basadas en Server-Side Rendering (SSR).
* **Contexto:** La PC del mostrador posee recursos de hardware limitados (gama baja). Introducir el costo estructural de un servidor Node.js intermedio para renderizado añade complejidad de infraestructura innecesaria para el MVP y eleva la latencia percibida en tienda. Por otro lado, los clientes externos en obra requieren un acceso web móvil ágil bajo redes móviles de conectividad intermitente.
* **Justificación:** Una SPA estática servida desde una CDN (Vercel) minimiza la sobrecarga en entornos de memoria limitada, reduce el consumo de datos móviles en obra mediante cargas estáticas y permite un acoplamiento nativo y veloz con las suites de prueba en Vitest.
* **Optimizaciones Concretas Aplicadas:**
  * *Code-splitting* basado en rutas dinámicas (*React.lazy*) para evitar que el navegador cargue módulos no utilizados.
  * Carga diferida (*lazy loading*) de imágenes y catálogos pesados.
  * Compresión de assets mediante compresión Gzip/Brotli en la CDN.
  * Cabeceras de cacheo estrictas (*Cache-Control*) para recursos estáticos.
  * Registro de un *Service Worker* dedicado en el frontend POS para almacenar en caché el core de la interfaz.
* **Consecuencia:** Se elimina la necesidad de mantener infraestructura de servidores para la capa cliente, delegando toda la computación de interfaz al navegador y facilitando los mecanismos de degradación operativa local (offline parcial) en el POS[cite: 1].
* **Validación Asociada:** El pipeline de integración continua ejecutará pruebas de componentes en Vitest para validar la correcta carga perezosa de los módulos y comprobará mediante Lighthouse CI/scripts de bundle que el tamaño del chunk inicial no penalice el rendimiento esperado.

### 2.4.2 ADR-002 — Servidor REST Desacoplado frente a Acceso Directo a Base de Datos (BaaS)

* **Decisión:** Implementar un backend dedicado y estructurado en Node.js con TypeScript bajo Clean Architecture para centralizar la lógica, mediando de forma exclusiva el acceso a PostgreSQL en Supabase.
* **Contexto:** Permitir que el cliente web público o la terminal POS ejecuten consultas, inserciones o mutaciones lógicas directas a los servicios gestionados de Supabase dispersa las reglas de negocio, debilita la seguridad transaccional y dificulta la aplicación consistente de herramientas SAST/SCA en el pipeline.
* **Contrato Mínimo del API (Endpoints Críticos):** El backend expondrá e implementará los siguientes controladores base bajo un esquema de versionado en URL (`/api/v1/...`):
  * `POST /api/v1/auth/pos/login` - Autenticación JWT local con roles internos estrictos para los operarios del mostrador físico.
  * `POST /api/v1/auth/web/login` - Mecanismo de autenticación o sesión perimetral para el portal web, a definir según el nivel de identificación requerido para los clientes externos.
  * `POST /api/v1/ventas` - Registro atómico de transacciones del mostrador.
  * `GET /api/v1/productos/search` - Buscador predictivo de baja latencia.
  * `POST /api/v1/ordenes` - Creación de pedidos del portal web.
  * `POST /api/v1/caja/arqueo` - Conciliación e inyección del estado de caja.
* **Justificación:** Centralizar las operaciones en un backend desacoplado asegura que las reglas se ejecuten en un perímetro seguro controlado, posibilitando pruebas unitarias aisladas y auditorías automatizadas estrictas en Jenkins. Las pruebas unitarias del dominio, las pruebas de integración de casos de uso y las pruebas de contrato de los controladores se organizarán de acuerdo con la separación por capas de la arquitectura, preservasndo la independencia del núcleo de negocio respecto de los adaptadores de entrada y salida.
* **Consecuencia:** Requiere el desarrollo y mantenimiento de una capa intermedia de servicios, asegurando que las credenciales del motor de persistencia y secretos jamás queden expuestos en los clientes públicos.
* **Validación Asociada:** Pruebas automatizadas de contrato y API ejecutadas en el entorno de staging de Jenkins. La suite bloqueará el build si algún controlador altera la semántica de errores o rompe la validación explícita de schema/contrato definida para los DTOs de entrada y salida.

...

### 2.4.4 ADR-004 — Estrategia de Auditoría e Historial de Inventario (Tabla de Auditoría Inmutable)

* **Decisión:** Implementar un esquema de auditoría estructurado mediante una tabla permanente e inmutable de movimientos de stock (`inventario_movimientos`), obligando a que cada alteración física o lógica del inventario genere un registro histórico mandatorio.
* **Contexto:** El PRD exige un rastreo preciso de quién tocó el stock, cuándo y bajo qué justificación de negocio. Modificar directamente la columna `stock` en la tabla de productos sin un registro relacional destruye la trazabilidad histórica e imposibilita auditorías operativas en caso de descuadres.
* **Opciones Consideradas:** 1) Registro de logs planos en archivos de texto, 2) Tabla relacional de auditoría por movimientos transaccionales.
* **Modelado del Evento (Campos Obligatorios):** Cada registro de la tabla inmutable capturará de forma estricta:
  * `id`: BIGSERIAL.
  * `producto_id`: Relación con el artículo modificado.
  * `cantidad_delta`: Valor decimal (`NUMERIC(10,3)`) indicando el cambio exacto (positivo para ingresos/cancelaciones, negativo para ventas/despachos).
  * `tipo_operacion`: Enumerado estricto (`VENTA_POS`, `PEDIDO_WEB_DESPACHO`, `AJUSTE_MANUAL`, `EXPIRACION_ORDEN`).
  * `referencia_id`: ID del documento origen (ID de venta o ID de pedido web) para trazabilidad cruzada.
  * `usuario_id`: UUID del operario que autorizó o sistema automático.
  * `created_at`: Marca de tiempo exacta generada por el servidor de base de datos.
* **Consecuencia:** Cada transacción de venta o despacho requiere una inserción doble. El sistema mantendrá una tabla de stock maestro con el estado actual de existencias y una tabla inmutable de movimientos históricos; ambas escrituras deberán ejecutarse dentro de la misma transacción ACID para preservar consistencia y trazabilidad.
* **Validación Asociada:** Pruebas unitarias críticas sobre el repositorio transaccional. La suite de Vitest validará que cualquier intento de actualizar la tabla maestra de stock falle si el caso de uso no inyecta simultáneamente el registro correspondiente en la tabla de auditoría.

### 2.4.5 ADR-005 — Mecanismos Offline de la Terminal POS (Persistencia Temporal Local)

* **Decisión:** Implementar un motor de persistencia temporal local en la Terminal POS interna basado en IndexedDB y coordinado por un Service Worker, permitiendo la continuidad de la atención ante microcortes o degradación severa de la red.
* **Contexto:** La tienda física opera bajo conectividad intermitente. Si la interfaz del mostrador requiere conexión síncrona en tiempo real para cada acción de la interfaz, cualquier caída de la red congelaría las ventas físicas y degradaría la atención del cliente.
* **Opciones Consideradas:** 1) Bloqueo total de la interfaz por falta de red, 2) Cola local indexada en el navegador mediante IndexedDB.
* **Esquema y Resolución de Conflictos:**
  * *Estructura Local:* El navegador mantendrá réplicas de sólo lectura del catálogo de productos (id, código de barra, descripción, precio y stock estimado) y una cola estructurada de transacciones locales pendientes (`cola_ventas_offline`).
  * *Validación Preliminar:* El POS procesará el carrito offline validando localmente formatos y disponibilidades estimadas. El ticket de control interno se imprimirá marcando la leyenda *"Operación Pendiente de Sincronización"*.
  * *Estrategia de Reconciliación:* Al restablecerse la conexión, un agente en segundo plano procesará la cola en orden cronológico (FIFO) hacia el backend. Al recibir la información, el backend intentará reconciliar la transacción contra el stock real disponible y, si detecta una inconsistencia crítica, marcará la operación como contingencia pendiente de resolución administrativa, generando la alerta correspondiente y el registro auditable del conflicto.
* **Consecuencia:** La interfaz del POS incrementa ligeramente su complejidad técnica al tener que gestionar estados de conexión y flujos asíncronos de sincronización de fondo.
* **Validación Asociada:** Pruebas de componente emulando estados offline en el entorno de desarrollo. Se validará que el Service Worker intercepte correctamente los fallos de red (Network Error), inyecte la orden en IndexedDB y reactive la sincronización automatizada inmediatamente al conmutar el estado del navegador a online.
---
## 2.5 Apéndice: Herramientas de Soporte y Desarrollo

### 2.5.1 Entorno Constructor IA

* **Herramienta Auxiliar:** Antigravity CLI (desarrollado en Go).
* **Criterio de Uso:** Su utilización queda restringida exclusivamente como herramienta de soporte para la generación documental, organización de artefactos técnicos, asistencia en tareas repetitivas y automatización administrativa bajo supervisión directa del arquitecto o responsable técnico del proyecto.
* **Restricción de Alcance:** Esta herramienta no forma parte de la arquitectura de ejecución (*runtime*) del sistema en producción, no interviene en los flujos transaccionales del producto, no accede a secretos del entorno de ejecución y no puede alterar reglas de negocio, criterios de aceptación, umbrales de calidad ni decisiones de arquitectura registradas en este documento.
* **Condición de Seguridad y Revisión:** Todo contenido, configuración o artefacto generado con esta herramienta deberá pasar por revisión manual antes de integrarse al repositorio, al pipeline de construcción o a cualquier documento oficial del proyecto.

---

### Relaciones cruzadas

| Documento    | Relación                                                                                           |
|--------------|----------------------------------------------------------------------------------------------------|
| DOC-1-PRD    | El problema y los usuarios del PRD fijan las restricciones técnicas y las RNT del TRD.            |
| DOC-3-UI/UX  | La experiencia de usuario debe respetar las restricciones técnicas y de rendimiento del TRD.      |
| DOC-4-AppFlow| Los flujos del AppFlow deben ajustarse a la arquitectura y contratos definidos en el TRD.         |
| DOC-5-Backend| El backend implementa la arquitectura por capas y las RNT aprobadas en el TRD.                    |
| DOC-6-Plan   | El plan secuencia la construcción según las dependencias y riesgos identificados en el TRD.       |
| DOC-7-Ejecucion | La ejecución aplica la arquitectura y las restricciones técnicas del TRD durante la construcción asistida. |                                      |

---
### Señales de que el TRD no está cerrado

- Hay tecnologías en el stack que no pueden
  justificarse desde el PRD
- Las restricciones técnicas no tienen origen
  trazable al problema o al usuario
- No existe ninguna decisión de arquitectura
  registrada aunque se tomaron varias durante
  la redacción del documento
- El despliegue no está definido — solo mencionado
  como intención vaga
- El constructor IA no está elegido o no tiene
  criterio de uso definido

---

### Criterio de cierre y aprobación

El TRD está aprobado cuando el orquestador
puede responder sin dudar:

1. ¿Qué tecnología usa cada capa y por qué esa?
2. ¿Qué restricciones técnicas no pueden violarse?
3. ¿Cómo fluye una operación típica del usuario
   de principio a fin en el sistema?
4. ¿Qué decisiones técnicas ya fueron evaluadas
   y con qué criterio se tomaron?
5. ¿Dónde vive el MVP cuando está desplegado
   y a qué costo inicial?

Si alguna de estas respuestas apunta a una
preferencia personal sin justificación desde
el PRD, el documento no está aprobado.
No se inicia el DOC-3 hasta tener las cinco sólidas.

    estado: aprobado
    habilita: DOC-3-UI/UX
