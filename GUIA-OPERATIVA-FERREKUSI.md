# Guía Operativa de Inicialización, Ejecución y Diagnóstico del Sistema FerreKusi

## 1. Propósito del documento
Este documento constituye la guía de referencia técnica y operativa para desarrolladores, evaluadores y administradores del sistema FerreKusi. Proporciona instrucciones detalladas paso a paso para la inicialización desde cero, arranque local, validación de la suite de pruebas unitarias e integración, análisis de cobertura del código y diagnóstico/resolución de incidencias comunes de la plataforma.

---

## 2. Arquitectura operativa resumida del sistema
FerreKusi está estructurado bajo una arquitectura de monorepo gestionada por npm workspaces que consta de tres componentes principales y una base de datos relacional externa:

*   **apps/backend:** Núcleo de lógica de negocio y API REST desarrollado en Node.js, TypeScript y Arquitectura Hexagonal. Expone puertos abstractos para persistencia y maneja transacciones atómicas a nivel de infraestructura.
*   **apps/pos:** Terminal interactiva para el mostrador físico (cajero). Funciona como una Single Page Application (SPA) con React, Vite y TypeScript. Diseñada bajo un tema oscuro, incluye resiliencia offline basada en un Service Worker para cachear la UI y una base de datos IndexedDB local para almacenar la cola de transacciones pendientes y el catálogo.
*   **apps/portal:** Portal web público orientado a clientes. Desarrollado como una React SPA con tema claro. Permite consultar el catálogo general de materiales y registrar pedidos asíncronos sujetos a preparación y validación física en tienda con un SLA rígido de 48 horas.
*   **Base de datos:** Motor PostgreSQL (gestionado remotamente en Supabase o de forma local). La estructura de tablas se inicializa mediante scripts SQL de migración directa.

---

## 3. Requisitos previos exactos
Para ejecutar y compilar el sistema de forma local, el entorno debe contar con:

*   **Node.js:** Versión LTS recomendada (>= v20.x.x o v22.x.x).
*   **npm:** Versión >= 10.x.x.
*   **Base de datos:** Instancia activa de PostgreSQL (v14 o superior) con credenciales de superusuario para creación de tablas y relaciones.
*   **Puertos por defecto:**
    *   `3000`: Backend API Server.
    *   `3001`: Frontend Terminal POS (Mostrador).
    *   `3002`: Frontend Portal Web de Clientes.
*   **Variables de entorno:**
    *   `DATABASE_URL`: URI de conexión segura a PostgreSQL (obligatoria para el backend).
    *   `PORT`: Puerto de escucha del backend (opcional, por defecto `3000`).
*   **Sistemas operativos compatibles:** Linux, macOS y Windows Subsystem for Linux (WSL).

---

## 4. Estructura del repositorio
A continuación se detalla la jerarquía de directorios clave del monorepo:

```text
/ (Raíz del monorepo)
├── package.json (Configuración de workspaces globales de npm)
├── estado-actual.md (Bitácora operativa del proyecto)
├── GUIA-OPERATIVA-FERREKUSI.md (Esta guía)
└── apps/
    ├── backend/ (API Node.js + TS)
    │   ├── package.json
    │   ├── tsconfig.json
    │   ├── vitest.config.ts (Configuración de pruebas y exclusiones de cobertura)
    │   └── src/
    │       ├── domain/ (Entidades, Value Objects e invariantes matemáticas)
    │       ├── application/ (Casos de uso e interfaces de puertos)
    │       ├── infrastructure/ (Persistencia Pg, Pool y Transaction Manager)
    │       └── presentation/ (Controladores HTTP Express y API Router)
    ├── pos/ (Terminal Mostrador SPA)
    │   ├── package.json
    │   ├── vite.config.ts
    │   ├── index.html
    │   ├── public/
    │   │   └── sw.js (Service Worker para caché estático)
    │   └── src/
    │       ├── main.tsx (Registro del Service Worker e inicialización)
    │       ├── App.tsx (UI tema oscuro, shortcuts de teclado y eventos de red)
    │       └── infrastructure/
    │           └── offline/ (Gestor IndexedDbStore y motor OfflineManager)
    └── portal/ (Portal Web Clientes SPA)
        ├── package.json
        ├── vite.config.ts
        ├── index.html
        └── src/
            ├── main.tsx
            ├── App.tsx (UI tema claro y llamadas HTTP POST /ordenes)
            └── index.css (Estilos globales con variables css de paleta clara)
```

