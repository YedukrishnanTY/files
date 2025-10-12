// src/components/modals/PropertiesModal.tsx
"use client";

import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Pencil } from "lucide-react";
import FileIcon from "@/components/file/FileIcons";

interface PropertiesModalProps {
  item: {
    id: string;
    name: string;
    type: "FILE" | "FOLDER";
    extension?: string;
    size?: number;
    icon?: string;
    tags?: string[];
    createdAt?: string | Date;
    modifiedAt?: string | Date;
  };
  onClose: () => void;
  onSave: (updated: any) => void;
}

export default function PropertiesModal({
  item,
  onClose,
  onSave,
}: PropertiesModalProps) {
  const [name, setName] = useState(item.name);
  const [extension, setExtension] = useState(item.extension || "");
  const [tags, setTags] = useState(item.tags || []);
  const [editingTags, setEditingTags] = useState(false);
  const [newTag, setNewTag] = useState("");

  const handleSave = () => {
    onSave({
      ...item,
      name,
      extension: item.type === "FILE" ? extension : undefined,
      tags,
    });
    onClose();
  };

  const addTag = () => {
    if (newTag.trim() && !tags.includes(newTag.trim())) {
      setTags([...tags, newTag.trim()]);
      setNewTag("");
    }
  };

  const removeTag = (tag: string) => {
    setTags(tags.filter((t) => t !== tag));
  };

  return (
    <Dialog open onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Properties</DialogTitle>
        </DialogHeader>

        <div className="space-y-6">
          {/* Icon + Basic Info */}
          <div className="flex items-center space-x-4">
            <FileIcon
              type={item.type === "FILE" ? "file" : "folder"}
              extension={item.extension}
              folderIcon={item.icon}
              className="w-12 h-12"
            />
            <div>
              <p className="font-medium">{item.type}</p>
              {item.size && (
                <p className="text-sm text-muted-foreground">
                  {(item.size / 1024 / 1024).toFixed(2)} MB
                </p>
              )}
            </div>
          </div>

          {/* Name */}
          <div>
            <Label>Name</Label>
            <Input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Enter name"
            />
          </div>

          {/* Extension (only for files) */}
          {item.type === "FILE" && (
            <div>
              <Label>Extension</Label>
              <Input
                value={extension}
                onChange={(e) => setExtension(e.target.value)}
                placeholder="e.g. jpg"
              />
            </div>
          )}

          {/* Tags */}
          <div>
            <Label className="flex items-center justify-between">
              Tags
              <Button
                size="icon"
                variant="ghost"
                onClick={() => setEditingTags(!editingTags)}
              >
                <Pencil className="w-4 h-4" />
              </Button>
            </Label>
            <div className="flex flex-wrap gap-2 mt-2">
              {tags.map((tag) => (
                <Badge
                  key={tag}
                  variant="secondary"
                  className="cursor-pointer"
                  onClick={() => editingTags && removeTag(tag)}
                >
                  {tag}
                </Badge>
              ))}
            </div>
            {editingTags && (
              <div className="flex gap-2 mt-2">
                <Input
                  value={newTag}
                  onChange={(e) => setNewTag(e.target.value)}
                  placeholder="Add tag"
                />
                <Button onClick={addTag}>Add</Button>
              </div>
            )}
          </div>

          {/* Dates (read-only) */}
          <div className="space-y-2 text-sm text-muted-foreground">
            {item.createdAt && (
              <p>
                <span className="font-medium">Created:</span>{" "}
                {new Date(item.createdAt).toLocaleString()}
              </p>
            )}
            {item.modifiedAt && (
              <p>
                <span className="font-medium">Modified:</span>{" "}
                {new Date(item.modifiedAt).toLocaleString()}
              </p>
            )}
          </div>
        </div>

        <DialogFooter>
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button onClick={handleSave}>Save</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
