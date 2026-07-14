# §3 DOC-3 — Diseño UI/UX

### Propósito

Establece cómo se ve y cómo se siente usar
la aplicación antes de construir una sola pantalla.
No es diseño decorativo. Es una decisión estratégica
sobre la experiencia que el usuario tendrá al
interactuar con el sistema.

> Pregunta que responde:
> ¿Cómo se ve y cómo se siente usar la aplicación?

---

### Metadatos que debe llevar

    ---
    version: 0.1.0
    estado: abierto
    doc: DOC-3-UI/UX
    titulo: Diseño UI/UX
    autor: Crhistian Flores Marquina
    fecha: 2026-07-04
    depende-de: DOC-2-TRD
    habilita: DOC-4-AppFlow
    aprobado: true
    ---

---

### Cómo se inicia

El DOC-3-UI/UX se inicia cuando el DOC-2-TRD está aprobado.
El punto de entrada es la lectura del PRD buscando
al usuario — no al sistema. La pregunta correcta
no es cómo se ve la app sino cómo la experimenta
la persona que la usa en su contexto real.

El contexto operativo del usuario definido en el PRD
es el filtro de cada decisión visual y de experiencia.
Una interfaz densa puede ser correcta para un
administrador en escritorio. Es incorrecta para
un cliente rural en móvil con conectividad limitada.

Si el diseño no puede justificarse desde el contexto
del usuario del PRD, es una preferencia estética
disfrazada de decisión de producto.

---

### Secciones obligatorias

## 3.1 Filosofía de Diseño y Principios de Interacción

La experiencia de usuario de FerreKusi se estructura sobre dos frentes con contextos operativos distintos: una terminal POS interna de alta velocidad para el mostrador y un portal web público orientado a clientes móviles. Ambos comparten principios comunes de simplicidad, consistencia de datos, legibilidad inmediata y respuesta rápida, pero difieren en densidad visual, forma de interacción y tratamiento de contingencias, de acuerdo con los perfiles definidos en el PRD.

### 3.1.0 Principios Transversales de UX

* **Claridad antes que ornamentación:** Toda decisión visual debe priorizar comprensión inmediata, legibilidad y rapidez de operación por encima de recursos decorativos.
* **Consistencia semántica del sistema:** Los estados, etiquetas, mensajes y acciones críticas deben conservar el mismo significado en todos los frentes del producto (`Pendiente de Despacho`, `Stock estimado`, `Offline parcial`, `Pendiente de sincronización`).
* **Feedback inmediato de la acción:** Toda operación relevante debe producir una respuesta visual clara y de baja latencia, confirmando éxito, advertencia, contingencia o error sin ambigüedad.
* **Prevención de error antes que corrección tardía:** La interfaz debe reducir al mínimo errores de captura, selección, cobro y confirmación mediante validaciones tempranas, restricciones visibles y microcopy preventivo.
* **Diseño proporcional al contexto operativo:** El sistema no perseguirá una experiencia visual uniforme entre canales, sino una experiencia adecuada al entorno real de uso de cada perfil.

### 3.1.1 Terminal POS (Entorno Interno de Mostrador)

El diseño del POS está gobernado por la **eficiencia en ráfaga y la fricción cero**. El operario atiende clientes en tiempo real bajo horas punta, por lo que la interfaz debe comportarse como una herramienta operativa de alto rendimiento y no como una aplicación web ornamental.

* **Navegación Pura por Teclado (Keyboard-First):** El mouse se considera un mecanismo secundario. El 100% de los flujos críticos (búsqueda, adición al carrito, selección de comprobante, cobro y arqueo) deben poder ejecutarse mediante teclado, con atajos visibles, consistentes y aprendibles.
* **Jerarquía Visual Operativa:** La pantalla debe destacar primero búsqueda, coincidencias, cantidad, precio unitario, stock decimal disponible y total acumulado. Toda información secundaria debe quedar subordinada visualmente para no competir con la operación principal.
* **Reducción de Carga Cognitiva:** Se favorecerá un layout denso, estable y sin ruido visual, con transiciones mínimas de carácter funcional. No se utilizarán animaciones decorativas, efectos pesados ni patrones que incrementen consumo innecesario de CPU/RAM en la PC del mostrador.
* **Feedback de Estado Inmediato:** Cada acción crítica del operario debe reflejarse al instante mediante confirmación visual clara: producto agregado, cantidad inválida, stock insuficiente, venta registrada, caja cerrada o venta pendiente de sincronización.
* **Estados de Red Transparentes:** La UI comunicará de forma permanente y no intrusiva el estado de conexión (`Online`, `Offline parcial`, `Sincronizando`). Si existe contingencia offline, se deberá informar cuántas operaciones siguen pendientes y cuál fue la última sincronización exitosa.

