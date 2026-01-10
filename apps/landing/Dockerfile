# Dockerfile for overcore LANDING PAGE
# =====================================
# Build with: docker build -t overcore-landing .
# Run with: docker run -p 80:80 overcore-landing
#
# COOLIFY CONFIGURATION:
# ----------------------
# Build Pack: Dockerfile
# Dockerfile Location: apps/landing/Dockerfile
# Docker Build Context: . (repository root - IMPORTANT!)
# Ports Exposes: 80

# =============================================================================
# Stage 1: Builder - Install dependencies and build the Vite app
# =============================================================================
FROM node:24-bookworm AS builder

WORKDIR /app

# Copy package files for dependency installation
COPY package.json package-lock.json .npmrc ./
COPY apps/server/package.json ./apps/server/
COPY apps/client/package.json ./apps/client/
COPY apps/preview/package.json ./apps/preview/
COPY apps/landing/package.json ./apps/landing/
COPY packages/shared/package.json ./packages/shared/
COPY packages/renderer/package.json ./packages/renderer/

# Install ALL dependencies (including devDependencies for build)
# Fix for npm bug with optional dependencies: https://github.com/npm/cli/issues/4828
# Force NODE_ENV=development to ensure devDependencies are installed
ENV NODE_ENV=development
RUN npm ci && \
    npm install --no-save --ignore-scripts \
        @rollup/rollup-linux-x64-gnu \
        @swc/core-linux-x64-gnu \
        @esbuild/linux-x64
ENV NODE_ENV=production

# Copy the rest of the source code
COPY . .

# Build-time environment variables (passed from docker-compose)
ARG VITE_APP_URL
ENV VITE_APP_URL=${VITE_APP_URL}

# Build the landing app
WORKDIR /app/apps/landing
RUN npm run build

# =============================================================================
# Stage 2: Production - Nginx to serve static files
# =============================================================================
FROM nginx:alpine AS production

# Copy custom nginx config for SPA routing
RUN rm /etc/nginx/conf.d/default.conf
COPY apps/landing/nginx.conf /etc/nginx/conf.d/default.conf

# Copy built assets from builder
COPY --from=builder /app/apps/landing/dist /usr/share/nginx/html

# Expose port 80
EXPOSE 80

# Health check
HEALTHCHECK --interval=30s --timeout=10s --start-period=5s --retries=3 \
    CMD wget --no-verbose --tries=1 --spider http://localhost:80/ || exit 1

# Start nginx
CMD ["nginx", "-g", "daemon off;"]
