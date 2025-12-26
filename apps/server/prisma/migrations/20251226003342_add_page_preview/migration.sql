-- CreateTable
CREATE TABLE "PagePreview" (
    "id" TEXT NOT NULL,
    "nodesJson" JSONB NOT NULL,
    "settings" JSONB,
    "themeJson" JSONB,
    "pageName" TEXT NOT NULL,
    "sourcePageId" TEXT,
    "sourceProjectId" TEXT,
    "createdById" TEXT,
    "expiresAt" TIMESTAMP(3),
    "isPublic" BOOLEAN NOT NULL DEFAULT true,
    "viewCount" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "PagePreview_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "PagePreview_sourcePageId_idx" ON "PagePreview"("sourcePageId");

-- CreateIndex
CREATE INDEX "PagePreview_sourceProjectId_idx" ON "PagePreview"("sourceProjectId");

-- CreateIndex
CREATE INDEX "PagePreview_createdById_idx" ON "PagePreview"("createdById");

-- CreateIndex
CREATE INDEX "PagePreview_isPublic_expiresAt_idx" ON "PagePreview"("isPublic", "expiresAt");

-- CreateIndex
CREATE INDEX "PagePreview_createdAt_idx" ON "PagePreview"("createdAt" DESC);

-- AddForeignKey
ALTER TABLE "PagePreview" ADD CONSTRAINT "PagePreview_sourcePageId_fkey" FOREIGN KEY ("sourcePageId") REFERENCES "Page"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PagePreview" ADD CONSTRAINT "PagePreview_sourceProjectId_fkey" FOREIGN KEY ("sourceProjectId") REFERENCES "Project"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PagePreview" ADD CONSTRAINT "PagePreview_createdById_fkey" FOREIGN KEY ("createdById") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;