---

## 5. Inicialización completa desde cero

### 5.1 Clonar repositorio
Clonar el repositorio del proyecto en una ruta local sin espacios en el nombre de las carpetas:
```bash
git clone <URL_DEL_REPOSITORIO> FerreKusi
cd FerreKusi
```

### 5.2 Instalar dependencias
La instalación de dependencias debe ejecutarse exclusivamente desde la raíz del monorepo para que npm enlace correctamente los enlaces simbólicos de los workspaces de los subproyectos:
```bash
npm install
```
*Si la instalación genera errores, verificar que no existan bloqueos de permisos locales o versiones antiguas de Node.js instaladas en el sistema.*

### 5.3 Configurar variables de entorno
1. En la ruta `apps/backend/` crear un archivo con el nombre exacto `.env`.
2. Definir la cadena de conexión de base de datos sin comillas:
   ```text
   DATABASE_URL=postgresql://usuario:clave@host:puerto/base_de_datos
   ```
   > [!IMPORTANT]
   > Queda estrictamente prohibido versionar o subir archivos `.env` reales al repositorio para evitar la filtración de secretos.

### 5.4 Preparar base de datos
Para proyectos con migraciones SQL manuales o estructuradas:
1. Validar la existencia de archivos `.sql` en el repositorio para creación de tablas (`productos`, `cajas_turnos`, `ventas`, `venta_detalles`, `inventario_movimientos`, `ordenes_web` y `orden_detalles`).
2. Si no existe un comando automatizado para ejecutar las migraciones, conectarse al cliente PostgreSQL (ej: `psql` o pgAdmin) con la URL configurada y ejecutar secuencialmente los scripts SQL de base provistos en el proyecto.
3. Verificar la creación correcta de las tablas ejecutando una consulta rápida:
   ```sql
   SELECT * FROM productos;
   ```

### 5.5 Arrancar backend
Para ejecutar el servidor de la API REST del backend en modo de desarrollo:
```bash
npm run dev -w apps/backend
```
Para validar su correcto arranque, realizar un sanity check a través del navegador o `curl` en la terminal:
```bash
curl http://localhost:3000/health
# Respuesta esperada: {"status":"ok","timestamp":"..."}
```

### 5.6 Arrancar frontend POS
Para ejecutar la terminal de mostrador del cajero:
```bash
npm run dev -w apps/pos
```
1. Ingresar en el navegador a `http://localhost:3001`.
2. Verificar que se cargue la interfaz en modo oscuro.
3. Presionar la tecla `F2` para validar que el foco se asigne automáticamente a la barra de búsqueda de productos.

### 5.7 Arrancar portal web
Para iniciar el portal de pedidos para clientes:
```bash
npm run dev -w apps/portal
```
1. Ingresar en el navegador a `http://localhost:3002`.
2. Verificar que se muestre el catálogo de materiales en base clara.
3. Seleccionar productos, llenar el teléfono, seleccionar modalidad de entrega y presionar "Enviar Pedido Web" para verificar la integración de red.

---

## 6. Orden recomendado de arranque
Para garantizar la inicialización del sistema sin fallos de dependencias en caliente, siga estrictamente el siguiente orden:

1.  **Base de datos PostgreSQL:** Debe estar en línea y accesible antes que cualquier componente para evitar que el backend aborte su ejecución al fallar la conexión inicial del Pool.
2.  **Servidor Backend:** Levantar este servicio en segundo lugar para asegurar que cuando los clientes POS y Portal carguen, los proxies HTTP de Vite (`/api/v1`) apunten a un servicio en escucha activo.
3.  **Terminal POS / Portal Web:** Estos clientes pueden iniciarse indistintamente al final, ya que el POS soporta resiliencia y el Portal manejará el catálogo semilla si el backend no responde momentáneamente.

