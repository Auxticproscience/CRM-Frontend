#!/bin/sh
set -eu

: "${CRM_API_URL:?CRM_API_URL es obligatoria para iniciar el frontend}"
PORT="${PORT:-8080}"
export PORT
case "$PORT" in
  ''|*[!0-9]*) echo 'PORT debe ser un número entre 1024 y 65535.' >&2; exit 1 ;;
esac
if [ "${#PORT}" -gt 5 ] || [ "$PORT" -lt 1024 ] || [ "$PORT" -gt 65535 ]; then
  echo 'PORT debe estar entre 1024 y 65535.' >&2
  exit 1
fi
# Accept only an absolute HTTP(S) base URL. Reject credentials, query strings,
# fragments and control characters; encode the validated value as JSON.
if ! printf '%s' "$CRM_API_URL" | jq -Rse '(test("[[:cntrl:]]") | not) and test("^https?://[A-Za-z0-9]([A-Za-z0-9.-]*[A-Za-z0-9])?(:[0-9]{1,5})?(/[A-Za-z0-9._~%/-]*)?$")' >/dev/null; then
  echo 'CRM_API_URL debe ser una URL HTTP(S) absoluta sin credenciales, query ni fragmento.' >&2
  exit 1
fi
api_json="$(jq -cn --arg url "$CRM_API_URL" '{apiUrl: ($url | sub("/+$"; ""))}')"
printf 'window.__CRM_CONFIG__ = %s;\n' "$api_json" > /tmp/crm-config.js
mkdir -p /tmp/client_temp /tmp/proxy_temp /tmp/fastcgi_temp /tmp/uwsgi_temp /tmp/scgi_temp
envsubst '${PORT}' < /etc/nginx/crm.conf.template > /tmp/nginx.conf
nginx -t -c /tmp/nginx.conf
exec nginx -c /tmp/nginx.conf -g 'daemon off;'
