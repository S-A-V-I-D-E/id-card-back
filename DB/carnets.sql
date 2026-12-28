-- ============================================================================
-- Módulo de Carnets
-- Orden de construcción:
--   Fase 0: Infraestructura, RDBA-011 (auditoría técnica), RDBA-012 (borrado lógico)
--   Fase 1: IAM (ROLES, USUARIOS, USUARIOS_ROLES, soporte RF-048..RF-050)
--   Fase 2: Catálogos (ESTADOS_CARNET + RDBA-005, PLANTILLAS_CARNET + RDBA-007)
--   Fase 3: Núcleo (RDBA-004, RDBA-010, RF-009, RF-017, RF-021..RF-023)
--   Fase 4: Emisión y trazabilidad (HISTORIAL_CARNETS + RDBA-006; RF-051 vía
--           historial_carnets + RDBA-011 hasta aprobar tabla general en el ER)
--   Fase 5: Índices de consulta (RDBA-009, RF-010, RF-024, RF-011)
-- ============================================================================

BEGIN;

-- ============================================================================
-- FASE 0: Base e Infraestructura (Configuración, RDBA-011, RDBA-012)
-- ============================================================================
CREATE EXTENSION IF NOT EXISTS pgcrypto;

CREATE SCHEMA IF NOT EXISTS mod_carnets;
REVOKE ALL ON SCHEMA mod_carnets FROM PUBLIC;

SET LOCAL search_path = mod_carnets, pg_catalog;

CREATE OR REPLACE FUNCTION mod_carnets.fn_usuario_actual_id()
RETURNS BIGINT
LANGUAGE plpgsql
STABLE
SECURITY INVOKER
SET search_path = mod_carnets, pg_catalog
AS $$
DECLARE
    v_val TEXT := current_setting('app.current_user_id', TRUE);
BEGIN
    IF v_val IS NULL OR btrim(v_val) = '' THEN
        RETURN NULL;
    END IF;
    RETURN v_val::BIGINT;
END;
$$;

CREATE OR REPLACE FUNCTION mod_carnets.fn_auditoria_update()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY INVOKER
SET search_path = mod_carnets, pg_catalog
AS $$
DECLARE
    v_actor BIGINT := mod_carnets.fn_usuario_actual_id();
BEGIN
    NEW.fecha_modificacion := clock_timestamp();
    IF v_actor IS NOT NULL THEN
        NEW.usuario_modificacion := v_actor;
    END IF;
    RETURN NEW;
END;
$$;

CREATE OR REPLACE FUNCTION mod_carnets.fn_bloquear_delete_fisico()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY INVOKER
SET search_path = mod_carnets, pg_catalog
AS $$
BEGIN
    RAISE EXCEPTION 'RDBA-012: Eliminación física prohibida en %. Use borrado lógico (activo = FALSE).', TG_TABLE_NAME
        USING ERRCODE = 'restrict_violation';
END;
$$;

-- ============================================================================
-- FASE 1: Seguridad y Acceso (ROLES, USUARIOS, USUARIOS_ROLES)
-- ============================================================================
CREATE TABLE mod_carnets.roles (
    id                    BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    codigo                VARCHAR(40)  NOT NULL,
    nombre                VARCHAR(80)  NOT NULL,
    descripcion           VARCHAR(300) NOT NULL DEFAULT '',
    permisos              JSONB        NOT NULL DEFAULT '[]'::jsonb,
    activo                BOOLEAN      NOT NULL DEFAULT TRUE,
    fecha_creacion        TIMESTAMPTZ  NOT NULL DEFAULT clock_timestamp(),
    fecha_modificacion    TIMESTAMPTZ  NOT NULL DEFAULT clock_timestamp(),
    usuario_creacion      BIGINT       NULL,
    usuario_modificacion  BIGINT       NULL,

    CONSTRAINT uq_roles_codigo UNIQUE (codigo),
    CONSTRAINT ck_roles_codigo CHECK (codigo = upper(btrim(codigo)) AND length(btrim(codigo)) > 0),
    CONSTRAINT ck_roles_permisos_array CHECK (jsonb_typeof(permisos) = 'array')
);

