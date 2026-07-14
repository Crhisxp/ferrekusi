---
version: 1.0.0
estado: aprobado
titulo: Mapa de desarrollo documental y de ejecución — Guía del orquestador
autor: Flores Marquina Crhistian
fecha: 2026-07-07
---
# Mapa de desarrollo documental y de ejecución
## Guía del orquestador para FerreKusi

> Este documento no es una plantilla a llenar.
> Es el mapa que el orquestador consulta antes, durante y después
> del cierre documental de FerreKusi.
> Define qué debe existir en cada documento, por qué existe,
> cómo se relaciona con los demás y bajo qué condiciones
> puede avanzarse hacia la construcción real del sistema.
>
> Regla fundamental: ningún documento puede iniciarse
> sin que el anterior esté aprobado.
> La construcción del sistema no comienza
> hasta que los 7 documentos del proyecto estén cerrados
> y el DOC-7-Ejecución haya quedado aprobado.

---

## Principio central del orquestador

El orquestador no es quien escribe el código.
Es quien toma las decisiones que hacen que el código
sea una consecuencia lógica y no una improvisación.

Cada documento reduce ambigüedad,
fija decisiones y elimina interpretaciones innecesarias.
Cuando los 7 documentos están correctamente cerrados,
el constructor IA ya no define el proyecto:
lo ejecuta dentro de límites explícitos,
criterios de calidad y dependencias ya aprobadas.

---

## Flujo de dependencias

DOC-1-PRD → DOC-2-TRD → DOC-3-UI/UX → DOC-4-AppFlow → DOC-5-Backend → DOC-6-Plan → DOC-7-Ejecución

Ningún documento se inicia sin el anterior aprobado.
Un documento aprobado solo se reabre si un documento posterior
detecta una contradicción que obliga a revisarlo.

Cuando un documento se reabre,
todos los documentos posteriores quedan bloqueados
hasta que la coherencia vuelva a restablecerse.

---

## Referencia rápida del orquestador

Antes de iniciar o retomar cualquier fase del proyecto:

    ¿Tengo el PRD aprobado?
    Si no → no inicies el TRD

    ¿Tengo el TRD aprobado?
    Si no → no inicies el UI/UX

    ¿Tengo el UI/UX aprobado?
    Si no → no inicies el AppFlow

    ¿Tengo el AppFlow aprobado?
    Si no → no inicies el Backend

    ¿Tengo el Backend aprobado?
    Si no → no inicies el Plan

    ¿Tengo el Plan aprobado?
    Si no → no inicies el Documento de Ejecución

    ¿Tengo el DOC-7-Ejecución aprobado?
    Si no → no habilites la construcción del sistema

    ¿Tengo los 7 documentos aprobados?
    Si no → no le des instrucción operativa al constructor IA

    ¿Los 7 documentos están aprobados?
    Entonces la construcción puede iniciar
    bajo las reglas, restricciones y criterios ya definidos.

## Convención de estados

Todo documento del sistema documental de FerreKusi debe declarar
un estado explícito y consistente con su situación real dentro del flujo.

| Estado | Significado operativo |
|---|---|
| `abierto` | Documento iniciado y en construcción activa. Aún no habilita el siguiente. |
| `en-revision` | Documento completo en contenido base, pendiente de validación técnica y coherencia cruzada. |
| `aprobado` | Documento validado, coherente con los anteriores y habilitado para permitir el siguiente paso. |
| `bloqueado` | Documento que no puede continuar porque depende de una decisión, corrección o aprobación previa aún no resuelta. |
| `reabierto` | Documento previamente aprobado que debe corregirse por contradicción detectada en una etapa posterior. |

### Regla de transición entre estados

Un documento no pasa a `aprobado` solo por estar redactado.
Debe demostrar coherencia con los documentos previos,
consistencia interna y capacidad real de habilitar
la siguiente fase sin ambigüedad crítica.

Cuando un documento pasa a `reabierto`,
todos los documentos posteriores pasan automáticamente a `bloqueado`
hasta que la coherencia documental sea restaurada.

---

## Metadatos mínimos por documento

Todo documento del proyecto debe incluir un encabezado
de metadatos uniforme para facilitar trazabilidad,
control de versión y validación por parte del orquestador.

```md
***
version: 0.1.0
estado: abierto
doc: DOC-X-Nombre
titulo: [título del documento]
autor: [nombre]
fecha: [YYYY-MM-DD]
depende-de: [documento(s) previo(s) obligatorios]
habilita: [siguiente documento o fase]
aprobado: false
***
```

### Reglas para los metadatos

- `version`: usa formato `MAYOR.MENOR.PARCHE`.
- `estado`: debe coincidir con la situación documental real.
- `doc`: debe usar el identificador oficial del proyecto, por ejemplo `DOC-6-Plan` o `DOC-7-Ejecucion`.
- `depende-de`: debe listar el documento o conjunto de documentos que constituyen condición de entrada.
- `habilita`: debe indicar qué documento, fase o actividad queda permitida al aprobarse.
- `aprobado`: solo puede ser `true` si el estado es `aprobado`.

