# GameArc dashboard (Next.js, standalone output). Built from the frontend folder:
#   docker build --build-arg API_URL=... --build-arg IMAGES_URL=... --build-arg NEXT_PUBLIC_STORE_URL=... .
# The three are read at build time (security headers, store links), so changing one needs a rebuild.

# ---- Dependencies ----
FROM node:22-alpine AS deps
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci

# ---- Build ----
FROM node:22-alpine AS build
WORKDIR /app
ARG API_URL
ARG IMAGES_URL
ARG NEXT_PUBLIC_STORE_URL
ENV API_URL=$API_URL \
    IMAGES_URL=$IMAGES_URL \
    NEXT_PUBLIC_STORE_URL=$NEXT_PUBLIC_STORE_URL \
    NEXT_TELEMETRY_DISABLED=1
COPY --from=deps /app/node_modules ./node_modules
COPY . .
RUN npm run build

# ---- Runtime ----
FROM node:22-alpine
RUN apk upgrade --no-cache
WORKDIR /app
ENV NODE_ENV=production \
    NEXT_TELEMETRY_DISABLED=1 \
    PORT=3001 \
    HOSTNAME=0.0.0.0

COPY --from=build --chown=node:node /app/public ./public
COPY --from=build --chown=node:node /app/.next/standalone ./
COPY --from=build --chown=node:node /app/.next/static ./.next/static

# Run as non-root
USER node
EXPOSE 3001

# Any answer below 500 means the server is up (the root page may redirect to sign-in)
HEALTHCHECK --interval=30s --timeout=5s --start-period=20s \
  CMD node -e "fetch('http://127.0.0.1:3001/',{redirect:'manual'}).then(r=>process.exit(r.status<500?0:1)).catch(()=>process.exit(1))"

CMD ["node", "server.js"]
