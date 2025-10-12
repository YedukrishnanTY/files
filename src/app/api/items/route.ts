// src/app/api/items/route.ts
import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

// ✅ GET all items in a folder (or root if no parentId given)
export async function GET(req: Request) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.email) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(req.url);
  const parentId = searchParams.get("parentId");

  try {
    const user = await prisma.user.findUnique({
      where: { email: session.user.email },
    });
    if (!user) return NextResponse.json({ error: "User not found" }, { status: 404 });

    const items = await prisma.item.findMany({
      where: { userId: user.id, parentId: parentId || null },
      include: { tags: true, fileType: true },
      orderBy: { name: "asc" },
    });

    // Convert BigInt to string for JSON serialization
    const serializedItems = items.map(item => ({
      ...item,
      sizeBytes: item.sizeBytes ? item.sizeBytes.toString() : null,
    }));

    return NextResponse.json(serializedItems);
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

// ✅ POST create new item (Folder / File / Batch of files)
export async function POST(req: Request) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.email) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await req.json();
    const {
      type, name, sizeBytes,
      parentId, tagIds, fileTypeId,
      folderIconUrl, batchCount
    } = body;

    const user = await prisma.user.findUnique({
      where: { email: session.user.email },
    });
    if (!user) return NextResponse.json({ error: "User not found" }, { status: 404 });

    // 🟡 Batch create files
    if (type === "BATCH") {
      if (!fileTypeId || !batchCount) {
        return NextResponse.json({ error: "Batch requires fileTypeId and batchCount" }, { status: 400 });
      }

      const files = Array.from({ length: batchCount }).map((_, i) => ({
        name: `${name}_${i + 1}`,
        type: "FILE" as const,
        userId: user.id,
        parentId: parentId || null,
        fileTypeId,
        sizeBytes,
        batchGroupId: name,
        batchIndex: i + 1,
      }));

      const created = await prisma.item.createMany({ data: files });
      return NextResponse.json({ success: true, count: created.count });
    }

    // 🟢 Normal single file/folder
    const newItem = await prisma.item.create({
      data: {
        type,
        name,
        userId: user.id,
        parentId: parentId || null,
        sizeBytes,
        fileTypeId: type === "FILE" ? fileTypeId : null,
        folderIconUrl: type === "FOLDER" ? folderIconUrl : null,
        tags: tagIds ? { connect: tagIds.map((id: string) => ({ id })) } : undefined,
      },
      include: { tags: true, fileType: true },
    });

    // Convert BigInt to string for JSON serialization
    const serializedItem = {
      ...newItem,
      sizeBytes: newItem.sizeBytes ? newItem.sizeBytes.toString() : null,
    };

    return NextResponse.json(serializedItem);
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
