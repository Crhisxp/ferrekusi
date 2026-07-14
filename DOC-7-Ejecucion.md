## §7 DOC-7 — Documento de Ejecución

### Propósito

El DOC-7 Ejecución define cómo se materializa FerreKusi a partir de la base ya aprobada en el PRD, el TRD y el Plan de Implementación. Su propósito es traducir la arquitectura, los flujos críticos y los criterios de calidad en una guía operativa de desarrollo que permita construir, validar y demostrar avances reales del sistema.

Este documento no redefine el alcance funcional ni modifica las decisiones tecnológicas ya aprobadas. Su función es establecer la forma en que se ejecutará el trabajo, qué controles se aplicarán durante la construcción y qué evidencias permitirán considerar un incremento como terminado.

Para la entrega actual, el alcance de DOC-7 se centra en la ejecución del proyecto desde la perspectiva de calidad de software. Por ello, prioriza la automatización del flujo de trabajo, la cobertura de pruebas, la trazabilidad entre construcción y validación, y una línea base de seguridad mínima pero defendible.

La seguridad avanzada no se presenta en este documento como un cierre total del frente de riesgo, sino como una estrategia escalonada. En consecuencia, esta versión distingue entre controles obligatorios de base para la presente entrega y endurecimientos posteriores planificados para una fase siguiente.

> Pregunta que responde:
> ¿Están los 7 documentos correctamente cerrados
> y bajo qué criterios operativos, de calidad
> y de control puede iniciarse la construcción
> real del sistema?

---

### Metadatos que debe llevar

    ---
    version: 1.0.0
    estado: aprobado
    doc: DOC-7-Ejecucion
    titulo: Documento de Ejecución
    autor: Crhistian Flores Marquina
    fecha: 2026-07-06
    depende-de: DOC-1-PRD · DOC-2-TRD · DOC-3-UI/UX · DOC-4-AppFlow · DOC-5-Backend · DOC-6-Plan
    habilita: construcción del sistema
    aprobado: true
    ---

Nota: el DOC-7-Ejecucion nace directamente en versión 1.0.0 y en estado aprobado, ya que solo existe cuando los seis documentos previos han sido cerrados y validados. Si cualquiera de esos documentos se reabre, el DOC-7-Ejecucion pasa automáticamente a estado bloqueado hasta que la versión corregida vuelva a aprobarse.

---

### Condición de entrada y señales de bloqueo

El DOC-7 solo puede redactarse y aprobarse cuando los seis documentos previos del proyecto se encuentran en estado `aprobado` y no existen contradicciones abiertas entre ellos.

Antes de continuar, el orquestador verifica:

    DOC-1-PRD             estado: aprobado  ✓
    DOC-2-TRD             estado: aprobado  ✓
    DOC-3-UI/UX           estado: aprobado  ✓
    DOC-4-AppFlow         estado: aprobado  ✓
    DOC-5-Backend         estado: aprobado  ✓
    DOC-6-Plan            estado: aprobado  ✓

Si alguno de los seis muestra un estado diferente a `aprobado`, el DOC-7-Ejecucion no puede iniciarse. No existe excepción a esta regla.

Señales adicionales de bloqueo:

- Cualquiera de los seis documentos previos tiene estado diferente a `aprobado`.
- El orquestador no puede identificar con certeza la versión aprobada de alguno de los seis documentos.
- Existen contradicciones conocidas entre documentos que no han sido resueltas.
- El constructor IA o el equipo de ejecución no dispone de acceso a los documentos aprobados antes de iniciar.

---

### Secciones obligatorias

#### 7.1 Declaración formal de aprobación

El presente DOC-7 Ejecución se declara formalmente aprobado para su uso en la fase actual de construcción, validación y entrega de FerreKusi, en tanto mantiene coherencia con los documentos base previamente consolidados del proyecto.

Su validez depende de la alineación verificable con el DOC-1 PRD, el DOC-2 TRD, el DOC-3 UI/UX, el DOC-4 AppFlow, el DOC-5 Backend y, de manera inmediata, con el DOC-6 Plan de Implementación, que define la secuencia de construcción, los hitos del MVP, los riesgos técnicos prioritarios y las barreras mínimas de calidad exigibles para habilitar la ejecución.

Esta aprobación no implica una redefinición del alcance funcional ni una sustitución de las decisiones técnicas ya aceptadas. El documento se aprueba como guía operativa de ejecución, control y evidencia, orientada a convertir la base documental existente en avances implementables, verificables y defendibles dentro del contexto real de entrega del proyecto.

