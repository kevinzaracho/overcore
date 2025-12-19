import { PrismaClient } from "../prisma/generated/client.ts";
import { PrismaPg } from "@prisma/adapter-pg";
import { getBooleanEnvVar, getRequiredEnvVar } from "./env.ts";
import { createSoftDeleteExtension } from "./prisma-soft-delete.ts";

const globalForPrisma = globalThis as { prisma?: ReturnType<typeof createPrismaClient> };
const connectionString = getRequiredEnvVar("DATABASE_URL");
const useSsl = getBooleanEnvVar("DATABASE_SSL", true);
const allowSelfSignedCert = getBooleanEnvVar("DATABASE_ALLOW_SELF_SIGNED_CERT", false);

const pgConfig: { connectionString: string; ssl?: { rejectUnauthorized: boolean } } = {
  connectionString,
};

if (useSsl) {
  // Allow local/dev environments to talk to Postgres instances that only expose
  // self-signed certificates. Never enable this in production unless you
  // understand the security implications.
  pgConfig.ssl = { rejectUnauthorized: !allowSelfSignedCert };
}

function createPrismaClient() {
  const adapter = new PrismaPg(pgConfig);
  const client = new PrismaClient({ adapter });
  
  // Apply soft delete extension
  return client.$extends(createSoftDeleteExtension());
}

const prisma = globalForPrisma.prisma ?? createPrismaClient();

if (process.env.NODE_ENV !== "production") {
  globalForPrisma.prisma = prisma;
}

export default prisma;

/**
 * Type for the extended Prisma client with soft delete support
 */
export type ExtendedPrismaClient = typeof prisma;