### Regla de versionado

La versión sigue el formato `MAYOR.MENOR.PARCHE`:

- Se incrementa `MENOR` cuando se completa o corrige una sección relevante del documento.
- Se incrementa `PARCHE` cuando solo hay ajustes menores de redacción, formato o precisión que no alteran el contenido sustantivo.
- Se incrementa `MAYOR` cuando el documento cambia de estado estructural importante, especialmente al consolidarse como versión aprobada.

En el caso específico de DOC-7-Ejecución,
su creación puede comenzar directamente en una versión mayor estable
si todos los documentos previos ya están aprobados
y su contenido nace como documento de cierre habilitante.

---

## Qué invalida un documento aprobado

Un documento previamente aprobado debe reabrirse cuando ocurre
alguna de las siguientes situaciones:

- Un documento posterior detecta una contradicción
  que no puede resolverse sin modificar el documento anterior.
- El problema real del negocio cambia de forma relevante
  y vuelve incorrectas decisiones ya aprobadas.
- Aparece una restricción nueva, legal, técnica o de negocio,
  que invalida parte del contenido previamente aceptado.
- Durante la construcción o validación se demuestra
  que una decisión documental no era correcta,
  no era suficiente o no era ejecutable como se describió.

### Efecto de invalidez

Cuando un documento se reabre:

- ese documento pasa a estado `reabierto`,
- todos los documentos posteriores pasan a `bloqueado`,
- y el avance de construcción queda suspendido
  hasta que el documento corregido vuelva a estado `aprobado`.

### Caso especial de DOC-7

El DOC-7-Ejecución depende de la estabilidad de todos los documentos previos.
Por ello, si cualquiera de los documentos DOC-1 a DOC-6 se reabre,
el DOC-7 debe pasar automáticamente a `bloqueado`,
sin excepción,
hasta que la cadena documental vuelva a quedar aprobada.

## Sobre este documento

Este mapa no debe entenderse como una plantilla decorativa
ni como una metodología abstracta separada del proyecto.
Su función es actuar como marco de control documental
y operativo para FerreKusi.

El valor del mapa no está en imponer rigidez innecesaria,
sino en asegurar que cada documento exista por una razón clara,
resuelva una pregunta concreta
y entregue una base suficiente para habilitar el siguiente paso
sin ambigüedad crítica.

En FerreKusi, este mapa cumple además una función de disciplina:
evita construir sobre supuestos inestables,
reduce contradicciones entre artefactos
y permite que la ejecución asistida por IA
se mantenga dentro de límites documentales verificables.

Un orquestador que comprende este mapa
no improvisa arquitectura, alcance ni prioridades.
Primero valida, luego alinea
y solo después habilita construcción.

---

## Protocolo de actualización del mapa

Este documento debe actualizarse cuando ocurra
alguna de las siguientes situaciones:

- cambia de forma relevante la estructura documental del proyecto;
- se modifica el stack técnico aprobado;
- aparece una nueva restricción funcional, técnica o académica
  que altera el flujo de construcción;
- se detecta una inconsistencia recurrente
  que el mapa actual no previene;
- el proceso real de revisión, aprobación o ejecución
  demuestra que falta una regla de control importante;
- se redefine el punto exacto en que la documentación
  habilita diseño, implementación o validación.

### Regla de versionado del mapa

Cada actualización debe reflejarse en la versión del documento:

- `PARCHE` para correcciones menores de redacción o claridad;
- `MENOR` para ajustes de reglas, estructura o flujo;
- `MAYOR` para cambios de enfoque,
  incorporación de nuevas etapas
  o redefinición del papel del orquestador en el proyecto.

Toda actualización debe dejar trazabilidad
de qué cambió,
por qué cambió
y qué impacto tiene sobre los documentos ya existentes.

---

## Cierre del mapa de desarrollo documental y de ejecución

El mapa de desarrollo se considera correcto
cuando permite responder con claridad:

- qué documento corresponde trabajar ahora;
- qué condición habilita su inicio;
- qué relación mantiene con los anteriores;
- qué criterio determina su cierre;
- y qué efecto produce su aprobación o reapertura
  sobre el resto del sistema documental.

En FerreKusi, el objetivo de este mapa
no es producir documentos por cumplimiento formal,
sino construir una cadena de decisiones coherente
que haga viable una ejecución técnica seria,
verificable y defendible.

Cuando el mapa funciona correctamente,
la construcción deja de depender de interpretación libre.
El software ya no nace de intuiciones aisladas,
sino de una secuencia controlada de decisiones aprobadas,
restricciones explícitas
y criterios de calidad ya definidos.


