// app/api/tags/route.ts
import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

// GET /api/tags
export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session?.user?.email) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const user = await prisma.user.findUnique({ where: { email: session.user.email } });
  if (!user) {
    return NextResponse.json({ error: "User not found" }, { status: 404 });
  }
  const tags = await prisma.tag.findMany({
    where: { userId: user.id },
    orderBy: { order: "asc" },
  });
  return NextResponse.json(tags);
}

// POST /api/tags
export async function POST(req: Request) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.email) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await req.json();
  const { name, color, pinned, iconUrl, iconKey } = body;

  if (!name) {
    return NextResponse.json({ error: "Name is required" }, { status: 400 });
  }

  try {
    const user = await prisma.user.findUnique({ where: { email: session.user.email } });
    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }
    const maxOrder = await prisma.tag.aggregate({
      _max: { order: true },
      where: { userId: user.id },
    });
    const newTag = await prisma.tag.create({
      data: {
        name,
        color,
        pinned: !!pinned,
        order: (maxOrder._max.order ?? 0) + 1,
        iconUrl: iconUrl || null,
        iconKey: iconKey || null,
        userId: user.id,
      },
    });
    return NextResponse.json(newTag);
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