### 3.1.2 Portal Web de Clientes (Entorno Público Móvil)

El diseño del portal web está orientado a la **claridad de expectativas, ligereza de datos y autoservicio sin fricciones**. El usuario accede desde smartphones de gama media o baja, generalmente en condiciones de conectividad variable y con baja tolerancia a pasos innecesarios.

* **Mobile-First Estricto:** La experiencia debe diseñarse prioritariamente para pantallas táctiles pequeñas, uso con una sola mano y visibilidad reducida por luz exterior. Los botones de acción principal deben ser amplios, los textos deben mantener alto contraste y los bloques de contenido deben escanearse rápidamente.
* **Transparencia en Disponibilidad (UX Preventiva):** La disponibilidad del portal se presenta siempre como `Stock estimado` y no como una reserva confirmada en tiempo real. La interfaz debe comunicar de forma visible y consistente que la confirmación final ocurre en tienda o durante la preparación/despacho del pedido.
* **Autoservicio sin Sobrecarga:** El flujo de pedido debe minimizar pasos, campos obligatorios y decisiones simultáneas. La captura prioritaria será teléfono de contacto, modalidad de entrega y dirección, evitando formularios extensos o validaciones excesivamente rígidas.
* **Jerarquía de Conversión Simple:** El catálogo, el buscador, el detalle del producto y el carrito deben conducir al usuario de forma lineal hacia el registro del pedido, evitando distracciones, bloques promocionales irrelevantes o navegación compleja.
* **Mensajes Preventivos y de Confianza:** La UI debe explicar con lenguaje simple qué ocurre después del pedido, qué datos son obligatorios y bajo qué condición se confirmará la disponibilidad final, reduciendo ambigüedad y falsas expectativas.
---

## 3.2 Sistema de Diseño Mínimo (Tokens de Diseño)

Para garantizar la ligereza operativa, la legibilidad inmediata y el cumplimiento de accesibilidad (WCAG 2.1 AA, con contraste mínimo de 4.5:1 para texto normal), FerreKusi utiliza un sistema de diseño mínimo basado en tokens semánticos. La implementación se adapta a dos contextos visuales distintos: un esquema oscuro para la Terminal POS y un esquema claro para el Portal Web de Clientes.

### 3.2.1 Paleta de Colores Semántica

| Rol Semántico | POS (Fondo Oscuro) | Portal Web (Fondo Claro) | Uso Aplicado |
| :--- | :--- | :--- | :--- |
| **Fondo principal** | `#0F172A` | `#FFFFFF` | Superficie base del entorno respectivo. |
| **Superficie** | `#1E293B` | `#F8FAFC` | Tarjetas, paneles, filas de tabla y contenedores. |
| **Texto primario** | `#F8FAFC` | `#0F172A` | Información crítica, totales, precios y títulos. |
| **Texto secundario** | `#94A3B8` | `#475569` | Etiquetas, unidades, descripciones y microcopy. |
| **Éxito / Confirmación** | `#10B981` | `#059669` | Estados correctos, validaciones exitosas y confirmaciones. |
| **Advertencia / Contingencia** | `#F59E0B` | `#D97706` | Stock estimado, offline parcial, alertas operativas. |
| **Crítico / Error** | `#EF4444` | `#DC2626` | Stock insuficiente, fallos de red y validaciones inválidas. |

### 3.2.2 Escala Tipográfica Funcional

La tipografía debe priorizar legibilidad, rapidez de escaneo y baja carga visual. Se recomienda una pila de fuente del sistema para evitar dependencias externas y mejorar el tiempo de renderizado en equipos de bajo rendimiento.

* **Totales y precios importantes:** tamaño grande y peso alto, para lectura rápida y verificación a distancia en el POS.
* **Títulos de sección y encabezados:** tamaño intermedio y peso semibold, para organizar bloques de información.
* **Texto de tabla y datos de fila:** tamaño base, para mantener densidad sin perder claridad.
* **Microcopy, atajos e inventario decimal:** tamaño pequeño pero legible, con alineación monoespaciada para facilitar la lectura de valores NUMERIC(10,3).

### 3.2.3 Reglas de Uso

