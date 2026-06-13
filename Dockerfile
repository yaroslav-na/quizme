# syntax=docker/dockerfile:1

# ---- builder: install all deps and produce the bundled ./dist ----
FROM node:22-alpine AS builder
WORKDIR /app

# Install workspace deps with the lockfile. Copy only manifests first so this
# layer is cached until dependencies actually change.
COPY package.json package-lock.json ./
COPY packages/server/package.json packages/server/package.json
COPY packages/client/package.json packages/client/package.json
RUN npm ci

# Build server (single esbuild bundle + migrations) and client (Vite SPA) into ./dist.
COPY . .
RUN npm run build

# ---- runner: just Node + the self-contained bundle, no node_modules ----
FROM node:22-alpine AS runner
WORKDIR /app
ENV NODE_ENV=production
ENV PORT=3000

# The server is fully bundled, so the runtime only needs the build output:
#   dist/index.js       -> app (API + MCP + SPA)
#   dist/migrate.js      -> migration runner (Coolify pre-deploy command)
#   dist/migrations/*    -> SQL + meta for the migrator
#   dist/public/*        -> built client
COPY --from=builder /app/dist ./dist

USER node
EXPOSE 3000

# Migrations are run separately as a Coolify pre-deploy command:
#   node dist/migrate.js
CMD ["node", "dist/index.js"]
