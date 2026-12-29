# Matriz de dependencias — Frontend PMV

## Propósito y alcance

Esta matriz ordena los requerimientos de interfaz solicitados:
RFRT-001, RFRT-002, RFRT-003, RFRT-004, RFRT-006, RFRT-007, RFRT-008 y
RFRT-009. El alcance es el flujo mínimo de acceso, personas y carnés.

## Estado actual observado

Existe una aplicación Angular standalone en `Front/`, separada del backend
NestJS en `Back/`. Los ocho RFRT seleccionados tienen pantallas y navegación
que se pueden ejecutar sin backend mediante `npm start` desde `Front/`.

El comportamiento actual es una demostración local: los datos viven solo en
memoria, se reinician al recargar y no hay llamadas HTTP, autenticación real,
persistencia, descarga de archivos ni permisos reales. No se conectó NestJS ni
PostgreSQL. La app y los mocks no sustituyen los contratos pendientes con BD y
backend.

Para contratos de integración, la pantalla de personas debe mapear los nombres
de presentación a `PERSONAS` (`nombres`, `apellidos`, `tipo_documento_id`,
`tipo_persona_id`, `programa_id`, `correo`, `codigo_institucional`, `foto_url`).
`programa_id` apunta a `DEPENDENCIAS`. El modelo de carnés debe respetar el
código/fechas/formatos del ER; identificador RF-009, estado vigente y plantilla
N:M siguen pendientes de definición en el propio diagrama.

## Matriz

| Orden | Requerimiento / trabajo | Depende de | Resultado para avanzar |
| --- | --- | --- | --- |
| 0 | **Preparar proyecto y acuerdos de integración.** Proyecto Angular 22 standalone en `Front/`; revisar el diseño visual; acordar URL de API, formato de errores, autenticación y convenciones de formularios. | Ninguna. Puede avanzar mientras backend prepara APIs. | Proyecto inicia y construye; acuerdos registrados; variables locales documentadas sin secretos. |
| 1 | **Estructura visual y navegación.** Layout responsive, rutas Angular y componentes por feature; estados reales de carga/error se completan al integrar API. | Orden 0. | Navegación básica renderiza en escritorio y móvil; el prototipo funciona con mocks. |
| 2 | **RFRT-001: inicio de sesión.** Formulario, validación, mensajes de credenciales inválidas y persistencia segura de sesión según el mecanismo acordado. | Orden 0; API de RF-048 disponible para integración. El formulario puede adelantarse con mock. | Usuario válido entra y usuario inválido recibe error claro; rutas privadas no quedan accesibles sin sesión. |
| 3 | **RFRT-002: panel principal básico.** Mostrar navegación y accesos a Personas/Carnés, sin métricas ni reportes fuera del PMV. | Órdenes 1–2. | El panel muestra los accesos del rol y lleva a las vistas correspondientes. |
| 4 | **RFRT-003: gestión de personas.** Lista/búsqueda, formulario de alta y edición, validación, estado vacío y errores de API. | Orden 1; APIs RF-001–RF-004 y sesión del orden 2. Puede diseñarse con datos simulados antes. | Crear, buscar y editar personas funciona con la API y muestra errores de duplicidad/inexistencia. |
| 5 | **RFRT-004: carga de fotografía.** Selector/preview de imagen y carga o reemplazo asociado a la persona. | RFRT-003; API RF-005 y reglas acordadas de formato/tamaño. | Foto se asocia a la persona; la UI informa progreso y errores y presenta la imagen actual. |
| 6 | **RFRT-006: generación de carné.** Acción desde una persona válida, con confirmación y estados de operación. | RFRT-003; APIs RF-008/RF-009, plantilla fija RF-030, sesión y regla de vigencia del backend. | Usuario autorizado genera un carné y recibe el resultado identificable; errores de validación son visibles. |
| 7 | **RFRT-007: vista previa.** Mostrar el carné generado antes de descarga, con diseño de plantilla fija. | RFRT-006; API entrega archivo o referencia accesible. | La vista previa muestra el resultado correcto y ofrece continuar a descarga. |
| 8 | **RFRT-008: consulta de carnés.** Lista y filtros de carnés emitidos, datos relevantes, estados y vencimiento. | Orden 1; API RF-010 y autenticación. Puede desarrollarse con mocks en paralelo a generación. | Usuario autorizado busca/filtra carnés y abre el detalle o la vista previa disponible. |
| 9 | **RFRT-009: acciones sobre carné.** Mostrar y ejecutar únicamente acciones disponibles en el backend y permitidas por rol. Para el PMV: descargar y cambio básico de estado. | Órdenes 6–8; APIs RF-011 y RF-019–RF-020; permisos RF-050. | Acciones disponibles concuerdan con permisos; se confirma el cambio de estado y se muestran errores. |

## Seguimiento

| Orden | RF | Estado | Pendiente para implementación funcional |
| --- | --- | --- | --- |
| 0–1 | Base visual/rutas | Angular listo; prototipo navegable | Revisar identidad visual, campos, responsive y criterios de aceptación. |
| 2 | RFRT-001 | Pantalla demo lista | Esperar contrato de autenticación RF-048: token/sesión, expiración, errores y roles. |
| 3 | RFRT-002 | Panel demo listo | Confirmar accesos reales por rol. No hay métricas acordadas. |
| 4 | RFRT-003 | Lista/formulario demo listos | Esperar modelo/API de Personas, campos requeridos, búsqueda y errores de duplicidad. |
| 5 | RFRT-004 | Preview de archivo local listo | Definir formatos, tamaño, almacenamiento y respuesta real de API. |
| 6–7 | RFRT-006–007 | Generación simulada y preview visual listos | Acordar plantilla, campos, vigencia y formato/URL del resultado. |
| 8 | RFRT-008 | Listado/filtro demo listo | Acordar filtros, paginación, campos de salida y contrato de búsqueda. |
| 9 | RFRT-009 | Detalle/cambio en memoria listos | Definir acciones por rol y transiciones; no hay descarga ni cambio de estado real. |

### Trabajos paralelos

- Desde el orden 0, backend y frontend acuerdan contratos mientras cada uno
  prepara su estructura.
- El layout/rutas (orden 1) y formularios/listas con mocks pueden construirse
  antes de que estén listas las APIs.
- La vista de consulta (orden 8) puede prepararse en paralelo con la generación
  (orden 6), pero la integración requiere los contratos RF-010 y RF-008.
- La UI de cambio de estado puede diseñarse con mocks mientras backend termina
  RF-019–RF-020; no habilitar una acción real hasta que API y permisos estén.

## Fuera del flujo de esta entrega

- **RFRT-005** (solicitudes) y **RFRT-010** (validación de QR) no fueron incluidos
  en la lista de pantallas solicitada.
- RFRT-009 menciona renovar, bloquear, anular e imprimir; el backend indicado
  para este PMV cubre descarga y cambios básicos de estado. Ocultar o marcar
  como futuras las demás acciones hasta que tengan API y alcance aprobados.
- No incluir editor de plantilla, carga masiva ni reportes en este flujo.

## Criterio de avance

Tomar una fila a la vez cuando sus dependencias estén listas. La vista puede
empezar con datos simulados, pero antes de marcarla como terminada debe probar
el flujo real con la API, mostrar errores de forma explícita y cumplir el
diseño acordado.

## Navegación sin backend

No es necesario que el backend funcione para probar la navegación Angular ni
los flujos de demostración actuales. El backend sí será necesario para login,
CRUD, carga de fotos, generación/descarga, búsqueda y cambio de estado con
datos reales y permisos.
