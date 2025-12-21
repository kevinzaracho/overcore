-- CreateTable
CREATE TABLE "PageHistory" (
    "id" TEXT NOT NULL,
    "pageId" TEXT NOT NULL,
    "userId" TEXT,
    "nodesJson" JSONB NOT NULL,
    "settings" JSONB,
    "changeType" TEXT NOT NULL,
    "description" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "PageHistory_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ThemeHistory" (
    "id" TEXT NOT NULL,
    "themeId" TEXT NOT NULL,
    "userId" TEXT,
    "json" JSONB NOT NULL,
    "changeType" TEXT NOT NULL,
    "description" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ThemeHistory_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "PageHistory_pageId_createdAt_idx" ON "PageHistory"("pageId", "createdAt" DESC);

-- CreateIndex
CREATE INDEX "PageHistory_userId_idx" ON "PageHistory"("userId");

-- CreateIndex
CREATE INDEX "ThemeHistory_themeId_createdAt_idx" ON "ThemeHistory"("themeId", "createdAt" DESC);

-- CreateIndex
CREATE INDEX "ThemeHistory_userId_idx" ON "ThemeHistory"("userId");

-- AddForeignKey
ALTER TABLE "PageHistory" ADD CONSTRAINT "PageHistory_pageId_fkey" FOREIGN KEY ("pageId") REFERENCES "Page"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PageHistory" ADD CONSTRAINT "PageHistory_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ThemeHistory" ADD CONSTRAINT "ThemeHistory_themeId_fkey" FOREIGN KEY ("themeId") REFERENCES "Theme"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ThemeHistory" ADD CONSTRAINT "ThemeHistory_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;
