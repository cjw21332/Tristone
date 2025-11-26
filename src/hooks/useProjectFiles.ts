import { useState, useEffect } from 'react';

interface FileItem {
  _id: string;
  project_id: string;
  type: 'file' | 'folder' | 'progress_entry';
  name: string;
  parent_id: string | null;
  created_at: string;
  updated_at: string;
  file_type?: string;
  size?: number;
  storage_path?: string;
  progress_title?: string;
  progress_date?: string;
  description?: string;
  photo_metadata?: Array<{
    original_name: string;
    file_type: string;
    size: number;
    storage_path: string;
    uploaded_at: string;
  }>;
}

interface UseProjectFilesReturn {
  files: FileItem[];
  folders: FileItem[];
  progressEntries: FileItem[];
  allItems: FileItem[];
  isLoading: boolean;
  error: string | null;
  refetch: () => void;
}

export default function useProjectFiles(projectId: string): UseProjectFilesReturn {
  const [allItems, setAllItems] = useState<FileItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchFiles = async () => {
    if (!projectId) {
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      const response = await fetch(
        `http://localhost:5000/api/projects/${projectId}/files-and-progress`
      );

      if (!response.ok) {
        throw new Error(`Failed to fetch project files: ${response.status}`);
      }

      const data = await response.json();

      if (data.success && Array.isArray(data.items)) {
        setAllItems(data.items);
      } else {
        throw new Error('Invalid response format');
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to fetch project files';
      setError(errorMessage);
      console.error('Error fetching project files:', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchFiles();
  }, [projectId]);

  const files = allItems.filter(item => item.type === 'file');
  const folders = allItems.filter(item => item.type === 'folder');
  const progressEntries = allItems.filter(item => item.type === 'progress_entry');

  return {
    files,
    folders,
    progressEntries,
    allItems,
    isLoading,
    error,
    refetch: fetchFiles
  };
}
