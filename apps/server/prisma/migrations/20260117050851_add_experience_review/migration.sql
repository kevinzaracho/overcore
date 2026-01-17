-- CreateTable
CREATE TABLE "ExperienceReview" (
    "id" TEXT NOT NULL,
    "rating" TEXT NOT NULL,
    "comment" TEXT,
    "userId" TEXT,
    "sessionId" TEXT,
    "userAgent" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ExperienceReview_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "ExperienceReview_rating_idx" ON "ExperienceReview"("rating");

-- CreateIndex
CREATE INDEX "ExperienceReview_userId_idx" ON "ExperienceReview"("userId");

-- CreateIndex
CREATE INDEX "ExperienceReview_createdAt_idx" ON "ExperienceReview"("createdAt" DESC);
