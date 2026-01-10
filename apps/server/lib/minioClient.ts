import * as Minio from "minio";
import { getBooleanEnvVar, getNumberEnvVar, getRequiredEnvVar } from "./env.ts";
import { logger } from "./logger.ts";

const MINIO_ENDPOINT = getRequiredEnvVar("MINIO_ENDPOINT");
const MINIO_PORT = getNumberEnvVar("MINIO_PORT", 443);
const MINIO_USE_SSL = getBooleanEnvVar("MINIO_USE_SSL", true);
const MINIO_ACCESS_KEY = getRequiredEnvVar("MINIO_ACCESS_KEY");
const MINIO_SECRET_KEY = getRequiredEnvVar("MINIO_SECRET_KEY");
const MINIO_BUCKETS = getRequiredEnvVar("MINIO_BUCKETS")
  .split(",")
  .map((bucket) => bucket.trim())
  .filter(Boolean);

if (MINIO_BUCKETS.length === 0) {
  throw new Error("[env] MINIO_BUCKETS must include at least one bucket name.");
}

export const minioClient = new Minio.Client({
  endPoint: MINIO_ENDPOINT,
  port: MINIO_PORT,
  useSSL: MINIO_USE_SSL,
  accessKey: MINIO_ACCESS_KEY,
  secretKey: MINIO_SECRET_KEY,
});

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

const MINIO_CONNECT_RETRIES = getNumberEnvVar("MINIO_CONNECT_RETRIES", 5);
const MINIO_CONNECT_DELAY_MS = getNumberEnvVar("MINIO_CONNECT_DELAY_MS", 2_000);

async function ensureBucketExists() {
  for (const bucket of MINIO_BUCKETS) {
    const exists = await minioClient.bucketExists(bucket);

    if (!exists) {
      await minioClient.makeBucket(bucket);
      logger.info(`[minio] Bucket ${bucket} created`);
    }
  }
}

export async function ensureMinioConnection() {
  for (let attempt = 1; attempt <= MINIO_CONNECT_RETRIES; attempt++) {
    try {
      if (attempt === 1) {
        logger.info("[minio] Connecting to server...");
      } else {
        logger.info(`[minio] Attempt ${attempt}/${MINIO_CONNECT_RETRIES} to reach server...`);
      }
      await minioClient.listBuckets();

      await ensureBucketExists();

      logger.info("[minio] Connection established.");
      return;
    } catch (error) {
      logger.error(`[minio] Attempt ${attempt} failed.`, error);
      if (attempt === MINIO_CONNECT_RETRIES) {
        throw new Error("Unable to connect to MinIO after multiple attempts.");
      }
      await sleep(MINIO_CONNECT_DELAY_MS);
    }
  }
}