* **Contraste obligatorio:** Ningún texto funcional debe quedar por debajo de 4.5:1 con su fondo.
* **Estabilidad visual:** No se permiten combinaciones cromáticas distractoras ni degradados innecesarios en la operación principal.
* **Jerarquía por contexto:** El POS prioriza densidad e inmediatez; el portal web prioriza claridad y respiración visual.
* **Legibilidad numérica:** Los valores de stock, precio y totales deben presentarse de forma consistente para facilitar comparación rápida y minimizar errores de lectura.
---

## 3.3 Mapa de Atajos de Teclado (Diseño Keyboard-First POS)

Para cumplir con la directriz de eficiencia en ráfaga y fricción cero en el mostrador, la Terminal POS opera de forma nativa mediante eventos de teclado, relegando el uso del mouse a configuraciones avanzadas o excepciones. Los atajos seleccionados deben evitar conflictos con funciones globales del sistema operativo, con el navegador y con periféricos habituales de mostrador.

### 3.3.1 Matriz de Asignación de Teclas Rápidas

| Combinación | Acción Operativa | Comportamiento en la Interfaz de Usuario |
| :--- | :--- | :--- |
| `F2` | Foco en buscador | Limpia el input del buscador predictivo, sitúa el cursor y activa la escucha de coincidencia instantánea. |
| `↑` / `↓` | Navegación del catálogo | Desplaza el foco verticalmente entre las coincidencias del buscador predictivo o las filas del carrito actual. |
| `Enter` | Selección o confirmación contextual | En el buscador, añade 1 unidad o fracción base del producto seleccionado al carrito. En el carrito, confirma la edición de cantidad o la selección activa. |
| `+` / `-` | Incrementar o decrementar cantidad | Modifica de forma directa la cantidad seleccionada en el carrito. La interfaz muestra una confirmación visual breve y sobria del cambio aplicado. |
| `F4` | Cambiar tipo de comprobante | Conmuta cíclicamente entre Ticket de Control Interno, Boleta o Factura en el panel de facturación. |
| `F8` | Alternar estado de pago | Cambia el flujo entre Efectivo, Tarjeta o Billetera Digital (Yape/Plin), actualizando el cálculo de vuelto o saldo pendiente. |
| `Ctrl + Enter` | Procesar y cobrar venta | Dispara de forma atómica el evento transaccional hacia el backend, bloquea temporalmente la UI con un indicador de progreso discreto y prepara la orden para la ticketera. |
| `Esc` | Cancelar o limpiar contexto | Cierra ventanas emergentes, cancela ediciones en curso o limpia el carrito activo solo tras una confirmación explícita cuando existan productos cargados. |

### 3.3.2 Directrices Visuales para el Aprendizaje en Interfaz

* **Microcopy de atajo permanente:** Toda acción del POS que posea una tecla rápida asociada deberá renderizar una etiqueta visual pequeña en fuente monoespaciada (`font-mono`) y texto secundario indicando la combinación, por ejemplo `[Ctrl+Enter]`.
* **Indicadores de foco activo:** La celda, input o fila de tabla que retenga el foco del teclado debe contar con un estado visual inequívoco y de alto contraste para que el operario identifique con precisión dónde se ejecutará la siguiente acción.
* **Prevención de pérdida de datos:** Si el usuario presiona `Esc` existiendo productos en el carrito, la UI debe solicitar una confirmación explícita antes de vaciar la operación, evitando limpiezas accidentales del mostrador.
* **Regla de contexto:** El efecto de cada tecla depende del elemento con foco activo; el mismo atajo no debe ejecutar acciones distintas sin que la interfaz lo muestre claramente al usuario.

Las combinaciones de teclado aquí definidas constituyen expectativas de interacción visibles para el usuario y deberán traducirse en transiciones operativas explícitas dentro del DOC-4-AppFlow, especialmente en los flujos de búsqueda, selección, modificación de cantidades, cancelación contextual y procesamiento de cobro.

---
## 3.4 Arquitectura de Información y Layouts de Pantalla

La distribución espacial de FerreKusi responde a la densidad operativa y al contexto de uso de cada canal. La interfaz debe estructurarse mediante layouts estables, previsibles y de baja fricción, evitando desplazamientos inesperados, cambios bruscos de jerarquía visual o redistribuciones que afecten la velocidad de operación.

### 3.4.1 Layout de la Terminal POS (Pantalla Fija por Regiones)

La Terminal POS adopta un layout de pantalla fija sin scroll general, dividido en regiones persistentes. Cuando el volumen de datos exceda el espacio visible, el desplazamiento se realizará únicamente dentro de contenedores internos controlados, como la lista de coincidencias o el carrito.

