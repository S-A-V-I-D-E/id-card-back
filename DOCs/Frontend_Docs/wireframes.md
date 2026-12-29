# Wireframes Angular navegables — PMV de carnetización

## Alcance del artefacto

Este documento conserva los wireframes de estructura y los relaciona con el
prototipo ejecutable de Angular en `Front/`. Las rutas, componentes y acciones
de demostración están implementados en Angular; estos wireframes no son una
integración con el backend NestJS ni un diseño visual final. Campos y reglas
que no están definidos se indican como `[por definir]`.

El alcance contempla RFRT-001, 002, 003, 004, 006, 007, 008 y 009. No incluye
solicitudes (RFRT-005), validación QR (RFRT-010), reportes ni editor visual de
plantillas.

## Mapa de navegación sugerido

```text
Inicio de sesión
  -> Panel principal
       -> Personas
            -> Registrar / editar persona
            -> Fotografía
            -> Generar carné
                 -> Vista previa -> Descargar
       -> Carnés
            -> Buscar / filtrar
            -> Detalle -> Descargar / Cambiar estado
```

La navegación entre estas vistas ya puede probarse sin backend: desde `Front/`
ejecuta `npm start` y abre `http://localhost:4200`. Las rutas Angular se listan
en [`app.routes.ts`](../../Front/src/app/app.routes.ts); el estado de muestra
está en [`demo-store.service.ts`](../../Front/src/app/shared/demo-store.service.ts).
Login real, permisos y operaciones persistidas dependen de las APIs pendientes.

| RFRT | Ruta Angular | Componente |
| --- | --- | --- |
| 001 | `/login` | `features/auth/login-page` |
| 002 | `/inicio` | `features/dashboard/dashboard-page` |
| 003 | `/personas`, `/personas/nueva`, `/personas/:id/editar` | `features/people` |
| 004 | `/personas/:id/foto` | `features/people/photo-page` |
| 006 | `/personas/:id/carnet` | `features/cards/generate-card-page` |
| 007 | `/carnets/:id/vista-previa` | `features/cards/card-preview-page` |
| 008 | `/carnets` | `features/cards/cards-page` |
| 009 | `/carnets/:id` | `features/cards/card-detail-page` |

## RFRT-001 — Inicio de sesión

```text
+--------------------------------------------------------------------+
|                         [Logo institucional]                       |
|                                                                    |
|                  SISTEMA DE CARNETIZACIÓN                           |
|                                                                    |
|                  Iniciar sesión                                    |
|                  Usuario / correo   [________________________]     |
|                  Contraseña         [________________________]     |
|                                      [ ] Mostrar contraseña         |
|                                                                    |
|                  [ Error de acceso, si aplica ]                    |
|                                                                    |
|                         [ Ingresar ]                               |
+--------------------------------------------------------------------+
```

Pendiente: definir si se inicia con usuario o correo, mensajes de error,
recuperación de acceso y estrategia de sesión. No mostrar un enlace de
recuperación si no existe ese flujo.

## RFRT-002 — Panel principal

```text
+----------------------+---------------------------------------------+
| [Logo]               | Sistema de carnetización       [Usuario v] |
|                      +---------------------------------------------+
| > Inicio             | Hola, [nombre]                              |
|   Personas           |                                             |
|   Carnés             | Accesos rápidos                             |
|                      | +------------------+  +------------------+ |
|                      | | Personas         |  | Carnés           | |
|                      | | Buscar o registrar| | Consultar emitidos| |
|                      | | [Abrir]          |  | [Abrir]          | |
|                      | +------------------+  +------------------+ |
|                      |                                             |
|                      | [Mensajes/avisos solo si se definen]        |
+----------------------+---------------------------------------------+
```

No se dibujan contadores ni gráficos: todavía no hay RF de dashboard avanzado
ni API de métricas acordada. El menú final depende de permisos/roles.

## RFRT-003 — Gestión de personas

