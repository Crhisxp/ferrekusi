# §1 DOC-1 — PRD (Product Requirements Document)

## Propósito

Define el producto desde la perspectiva del usuario
y del negocio. Es el primer acto de pensamiento del
orquestador. No describe una app — describe una realidad
que incomoda a alguien y por qué vale la pena resolverla.

> Pregunta que responde:
> ¿Qué problema resolvemos, para quién, y qué significa
> tener éxito?

---

## Metadatos que debe llevar

    ---
    version: 0.2.0
    estado: abierto
    doc: DOC-1-PRD
    titulo: Product Requirements Document — Sistema de Gestión Ferretera
    autor: Crhistian Emanuel Flores Marquina
    fecha: 2026-06-30
    depende-de: ninguno
    habilita: DOC-2-TRD
    aprobado: true
    ---

---

## Cómo se inicia

El PRD se inicia desde una observación concreta
de la realidad — no desde una idea de funcionalidad.
El punto de entrada correcto es siempre una fricción
que alguien vive hoy y que tiene un costo real medible
o perceptible.

Si el punto de entrada es una tecnología o una función,
el documento no ha comenzado correctamente.
Primero el problema. Luego todo lo demás.

---

## Secciones obligatorias

## 1.1 Problema Observado

La ferretería "FerreKusi" enfrenta fricciones estructurales interconectadas que afectan tanto la captación y retención de clientes externos como la eficiencia de su operación física interna y el control financiero del negocio. Estas deficiencias se categorizan en cuatro bloques críticos:

La ferretería "FerreKusi" enfrenta fricciones estructurales interconectadas que afectan tanto la captación de clientes externos como la eficiencia de su operación física en tienda y el control financiero del negocio. Estas deficiencias se dividen en cuatro áreas críticas:

### 1.1.1 Pérdida de Ventas por Inexistencia de Consulta Remota
* **Situación Concreta:** Los clientes habituales del negocio —maestros de obra, contratistas y clientes finales— carecen de un canal digital para verificar desde sus casas o proyectos si la tienda dispone de stock real, conocer el precio actualizado de los materiales o registrar un pedido con su dirección de entrega. 
* **Frecuencia y Ocurrencia:** Este escenario se manifiesta diariamente cada vez que un cliente planifica sus compras fuera del horario de tienda o necesita reabastecerse de urgencia en plena jornada de trabajo.
* **Costo de Confianza y Mercado:** Ante el riesgo de trasladarse en vano y perder tiempo en el transporte, el cliente prefiere comprar en competidores o depósitos cercanos a su ubicación actual. La falta de una vía remota para consultar el catálogo y consolidar el pedido provoca que las ventas se escapen antes de que el comprador ponga un pie en el local, desgastando la fidelidad comercial con el negocio.

### 1.1.2 Lentitud y Cuellos de Botella en el Mostrador Físico
* **Situación Concreta:** En el punto de venta físico, el proceso de atención y despacho depende de flujos manuales. Cuando un comprador solicita materiales, el vendedor tiene que abandonar el mostrador para verificar visualmente las existencias en el almacén o recurrir a la memoria para confirmar la disponibilidad.
* **Frecuencia y Ocurrencia:** El problema se agudiza sistemáticamente durante las horas punta (primeras horas de la mañana y fines de semana), interrumpiendo la fluidez del despacho.
* **Costo Operativo y de Tiempo:** El despacho se vuelve especialmente lento al despachar productos vendidos por medida decimal o cantidades parciales (como clavos por kilo, cables por metro o alambre fraccionado). Las largas colas de espera causan que algunos clientes se retiren del local sin concretar la transacción, limitando la capacidad de recaudación de la tienda en los momentos de mayor afluencia.

