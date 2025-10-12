// src/components/modals/NewFileModal.tsx
"use client";

import { useState, useEffect } from "react";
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

interface NewFileModalProps {
  onClose: () => void;
}

export default function NewFileModal({ onClose }: NewFileModalProps) {
  const [name, setName] = useState("");
  const [extension, setExtension] = useState("");
  const [size, setSize] = useState("");
  const [unit, setUnit] = useState("MB");

  // 🔹 Mock extensions (later we fetch from DB `filetype` table)
  const [extensions, setExtensions] = useState<string[]>([]);

  useEffect(() => {
    setExtensions(["txt", "docx", "xlsx", "pdf", "jpg", "png", "js", "ts"]);
  }, []);

  const convertToBytes = (value: number, unit: string) => {
    switch (unit) {
      case "GB":
        return value * 1024 * 1024 * 1024;
      case "TB":
        return value * 1024 * 1024 * 1024 * 1024;
      default:
        return value * 1024 * 1024; // MB
    }
  };

  const handleCreate = () => {
    const sizeBytes = convertToBytes(Number(size), unit);
    console.log("📄 Creating file:", { name, extension, sizeBytes });
    onClose();
  };

  return (
    <Dialog open onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Create New File</DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          {/* File Name */}
          <div className="space-y-2">
            <Label>File Name</Label>
            <Input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Enter file name"
            />
          </div>

          {/* Extension */}
          <div className="space-y-2">
            <Label>Extension</Label>
            <Select value={extension} onValueChange={setExtension}>
              <SelectTrigger>
                <SelectValue placeholder="Select extension" />
              </SelectTrigger>
              <SelectContent>
                {extensions.map((ext) => (
                  <SelectItem key={ext} value={ext}>
                    .{ext}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* File Size */}
          <div className="space-y-2">
            <Label>Size</Label>
            <div className="flex gap-2">
              <Input
                type="number"
                value={size}
                onChange={(e) => setSize(e.target.value)}
                placeholder="e.g. 500"
              />
              <Select value={unit} onValueChange={setUnit}>
                <SelectTrigger className="w-24">
                  <SelectValue placeholder="Unit" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="MB">MB</SelectItem>
                  <SelectItem value="GB">GB</SelectItem>
                  <SelectItem value="TB">TB</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </div>

        <DialogFooter>
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button
            onClick={handleCreate}
            disabled={!name || !extension || !size}
          >
            Create
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