```text
+----------------------+---------------------------------------------+
| [Logo]               | Personas                    [+ Nueva persona]|
| > Inicio             |                                             |
| > Personas           | Buscar [documento / nombre...] [Buscar]     |
|   Carnés             | Filtros [Tipo v] [Estado v] [Dependencia v] |
|                      |                                             |
|                      | +------------+-----------+----------+-----+ |
|                      | | Nombre     | Documento | Tipo     | ... | |
|                      | +------------+-----------+----------+-----+ |
|                      | | [Persona]  | [Nro.]    | [Tipo]   |[Ver]| |
|                      | | [Persona]  | [Nro.]    | [Tipo]   |[Ver]| |
|                      | +------------+-----------+----------+-----+ |
|                      | [Anterior]       Página [1]       [Siguiente]|
+----------------------+---------------------------------------------+
```

```text
+--------------------------------------------------------------------+
| Registrar / editar persona                           [Volver]      |
| Tipo de documento [Seleccionar v] Número [____________________]    |
| Nombres           [________________] Apellidos [_______________]   |
| Correo            [________________] Código institucional [_____]  |
| Tipo de persona   [Seleccionar v]                                  |
| Programa/dependencia (DEPENDENCIAS) [__________________________]   |
| Activo            [Sí / No]       Fotografía [Ver/cargar foto]     |
|                                                                    |
| [Error de validación/API]                    [Cancelar] [Guardar]  |
+--------------------------------------------------------------------+
```

Los nombres anteriores corresponden a `PERSONAS` en el ER: `nombres`,
`apellidos`, `tipo_documento_id`, `numero_documento`, `correo`,
`codigo_institucional`, `tipo_persona_id`, `programa_id`, `activo` y
`foto_url`. `programa_id` apunta a `DEPENDENCIAS`. El ER no define nullabilidad
ni obligatoriedad; no asumirla hasta acordar el contrato. La lista puede mostrar
`codigo_institucional` junto con el nombre. La lista muestra
acciones de detalle/edición solo cuando el rol pueda realizarlas.

## RFRT-004 — Carga de fotografía

```text
+--------------------------------------------------------------------+
| Fotografía de [Nombre de persona]                 [Volver a persona]|
|                                                                    |
| +---------------------------+  +--------------------------------+ |
| |                           |  | Formatos: [por definir]         | |
| |       [Vista previa]      |  | Tamaño máximo: [por definir]    | |
| |                           |  |                                | |
| +---------------------------+  | [Elegir archivo]               | |
|                                | [Arrastrar y soltar]            | |
|                                +--------------------------------+ |
|                                                                    |
| [Progreso / error / confirmación]              [Cancelar] [Guardar]|
+--------------------------------------------------------------------+
```

La pantalla no decide todavía recorte, dimensiones, formatos aceptados ni
retención del archivo.

## RFRT-006 — Generación de carné

```text
+----------------------+---------------------------------------------+
| [Logo]               | Generar carné                               |
| > Personas           |                                             |
|   Carnés             | Persona seleccionada                        |
|                      | Nombre       [Nombre y apellidos]           |
|                      | Documento    [Tipo y número]                |
|                      | Tipo         [Tipo de persona]              |
|                      | Fotografía   [Disponible / pendiente]       |
|                      |                                             |
|                      | Plantilla     [compatible con tipo de persona]|
|                      | Vigencia      [según vigencia_meses]        |
|                      | Emisión       [fecha calculada]             |
|                      | Vencimiento   [fecha calculada]             |
|                      |                                             |
|                      | [Error / advertencia de requisito]         |
|                      | [Volver]                  [Generar carné]  |
+----------------------+---------------------------------------------+
```

La pantalla presenta valores calculados por backend, no inventa la regla de
vigencia; el ER contiene `TIPOS_PERSONA.vigencia_meses`. La relación
`PLANTILLAS_CARNET`–`TIPOS_PERSONA` será N:M y su tabla puente está pendiente
de aparecer en el diagrama. No asumir que habrá una sola plantilla global.

## RFRT-007 — Vista previa del carné

