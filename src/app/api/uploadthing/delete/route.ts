import { NextResponse } from "next/server";
import { UTApi } from "uploadthing/server";

const utapi = new UTApi();

export async function POST(req: Request) {
  try {
    const { key } = await req.json();

    if (!key) {
      return NextResponse.json({ error: "No file key provided" }, { status: 400 });
    }

    await utapi.deleteFiles(key);

    return NextResponse.json({ success: true });
  } catch (err) {
    console.error("POST /uploadthing/delete error:", err);
    return NextResponse.json({ error: "Failed to delete file" }, { status: 500 });
  }
}
