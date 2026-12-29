# Guía de trabajo del PMV

Este repositorio contiene el frontend Angular (`Front/`), el backend NestJS
(`Back/`), los artefactos de base de datos (`DB/`) y la documentación del
sistema de carnetización. Este README explica cómo organizar el trabajo antes
de implementar los requerimientos.

## Alcance y responsables

El trabajo se divide en cuatro frentes:

| Frente | Responsable | Alcance inicial |
| --- | --- | --- |
| Base de datos: personas | Integrante de BD A | Personas y catálogos: tipos de documento, tipos de persona y dependencias. |
| Base de datos: carnés | Integrante de BD B | Carnés, estados, historial, plantillas, usuarios, roles y configuración compartida de PostgreSQL. |
| Backend | Responsable de backend y frontend | NestJS, persistencia, APIs, generación y descarga de carnés, estados y autenticación básica. |
| Frontend | Responsable de backend y frontend | Inicio de sesión, gestión de personas y flujo de generación/consulta de carnés. |

Issues de trabajo actuales:

- Base de datos: [seguimiento general](https://github.com/S-A-V-I-D-E/id-card-back/issues/2),
  [personas y catálogos](https://github.com/S-A-V-I-D-E/id-card-back/issues/4) y
  [carnés, estados, historial y usuarios](https://github.com/S-A-V-I-D-E/id-card-back/issues/5).
- [Backend: APIs y generación del carné](https://github.com/S-A-V-I-D-E/id-card-back/issues/3).
- [Frontend: flujos de personas y carnés](https://github.com/S-A-V-I-D-E/id-card-back/issues/6).

Las Issues del repositorio son la fuente de verdad para el alcance y los
criterios de aceptación de cada frente. No implementen funcionalidades que no
estén acordadas en una Issue.

## Antes de implementar: matriz de dependencias

Antes de comenzar a programar requerimientos, completen y revisen una matriz de
dependencias entre los requerimientos de cada responsable. Háganlo en pasos
pequeños: acuerden primero entidades, nombres y contratos compartidos; luego
implementen un requerimiento listo y verificable a la vez.

Esta matriz inicial debe validarse con el ER y actualizarse si el equipo cambia
el alcance:

| Requerimiento o grupo | Prerrequisito / decisión | Puede comenzar en paralelo |
| --- | --- | --- |
| RF-001 a RF-007 y RDBA-001, 002, 009, 011, 012 | Revisar el ER de personas, campos obligatorios, catálogos y unicidad de tipo/número de documento. | Diseño del esquema de carnés; estructura inicial de NestJS y UI estática. |
| RF-008 a RF-024 y RDBA-004 a 007, 009 a 012 | Acordar contrato de `CARNETS`, estados, historial, plantilla e identificador; aplicar la regla de un solo carné activo por persona. | Diseño de personas; scaffolding de backend/frontend. |
| RF-048 a RF-051 | Acordar entidades usuario/rol, estrategia de autenticación y datos iniciales. | Diseño de personas y carnés; prototipos de pantallas. |
| RF-001 a RF-005 (API) | Modelo de personas y migración inicial aprobados. | API de carnés puede preparar su estructura sin cerrar relaciones pendientes. |
| RF-008 a RF-011, RF-018 a RF-024 (API) | Modelo y migraciones de carnés, estados e historial acordados. | API de personas, una vez acordado el contrato común de datos. |
| RFRT-001 a RFRT-004 | Diseño de frontend y contrato de autenticación/personas; puede iniciar con datos simulados. | Backend puede avanzar en sus endpoints. |
| RFRT-006 a RFRT-009 | Contrato de API de carnés y generación/descarga definido; puede iniciarse la vista con datos simulados. | Backend puede implementar generación y consulta. |

No consideren una tabla como permiso para saltarse una dependencia: registren
las decisiones pendientes en la Issue y confírmenlas con el equipo.

## Tablero Scrum

Usen el tablero de Scrum del equipo para reflejar el estado real de cada Issue.
Como flujo recomendado:

1. **Backlog:** trabajo identificado, aún sin aclarar o priorizar.
2. **Ready:** alcance, dependencias y criterios de aceptación entendidos.
3. **In Progress:** una persona está trabajando activamente en la tarea.
4. **Review:** hay un PR abierto y se espera revisión.
5. **Done:** el PR fue aprobado e integrado, y se cumplen los criterios.

Mantengan las Issues pequeñas y actualicen el tablero cuando cambie el estado.
Si el tablero usa otros nombres de columnas, respeten sus columnas equivalentes.
No empiecen una tarea con dependencias o decisiones importantes sin resolver;
primero anótenlas en la Issue y coordinen con el responsable correspondiente.

## Ramas y Pull Requests

Cada requerimiento que se implemente debe trabajarse en su propia rama, creada
desde la rama de integración acordada por el equipo. Usen nombres que permitan
identificar el requerimiento, por ejemplo:

```text
feature/RF-001-registrar-persona
feature/RFRT-003-gestion-personas
```

No trabajen directamente sobre la rama principal. Antes de empezar, revisen el
alcance y los criterios de aceptación de la Issue. Mantengan el cambio enfocado
en ese requerimiento; si aparece trabajo adicional, anótenlo y creen otra Issue
en vez de agrandar la rama sin acuerdo.

### Cuándo abrir un PR

- Abran un PR cuando el cambio forme una unidad coherente que otra persona pueda
  revisar y probar: por ejemplo, una migración de catálogos con sus restricciones,
  o un endpoint de registro de personas con validaciones y pruebas.
- Antes de pedir revisión, ejecuten las comprobaciones pertinentes y describan
  qué cambió, cómo probarlo y qué Issue cierra o atiende.
- Si necesitan comentarios antes de terminar, pueden abrir un PR en modo **Draft**
  y marcar claramente qué falta. No lo presenten como listo para integrar.
- Abran PRs pequeños y frecuentes cuando las partes sean independientes. Si un
  requerimiento depende de otro, esperen a que el contrato necesario esté claro
  o usen un Draft para revisar la dirección sin bloquear a los demás.
- Soliciten revisión de al menos otra persona del equipo. Integren el PR solo
  después de resolver comentarios y pasar las comprobaciones acordadas.

Ejemplo: para `RF-001`, la rama puede contener el endpoint de registro, sus
validaciones y pruebas. El PR debe incluir pasos para probar el registro y
referenciar la Issue. No debe incluir también la autenticación o la generación
de carnés si esas tareas no forman parte del requerimiento.

## Documentación de trabajo

Las bitácoras se mantienen separadas por frente:

- Base de datos (Marlon): [`DOCs/bitácora Marlon DB.md`](DOCs/bit%C3%A1cora%20Marlon%20DB.md).
- Backend: [`DOCs/Backend_Docs/bitacora-backend.md`](DOCs/Backend_Docs/bitacora-backend.md).
- Frontend: [`DOCs/Frontend_Docs/bitacora-frontend.md`](DOCs/Frontend_Docs/bitacora-frontend.md).

Agreguen una entrada por cada día de trabajo: fecha, resumen de cosas
importantes, decisiones importantes, avances y pendientes; observaciones es
opcional. El prototipo Angular se ejecuta desde `Front/`; su guía y comandos
están en [`Front/README.md`](Front/README.md).

Documenten decisiones que afecten a otros frentes en la Issue correspondiente
además de la bitácora, para que el contrato técnico no quede solo en notas
personales.