CREATE TABLE mod_carnets.usuarios (
    id                    BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    username              VARCHAR(60)  NOT NULL,
    email                 VARCHAR(180) NOT NULL,
    password_hash         TEXT         NOT NULL,
    bloqueado_hasta       TIMESTAMPTZ  NULL,
    intentos_fallidos     SMALLINT     NOT NULL DEFAULT 0,
    ultimo_acceso         TIMESTAMPTZ  NULL,
    activo                BOOLEAN      NOT NULL DEFAULT TRUE,
    fecha_creacion        TIMESTAMPTZ  NOT NULL DEFAULT clock_timestamp(),
    fecha_modificacion    TIMESTAMPTZ  NOT NULL DEFAULT clock_timestamp(),
    usuario_creacion      BIGINT       NULL,
    usuario_modificacion  BIGINT       NULL,

    CONSTRAINT uq_usuarios_username UNIQUE (username),
    CONSTRAINT uq_usuarios_email UNIQUE (email),
    CONSTRAINT ck_usuarios_intentos CHECK (intentos_fallidos >= 0)
);

ALTER TABLE mod_carnets.roles
    ADD CONSTRAINT fk_roles_usuario_creacion
        FOREIGN KEY (usuario_creacion) REFERENCES mod_carnets.usuarios (id) ON DELETE RESTRICT,
    ADD CONSTRAINT fk_roles_usuario_modificacion
        FOREIGN KEY (usuario_creacion) REFERENCES mod_carnets.usuarios (id) ON DELETE RESTRICT;

ALTER TABLE mod_carnets.usuarios
    ADD CONSTRAINT fk_usuarios_usuario_creacion
        FOREIGN KEY (usuario_creacion) REFERENCES mod_carnets.usuarios (id) ON DELETE RESTRICT,
    ADD CONSTRAINT fk_usuarios_usuario_modificacion
        FOREIGN KEY (usuario_modificacion) REFERENCES mod_carnets.usuarios (id) ON DELETE RESTRICT;

CREATE TABLE mod_carnets.usuarios_roles (
    id                    BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    usuario_id            BIGINT      NOT NULL,
    rol_id                BIGINT      NOT NULL,
    asignado_en           TIMESTAMPTZ NOT NULL DEFAULT clock_timestamp(),
    activo                BOOLEAN     NOT NULL DEFAULT TRUE,
    fecha_creacion        TIMESTAMPTZ NOT NULL DEFAULT clock_timestamp(),
    fecha_modificacion    TIMESTAMPTZ NOT NULL DEFAULT clock_timestamp(),
    usuario_creacion      BIGINT      NULL,
    usuario_modificacion  BIGINT      NULL,

    CONSTRAINT fk_ur_usuario FOREIGN KEY (usuario_id) REFERENCES mod_carnets.usuarios (id) ON DELETE RESTRICT,
    CONSTRAINT fk_ur_rol     FOREIGN KEY (rol_id)     REFERENCES mod_carnets.roles (id)    ON DELETE RESTRICT,
    CONSTRAINT fk_ur_usr_cre FOREIGN KEY (usuario_creacion) REFERENCES mod_carnets.usuarios (id) ON DELETE RESTRICT,
    CONSTRAINT fk_ur_usr_mod FOREIGN KEY (usuario_modificacion) REFERENCES mod_carnets.usuarios (id) ON DELETE RESTRICT
);

CREATE UNIQUE INDEX uq_usuarios_roles_activo
    ON mod_carnets.usuarios_roles (usuario_id, rol_id)
    WHERE activo = TRUE;

