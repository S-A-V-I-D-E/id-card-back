# Frontend Angular — Prototipo PMV

Aplicación independiente del backend NestJS. Contiene pantallas Angular
navegables y datos simulados en memoria para revisar los flujos antes de que
estén listas las APIs o la base de datos.

## Requisitos

- Node.js compatible con Angular 22.
- npm.

## Ejecutar localmente

Desde esta carpeta (`Front`):

```powershell
npm install
npm start
```

Abre `http://localhost:4200`. El comando de build es `npm run build` y las
pruebas son `npm test`.

Acceso de demostración: abre `/login` y escribe cualquier usuario y contraseña
no vacíos. También puedes continuar al inicio sin iniciar sesión. No es
autenticación; no hay usuarios reales ni control de permisos.

## Alcance del prototipo

- RFRT-001: acceso visual de demostración.
- RFRT-002: panel y navegación.
- RFRT-003: listado, búsqueda, registro y edición local de personas.
- RFRT-004: selección y vista previa local de una imagen.
- RFRT-006: generación de un registro simulado de carné.
- RFRT-007: vista previa visual del registro.
- RFRT-008: listado y filtros locales de carnés.
- RFRT-009: detalle y cambio de estado en memoria.

Todo se reinicia al recargar la página. No hay `HttpClient`, endpoints, subida
de archivos, generación/descarga de PDF o imagen, autenticación ni persistencia
real. Las fechas, campos, plantilla, estados e identificadores son ejemplos y
no constituyen reglas del sistema.

## Estructura

```text
src/app/
  features/
    auth/                 # pantalla de ingreso simulada
    dashboard/            # inicio
    people/               # personas, formulario y fotografía
    cards/                # emisión, vista previa, consulta y detalle
  shared/
    demo-store.service.ts # datos y operaciones solo de demostración
    layout/               # navegación común
  app.routes.ts           # rutas Angular
src/environments/
  environment.ts          # indica que el prototipo usa datos simulados
```

Cada feature contiene componentes standalone y sus estilos propios. `DemoStore`
es el único origen de los datos de muestra; reemplazarlo por adapters de API
permitirá integrar backend sin acoplar pantallas a SQL o NestJS. Contratos y
decisiones pendientes están descritos en `../DOCs/Frontend_Docs/`.

## Configuración

`.env` es local e ignorado por Git; `.env.example` es una referencia segura. El
Angular CLI no carga esos archivos por sí solo y las variables de una SPA no
son secretos. Mientras el prototipo permanezca desconectado, la configuración
activa está en `src/environments/environment.ts`. Al integrar, usar
configuración de build de Angular para una URL pública de API y no insertar
credenciales en el frontend.
