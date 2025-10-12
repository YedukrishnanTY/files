-- AlterTable
ALTER TABLE "public"."Item" ADD COLUMN     "batchGroupId" TEXT,
ADD COLUMN     "batchIndex" INTEGER,
ADD COLUMN     "folderIconKey" TEXT,
ADD COLUMN     "folderIconUrl" TEXT;

-- CreateTable
CREATE TABLE "public"."FolderIcon" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "url" TEXT NOT NULL,

    CONSTRAINT "FolderIcon_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "FolderIcon_name_key" ON "public"."FolderIcon"("name");

-- CreateIndex
CREATE INDEX "Item_batchGroupId_idx" ON "public"."Item"("batchGroupId");