-- ============================================================================
-- FASE 2: Catálogos de Carné (ESTADOS_CARNET + RDBA-005, PLANTILLAS_CARNET + RDBA-007)
-- ============================================================================
CREATE TABLE mod_carnets.estados_carnet (
    id                    BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    codigo                VARCHAR(20)  NOT NULL,
    nombre                VARCHAR(40)  NOT NULL,
    descripcion           VARCHAR(500) NOT NULL DEFAULT '',
    es_estado_activo      BOOLEAN      NOT NULL DEFAULT FALSE,
    es_terminal           BOOLEAN      NOT NULL DEFAULT FALSE,
    activo                BOOLEAN      NOT NULL DEFAULT TRUE,
    fecha_creacion        TIMESTAMPTZ  NOT NULL DEFAULT clock_timestamp(),
    fecha_modificacion    TIMESTAMPTZ  NOT NULL DEFAULT clock_timestamp(),
    usuario_creacion      BIGINT       NULL,
    usuario_modificacion  BIGINT       NULL,

    CONSTRAINT uq_estados_carnet_codigo UNIQUE (codigo),
    CONSTRAINT ck_estados_codigo_upper CHECK (codigo = upper(btrim(codigo)) AND length(btrim(codigo)) > 0),
    CONSTRAINT fk_ec_usr_cre FOREIGN KEY (usuario_creacion) REFERENCES mod_carnets.usuarios (id) ON DELETE RESTRICT,
    CONSTRAINT fk_ec_usr_mod FOREIGN KEY (usuario_modificacion) REFERENCES mod_carnets.usuarios (id) ON DELETE RESTRICT
);

-- Semillas iniciales alineadas con el Issue (ACTIVO, INACTIVO, VENCIDO) y flujo base
INSERT INTO mod_carnets.estados_carnet (codigo, nombre, descripcion, es_estado_activo, es_terminal)
VALUES
    ('ACTIVO',     'Activo',     'Carné vigente y habilitado para uso',         TRUE,  FALSE),
    ('INACTIVO',   'Inactivo',   'Carné temporalmente inhabilitado o sin uso',  FALSE, FALSE),
    ('VENCIDO',    'Vencido',    'Carné fuera de vigencia temporal',            FALSE, TRUE),
    ('BLOQUEADO',  'Bloqueado',  'Carné bloqueado por pérdida, robo o fraude',  FALSE, FALSE),
    ('ANULADO',    'Anulado',    'Carné anulado con trazabilidad de motivo',    FALSE, TRUE),
    ('REEMPLAZADO','Reemplazado','Carné sustituido por renovación o emisión',   FALSE, TRUE)
ON CONFLICT (codigo) DO NOTHING;

CREATE TABLE mod_carnets.plantillas_carnet (
    id                    BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    nombre                VARCHAR(50)   NOT NULL,
    descripcion           VARCHAR(500)  NOT NULL DEFAULT '',
    version               VARCHAR(40)   NOT NULL,
    configuracion_json    JSONB         NOT NULL DEFAULT '{}'::jsonb,
    ancho                 NUMERIC(6, 2) NOT NULL,
    alto                  NUMERIC(6, 2) NOT NULL,
    orientacion           VARCHAR(20)   NOT NULL,
    tiene_anverso         BOOLEAN       NOT NULL DEFAULT TRUE,
    tiene_reverso         BOOLEAN       NOT NULL DEFAULT FALSE,
    activo                BOOLEAN       NOT NULL DEFAULT TRUE,
    fecha_creacion        TIMESTAMPTZ   NOT NULL DEFAULT clock_timestamp(),
    fecha_modificacion    TIMESTAMPTZ   NOT NULL DEFAULT clock_timestamp(),
    usuario_creacion      BIGINT        NULL,
    usuario_modificacion  BIGINT        NULL,

    CONSTRAINT ck_plantillas_dims CHECK (ancho > 0 AND alto > 0),
    CONSTRAINT ck_plantillas_orientacion CHECK (orientacion IN ('HORIZONTAL', 'VERTICAL')),
    CONSTRAINT ck_plantillas_caras CHECK (tiene_anverso OR tiene_reverso),
    CONSTRAINT ck_plantillas_json_obj CHECK (jsonb_typeof(configuracion_json) = 'object'),
    CONSTRAINT fk_pc_usr_cre FOREIGN KEY (usuario_creacion) REFERENCES mod_carnets.usuarios (id) ON DELETE RESTRICT,
    CONSTRAINT fk_pc_usr_mod FOREIGN KEY (usuario_modificacion) REFERENCES mod_carnets.usuarios (id) ON DELETE RESTRICT
);

