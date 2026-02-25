# Dockerfile for overcore CLIENT
# =====================================
# Build with: docker build -t overcore-client .
# Run with: docker run -p 80:80 overcore-client
#
# COOLIFY CONFIGURATION:
# ----------------------
# Build Pack: Dockerfile
# Dockerfile Location: apps/client/Dockerfile
# Docker Build Context: . (repository root - IMPORTANT!)
# Ports Exposes: 80

# =============================================================================
# Stage 1: Builder - Install dependencies and build the Vite app
# =============================================================================
FROM node:24-bookworm AS builder

# Enable pnpm via corepack
RUN corepack enable && corepack prepare pnpm@10.30.2 --activate

WORKDIR /app

# Copy package files for dependency installation
# All workspace package.json files must be present for pnpm to resolve the full lockfile
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml .npmrc ./
COPY apps/auth/package.json ./apps/auth/
COPY apps/client/package.json ./apps/client/
COPY apps/docs/package.json ./apps/docs/
COPY apps/landing/package.json ./apps/landing/
COPY apps/preview/package.json ./apps/preview/
COPY apps/server/package.json ./apps/server/
COPY packages/examples/package.json ./packages/examples/
COPY packages/fonts/package.json ./packages/fonts/
COPY packages/renderer/package.json ./packages/renderer/
COPY packages/shared/package.json ./packages/shared/
COPY packages/templates/package.json ./packages/templates/

# Install ALL dependencies (including devDependencies for build)
# supportedArchitectures in .npmrc handles platform-specific binaries
ENV NODE_ENV=development
RUN pnpm install --frozen-lockfile
ENV NODE_ENV=production

# Copy the rest of the source code
COPY . .

# Build-time environment variables (passed from docker-compose)
ARG VITE_API_URL
ARG VITE_PREVIEW_URL
ARG VITE_LANDING_URL
ENV VITE_API_URL=${VITE_API_URL}
ENV VITE_PREVIEW_URL=${VITE_PREVIEW_URL}
ENV VITE_LANDING_URL=${VITE_LANDING_URL}

# Build the client app (prebuild generates licenses.json automatically)
WORKDIR /app/apps/client
RUN pnpm run build

# =============================================================================
# Stage 2: Production - Nginx to serve static files
# =============================================================================
FROM nginx:alpine AS production

# Copy custom nginx config for SPA routing
RUN rm /etc/nginx/conf.d/default.conf
COPY apps/client/nginx.conf /etc/nginx/conf.d/default.conf

# Copy built assets from builder
COPY --from=builder /app/apps/client/dist /usr/share/nginx/html

# Expose port 80
EXPOSE 80

# Health check
HEALTHCHECK --interval=30s --timeout=10s --start-period=5s --retries=3 \
    CMD wget --no-verbose --tries=1 --spider http://localhost:80/ || exit 1

# Start nginx
CMD ["nginx", "-g", "daemon off;"]