---

## 7. Comandos de trabajo diario

A continuación se presenta la tabla de comandos oficiales del proyecto, los cuales deben ser ejecutados en la raíz o especificando los workspaces correspondientes:

| Objetivo | Comando | Directorio de ejecución | Resultado esperado |
| :--- | :--- | :--- | :--- |
| Instalar dependencias globales | `npm install` | Raíz del monorepo | Carpeta `node_modules` enlazada y configurada. |
| Iniciar Backend | `npm run dev -w apps/backend` | Raíz del monorepo | Servidor activo en puerto 3000 con logs de consola. |
| Iniciar Terminal POS | `npm run dev -w apps/pos` | Raíz del monorepo | Servidor de desarrollo Vite activo en puerto 3001. |
| Iniciar Portal Web | `npm run dev -w apps/portal` | Raíz del monorepo | Servidor de desarrollo Vite activo en puerto 3002. |
| Compilar Backend | `npm run build -w apps/backend` | Raíz del monorepo | Archivos transpilaos a JS listos en `/dist`. |
| Compilar Terminal POS | `npm run build -w apps/pos` | Raíz del monorepo | Compilación de producción optimizada lista en `/dist`. |
| Compilar Portal Web | `npm run build -w apps/portal` | Raíz del monorepo | Compilación de producción optimizada lista en `/dist`. |
| Ejecutar todas las pruebas | `npm test` | Raíz del monorepo | Ejecución de todas las pruebas de backend y frontend. |
| Cobertura de Backend | `npm run test:coverage -w apps/backend` | Raíz del monorepo | Análisis de cobertura e impresión de reporte v8. |

---

## 8. Ejecución de pruebas

El monorepo cuenta con suites de pruebas unitarias de dominio y de aplicación, así como de integración HTTP para controladores Express mediante `supertest`.

*   **Ejecutar pruebas del Backend:**
    ```bash
    npm run test -w apps/backend
    ```
*   **Ejecutar pruebas de la lógica POS:**
    ```bash
    npm run test -w apps/pos
    ```
*   **Interpretación de salidas:**
    *   **Salida verde (Test passed):** Significa que el código cumple con todas las invariantes matemáticas, validaciones de stock, reglas de caja y flujos transaccionales simulados.
    *   **Fallo de pruebas:** Indica que una alteración en la lógica rompió un invariante o un contrato.
*   **Diagnóstico de roturas:**
    1. Revisar la traza de error en consola (Vitest indica detalladamente la línea y el valor esperado vs recibido).
    2. Comprobar si los contratos de DTOs o de firmas de funciones cambiaron y actualizar la suite de pruebas correspondiente.

---

## 9. Cobertura de código

El proyecto mantiene un **Quality Gate del 95%** para asegurar la calidad de la lógica central transaccional (Value Objects, Entidades y Casos de Uso del Backend).

*   **Ejecutar análisis de cobertura:**
    ```bash
    npm run test:coverage -w apps/backend
    ```
*   El reporte detallado se muestra en consola e indica porcentajes en cuatro dimensiones: Statements, Branches, Functions y Lines.
*   Las exclusiones del análisis de cobertura están configuradas dentro del archivo `vitest.config.ts` de `apps/backend` (por ejemplo, omitiendo infraestructura y presentación si no se requiere auditar la UI de desarrollo rápido).

### 9.1 Procedimiento cuando la cobertura falla
Si el análisis de cobertura arroja un porcentaje menor al 95%:
1.  **Identificar el archivo afectado:** Examinar la tabla del reporte en consola. Las líneas desprovistas de pruebas se listan bajo la columna `Uncovered Line #s`.
2.  **Diseñar pruebas faltantes:** Escribir casos de prueba unitarios en el archivo `.test.ts` del directorio para forzar la ejecución de las ramas (branches) y sentencias (statements) sin cubrir.
3.  **No alterar los límites:** Validar que no se hayan modificado de forma fraudulenta los umbrales configurados en `vitest.config.ts`.
4.  **Re-evaluar localmente:** Ejecutar nuevamente el comando de cobertura hasta superar el quality gate antes de subir cambios.

