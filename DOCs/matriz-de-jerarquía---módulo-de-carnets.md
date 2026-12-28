# Matriz de Jerarquía — Módulo de Carnets

Esta matriz ordena **exclusivamente** los requerimientos, entidades y criterios DBA indicados para el módulo de **Carnets**, siguiendo un orden de construcción guiado por dependencias técnicas estrictas (de infraestructura y catálogos base hacia lógica transaccional, auditoría y consultas).

## Matriz de Jerarquía y Orden Óptimo de Construcción

| Orden | Nivel / Fase | Código / Elemento | Tipo | Descripción | Depende de | Justificación Técnica |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **1** | **0. Base e Infraestructura** | **Configuración PostgreSQL** | Entidad / Infra | Motor de base de datos, esquemas, zona horaria y extensiones (ej. UUID). | Ninguno | Entorno obligatorio para desplegar tablas, restricciones e índices. |
| **2** | **0. Base e Infraestructura** | **RDBA-011** | RDBA | Campos de auditoría técnica (`id`, `activo`, `fecha_creacion`, `fecha_modificacion`, `usuario_creacion`, `usuario_modificacion`). | Configuración PostgreSQL | Define el estándar de columnas que deben heredar todas las tablas desde su creación. |
| **3** | **0. Base e Infraestructura** | **RDBA-012** | RDBA | Evitar eliminación física (borrado lógico mediante `activo` o estado). | RDBA-011 | Regla transversal de diseño SQL que condiciona las consultas y restricciones únicas. |
| **4** | **1. Seguridad y Acceso** | **ROLES** | Entidad | Catálogo de roles del sistema. | RDBA-011, RDBA-012 | Debe existir antes de asignar permisos o vincular usuarios. |
| **5** | **1. Seguridad y Acceso** | **USUARIOS** | Entidad | Almacenamiento de credenciales y datos de acceso de operadores/usuarios. | RDBA-011, RDBA-012 | Requerido para poblar `usuario_creacion`/`usuario_modificacion` y auditar acciones. |
| **6** | **1. Seguridad y Acceso** | **Tabla intermedia usuarios/roles** | Entidad | Relación N:M entre `USUARIOS` y `ROLES`. | USUARIOS, ROLES | Resuelve la asignación múltiple de roles por usuario con integridad referencial. |
| **7** | **1. Seguridad y Acceso** | **RF-048** | RF | Autenticación de usuarios. | USUARIOS | Gatekeeper base: ningún endpoint ni operación crítica debe exponerse sin identidad verificada. |
| **8** | **1. Seguridad y Acceso** | **RF-049** | RF | Gestión de roles. | ROLES, usuarios/roles, RF-048 | Permite administrar perfiles operativos antes de aplicar restricciones por acción. |
| **9** | **1. Seguridad y Acceso** | **RF-050** | RF | Control de permisos. | RF-048, RF-049 | Bloquea o habilita las acciones del módulo de carnés según el rol autenticado. |
| **10** | **2. Catálogos de Carné** | **ESTADOS_CARNET** | Entidad | Tabla paramétrica de estados del ciclo de vida del carné. | RDBA-011, RDBA-012 | Tabla maestra sin dependencias de negocio; necesaria como llave foránea en Carnés e Historial. |
| **11** | **2. Catálogos de Carné** | **RDBA-005** | RDBA | Modelo de estados. | ESTADOS_CARNET | Formaliza la estructura relacional y los registros iniciales (seed) de estados. |
| **12** | **2. Catálogos de Carné** | **RF-018** | RF | Administrar estados del carné. | RDBA-005, RF-050 | Expone el mantenimiento de los estados que gobernarán el flujo del carné. |
| **13** | **2. Catálogos de Carné** | **PLANTILLAS_CARNET** | Entidad | Almacén de plantillas, versiones y configuración visual/estructural. | RDBA-011, RDBA-012 | El carné necesita referenciar la plantilla y versión con la que fue emitido. |
| **14** | **2. Catálogos de Carné** | **RDBA-007** | RDBA | Modelo de plantillas. | PLANTILLAS_CARNET | Asegura estructura para versionamiento y campos configurables desde el inicio. |
| **15** | **3. Núcleo de Carnés** | **RDBA-004** | RDBA | Modelo de carnés (identificador único, estado, vigencia, plantilla). | ESTADOS_CARNET, PLANTILLAS_CARNET, RDBA-011, RDBA-012 | Entidad central del módulo; depende de los catálogos de estados y plantillas. |
| **16** | **3. Núcleo de Carnés** | **RDBA-010** | RDBA | Integridad referencial (PK, FK y restricciones `UNIQUE`). | RDBA-004, RDBA-005, RDBA-007, usuarios/roles | Blinda la consistencia entre tablas y prepara el terreno para las reglas de unicidad. |
| **17** | **3. Núcleo de Carnés** | **RF-009** | RF | Generar identificador único del carné. | Configuración PostgreSQL, RDBA-004, RDBA-010 | Debe definirse antes o junto con la emisión para garantizar unicidad global (`UNIQUE`). |
| **18** | **3. Núcleo de Carnés** | **RF-017** | RF | Permitir solo un carné activo por persona y tipo. | RDBA-004, RDBA-010, RDBA-012 | En PostgreSQL conviene asegurarlo con un índice único parcial (`WHERE estado = activo`). |
| **19** | **3. Núcleo de Carnés** | **RF-021** | RF | Definir fecha de emisión automática. | RDBA-004 | Atributo obligatorio en el momento exacto de crear/emitir un carné. |
| **20** | **3. Núcleo de Carnés** | **RF-022** | RF | Definir fecha de vencimiento. | RDBA-004, RF-021 | Establece el límite temporal respecto a la fecha de emisión. |
| **21** | **3. Núcleo de Carnés** | **RF-023** | RF | Calcular vigencia según tipo de persona/regla. | RF-021, RF-022 | Automatiza el cálculo de `fecha_vencimiento` durante la generación del carné. |
| **22** | **4. Emisión y Trazabilidad** | **HISTORIAL_CARNETS** | Entidad | Registro de cambios de estado y acciones sobre cada carné. | RDBA-004, ESTADOS_CARNET, USUARIOS, RDBA-011 | Requiere que ya existan las tablas de carnés, estados y usuarios para sus FKs. |
| **23** | **4. Emisión y Trazabilidad** | **RDBA-006** | RDBA | Modelo de historial. | HISTORIAL_CARNETS, RDBA-010 | Consolida la estructura de trazabilidad para cambios de estado y auditoría de negocio. |
| **24** | **4. Emisión y Trazabilidad** | **RF-008** | RF | Generar carné. | RDBA-004, PLANTILLAS_CARNET, RF-009, RF-017, RF-021..023, RF-050 | Orquesta todas las piezas previas: plantilla, ID único, vigencia y regla de único activo. |
| **25** | **4. Emisión y Trazabilidad** | **RF-019** | RF | Cambiar estado del carné. | ESTADOS_CARNET, RDBA-006, RF-008 | Permite transicionar el carné entre estados según reglas de negocio. |
| **26** | **4. Emisión y Trazabilidad** | **RF-020** | RF | Registrar motivo de cambio de estado (fecha, usuario, estado anterior). | RDBA-006, USUARIOS, RF-019 | Garantiza que cada ejecución de RF-019 persista una fila inmutable en `HISTORIAL_CARNETS`. |
| **27** | **4. Emisión y Trazabilidad** | **RF-051** | RF | Auditoría de acciones de usuario. | USUARIOS, RF-048, RF-008, RF-019 | Registra de forma transversal quién ejecutó generación, cambios de estado y descargas. |
| **28** | **5. Consulta y Rendimiento** | **RDBA-009** | RDBA | Índices sobre campos de consulta frecuente. | RDBA-004, RF-009, RF-021, RF-022 | Se optimizan sobre los patrones reales de filtrado (ID, estado, emisión, vencimiento). |
| **29** | **5. Consulta y Rendimiento** | **RF-010** | RF | Consultar carnés mediante filtros. | RF-008, RDBA-009, RF-050 | Una vez emitidos e indexados los carnés, habilita búsquedas rápidas y filtradas. |
| **30** | **5. Consulta y Rendimiento** | **RF-024** | RF | Identificar carnés vencidos. | RF-022, RF-010, RDBA-009 | Consulta especializada que compara `fecha_vencimiento` contra la fecha actual. |
| **31** | **5. Consulta y Rendimiento** | **RF-011** | RF | Descargar carné en formato digital. | RF-008, RF-010, RF-050, RF-051 | Acción final sobre un carné ya generado y consultable, dejando rastro de auditoría. |

## Ruta Crítica de Dependencias

1. **PostgreSQL + Estándares DBA (`RDBA-011`, `RDBA-012`)** → Evita retrabajo de migraciones al incluir campos de auditoría técnica y borrado lógico desde el primer script SQL.
2. **IAM (`ROLES`, `USUARIOS`, `usuarios/roles`, `RF-048`–`RF-050`)** → Permite que toda operación posterior (emisión, cambio de estado, descarga) nazca autenticada y atribuida a un usuario real.
3. **Catálogos (`ESTADOS_CARNET`, `PLANTILLAS_CARNET`) → Tabla central (`RDBA-004` + `RDBA-010`)** → Garantiza integridad referencial y permite implementar **RF-017** (único carné activo) en PostgreSQL desde el motor de base de datos.
4. **Ciclo de vida e historial (`HISTORIAL_CARNETS`, `RF-008`, `RF-019`, `RF-020`, `RF-051`)** → Ningún carné se emite o cambia de estado sin trazabilidad.
5. **Índices (`RDBA-009`) → Consultas y salidas (`RF-010`, `RF-024`, `RF-011`)** → Cierra el módulo con búsquedas eficientes, detección de vencidos y descarga digital.