// app/api/filetypes/route.ts
import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

// GET /api/filetypes
export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session?.user?.email) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const user = await prisma.user.findUnique({ where: { email: session.user.email } });
    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }
    const fileTypes = await prisma.fileType.findMany({
      where: { userId: user.id },
      orderBy: { extension: "asc" },
    });
    return NextResponse.json(fileTypes);
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

// POST /api/filetypes
export async function POST(req: Request) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.email) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await req.json();
  const { extension, mimeType, iconUrl, iconKey } = body;

  if (!extension || !iconUrl || !iconKey) {
    return NextResponse.json(
      { error: "extension, iconUrl and iconKey are required" },
      { status: 400 }
    );
  }

  try {
    const user = await prisma.user.findUnique({ where: { email: session.user.email } });
    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }
    const newFileType = await prisma.fileType.create({
      data: { extension, mimeType, iconUrl, iconKey, userId: user.id },
    });
    return NextResponse.json(newFileType);
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