```text
+-----------------------------------------------------------------------+
| [BARRA SUPERIOR] Red | Caja | Operario                                |
+------------------------------------------+----------------------------+
|                                          |                            |
| [ZONA IZQUIERDA - 60%]                   | [ZONA DERECHA - 40%]       |
| - Buscador predictivo                    | - Resumen del carrito      |
| - Catálogo / coincidencias               | - Filas / cantidades       |
| - Navegación ↑ ↓                         | - Subtotal / total         |
|                                          | - Panel de cobro           |
|                                          | - Vuelto / saldo           |
|                                          | - Acción cobrar            |
+------------------------------------------+----------------------------+
| [BARRA INFERIOR] F2 Buscar | F4 Comp. | F8 Pago | Esc Limpiar         |
+-----------------------------------------------------------------------+
```

* **Barra superior operativa:** Muestra de manera permanente el estado de red (`Online`, `Offline parcial`, `Sincronizando`), el estado de caja y la identidad del operario activo.
* **Zona izquierda (captura y búsqueda):** Contiene el input principal del buscador predictivo y la rejilla de coincidencias del catálogo, priorizando velocidad de búsqueda y selección.
* **Zona derecha (transacción y cobro):** Presenta el carrito, las cantidades, subtotales, medios de pago y la acción principal de cobro, concentrando toda la información crítica del cierre de venta.
* **Barra inferior de referencia:** Mantiene visibles los atajos de teclado principales para reforzar aprendizaje y reducir dependencia de memoria operativa.
* **Estabilidad espacial:** Ninguna región crítica debe desaparecer, colapsarse o desplazarse por acciones secundarias durante la venta activa.

### 3.4.2 Layout del Portal Web de Clientes (Flujo Vertical Mobile-First)

El Portal Web adopta un flujo lineal vertical optimizado para uso móvil con una sola mano. La arquitectura de información debe favorecer escaneo rápido, acceso directo al carrito y un recorrido corto desde búsqueda hasta confirmación del pedido.

* **Cabecera compacta fija:** Incluye buscador simple y acceso visible al carrito con contador de ítems, sin ocupar una proporción excesiva de la pantalla móvil.
* **Cuerpo principal de catálogo:** Presenta productos en tarjetas o filas compactas, priorizando nombre, precio, unidad de medida y etiqueta visible de `Stock estimado`.
* **Detalle y acción inmediata:** Cada producto debe permitir agregar al carrito sin navegación innecesaria ni sobrecarga de información secundaria.
* **Carrito y checkout unificado:** La revisión del pedido y el formulario deben resolverse en una sola vista breve, priorizando teléfono de contacto, modalidad de entrega y dirección.
* **Microcopy preventivo persistente:** Antes de enviar la orden, la interfaz debe recordar que la disponibilidad final se confirma en tienda o durante la preparación del despacho.

## 3.5 Estados del Sistema y Gestión de Excepciones en UI/UX

La interfaz de usuario debe reaccionar de forma predecible, explícita y consistente ante cambios en la infraestructura técnica subyacente. Toda restricción operativa del backend o del canal de red debe traducirse en señales visuales comprensibles, evitando que el usuario interprete silencios del sistema como errores irreversibles o pérdida de información.

Los estados visuales y mensajes definidos en esta sección describen la reacción perceptible de la interfaz; su traducción a estados lógicos, transiciones y caminos alternativos será detallada posteriormente en el DOC-4-AppFlow.

### 3.5.1 Visualización de Estados de Red en la Terminal POS

* **Estado Online:** El indicador de la barra superior muestra un estado visual en verde con la leyenda `[Online]`. La interfaz opera en modo normal y las ventas se registran contra el backend sin contingencia local.
* **Estado Offline Parcial:** Al detectarse una contingencia de conectividad o fallo temporal de comunicación, el indicador cambia inmediatamente a ámbar con la leyenda `[Offline Parcial]`.
* **Comportamiento de la UI en contingencia:** La interfaz no debe interrumpir al operario con modales invasivos. El POS permanece operativo y el botón principal de cobro actualiza su microcopy visible a `[Ctrl+Enter] Registrar Offline`.
* **Contador de cola local:** Junto al estado de red, la barra superior muestra un contador con el formato `(X) Ventas por Sincronizar`, reflejando la cantidad de operaciones pendientes de reconciliación con el sistema central.
* **Estado Sincronizando:** Cuando la conexión retorna, el indicador cambia a `[Sincronizando...]` con una señal visual discreta de progreso. Una vez procesada la cola local, el estado regresa a `[Online]`.

