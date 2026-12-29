# Bitácora del backend

Esta bitácora registra avances de backend por fecha. Cada entrada sigue la
plantilla de la guía de trabajo: resumen, decisiones, avances, pendientes y
observaciones. El historial de backend se conserva aquí; el frontend mantiene
su bitácora separada en `DOCs/Frontend_Docs/bitacora-frontend.md`.

### Fecha: 2026-12-27

#### Resumen de cosas importantes
- Se trabajó en la definición, documentación y alineación técnica del módulo de Carnets a partir de RF, RDBA, el diagrama ER y la coordinación con el módulo de Personas.
- Se construyó la jerarquía de 31 elementos del módulo de Carnets (infraestructura/DBA, IAM, catálogos, núcleo, trazabilidad e índices) y se exportó en Excel y Markdown.
- Se elaboró el diccionario de datos en Markdown y se depuró el script PostgreSQL para mantener coherencia entre matriz, diccionario, ER y reglas del MVP.

#### Decisiones importantes
- Establecer `carnets.estado_carnet_id` como fuente de verdad del estado actual para evitar duplicidad con tablas puente/asociación.
- Alinear las semillas iniciales de `estados_carnet` con `ACTIVO`, `INACTIVO`, `VENCIDO` y estados de control (`BLOQUEADO`, `ANULADO`, `REEMPLAZADO`).
- Incluir `identificador_unico` (`UUID`) en `carnets` para RF-009/RDBA-004, manteniendo `persona_id` pendiente de FK formal hacia Personas.
- Retirar `mod_carnets.auditoria_acciones` al no figurar una tabla de auditoría general en el ER revisado; apoyar RF-051 en historial y auditoría técnica RDBA-011.
- Corregir `fk_roles_usuario_modificacion` para que apunte a `usuario_modificacion`.

#### Avances
- Generadas la matriz de jerarquía y ruta crítica en Excel y Markdown.
- Generado el diccionario de datos de Carnets.
- Diagnosticadas entidades núcleo e integración del diagrama ER.
- Depurado el script bajo `mod_carnets` con RDBA-011, RDBA-012, RF-017, RF-023, historial inmutable e índices RDBA-009.

#### Pendientes
- Revisar con BD de Personas la FK de `carnets.persona_id`, la duplicidad entre `ESTADOS` y `ESTADOS_CARNET`, y si `USUARIOS` conserva `rol_id` directo o usa solo `USUARIOS_ROLES`.
- Confirmar si habrá una tabla de auditoría general en el ER para RF-051.
- Preparar PostgreSQL con Docker, migraciones/semillas reproducibles y alta segura del administrador inicial.

#### Observaciones (opcional)
- Validar el SQL completo en una instancia limpia antes de subirlo a la rama del equipo.

### Fecha: 2026-12-29

#### Resumen de cosas importantes
- Se inició la matriz de dependencias del backend por su base técnica: configuración de NestJS y acceso reutilizable a PostgreSQL.
- Se separó el seguimiento de backend de la documentación inicial del repositorio.
- Se aclaró que una persona puede tener varios carnés; el límite de carnés activos queda pendiente de precisar RF-017 y el ER.
- Se inició la configuración solicitada para ejecutar localmente con `backend.env`, sin inventar credenciales que todavía no se conocen.

#### Decisiones importantes
- Usar `pg` con `Pool` detrás del contrato inyectable `DatabasePort`/`DATABASE_PORT`.
- Cargar configuración principalmente mediante `.env` (con `backend.env` como alternativa) y mantener ambos archivos locales fuera de Git.
- La conexión real a PostgreSQL corresponde al integrante de BD; esta fase del backend no conectará ni modificará una instancia real.
- No crear tablas, reglas o contratos de Personas desde el backend si el diseño del equipo de BD todavía no los aprobó.
- Mantener endpoints y lógica de negocio separados para que los casos de uso puedan extraerse de NestJS y sus adapters.

