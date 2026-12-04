# Arquitectura del frontend

Aplicación Angular standalone, con rutas de carga diferida por funcionalidad. No se necesitan NgModules para mantener límites modulares.

## Responsabilidades

| Carpeta | Responsabilidad |
| --- | --- |
| `src/app/core` | Contratos compartidos, cliente HTTP, funciones puras y estado común de las listas. |
| `src/app/features/activities/pages` | Composición de la pantalla de gestiones. No realiza consultas HTTP. |
| `src/app/features/activities/data-access` | Estado de gestiones, suscripciones y cálculo de indicadores. |
| `src/app/features/activities/ui` | Presentación de los indicadores de gestiones. |
| `src/app/features/quotes/pages` | Composición de la pantalla de cotizaciones. |
| `src/app/features/quotes/data-access` | Estado de cotizaciones y consulta cancelable por fechas. |
| `src/app/features/quotes/ui` | Presentación de indicadores comerciales. |
| `src/app/shared/list` | Filtros, tabla, paginación y selector de columnas reutilizables. |
| `src/app/shared/loading.*` | Loader accesible, con estilos encapsulados. |
| `src/app/shared/page-header.ts` | Título y reloj; limpia su temporizador al salir de la pantalla. |
| `src/styles` | Estilos globales y reglas comunes de adaptación a pantallas pequeñas. |

Las páginas proporcionan sus stores mediante `providers`. Cada visita obtiene estado propio; al abandonar una ruta se cancelan suscripciones. Un store nunca importa componentes visuales. Los componentes compartidos no importan funcionalidades concretas. `ListState` sigue siendo el contrato común de presentación de listas; evita duplicar filtrado, ordenación y paginación.

## Dónde cambiar cada cosa

- Nueva columna: `core/columns.ts` y, si requiere formato especial, `core/domain.ts`.
- Metas y zonas: `core/commercial-config.ts`; cálculos puros en `core/targets.ts`.
- Consulta o validación de respuesta: `core/api.ts`.
- Nuevo filtro: configuración del store del módulo. Las opciones se calculan una vez por cambio del dataset mediante `computed`.
- Indicador: store del módulo y su componente de resumen en `ui`.
- Presentación de tablas/filtros: componentes pequeños bajo `shared/list`.
- Nueva funcionalidad: crear su carpeta bajo `features`, separar `pages`, `data-access` y `ui` cuando haya responsabilidades propias, y registrar una ruta diferida.

Evitar separar funciones triviales en archivos sin una responsabilidad propia. Las pantallas estáticas de inicio y Power BI permanecen simples.

## Carga y accesibilidad

El loader depende del estado de la consulta, no de un tiempo artificial. Cotizaciones mantiene la carga hasta completar todas las páginas y la reactiva al cambiar fechas. Al fallar, se retira el loader y aparece un error en la página. Mientras carga, el contenido de la funcionalidad es `inert` y `aria-busy`; el mensaje accesible se anuncia una vez. Se respeta `prefers-reduced-motion`.

## Verificación

`npm run test`: cálculos y filtros. `npm run typecheck`: contratos TypeScript. `npm run build`: plantillas y paquete de producción. `npm run test:e2e`: navegación, columnas, filtros, paginación, errores y ciclo de vida del loader. CI ejecuta estas comprobaciones sin tocar datos reales.