### 3.5.2 Gestión Visual de Contingencias Administrativas en POS

* **Conflicto de reconciliación offline:** Si el backend rechaza una transacción sincronizada por inconsistencia crítica de stock u otra condición de validación definitiva, el sistema debe mostrar un banner persistente en color crítico con el mensaje: `Alerta: Venta offline en conflicto. Pendiente de resolución administrativa`.
* **Aislamiento operativo del conflicto:** La alerta no debe bloquear la venta activa en mostrador. El conflicto debe quedar visible para el administrador mediante una bandeja o acceso directo de auditoría, sin degradar el flujo primario de caja.
* **Persistencia del estado:** El conflicto no debe desaparecer automáticamente hasta que exista revisión administrativa o confirmación explícita de tratamiento.

### 3.5.3 Gestión de Excepciones y Mensajes Preventivos en el Portal Web

* **Stock estimado y no reserva:** Toda disponibilidad mostrada en el portal debe presentarse como `Stock estimado` y nunca como reserva confirmada en tiempo real. La interfaz debe comunicar explícitamente que la validación final ocurre en tienda o durante la preparación del despacho.
* **Alta demanda en tienda:** Si un producto presenta presión operativa elevada o riesgo de inconsistencia entre demanda web y venta física, la tarjeta o detalle del producto debe añadir una advertencia visible en tono ámbar con la leyenda `Alta demanda en tienda`.
* **Expiración por tiempo límite:** Si una orden supera la ventana operativa definida sin ser procesada, el sistema debe comunicar al cliente el estado `Expirado por Tiempo Límite`, acompañado de un mensaje instructivo para registrar un nuevo pedido.
* **Lenguaje preventivo y no engañoso:** Ningún mensaje del portal debe sugerir reserva automática, confirmación instantánea o separación garantizada de stock si el flujo operativo real depende de verificación posterior en tienda.

### 3.5.4 Señales de que el documento UI/UX no está cerrado

- Se proponen animaciones complejas, degradados o recursos decorativos que contradicen la restricción de hardware del mostrador.
- El mapa de atajos de teclado genera colisiones con funciones nativas del navegador o del sistema operativo.
- Los layouts permiten que bloques críticos, como totales o acciones principales, cambien de posición durante la operación.
- No se define visualmente el estado `Offline Parcial`, el contador de operaciones pendientes ni la transición a `Sincronizando`.
- Se dejan mensajes críticos, alertas o microcopy preventivo a libre interpretación del programador.

### 3.5.5 Criterio de cierre y aprobación

El DOC-3 queda aprobado cuando el orquestador puede responder con certeza:

1. ¿Cómo se informa gráficamente que el POS opera en modo online, offline parcial o sincronizando?
2. ¿Qué elementos visuales permiten al operario entender cuántas ventas siguen pendientes de sincronización?
3. ¿Qué mensaje exacto aparece cuando una venta offline entra en conflicto administrativo?
4. ¿Qué advertencias visuales y semánticas controlan las expectativas de stock del cliente en el portal móvil?
5. ¿Qué estados de excepción siguen definidos de forma cerrada y cuáles permanecen ambiguos?

Si existen flujos críticos cuyo comportamiento visual ante errores, contingencias o pérdida de conectividad queda a interpretación libre del implementador, el documento permanece abierto y no habilita el DOC-4.

---
### Relaciones cruzadas

| Documento    | Relación                                                                                       |
|--------------|------------------------------------------------------------------------------------------------|
| DOC-1-PRD    | Los segmentos de usuario del PRD determinan los principios de interfaz y experiencia.         |
| DOC-2-TRD    | Las decisiones de UI/UX deben respetar el stack y las restricciones técnicas del TRD.        |
| DOC-4-AppFlow| El AppFlow traduce los principios de experiencia en pantallas y flujos concretos.            |
| DOC-5-Backend| La interfaz consume casos de uso y datos definidos por el backend según el TRD.              |
| DOC-6-Plan   | El plan prioriza primero núcleo transaccional y calidad antes de refinar la UI/UX.          |
| DOC-7-Ejecucion | La ejecución aplica los principios de UI/UX solo después de asegurar estabilidad del núcleo POS y portal. |

---

Si alguna de estas respuestas es vaga o apunta
a una decisión no tomada, el documento no está aprobado.
No se inicia el DOC-4-AppFlow hasta tener las cinco sólidas.

    estado: aprobado
    habilita: DOC-4-AppFlow