---

## 10. Verificación de build y entrega
Antes de proceder con el despliegue del sistema o una demostración, ejecute la siguiente lista de comandos secuenciales para validar la integridad completa:

```bash
# 1. Limpieza de dependencias y reinstalación limpia
npm ci

# 2. Compilar todos los proyectos del monorepo
npm run build -w apps/backend
npm run build -w apps/pos
npm run build -w apps/portal

# 3. Ejecución y aprobación de todas las pruebas
npm test

# 4. Asegurar cobertura mínima aprobada
npm run test:coverage -w apps/backend

# 5. Abra un index mas detallado
npm run test:coverage -w apps/backend && xdg-open apps/backend/coverage/index.html
```
---

## 11. Manejo de errores y troubleshooting

### 11.1 npm install falla
*   **Síntoma:** Error de permisos de archivos o conflictos en dependencias.
*   **Causas probables:** Versión incompatible de Node.js, bloqueos de procesos npm o caché dañada.
*   **Diagnóstico:** Ejecutar `node -v` y comprobar versión (LTS recomendada).
*   **Acción correctiva:** Limpiar caché e intentar reinstalar:
    ```bash
    npm cache clean --force
    rm -rf node_modules package-lock.json
    npm install
    ```

### 11.2 El backend no levanta
*   **Síntoma:** El servidor se detiene inmediatamente tras arrancar arrojando excepciones por consola.
*   **Causas probables:** Variable `DATABASE_URL` ausente o incorrecta en `.env`, puerto `3000` ya en uso.
*   **Diagnóstico:** Inspeccionar los logs arrojados en la consola.
*   **Acción correctiva:** Validar la existencia del archivo `.env` en `apps/backend/` y verificar que el puerto no esté en uso.

### 11.3 El frontend POS no conecta con backend
*   **Síntoma:** Peticiones HTTP de cobro o sincronización devuelven código `502 Bad Gateway` o fallan de forma persistente.
*   **Causas probables:** El servidor backend está apagado, o el proxy configurado en `vite.config.ts` apunta a un host/puerto erróneo.
*   **Diagnóstico:** Comprobar si `http://localhost:3000/health` está respondiendo.
*   **Acción correctiva:** Iniciar el backend en una terminal independiente antes de cargar el POS.

### 11.4 El portal no muestra productos
*   **Síntoma:** Catálogo vacío en el portal de clientes con errores de red en consola.
*   **Causas probables:** Backend inactivo o base de datos sin registros en la tabla `productos`.
*   **Diagnóstico:** Revisar la pestaña "Network" de las herramientas de desarrollador del navegador.
*   **Acción correctiva:** Cargar productos iniciales en la base de datos o verificar que el proxy de Vite en el puerto `3002` esté funcionando.

### 11.5 No se pueden registrar pedidos
*   **Síntoma:** Al dar clic en "Enviar Pedido Web" se muestra un error de servidor o de validación de formulario.
*   **Causas probables:** Teléfono vacío o falta de dirección al seleccionar "Despacho a Obra" (validación de dominio).
*   **Diagnóstico:** Revisar si el payload enviado en la petición POST cumple con los DTOs de `RegistrarPedidoWebRequest`.
*   **Acción correctiva:** Proporcionar los datos obligatorios requeridos para la modalidad de entrega seleccionada.

### 11.6 Las pruebas fallan
*   **Síntoma:** La terminal muestra errores en rojo al ejecutar la suite de vitest.
*   **Causas probables:** Modificaciones en las invariantes de negocio o tipos del dominio sin actualizar los archivos `.test.ts`.
*   **Diagnóstico:** Examinar la traza detallada de Vitest para localizar el archivo y línea exactos del fallo.
*   **Acción correctiva:** Ajustar la lógica del test o corregir la implementación para respetar las reglas de negocio establecidas.

