# Arquitectura inicial del backend

## Objetivo

Implementar el PMV de forma incremental, manteniendo separadas las reglas de
negocio, HTTP y acceso a PostgreSQL. Así, una funcionalidad o API podrá
reutilizarse o extraerse sin llevarse dependencias innecesarias de NestJS,
controladores HTTP o una instancia concreta de base de datos.

Esta primera entrega cubre la base de configuración/conexión, la estructura de
módulos y el health check. **No** afirma que ya estén implementados el CRUD de
personas, autenticación, emisión de carnés ni plantillas dinámicas.

## Estructura existente y planificada

```text
Back/
  backend.env.example
  src/
    app.module.ts
    main.ts
    database/
      database.module.ts
      database.port.ts
      environment.validation.ts
      postgres.database.ts
      environment.validation.spec.ts
    health/
      health.controller.ts
      health.controller.spec.ts
    modules/
      auth/                         # plan RF-048..050; aún no implementado
        auth.module.ts              # usuarios/roles por USUARIOS_ROLES
      person/
        person.controller.ts
        person.module.ts
        person.service.ts
        dto/                         # DTOs de entrada/salida por agregar
        repositories/                # contratos y adaptadores por agregar
      card/
        card.controller.ts
        card.module.ts
        card.service.ts
        dto/                         # DTOs de entrada/salida por agregar
        repositories/                # contratos y adaptadores por agregar
      template/
        template.controller.ts
        template.module.ts
        template.service.ts
        repositories/                # agregar cuando se implemente RF-025..030
  test/
    app.e2e-spec.ts
```

Las carpetas `dto/` y `repositories/` de Personas y Carnés son la estructura
objetivo, no una afirmación de que sus archivos ya estén implementados. Se
agregarán cuando cada fila de la matriz llegue a ese módulo.

## Responsabilidad de cada capa

### Composición de la aplicación

`src/app.module.ts` es el punto de composición: carga configuración, importa
el módulo de persistencia y registra los módulos de Personas, Carnés y
Plantillas. No debe contener consultas SQL ni reglas de negocio.

`src/main.ts` crea NestJS, activa los hooks de cierre y escucha en `PORT` (3000
por defecto). Los módulos de funcionalidad se pueden importar en otra
aplicación NestJS sin mover el arranque de este backend.

### Módulos de dominio

Cada módulo agrupa sus rutas, servicios y persistencia:

- **Controller:** traduce HTTP a llamadas del servicio, valida la forma de la
  petición mediante DTO y define códigos/respuestas HTTP. No construye SQL.
- **Service:** ejecuta el caso de uso y coordina reglas del dominio. No accede
  a `Request`/`Response` ni decide detalles de presentación.
- **Repository/adapter:** encapsula las consultas de una entidad y transforma
  filas SQL a modelos del módulo. No debe contener lógica de HTTP.
- **DTO/modelo:** define las entradas/salidas del límite de API o del dominio.
  No se debe compartir directamente una fila cruda de PostgreSQL como contrato
  público.

## Mapeo esperado desde el ER

Este es el límite previsto de módulos para diseñar APIs y DTOs; no son
repositories ni tablas implementadas. Los nombres/relaciones finales deben
seguir la revisión de `SavideIdER.drawio.html`, no inferirse del borrador
`DB/carnets.sql`.

| Módulo previsto | Entidades ER | Responsabilidad |
| --- | --- | --- |
| `PersonModule` | `PERSONAS`, `TIPOS_DOCUMENTO`, `TIPOS_PERSONA`, `DEPENDENCIAS` | Registrar/consultar personas, asociar catálogos y tratar `programa_id` como referencia a `DEPENDENCIAS`. |
| `CardModule` | `CARNETS`, `HISTORIAL_CARNETS`, `ESTADOS`, `ESTADOS_CARNET` | Casos de emisión, consulta e historial. La resolución del estado vigente en el puente está pendiente. |
| `TemplateModule` | `PLANTILLAS_CARNET` y su asociación N:M con `TIPOS_PERSONA` | Consultar/seleccionar plantilla compatible. La tabla puente aún debe quedar definida en el ER/contrato. |
| `AuthModule` (planificado) | `USUARIOS`, `ROLES`, `USUARIOS_ROLES` | Autenticación/autorización mediante la relación N:M; no duplicarla con `USUARIOS.rol_id`. |

RF-009 queda pendiente: `codigo_carne` aparece en el ER, pero todavía no se ha
acordado si satisface el requisito o si se necesita otro identificador. No
exponer el UUID adicional del borrador SQL como contrato aprobado. RF-017,
unicidad de documento y auditoría/borrado lógico también requieren resolución
porque no están modelados en el ER revisado.