CREATE UNIQUE INDEX uq_plantillas_nombre_version_activa
    ON mod_carnets.plantillas_carnet (nombre, version)
    WHERE activo = TRUE;

-- ============================================================================
-- FASE 3: Núcleo de Carnés (RDBA-004, RDBA-010, RF-009, RF-017, RF-021..RF-023)
-- ============================================================================
CREATE SEQUENCE IF NOT EXISTS mod_carnets.seq_codigo_carne START WITH 1 INCREMENT BY 1;

CREATE OR REPLACE FUNCTION mod_carnets.fn_generar_codigo_carne(p_prefijo TEXT DEFAULT 'CRN')
RETURNS TEXT
LANGUAGE plpgsql
VOLATILE
SECURITY INVOKER
SET search_path = mod_carnets, pg_catalog
AS $$
DECLARE
    v_seq BIGINT := nextval('mod_carnets.seq_codigo_carne');
BEGIN
    RETURN upper(btrim(p_prefijo)) || '-' || to_char(clock_timestamp(), 'YYYY') || '-' || lpad(v_seq::TEXT, 10, '0');
END;
$$;

CREATE TABLE mod_carnets.carnets (
    id                    BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    persona_id            BIGINT       NOT NULL, -- TODO: agregar FK a personas(id) al integrar con Issue de Personas
    tipo_carne            VARCHAR(30)  NOT NULL DEFAULT 'GENERAL',
    plantilla_id          BIGINT       NOT NULL,
    estado_carnet_id      BIGINT       NOT NULL, -- Única fuente de verdad del estado actual
    identificador_unico   UUID         NOT NULL DEFAULT gen_random_uuid(),
    codigo_carne          VARCHAR(30)  NOT NULL DEFAULT mod_carnets.fn_generar_codigo_carne('CRN'),
    qr_value              VARCHAR(200) NULL,
    archivo_url           VARCHAR(500) NULL,
    es_digital            BOOLEAN      NOT NULL DEFAULT TRUE,
    es_fisico             BOOLEAN      NOT NULL DEFAULT FALSE,
    fecha_emision         TIMESTAMPTZ  NOT NULL DEFAULT clock_timestamp(),
    fecha_vencimiento     TIMESTAMPTZ  NULL,
    activo                BOOLEAN      NOT NULL DEFAULT TRUE,
    fecha_creacion        TIMESTAMPTZ  NOT NULL DEFAULT clock_timestamp(),
    fecha_modificacion    TIMESTAMPTZ  NOT NULL DEFAULT clock_timestamp(),
    usuario_creacion      BIGINT       NULL,
    usuario_modificacion  BIGINT       NULL,

    CONSTRAINT uq_carnets_identificador_unico UNIQUE (identificador_unico),
    CONSTRAINT uq_carnets_codigo UNIQUE (codigo_carne),
    CONSTRAINT uq_carnets_qr UNIQUE (qr_value),
    CONSTRAINT ck_carnets_tipo_carne CHECK (tipo_carne = upper(btrim(tipo_carne)) AND length(btrim(tipo_carne)) > 0),
    CONSTRAINT ck_carnets_formato CHECK (es_digital OR es_fisico),
    CONSTRAINT ck_carnets_vigencia CHECK (fecha_vencimiento IS NULL OR fecha_vencimiento >= fecha_emision),
    CONSTRAINT ck_carnets_url CHECK (archivo_url IS NULL OR archivo_url ~* '^https://[a-z0-9.-]+(:[0-9]+)?/.*'),

    CONSTRAINT fk_carnets_plantilla FOREIGN KEY (plantilla_id) REFERENCES mod_carnets.plantillas_carnet (id) ON DELETE RESTRICT,
    CONSTRAINT fk_carnets_estado    FOREIGN KEY (estado_carnet_id) REFERENCES mod_carnets.estados_carnet (id) ON DELETE RESTRICT,
    CONSTRAINT fk_carnets_usr_cre   FOREIGN KEY (usuario_creacion) REFERENCES mod_carnets.usuarios (id) ON DELETE RESTRICT,
    CONSTRAINT fk_carnets_usr_mod   FOREIGN KEY (usuario_modificacion) REFERENCES mod_carnets.usuarios (id) ON DELETE RESTRICT
);

