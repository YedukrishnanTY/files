"use client";

import { useState } from "react";
import TagTable from "./TagTable";
import FileTypeTable from "./FileTypeTable";
import TagDialog from "./TagDialog";
import FileTypeDialog from "./FileTypeDialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";

export default function SettingsView() {
  const [activeTab, setActiveTab] = useState("tags");

  const [isTagDialogOpen, setTagDialogOpen] = useState(false);
  const [isFileTypeDialogOpen, setFileTypeDialogOpen] = useState(false);

  // selected for edit
  const [selectedTag, setSelectedTag] = useState<any | null>(null);
  const [selectedFileType, setSelectedFileType] = useState<any | null>(null);

  // refreshKey
  const [refreshKey, setRefreshKey] = useState(0);

  return (
    <div className="p-6 space-y-6">
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList>
          <TabsTrigger value="tags">Tags</TabsTrigger>
          <TabsTrigger value="filetypes">File Types</TabsTrigger>
        </TabsList>

        {/* TAGS */}
        <TabsContent value="tags">
          <div className="flex justify-between mb-4">
            <h2 className="text-xl font-semibold">Tags</h2>
            <Button
              onClick={() => {
                setSelectedTag(null); // ensure clean form
                setTagDialogOpen(true);
              }}
            >
              + Add Tag
            </Button>
          </div>

          <TagTable
            refreshKey={refreshKey}
            onEdit={(tag) => {
              setSelectedTag(tag);
              setTagDialogOpen(true);
            }}
          />

          <TagDialog
            open={isTagDialogOpen}
            onOpenChange={(open) => {
              setTagDialogOpen(open);
              if (!open) setSelectedTag(null);
            }}
            tag={selectedTag}
            onSaved={() => setRefreshKey((k) => k + 1)}
          />
        </TabsContent>

        {/* FILETYPES */}
        <TabsContent value="filetypes">
          <div className="flex justify-between mb-4">
            <h2 className="text-xl font-semibold">File Types</h2>
            <Button
              onClick={() => {
                setSelectedFileType(null);
                setFileTypeDialogOpen(true);
              }}
            >
              + Add File Type
            </Button>
          </div>

          <FileTypeTable
            refreshKey={refreshKey}
            onEdit={(ft) => {
              setSelectedFileType(ft);
              setFileTypeDialogOpen(true);
            }}
          />

          <FileTypeDialog
            open={isFileTypeDialogOpen}
            onOpenChange={(open) => {
              setFileTypeDialogOpen(open);
              if (!open) setSelectedFileType(null);
            }}
            fileType={selectedFileType}
            onSaved={() => setRefreshKey((k) => k + 1)}
          />
        </TabsContent>
      </Tabs>
    </div>
  );
}
