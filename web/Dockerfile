# syntax=docker/dockerfile:1

# --- build: the address of the API is fixed at build time. It ends up in the bundle and in
# the Content-Security-Policy of the page.
FROM node:24.22.3-bookworm-slim AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci
COPY index.html vite.config.ts csp.ts tsconfig.json ./
COPY public ./public
COPY src ./src
ARG VITE_API_URL=http://localhost:3000
ENV VITE_API_URL=$VITE_API_URL
RUN npm run build

# --- runtime: static files behind nginx, as a non-root user.
FROM nginxinc/nginx-unprivileged:1.29.3-alpine AS runtime
COPY nginx/default.conf /etc/nginx/conf.d/default.conf
COPY nginx/security-headers.conf /etc/nginx/security-headers.conf
COPY --from=build /app/dist /usr/share/nginx/html
EXPOSE 8080
