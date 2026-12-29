# Matriz de dependencias — Backend PMV

## Propósito y alcance

Esta matriz ordena el trabajo backend de menor a mayor dependencia. La idea es
implementar por entregas pequeñas y comprobables, no construir todos los módulos
de una sola vez.

Incluye RF-001 a RF-005, RF-008 a RF-011, RF-018 a RF-024, RF-025 a RF-030 y
RF-048 a RF-050, además del soporte API para las pantallas del PMV. **RFRT son
requerimientos de interfaz**: el backend implementa sus APIs, no las pantallas.

## Estado actual observado

- `AppModule` compone módulos de Personas, Carnés, Plantillas y persistencia;
  los módulos de negocio todavía no implementan las APIs del PMV.
- `DatabasePort`, el adapter `pg.Pool`, configuración local y `GET /health`
  existen como base técnica. No se ha comprobado una conexión real ni se debe
  hacer hasta que BD entregue y confirme el entorno.
- `DB/carnets.sql` contiene el esquema de Carnés, pero no el DDL aprobado de
  Personas ni una migración integrada. `carnets.persona_id` aún no tiene FK.
- Falta acordar contratos de API/DTOs y resolver hallazgos del DDL antes de
  implementar repositorios y operaciones de negocio; la base técnica no
  significa que el backend ya esté funcionalmente listo.

## Guía de coherencia con el ER

El backend debe tomar como guía el diagrama `SavideIdER.drawio.html`; `DB/carnets.sql`
es un borrador separado y no reemplaza el ER. Esta revisión no modifica el SQL
ni implementa persistencia: esos cambios corresponden al equipo de BD.

| Grupo ER | Destino backend | Contrato a respetar |
| --- | --- | --- |
| `PERSONAS`, `TIPOS_DOCUMENTO`, `TIPOS_PERSONA`, `DEPENDENCIAS` | `PersonModule` | Persona contiene `tipo_persona_id`, `tipo_documento_id`, `programa_id`, número, nombres, apellidos, correo, código institucional, foto y activo. `programa_id` se mantiene relacionado con `DEPENDENCIAS`. |
| `CARNETS`, `HISTORIAL_CARNETS`, `ESTADOS`, `ESTADOS_CARNET` | `CardModule` | Carné referencia persona/plantilla y la estructura de estado elegida es asociativa; historial conserva los estados anterior/nuevo y actor. No asumir todavía cómo se resuelve el estado vigente. |
| `PLANTILLAS_CARNET`, `TIPOS_PERSONA` | `TemplateModule` + `CardModule` | La asociación plantilla/tipo de persona es N:M; el ER necesita mostrar la tabla puente y el contrato queda pendiente de ese ajuste. |
| `USUARIOS`, `ROLES`, `USUARIOS_ROLES` | módulo futuro `AuthModule` | La relación usuario/rol es N:M por `USUARIOS_ROLES`; no implementar además `USUARIOS.rol_id`. |

### Decisiones y discrepancias pendientes

- RF-009 queda pendiente: el ER muestra `codigo_carne`, pero no se ha acordado
  si cumple por sí solo el requisito o si se necesita otro identificador. No
  asumir `identificador_unico UUID` del SQL.
- El ER contiene `CARNETS.estado_carnet_id` y también la relación con el puente
  `ESTADOS_CARNET`. Hay que definir cuál representa el estado vigente; no
  implementar dos fuentes de estado.
- El ER muestra `USUARIOS.rol_id` además de `USUARIOS_ROLES`. La guía usa la
  relación N:M elegida; quitar o reinterpretar el campo directo en la revisión
  del ER antes de cerrar el DDL.
- La relación `CARNETS`–`PLANTILLAS_CARNET` aparece sin destino conectado en el
  archivo; la asociación N:M con `TIPOS_PERSONA` también falta representar.
- `PERSONAS.programa_id` apunta a `DEPENDENCIAS`; revisar la cardinalidad de esa
  línea, que parece invertida respecto a una FK almacenada en `PERSONAS`.
- `HISTORIAL_CARNETS` tiene FKs para estado anterior y nuevo. El diagrama debe
  distinguir ambos roles hacia `ESTADOS`, no representarlos como una sola
  relación ambigua.
