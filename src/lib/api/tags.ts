// lib/api/tags.ts
import { Tag } from "@prisma/client";

const BASE_URL = "/api/tags";

// Get all tags
export async function getTags(): Promise<Tag[]> {
  const res = await fetch(BASE_URL, { cache: "no-store" });
  if (!res.ok) throw new Error("Failed to fetch tags");
  return res.json();
}

// Create tag
export async function createTag(data: Omit<Tag, "id" | "createdAt" | "updatedAt">): Promise<Tag> {
  const res = await fetch(BASE_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  if (!res.ok) throw new Error("Failed to create tag");
  return res.json();
}

// Update tag
export async function updateTag(id: string, data: Partial<Omit<Tag, "id">>): Promise<Tag> {
  const res = await fetch(`${BASE_URL}/${id}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  if (!res.ok) throw new Error("Failed to update tag");
  return res.json();
}

// Delete tag
export async function deleteTag(id: string): Promise<{ success: boolean }> {
  const res = await fetch(`${BASE_URL}/${id}`, {
    method: "DELETE",
  });
  if (!res.ok) throw new Error("Failed to delete tag");
  return res.json();
}