```text
+----------------------+---------------------------------------------+
| [Logo]               | Vista previa                               |
|   Personas           |                                             |
|   Carnés             | +--------------------+  +-------------------+ |
|                      | | ANVERSO            |  | REVERSO (si aplica)| |
|                      | | [Logo]             |  | [Datos/QR según    | |
|                      | | [Foto] [Nombre]    |  |  plantilla]        | |
|                      | | [Documento]        |  |                    | |
|                      | | [Tipo]             |  |                    | |
|                      | +--------------------+  +-------------------+ |
|                      | Código [codigo_carne] Estado [estado]        |
|                      | Emisión [fecha]     Vence [fecha]            |
|                      | [Volver] [Descargar: formato por definir]    |
+----------------------+---------------------------------------------+
```

RF-009 sigue pendiente: no se debe presentar `codigo_carne` como identificador
único aprobado mientras no se defina ese requisito. El mecanismo para resolver
el estado vigente desde `ESTADOS_CARNET` también está pendiente. No se fija si
la vista previa se obtiene como imagen, PDF o ambos.

## RFRT-008 — Consulta de carnés

```text
+----------------------+---------------------------------------------+
| [Logo]               | Carnés emitidos                             |
|   Personas           | Buscar [documento / código...] [Buscar]    |
| > Carnés             | Estado [Todos v] Tipo [Todos v]             |
|                      | Emitido desde [____] hasta [____]          |
|                      |                                             |
|                      | +---------+----------+---------+---------+  |
|                      | | Código  | Persona  | Estado  | Vigencia|  |
|                      | +---------+----------+---------+---------+  |
|                      | | [Código]| [Nombre] | [Activo]| [Fechas]|  |
|                      | | [Código]| [Nombre] | [Vencido]|[Fechas]| |
|                      | +---------+----------+---------+---------+  |
|                      | [Ver detalle] [Descargar si permitido]      |
+----------------------+---------------------------------------------+
```

Los filtros, columnas y paginación quedan sujetos al contrato API y volumen
esperado. Una persona puede tener varios carnés; la UI no debe asumir una sola
fila por persona. El estado se presenta como dato de lectura; no se debe
implementar su escritura hasta aclarar el puente `ESTADOS_CARNET`.

## RFRT-009 — Detalle y acciones sobre carné

```text
+----------------------+---------------------------------------------+
| [Logo]               | Detalle del carné              [Volver]    |
|   Personas           | Código [identificador]                     |
| > Carnés             | Persona [nombre] / [documento]             |
|                      | Tipo [tipo]    Estado [estado actual]      |
|                      | Emisión [fecha] Vencimiento [fecha]        |
|                      |                                             |
|                      | [Vista previa]       [Descargar]           |
|                      | [Cambiar estado] (si permiso disponible)   |
|                      |                                             |
|                      | Cambiar estado                              |
|                      | Nuevo estado [Seleccionar v]                |
|                      | Motivo [________________________________]   |
|                      | [Cancelar]                   [Confirmar]   |
+----------------------+---------------------------------------------+
```

En el wireframe del PMV solo se consideran descarga y un cambio de estado
simulado. El ER deja pendiente cómo se determina el estado vigente; por tanto
no habilitar una mutación real hasta resolver esa relación. Renovar, bloquear,
anular e imprimir no se muestran como acciones disponibles hasta que backend,
reglas y permisos estén definidos.

## Revisión pendiente del grupo

- Confirmar nombres del menú, navegación y acciones por rol.
- Revisar el pequeño diseño visual existente y ajustar estos wireframes a sus
  componentes/identidad, cuando se comparta la fuente editable.
- Confirmar campos obligatorios de persona, estados y plantillas.
- Confirmar si el detalle del carné vive como página, modal o panel.
- Revisar layout móvil y breakpoints con el grupo; el prototipo ya incluye un
  comportamiento responsive inicial, pendiente de aprobación visual.
- Aprobar estados de UI (vacío, cargando, error, éxito) con respuestas reales
  del backend antes de conectar operaciones.
