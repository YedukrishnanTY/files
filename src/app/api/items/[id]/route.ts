// src/app/api/items/[id]/route.ts
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";

// ✅ GET single item (with tags + fileType)
export async function GET(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const item = await prisma.item.findUnique({
      where: { id },
      include: { tags: true, fileType: true },
    });

    if (!item) return NextResponse.json({ error: "Item not found" }, { status: 404 });
    
    // Convert BigInt to string for JSON serialization
    const serializedItem = {
      ...item,
      sizeBytes: item.sizeBytes ? item.sizeBytes.toString() : null,
    };
    
    return NextResponse.json(serializedItem);
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

// ✅ UPDATE item (rename, change tags, size, icon, etc.)
export async function PUT(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.email) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { id } = await context.params;
    const body = await req.json();
    const { name, sizeBytes, fileTypeId, folderIconUrl, tagIds } = body;

    const existing = await prisma.item.findUnique({ where: { id } });
    if (!existing) return NextResponse.json({ error: "Item not found" }, { status: 404 });

    const updated = await prisma.item.update({
      where: { id },
      data: {
        name,
        sizeBytes,
        fileTypeId: existing.type === "FILE" ? fileTypeId : null,
        folderIconUrl: existing.type === "FOLDER" ? folderIconUrl : null,
        tags: tagIds ? { set: tagIds.map((tid: string) => ({ id: tid })) } : undefined,
      },
      include: { tags: true, fileType: true },
    });

    // Convert BigInt to string for JSON serialization
    const serializedItem = {
      ...updated,
      sizeBytes: updated.sizeBytes ? updated.sizeBytes.toString() : null,
    };
    
    return NextResponse.json(serializedItem);
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

// ✅ DELETE item
export async function DELETE(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.email) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { id } = await context.params;
    const existing = await prisma.item.findUnique({ where: { id } });
    if (!existing) return NextResponse.json({ error: "Item not found" }, { status: 404 });

    await prisma.item.delete({ where: { id } });

    return NextResponse.json({ success: true });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
