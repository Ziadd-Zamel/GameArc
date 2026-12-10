# ---- Build ----
FROM node:22-alpine AS build
RUN apk add --no-cache openssl
WORKDIR /app

COPY package*.json ./
COPY prisma ./prisma
# postinstall runs prisma generate (the Linux engine is in schema.prisma binaryTargets)
RUN npm ci

COPY tsconfig*.json ./
COPY src ./src
RUN npm run build && npm prune --omit=dev && npm cache clean --force

# ---- Runtime ----
FROM node:22-alpine
RUN apk add --no-cache openssl && apk upgrade --no-cache
WORKDIR /app
ENV NODE_ENV=production \
    PORT=3000 \
    CHECKPOINT_DISABLE=1

COPY --from=build --chown=node:node /app/node_modules ./node_modules
COPY --from=build --chown=node:node /app/dist ./dist
COPY --from=build --chown=node:node /app/prisma ./prisma
COPY --chown=node:node assets ./assets
COPY --from=build --chown=node:node /app/package.json ./package.json

# Run as non-root
USER node
EXPOSE 3000

HEALTHCHECK --interval=30s --timeout=3s --start-period=20s CMD wget -qO- http://127.0.0.1:3000/health || exit 1

# Apply pending migrations, then start. exec: node gets the stop signal and shuts down cleanly
CMD ["sh", "-c", "npx prisma migrate deploy && exec node dist/server.js"]
