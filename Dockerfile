# syntax=docker/dockerfile:1
FROM node:24.22.3-alpine AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --no-audit --no-fund
COPY angular.json tsconfig.json tsconfig.app.json index.html ./
COPY src ./src
COPY public ./public
RUN npx ng build --configuration production

FROM nginx:1.30.7-alpine AS runtime
RUN apk add --no-cache jq && rm -rf /usr/share/nginx/html/*
COPY --from=build /app/dist/crm/browser /usr/share/nginx/html
COPY deploy/nginx.conf.template /etc/nginx/crm.conf.template
COPY --chmod=755 deploy/entrypoint.sh /usr/local/bin/start-crm
USER nginx
ENV PORT=8080
EXPOSE 8080
HEALTHCHECK --interval=30s --timeout=3s --start-period=10s --retries=3 \
  CMD wget -q -O /dev/null "http://127.0.0.1:${PORT}/healthz" || exit 1
STOPSIGNAL SIGQUIT
ENTRYPOINT ["/usr/local/bin/start-crm"]
