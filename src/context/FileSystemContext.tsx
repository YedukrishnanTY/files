"use client";

import { createContext, useContext, useState, ReactNode, useEffect } from "react";
import { useNavigation } from "./NavigationContext";

// Define types for file system
export type ItemType = "FILE" | "FOLDER";

export interface FileItem {
  id: string;
  name: string;
  type: ItemType;
  parentId: string | null;
  size?: string; // just for dummy files
  sizeBytes?: string; // Changed from number to string to handle BigInt serialization
  folderIconUrl?: string;
  tags?: Array<{ id: string; name: string; color: string }>;
  fileType?: { id: string; name: string; extension: string };
}

type FileItemDetails = {
  id: string | null;
  name: string;
};


// Context shape
interface FileSystemContextProps {
  items: FileItem[];
  parentItems: FileItem[];
  pathHistory: FileItemDetails[][];
  setPathHistory: React.Dispatch<React.SetStateAction<FileItemDetails[][]>>;
  currentFolder: string | null;
  getChildren: (parentId: string | null) => FileItem[];
  navigateTo: (id: string | null) => void;
  createFolder: (data: {
    name: string;
    sizeBytes: number;
    tags: string[];
    folderIconUrl: string;
  }) => Promise<FileItem>;
  refreshItems: () => Promise<void>;
}

const FileSystemContext = createContext<FileSystemContextProps | undefined>(undefined);

export function FileSystemProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<FileItem[]>([]);
  const [parentItems, setParentItems] = useState<FileItem[]>([]);
  const [pathHistory, setPathHistory] = useState<FileItemDetails[][]>([]);
  const { currentFolder, navigateTo: navNavigateTo, refreshKey, refresh: navRefresh } = useNavigation();

  // Fetch items from API
  const fetchItems = async (parentId: string | null = null) => {
    try {
      const url = parentId ? `/api/items?parentId=${parentId}` : '/api/items';
      const response = await fetch(url, {
        credentials: 'include',
      });
      if (response.ok) {
        const data = await response.json();
        setParentItems(prev => [...prev, ...data]);
        return data;
      }
      return [];
    } catch (error) {
      console.error('Failed to fetch items:', error);
      return [];
    }
  };

  // Refresh items when refreshKey changes
  useEffect(() => {
    const loadItems = async () => {
      const data = await fetchItems(currentFolder);
      setItems(data);
    };
    loadItems();
  }, [refreshKey, currentFolder]);

  // Get files/folders under a parent
  const getChildren = (parentId: string | null) => {
    return items.filter((item) => item.parentId === parentId);
  };

  const calculatePath = (folderId: string | null): FileItemDetails[] => {
    if (!folderId) return [];
    const path: FileItemDetails[] = [];
    let current = parentItems.find((i) => i.id === folderId);
    while (current) {
      path.unshift({ id: current.id, name: current.name });
      current = parentItems.find((i) => i.id === current?.parentId);
    }
    return path;
  };

  useEffect(() => {
    const newPath = calculatePath(currentFolder);
    setPathHistory(prevHistory => {
      const lastPath = prevHistory[prevHistory.length - 1];
      if (lastPath && lastPath[lastPath.length - 1]?.id === newPath[newPath.length - 1]?.id) {
        return prevHistory;
      }
      return [...prevHistory, newPath];
    });
  }, [currentFolder, parentItems]);

  // Use navigation context's navigateTo
  const navigateTo = navNavigateTo;

  // Create folder function
  const createFolder = async (data: {
    name: string;
    sizeBytes: number;
    tags: string[];
    folderIconUrl: string;
  }): Promise<FileItem> => {
    try {
      console.log('Creating folder with data:', {
        type: 'FOLDER',
        name: data.name,
        sizeBytes: data.sizeBytes,
        parentId: currentFolder,
        tagIds: data.tags,
        folderIconUrl: data.folderIconUrl,
      });

      const response = await fetch('/api/items', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
        body: JSON.stringify({
          type: 'FOLDER',
          name: data.name,
          sizeBytes: data.sizeBytes,
          parentId: currentFolder,
          tagIds: data.tags,
          folderIconUrl: data.folderIconUrl,
        }),
      });

      console.log('API response status:', response.status);
      console.log('API response headers:', response.headers);

      if (!response.ok) {
        const errorText = await response.text();
        console.error('API error response:', errorText);
        throw new Error(`Failed to create folder: ${response.status} ${response.statusText} - ${errorText}`);
      }

      const newFolder = await response.json();
      console.log('Created folder:', newFolder);
      // Refresh items to include the new folder
      const updatedItems = await fetchItems(currentFolder);
      setItems(updatedItems);
      // Trigger navigation refresh to ensure UI updates
      navRefresh();
      return newFolder;
    } catch (error) {
      console.error('Failed to create folder:', error);
      throw error;
    }
  };

  // Refresh items function
  const refreshItems = async () => {
    const data = await fetchItems(currentFolder);
    setItems(data);
  };

  return (
    <FileSystemContext.Provider value={{
      items,
      currentFolder,
      getChildren,
      navigateTo,
      createFolder,
      refreshItems, parentItems,
      pathHistory,
      setPathHistory,
    }}>
      {children}
    </FileSystemContext.Provider>
  );
}

// Hook for usage
export function useFileSystem() {
  const ctx = useContext(FileSystemContext);
  if (!ctx) throw new Error("useFileSystem must be used within FileSystemProvider");
  return ctx;
}