### 1.1.3 Dependencia Centralizada y Errores de Precio
* **Situación Concreta:** La información de precios no está estandarizada ni accesible. Los valores comerciales dependen de etiquetas físicas desgastadas, anotaciones en cuadernos informales o consultas directas al dueño del establecimiento para validar descuentos o variaciones de precio en el inventario fraccionado.
* **Frecuencia y Ocurrencia:** Ocurre de manera constante en cada transacción donde el artículo no cuenta con un precio fijo visible o cuando el personal de turno tiene dudas sobre el valor vigente.
* **Costo de Eficiencia y Transparencia:** Esta dispersión produce interrupciones continuas en la atención, cobros inconsistentes para un mismo producto entre diferentes clientes y errores humanos al calcular los totales a mano. La falta de consistencia en los cobros deteriora la confianza del comprador y amarra la operación diaria a la presencia física del dueño para tomar decisiones comerciales sencillas.

### 1.1.4 Vulnerabilidad Financiera y Parálisis en el Arqueo de Caja
* **Situación Concreta:** El registro de ventas, el balance de caja y la conciliación de flujos de dinero se ejecutan de forma completamente manual al finalizar la jornada laboral. No existe una auditoría inmediata de las entradas y salidas de efectivo ni de los pagos recibidos a través de billeteras digitales como Yape o Plin.
* **Frecuencia y Ocurrencia:** Afecta de manera crítica al cierre de cada turno operativo y al balance consolidado al final del día comercial.
* **Costo Económico y de Control:** La falta de trazabilidad facilita descuadres entre el dinero físico y lo vendido, la omisión involuntaria de transacciones y una gran pérdida de tiempo para el administrador al rastrear el origen de los errores. Sin un historial transparente de los movimientos, el negocio sufre pérdidas ocultas de capital y experimenta fricciones constantes entre el dueño y los operarios al no poder conciliar con precisión qué se cobró, qué quedó pendiente y bajo qué modalidad de pago entró cada sol.
---
## 1.2 Usuario y Contexto Real

El sistema operará bajo un esquema híbrido, combinando una terminal de mostrador (físico/interno) con un portal web responsivo (remoto/público) que comparten una misma base de datos unificada. El ecosistema atenderá a tres perfiles con contextos de trabajo y necesidades particulares:

### 1.2.1 Operario de Mostrador / Cajero (Perfil Primario - Foco POS)
* **Perfil Operativo:** Personal encargado de la atención directa en tienda, despacho de materiales y cobro en caja. Trabaja de pie, manejando múltiples tareas en paralelo y bajo altos niveles de presión de tiempo durante las horas punta de venta.
* **Contexto de Hardware y Red:** Utiliza una computadora de escritorio con recursos de hardware limitados (PC de tienda de gama baja, memoria RAM reducida y periféricos estándar como lector de barras y ticketera). La conexión a internet en el local puede presentar microcortes o lentitud en horas de alta demanda.
* **Nivel Técnico:** Medio-bajo. Está habituado a sistemas de interfaz sencillos o aplicaciones móviles de consumo personal. Requiere una interfaz interna ágil, de alta densidad de información y optimizada para el uso estricto del teclado (`Tab`, `Enter`, `Esc`) para no perder segundos valiosos usando el mouse.
* **Acción Alternativa Actual:** Realiza consultas visuales corriendo al almacén, calcula importes de productos en calculadoras físicas y anota las ventas del turno a mano en cuadernos de control.

### 1.2.2 Cliente Externo - Casa, Obra o Ruta (Perfil Primario - Foco Portal Web)
* **Perfil Operativo:** Maestros de obra, contratistas independientes, albañiles y dueños de viviendas en proceso de construcción o remodelación. Necesitan cotizar precios, asegurar stock y solicitar materiales de manera remota para no detener el avance de sus proyectos.
* **Contexto de Hardware y Red:** Accede al sistema exclusivamente a través de teléfonos celulares (smartphones de gama media o baja). Su conectividad depende de planes de datos móviles cuya estabilidad suele ser variable en sótanos o zonas periféricas donde se ejecutan las construcciones.
* **Nivel Técnico:** Bajo a medio. Sabe usar aplicaciones de mensajería (WhatsApp), redes sociales y herramientas bancarias básicas (Yape/Plin). Abandonará cualquier flujo web que requiera configuraciones pesadas, registros complejos o pasos confusos, por lo que necesita un portal web simple, responsivo y directo.
* **Acción Alternativa Actual:** Llama por teléfono o envía fotos de listas de materiales por WhatsApp al dueño de la ferretería, esperando respuestas sobre precio o disponibilidad, o interrumpe la jornada para trasladarse físicamente a la tienda.

