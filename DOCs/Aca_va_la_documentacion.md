# Bitácora de trabajo

Agreguen una entrada por cada día en que el equipo avance en el proyecto. No
reemplacen entradas anteriores: la bitácora debe conservar el historial.

## Plantilla diaria

### Fecha: AAAA-MM-DD

#### Resumen de cosas importantes
- 

#### Decisiones importantes
- 

#### Avances
- 

#### Pendientes
- 

#### Observaciones (opcional)
- 


### Fecha: 2026-12-27

#### Resumen de cosas importantes
- Se trabajó en la definición, documentación y alineación técnica del módulo de Carnets (`id-card-back`, rama `mvp0-backend`) a partir de los requerimientos funcionales (`RF`), no funcionales/DBA (`RDBA`), el diagrama ER (`image_c8f064.png`) y la issue de coordinación con el módulo de Personas.
- Se construyó la jerarquía de 31 elementos del módulo de Carnets (ordenando infraestructura/DBA, IAM, catálogos, núcleo, trazabilidad e índices) y se exportó en Excel (`.xlsx` importable a Google Sheets) y Markdown (`matriz_jerarquia_carnets.md`).
- Se elaboró el diccionario de datos en Markdown (`diccionario_datos_carnets.md`) y se depuró el script PostgreSQL para mantener coherencia entre matriz, diccionario, ER y reglas del MVP.

#### Decisiones importantes
- Establecer `carnets.estado_carnet_id` como única fuente de verdad del estado actual del carné para evitar duplicidad con tablas puente/asociación.
- Alinear las semillas iniciales de `estados_carnet` con el alcance del issue (`ACTIVO`, `INACTIVO`, `VENCIDO`) junto con los estados de control necesarios (`BLOQUEADO`, `ANULADO`, `REEMPLAZADO`).
- Incluir `identificador_unico` (`UUID`) en `carnets` para cumplir `RF-009` / `RDBA-004`, manteniendo `persona_id` pendiente de FK formal hacia `PERSONAS.id` hasta integrar con el equipo de Personas.
- Retirar `mod_carnets.auditoria_acciones` (junto con su índice y trigger append-only) del script PostgreSQL al no figurar una tabla de auditoría general en el ER revisado, apoyando `RF-051` en `historial_carnets` y en los campos/triggers de auditoría técnica `RDBA-011`.
- Corregir `fk_roles_usuario_modificacion` para que apunte a `usuario_modificacion` (en lugar de `usuario_creacion`).

#### Avances
- Matriz de jerarquía y ruta crítica generadas en `matriz_jerarquia_carnets.xlsx` (hojas `Matriz_Jerarquia` y `Ruta_Critica`) y `matriz_jerarquia_carnets.md`.
- Diccionario de datos generado en `diccionario_datos_carnets.md`.
- Diagnóstico del diagrama ER (`image_c8f064.png`) identificando entidades del núcleo (`CARNETS`, `ESTADOS_CARNET`/`ESTADOS`, `HISTORIAL_CARNETS`, `PLANTILLAS_CARNET`, `USUARIOS`, `ROLES`, `USUARIOS_ROLES`) frente a las de integración (`PERSONAS`, `TIPOS_PERSONA`, `TIPOS_DOCUMENTO`, `DEPENDENCIAS`).
- Script PostgreSQL corregido y completo bajo `mod_carnets` con `RDBA-011`, `RDBA-012`, `RF-017` (trigger deferrable), `RF-023` (cálculo de vigencia), `historial_carnets` inmutable e índices `RDBA-009`.

#### Pendientes
- Revisar y aprobar conjuntamente con la persona de BD de Personas: FK de `carnets.persona_id`, eliminación/resolución de la duplicidad entre `ESTADOS` y la tabla puente `ESTADOS_CARNET`, y definición de si `USUARIOS` mantiene `rol_id` directo o usa solo `USUARIOS_ROLES`.
- Confirmar si se incorporará en una migración posterior una tabla de auditoría general en el ER para `RF-051`.
- Preparar la configuración compartida de PostgreSQL con Docker, migraciones reproducibles, semillas de roles/estados y el procedimiento seguro (sin secretos) para el usuario administrador inicial.

#### Observaciones (opcional)
- En el historial de esta conversación el script SQL inicial llegó truncado en `fn_bloquear_mutacion_append_only()`, por lo que conviene validar el script completo en una instancia limpia de PostgreSQL antes de subirlo a `mvp0-backend`.