- La regla de unicidad `(tipo_documento_id, numero_documento)` de RF-004 no
  está indicada en el ER. RF-017 y los campos de auditoría/borrado lógico del
  DDL tampoco están en el ER revisado; tratarlos como pendientes de alcance,
  no como columnas o constraints ya aprobadas.
- `TIPOS_PERSONA.vigencia_meses` aparece en el ER. El cálculo del SQL por
  `tipo_carne` y duraciones fijas no coincide y no debe usarse como regla
  aprobada.

## Matriz

| Orden | Requerimientos / trabajo | Depende de | Resultado para avanzar |
| --- | --- | --- | --- |
| 0 | **Acordar contratos e integración**: comparar el ER, `DB/carnets.sql` y el modelo de Personas; acordar PK/FK, nombres, estados, almacenamiento de fotos/archivos y formato de errores/API. Resolver el bootstrap de NestJS y elegir una sola estrategia de acceso a PostgreSQL. | Ninguna. La preparación de contrato se puede hacer junto con el setup. | Contratos y diferencias anotados; el build base de NestJS vuelve a ser una comprobación disponible. |
| 1 | **Conectar NestJS a PostgreSQL** y preparar configuración local segura, módulo de persistencia, migraciones/seeds y pruebas de conexión. Incluir los módulos `person`, `card` y `template` en la estructura. | Orden 0; PostgreSQL y esquema/migraciones coordinados con BD. | La aplicación inicia contra PostgreSQL configurado por entorno; una prueba confirma acceso. No se guardan secretos en Git. |
| 2 | **RF-048–RF-050: autenticación y permisos mínimos**. Login, validación de credenciales, rol administrador/operador y protección de endpoints. | Tablas/contrato de usuarios y roles; orden 1. | Login entrega una sesión/token y se demuestra una ruta permitida y otra denegada por rol. |
| 3 | **RF-001, RF-002 y RF-004: registrar y consultar personas sin duplicados.** Añadir DTO, validación y consultas para búsqueda; rechazar duplicado por tipo y número de documento. | Modelo/migración de Personas aprobados; catálogos y conexión del orden 1. RF-048 para endpoints protegidos. | API crea y consulta una persona persistida; duplicado responde con error de conflicto claro. |
| 4 | **RF-003: actualizar persona.** | Orden 3 y contrato de campos editables. | API actualiza datos permitidos y devuelve el recurso actualizado; prueba de persona inexistente. |
| 5 | **RF-005: asociar fotografía.** Recibir archivo, validar formato/tamaño y guardar referencia; acordar almacenamiento local de desarrollo y cómo se configura. | Persona existente (orden 3); contrato/almacenamiento de archivos acordado. | Se puede subir/reemplazar foto y obtener una referencia usable sin guardar binarios en la base de datos salvo decisión explícita. |
| 6 | **RF-018 y RF-025–RF-030: catálogos y plantilla PMV.** Sembrar estados y una plantilla fija; incluir asociación por tipo de persona, campos visibles y soporte de anverso/reverso si el diseño lo requiere. Mantener el módulo `template` separado. | Orden 1; entidades de estados/plantillas y contrato acordados. | Hay estados base consultables y una plantilla predefinida/versionada que se puede seleccionar para emitir. |
| 7 | **RF-009, RF-021–RF-023: identificador y vigencia.** Definir generación no duplicable, fecha de emisión y cálculo de vencimiento según la regla configurada. | Carné, tipo de persona/regla de vigencia, plantilla y estados del orden 6. | Pruebas demuestran identificador único y cálculo de fechas válido para los tipos acordados. |
| 8 | **RF-008: generar carné y persistirlo.** Componer datos de persona, foto y plantilla; crear archivo PDF o imagen; persistir ruta/metadatos y evento inicial del historial. | Órdenes 3, 5, 6 y 7; usuario autenticado del orden 2. | Un usuario autorizado puede emitir un carné; el registro y archivo corresponden a los datos persistidos. |
| 9 | **RF-019–RF-020: cambiar estado y guardar historial mínimo.** Validar transiciones permitidas y registrar actor, fecha, estados y motivo. | Carné emitido (orden 8); estados e historial en BD; orden 2. | Cambio válido modifica estado y agrega evento; transición inválida deja el estado intacto. |
| 10 | **RF-010, RF-024 y RF-011: consultar, identificar vencidos y descargar.** Añadir filtros paginados razonables, estado/vigencia y endpoint de descarga autorizado. | Órdenes 8–9, referencia al archivo y reglas de autorización. Índices acordados con BD. | Se consulta un carné emitido, se filtran vencidos y se descarga el archivo correcto con autorización. |
| 11 | **RFRT-010: soporte API de validación por QR.** Definir el payload/token y respuesta mínima; no exponer datos personales innecesarios. Dejar después del flujo de emisión/consulta del PMV. | Órdenes 7–8; contrato de validación y reglas de seguridad. | La API valida un identificador y devuelve solo el estado/datos mínimos acordados. Esta entrega no incluye la pantalla QR, que no está en el alcance frontend solicitado. |

