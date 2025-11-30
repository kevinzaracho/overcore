/*
  Warnings:

  - You are about to drop the column `json` on the `Theme` table. All the data in the column will be lost.
  - You are about to drop the column `name` on the `Theme` table. All the data in the column will be lost.
  - You are about to drop the column `currentThemeId` on the `User` table. All the data in the column will be lost.
  - You are about to drop the `ThemeMember` table. If the table is not empty, all the data it contains will be lost.
  - Added the required column `projectId` to the `Theme` table without a default value. This is not possible if the table is not empty.

*/
-- DropForeignKey
ALTER TABLE "ThemeMember" DROP CONSTRAINT "ThemeMember_themeId_fkey";

-- DropForeignKey
ALTER TABLE "ThemeMember" DROP CONSTRAINT "ThemeMember_userId_fkey";

-- DropIndex
DROP INDEX "Theme_name_idx";

-- DropIndex
DROP INDEX "User_email_currentThemeId_idx";

-- AlterTable
ALTER TABLE "Theme" DROP COLUMN "json",
DROP COLUMN "name",
ADD COLUMN     "projectId" TEXT NOT NULL;

-- AlterTable
ALTER TABLE "User" DROP COLUMN "currentThemeId";

-- DropTable
DROP TABLE "ThemeMember";

-- CreateTable
CREATE TABLE "Project" (
    "id" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Project_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ProjectUserMember" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "projectId" TEXT NOT NULL,
    "role" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "ProjectUserMember_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "ProjectUserMember_userId_projectId_idx" ON "ProjectUserMember"("userId", "projectId");

-- CreateIndex
CREATE INDEX "User_email_idx" ON "User"("email");

-- AddForeignKey
ALTER TABLE "ProjectUserMember" ADD CONSTRAINT "ProjectUserMember_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ProjectUserMember" ADD CONSTRAINT "ProjectUserMember_projectId_fkey" FOREIGN KEY ("projectId") REFERENCES "Project"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Theme" ADD CONSTRAINT "Theme_projectId_fkey" FOREIGN KEY ("projectId") REFERENCES "Project"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