La aprobación de esta versión corresponde a la presente etapa académica y técnica del proyecto. En consecuencia, los elementos de endurecimiento posterior, especialmente en materia de seguridad avanzada, no invalidan esta aprobación, siempre que permanezcan claramente identificados como evolución planificada y no como compromiso incumplido de la línea base actual.

---

#### 7.2 Propósito operativo del documento

El propósito operativo del DOC-7 Ejecución es establecer el marco bajo el cual FerreKusi será construido, validado y presentado a partir de la base documental ya aprobada. Su función es alinear lo que debe desarrollarse, el orden en que debe ejecutarse y los criterios mínimos que deben cumplirse para considerar cada avance como aceptable.

En esta etapa, el documento cumple además una función de readiness de entrega. Por ello, deja explícito qué controles son obligatorios en la presente fase, qué evidencia técnica se requiere para sostener la calidad del resultado y qué aspectos, especialmente en seguridad avanzada, quedan formalmente identificados como endurecimientos posteriores.

---

#### 7.3 Alcance de ejecución de la presente fase

El alcance de ejecución definido en el presente DOC-7 corresponde a la fase actual de construcción, validación y preparación de entrega de FerreKusi, tomando como referencia exclusiva el alcance obligatorio ya establecido en el PRD y la secuencia de implementación aprobada en el DOC-6.

En esta fase, la ejecución se concentra en asegurar la operatividad y verificabilidad del núcleo funcional del sistema. Esto incluye la base de datos central, la lógica crítica en backend, el flujo transaccional del POS, la persistencia temporal para contingencia offline, la trazabilidad mínima de caja y stock, el registro de pedidos remotos y la validación automatizada del comportamiento esencial del sistema.

No forman parte del alcance comprometido de esta fase los elementos clasificados como SHOULD en el PRD, salvo que su implementación no introduzca desvío de esfuerzo ni riesgo sobre el núcleo ya priorizado. Del mismo modo, quedan explícitamente fuera de este cierre los componentes descartados como WONT, así como cualquier ampliación funcional o técnica que altere el alcance aprobado.

Desde la perspectiva de calidad y seguridad, esta fase exige evidencia mínima verificable de pruebas automatizadas, cobertura sobre componentes críticos, ejecución satisfactoria del pipeline y aplicación de una línea base de seguridad defendible. Los endurecimientos avanzados de seguridad, optimizaciones complementarias o mejoras no críticas se reconocen como evolución posterior y no como obligación de cumplimiento para la presente entrega.

---

#### 7.4 Principios rectores de ejecución

La ejecución de FerreKusi durante la presente fase se regirá por principios operativos que preserven la coherencia entre arquitectura, calidad, trazabilidad y alcance real de entrega. Estos principios no sustituyen las decisiones técnicas ya aprobadas, sino que orientan su materialización de forma controlada.

**Prioridad del núcleo transaccional.**  
Toda decisión de implementación deberá favorecer primero la estabilidad de ventas, stock, caja y pedidos críticos antes que mejoras visuales, extensiones funcionales secundarias o refinamientos no esenciales.

**Autoridad exclusiva del backend para operaciones críticas.**  
La lógica de negocio vinculada a validación de stock, caja, ventas, pedidos, auditoría y reglas transaccionales deberá ejecutarse únicamente en el backend, manteniendo al frontend como capa de interacción y presentación.

**Construcción guiada por contratos y evidencias.**  
La ejecución deberá apoyarse en contratos claros entre frontend y backend, permitiendo desarrollo desacoplado, pero exigiendo siempre evidencia verificable de funcionamiento antes de considerar un incremento como aceptado.

**Validación continua antes de ampliación de alcance.**  
Ningún avance se considerará consolidado si no supera pruebas automatizadas, criterios de aceptación definidos y controles mínimos de calidad. No se habilitarán componentes posteriores si el núcleo previo permanece inestable o ambiguo.

**Trazabilidad obligatoria de operaciones sensibles.**  
Toda mutación crítica de stock, caja o pedido deberá poder rastrearse mediante evidencia funcional y registro auditable, evitando estados opacos, correcciones informales o cambios sin justificación.

**Resiliencia operativa como condición del POS.**  
La terminal de mostrador deberá ejecutarse bajo el principio de continuidad operativa frente a degradaciones parciales de red, priorizando persistencia temporal segura, sincronización controlada y no interrupción innecesaria de la atención.

**Automatización como mecanismo de control de calidad.**  
La automatización en pruebas, validaciones y pipeline no se tratará como complemento opcional, sino como condición estructural para sostener la calidad del proyecto y reducir el riesgo de regresiones o integraciones defectuosas.