CREATE OR REPLACE FUNCTION mod_carnets.fn_calcular_vigencia_carne()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY INVOKER
SET search_path = mod_carnets, pg_catalog
AS $$
BEGIN
    IF NEW.fecha_emision IS NULL THEN
        NEW.fecha_emision := clock_timestamp();
    END IF;
    IF NEW.fecha_vencimiento IS NULL THEN
        NEW.fecha_vencimiento := CASE NEW.tipo_carne
            WHEN 'ESTUDIANTE' THEN NEW.fecha_emision + INTERVAL '1 year'
            WHEN 'DOCENTE'    THEN NEW.fecha_emision + INTERVAL '2 years'
            WHEN 'VISITANTE'  THEN NEW.fecha_emision + INTERVAL '1 day'
            ELSE NEW.fecha_emision + INTERVAL '3 years'
        END;
    END IF;
    RETURN NEW;
END;
$$;

CREATE TRIGGER trg_carnets_calcular_vigencia
    BEFORE INSERT ON mod_carnets.carnets
    FOR EACH ROW
    EXECUTE FUNCTION mod_carnets.fn_calcular_vigencia_carne();

CREATE OR REPLACE FUNCTION mod_carnets.fn_validar_unico_carne_activo()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY INVOKER
SET search_path = mod_carnets, pg_catalog
AS $$
DECLARE
    v_es_activo BOOLEAN;
BEGIN
    SELECT es_estado_activo INTO v_es_activo
    FROM mod_carnets.estados_carnet
    WHERE id = NEW.estado_carnet_id;

    IF COALESCE(v_es_activo, FALSE) AND NEW.activo THEN
        IF EXISTS (
            SELECT 1
            FROM mod_carnets.carnets c
            JOIN mod_carnets.estados_carnet ec ON ec.id = c.estado_carnet_id
            WHERE c.persona_id = NEW.persona_id
              AND c.tipo_carne = NEW.tipo_carne
              AND c.activo = TRUE
              AND ec.es_estado_activo = TRUE
              AND (TG_OP = 'INSERT' OR c.id <> NEW.id)
        ) THEN
            RAISE EXCEPTION 'RF-017: Ya existe un carné activo para persona_id=% y tipo=%', NEW.persona_id, NEW.tipo_carne
                USING ERRCODE = 'unique_violation';
        END IF;
    END IF;
    RETURN NEW;
END;
$$;

CREATE CONSTRAINT TRIGGER trg_carnets_unico_activo
    AFTER INSERT OR UPDATE OF persona_id, tipo_carne, estado_carnet_id, activo
    ON mod_carnets.carnets
    DEFERRABLE INITIALLY IMMEDIATE
    FOR EACH ROW
    EXECUTE FUNCTION mod_carnets.fn_validar_unico_carne_activo();

