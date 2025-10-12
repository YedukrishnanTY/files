// lib/api/filetypes.ts
import { FileType } from "@prisma/client";

const BASE_URL = "/api/filetypes";

// Get all filetypes
export async function getFileTypes(): Promise<FileType[]> {
  const res = await fetch(BASE_URL, { cache: "no-store" });
  if (!res.ok) throw new Error("Failed to fetch file types");
  return res.json();
}

// Create filetype
export async function createFileType(
  data: Omit<FileType, "id" | "createdAt" | "updatedAt">
): Promise<FileType> {
  const res = await fetch(BASE_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  if (!res.ok) throw new Error("Failed to create file type");
  return res.json();
}

// Update filetype
export async function updateFileType(
  id: string,
  data: Partial<Omit<FileType, "id">>
): Promise<FileType> {
  const res = await fetch(`${BASE_URL}/${id}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  if (!res.ok) throw new Error("Failed to update file type");
  return res.json();
}

// Delete filetype
export async function deleteFileType(id: string): Promise<{ success: boolean }> {
  const res = await fetch(`${BASE_URL}/${id}`, {
    method: "DELETE",
  });
  if (!res.ok) throw new Error("Failed to delete file type");
  return res.json();
}
