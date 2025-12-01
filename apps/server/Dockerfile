# Dockerfile for mantine-studio SERVER
# =====================================
# Build with: docker build -t mantine-studio-server .
# Run with: docker run -p 3000:3000 mantine-studio-server
#
# COOLIFY CONFIGURATION:
# ----------------------
# Build Pack: Dockerfile
# Dockerfile Location: apps/server/Dockerfile
# Docker Build Context: . (repository root - IMPORTANT!)
# Ports Exposes: 3000

# =============================================================================
# Stage 1: Builder - Install dependencies and build sharp from source
# =============================================================================
FROM node:24-bookworm AS builder
ARG LIBVIPS_VERSION=8.17.3

# Install build dependencies for sharp and libvips build (glib headers, codecs, tooling)
RUN apt-get update && apt-get install -y --no-install-recommends \
    python3 \
    make \
    g++ \
    autoconf \
    automake \
    ninja-build \
    meson \
    xz-utils \
    libtool \
    libglib2.0-dev \
    libexpat1-dev \
    libjpeg-dev \
    libpng-dev \
    libwebp-dev \
    libtiff-dev \
    libgsf-1-dev \
    libimagequant-dev \
    liborc-0.4-dev \
    pkg-config \
    && rm -rf /var/lib/apt/lists/*

# Build libvips from source at the version required by sharp (>=8.17.3)
RUN curl -L "https://github.com/libvips/libvips/releases/download/v${LIBVIPS_VERSION}/vips-${LIBVIPS_VERSION}.tar.xz" -o /tmp/vips.tar.xz \
    && tar -xf /tmp/vips.tar.xz -C /tmp \
    && cd /tmp/vips-${LIBVIPS_VERSION} \
    && meson setup build --prefix=/usr/local --libdir=lib \
        -Ddeprecated=false \
        -Dmodules=disabled \
        -Dintrospection=disabled \
        -Dexamples=false \
        -Dcgif=disabled \
        -Dfftw=disabled \
        -Dmagick=disabled \
        -Dopenslide=disabled \
        -Dopenexr=disabled \
        -Dpoppler=disabled \
    && ninja -C build \
    && ninja -C build install \
    && ldconfig \
    && rm -rf /tmp/vips* \
    && rm -rf /var/lib/apt/lists/*

WORKDIR /app

# Copy package files for dependency installation
COPY package.json package-lock.json ./
COPY apps/server/package.json ./apps/server/
COPY apps/client/package.json ./apps/client/
COPY packages/shared/package.json ./packages/shared/

# Install dependencies
RUN npm ci --include=dev

# Force rebuild sharp to use system libvips instead of prebuilt binaries
# This is required for CPUs without SSE4.2 (v2 microarchitecture)
# The npm_config_* approach no longer works with npm 11+
RUN npm rebuild sharp --build-from-source

# Copy the rest of the source code
COPY . .

# Generate Prisma client
WORKDIR /app/apps/server
RUN npx prisma generate

# =============================================================================
# Stage 2: Production - Minimal runtime image
# =============================================================================
FROM node:24-bookworm-slim AS production

# Install runtime dependencies only (openssl for Prisma, curl for healthcheck)
# These libs are required at runtime for libvips/sharp
RUN apt-get update && apt-get install -y --no-install-recommends \
    openssl \
    ca-certificates \
    curl \
    libglib2.0-0 \
    libjpeg62-turbo \
    libpng16-16 \
    libwebp7 \
    libwebpdemux2 \
    libwebpmux3 \
    libtiff6 \
    libexpat1 \
    libgsf-1-114 \
    liborc-0.4-0 \
    libimagequant0 \
    libexif12 \
    libheif1 \
    libde265-0 \
    libx265-199 \
    libaom3 \
    && rm -rf /var/lib/apt/lists/*

# Tell sharp to use system libvips at runtime
ENV SHARP_FORCE_GLOBAL_LIBVIPS=1

WORKDIR /app

# Bring libvips built in the builder stage
COPY --from=builder /usr/local /usr/local

# Update shared library cache so libvips can be found at runtime
RUN ldconfig

# Copy node_modules from builder (includes compiled sharp)
# Note: In npm workspaces, all deps are hoisted to root node_modules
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

# Health check
HEALTHCHECK --interval=30s --timeout=10s --start-period=5s --retries=3 \
    CMD curl -f http://localhost:3000/api/auth/check || exit 1

# Start the server (with migrations)
CMD ["./docker-entrypoint.sh"]