-- ============================================================================
-- FASE 4: Historial y Trazabilidad (RDBA-006, RF-020; RF-051 cubierto en historial + RDBA-011)
-- ============================================================================
CREATE TABLE mod_carnets.historial_carnets (
    id                  BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    carnet_id           BIGINT       NOT NULL,
    estado_anterior_id  BIGINT       NULL,
    estado_nuevo_id     BIGINT       NOT NULL,
    usuario_id          BIGINT       NOT NULL,
    accion              VARCHAR(500) NOT NULL,
    motivo              VARCHAR(500) NOT NULL DEFAULT '',
    fecha_evento        TIMESTAMPTZ  NOT NULL DEFAULT clock_timestamp(),

    CONSTRAINT ck_historial_accion CHECK (length(btrim(accion)) > 0),
    CONSTRAINT ck_historial_transicion CHECK (estado_anterior_id IS NULL OR estado_anterior_id <> estado_nuevo_id),
    CONSTRAINT fk_hist_carnet  FOREIGN KEY (carnet_id) REFERENCES mod_carnets.carnets (id) ON DELETE RESTRICT,
    CONSTRAINT fk_hist_est_ant FOREIGN KEY (estado_anterior_id) REFERENCES mod_carnets.estados_carnet (id) ON DELETE RESTRICT,
    CONSTRAINT fk_hist_est_nue FOREIGN KEY (estado_nuevo_id) REFERENCES mod_carnets.estados_carnet (id) ON DELETE RESTRICT,
    CONSTRAINT fk_hist_usuario FOREIGN KEY (usuario_id) REFERENCES mod_carnets.usuarios (id) ON DELETE RESTRICT
);

CREATE OR REPLACE FUNCTION mod_carnets.fn_bloquear_mutacion_append_only()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY INVOKER
SET search_path = mod_carnets, pg_catalog
AS $$
BEGIN
    RAISE EXCEPTION 'Trazabilidad inmutable: % no permite UPDATE ni DELETE en %', TG_OP, TG_TABLE_NAME
        USING ERRCODE = 'restrict_violation';
END;
$$;

-- Aplicar triggers transversales RDBA-011 y RDBA-012
DO $$
DECLARE
    t TEXT;
BEGIN
    FOREACH t IN ARRAY ARRAY['roles', 'usuarios', 'usuarios_roles', 'estados_carnet', 'plantillas_carnet', 'carnets']
    LOOP
        EXECUTE format(
            'CREATE TRIGGER trg_%I_auditoria_update BEFORE UPDATE ON mod_carnets.%I FOR EACH ROW EXECUTE FUNCTION mod_carnets.fn_auditoria_update()',
            t, t
        );
        EXECUTE format(
            'CREATE TRIGGER trg_%I_bloquear_delete BEFORE DELETE ON mod_carnets.%I FOR EACH ROW EXECUTE FUNCTION mod_carnets.fn_bloquear_delete_fisico()',
            t, t
        );
    END LOOP;

    CREATE TRIGGER trg_historial_carnets_append_only
        BEFORE UPDATE OR DELETE ON mod_carnets.historial_carnets
        FOR EACH ROW
        EXECUTE FUNCTION mod_carnets.fn_bloquear_mutacion_append_only();
END;
$$;

-- ============================================================================
-- FASE 5: Índices (RDBA-009)
-- ============================================================================
CREATE INDEX idx_carnets_persona_activo     ON mod_carnets.carnets (persona_id, tipo_carne) WHERE activo = TRUE;
CREATE INDEX idx_carnets_estado             ON mod_carnets.carnets (estado_carnet_id);
CREATE INDEX idx_carnets_fecha_emision      ON mod_carnets.carnets (fecha_emision DESC);
CREATE INDEX idx_carnets_fecha_vencimiento  ON mod_carnets.carnets (fecha_vencimiento) WHERE fecha_vencimiento IS NOT NULL;
CREATE INDEX idx_historial_carnet_fecha     ON mod_carnets.historial_carnets (carnet_id, fecha_evento DESC);

COMMIT;
