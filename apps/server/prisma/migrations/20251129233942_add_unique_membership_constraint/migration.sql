/*
  Warnings:

  - A unique constraint covering the columns `[userId,projectId]` on the table `ProjectUserMember` will be added. If there are existing duplicate values, this will fail.

*/
-- CreateIndex
CREATE UNIQUE INDEX "ProjectUserMember_userId_projectId_key" ON "ProjectUserMember"("userId", "projectId");
