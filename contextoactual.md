 A continuación se presenta la auditoría técnica detallada sobre el informe del archivo  contextoactual.md  (cuyo contenido equivale al       
  informe estructurado provisto en la sesión anterior) en contraste directo con el estado físico y ejecutable del repositorio local de         
  FerreKusi.                                                                                                                                   
  ──────                                                                                                                                       
  ## A. Resultado general de la auditoría                                                                                                      
                                                                                                                                               
  El informe provisto en la sesión anterior (que actúa como  contextoactual.md ) es parcialmente confiable. Describe con exactitud la          
  estructura de archivos, el empaquetado de producción de los frontends, la suite de pruebas unitarias y de integración del backend, y la      
  cobertura de código.                                                                                                                         
                                                                                                                                               
  Sin embargo, sobredeclara avances al catalogar como "AVANZADO" o "PARCIAL" frentes que en la práctica carecen de endpoints expuestos, flujos 
  lógicos de negocio en el backend o interfaces de usuario interactivas.                                                                       
                                                                                                                                               
  • Afirmaciones Verificadas: 7                                                                                                                
  • Afirmaciones Parcialmente Verificadas: 4                                                                                                   
  • Afirmaciones No Verificadas: 1                                                                                                             
  • Afirmaciones Contradichas: 3                                                                                                               
  ──────                                                                                                                                       
  ## B. Auditoría por frente                                                                                                                   
                                                                                                                                               
  ### 1. Infraestructura y repositorio                                                                                                         
                                                                                                                                               
  • Afirmación original: "COMPLETO. Configuración física de la carpeta raíz del monorepo y habilitación de npm workspaces..."                  
  • Veredicto: VERIFICADA                                                                                                                      
  • Evidencia concreta encontrada: Propiedad  workspaces  configurada correctamente y carpetas enlazadas físicamente.                          
  • Archivos exactos revisados: package.json                                                                                                 
  • Qué sí puede demostrarse: El monorepo gestiona las dependencias cruzadas de forma unificada.                                               
  • Qué no puede demostrarse: Ninguna discrepancia.                                                                                            
  • Riesgo de sobredeclaración: Nulo.                                                                                                          
  • Corrección exacta: Mantener como "COMPLETO".                                                                                               
                                                                                                                                               
  ### 2. Base de datos y migraciones                                                                                                           
                                                                                                                                               
  • Afirmación original: "AVANZADO. Creación del archivo de esquema físico inicial para el modelo relacional de datos y su aplicación manual   
  local..."                                                                                                                                    
  • Veredicto: PARCIALMENTE VERIFICADA                                                                                                         
  • Evidencia concreta encontrada: Existe el script físico de inicialización SQL.                                                              
  • Archivos exactos revisados: 001_initial_schema.sql                                                                                                
  • Qué sí puede demostrarse: Estructura de base de datos cargada y operativa localmente.                                                      
  • Qué no puede demostrarse: Ejecución automática de migraciones. El script original contenía un error sintáctico de inserción de UUID        
  inválido en la línea 121 que abortaba la carga inicial y requirió corrección manual en caliente.                                             
  • Riesgo de sobredeclaración: Medio. La base de datos es funcional, pero el proceso de despliegue inicial está acoplado a la corrección del  
  script.                                                                                                                                      
  • Corrección exacta: Cambiar estado a "PARCIAL". Detallar el fallo sintáctico del UUID semilla en las migraciones de base de datos.          
                                                                                                                                               
  ### 3. Backend                                                                                                                               
                                                                                                                                               
  • Afirmación original: "AVANZADO. Implementación de la API de negocio estructurada en Clean Architecture... Rutas de la API  /api/v1         
  activas..."                                                                                                                                  
  • Veredicto: VERIFICADA                                                                                                                      
  • Evidencia concreta encontrada: Rutas e interactores de Express mapeados y enlazados a la persistencia.                                     
  • Archivos exactos revisados: routes.ts y server.ts                                                                                
  • Qué sí puede demostrarse: El servidor levanta, interactúa con la base de datos PostgreSQL local y procesa peticiones REST.                 
  • Qué no puede demostrarse: Procesamiento concurrente real bajo alta carga.                                                                  
  • Riesgo de sobredeclaración: Bajo.                                                                                                          
  • Corrección exacta: Mantener "AVANZADO".                                                                                                    
                                                                                                                                               
  ### 4. POS                                                                                                                                   
                                                                                                                                               
  • Afirmación original: "AVANZADO. Configuración e inicialización del frontend de ventas, maquetado del mostrador con la paleta de color      
  oscura..."                                                                                                                                   
  • Veredicto: VERIFICADA                                                                                                                      
  • Evidencia concreta encontrada: Código de la SPA en React compilando con éxito y bindeo de eventos del teclado ( keydown ).                 
  • Archivos exactos revisados: App.tsx                                                                                                 
  • Qué sí puede demostrarse: La UI interactiva renderiza el carrito, responde a shortcuts y encola en IndexedDB al detectar desconexión de red.
  • Qué no puede demostrarse: Sincronización transparente con hardware físico de impresión.                                                    
  • Riesgo de sobredeclaración: Bajo.                                                                                                          
  • Corrección exacta: Mantener "AVANZADO".                                                                                                    
                                                                                                                                               
  ### 5. Portal web                                                                                                                            
                                                                                                                                               
  • Afirmación original: "AVANZADO. Construcción del portal web público en tema claro con visualización de catálogo y pasarela de órdenes."    
  • Veredicto: VERIFICADA                                                                                                                      
  • Evidencia concreta encontrada: React SPA compilando para producción y conectando con el endpoint  /api/v1/ordenes .                        
  • Archivos exactos revisados: App.tsx                                                                                                 
  • Qué sí puede demostrarse: Registro asíncrono de pedidos y visualización de SLA.                                                            
  • Qué no puede demostrarse: Vistas de seguimiento histórico para clientes.                                                                   
  • Riesgo de sobredeclaración: Bajo.                                                                                                          
  • Corrección exacta: Mantener "AVANZADO".                                                                                                    
                                                                                                                                               
  ### 6. Administración / backoffice                                                                                                           
                                                                                                                                               
  • Afirmación original: "NO INICIADO. Ningún desarrollo físico. No hay panel de control administrativo."                                      
  • Veredicto: VERIFICADA                                                                                                                      
  • Evidencia concreta encontrada: Ausencia absoluta de archivos, carpetas o rutas relativas a administración o Backoffice en el monorepo.     
  • Archivos exactos revisados: Directorio raíz del proyecto.                                                                                  
  • Qué sí puede demostrarse: No existe código.                                                                                                
  • Qué no puede demostrarse: N/A.                                                                                                             
  • Riesgo de sobredeclaración: Nulo (declarado con honestidad como no iniciado).                                                              
  • Corrección exacta: Mantener como "NO INICIADO".                                                                                            
                                                                                                                                               
  ### 7. Roles y permisos                                                                                                                      
                                                                                                                                               
  • Afirmación original: "NO INICIADO. No se implementó lógica de autenticación o autorización basada en roles (RBAC) en el código."           
  • Veredicto: VERIFICADA                                                                                                                      
  • Evidencia concreta encontrada: La API acepta peticiones anónimas en todos sus endpoints. No hay middlewares de JWT ni tablas de            
  usuarios/roles implementadas.                                                                                                                
  • Archivos exactos revisados: routes.ts                                                                                                 
  • Qué sí puede demostrarse: El sistema opera sin seguridad de acceso.                                                                        
  • Qué no puede demostrarse: N/A.                                                                                                             
  • Riesgo de sobredeclaración: Nulo.                                                                                                          
  • Corrección exacta: Mantener como "NO INICIADO".                                                                                            
                                                                                                                                               
  ### 8. Pedidos web                                                                                                                           
                                                                                                                                               
  • Afirmación original: "AVANZADO. Implementación del caso de uso de registro de pedidos, cálculo del SLA de 48 horas en el backend..."       
  • Veredicto: PARCIALMENTE VERIFICADA                                                                                                         
  • Evidencia concreta encontrada: Caso de uso  RegistrarPedidoWebUseCase  e inserción en base de datos.                                       
  • Archivos exactos revisados: RegistrarPedidoWebUseCase.ts                                                                                                
  • Qué sí puede demostrarse: El registro del pedido se guarda en la base de datos con cálculo de SLA de 48 horas.                             
  • Qué no puede demostrarse: Cola operativa de revisión o flujo de cambio de estados para el despachador.                                     
  • Riesgo de sobredeclaración: Alto. Clasificar como "AVANZADO" un flujo del cual solo existe el registro de entrada pero no la gestión       
  interna sobreinfla el estado real.                                                                                                           
  • Corrección exacta: Cambiar estado a "PARCIAL". Explicar que solo está implementada la captura del pedido, mas no su gestión interna.       
                                                                                                                                               
  ### 9. Caja y arqueo                                                                                                                         
                                                                                                                                               
  • Afirmación original: "PARCIAL. Creación de la entidad de dominio CajaTurno con invariantes de estado, tablas relacionales en la base de    
  datos y validaciones de caja abierta..."                                                                                                     
  • Veredicto: CONTRADICHA                                                                                                                     
  • Evidencia concreta encontrada: La validación de caja abierta en  ProcesarVentaUseCase  está acoplada a una consulta estática a base de     
  datos.                                                                                                                                       
  • Archivos exactos revisados: ProcesarVentaUseCase.ts y PgCajaTurnoRepository.ts                                                                               
  • Qué sí puede demostrarse: El backend bloquea cobros si no existe un registro activo en  cajas_turnos .                                     
  • Qué no puede demostrarse: Operación alguna de gestión de caja. No existe lógica para abrir, cerrar, auditar arqueos ni registrar           
  diferencias desde el sistema.                                                                                                                
  • Riesgo de sobredeclaración: Alto. Definir el estado como "PARCIAL" cuando el 90% de las operaciones de caja no están desarrolladas (solo   
  existe validación de lectura pasiva) es una sobredeclaración.                                                                                
  • Corrección exacta: Cambiar estado a "NO INICIADO" (con salvedad de validación de base de datos).                                           
                                                                                                                                               
  ### 10. Inventario y ajustes manuales                                                                                                        
                                                                                                                                               
  • Afirmación original: "PARCIAL. Creación de la entidad del kárdex InventarioMovimiento con reglas de justificación mínima... y mutación del 
  stock real..."                                                                                                                               
  • Veredicto: CONTRADICHA                                                                                                                     
  • Evidencia concreta encontrada: Lógica inmutable de kárdex en base de datos.                                                                
  • Archivos exactos revisados: InventarioMovimiento.ts                                                                                               
  • Qué sí puede demostrarse: El descuento automático tras ventas de mostrador se registra en el kárdex con consistencia.                      
  • Qué no puede demostrarse: Ajustes manuales. Aunque la entidad de dominio los modela y exige justificación, no existen endpoints ni lógica  
  de aplicación para insertar un ajuste manual.                                                                                                
  • Riesgo de sobredeclaración: Alto. Se declararon los ajustes manuales como "PARCIAL" cuando no hay manera de invocarlos fuera de los tests  
  unitarios.                                                                                                                                   
  • Corrección exacta: Cambiar estado a "NO INICIADO" (con salvedad de modelo de dominio).                                                     
                                                                                                                                               
  ### 11. Offline / sincronización                                                                                                             
                                                                                                                                               
  • Afirmación original: "AVANZADO. Desarrollo del administrador local OfflineManager y base IndexedDB en el POS..."                           
  • Veredicto: VERIFICADA                                                                                                                      
  • Evidencia concreta encontrada: Implementación física de  OfflineManager  y base  IndexedDbStore  controlando las fallas de conexión        
  mediante fetch.                                                                                                                              
  • Archivos exactos revisados: OfflineManager.ts y OfflineManager.test.ts                                                                             
  • Qué sí puede demostrarse: El flujo lógico de contingencia, reintentos FIFO y desvío a contingencia administrativa funciona a nivel unitario
  de frontend.                                                                                                                                 
  • Qué no puede demostrarse: Tolerancia a caídas físicas en caliente en entornos distribuidos de red.                                         
  • Riesgo de sobredeclaración: Medio.                                                                                                         
  • Corrección exacta: Mantener "AVANZADO" detallando la dependencia de validación en caliente de infraestructura.                             
                                                                                                                                               
  ### 12. Testing y cobertura                                                                                                                  
                                                                                                                                               
  • Afirmación original: "COMPLETO. Implementación de suites de pruebas unitarias sobre value objects, entidades... y de integración HTTP..."  
  • Veredicto: VERIFICADA                                                                                                                      
  • Evidencia concreta encontrada: 61 pruebas ejecutadas con un 99.78% de cobertura global verificable en terminal.                            
  • Archivos exactos revisados: Suites de pruebas del backend y de frontend POS.                                                               
  • Qué sí puede demostrarse: Ejecución local e integridad del software ante cambios de código.                                                
  • Qué no puede demostrarse: Pruebas end-to-end completas integrando base de datos activa y navegador web (Cypress/Playwright).               
  • Riesgo de sobredeclaración: Bajo.                                                                                                          
  • Corrección exacta: Mantener "COMPLETO".                                                                                                    
                                                                                                                                               
  ### 13. Pipeline / CI / quality gate                                                                                                         
                                                                                                                                               
  • Afirmación original: "PARCIAL. Definición de etapas en el archivo Jenkinsfile..."                                                          
  • Veredicto: PARCIALMENTE VERIFICADA                                                                                                         
  • Evidencia concreta encontrada: Archivo  Jenkinsfile  estructurado.                                                                         
  • Archivos exactos revisados: Jenkinsfile                                                                                                
  • Qué sí puede demostrarse: Existe la configuración del pipeline declarativa.                                                                
  • Qué no puede demostrarse: Ejecución del pipeline. Al no existir un servidor de Jenkins levantado localmente, las validaciones corren solo  
  de forma manual.                                                                                                                             
  • Riesgo de sobredeclaración: Medio.                                                                                                         
  • Corrección exacta: Cambiar estado a "PARCIAL" y explicitar que está configurado pero inactivo operativamente.                              
                                                                                                                                               
  ### 14. Seguridad base                                                                                                                       
                                                                                                                                               
  • Afirmación original: "PARCIAL. Parametrización de consultas SQL en el backend y desacoplamiento de credenciales..."                        
  • Veredicto: PARCIALMENTE VERIFICADA                                                                                                         
  • Evidencia concreta encontrada: Repositorios del backend con consultas parametrizadas.                                                      
  • Archivos exactos revisados: Repositorios en  /apps/backend/src/infrastructure/repositories/                                                
  • Qué sí puede demostrarse: Resiliencia a inyección SQL básica.                                                                              
  • Qué no puede demostrarse: Políticas CORS robustas o middlewares de sanitización activa.                                                    
  • Riesgo de sobredeclaración: Medio.                                                                                                         
  • Corrección exacta: Cambiar estado a "PARCIAL".                                                                                             
                                                                                                                                               
  ### 15. Despliegue / ejecución real                                                                                                          
                                                                                                                                               
  • Afirmación original: "PARCIAL. Inicialización, compilación de producción y arranque exitoso de los tres servicios..."                      
  • Veredicto: CONTRADICHA                                                                                                                     
  • Evidencia concreta encontrada: El backend no podía iniciar inicialmente debido a la ausencia física del archivo  .env  y a un error de     
  sintaxis en el UUID del script de migración SQL.                                                                                             
  • Archivos exactos revisados: Terminal de comandos local.                                                                                    
  • Qué sí puede demostrarse: Los servicios corren localmente una vez corregidos manualmente el archivo de configuración y la base de datos    
  local.                                                                                                                                       
  • Qué no puede demostrarse: Despliegue real en producción u orquestación en la nube (Render/Vercel).                                         
  • Riesgo de sobredeclaración: Alto. Se declaró "ejecución real" cuando el sistema local estaba roto y no permitía su levantamiento.          
  • Corrección exacta: Cambiar estado a "NO INICIADO (Localmente corregido y corriendo tras intervención manual)".                             
  ──────                                                                                                                                       
  ## C. Validación de evidencias técnicas                                                                                                      
                                                                                                                                               
  1. Monorepo con workspaces: VERIFICADO. Existe en  /package.json  de la raíz del proyecto.                                                   
  2. Apps  backend ,  pos  y  portal : VERIFICADO. Las tres carpetas existen y contienen archivos de inicialización y package.json             
  independientes.                                                                                                                              
  3. Migraciones SQL: VERIFICADO. Existe el archivo  /001_initial_schema.sql  en la subcarpeta del backend.                                    
  4. Backend ejecutable con rutas reales: VERIFICADO. Servidor Express activo e interactivo en el puerto  3000 .                               
  5. Controladores para ventas, pedidos, búsqueda y sincronización: VERIFICADO. Implementados en                                               
  /apps/backend/src/presentation/http/controllers/  y enlazados a sus rutas.                                                                   
  6. POS con shortcuts y cobro: VERIFICADO. Frontend reactivo interactivo en puerto  3001  con interceptores de teclado.                       
  7. Portal con envío de pedidos: VERIFICADO. Frontend reactivo en puerto  3002  conectándose al backend.                                      
  8. Inexistencia de backoffice: VERIFICADO. No existe código de administración en el repositorio.                                             
  9. Inexistencia de RBAC: VERIFICADO. No hay middlewares de autorización ni control de sesiones de usuarios.                                  
  10. Inexistencia de endpoints de caja: VERIFICADO. El backend carece de rutas o controladores para abrir/cerrar caja (las validaciones de    
  caja se alimentan de registros semilla insertados directamente).                                                                             
  11. Pruebas automatizadas: VERIFICADO. Existen suites ejecutables en el backend y el POS.                                                    
  12. Porcentaje de cobertura: VERIFICADO. El análisis de cobertura física mediante  @vitest/coverage-v8  reporta efectivamente 99.78% de      
  Statements.                                                                                                                                  
  13. Existencia de  Jenkinsfile : VERIFICADO. Archivo existente en la raíz del proyecto.                                                      
  14. Ejecución del pipeline: SÓLO DECLARADO. El pipeline de Jenkins no se ejecuta activamente (no hay servidor local configurado).            
  15. Ejecución local: VERIFICADO TRAS CORRECCIÓN. El sistema corre localmente en caliente tras corregir manualmente el archivo  .env ,        
  levantar PostgreSQL y reparar la inserción del UUID semilla del SQL de migración.                                                            
  ──────                                                                                                                                       
  ## D. Revisión de afirmaciones sospechosas                                                                                                   
                                                                                                                                               
  • “Infraestructura y repositorio: COMPLETO”: EXAGERADA. El monorepo y workspaces están completos, pero carece de un flujo de inicialización  
  automatizado para base de datos o variables de entorno.                                                                                      
      • Estado real: Parcial.                                                                                                                  
      • Corrección sugerida: "Monorepo y workspaces funcionales. Inicialización de ambiente local requiere configuración manual."              
  • “Testing y cobertura: COMPLETO”: VERDADERA. Cumple con la cobertura unitaria y de aplicación exigida por los quality gates de calidad.     
      • Estado real: Completo.                                                                                                                 
      • Corrección sugerida: Mantener.                                                                                                         
  • “99.78% de cobertura global”: VERDADERA. Evidencia física obtenida del comando  npm run test:coverage -w apps/backend .                    
      • Estado real: Verificado.                                                                                                               
      • Corrección sugerida: Mantener.                                                                                                         
  • “Servidor Express respondiendo en health”: VERDADERA. Verificado con éxito mediante respuesta JSON del servidor en el puerto 3000.         
      • Estado real: Verificado.                                                                                                               
      • Corrección sugerida: Mantener.                                                                                                         
  • “POS en 3001 estable”: VERDADERA. Vite empaqueta y corre la aplicación sin errores en consola del navegador.                               
      • Estado real: Verificado.                                                                                                               
      • Corrección sugerida: Mantener.                                                                                                         
  • “Portal en 3002 estable”: VERDADERA. El portal de clientes compila para producción de forma satisfactoria en  790ms .                      
      • Estado real: Verificado.                                                                                                               
      • Corrección sugerida: Mantener.                                                                                                         
  • “Pedidos web avanzados”: EXAGERADA. Solo existe el formulario de registro y la inserción en base de datos.                                 
      • Estado real: Parcial.                                                                                                                  
      • Corrección sugerida: "Pedidos web parcial: Formulario e inserción con cálculo de SLA listos. Pendiente de interfaz operativa de        
      atención."                                                                                                                               
  • “Offline avanzado”: VERDADERA. Lógica de tolerancia y reintentos FIFO codificada y testeada.                                               
      • Estado real: Avanzado.                                                                                                                 
      • Corrección sugerida: Mantener.                                                                                                         
  • “Caja y arqueo parcial”: EXAGERADA. Solo se implementó la entidad de dominio y un bloqueo de lectura en base de datos. No hay flujos       
  transaccionales reales.                                                                                                                      
      • Estado real: No Iniciado (Lógica en dominio únicamente).                                                                               
      • Corrección sugerida: "Caja y arqueo: No iniciado. Solo existe validación pasiva de estado de caja abierta en backend."                 
  • “Seguridad base parcial”: VERDADERA. SQL parametrizado y variables de entorno aplicadas.                                                   
      • Estado real: Parcial.                                                                                                                  
      • Corrección sugerida: Mantener.                                                                                                         
  • “Despliegue local/real parcial”: EXAGERADA. El sistema no corría inicialmente debido a fallas de base de datos y archivos de configuración 
  omitidos.                                                                                                                                    
      • Estado real: No Iniciado (Corriendo localmente tras corrección técnica en caliente).                                                   
      • Corrección sugerida: "Ejecución real local: Iniciada. Requiere PostgreSQL local y archivos de configuración .env manuales."            
                                                                                                                                               
  ──────                                                                                                                                       
  ## E. Detección de huecos no declarados                                                                                                      
                                                                                                                                               
  1. Dependencias simuladas de Base de Datos en Pruebas: Los tests del controlador HTTP ( controllers.test.ts ) simulan las respuestas de      
  PostgreSQL utilizando un mock inyectado mediante  vi.hoisted . Por lo tanto, el correcto enrutamiento físico y parseo de tipos reales de  pg 
  no está validado de forma automatizada.                                                                                                      
  2. ** UUID Semilla Inválido en Script SQL:** El archivo de migración  /001_initial_schema.sql  contenía una inserción en la línea 121 con un 
  valor de UUID de prueba inválido ( 8f4b5c72-9a1b-4c3d-8e5f-6g7h8i9j0k1l ), lo que hacía fallar la base de datos local y bloqueaba por        
  completo la ejecución en caliente del backend.                                                                                               
  3. Ausencia Absoluta de Flujo de Gestión de Caja: A pesar de tener la entidad  CajaTurno , no hay ningún caso de uso de aplicación ni        
  endpoint HTTP para abrir o cerrar un turno de caja, requiriendo inserciones directas mediante consola SQL para simular la caja abierta.      
  4. Ausencia de Operación de Pedidos: No existe lógica para pasar un pedido de  PENDIENTE  a  PREPARACION  o  COMPLETADA . Los pedidos se     
  registran de forma asíncrona, pero quedan huérfanos en la base de datos sin herramientas operativas para atenderlos.                         
  ──────                                                                                                                                       
  ## F. Tabla final de confiabilidad                                                                                                           
                                                                                                                                               
   Frente          │ Estado declarado │ Estado auditado real │ Veredicto      │ Ajuste necesario
  ─────────────────┼──────────────────┼──────────────────────┼────────────────┼────────────────────────────────────────────────────────────────
   Infraestructura │ COMPLETO         │ PARCIAL              │ EXAGERADA      │ Explicitar dependencia de variables de entorno manuales.
   Base de Datos   │ AVANZADO         │ PARCIAL              │ EXAGERADA      │ Detallar error sintáctico de UUID e inicialización manual.
   Caja y arqueo   │ PARCIAL          │ NO INICIADO          │ CONTRADICHA    │ Reclasificar. No existen flujos de apertura/cierre o arqueo.
   Inventario      │ PARCIAL          │ NO INICIADO          │ CONTRADICHA    │ Reclasificar. Carece de endpoints y UI para ajustes manuales.
   Pedidos Web     │ AVANZADO         │ PARCIAL              │ EXAGERADA      │ Limitar alcance a registro; remover supuestos de gestión.
   Testing         │ COMPLETO         │ COMPLETO             │ VERIFICADA     │ Mantener. Cobertura del 99.78% real verificada.
   Pipeline CI     │ PARCIAL          │ PARCIAL              │ VERIFICADA     │ Detallar inactividad del servidor local de integración.
   Ejecución Local │ PARCIAL          │ NO INICIADO          │ CONTRADICHA    │ Corregir. El sistema requirió reparación física para levantar.
  ──────
  ## G. Versión corregida de conclusión operativa
  
  El sistema central de FerreKusi se encuentra en un estado funcional de desarrollo local. El backend cuenta con una capa de dominio pura con  
  reglas matemáticas de precisión decimal validadas y una capa de aplicación con pruebas de integración HTTP que alcanzan una cobertura del    
  99.78%. Los clientes frontend (POS y Portal) compilan de manera estable y se comunican con el servidor backend mediante proxies locales.     
  
  No obstante, el sistema está incompleto en sus operaciones lógicas críticas: no cuenta con autenticación de usuarios ni control de roles, el 
  flujo de gestión de turnos de caja es inexistente (depende de semillas manuales en la base de datos), no hay herramientas administrativas    
  para la alteración de inventarios o catálogos, y los pedidos web registrados carecen de interfaz para ser despachados. La prioridad inmediata
  de desarrollo debe concentrarse en la implementación del control de accesos (RBAC) y la creación de flujos de apertura y cierre de caja.     
  ──────
  ## H. Instrucción operativa concreta para el usuario
  
  Para verificar la creación correcta de la base de datos, las tablas del esquema físico y el producto semilla insertado en esta sesión,       
  ejecuta el siguiente comando en tu terminal:
  
    psql -h localhost -U postgres -d ferrekusi -c "SELECT id, nombre, stock_real FROM productos;"
