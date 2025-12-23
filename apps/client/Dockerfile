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

WORKDIR /app

# Copy package files for dependency installation
COPY package.json package-lock.json ./
COPY apps/server/package.json ./apps/server/
COPY apps/client/package.json ./apps/client/
COPY packages/shared/package.json ./packages/shared/

# Install ALL dependencies (including devDependencies for build)
# Delete lock file and reinstall to get correct native binaries for Linux
# This is needed because npm has a bug with optional deps: https://github.com/npm/cli/issues/4828
RUN rm -f package-lock.json && npm install --include=dev

# Copy the rest of the source code
COPY . .

# Build the client app (prebuild generates licenses.json automatically)
WORKDIR /app/apps/client
RUN npm run build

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
