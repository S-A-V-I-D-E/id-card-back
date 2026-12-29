# Bitácora del frontend

Seguimiento exclusivo del frontend. La integración con NestJS/PostgreSQL sigue
pendiente; las pantallas actuales son un prototipo local con datos simulados.

### Fecha: 2026-12-29

#### Resumen de cosas importantes
- Se avanzó en los RFRT seleccionados como wireframes low-fidelity.
- Se contestó la dependencia entre navegación frontend y backend: el router puede avanzar con mocks, pero las operaciones reales necesitan APIs.

#### Decisiones importantes
- No crear todavía código de frontend ni elegir framework, router, librería visual o estado global.
- Mantener wireframes sin identidad visual final y señalar campos/acciones desconocidos como pendientes.
- Separar a futuro los adapters API por feature para poder extraer auth, personas y carnés a otra app.

#### Avances
- Wireframes para RFRT-001, RFRT-002, RFRT-003, RFRT-004, RFRT-006, RFRT-007, RFRT-008 y RFRT-009.
- Documentada una estructura propuesta por `features` y `shared`, sin crear carpetas de aplicación.
- Actualizada la matriz para distinguir wireframes listos de integración funcional pendiente.

#### Pendientes
- Acordar framework, repositorio, identidad visual y breakpoints.
- Acordar contratos API de login, personas, fotos, carnés, archivos, filtros y estado.
- Definir campos obligatorios, validaciones de upload, permisos, transiciones y acciones visibles.
- Implementar frontend funcional después de esos acuerdos y APIs, empezando por estructura/rutas y luego integración por feature.

#### Observaciones (opcional)
- RFRT-005 (solicitudes) y RFRT-010 (validación QR) no están en esta entrega.
- No se modificó ni se conectó el frontend con backend/DB; la navegación entre wireframes no requiere backend.

### Actualización: 2026-12-29 — Prototipo Angular ejecutable

#### Resumen de cosas importantes
- Se creó `Front/` como aplicación Angular independiente de `Back/`.
- Los wireframes seleccionados ahora tienen rutas y pantallas navegables con datos simulados.

#### Decisiones importantes
- Angular 22 standalone, Angular Router y SCSS; los features no importan NestJS ni llaman a HTTP.
- Mantener `DemoStore` como fuente aislada de datos de ejemplo para cambiarla por adapters API más adelante.
- El `.env` local solo deja preparada una referencia de URL; Angular CLI no lo carga y no hay conexión habilitada.
- Las fechas, reglas de negocio, login, fotos, estados y generación son de demostración, no contratos.

#### Avances
- Implementados login ficticio, panel, listado/formulario de personas, preview local de foto, generación simulada de carné, vista previa, consulta/filtros y cambio de estado en memoria.
- Actualizada arquitectura, rutas y matriz para documentar dónde ejecutar el prototipo y qué no es real.
- Se creó un `.env.example` sin credenciales y se documentó la configuración de Angular.

#### Pendientes
- Acordar campos/catálogos con BD, identidad visual y contratos API.
- Sustituir mocks gradualmente con adapters tras aprobación del contrato; no integrar todavía.
- Definir reglas reales de autenticación, permisos, archivos, vigencia, estados y descarga.

#### Observaciones (opcional)
- Las operaciones se reinician al recargar; `npm start` inicia en `http://localhost:4200`.
- `npm run build` y `npm test -- --watch=false` pasan; se verificaron en navegador el ingreso demo, la navegación, generación/vista previa y cambio de estado en memoria.
- El prototipo no acredita funcionalidad de API.

### Actualización: 2026-12-29 — Alineación de vistas con el ER

#### Resumen de cosas importantes
- Se actualizó el modelo de `DemoStore` y sus pantallas consumidoras para usar campos de PERSONAS y catálogos presentes en `SavideIdER.drawio.html`.
- El prototipo sigue desconectado de NestJS y PostgreSQL; los IDs de catálogo son valores locales de demostración.

#### Decisiones importantes
- El formulario usa `tipoPersonaId`, `tipoDocumentoId`, `programaId`, `numeroDocumento`, `nombres`, `apellidos`, `correo`, `codigoInstitucional` y `activo`.
- No se asume cuáles campos son obligatorios ni se implementan restricciones que el ER no especifica.
- La pantalla de generación muestra fecha, vigencia y código solo como datos simulados. RF-009 no está resuelto.
- `DemoStore` es un modelo de presentación aproximado al ER; no representa DTOs ni un contrato API.

#### Estructura actual y objetivo

```text
Front/src/app/
  core/                     # shell, rutas y navegación
  features/
    auth/                   # acceso demo; autenticación real pendiente
    people/                 # listado, formulario y foto (RFRT-001 a 004)
    cards/                  # emitir/consultar/descargar/cambiar estado demo
  shared/
    demo-store.service.ts   # datos/catálogos en memoria, reemplazable
```

La futura integración debe sumar adapters por feature para contratos HTTP,
manteniendo las páginas y el modelo de presentación separados. La conversión
entre DTO aprobado y modelo UI debe vivir en el adapter/mapper, no en
componentes compartidos con NestJS.

#### Avances
- Actualizadas Personas, formulario, foto y preparación de carné para usar nombres de campo del ER.
- El listado presenta código institucional; catálogos de persona, documento y dependencia se resuelven desde el store demo.
- RF-009 permanece rotulado como pendiente y sin prometer un UUID.

#### Pendientes
- Acordar campos obligatorios y catálogo/valor por defecto para tipo de persona, tipo de documento y dependencia.
- Resolver asociaciones y cardinalidades pendientes del ER antes de definir DTOs.
- Definir reglas de archivo, estados, emisión/vigencia y autenticación antes de sustituir mocks.

#### Observaciones (opcional)
- Las opciones de catálogo y los registros guardados solo existen en memoria; no son datos persistentes ni la configuración de una BD.