#### Avances
- Corregidos imports faltantes de `AppModule` y registrados módulos de Personas, Carnés y Plantillas.
- Agregados `DatabasePort.query`, `ping`, `transaction` y cierre de pool en `PostgresDatabase`.
- Agregado `GET /health`; el health check usa `SELECT 1` y mapea fallo de DB a HTTP 503.
- Agregados `backend.env.example`, `.env` local con marcador, carga de `.env`/`backend.env` y exclusión de ambos archivos locales en `.gitignore`.
- Agregados tests de validación de configuración, health check y e2e con el proveedor PostgreSQL simulado.
- Documentada la estructura y los métodos iniciales en `arquitectura-backend.md`; actualizada la matriz con bloqueos explícitos.
- Anotados los problemas de integración visibles en el SQL actual: FK de persona pendiente, FK de auditoría de roles posiblemente incorrecta, falta de asociación de plantilla a tipo y restricción HTTPS de `archivo_url`.
- Build, pruebas unitarias, e2e y lint de archivos modificados pasan.

#### Pendientes
- Esperar a que el integrante de BD configure y valide la conexión real; entonces probar `/health` con su entorno.
- Completar la autenticación RF-048–RF-050 cuando se acuerden hash de contraseña, token, expiración y alta inicial de administrador.
- Implementar RF-001–RF-005 después de que BD publique y apruebe esquema, tipos y contrato de Personas.
- Acordar almacenamiento de fotografías y de archivos de carnés, incluida una solución compatible con el CHECK HTTPS actual.
- Acordar la plantilla inicial, asociación a tipo de persona y validar la regla de vigencia hardcodeada en el SQL antes de emitir carnés.
- Definir reglas de transición y motivo de los estados antes de implementar RF-019–RF-020.

#### Observaciones (opcional)
- `backend.env.example`, `.env` y `backend.env` usan `replace-me` como marcador; todavía no son una conexión real porque faltan las credenciales y el nombre de la base.
- Docker está instalado, pero el daemon no estaba corriendo durante la comprobación; además, por decisión del equipo backend no levantará ni conectará una base real.
- La prueba e2e usa un mock, así que valida la ruta y el wiring de NestJS, no la disponibilidad de PostgreSQL.

### Actualización: 2026-12-29 — Guía alineada al ER

#### Resumen de cosas importantes
- Se revisó el ER `SavideIdER.drawio.html` contra la arquitectura/matriz backend y el borrador `DB/carnets.sql`.
- Se estableció que esta fase documenta la guía para backend/frontend; no modifica ni conecta la base de datos.

#### Decisiones importantes
- `USUARIOS_ROLES` representa la relación N:M usuario/rol; no duplicar con `USUARIOS.rol_id`.
- La asociación de plantillas con tipos de persona es N:M; falta definir/dibujar el puente.
- `PERSONAS.programa_id` se mantiene como referencia a `DEPENDENCIAS`.
- El modelo de estados se guía por `ESTADOS_CARNET` como asociación; la forma de obtener el estado vigente queda pendiente.
- RF-009 queda pendiente; no asumir el UUID extra del DDL. No agregar a la guía campos de auditoría/borrado o la regla RF-017 que el ER actual no define.

#### Estructura actual y objetivo

```text
Back/src/
  app.module.ts
  database/                 # DatabasePort + adapter PostgreSQL técnico
  health/                   # health check; no se ejecutó contra una BD real
  modules/
    person/                 # esqueleto; futuro DTO/servicio/repositorio
    card/                   # esqueleto y helper QR; futuro casos de uso/repositorio
    template/               # esqueleto
    auth/                   # módulo futuro para USUARIOS/ROLES/USUARIOS_ROLES
```

La estructura de `auth/`, DTOs y repositorios es objetivo, no implementación
actual. Los módulos de negocio deben mantener Controller → Service/caso de uso
→ puerto de repositorio → adapter PostgreSQL. El contrato de cada adapter se
deriva del ER aprobado, no del borrador de SQL.

#### Avances
- Documentadas las entidades por módulo y diferencias del DDL con el ER.
- Actualizadas arquitectura/matriz para que estado, roles, plantillas e
  identificador tengan las decisiones confirmadas o queden marcados pendientes.

#### Pendientes
- Aclarar cómo `CARNETS.estado_carnet_id` convive con `ESTADOS_CARNET` y cuál
  es el estado vigente.
- Completar en el ER el vínculo Carnés-Plantillas, la asociación N:M
  Plantillas-Tipos de persona y retirar la redundancia de rol directo.
- Revisar cardinalidad de `programa_id`, los dos roles de estado en historial,
  RF-004 y los campos/reglas no representados por el diagrama.
- El equipo de BD debe reconciliar DDL/diccionario con ER; backend no realiza
  esa tarea ni prueba una conexión real.

