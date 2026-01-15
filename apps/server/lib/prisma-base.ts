/**
 * Base Prisma Client (without soft-delete extension)
 *
 * Use this for models that don't have soft-delete (like ErrorLog).
 * For most operations, use the default export from ./prisma.ts instead.
 */

import { PrismaClient } from "../prisma/generated/client.ts";
import { PrismaPg } from "@prisma/adapter-pg";
import { getBooleanEnvVar, getRequiredEnvVar } from "./env.ts";

const globalForPrismaBase = globalThis as { prismaBase?: PrismaClient };
const connectionString = getRequiredEnvVar("DATABASE_URL");
const useSsl = getBooleanEnvVar("DATABASE_SSL", true);
const allowSelfSignedCert = getBooleanEnvVar("DATABASE_ALLOW_SELF_SIGNED_CERT", false);

const pgConfig: { connectionString: string; ssl?: { rejectUnauthorized: boolean } } = {
  connectionString,
};

if (useSsl) {
  pgConfig.ssl = { rejectUnauthorized: !allowSelfSignedCert };
}

function createBasePrismaClient() {
  const adapter = new PrismaPg(pgConfig);
  return new PrismaClient({ adapter });
}

const prismaBase = globalForPrismaBase.prismaBase ?? createBasePrismaClient();

if (process.env.NODE_ENV !== "production") {
  globalForPrismaBase.prismaBase = prismaBase;
}

export default prismaBase;
