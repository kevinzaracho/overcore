/*
  Warnings:

  - You are about to drop the column `userId` on the `EasySignIn` table. All the data in the column will be lost.

*/
-- DropForeignKey
ALTER TABLE "EasySignIn" DROP CONSTRAINT "EasySignIn_userId_fkey";

-- AlterTable
ALTER TABLE "EasySignIn" DROP COLUMN "userId",
ADD COLUMN     "emails" TEXT[];
