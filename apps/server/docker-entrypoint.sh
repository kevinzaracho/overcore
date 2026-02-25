#!/bin/sh
set -e

echo "🔄 Running database migrations..."
pnpm exec prisma migrate deploy

echo "🚀 Starting server..."
exec pnpm exec tsx ./server.ts
