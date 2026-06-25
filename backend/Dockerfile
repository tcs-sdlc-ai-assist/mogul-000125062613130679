# ─── Stage 1: Build ──────────────────────────────────────────────────
FROM node:20-alpine AS build

WORKDIR /app

# Copy root workspace manifests first (layer cache)
COPY package.json package-lock.json ./

# Copy workspace package manifests
COPY packages/economy/package.json packages/economy/
COPY backend/package.json backend/

# Install all workspace dependencies
RUN npm ci --workspace=@mogul/economy --workspace=@mogul/backend || npm install

# Copy economy package source and build it
COPY packages/economy/ packages/economy/
RUN npm run build --workspace=@mogul/economy

# Copy backend source and build it
COPY backend/ backend/
RUN npm run build --workspace=@mogul/backend

# ─── Stage 2: Runtime ───────────────────────────────────────────────
FROM node:20-alpine AS runtime

RUN addgroup -S appgroup && adduser -S appuser -G appgroup

WORKDIR /app

# Copy root workspace manifests
COPY package.json package-lock.json ./
COPY packages/economy/package.json packages/economy/

# Copy backend manifest
COPY backend/package.json backend/

# Install production dependencies only
RUN npm ci --omit=dev --workspace=@mogul/economy --workspace=@mogul/backend || \
    npm install --omit=dev

# Copy built economy package
COPY --from=build /app/packages/economy/dist/ packages/economy/dist/

# Copy built backend
COPY --from=build /app/backend/dist/ backend/dist/

# Copy .env.example for documentation
COPY backend/.env.example backend/.env.example

ENV PORT=80
EXPOSE 80

USER appuser

CMD ["node", "backend/dist/index.js"]
