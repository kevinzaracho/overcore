-- DropForeignKey
ALTER TABLE "Theme" DROP CONSTRAINT "Theme_projectId_fkey";

-- AddForeignKey
ALTER TABLE "Theme" ADD CONSTRAINT "Theme_projectId_fkey" FOREIGN KEY ("projectId") REFERENCES "Project"("id") ON DELETE CASCADE ON UPDATE CASCADE;
