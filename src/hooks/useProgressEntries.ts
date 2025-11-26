import { useState, useEffect } from 'react';

interface ProgressEntry {
  _id: string;
  project_id: string;
  type: 'progress_entry';
  name: string;
  progress_title: string;
  progress_date: string;
  description: string;
  photo_metadata: Array<{
    original_name: string;
    file_type: string;
    size: number;
    storage_path: string;
    uploaded_at: string;
  }>;
  parent_id: null;
  created_at: string;
  updated_at: string;
}

interface UseProgressEntriesReturn {
  entries: ProgressEntry[];
  isLoading: boolean;
  error: string | null;
  refetch: () => void;
}

export default function useProgressEntries(projectId: string): UseProgressEntriesReturn {
  const [entries, setEntries] = useState<ProgressEntry[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchEntries = async () => {
    if (!projectId) {
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      const response = await fetch(
        `http://localhost:5000/api/projects/${projectId}/files-and-progress?type=progress_entry`
      );

      if (!response.ok) {
        throw new Error(`Failed to fetch progress entries: ${response.status}`);
      }

      const data = await response.json();

      if (data.success && Array.isArray(data.items)) {
        setEntries(data.items);
      } else {
        throw new Error('Invalid response format');
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to fetch progress entries';
      setError(errorMessage);
      console.error('Error fetching progress entries:', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchEntries();
  }, [projectId]);

  return {
    entries,
    isLoading,
    error,
    refetch: fetchEntries
  };
}
