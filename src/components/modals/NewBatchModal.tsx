// src/components/modals/NewBatchModal.tsx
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
import { Textarea } from "@/components/ui/textarea";

interface NewBatchModalProps {
  onClose: () => void;
}

export default function NewBatchModal({ onClose }: NewBatchModalProps) {
  const [name, setName] = useState("");
  const [commands, setCommands] = useState("");

  const handleCreate = () => {
    console.log("⚡ Creating batch script:", { name, commands });
    onClose();
  };

  return (
    <Dialog open onOpenChange={onClose}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Create New Batch Script</DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          <div>
            <Label>Script Name</Label>
            <Input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Enter script name"
            />
          </div>

          <div>
            <Label>Commands</Label>
            <Textarea
              value={commands}
              onChange={(e) => setCommands(e.target.value)}
              placeholder="Enter batch commands (one per line)"
              rows={6}
            />
          </div>
        </div>

        <DialogFooter>
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button onClick={handleCreate} disabled={!name || !commands.trim()}>
            Create
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
