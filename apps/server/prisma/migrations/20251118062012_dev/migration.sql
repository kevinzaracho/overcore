/*
  Warnings:

  - Added the required column `ua` to the `EasySignIn` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "EasySignIn" ADD COLUMN     "ua" TEXT NOT NULL;
