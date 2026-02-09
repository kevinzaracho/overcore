-- CreateTable
CREATE TABLE "PresignedUrlCache" (
    "filename" TEXT NOT NULL,
    "bucket" TEXT NOT NULL,
    "url" TEXT NOT NULL,
    "expiresAt" TIMESTAMP(3) NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "PresignedUrlCache_pkey" PRIMARY KEY ("filename")
);

-- CreateIndex
CREATE INDEX "PresignedUrlCache_bucket_filename_idx" ON "PresignedUrlCache"("bucket", "filename");