### 11.7 La cobertura no supera el umbral
*   **Síntoma:** La ejecución de cobertura de backend finaliza arrojando código de error debido a baja cobertura.
*   **Causas probables:** Lógica transaccional nueva agregada en la capa de aplicación o de dominio sin pruebas unitarias.
*   **Diagnóstico:** Localizar en la tabla de cobertura las líneas indicadas bajo `Uncovered Line #s`.
*   **Acción correctiva:** Escribir pruebas unitarias que obliguen al hilo de ejecución a transitar por dichas líneas y bifurcaciones.

### 11.8 Problemas con variables de entorno
*   **Síntoma:** Excepción "connection string must be a string" o fallos de conexión a la base de datos.
*   **Causas probables:** Archivo `.env` mal nombrado, mal ubicado, o variables sin exportar.
*   **Diagnóstico:** Comprobar que `.env` está en la raíz de `apps/backend/` y posee la clave `DATABASE_URL`.
*   **Acción correctiva:** Renombrar y configurar adecuadamente el archivo en la ruta del servidor backend.

### 11.9 Problemas de puertos ocupados
*   **Síntoma:** Error `EADDRINUSE: address already in use :::3000`.
*   **Causas probables:** Una instancia previa del backend o de otro servidor está escuchando en el puerto 3000.
*   **Diagnóstico:** Ejecutar comando en terminal Linux para identificar el PID:
    ```bash
    lsof -i :3000
    ```
*   **Acción correctiva:** Matar el proceso huérfano:
    ```bash
    kill -9 <PID>
    ```

### 11.10 Errores de build
*   **Síntoma:** La compilación de TypeScript o Vite falla durante el empaquetado.
*   **Causas probables:** Errores sintácticos de TypeScript, importaciones no resueltas (extensiones `.js` faltantes en módulos ES) o variables sin usar.
*   **Diagnóstico:** Leer el primer error reportado por el compilador `tsc`.
*   **Acción correctiva:** Corregir las discrepancias de tipos o agregar las extensiones relativas correspondientes en las sentencias `import`.

---

## 12. Checklist de arranque limpio
Asegúrese de marcar todos los puntos antes de operar el sistema:

*   [ ] Node.js v20+ o v22+ en uso.
*   [ ] Dependencias globales del monorepo instaladas (`npm install`).
*   [ ] Archivo `.env` configurado en `apps/backend/`.
*   [ ] Base de datos PostgreSQL iniciada y accesible.
*   [ ] Tablas creadas mediante ejecución de migraciones SQL.
*   [ ] Backend en ejecución (`npm run dev -w apps/backend`) y sanity check en verde.
*   [ ] POS en ejecución (`npm run dev -w apps/pos`).
*   [ ] Portal en ejecución (`npm run dev -w apps/portal`).

---

## 13. Checklist previo a entrega o demo
Lista de verificación final para auditoría y puesta a punto:

*   [ ] Ejecutar `npm run build` en todos los workspaces y validar que no hay errores de transpilación.
*   [ ] Ejecutar `npm test` y verificar que las 61 pruebas unitarias y de integración finalizan con éxito.
*   [ ] Confirmar cobertura mínima ejecutando `npm run test:coverage -w apps/backend` superando el 95%.
*   [ ] Validar que no hay contraseñas, tokens ni credenciales hardcodeadas en ningún archivo del código fuente.
*   [ ] Probar flujo de cobro online y offline en el POS.
*   [ ] Realizar un pedido en el Portal y verificar su correcto almacenamiento en la cola del backend.

---

## 14. Buenas prácticas operativas
*   **Variables de Entorno para Todo Secreto:** Jamás exponga llaves privadas o cadenas de conexión en el código que se sube al repositorio.
*   **TDD y Cobertura Local:** Escriba las pruebas a la par que la funcionalidad; nunca intente integrar código sin pasar primero el quality gate de cobertura.
*   **Evidencias de Cierre:** No dé por finalizada ninguna tarea sin documentar la ejecución de pruebas y cambios en el archivo `estado-actual.md`.
