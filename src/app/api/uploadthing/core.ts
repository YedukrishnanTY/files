// src/app/api/uploadthing/core.ts
import { createUploadthing, type FileRouter } from "uploadthing/next";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";

const f = createUploadthing();

const authMiddleware = async () => {
  const session = await getServerSession(authOptions);
  if (!session?.user?.email) {
    throw new Error("Unauthorized");
  }
  return { userId: session.user.email };
};

export const ourFileRouter = {
  iconUploader: f({
    // Only allow PNG and SVG files, up to 1MB
    "image/png": { maxFileSize: "1MB" },
    "image/svg+xml": { maxFileSize: "1MB" },
  })
    .middleware(authMiddleware)
    .onUploadComplete(({ file, metadata }) => {
      return {
        uploadedBy: metadata.userId,
        url: file.ufsUrl,
        key: file.key,
      };
    }),
} satisfies FileRouter;

export type OurFileRouter = typeof ourFileRouter;