---

#### 7.5 Estrategia de ejecución incremental

La ejecución de FerreKusi seguirá una estrategia incremental orientada a reducir riesgos técnicos tempranos y a producir entregables verificables en cada etapa. El criterio de avance no estará determinado por conveniencia de implementación ni por preferencia de desarrollo visual, sino por dependencia funcional, criticidad operativa y capacidad de validación objetiva.

La secuencia de construcción aprobada contempla cuatro incrementos principales. En primer lugar, se consolida la base de datos, la infraestructura mínima y las validaciones estructurales necesarias para asegurar integridad, concurrencia y pruebas tempranas. En segundo lugar, se implementa el núcleo transaccional del POS, incluyendo ventas atómicas, validación de caja abierta y persistencia temporal local para contingencias de red.

Una vez validado ese núcleo, la ejecución habilita el desarrollo del portal web y de los flujos asíncronos asociados al registro de pedidos remotos. Finalmente, se completa el frente administrativo con apertura y cierre de caja, ajustes auditables de stock, reconciliación de contingencias offline y endurecimiento final de calidad sobre el sistema integrado.

Bajo esta estrategia, el MVP operativo mínimo de FerreKusi se considera alcanzado cuando los dos primeros incrementos han sido construidos y verificados. En ese punto, el sistema ya dispone de persistencia validada, procesamiento transaccional confiable en mostrador, control operativo inicial de caja y capacidad básica de continuidad ante degradaciones parciales de red.

En consecuencia, ninguna fase posterior deberá considerarse habilitada si ese nivel mínimo aún no demuestra estabilidad suficiente mediante pruebas automatizadas, evidencia técnica verificable y cumplimiento de los quality gates definidos para la presente fase.

---

#### 7.6 Uso de inteligencia artificial en la ejecución del proyecto

La ejecución de FerreKusi incorpora inteligencia artificial como apoyo metodológico para acelerar tareas de análisis, estructuración documental, revisión de consistencia y preparación de entregables técnicos. Su uso se enmarca en una estrategia de desarrollo asistido, orientada a mejorar productividad y trazabilidad sin sustituir el juicio profesional requerido en decisiones críticas.

En esta fase del proyecto, la IA podrá utilizarse para apoyar la redacción estructurada de documentación, la identificación de ambigüedades, la comparación de coherencia entre artefactos, la organización de criterios de aceptación, la preparación de propuestas de mejora sobre secciones específicas y la generación preliminar de esqueletos técnicos, listas de validación o borradores de casos de prueba, siempre bajo revisión humana.

Ninguna salida generada por IA se considerará correcta, aprobada o lista para integración únicamente por haber sido producida de forma automática o por presentar una formulación técnicamente plausible. La IA no tendrá autoridad para definir por sí sola reglas de negocio, controles de seguridad, decisiones de arquitectura, validaciones transaccionales, criterios finales de aceptación ni aprobaciones de despliegue.

Toda salida asistida por IA deberá contrastarse contra el PRD, el TRD, el DOC-6 Plan de Implementación y los criterios de aceptación definidos para esta entrega. Si una propuesta generada contradice el alcance aprobado, introduce tecnología no autorizada, debilita la trazabilidad o reduce los controles de calidad exigidos, deberá descartarse o reformularse antes de continuar.

En consecuencia, la IA se integra al proyecto bajo un principio de supervisión permanente. Su valor reside en reducir tiempo operativo, mejorar consistencia documental y acelerar iteraciones de revisión, mientras que la validación final permanece sustentada en evidencia técnica, pruebas automatizadas, revisión crítica y cumplimiento de los controles de calidad establecidos.

---

#### 7.7 Automatización del flujo de calidad y quality gates

La ejecución de FerreKusi se apoyará en un flujo automatizado de validación continua para asegurar que cada incremento entregado cumpla condiciones mínimas de calidad antes de considerarse integrable. En este proyecto, la calidad no se interpretará como una revisión manual posterior, sino como una barrera técnica activa aplicada sobre el código, las pruebas y los artefactos generados durante la construcción.

Como parte de ese flujo, cada incremento deberá someterse a un pipeline de validación que contemple al menos la ejecución automatizada de pruebas, medición de cobertura, análisis estático de calidad y escaneo automatizado de seguridad. Estos controles no tendrán carácter informativo, sino bloqueante, de modo que una entrega no podrá considerarse terminada si alguno de ellos incumple los umbrales definidos por los documentos rectores del proyecto.

