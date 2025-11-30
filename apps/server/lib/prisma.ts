import { PrismaClient } from "../prisma/generated/client.ts";
import { PrismaPg } from "@prisma/adapter-pg";
import { getBooleanEnvVar, getRequiredEnvVar } from "./env.ts";

const globalForPrisma = globalThis as { prisma?: PrismaClient };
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

const adapter = new PrismaPg(pgConfig);
const prisma = globalForPrisma.prisma ?? new PrismaClient({ adapter });

if (process.env.NODE_ENV !== "production") {
  globalForPrisma.prisma = prisma;
}

export default prisma;