## Seguimiento de implementación

| Orden | Estado | Nota |
| --- | --- | --- |
| 0 | Parcial | Corregido el bootstrap y definido el puerto de persistencia. El contrato de Personas y las migraciones integradas aún se deben validar con BD. |
| 1 | Base técnica lista; conexión real delegada/pendiente | El adapter `pg.Pool`, la configuración y `GET /health` están preparados. El integrante de BD debe entregar y configurar la instancia/esquema; no se ha hecho una conexión real. `.env` tiene solo un marcador local. |
| 2 | Pendiente por definir | Hash de contraseña, mecanismo/formato de token, expiración, secreto y alta inicial de administrador no están acordados. |
| 3–5 | Pendiente por definir | Falta el DDL aprobado de Personas, sus tipos PK/FK/columnas y la decisión de almacenamiento/validación de fotografías. |
| 6 | Pendiente por definir | El ER requiere una relación N:M entre plantillas y tipos de persona; falta dibujar/nombrar el puente y acordar la plantilla inicial/campos/dimensiones. |
| 7–8 | Pendiente por definir | Falta aprobar la regla de vigencia por tipo/persona y la salida/almacenamiento del archivo (PDF o imagen); SQL tiene valores de vigencia codificados que aún requieren validación como regla oficial. |
| 9–10 | Pendiente por definir | Falta el catálogo de transiciones de estado y confirmar filtros/contrato de consulta y descarga con BD/frontend. |
| 11 | Diferido | Validación de QR va después del flujo principal y no forma parte de las pantallas frontend solicitadas. |

### Trabajos paralelos

- Desde el orden 0 se pueden acordar contratos de API mientras BD termina sus
  migraciones; no se debe codificar persistencia contra nombres o tipos todavía
  no acordados.
- Después del orden 1, autenticación (orden 2) y preparación de endpoints de
  Personas pueden avanzar en ramas separadas si usan el contrato acordado.
- Los contratos de plantilla y estado (orden 6) pueden prepararse en paralelo
  con las APIs de personas; la emisión depende de esos contratos y no de un
  modelo supuesto por el DDL.
- Frontend puede preparar estructura y pantallas con datos simulados mientras
  se completan los endpoints.

## Alcance PMV y límites

- RF-025–RF-029 se cubren en lo mínimo necesario para el PMV: una plantilla
  predefinida, su asociación y campos configurables soportados por el diseño,
  con versión inicial registrada. **No** se incluye editor visual ni
  administración dinámica/flujo completo de versionado en esta entrega.
- En RFRT-009, la API del PMV solo debe soportar las acciones acordadas
  (descarga y cambio básico de estado). Renovar, bloquear, anular e imprimir
  requieren alcance adicional si no están implementados en las reglas del PMV.
- RF-017 aparece en requisitos previos, pero no está modelado en el ER revisado.
  Su regla de uno activo por persona/tipo queda pendiente de que el grupo la
  incorpore explícitamente; no depender del trigger del DDL actual.
- RF-051 (auditoría general) necesita mapearse a las entidades del ER; el
  diagrama no muestra una tabla general de auditoría ni los campos comunes
  agregados por el DDL. No asumirlos en la API.
- RFRT-010 no está entre las pantallas frontend solicitadas; su API queda al
  final de esta secuencia y no debe bloquear generación, consulta y descarga.
- RFRT-005 / solicitudes no está en la lista frontend solicitada; no crear APIs
  de solicitudes como parte de esta matriz.

## Pendientes que no se deben asumir

