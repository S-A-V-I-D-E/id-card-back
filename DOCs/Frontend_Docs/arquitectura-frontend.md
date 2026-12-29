# Arquitectura del frontend Angular — PMV

## Estado actual

La aplicación ejecutable vive en `Front/`, separada de `Back/`. Usa Angular 22
con componentes standalone, Angular Router y SCSS. Las pantallas son
prototipos navegables con datos de demostración en memoria; no hay conexión
con NestJS ni PostgreSQL. El mock no es contrato ni persistencia real.

## Estructura implementada

```text
Front/
  src/
    app/
      app.routes.ts              # rutas Angular
      shared/
        layout/                  # shell, navegación y encabezado
        demo-store.service.ts    # datos/operaciones locales del prototipo
      features/
        auth/login-page/
        dashboard/dashboard-page/
        people/
          people-page/
          person-form-page/
          photo-page/
        cards/
          generate-card-page/
          card-preview-page/
          cards-page/
          card-detail-page/
    environments/
      environment.ts             # modo demo (sin API)
```

Cada feature contiene componente, plantilla y SCSS. `DemoStore` está separado
de los componentes para que los datos locales se puedan sustituir por adapters
sin cambiar el router ni la estructura de pantallas.

## Límites y reutilización

- Las páginas coordinan vistas; no contienen llamadas HTTP.
- `DemoStore` solo contiene estado simulado en memoria. No hace `fetch`,
  `HttpClient`, SQL, acceso a archivos del servidor o lógica de autorización.
- Al integrar, cada feature debe recibir un adapter/cliente propio para sus
  operaciones de dominio; el cliente HTTP común se limita a URL, transporte y
  errores transversales.
- La UI transforma DTOs de API a modelos de presentación; no depende del SQL,
  nombres de tablas ni IDs internos de PostgreSQL.
- Cada ruta agrupa su feature; la navegación y el marco común viven en
  `shared/layout`.
- Para extraer una feature, se llevan sus componentes/modelos y su adapter API;
  se reemplazan el shell, rutas y configuración del destino.
- El mock está marcado como demostración y nunca debe presentarse como
  persistencia.

## Correspondencia UI con el ER

La UI usa modelos de presentación simplificados; `DemoStore` no define entidades
ni DTOs de API. Al integrar, el adapter debe mapear los atributos del ER así:

| Vista | Campos/relaciones ER | Nota para la UI |
| --- | --- | --- |
| Persona | `nombres`, `apellidos`, `numero_documento`, `tipo_documento_id`, `tipo_persona_id`, `programa_id`, `correo`, `codigo_institucional`, `foto_url`, `activo` | El nombre visible puede combinar nombres/apellidos. `programa_id` se muestra con el nombre de `DEPENDENCIAS`; los IDs no se reemplazan por etiquetas en el payload. |
| Carné | `codigo_carne`, `persona_id`, plantilla, estado, `qr_value`, `archivo_url`, `es_digital`, `es_fisico`, `fecha_emision`, `fecha_vencimiento` | El código de demo no es el identificador RF-009 aprobado. Estado y plantilla dependen de relaciones ER todavía pendientes de aclarar. |
| Acceso | `USUARIOS`, `ROLES`, `USUARIOS_ROLES` | El prototipo de login no implementa autenticación ni permisos; el contrato acordado usa la relación N:M. |

El formulario demo ya representa por separado nombres y apellidos e incluye
`codigo_institucional`, `activo` y selecciones mock para los IDs de catálogo.
Los IDs/etiquetas de `DemoStore` son solo datos locales; el adapter deberá
mapearlos al contrato que apruebe el equipo de BD. No asumir nullabilidad ni
obligatoriedad de campos a partir del dibujo, porque el ER no las especifica.

## Probarlo sin backend

Desde `Front/`, ejecutar `npm start` y abrir `http://localhost:4200`. Se puede
entrar por `/login` o ir directamente a `/inicio`. Crear/editar personas,
elegir una imagen, crear registros de carné, filtrar y cambiar estados funciona
solo en memoria y se pierde al recargar. No se requieren NestJS, Docker ni
PostgreSQL.

RFRT-001 tiene acceso ficticio, no autenticación. RFRT-004 crea un preview
temporal de imagen en navegador, no hace upload. RFRT-006 crea metadatos de
ejemplo, no PDF/imagen; RFRT-007 los representa visualmente, y la acción de
descarga informa que necesita el API real. RFRT-009 no comprueba permisos ni
transiciones del backend y no escribe historial real.

## Flujo y dependencias de integración

1. Acordar identidad visual, campos/validaciones y contratos API; revisar
   diferencias entre el mock y el modelo aprobado por BD.
2. Implementar adapter de autenticación y conectar RFRT-001 con RF-048 después
   de acordar sesión/token, expiración y errores.
3. Implementar adapter de Personas y foto con RF-001–RF-005, después de que BD
   apruebe esquema, catálogos y almacenamiento de archivos.
4. Conectar generación, vista previa, consulta y descarga con RF-008–RF-011
   después de acordar plantilla, vigencia, respuesta y almacenamiento.
5. Habilitar cambios de estado solo cuando backend publique reglas, historial
   y permisos RF-019–RF-020/RF-050.

No se hace conexión a servicios ni se configura un `HttpClient` hasta que el
contrato y las APIs estén acordados.

## Pendientes de diseño

- Identidad visual, versión editable del diseño existente, iconografía y
  breakpoints responsive.
- URL base de API, nombres/rutas de endpoints, DTOs y catálogo central de
  errores.
- Dónde y cómo conservar sesión; no decidir `localStorage`, cookie u otro
  storage sin revisar el contrato de auth.
- Campos obligatorios, filtros, paginación, tabla y acciones por rol.
- Formatos/tamaño de fotografía, formato de descarga (PDF/imagen), preview,
  vencimiento, transición de estados y mensajes de confirmación.
- Reglas reales de login y permisos; el acceso de demostración no es seguro ni
  representa autenticación.

Estas decisiones están marcadas en los wireframes y en la matriz; los valores
mock no son decisiones finales.