### 1.2.3 Administrador - Dueño del Negocio (Perfil Secundario - Gestión)
* **Perfil Operativo:** Propietario de FerreKusi, responsable de la estrategia comercial, fijación de precios, auditoría de cajas y supervisión del rendimiento diario del negocio.
* **Contexto de Hardware y Red:** Accede de manera intermitente desde la misma PC del mostrador, desde una computadora portátil en su domicilio o en ruta a través de su teléfono celular con conexión estable.
* **Nivel Técnico:** Medio. Familiarizado con la gestión administrativa del negocio, manejo de banca por internet y reportes básicos. Requiere una vista consolidada que le dé control absoluto y estandarizado sobre las tarifas y los movimientos de dinero.
* **Acción Alternativa Actual:** Centraliza todas las decisiones en su memoria, autoriza descuentos de forma verbal, revisa los cuadernos manuscritos de los operarios al final del día y cuadra el efectivo contando billete por billete frente a las capturas de pantalla de los pagos virtuales.
---

## 1.3 Solución Imaginada

**FerreKusi** permite al operario de mostrador procesar ventas físicas de alta velocidad mediante una terminal optimizada para teclado, y al cliente externo registrar pedidos remotos y consultar disponibilidad desde su casa u obra a través de un portal web simple, responsivo y optimizado para móviles de gama media o baja, para que el negocio elimine la pérdida de ventas a distancia, agilice el despacho presencial y mantenga un control transaccional de cobro, arqueo y auditoría financiera de cada movimiento de dinero.

### 1.3.1 Desglose de la Promesa Central
* **Para el Canal Físico (POS):** Garantiza que la atención en tienda deje de depender de la memoria del personal o de caminatas al almacén. El operario cuenta con un entorno donde puede buscar, cotizar y cobrar artículos fraccionados con soporte estricto para unidades, metros, kilos o fracciones decimales con la menor cantidad de interacciones y sin tocar el mouse.
* **Para el Canal Remoto (Portal Web):** Resuelve el problema de la distancia ofreciendo una vitrina digital abierta. El contratista o maestro de obra puede asegurar sus materiales de construcción e ingresar sus datos de entrega de manera autónoma desde su teléfono celular, reduciendo las llamadas y mensajes informales de ida y vuelta.
* **Para el Control de Gestión (Administración):** Centraliza la información comercial y unifica el stock en una sola base de datos transaccional. El dueño del negocio dispone de un sistema auditable que le permite controlar las cajas y asegurar que los precios se estén cobrando de manera correcta, consistente y transparente sin amarrar su presencia física al local.

---

## 1.4 Alcance — MUST · SHOULD · WONT

Para garantizar que el desarrollo sea viable y se enfoque en resolver las fricciones reales del negocio sin distorsionar los recursos de la fábrica de software, el alcance de FerreKusi se delimita estrictamente bajo la matriz MUST, SHOULD y WONT.

### 1.4.1 Funcionalidades Obligatorias (MUST) — Sin esto el sistema no existe

Todo requerimiento listado en esta categoría responde directamente a los dolores descritos en la sección 1.1 y es mandatorio para el despliegue del sistema híbrido.

