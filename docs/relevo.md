# CRM ProScience | Guía de relevo del frontend

El equipo comercial puede consultar actividades, comparar resultados con metas, revisar cotizaciones vinculadas a pedidos ERP y abrir un reporte de Power BI. Las consultas de Angular son de lectura. La creación de los registros, la sincronización con el ERP y la actualización del informe quedan fuera de este repositorio.

## Necesidad empresarial y tiempo ahorrado

Antes de implementar el programa, el equipo consultaba Siesa CRM, descargaba los archivos de gestiones y cotizaciones y organizaba manualmente la información en cuadros de Excel. El proyecto surgió para reducir el tiempo que tomaba preparar esa información para el seguimiento comercial.

| Preparación de gestiones y cotizaciones | Tiempo aproximado por ejecución |
| --- | ---: |
| Proceso manual con Siesa CRM y Excel | 30 a 40 minutos |
| Proceso con el programa | 3 a 5 minutos |

Según los tiempos reportados por el equipo, el ahorro estimado es de **25 a 37 minutos por ejecución**. El extremo inferior compara 30 minutos con 5 y el superior compara 40 con 3.

Los tiempos corresponden al proceso completo. Varían según lo que tarde Siesa CRM en responder las consultas y descargar ambos archivos. Si el proceso se demora, conviene medir por separado las consultas, la descarga de cada archivo y la consulta de los datos en el frontend para identificar dónde se concentra la espera.

## Actualización diaria desde Siesa CRM

### Preparación manual

1. En **Actividades** y **Cotizaciones** de Siesa CRM, seleccionar el mismo rango de fechas, desde el primer día hasta el último día del mes en curso. Por ejemplo, si la consulta se hace el 17 de diciembre, elegir del **1 al 31 de diciembre** en ambas secciones. Al cambiar de mes, actualizar ambos límites.
2. Descargar un archivo de Excel (`.xlsx`) por sección. Mantener los nombres de los archivos existentes en OneDrive y verificar los prefijos de la tabla.
3. Subir los dos archivos a la carpeta privada **CRM** de OneDrive y elegir **Reemplazar** para cada uno. Así se actualizan los mismos dos archivos en cada carga, sin crear copias diarias.
4. Antes de las 8:00 a. m., comprobar que ambas cargas hayan terminado y que la fecha de modificación de cada archivo corresponda a la última carga.

| Sección de Siesa CRM | Prefijo del nombre | Módulo de CRM ProScience |
| --- | --- | --- |
| Actividades | `ges_` | Gestiones |
| Cotizaciones | `cot_` | Cotizaciones |

**El guion bajo forma parte del prefijo.** El backend toma el archivo más reciente de cada tipo según la fecha de modificación en OneDrive. Subir el reporte completo de Actividades, sin filtros adicionales por asesor, cliente o estado. Una carga parcial puede eliminar gestiones ausentes entre la primera y la última fecha válida del archivo. Las cotizaciones ausentes se conservan.

### Procesamiento automático en el backend del CRM

Todos los días a las **8:00 a. m.**, el **backend del CRM** recorre las filas y columnas de los archivos de la carpeta **CRM**. Esta hora corresponde al inicio programado de la lectura. La hora en que los datos quedan visibles en el frontend depende de que termine el procesamiento.

El frontend consulta los datos mediante la API. Si falta información de un módulo, revisar primero el rango mensual en Siesa, la carpeta privada, la extensión, el prefijo y la hora de carga del archivo correspondiente. Después, verificar el resultado del proceso programado y la respuesta de la API.

