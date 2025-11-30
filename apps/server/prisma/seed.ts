import { PrismaClient } from "./generated/client.ts";
import { PrismaPg } from "@prisma/adapter-pg";
import { getBooleanEnvVar, getRequiredEnvVar } from "../lib/env.ts";
import { DEFAULT_THEME } from "@mantine/core";

const connectionString = getRequiredEnvVar("DATABASE_URL");
const useSsl = getBooleanEnvVar("DATABASE_SSL", true);
const allowSelfSignedCert = getBooleanEnvVar("DATABASE_ALLOW_SELF_SIGNED_CERT", false);

const pgConfig: {
  connectionString: string;
  ssl?: { rejectUnauthorized: boolean };
} = {
  connectionString,
};

if (useSsl) {
  pgConfig.ssl = { rejectUnauthorized: !allowSelfSignedCert };
}

const adapter = new PrismaPg(pgConfig);
const prisma = new PrismaClient({ adapter });

async function resetDatabase() {}

async function main() {}

main()
  .catch((error) => {
    console.error("[seed] Failed to run seed script", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
