# Builds the React app and serves it with Caddy. Build context: the frontend folder.

FROM node:22-alpine AS build
WORKDIR /app
COPY package.json package-lock.json ./
# "npm ci" needs package-lock.json to match package.json. Run "npm install" once and commit the lock file.
RUN npm ci
COPY . .
ARG VITE_API_URL
ENV VITE_API_URL=$VITE_API_URL
RUN npm run build

FROM caddy:2-alpine
COPY Caddyfile /etc/caddy/Caddyfile
COPY --from=build /app/dist /srv