Consultar la [guía del backend](https://github.com/Auxticproscience/CRM-Backend/blob/docs/relevo-crm/docs/relevo.md) para verificar el historial, interpretar las omisiones y recuperar una carga.

## Infraestructura de producción

El frontend Angular se publica en **Vercel** y consulta la API del backend alojado en **Render**. El backend ejecuta la importación diaria y guarda los datos en **Neon** (PostgreSQL).

En Vercel, `CRM_API_URL` debe apuntar al origen público del backend en Render. Si cambia, volver a compilar el frontend. Las credenciales de Neon pertenecen al backend.

## Cierre mensual

**Procedimiento actual.** El equipo únicamente comprueba que las gestiones y cotizaciones del mes hayan quedado guardadas.

**Recomendación para el relevo.** Los movimientos registrados en Siesa después de la última exportación del mes pueden quedar fuera cuando se reemplazan los archivos por los del mes siguiente. Seleccionar el mes que se acaba de cerrar en ambas vistas, retirar filtros adicionales y contrastar los últimos movimientos con Siesa. Al iniciar un mes, las vistas muestran el nuevo período de forma predeterminada.

## Primer recorrido

Desde [Inicio](../src/app/features/home.ts) abre cada módulo. El logotipo vuelve al inicio. Ambas listas comienzan en el mes del navegador, ordenadas por fecha de creación descendente. Las tarjetas resumen todas las filas filtradas, aunque la tabla solo muestre 25 por página.

| Ruta | Qué hacer | Qué comprobar |
| --- | --- | --- |
| `/gestiones` | Elegir zona, asesor y fechas. Para revisar únicamente lo ejecutado, seleccionar el estado Realizada. | Al cambiar el estado cambian los conteos y se mantienen las metas del asesor. |
| `/cotizaciones` | Buscar una cotización o pedido. Activar Subtotal y Pedido ERP en el selector de columnas. | Conciliar las tarjetas con esas columnas. La columna Valor total aparece por defecto y puede diferir del subtotal. |
| `/dashboard` | Abrir el informe de Power BI. | Verificar que cargue el informe y revisar su fecha de corte con el responsable de BI. |

**Limpiar todo** quita incluso las fechas en Gestiones. En Cotizaciones vuelve al mes actual. Quitar las dos fechas individualmente en Cotizaciones puede provocar la descarga de todo el histórico.

## Cómo interpretar Gestiones

[ActivitiesStore](../src/app/features/activities/data-access/activities.store.ts) cuenta coincidencias exactas del campo `tipo`. Solo suma `Gestión`, `Visita` y `Llamadas`. Una fila de otro tipo puede aparecer en la tabla sin aumentar el total. El estado solo restringe el cálculo si se filtra. Buscar examina nombre, descripción, cliente y lugar.

Cada indicador divide el conteo entre su meta, con tope de 100 % y resultado cero si la meta es cero. El cumplimiento general es el promedio simple de los tres porcentajes. Para un asesor con metas estándar, 30 gestiones, 50 visitas y 0 llamadas producen 100 %, 50 % y 0 %. El cumplimiento es **50 %**. El exceso de gestiones no compensa las llamadas pendientes.

### De dónde sale la meta

| Selección | Asesores incluidos | Gestión | Visitas | Llamadas |
| --- | --- | ---: | ---: | ---: |
| Un asesor sin excepción | 1 | 25 | 100 | 125 |
| Oriente completo | 6 | 225 | 560 | 715 |
| Occidente completo | 5 | 200 | 460 | 590 |

Las cifras reflejan la [configuración comercial](../src/app/core/commercial-config.ts) revisada. Allí se mantienen las dos zonas y cinco excepciones individuales. Recalcular esta tabla si cambian.

- Sin zona ni asesor, [targetsFor](../src/app/core/targets.ts) suma las metas de propietarios únicos de la respuesta completa, incluso si el filtro de fechas deja algunos sin filas.
- Con zona, usa la lista configurada, incluidos asesores sin movimientos. Elegir un asesor ajeno a la zona deja la selección sin integrantes.
- Para comparar propietarios se ignoran mayúsculas, tildes, espacios sobrantes y orden de palabras. Dos personas con los mismos nombres normalizados se cuentan como una.
- Las fechas, el cliente, el tipo y el estado cambian los registros contados. Las metas permanecen fijas, sin prorrateo por días ni ajuste por varios meses.

## Cómo conciliar Cotizaciones

[QuotesStore](../src/app/features/quotes/data-access/quotes.store.ts) aplica los filtros de propietario, cliente, centro de operación, condición de pago, tipo de cliente y lista de precios. Buscar examina número de cotización, cliente, propietario, pedido ERP y punto de envío.

| Tarjeta | Regla de [quoteStats](../src/app/core/domain.ts) | Ejemplo |
| --- | --- | ---: |
| Total | Número de filas filtradas | 2 |
| Forecast | Suma de valorSubtotal | $150.000 |
| Con pedido ERP | Filas con pedidoErp evaluado como verdadero | 1 |
| Payland | Suma de valorSubtotal de esas filas con pedido | $100.000 |

El ejemplo usa una cotización de $100.000 con pedido y otra de $50.000 sin pedido. Los importes se muestran en COP sin decimales. Un subtotal que no se convierte a número aporta cero. Un pedido vacío o nulo queda fuera, pero una cadena con espacios cuenta. Se cuentan filas sin deduplicar pedidos. El cálculo de Payland no verifica pagos ni facturación.

## Ejecutar una copia local

Usar Node.js desde 24.15.0 hasta antes de 25, npm y una URL base de pruebas autorizada. El ejemplo usa Bash y un dominio ficticio. Sustituirlo por la base del servicio, sin añadir el sufijo `/api` que ya incluye el cliente.

```bash
git clone https://github.com/Auxticproscience/CRM-Frontend.git
cd CRM-Frontend
node --version
npm ci
export CRM_API_URL=https://api-pruebas.example.org
npm run build
python3 -m http.server 4200 --bind 127.0.0.1 --directory dist/crm/browser
```

Abrir [la raíz local](http://127.0.0.1:4200/) y navegar desde allí. Este servidor básico requiere Python 3 y devuelve 404 al recargar una ruta interna. Para validar rutas directas usar Docker. El proyecto define los scripts `config` y `build`. Repetir el build tras editar. El [generador](../scripts/write-config.mjs) escribe la URL pública en `public/config.js`. Nunca incluir secretos. Autorizar el origen local en la configuración CORS del backend.

Para probar el contenedor desde la raíz, con la variable anterior exportada y el puerto 4200 libre, ejecutar en otra terminal con la misma configuración o detener el servidor local primero.

```bash
docker build -t crm-relevo .
docker run --rm -p 127.0.0.1:4200:8080 -e CRM_API_URL crm-relevo
```

Consultar [despliegue](../README.md) para los detalles de Docker y Vercel. En Docker se puede cambiar la API al arrancar. En Vercel se debe volver a compilar.

## Del navegador al dato

[main.ts](../src/main.ts) inicia Angular 21, registra HttpClient y carga las [rutas](../src/app/routes.ts) bajo demanda. Cada página de listado usa un store que consulta [CrmApi](../src/app/core/api.ts). [ListState](../src/app/core/list-state.ts) gestiona los filtros, el orden y la página mediante señales de Angular. Los resúmenes consumen `filtered()` y la tabla consume `rows()`.

| GET relativo a la base | Respuesta esperada | Cuándo se consulta |
| --- | --- | --- |
| `/api/actividades` | Arreglo de registros | Al crear el store. Todos los filtros se aplican en memoria. |
| `/api/cotizaciones?page=0&size=200&desde=2026-01-01&hasta=2026-01-31` | Objeto con arreglo `content`, número `totalPages` y booleano opcional `last` | Al entrar o cambiar fechas. Cada límite vacío se omite. Los demás filtros son locales. |

Cotizaciones espera 150 ms tras los cambios de rango y sustituye la consulta anterior. Un rango invertido muestra una alerta y evita la petición. Descarga páginas consecutivas desde cero hasta recibir `last=true` o alcanzar `totalPages`. Si falta el total de páginas, puede quedarse en la primera. El resumen se calcula al reunir la respuesta completa.

Ambas vistas comparan los primeros diez caracteres de `fechaCreacion` con los límites inclusivos en formato AAAA-MM-DD. La presentación convierte la fecha a hora local. Ante diferencias cerca de medianoche, revisar el dato original.

## Dónde modificar cada función

| Cambio | Archivos que revisar bajo src/app |
| --- | --- |
| Añadir una ruta | `routes.ts`, pestañas de `app.ts` y tarjeta en `features/home.ts`. Las rutas desconocidas vuelven al inicio. |
| Crear una zona | Agregar integrantes en `core/commercial-config.ts` y la opción en `shared/list/filters.html`. Verificar la suma en `core/targets.ts`. |
| Cambiar una columna | `core/columns.ts` define claves, etiquetas y visibilidad inicial. Ajustar formato y orden en `core/domain.ts`. |
| Incorporar un filtro o campo de búsqueda | Revisar los argumentos de ListState en el store del módulo y confirmar que la API entrega la clave. |
| Cambiar el reporte | `features/dashboard.ts` contiene el iframe. Confirmar con BI el enlace autorizado y quién puede acceder. |
| Cambiar una tarjeta | Revisar el store y la plantilla de resumen en `features/activities/ui` o `features/quotes/ui`. |

## Comprobación antes de entregar una versión

1. Compilar y abrir las tres rutas. En Docker, comprobar que `/healthz` devuelve 200 y recargar cada ruta. Comprobar la API por separado.
2. En Gestiones, comparar las metas por zona con la tabla anterior. Filtrar por estado y comprobar que no se hace otra petición. Probar un asesor con meta individual.
3. En Cotizaciones, invertir las fechas y corregirlas. Con más de 200 registros, verificar en la pestaña Red que se descargan todas las páginas. Avanzar en la tabla debe conservar las tarjetas.
4. Si ambas listas fallan, revisar `/config.js`, la URL solicitada y CORS. Si aparece un error de formato, comparar la respuesta con el contrato anterior. Si solo falla Dashboard, revisar la carga del iframe y los permisos del informe.
5. Registrar versión, entorno, rango y resultado de cada prueba sin guardar datos de clientes ni credenciales.

## Datos operativos por confirmar en el relevo

- Responsable de publicación, versión estable y procedimiento de reversión.
- Responsable de autorizar reprocesos después de las 8:00 a. m.
- Repositorio del backend, URL de pruebas y responsable de accesos.
- Responsable de Power BI, frecuencia efectiva de actualización y definición comercial de Payland. La portada anuncia actualización diaria, pero el frontend no programa esa tarea.
