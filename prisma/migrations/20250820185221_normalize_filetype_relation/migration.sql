/*
  Warnings:

  - You are about to drop the column `extension` on the `Item` table. All the data in the column will be lost.
  - You are about to drop the column `mimeType` on the `Item` table. All the data in the column will be lost.

*/
-- AlterTable
ALTER TABLE "public"."Item" DROP COLUMN "extension",
DROP COLUMN "mimeType",
ADD COLUMN     "fileTypeId" TEXT,
ALTER COLUMN "sizeBytes" SET DEFAULT 0;

-- CreateIndex
CREATE INDEX "Item_userId_idx" ON "public"."Item"("userId");

-- CreateIndex
CREATE INDEX "Item_parentId_idx" ON "public"."Item"("parentId");

-- AddForeignKey
ALTER TABLE "public"."Item" ADD CONSTRAINT "Item_fileTypeId_fkey" FOREIGN KEY ("fileTypeId") REFERENCES "public"."FileType"("id") ON DELETE SET NULL ON UPDATE CASCADE;