En coherencia con el PRD y con el Plan de Implementación, FerreKusi exigirá una cobertura mínima del 95 por ciento sobre el núcleo crítico y un resultado satisfactorio del pipeline de seguridad, sin hallazgos HIGH ni CRITICAL en las fases automatizadas establecidas para la integración continua. Por ello, el quality gate actuará como criterio obligatorio de avance y como condición necesaria para declarar un incremento en estado Done.

Bajo esta estrategia, la automatización del flujo de calidad no solo reduce errores tardíos, sino que también fortalece la trazabilidad de la ejecución. Cada hito deberá respaldarse con evidencia verificable de pruebas, cobertura y validación automatizada, evitando que decisiones subjetivas o revisiones incompletas habiliten entregas que todavía no demuestran estabilidad técnica suficiente.

---

#### 7.8 Cobertura mínima y estrategia de pruebas del núcleo crítico

La ejecución de FerreKusi priorizará una estrategia de pruebas orientada al núcleo crítico del sistema, entendiendo por núcleo crítico aquellos flujos cuya falla compromete ventas, stock, caja, trazabilidad o continuidad operativa. En consecuencia, la cobertura automatizada no se distribuirá de manera uniforme sobre cualquier componente, sino que concentrará su mayor rigor sobre las reglas de negocio y operaciones transaccionales sensibles.

De acuerdo con los criterios definidos en el PRD, el proyecto deberá sostener una cobertura mínima del 95 por ciento mediante pruebas automatizadas, combinando validaciones unitarias e integraciones sobre los casos de uso más importantes. Esta cobertura se enfocará especialmente en procesamiento de ventas POS, validación de caja abierta, control de stock decimal, registro de pedidos web, reconciliación básica de contingencias offline y arqueo o cierre operativo de caja.

La estrategia de pruebas deberá comprobar no solo escenarios exitosos, sino también condiciones de fallo relevantes para el negocio. Entre ellas se incluyen rechazos por stock insuficiente, bloqueo por caja no inicializada, consistencia del rollback transaccional, persistencia temporal local ante degradación de red y conservación de trazabilidad en eventos que afecten inventario o movimientos de caja.

Bajo este enfoque, la cobertura mínima no se interpretará como un indicador aislado, sino como evidencia de robustez sobre el comportamiento más sensible del sistema. Ningún incremento podrá declararse estable si las pruebas del núcleo crítico no demuestran que las reglas operativas esenciales responden correctamente tanto en condiciones normales como en escenarios de error y contingencia.

---

#### 7.9 Línea base de seguridad defendible para esta entrega

La presente entrega de FerreKusi adoptará una línea base de seguridad orientada a proteger los flujos más sensibles del sistema sin sobredimensionar controles que no puedan implementarse y demostrarse correctamente dentro del tiempo disponible. Esta línea base no pretende representar una postura de seguridad exhaustiva o definitiva, sino un conjunto mínimo de salvaguardas obligatorias y verificables para una entrega académica y técnica seria.

Como principio rector, toda lógica crítica relacionada con ventas, stock, caja, pedidos y auditoría deberá permanecer centralizada en el backend, evitando que el frontend asuma decisiones confiables sobre reglas transaccionales sensibles. De igual modo, se exigirá manejo de secretos fuera del código fuente, validación estricta de entradas, separación básica de privilegios para operaciones administrativas y registro auditable de movimientos que afecten inventario o caja.

Dentro de esta línea base también se considerará obligatorio que los controles automatizados del pipeline actúen como barrera frente a defectos de seguridad evidentes. En consecuencia, la entrega deberá acompañarse de un resultado satisfactorio en el security gate definido para integración continua, manteniendo el criterio de bloqueo ante hallazgos HIGH o CRITICAL en las herramientas automatizadas aprobadas por el proyecto.

Bajo esta aproximación, la seguridad de la entrega se sustentará en controles concretos, verificables y alineados con el riesgo real del negocio. El objetivo no será declarar un sistema invulnerable, sino demostrar que FerreKusi protege de forma razonable su núcleo operativo y financiero mediante decisiones técnicas consistentes con su alcance, arquitectura y estado actual de implementación.

---

#### 7.10 Endurecimientos de seguridad posteriores a la entrega

Aunque la presente ejecución incorpora una línea base de seguridad obligatoria y verificable, la madurez de seguridad de FerreKusi no se considera cerrada con esta entrega. Determinados controles de mayor profundidad deberán abordarse en una etapa posterior, una vez estabilizado el núcleo funcional y consolidada la operación mínima del sistema bajo evidencia real de uso, pruebas y comportamiento transaccional.

