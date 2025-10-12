// src/components/modals/ModalManager.tsx
"use client";

import { useState } from "react";
import NewFolderModal from "./NewFolderModal";
import NewFileModal from "./NewFileModal";
import NewBatchModal from "./NewBatchModal";
import PropertiesModal from "./PropertiesModal";
import { useFileSystem } from "@/context/FileSystemContext";

export type ModalType =
  | { type: "new-folder" }
  | { type: "new-file" }
  | { type: "new-batch" }
  | { type: "properties"; itemId: string };

interface ModalManagerProps {
  activeModal: ModalType | null;
  onClose: () => void;
}

export default function ModalManager({
  activeModal,
  onClose,
}: ModalManagerProps) {
  const { items } = useFileSystem();

  if (!activeModal) return null;

  switch (activeModal.type) {
    case "new-folder":
      return <NewFolderModal onClose={onClose} />;

    case "new-file":
      return <NewFileModal onClose={onClose} />;

    case "new-batch":
      return <NewBatchModal onClose={onClose} />;

    case "properties": {
      const currentItem = items.find((i) => i.id === activeModal.itemId);

      if (!currentItem) return null;

      // 🔹 Normalize into PropertiesModalProps.item shape
      const normalizedItem = {
        id: currentItem.id,
        name: currentItem.name,
        type: currentItem.type as "FILE" | "FOLDER",
        extension:
          currentItem.type === "FILE" && currentItem.name.includes(".")
            ? currentItem.name.split(".").pop()
            : undefined,
        size:
          typeof (currentItem as any).size === "string"
            ? Number((currentItem as any).size)
            : (currentItem as any).size ?? undefined,
        icon: (currentItem as any).icon ?? undefined,
        tags: (currentItem as any).tags ?? [],
        createdAt: (currentItem as any).createdAt ?? new Date(),
        modifiedAt: (currentItem as any).modifiedAt ?? new Date(),
      };

      return (
        <PropertiesModal
          item={normalizedItem}
          onClose={onClose}
          onSave={(updated) => {
            console.log("🔹 Save properties:", updated);
            onClose();
          }}
        />
      );
    }
    default:
      return null;
  }
}
