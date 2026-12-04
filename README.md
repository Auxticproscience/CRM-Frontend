# CRM ProScience — Angular LTS

Migración de React a Angular 21.2.27, Angular CLI/build 21.2.32, TypeScript 5.9 y Node 24.22.3. Las versiones exactas instaladas están en `package-lock.json`.

## Ejecutar

```sh
nvm use
npm ci
export CRM_API_URL=https://crm-backend-br1g.onrender.com
npm run dev
```

En PowerShell, usar `$env:CRM_API_URL = 'https://crm-backend-br1g.onrender.com'` antes de `npm run dev`.
La variable existente `VITE_API_URL` también funciona. No se carga `.env` automáticamente: configurar la variable en la terminal o en el proveedor de despliegue.

```sh
npm run test
npm run typecheck
npm run build
npx playwright install chromium
npm run test:e2e
```

Salida de producción: `dist/crm/browser`. `public/config.js` se genera antes del arranque/build; contiene únicamente la URL pública de la API. Nunca colocar secretos ahí.

## Vercel

Configurar Node 24.x y `CRM_API_URL` (o conservar `VITE_API_URL`). `vercel.json` define Angular, el comando de build, la salida y las rutas de la SPA. Verificar CORS del backend para el dominio de preview antes de aprobar producción. El backend no se modifica en esta migración.

## Estructura y comportamiento

- `src/app/core`: cliente HTTP, configuración comercial centralizada, filtros y cálculos tipados.
- `src/app/features`: inicio, gestiones, cotizaciones y Power BI, con rutas de carga diferida.
- `src/app/shared`: filtros accesibles, tablas, columnas y paginación de 25 filas.
- `src/styles` y `public/images`: identidad visual original.
- Gestiones conserva zonas, metas individuales y promedio de cumplimiento limitado a 100% por indicador. El total global de asesores sigue procediendo de los nombres devueltos por la API, igual que en React.
- Cotizaciones conserva paginación de servidor de 200 registros, fechas, Forecast y Payland sobre subtotal. Cambiar fechas cancela la consulta anterior. No hay escrituras a la API.
- Se corrige la referencia inexistente `crm.zonas`, el borrado de zona al limpiar filtros y la inclusión de los últimos milisegundos del día final. Se limita la página al total disponible y se conserva al menos una columna visible.

## Validación pendiente antes de producción

Comparar datos reales y presentación contra React en los dominios autorizados del backend, incluido Power BI. No se ha cambiado la política de acceso del backend ni se ha fusionado la migración en `main`.

## Resultado de comprobación del backend (4 diciembre 2026)

Los endpoints de actividades y cotizaciones respondieron HTTP 200 en consultas directas de lectura y sus estructuras coinciden con el cliente. Una consulta con `Origin: http://localhost:4200` respondió HTTP 403: ese origen requiere autorización CORS en el backend antes de probar datos reales desde el navegador local. Las pruebas E2E usan respuestas controladas y no escriben datos reales.

Las 8 pruebas de dominio, la comprobación TypeScript y el build se ejecutaron correctamente en el entorno de trabajo. Las pruebas E2E están incluidas, pero su ejecución local quedó bloqueada por la ausencia del binario Chromium y una respuesta 403 al intentar descargarlo. El workflow de GitHub las ejecuta en un entorno con navegador.

## Mantenimiento y estructura modular

Consultar [la guía de arquitectura](docs/ARCHITECTURE.md) para localizar stores, páginas, componentes compartidos y reglas comerciales. Las funcionalidades tienen stores de alcance de página y plantillas separadas. Gestiones y cotizaciones muestran un loader visual hasta terminar sus consultas.
