/*
  Warnings:

  - You are about to drop the column `isAnonymous` on the `User` table. All the data in the column will be lost.
  - You are about to drop the column `notifyAnonymous` on the `User` table. All the data in the column will be lost.

*/
-- AlterTable
ALTER TABLE "User" DROP COLUMN "isAnonymous",
DROP COLUMN "notifyAnonymous";