Antes de crear DTOs/repositorios hay que aclarar en el diagrama
`CARNETS.estado_carnet_id` junto al puente de estados, el destino ausente de
la relación Carnés-Plantillas, la asociación N:M de plantilla/tipo sin puente,
la duplicación del rol directo y el puente, las cardinalidades de
`programa_id`/`DEPENDENCIAS` y las dos referencias de estado del historial.

Ejemplo de flujo cuando esté implementado el registro:

```text
POST /persons
  -> PersonController recibe CreatePersonDto
  -> PersonService valida reglas y coordina el caso de uso
  -> PersonRepositoryPort.create(...) (contrato del dominio)
  -> PostgresPersonRepository usa DatabasePort.query(...)
  -> PostgreSQL
  <- el servicio devuelve el modelo de persona
  <- el controller responde con HTTP/JSON
```

El ejemplo muestra el flujo previsto; `POST /persons` aún no está creado. El
contrato final de ruta y campos debe alinearse con el ER y el diccionario de
Personas antes de implementarlo.

## Métodos de negocio que ya existen

En esta fase todavía no hay métodos de negocio completos:

- `PersonController` y `PersonService` son esqueletos vacíos; no exponen ni
  registran personas.
- `CardController` no expone endpoints. `CardService.generarCodigoQR(data:
  string): Promise<string>` usa `qrcode.toDataURL` y entrega un QR como data URL;
  no persiste un carné ni genera por sí solo el archivo completo.
- `TemplateController` y `TemplateService` son esqueletos para el módulo que se
  implementará después.
- `HealthController.check()` verifica la conexión y es la única ruta HTTP nueva
  de esta fase.

## Conexión PostgreSQL disponible

### Configuración

`@nestjs/config` busca primero `.env` y también admite `backend.env` desde la
carpeta `Back`. `DATABASE_URL` es obligatoria y debe usar `postgres://` o
`postgresql://`. `backend.env.example` es una plantilla, no credenciales listas
para conectarse.

Para iniciar la configuración local en PowerShell:

```powershell
Copy-Item backend.env.example .env
```

Después edita `.env` con la URL de PostgreSQL que te dé el integrante de BD.
`.env` y `backend.env` están en `.gitignore`; no publiques contraseñas ni uses
credenciales productivas en desarrollo. Este workspace tiene un `backend.env`
local y un `.env` local, ambos con el marcador `replace-me`; sustituirlos por
datos reales sigue pendiente porque aún no están definidos. La responsabilidad
de conectar la base real es del integrante de BD.

El backend mantiene el pool/adapter como límite técnico, pero no se debe
ejecutar `GET /health` contra una base real ni integrar repositorios hasta que
el responsable de BD confirme que la instancia y su esquema están listos.

Al crear el proveedor de base de datos, `requireDatabaseUrl` valida la URL antes
de crear el pool. Una configuración ausente o inválida falla explícitamente al
iniciar el backend.

### Inyección y adaptador

`database.port.ts` define:

- `DATABASE_PORT`: token de inyección estable, separado del adaptador `pg`.
- `DatabaseRow`: forma mínima de una fila SQL.
- `SqlExecutor`: contrato para ejecutar consultas con parámetros.
- `DatabasePort`: contrato que agrega `ping` y transacciones.

`DatabaseModule` construye `PostgresDatabase` usando `DATABASE_URL` y exporta
el proveedor bajo `DATABASE_PORT`. Los módulos de funcionalidad importan
`DatabaseModule` explícitamente; no dependen de un singleton global oculto.

`PostgresDatabase` encapsula `pg.Pool` y ofrece estos métodos:

| Método | Firma / resultado | Uso |
| --- | --- | --- |
| `query<Row>(sql, values?)` | `Promise<Row[]>` | Ejecuta SQL parametrizado en el pool; valores en el SQL usan `$1`, `$2`, etc. |
| `ping()` | `Promise<void>` | Ejecuta `SELECT 1`; verifica conectividad sin leer información de negocio. |
| `transaction(operation)` | `Promise<Result>` | Reserva una conexión, ejecuta `BEGIN`, pasa un `SqlExecutor` ligado a esa conexión, y hace `COMMIT`; ante error intenta `ROLLBACK` y vuelve a propagar el error original. |
| `onModuleDestroy()` | `Promise<void>` | Cierra el pool al apagar NestJS. |

Ejemplo de uso futuro en un repository:

```ts
const rows = await this.database.query<PersonRow>(
  'SELECT id, nombres, apellidos FROM mod_personas.personas WHERE id = $1',
  [personId],
);
```

