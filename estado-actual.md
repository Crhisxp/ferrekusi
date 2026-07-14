---
version: 0.2.0
estado: activo
titulo: Estado actual del proyecto — punto de retomada operativa
proyecto: FerreKusi
fecha-inicio: 2026-07-08
actualizado-por: agente
---

# Estado actual — FerreKusi

> Este archivo es de lectura obligatoria antes de retomar cualquier trabajo.
> No es un documento de planificación ni un historial extenso.
> Es el punto exacto de continuidad operativa del proyecto.
>
> Su función es indicar en qué estado real se encuentra FerreKusi,
> qué parte está habilitada para avanzar,
> qué tarea está en curso
> y qué bloqueos impiden continuar, si existen.

---

## §1 Identidad del proyecto

    Nombre del proyecto: FerreKusi
    Tipo de sistema: POS + portal web + backoffice administrativo
    Stack base: React SPA (Vite + TypeScript + Tailwind CSS) · Node.js + TypeScript (Clean Architecture) · PostgreSQL (Supabase) · Vercel
    Fecha de inicio de construcción: 2026-07-08
    Ruta de documentos: /home/crhistian/Projects/FerreKusi
    Documento rector de ejecución: DOC-7-Ejecucion

---

## §2 Estado documental

| Documento | Versión | Estado |
|---|---|---|
| [DOC-1-PRD](file:///home/crhistian/Projects/FerreKusi/DOC-1-PRD.md) | 0.2.0 | aprobado |
| [DOC-2-TRD](file:///home/crhistian/Projects/FerreKusi/DOC-2-TRD.md) | 0.1.6 | aprobado |
| [DOC-3-UI/UX](file:///home/crhistian/Projects/FerreKusi/DOC-3-UI-UX.md) | 0.1.0 | aprobado |
| [DOC-4-AppFlow](file:///home/crhistian/Projects/FerreKusi/DOC-4-AppFlow.md) | 0.1.0 | aprobado |
| [DOC-5-Backend](file:///home/crhistian/Projects/FerreKusi/DOC-5-Backend.md) | 0.1.0 | aprobado |
| [DOC-6-Plan](file:///home/crhistian/Projects/FerreKusi/DOC-6-Plan.md) | 0.1.0 | aprobado |
| [DOC-7-Ejecucion](file:///home/crhistian/Projects/FerreKusi/DOC-7-Ejecucion.md) | 1.0.0 | aprobado |

Regla operativa:
si alguno de los 7 documentos no está en estado `aprobado`,
no se habilita construcción de código
y el agente debe detenerse
para reportar la situación al orquestador.

---

## §3 Estado operativo actual

    Fase actual (según DOC-6): Hito 1 — Core de Datos e Infraestructura Base (Sprint 1)
    Frente activo: infraestructura / base de datos / pipeline
    Tipo de trabajo actual: inicialización y preparación operativa

    Unidad operativa actual:
    Inicialización de estado operativo base para habilitar el desarrollo

    Criterio habilitante:
    Aprobación formal de toda la cadena documental (DOC-1 a DOC-7)

---

## §4 Trazabilidad de trabajo inmediato

### Última tarea completada

    ID: TAREA-PORTAL-PEDIDOS
    Descripción: Diagnóstico y corrección del flujo de pedidos web de extremo a extremo, levantamiento de base de datos local y corrección de semillas de base de datos.
    Evidencia de cierre: Inicialización de PostgreSQL local con sockets de usuario sin privilegios root, corrección de UUIDs inválidos (no hexadecimales) en el script de semillas SQL, carga exitosa de las migraciones, y mapeo de los Value Objects serializados en el frontend del portal. Pedido web registrado de extremo a extremo con persistencia real verificada en tablas de BD.

### Tarea en curso

    ID: NINGUNA
    Descripción: Ninguna (Pedidos web restaurados de extremo a extremo)
    Estado: finalizada
    Avance resumido: Restauración del flujo del portal cliente con persistencia local real.

### Tarea siguiente

    ID: NINGUNA
    Descripción: Ninguna
    Depende de: Ninguna

---

## §5 Decisiones operativas ya tomadas

> Esta sección registra decisiones puntuales
> que no quedaron explicitadas con suficiente detalle
> en los 7 documentos,
> pero que ya fueron resueltas por el orquestador
> y no deben volver a discutirse en cada sesión.

| Fecha | Decisión | Resuelta por |
|---|---|---|
| 2026-07-08 | ADR-001: Adopción de React (SPA) + Vite frente a Next.js para mostrador y portal. | orquestador (TRD) |
| 2026-07-08 | ADR-002: Backend en Node.js + TypeScript (Clean Architecture) para aislar reglas críticas. | orquestador (TRD) |
| 2026-07-08 | ADR-004: Tabla de auditoría inmutable de inventario (`inventario_movimientos`) para kárdex. | orquestador (TRD) |
| 2026-07-08 | ADR-005: IndexedDB + Service Worker para persistencia y degradación offline en el POS. | orquestador (TRD) |
| 2026-07-08 | RLS en Supabase: Todo acceso sensible del backend se realiza de forma autenticada. | orquestador (TRD) |

---

## §6 Bloqueos activos

Sin bloqueos activos — continuidad habilitada.

---

## §7 Última actualización

    Fecha: 2026-07-09
    Actualizado por: agente
    Resumen de la sesión:
    Completada la restauración del portal web y persistencia de base de datos. Se detectó que el PostgreSQL local estaba apagado y requería privilegios root. Se solventó inicializando un clúster local de Postgres en el workspace (`local_db/`) con configuración de socket de usuario. Se corrigió un error crítico en el script SQL de semillas donde los UUIDs contenían caracteres no hexadecimales (ej. letras `g-l`). Se incorporó el flag nativo `--env-file` en el comando `dev` para levantar el backend de forma segura y se mapearon los Value Objects (`precio_unitario`, `stock_real`) de la API en el frontend del portal para prevenir fallas de renderizado. Flujo probado de extremo a extremo con éxito.