/*
  Warnings:

  - You are about to drop the column `icon` on the `FileType` table. All the data in the column will be lost.
  - Added the required column `iconUrl` to the `FileType` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "public"."FileType" DROP COLUMN "icon",
ADD COLUMN     "iconUrl" TEXT NOT NULL;

-- AlterTable
ALTER TABLE "public"."Tag" ADD COLUMN     "iconUrl" TEXT;
