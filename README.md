# CRM ProScience

**[Guía de relevo funcional y técnico](docs/relevo.md)** · Recorrido por el CRM, cálculo de indicadores, ejecución local, API, mantenimiento y pruebas.

# Despliegue

## Contenedor

Construir con el `Dockerfile` de la raíz. Imagen multi-stage: Node 24.22.3 compila Angular y Nginx 1.30.7 sirve los archivos estáticos como usuario sin privilegios. La imagen final no contiene Node, dependencias de compilación, pruebas ni credenciales.

Configurar en el servicio de contenedores:

| Variable / ajuste | Valor |
| --- | --- |
| `CRM_API_URL` | URL pública HTTPS del backend, obligatoria, sin credenciales, query ni fragmento. |
| `PORT` | Puerto HTTP del contenedor, predeterminado `8080`; admite 1024–65535. |
| Health check | `GET /healthz`, respuesta `200`. |
| TLS | Terminar HTTPS en el balanceador o plataforma de despliegue. |
| Escritura | Solo `/tmp`. Compatible con raíz de solo lectura y `/tmp` como tmpfs con modo 1777. |

La configuración se genera al arrancar. Una misma imagen puede apuntar a distintos backends sin recompilar. `config.js` e `index.html` no se cachean; los bundles con hash tienen caché inmutable. Las rutas Angular admiten acceso directo; un asset inexistente devuelve 404.

En el backend, autorizar el dominio público del frontend en `URL_FRONT` para permitir CORS. El contenedor no actúa como proxy de la API.

## Vercel

El despliegue estático existente sigue usando `vercel.json`, Node 24.x y `CRM_API_URL` o la variable existente `VITE_API_URL`. Vercel genera la configuración en build; Docker la genera al arrancar. Una URL ausente detiene el build estático o el arranque del contenedor.

## Validación del despliegue

GitHub Actions construye la imagen real, comprueba usuario sin privilegios, arranque con raíz de solo lectura, configuración obligatoria, rutas SPA, caché y health check. No publica ni despliega automáticamente la imagen.
