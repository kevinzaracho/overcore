-- DropIndex
DROP INDEX "User_email_idx";

-- AlterTable
ALTER TABLE "User" ADD COLUMN     "currentThemeId" TEXT;

-- CreateIndex
CREATE INDEX "User_email_currentThemeId_idx" ON "User"("email", "currentThemeId");

-- AddForeignKey
ALTER TABLE "User" ADD CONSTRAINT "User_currentThemeId_fkey" FOREIGN KEY ("currentThemeId") REFERENCES "Theme"("id") ON DELETE SET NULL ON UPDATE CASCADE;
