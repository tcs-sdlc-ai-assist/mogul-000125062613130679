# ─── Stage 1: Build ──────────────────────────────────────────────────
FROM node:20-alpine AS build

WORKDIR /app

# Copy root workspace manifests first (layer cache)
COPY package.json package-lock.json ./

# Copy workspace package manifests
COPY packages/economy/package.json packages/economy/
COPY frontend/package.json frontend/

# Install all workspace dependencies
RUN npm ci --workspace=@mogul/economy --workspace=@mogul/frontend || npm install

# Copy economy package source (frontend resolves it via alias at build time)
COPY packages/economy/ packages/economy/

# Copy frontend source
COPY frontend/ frontend/

# Build the frontend (Vite)
RUN npm run build --workspace=@mogul/frontend

# ─── Stage 2: Serve with nginx ──────────────────────────────────────
FROM nginx:1.27-alpine AS runtime

# Copy built SPA output
COPY --from=build /app/frontend/dist/ /usr/share/nginx/html/

# Copy nginx config
COPY frontend/nginx.conf /etc/nginx/conf.d/default.conf

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]
