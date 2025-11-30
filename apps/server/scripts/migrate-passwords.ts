/**
 * Migration script to hash existing plain-text passwords
 * 
 * Run with: npx tsx scripts/migrate-passwords.ts
 * 
 * This script is idempotent - it will skip already hashed passwords.
 */

import bcrypt from "bcrypt";
import { PrismaClient } from "../prisma/generated/client";
import { PrismaPg } from "@prisma/adapter-pg";
import { getBooleanEnvVar, getRequiredEnvVar } from "../lib/env";

const SALT_ROUNDS = 12;

async function main() {
  console.log("[migrate-passwords] Starting password migration...");

  const connectionString = getRequiredEnvVar("DATABASE_URL");
  const useSsl = getBooleanEnvVar("DATABASE_SSL", true);
  const allowSelfSignedCert = getBooleanEnvVar("DATABASE_ALLOW_SELF_SIGNED_CERT", false);

  const pgConfig: {
    connectionString: string;
    ssl?: { rejectUnauthorized: boolean };
  } = { connectionString };

  if (useSsl) {
    pgConfig.ssl = { rejectUnauthorized: !allowSelfSignedCert };
  }

  const adapter = new PrismaPg(pgConfig);
  const prisma = new PrismaClient({ adapter });

  try {
    const users = await prisma.user.findMany({
      select: { id: true, email: true, password: true },
    });

    console.log(`[migrate-passwords] Found ${users.length} users to check`);

    let migrated = 0;
    let skipped = 0;

    for (const user of users) {
      // Bcrypt hashes always start with $2a$, $2b$, or $2y$
      if (user.password.startsWith("$2")) {
        console.log(`[migrate-passwords] Skipping ${user.email} (already hashed)`);
        skipped++;
        continue;
      }

      console.log(`[migrate-passwords] Hashing password for ${user.email}...`);
      const hashedPassword = await bcrypt.hash(user.password, SALT_ROUNDS);

      await prisma.user.update({
        where: { id: user.id },
        data: { password: hashedPassword },
      });

      migrated++;
    }

    console.log(`[migrate-passwords] Migration complete!`);
    console.log(`[migrate-passwords] Migrated: ${migrated}, Skipped: ${skipped}`);
  } catch (error) {
    console.error("[migrate-passwords] Error during migration:", error);
    process.exitCode = 1;
  } finally {
    await prisma.$disconnect();
  }
}

main();