* **FRENTE PORTAL WEB (Cliente Remoto):**
  * **Catálogo Digital Público:** Vista responsiva optimizada para móviles donde el cliente puede explorar el listado completo de artículos ferreteros con precios y stock real unificado.
  * **Buscador de Artículos Simple:** Input de búsqueda por texto plano para filtrar productos rápidamente sin necesidad de navegación compleja por categorías.
  * **Módulo de Pedidos Autónomo:** Carrito de compras que permite acumular unidades o cantidades decimales, calculando el importe estimado de forma transparente.
  * **Formulario de Despacho Flexible:** Captura obligatoria del teléfono de contacto como campo crítico de comunicación para la confirmación rápida, acompañado de validación moderada para el Nombre del Cliente y la Dirección Exacta de Entrega para la ruta.
  * **Cola de Órdenes Pendientes:** Mecanismo para enviar la orden a la base de datos con un estado por defecto de "Pendiente de Despacho", quedando registrada de manera silenciosa en una bandeja interna visible en la tienda para su posterior gestión.

* **FRENTE TERMINAL POS (Mostrador Físico):**
  * **Buscador Predictivo de Alta Velocidad:** Entrada de texto con activación de debounce inmediato que permite listar y resaltar coincidencias del catálogo local sin necesidad de usar el mouse.
  * **Navegación y Operación Pura por Teclado:** Control total de la interfaz mediante atajos de teclado (`F2` para foco, `Tab` para celdas, `Up`/`Down` para seleccionar, `Space` para conmutar comprobante, `Ctrl+Enter` para cobro).
  * **Soporte Estricto de Stock Decimal:** Motor de cálculo en el carrito que procesa con exactitud matemática cantidades parciales hasta con 3 decimales (kilos, metros, fracciones) e impide la inserción si el artículo no cuenta con existencias.
  * **Emisión de Comprobantes de Control Interno:** Generación en formato de impresión de Tickets Simples de mostrador y Notas de Despacho a Domicilio (vinculadas a los datos de entrega).
  * **Resiliencia y Tolerancia a Fallas de Red:** Capacidad del punto de venta para interceptar la lentitud o caída de internet, desviando el guardado a una cola local indexada para limpiar el POS y continuar atendiendo, difiriendo la sincronización con el servidor.

* **FRENTE DE CONTROL Y GESTIÓN (Administración e Interno):**
  * **Control de Apertura y Cierre de Caja Obligatorio:** Flujo de validación bloqueante en SCR-02 que prohíbe las ventas si no se inicializa el turno con un efectivo inicial válido mayor o igual a cero.
  * **Mecanismo de Discrepancia Operativa:** Bloqueo del cierre definitivo de caja si el conteo físico no coincide con el saldo del sistema, exigiendo una nota de justificación textual de mínimo 15 caracteres.
  * **Panel de Ajuste Manual de Existencias:** Interfaz exclusiva para el administrador (RBAC) que permite registrar movimientos operativos excepcionales. Exige obligatoriamente una justificación de texto si se registra una merma o ajuste de stock negativo.

---

### 1.4.2 Funcionalidades Deseables (SHOULD) — Fase 2 o si el MVP lo permite

Estas características aportan valor, pero su ausencia no detiene la salida a producción del sistema comercial base.

* **Geolocalización Asistida:** Integración con mapas interactivos en el portal del cliente para autocompletar o fijar con precisión el pin de la dirección de entrega en obras complicadas de ubicar.
* **Pasarela de Pagos Digitales Web:** Integración de cobros en línea (tarjetas o links de pago de bancos) directamente en el portal del cliente para automatizar la recaudación antes de preparar el camión de despacho.
* **Filtros Avanzados en Catálogo:** Clasificación masiva del catálogo público por marcas, categorías ferreteras avanzadas (construcción, acabados, herramientas) y ordenamiento por rango de precios.

---

### 1.4.3 Funcionalidades Descartadas Concientemente (WONT) — Fuera del Alcance