| Tema | RF / orden | Qué falta acordar | Qué queda sin implementar hasta entonces |
| --- | --- | --- | --- |
| Autenticación | RF-048–RF-050 / 2 | Algoritmo y formato almacenado en `password_hash`, estrategia de token/sesión, expiración, secret por entorno, roles/permisos efectivos y mecanismo seguro de crear el primer administrador. | Verificación de contraseña, emisión/validación de token, guards y endpoints protegidos. |
| Personas | RF-001–RF-004 / 3–4 | DDL final, schema, PK/FK y tipos, campos requeridos, constraints/índices, catálogo de documento/persona/dependencia y contrato JSON del API. | Repositories/SQL y endpoints de alta, consulta, duplicados y actualización. |
| Fotografía | RF-005 / 5 | Formatos/tamaño permitidos, ubicación/retención, naming y si la API devuelve URL, ruta o identificador. | Upload real, lectura/descarga y reemplazo de imágenes. |
| Plantilla | RF-025–RF-030 / 6 | Plantilla inicial, dimensiones/unidades, campos visibles, assets institucionales y reglas de anverso/reverso; confirmar el contrato de la tabla puente N:M con `TIPOS_PERSONA`. | Render final, asociación con tipo de persona y endpoints que dependan de configuración aún no aprobada. |
| Estado vigente | RF-018–RF-020 / 6, 9 | Mantener `ESTADOS_CARNET` como asociación `CARNETS`-`ESTADOS` según la decisión del equipo y precisar cómo el ER identifica el estado vigente; el campo directo `CARNETS.estado_carnet_id` aparece redundante/inconsistente. | Consultas y cambios de estado reales; solo usar estado simulado en el prototipo. |
| Roles | RF-048–RF-050 / 2 | La guía adopta `USUARIOS_ROLES` N:M; quitar el `USUARIOS.rol_id` redundante del ER/contrato antes de fijar DTOs. | Asignación y evaluación de permisos reales. |
| Identificador | RF-009 / 7 | Está pendiente decidir si `codigo_carne` satisface RF-009 o se requiere un identificador distinto. | No exponer ni persistir un UUID del SQL como contrato aprobado. |
| Vigencia y emisión | RF-008–RF-009, RF-021–RF-023 / 7–8 | Regla oficial de vigencia por tipo, fechas, formato de salida PDF/imagen, almacenamiento y respuesta de generación. | Cálculo de fechas distinto al placeholder SQL y generación/descarga final. |
| Estados | RF-018–RF-020 / 6, 9 | Qué transiciones se permiten, cuáles requieren motivo y cuáles roles pueden ejecutarlas. | Endpoint de cambio de estado y registro de historial hasta acordar reglas. |
| Consultas/descarga | RF-010–RF-011, RF-024 / 10 | Filtros, paginación, campos que se muestran, autorización y tratamiento de archivo inexistente. `archivo_url` tiene un CHECK que solo acepta `https://`, incompatible con rutas locales de archivos. | Contrato final de consulta y descarga; almacenamiento local no puede guardarse ahí sin acordar un cambio de esquema. |

El DDL actual no se debe tomar como traducción fiel del ER: usa `estados_carnet`
como catálogo (el ER muestra `ESTADOS` más `ESTADOS_CARNET` asociativa), omite
la relación usuario/persona y la tabla puente de plantillas/tipos, agrega el
UUID, `tipo_carne`, `activo` y auditoría que el ER no muestra, y no tiene la FK
de `carnets.persona_id`. También debe revisarse la FK de modificación de roles,
el CHECK HTTPS de `archivo_url` y el uso de `vigencia_meses`.

No se modificaron estos artefactos de BD. El equipo de BD debe reconciliar el
SQL/diccionario con el ER y sus decisiones antes de que el backend implemente
repositories, reglas de unicidad, estado o vigencia.

No se corrigieron estos puntos desde el backend: pertenecen al contrato/DDL de
BD. Se mantienen pendientes hasta revisión y decisión compartida.

La conexión a PostgreSQL y la validación del health check contra una instancia
real corresponden al integrante de BD; el backend no levantará, modificará ni
probará una base real hasta que ese integrante entregue el contrato y confirme
el entorno.

## Práctica recomendada

Implementar cada fila en una rama pequeña, ejecutar pruebas/build del área
afectada y abrir PR cuando sea revisable de forma autónoma. Anotar en la Issue
los contratos o decisiones que puedan bloquear al otro módulo.
