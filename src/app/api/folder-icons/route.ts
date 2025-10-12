// src/app/api/folder-icons/route.ts
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

// ✅ GET all available folder icons
export async function GET() {
  try {
    const icons = await prisma.folderIcon.findMany({
      orderBy: { name: "asc" },
    });
    return NextResponse.json(icons);
  } catch (err: any) {
    console.error("GET /folder-icons error:", err);
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