Estas funciones quedan excluidas de manera absoluta de esta fase del desarrollo y requerirían una revisión completa de este PRD para ser consideradas.

* **Integración Fiscal o Timbrado SUNAT:** El sistema emite únicamente tickets operativos y administrativos de control interno. Queda expresamente excluida cualquier comunicación, validación de RUC en tiempo real con servidores del estado o emisión de facturas/boletas electrónicas de validez legal-tributaria.Cualquier requerimiento posterior de facturación electrónica requerirá un nuevo PRD o una revisión formal de alcance.
* **Módulo de Compras, Proveedores y Logística Completa:** El ingreso de materiales se maneja de forma manual a través del módulo de ajustes. No se implementará gestión de portales de proveedores, cuentas por pagar, órdenes de compra automatizadas ni flujos de cadena de suministro.
* **Gestión de Descuentos por Volumen Automatizada:** El sistema aplica tarifas estandarizadas cargadas por el administrador. Las variaciones en el mostrador se manejan de forma manual o bajo el criterio del personal autorizado, por lo que queda expresamente excluido cualquier motor de promoción dinámico basado en reglas de volumen complejos.

---

## 1.5 Criterios de Éxito Medibles

El impacto, la calidad y la seguridad de la implementación del ecosistema híbrido de FerreKusi se evaluarán cuantitativamente tras los primeros 30 días de operación continua en producción, midiendo el cambio real sobre la línea base del negocio mediante indicadores operativos, de cara al cliente, de calidad y de seguridad de software:

### 1.5.1 Métricas de Operación Física e Interna (POS y Caja)
* **Eficiencia en Mostrador (Tiempo de Respuesta):** El tiempo promedio empleado por el vendedor para verificar la disponibilidad de un producto o confirmar su precio final se reducirá de los minutos actuales a **menos de 3 segundos** por consulta, gracias al buscador predictivo local.
* **Control Financiero (Tiempo y Precisión de Arqueo):** El tiempo dedicado por el dueño y el personal para el cierre de caja diario se reducirá a **menos de 5 minutos al día**. Se considerará exitoso si **al menos el 95% de los cierres diarios presentan un descuadre menor o igual a S/. 5.00 (Cinco Soles)**, aislando el error humano menor del rendimiento del sistema.
* **Confiabilidad de Inventario (Precisión de Stock):** El 98% de los productos de alta rotación (como cemento, fierro y clavos habituales) deberán reflejar una coincidencia exacta entre el stock físico real y el stock lógico decimal registrado en FerreKusi, eliminando el error de "falso desabastecimiento".

### 1.5.2 Métricas del Canal Digital (Portal Web de Clientes)
* **Adopción del Portal Remoto:** Al menos el 25% de los pedidos totales con requerimiento de entrega a domicilio o despacho diferido se registrarán de forma autónoma a través del Portal Web de Clientes, liberando los canales de atención tradicionales.
* **Eficacia de Registro de Despachos:** El 100% de las órdenes entrantes desde el portal web deberán capturar de forma correcta el teléfono crítico y la dirección, permitiendo al operario procesar y preparar la nota de despacho en mostrador sin requerir llamadas secundarias de aclaración.

### 1.5.3 Métricas de Calidad, Robustez y DevSecOps
* **Calidad y Robustez del Código (Code Coverage):** El sistema final desplegado en producción deberá certificar una cobertura de código igual o mayor al **≥ 95% de cobertura** mediante reportes automatizados de pruebas unitarias y de integración, garantizando la ausencia de regresiones tanto en las operaciones críticas del mostrador como en el procesamiento de órdenes web.
* **Quality Gate de Seguridad (Pipeline DevSecOps):** El pipeline corporativo de integración continua deberá finalizar en estado exitoso con **0 hallazgos CRITICAL y 0 hallazgos HIGH** en las fases de análisis automatizado ejecutadas por Jenkins, incluyendo herramientas como SonarQube, Semgrep, Trivy y Dependency-Check sobre el backend estructurado y sus artefactos.

