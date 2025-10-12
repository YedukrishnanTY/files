import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { UTApi } from "uploadthing/server";

const utapi = new UTApi();

// 🟢 UPDATE filetype (delete old icon if replaced)
export async function PUT(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params; // ✅ await params
    const { extension, iconUrl, iconKey, mimeType } = await req.json();

    const existing = await prisma.fileType.findUnique({
      where: { id },
    });

    if (!existing) {
      return NextResponse.json({ error: "FileType not found" }, { status: 404 });
    }

    // If user uploaded a new icon, delete the old one from UploadThing
    if (iconKey && existing.iconKey && existing.iconKey !== iconKey) {
      try {
        await utapi.deleteFiles(existing.iconKey);
      } catch (err) {
        console.error("UploadThing delete (old icon) failed:", err);
      }
    }

    const updated = await prisma.fileType.update({
      where: { id },
      data: { extension, iconUrl, iconKey, mimeType },
    });

    return NextResponse.json(updated);
  } catch (err) {
    console.error("PUT /filetypes error:", err);
    return NextResponse.json({ error: "Failed to update FileType" }, { status: 500 });
  }
}

// 🔴 DELETE filetype (and delete its icon from UploadThing)
export async function DELETE(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params; // ✅ await params

    const existing = await prisma.fileType.findUnique({
      where: { id },
    });

    if (!existing) {
      return NextResponse.json({ error: "FileType not found" }, { status: 404 });
    }

    // Delete associated icon from UploadThing if exists
    if (existing.iconKey) {
      try {
        await utapi.deleteFiles(existing.iconKey);
      } catch (err) {
        console.error("UploadThing delete (icon) failed:", err);
      }
    }

    await prisma.fileType.delete({
      where: { id },
    });

    return NextResponse.json({ success: true });
  } catch (err) {
    console.error("DELETE /filetypes error:", err);
    return NextResponse.json({ error: "Failed to delete FileType" }, { status: 500 });
  }
}
