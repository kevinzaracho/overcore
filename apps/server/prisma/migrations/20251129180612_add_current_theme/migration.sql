-- AlterTable
ALTER TABLE "Project" ADD COLUMN     "currentThemeId" TEXT;

-- AddForeignKey
ALTER TABLE "Project" ADD CONSTRAINT "Project_currentThemeId_fkey" FOREIGN KEY ("currentThemeId") REFERENCES "Theme"("id") ON DELETE SET NULL ON UPDATE CASCADE;
