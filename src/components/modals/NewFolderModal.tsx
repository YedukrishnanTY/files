"use client";

import { useState, useEffect } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogDescription,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { useFileSystem } from "@/context/FileSystemContext";

interface Tag {
  id: string;
  name: string;
  color: string;
}

interface FolderIcon {
  id: string;
  name: string;
  url: string;
}

interface NewFolderModalProps {
  onClose: () => void;
}

export default function NewFolderModal({ onClose }: NewFolderModalProps) {
  const { createFolder, navigateTo } = useFileSystem();
  const [name, setName] = useState("");
  const [size, setSize] = useState("");
  const [sizeUnit, setSizeUnit] = useState<"KB" | "MB" | "GB" | "TB">("MB");
  const [tags, setTags] = useState<string[]>([]);
  const [icon, setIcon] = useState<string>("");

  const [allTags, setAllTags] = useState<Tag[]>([]);
  const [folderIcons, setFolderIcons] = useState<FolderIcon[]>([]);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const tagsRes = await fetch("/api/tags");
        const iconsRes = await fetch("/api/folder-icons");
        if (tagsRes.ok) setAllTags(await tagsRes.json());
        if (iconsRes.ok) setFolderIcons(await iconsRes.json());
      } catch (err) {
        console.error("Failed to load tags/icons", err);
      }
    };
    fetchData();
  }, []);

  const convertToBytes = (val: number, unit: string) => {
    switch (unit) {
      case "KB": return val * 1024;
      case "MB": return val * 1024 * 1024;
      case "GB": return val * 1024 * 1024 * 1024;
      case "TB": return val * 1024 * 1024 * 1024 * 1024;
      default: return val;
    }
  };

  const handleCreate = async () => {
    try {
      const newFolder = await createFolder({
        name,
        sizeBytes: convertToBytes(Number(size), sizeUnit),
        tags,
        folderIconUrl: icon,
      });
      navigateTo(newFolder.id); // ✅ open folder immediately
      onClose();
    } catch (err) {
      console.error("Create folder failed", err);
    }
  };

  return (
    <Dialog open onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="text-lg font-semibold">Create New Folder</DialogTitle>
          <DialogDescription>Fill in details to create a new folder.</DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-2">
          {/* Name */}
          <div className="space-y-2">
            <Label>Folder Name</Label>
            <Input value={name} onChange={(e) => setName(e.target.value)} placeholder="Enter folder name" />
          </div>

          {/* Size */}
          <div className="space-y-2">
            <Label>Size</Label>
            <div className="flex gap-2">
              <Input type="number" value={size} onChange={(e) => setSize(e.target.value)} placeholder="e.g. 500" />
              <Select value={sizeUnit} onValueChange={(val) => setSizeUnit(val as any)}>
                <SelectTrigger className="w-24"><SelectValue placeholder="Unit" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="KB">KB</SelectItem>
                  <SelectItem value="MB">MB</SelectItem>
                  <SelectItem value="GB">GB</SelectItem>
                  <SelectItem value="TB">TB</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Tags */}
          <div className="space-y-2">
            <Label>Tags</Label>
            <div className="flex flex-wrap gap-2">
              {allTags.map((tag) => {
                const isSelected = tags.includes(tag.id);
                return (
                  <Badge
                    key={tag.id}
                    style={{ backgroundColor: tag.color, opacity: isSelected ? 1 : 0.4 }}
                    className="cursor-pointer text-white"
                    onClick={() =>
                      setTags((prev) =>
                        prev.includes(tag.id) ? prev.filter((t) => t !== tag.id) : [...prev, tag.id]
                      )
                    }
                  >
                    ● {tag.name}
                  </Badge>
                );
              })}
            </div>
          </div>

          {/* Icon */}
          <div className="space-y-2">
            <Label>Folder Icon</Label>
            <Select value={icon} onValueChange={setIcon}>
              <SelectTrigger className="w-full"><SelectValue placeholder="Select an icon" /></SelectTrigger>
              <SelectContent>
                {folderIcons.map((fi) => (
                  <SelectItem key={fi.id} value={fi.url}>
                    <div className="flex items-center gap-2">
                      <img src={fi.url} alt={fi.name} className="w-5 h-5 object-contain" />
                      {fi.name}
                    </div>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        <DialogFooter className="pt-2">
          <Button variant="secondary" onClick={onClose}>Cancel</Button>
          <Button onClick={handleCreate}>Create</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