---

## 1.6 Criterios de Cancelación

De acuerdo con los estándares de gestión de riesgo en calidad, seguridad y operación comercial, el proyecto de desarrollo de FerreKusi se detendrá inmediatamente para revisión obligatoria si se alcanza cualquiera de los siguientes umbrales de falla durante los primeros 30 días de operación continua en producción:

* **Incumplimiento de Usabilidad en Tienda:** Si tras 7 días de capacitación y uso en mostrador, el operario prefiere regresar al uso exclusivo del cuaderno manual debido a retrasos, bloqueos o congelamientos de la interfaz en la PC de gama baja del local.
* **Persistencia de Descuadres Críticos por Concurrencia:** Si **más del 15% de los cierres diarios presentan descuadres lógicos mayores al 5% de la venta diaria real** debido a fallas en el guardado atómico de transacciones del backend o errores de sincronización decimal entre los pedidos web y el mostrador.
* **Violación del Alcance (Scope Creep):** Si el equipo de construcción genera código, módulos o configuraciones para funcionalidades catalogadas como WONT (como pasarelas de timbrado fiscal SUNAT, gestión automatizada de cuentas por pagar a proveedores o motores dinámicos de descuento por volumen) sin autorización explícita del orquestador.
* **Déficit de Cobertura de Pruebas Automatizadas:** Si el reporte técnico automatizado cae por debajo del **≥ 95% de cobertura** en las funciones del núcleo (interfaz POS, lógica de inventario decimal, procesamiento de órdenes del portal cliente y arqueo de caja) y no se generan de inmediato las pruebas correspondientes para corregirlo.
* **Falla del Security Gate Corporativo:** Si el pipeline DevSecOps bloquea la compilación o promoción de la imagen Docker corporativa `ferrekusi:test` por incumplimiento del quality gate, vulnerabilidades severas o fallas de seguridad no mitigadas, deteniendo automáticamente el flujo hasta revisar la arquitectura o el código comprometido.

---

### Relaciones cruzadas

| Documento    | Relación                                                                                 |
|--------------|------------------------------------------------------------------------------------------|
| DOC-2-TRD    | El problema y los usuarios del PRD determinan las restricciones técnicas.               |
| DOC-3-UI/UX  | Los segmentos de usuario del PRD definen los principios de experiencia.                 |
| DOC-4-AppFlow| Las funcionalidades MUST del PRD son las pantallas y flujos obligatorios.               |
| DOC-5-Backend| Los datos que el sistema debe producir nacen del PRD.                                   |
| DOC-6-Plan   | Los criterios de éxito del PRD son el criterio de aceptación del plan.                  |
| DOC-7-Ejecucion | Los criterios de éxito y cancelación del PRD son la base de los quality gates y la ejecución controlada. |

---

### Señales de que el PRD no está cerrado

- El problema está descrito en términos de funcionalidades
  y no de fricciones reales del usuario
- No existe al menos un segmento de usuario
  con contexto operativo concreto
- Las funcionalidades MUST no pueden justificarse
  desde el problema observado
- Los criterios de éxito son cualitativos o no tienen
  tiempo definido
- No existe ningún criterio de cancelación

---

### Criterio de cierre y aprobación

El PRD está aprobado cuando el orquestador puede
responder sin dudar y sin consultar el documento:

1. ¿Qué problema concreto resuelve el sistema?
2. ¿Quién lo vive y en qué contexto?
3. ¿Cuál es la promesa central del producto en una frase?
4. ¿Qué es obligatorio, qué es deseable y qué está descartado?
5. ¿Cómo sé que funcionó y cuándo lo sé?
6. ¿Bajo qué condición detengo y reviso?

Si alguna de estas seis respuestas es vaga,
el documento no está aprobado.
No se inicia el DOC-2 hasta tener las seis sólidas.

    estado: aprobado
    habilita: DOC-2