Toda entrada del usuario debe enviarse como parámetro; nunca concatenarse en
SQL. Las operaciones que deben persistirse juntas (por ejemplo emitir un carné
y crear su evento inicial de historial) deben usar `transaction` y el mismo
executor recibido en la callback.

`BIGINT` en `pg` normalmente se entrega como texto para evitar pérdida de
precisión en JavaScript. Los repositories deben conservar IDs como `string` o
convertirlos de forma validada; no hacer `Number(id)` sin comprobar el rango.

### Health check

`GET /health` llama `DatabasePort.ping()`:

- Con respuesta de PostgreSQL devuelve `200` y
  `{ "status": "ok", "database": "connected" }`.
- Si falla PostgreSQL, devuelve `503 Service Unavailable` sin publicar
  credenciales ni detalles internos de la conexión.

El proceso puede arrancar con el pool configurado aunque PostgreSQL todavía no
responda; `/health` es la señal de readiness de la dependencia, no crea tablas.
La prueba e2e usa un proveedor simulado y no acredita que exista conexión a una
instancia real. El servidor local sí inició leyendo `backend.env`; su health
check devolvió 503 con el marcador `replace-me`, como se espera sin credenciales
válidas.

## Reutilización y extracción

1. Los módulos de dominio dependen del token `DATABASE_PORT`, no de `pg.Pool`.
2. Controllers y servicios no se exportan como lógica portable: cuando un caso
   de uso deba reutilizarse fuera de NestJS, se extrae su servicio de dominio y
   sus interfaces, dejando un controller/adaptador HTTP en cada aplicación.
3. Las consultas de una entidad viven en su repository, no en controllers.
4. El módulo PostgreSQL puede extraerse como paquete compartido si el otro
   proyecto usa el mismo contrato. Si el destino usa otra base, se implementa
   otro adapter del mismo `DatabasePort` donde el SQL sea compatible.
5. Los módulos no deben leer `process.env` directamente; configuración y
   persistencia entran por proveedores.
6. Archivos/fotos se conectarán mediante un puerto de almacenamiento separado
   cuando RF-005/RF-008 se implementen; el caso de uso no debe depender de una
   ruta local o proveedor cloud concreto.

## Relación con el esquema del equipo de BD

`DB/carnets.sql` define por ahora `mod_carnets` y usa claves `BIGINT`, pero no
es una traducción fiel del ER: usa `estados_carnet` como catálogo, no tiene la
FK de `carnets.persona_id` y agrega columnas/reglas que el ER no muestra. No
asumir schemas, nombres de columna, tipos ni constraints de ese SQL como
contrato final. El equipo de BD debe reconciliarlo con el ER; backend no crea
una segunda definición de tablas ni modifica SQL en esta fase.

El ER relaciona una persona con cero o muchos carnés. RF-017 (máximo uno activo
por persona/tipo) no aparece en el diagrama revisado; queda pendiente y no se
debe inferir del trigger del DDL actual.

### Hallazgos pendientes de contrato/DDL

- La FK de `carnets.persona_id` está dibujada en el ER, pero falta en el DDL.
- El DDL usa `estados_carnet` como catálogo, a diferencia del ER con `ESTADOS`
  y un puente `ESTADOS_CARNET`; falta definir cómo se lee el estado vigente.
- SQL y ER discrepan sobre roles, plantilla/tipo de persona, identificador,
  auditoría, borrado lógico y `tipo_carne`; revisar el contrato de BD antes de
  implementar endpoints.
- La función SQL de vigencia usa valores codificados por `tipo_carne`, aunque
  el ER contiene `TIPOS_PERSONA.vigencia_meses`.
- El CHECK actual de `carnets.archivo_url` solo acepta URLs HTTPS; la decisión
  de almacenamiento y el modo de servir descargas siguen pendientes.

Estos hallazgos no se modificaron desde el backend. Deben resolverse con BD
antes de depender del DDL en una API.

## Pruebas de esta fase

- `environment.validation.spec.ts` valida URL obligatoria, protocolo y errores.
- `health.controller.spec.ts` valida respuesta positiva y servicio no disponible
  sin una base real.
- `test/app.e2e-spec.ts` valida la ruta HTTP `/health` reemplazando el proveedor
  PostgreSQL por un mock.
- `npm run build`, `npm test -- --runInBand` y
  `npm run test:e2e -- --runInBand` verifican compilación y suites actuales.

La conexión a una base PostgreSQL real queda pendiente hasta configurar una
instancia de desarrollo y ejecutar el health check con su URL.
