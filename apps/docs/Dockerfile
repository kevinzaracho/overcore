# Dockerfile for overcore DOCS
# =====================================
# Build with: docker build -t overcore-docs -f apps/docs/Dockerfile .
# Run with: docker run -p 80:80 overcore-docs
#
# COOLIFY CONFIGURATION:
# ----------------------
# Build Pack: Dockerfile
# Dockerfile Location: apps/docs/Dockerfile
# Docker Build Context: . (repository root - IMPORTANT!)
# Ports Exposes: 80

# =============================================================================
# Stage 1: Builder - Install dependencies and build the Docusaurus site
# =============================================================================
FROM node:22-bookworm AS builder

WORKDIR /app

# Copy package files for dependency installation
COPY package.json package-lock.json .npmrc ./
COPY apps/docs/package.json ./apps/docs/

# Install ALL dependencies (including devDependencies for build)
# Using full npm ci (not --workspace) to ensure all transitive dependencies
# like react-router (required by react-router-config via @docusaurus/core) are resolved
ENV NODE_ENV=development
RUN npm ci
ENV NODE_ENV=production

# Copy source code
COPY apps/docs/ ./apps/docs/

# Build the docs site
WORKDIR /app/apps/docs
RUN npm run build

# =============================================================================
# Stage 2: Production - Nginx to serve static files
# =============================================================================
FROM nginx:alpine AS production

# Copy custom nginx config for SPA routing
RUN rm /etc/nginx/conf.d/default.conf
COPY apps/docs/nginx.conf /etc/nginx/conf.d/default.conf

# Copy built assets from builder
COPY --from=builder /app/apps/docs/build /usr/share/nginx/html

# Expose port 80
EXPOSE 80

# Health check
HEALTHCHECK --interval=30s --timeout=10s --start-period=5s --retries=3 \
    CMD wget --no-verbose --tries=1 --spider http://localhost:80/ || exit 1

# Start nginx
CMD ["nginx", "-g", "daemon off;"]