Estos endurecimientos posteriores comprenderán principalmente el fortalecimiento progresivo del control de acceso, el refinamiento de políticas de autorización administrativa, la mejora de la observabilidad de eventos sensibles, el endurecimiento del entorno de despliegue y la ampliación de validaciones de seguridad automatizadas sobre componentes adicionales del ecosistema. Su objetivo no será reemplazar la línea base definida para la entrega actual, sino extenderla hacia una postura de seguridad más robusta y sostenible.

La separación explícita entre seguridad mínima obligatoria y endurecimiento posterior responde a un criterio de honestidad técnica y de gestión de riesgo. Bajo esta lógica, FerreKusi evita tanto la omisión de controles esenciales como la promesa prematura de mecanismos avanzados que todavía no cuentan con implementación, validación o evidencia suficiente dentro del calendario presente.

En consecuencia, la entrega actual podrá considerarse seria y defendible si demuestra el cumplimiento de la línea base establecida, mientras que la evolución posterior de seguridad quedará formalmente reconocida como una fase de fortalecimiento incremental y no como una carencia oculta del documento.

---

#### 7.11 Criterios de aceptación y cierre de DOC-7

El DOC-7 Ejecución se considerará aceptado cuando exprese de forma coherente, verificable y realista cómo se llevará a cabo la construcción de FerreKusi bajo los lineamientos ya definidos por el PRD, el TRD y el Plan de Implementación. Su cierre no dependerá únicamente de la completitud narrativa del documento, sino de su capacidad para traducir esos lineamientos en una estrategia de ejecución técnicamente defendible.

Para considerarse cerrado, DOC-7 deberá demostrar alineación explícita con el alcance funcional vigente, con la priorización del núcleo transaccional, con la política de validación continua, con la cobertura mínima exigida y con la existencia de controles automatizados de calidad y seguridad consistentes con los umbrales aprobados por el proyecto. Asimismo, deberá distinguir con claridad entre la línea base obligatoria para la presente entrega y los endurecimientos posteriores planificados, evitando ambigüedades sobre el verdadero nivel de madurez alcanzado.

La aceptación de este documento también exige que los criterios aquí descritos puedan respaldarse con evidencia técnica verificable, especialmente en relación con pruebas del núcleo crítico, cobertura automatizada, resultados del pipeline y validación operativa de los flujos más sensibles del sistema. En este sentido, DOC-7 no se da por concluido si permanece como una formulación aspiracional sin conexión comprobable con la ejecución real del proyecto.

En consecuencia, el cierre de DOC-7 se produce únicamente cuando el documento deja establecida una ruta de ejecución seria, viable y controlada para la entrega actual, manteniendo trazabilidad con los documentos rectores y proporcionando una base suficiente para sostener la calidad del sistema frente a revisión académica, técnica y operativa.

---

### Relaciones cruzadas

| Documento    | Relación                                                                                                     |
|--------------|--------------------------------------------------------------------------------------------------------------|
| DOC-1-PRD    | Usa el problema, el alcance MUST/SHOULD/WONT y los criterios de éxito/cancelación como base de ejecución.   |
| DOC-2-TRD    | Aplica la arquitectura, las RNT y las restricciones técnicas durante la construcción controlada.            |
| DOC-3-UI/UX  | Respeta los principios de experiencia, priorizando primero la estabilidad del núcleo POS y portal.          |
| DOC-4-AppFlow| Exige que los flujos críticos descritos sean ejecutables y verificables en producción.                      |
| DOC-5-Backend| Depende de los casos de uso y la tabla de correspondencia para definir qué se implementa y cómo se prueba.  |
| DOC-6-Plan   | Traduce la secuencia de hitos y criterios de aceptación del plan en una guía operativa de ejecución.        |

---

### Criterio de construcción completada

La construcción está completa cuando:

1. Todos los artefactos definidos como flujos críticos
   en el DOC-4-AppFlow y en los hitos del DOC-6-Plan
   existen y son verificables en la URL de producción.
2. El orquestador puede completar cada flujo crítico
   del DOC-4-AppFlow en la URL de producción
   sin intervención del constructor IA.
3. Al menos un criterio de éxito del DOC-1-PRD
   es medible con datos reales del sistema.
4. Ninguna restricción absoluta del §7.4
   fue violada durante la construcción.

Cuando estas cuatro condiciones se cumplen
el orquestador declara el MVP como construido
y el proyecto entra en fase de operación
y medición según los criterios del DOC-1-PRD.

    estado: construcción completada
    sistema: en operación
