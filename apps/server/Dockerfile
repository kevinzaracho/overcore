# Dockerfile for overcore SERVER
# =====================================
# Build with: docker build -t overcore-server .
# Run with: docker run -p 3000:3000 overcore-server
#
# COOLIFY CONFIGURATION:
# ----------------------
# Build Pack: Dockerfile
# Dockerfile Location: apps/server/Dockerfile
# Docker Build Context: . (repository root - IMPORTANT!)
# Ports Exposes: 3000

# =============================================================================
# Stage 1: Builder - Install dependencies
# =============================================================================
FROM node:24-bookworm-slim AS builder

# Install OpenSSL for Prisma client generation
RUN apt-get update && apt-get install -y --no-install-recommends \
    openssl \
    && rm -rf /var/lib/apt/lists/*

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

# Install dependencies (force include dev dependencies regardless of NODE_ENV)
# This ensures devDependencies are installed even if NODE_ENV=production is passed at build time
ENV NODE_ENV=development
RUN pnpm install --frozen-lockfile
ENV NODE_ENV=production

# Copy the rest of the source code
COPY . .

# Generate Prisma client
WORKDIR /app/apps/server
RUN pnpm exec prisma generate

# =============================================================================
# Stage 2: Production - Minimal runtime image
# =============================================================================
FROM node:24-bookworm-slim AS production

# Install runtime dependencies (openssl for Prisma, curl for healthcheck)
RUN apt-get update && apt-get install -y --no-install-recommends \
    openssl \
    ca-certificates \
    curl \
    && rm -rf /var/lib/apt/lists/*

# Enable pnpm via corepack (needed for docker-entrypoint.sh)
RUN corepack enable && corepack prepare pnpm@10.30.2 --activate

WORKDIR /app

# Copy node_modules from builder
COPY --from=builder /app/node_modules ./node_modules

# Copy application code
COPY --from=builder /app/apps/server ./apps/server
COPY --from=builder /app/packages ./packages
COPY --from=builder /app/package.json ./package.json
COPY --from=builder /app/tsconfig.json ./tsconfig.json

# Copy generated Prisma client and migrations
COPY --from=builder /app/apps/server/prisma/generated ./apps/server/prisma/generated
COPY --from=builder /app/apps/server/prisma/migrations ./apps/server/prisma/migrations
COPY --from=builder /app/apps/server/prisma/schema.prisma ./apps/server/prisma/schema.prisma

# Copy and prepare entrypoint script
COPY --from=builder /app/apps/server/docker-entrypoint.sh /app/apps/server/docker-entrypoint.sh
RUN chmod +x /app/apps/server/docker-entrypoint.sh

# Set production environment
ENV NODE_ENV=production
ENV PORT=3000

WORKDIR /app/apps/server

# Expose the port
EXPOSE 3000

# Health check - dedicated endpoint that just returns 200 OK
HEALTHCHECK --interval=30s --timeout=10s --start-period=30s --retries=3 \
    CMD curl -f http://localhost:3000/api/health || exit 1

# Start the server (with migrations)
CMD ["./docker-entrypoint.sh"]
