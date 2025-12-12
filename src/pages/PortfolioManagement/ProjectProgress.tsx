import { useState, useEffect, useRef } from 'react';
import { useNavigate, useLocation, useParams } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, MoreVertical, Edit2, Trash2, ArrowLeft, Folder, FileText, Image as ImageIcon, Upload, X, ChevronDown } from 'lucide-react';
import Sidebar from '../../components/Layout/Sidebar';
import AddEntryModal from '../../components/PortfolioManagement/ProjectProgress/AddEntryModal';
import RenameModal from '../../components/PortfolioManagement/ProjectProgress/RenameModal';
import { API_BASE_URL } from '../../utils/apiConfig';

interface ProgressReport {
  id: string;
  name: string;
  dateModified: string;
  title?: string;
  description?: string;
  photos?: string[];
}

interface ProjectData {
  id: string;
  title: string;
  clientName: string;
  description: string;
  startDate: string;
  deadline: string;
  location: string;
  status: string;
}

interface FileItem {
  id: string;
  name: string;
  type: 'file' | 'folder';
  dateModified: string;
  fileType?: string;
}

export default function ProjectProgress() {
  const navigate = useNavigate();
  const location = useLocation();
  const { projectId } = useParams<{ projectId: string }>();
  const project = location.state?.project as ProjectData;

  // State variables for API data fetching
  const [projectData, setProjectData] = useState<ProjectData | null>(null);
  const [progressEntries, setProgressEntries] = useState<ProgressReport[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [activeTab, setActiveTab] = useState<'OVERVIEW' | 'FILES'>('OVERVIEW');
  const [openActionMenu, setOpenActionMenu] = useState<string | null>(null);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isRenameModalOpen, setIsRenameModalOpen] = useState(false);
  const [selectedReportId, setSelectedReportId] = useState<string | null>(null);
  const [selectedFileId, setSelectedFileId] = useState<string | null>(null);
  const [isAddFolderModalOpen, setIsAddFolderModalOpen] = useState(false);
  const [newFolderName, setNewFolderName] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [currentFolderId, setCurrentFolderId] = useState<string | null>(null);
  const [folderBreadcrumb, setFolderBreadcrumb] = useState<Array<{ id: string | null; name: string }>>([
    { id: null, name: 'Root' }
  ]);

  const [progressReports, setProgressReports] = useState<ProgressReport[]>([]);
  const [isLoadingReports, setIsLoadingReports] = useState(false);
  const [reportError, setReportError] = useState<string | null>(null);

  const [isStatusEditModalOpen, setIsStatusEditModalOpen] = useState(false);
  const [currentProjectStatus, setCurrentProjectStatus] = useState<string>(project?.status || 'Ongoing');
  const [selectedStatus, setSelectedStatus] = useState<string>(project?.status || 'Ongoing');
  const [isUpdatingStatus, setIsUpdatingStatus] = useState(false);

  const [files, setFiles] = useState<FileItem[]>([
    { id: '1', name: 'Agreements', type: 'folder', dateModified: '1 October 2025' },
    { id: '2', name: 'Construction Site Photo', type: 'folder', dateModified: '3 October 2025' },
    { id: '3', name: 'Contract.pdf', type: 'file', dateModified: '6 October 2025', fileType: 'pdf' },
    { id: '4', name: 'Site.png', type: 'file', dateModified: '6 October 2025', fileType: 'png' },
  ]);

  // Fetch progress reports from backend
  useEffect(() => {
    if (!projectId) return;

    const fetchProgressReports = async () => {
      setIsLoadingReports(true);
      setReportError(null);
      try {
        const response = await fetch(
          `${API_BASE_URL}/api/projects/${projectId}/files-and-progress?type=progress_entry`
        );
        
        if (!response.ok) {
          throw new Error(`Failed to fetch progress reports: ${response.status}`);
        }

        const data = await response.json();

        if (data.success && Array.isArray(data.items)) {
          // Transform backend data to match frontend format
          const reports: ProgressReport[] = data.items.map((item: any) => ({
            id: item._id,
            name: item.progress_title || item.name,
            dateModified: item.updated_at 
              ? new Date(item.updated_at).toLocaleDateString('en-US', {
                  day: 'numeric',
                  month: 'long',
                  year: 'numeric'
                })
              : new Date().toLocaleDateString('en-US', {
                  day: 'numeric',
                  month: 'long',
                  year: 'numeric'
                }),
            title: item.progress_title || item.name,
            description: item.description,
            photos: item.photo_metadata?.map((p: any) => p.storage_path) || []
          }));
          setProgressReports(reports);
        }
      } catch (err) {
        const errorMessage = err instanceof Error ? err.message : 'Failed to fetch progress reports';
        setReportError(errorMessage);
        console.error('Error fetching progress reports:', err);
        // Keep empty array if fetch fails
        setProgressReports([]);
      } finally {
        setIsLoadingReports(false);
      }
    };

    fetchProgressReports();
  }, [projectId]);

  // Fetch files and folders from backend
  useEffect(() => {
    if (!projectId) return;

    const fetchFiles = async () => {
      try {
        // Filter by parent_id to get only items in current folder
        const parentIdParam = currentFolderId ? `&parent_id=${currentFolderId}` : '&parent_id=root';
        const response = await fetch(
          `${API_BASE_URL}/api/projects/${projectId}/files-and-progress?type=file&type=folder${parentIdParam}`
        );
        
        if (!response.ok) {
          throw new Error(`Failed to fetch files: ${response.status}`);
        }

        const data = await response.json();

        if (data.success && Array.isArray(data.items)) {
          // Transform backend data to match frontend format
          const filesList: FileItem[] = data.items
            .filter((item: any) => item.type === 'file' || item.type === 'folder')
            .map((item: any) => ({
              id: item._id,
              name: item.name,
              type: item.type,
              dateModified: item.updated_at 
                ? new Date(item.updated_at).toLocaleDateString('en-US', {
                    day: 'numeric',
                    month: 'long',
                    year: 'numeric'
                  })
                : new Date().toLocaleDateString('en-US', {
                    day: 'numeric',
                    month: 'long',
                    year: 'numeric'
                  }),
              fileType: item.file_type?.split('/').pop() || item.name?.split('.').pop()?.toLowerCase()
            }));
          setFiles(filesList);
        }
      } catch (err) {
        console.error('Error fetching files:', err);
        // Keep empty array if fetch fails
        setFiles([]);
      }
    };

    fetchFiles();
  }, [projectId, currentFolderId]);

  useEffect(() => {
    const handleClickOutside = () => {
      if (openActionMenu) {
        setOpenActionMenu(null);
      }
    };

    if (openActionMenu) {
      document.addEventListener('click', handleClickOutside);
      return () => document.removeEventListener('click', handleClickOutside);
    }
  }, [openActionMenu]);

  if (!project) {
    navigate('/portfolio-management');
    return null;
  }

  // Initialize current project status when project changes
  useEffect(() => {
    if (project?.status) {
      setCurrentProjectStatus(project.status);
      setSelectedStatus(project.status);
    }
  }, [project?.status, project?.id]);

  const handleAddEntry = () => {
    setIsAddModalOpen(true);
  };

  const handleAddModalSubmit = async (title: string, date: string, description: string, photos: string[]) => {
    if (!projectId) return;

    try {
      // Convert base64 photos to FormData
      const formData = new FormData();
      formData.append('progress_title', title);
      formData.append('progress_date', date);
      formData.append('description', description);

      // Convert base64 data URLs to blobs and append to FormData
      for (let i = 0; i < photos.length; i++) {
        const base64Data = photos[i];
        
        // Convert base64 to blob
        const byteString = atob(base64Data.split(',')[1]);
        const ab = new ArrayBuffer(byteString.length);
        const view = new Uint8Array(ab);
        for (let j = 0; j < byteString.length; j++) {
          view[j] = byteString.charCodeAt(j);
        }
        const blob = new Blob([ab], { type: 'image/jpeg' });
        
        formData.append('photos', blob, `photo_${i + 1}.jpg`);
      }

      const response = await fetch(
        `${API_BASE_URL}/api/projects/${projectId}/progress-entries`,
        {
          method: 'POST',
          body: formData
        }
      );

      if (!response.ok) {
        throw new Error(`Failed to create progress entry: ${response.status}`);
      }

      const data = await response.json();
      
      if (data.success) {
        // Add the new report to the list
        const newReport: ProgressReport = {
          id: data.entry_id || String(Date.now()),
          name: title,
          dateModified: new Date(date).toLocaleDateString('en-US', {
            day: 'numeric',
            month: 'long',
            year: 'numeric'
          }),
          title,
          description,
          photos
        };
        setProgressReports(prev => [newReport, ...prev]);
        setIsAddModalOpen(false);
      } else {
        throw new Error(data.message || 'Failed to create progress entry');
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to create progress entry';
      alert(`Error: ${errorMessage}`);
      console.error('Error creating progress entry:', err);
    }
  };

  const handleRename = (reportId: string) => {
    setSelectedReportId(reportId);
    setOpenActionMenu(null);
    setIsRenameModalOpen(true);
  };

  const handleRenameSubmit = async (newName: string) => {
    if (!selectedReportId || !projectId) return;

    try {
      const response = await fetch(
        `${API_BASE_URL}/api/projects/${projectId}/items/${selectedReportId}`,
        {
          method: 'PATCH',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            name: newName
          })
        }
      );

      if (!response.ok) {
        throw new Error(`Failed to rename item: ${response.status}`);
      }

      const data = await response.json();
      
      if (data.success) {
        setProgressReports(prev =>
          prev.map(report =>
            report.id === selectedReportId
              ? { ...report, name: newName, title: newName }
              : report
          )
        );
        setIsRenameModalOpen(false);
        setSelectedReportId(null);
      } else {
        throw new Error(data.message || 'Failed to rename item');
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to rename item';
      alert(`Error: ${errorMessage}`);
      console.error('Error renaming item:', err);
    }
  };

  const handleDelete = async (reportId: string) => {
    if (!projectId) return;

    try {
      const response = await fetch(
        `${API_BASE_URL}/api/projects/${projectId}/items/${reportId}`,
        {
          method: 'DELETE',
          headers: {
            'Content-Type': 'application/json'
          }
        }
      );

      if (!response.ok) {
        throw new Error(`Failed to delete item: ${response.status}`);
      }

      const data = await response.json();
      
      if (data.success) {
        setProgressReports(prev => prev.filter(report => report.id !== reportId));
        setOpenActionMenu(null);
      } else {
        throw new Error(data.message || 'Failed to delete item');
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to delete item';
      alert(`Error: ${errorMessage}`);
      console.error('Error deleting item:', err);
    }
  };

  const handleUpdateStatus = async () => {
    if (!project || !projectId) return;

    setIsUpdatingStatus(true);
    try {
      const response = await fetch(
        `${API_BASE_URL}/api/projects/${projectId}/status`,
        {
          method: 'PATCH',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            status: selectedStatus
          })
        }
      );

      if (!response.ok) {
        throw new Error(`Failed to update status: ${response.status}`);
      }

      const data = await response.json();
      
      if (data.success) {
        // Update the project status in state
        setCurrentProjectStatus(selectedStatus);
        project.status = selectedStatus;
        setIsStatusEditModalOpen(false);
        alert('Project status updated successfully!');
      } else {
        throw new Error(data.message || 'Failed to update status');
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to update status';
      alert(`Error: ${errorMessage}`);
      console.error('Error updating status:', err);
    } finally {
      setIsUpdatingStatus(false);
    }
  };

  const handleReportClick = (report: ProgressReport) => {
    navigate(`/progress-entry/${report.id}`, {
      state: {
        entry: {
          id: report.id,
          projectName: project.title,
          projectId: projectId,
          progressTitle: report.name,
          date: new Date(report.dateModified).toISOString().split('T')[0],
          description: report.description || 'Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisl ut aliquip ex ea commodo consequat.',
          images: report.photos?.map((photo, index) => ({
            id: String(index + 1),
            name: `photo_${index + 1}.jpg`,
            url: `/api/projects/${projectId}/progress-entries/${report.id}/photos/${index}`
          })) || [
            { id: '1', name: 'Progress.png', url: '' },
            { id: '2', name: 'Progress.png', url: '' }
          ]
        }
      }
    });
  };

  const handleAddFolder = () => {
    setIsAddFolderModalOpen(true);
  };

  const handleAddFolderSubmit = async () => {
    if (!newFolderName.trim() || !projectId) return;

    try {
      const folderData: any = {
        name: newFolderName.trim()
      };
      
      // Only include parent_id if we're inside a folder
      if (currentFolderId) {
        folderData.parent_id = currentFolderId;
      }
      
      const response = await fetch(
        `${API_BASE_URL}/api/projects/${projectId}/folders`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify(folderData)
        }
      );

      if (!response.ok) {
        throw new Error(`Failed to create folder: ${response.status}`);
      }

      const data = await response.json();
      
      if (data.success) {
        const newFolder: FileItem = {
          id: data.folder_id,
          name: newFolderName.trim(),
          type: 'folder',
          dateModified: new Date().toLocaleDateString('en-US', {
            day: 'numeric',
            month: 'long',
            year: 'numeric'
          })
        };
        setFiles(prev => [...prev, newFolder]);
        setNewFolderName('');
        setIsAddFolderModalOpen(false);
      } else {
        throw new Error(data.message || 'Failed to create folder');
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to create folder';
      alert(`Error: ${errorMessage}`);
      console.error('Error creating folder:', err);
    }
  };

  const handleUploadFile = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const uploadedFiles = e.target.files;
    if (!uploadedFiles || !projectId) return;

    for (const file of Array.from(uploadedFiles)) {
      try {
        const fileExtension = file.name.split('.').pop()?.toLowerCase() || '';
        
        // Create FormData to send actual file content
        const formData = new FormData();
        formData.append('file', file);
        
        // Only include parent_id if we're inside a folder
        if (currentFolderId) {
          formData.append('parent_id', currentFolderId);
        }
        
        const response = await fetch(
          `${API_BASE_URL}/api/projects/${projectId}/files`,
          {
            method: 'POST',
            body: formData
          }
        );

        if (!response.ok) {
          throw new Error(`Failed to upload file: ${response.status}`);
        }

        const data = await response.json();
        
        if (data.success) {
          const newFile: FileItem = {
            id: data.file_id,
            name: file.name,
            type: 'file',
            dateModified: new Date().toLocaleDateString('en-US', {
              day: 'numeric',
              month: 'long',
              year: 'numeric'
            }),
            fileType: fileExtension
          };
          setFiles(prev => [...prev, newFile]);
        }
      } catch (err) {
        const errorMessage = err instanceof Error ? err.message : 'Failed to upload file';
        alert(`Error uploading ${file.name}: ${errorMessage}`);
        console.error('Error uploading file:', err);
      }
    }

    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleFileRename = (fileId: string) => {
    setSelectedFileId(fileId);
    setOpenActionMenu(null);
    setIsRenameModalOpen(true);
  };

  const handleFileRenameSubmit = async (newName: string) => {
    if (!selectedFileId || !projectId) return;

    try {
      const response = await fetch(
        `${API_BASE_URL}/api/projects/${projectId}/items/${selectedFileId}`,
        {
          method: 'PATCH',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            name: newName
          })
        }
      );

      if (!response.ok) {
        throw new Error(`Failed to rename file: ${response.status}`);
      }

      const data = await response.json();
      
      if (data.success) {
        setFiles(prev =>
          prev.map(file =>
            file.id === selectedFileId
              ? { ...file, name: newName }
              : file
          )
        );
        setIsRenameModalOpen(false);
        setSelectedFileId(null);
      } else {
        throw new Error(data.message || 'Failed to rename file');
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to rename file';
      alert(`Error: ${errorMessage}`);
      console.error('Error renaming file:', err);
    }
  };

  const handleFileDelete = async (fileId: string) => {
    if (!projectId) return;

    try {
      const response = await fetch(
        `${API_BASE_URL}/api/projects/${projectId}/items/${fileId}`,
        {
          method: 'DELETE',
          headers: {
            'Content-Type': 'application/json'
          }
        }
      );

      if (!response.ok) {
        throw new Error(`Failed to delete file: ${response.status}`);
      }

      const data = await response.json();
      
      if (data.success) {
        setFiles(prev => prev.filter(file => file.id !== fileId));
        setOpenActionMenu(null);
      } else {
        throw new Error(data.message || 'Failed to delete file');
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to delete file';
      alert(`Error: ${errorMessage}`);
      console.error('Error deleting file:', err);
    }
  };

  const handleFolderClick = (folderId: string, folderName: string) => {
    setCurrentFolderId(folderId);
    setFolderBreadcrumb(prev => [
      ...prev,
      { id: folderId, name: folderName }
    ]);
  };

  const handleBreadcrumbClick = (folderId: string | null, index: number) => {
    setCurrentFolderId(folderId);
    setFolderBreadcrumb(prev => prev.slice(0, index + 1));
  };

  const handleDownloadFile = async (file: FileItem) => {
    if (!projectId || file.type !== 'file') return;

    try {
      const response = await fetch(
        `${API_BASE_URL}/api/projects/${projectId}/files/${file.id}/download`
      );

      if (!response.ok) {
        throw new Error(`Failed to download file: ${response.status}`);
      }

      // Get filename from Content-Disposition header or use the original filename
      const contentDisposition = response.headers.get('Content-Disposition');
      let filename = file.name;
      if (contentDisposition) {
        const filenameMatch = contentDisposition.match(/filename\*?=(?:UTF-8'')?(?:"([^"]*)"|([^;\s]*))/i);
        if (filenameMatch) {
          filename = filenameMatch[1] || filenameMatch[2];
          // Decode URI components if present
          try {
            filename = decodeURIComponent(filename);
          } catch (e) {
            // If decoding fails, use the filename as-is
          }
        }
      }

      // Get the content type from the response headers
      const contentType = response.headers.get('Content-Type') || 'application/octet-stream';

      const blob = await response.blob();
      
      // Create object URL and download
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = filename;
      link.style.display = 'none';
      
      document.body.appendChild(link);
      link.click();
      
      // Cleanup
      setTimeout(() => {
        document.body.removeChild(link);
        window.URL.revokeObjectURL(url);
      }, 100);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to download file';
      alert(`Error downloading file: ${errorMessage}`);
      console.error('Error downloading file:', err);
    }
  };

  const getFileIcon = (file: FileItem) => {
    if (file.type === 'folder') {
      return <Folder className="w-5 h-5 text-gray-600" />;
    }

    switch (file.fileType?.toLowerCase()) {
      case 'pdf':
        return <FileText className="w-5 h-5 text-gray-600" />;
      case 'png':
      case 'jpg':
      case 'jpeg':
      case 'gif':
        return <ImageIcon className="w-5 h-5 text-gray-600" />;
      default:
        return <FileText className="w-5 h-5 text-gray-600" />;
    }
  };

  const selectedReport = progressReports.find(r => r.id === selectedReportId);
  const selectedFile = files.find(f => f.id === selectedFileId);

  return (
    <div className="flex h-screen bg-gray-50 overflow-hidden">
      <Sidebar activePage="portfolio" />

      <div className="flex-1 ml-[280px] overflow-hidden flex flex-col">
        <div className="p-6 pb-4 flex items-center justify-between">
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
          >
            <h1 className="text-2xl font-bold text-gray-900">Project Progress</h1>
          </motion.div>
          <motion.button
            onClick={() => navigate('/portfolio-management')}
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
            className="bg-[#FA5426] hover:bg-[#E94A1F] text-white rounded-md px-6 py-2 font-semibold text-sm shadow-md transition-all duration-200 flex items-center gap-2"
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
          >
            <ArrowLeft className="w-4 h-4" />
            Back
          </motion.button>
        </div>

        <div className="flex-1 px-6 pb-6 overflow-y-auto">
          <div className="grid gap-4 mb-4" style={{
            gridTemplateColumns: '1fr 0.6fr 1.4fr',
            gridTemplateRows: 'auto auto auto'
          }}>
            {/* Row 1: Project Name */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: 0.1 }}
              className="bg-white rounded-md border border-gray-300 p-4"
            >
              <label className="block text-xs font-medium text-gray-600 mb-2">Project Name</label>
              <p className="text-base font-bold text-gray-900">{project.title}</p>
            </motion.div>

            {/* Row 1: Start Date */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: 0.15 }}
              className="bg-white rounded-md border border-gray-300 p-4"
            >
              <label className="block text-xs font-medium text-gray-600 mb-2">Start date</label>
              <p className="text-base font-bold text-gray-900">{project.startDate}</p>
            </motion.div>

            {/* Description: spans all 3 rows */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: 0.2 }}
              className="bg-white rounded-md border border-gray-300 p-4"
              style={{ gridRow: '1 / 4', gridColumn: '3' }}
            >
              <label className="block text-xs font-medium text-gray-600 mb-2">Description</label>
              <p className="text-sm text-gray-700 leading-relaxed">
                {project.description}
              </p>
            </motion.div>

            {/* Row 2: Client */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: 0.25 }}
              className="bg-white rounded-md border border-gray-300 p-4"
            >
              <label className="block text-xs font-medium text-gray-600 mb-2">Client</label>
              <p className="text-base font-bold text-gray-900">{project.clientName}</p>
            </motion.div>

            {/* Row 2: End Date */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: 0.3 }}
              className="bg-white rounded-md border border-gray-300 p-4"
            >
              <label className="block text-xs font-medium text-gray-600 mb-2">End date</label>
              <p className="text-base font-bold text-gray-900">{project.deadline}</p>
            </motion.div>

            {/* Row 3: Location */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: 0.35 }}
              className="bg-white rounded-md border border-gray-300 p-4"
            >
              <label className="block text-xs font-medium text-gray-600 mb-2">Location</label>
              <p className="text-base font-bold text-gray-900">{project.location}</p>
            </motion.div>

            {/* Row 3: Status */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: 0.4 }}
              className="bg-white rounded-md border border-gray-300 p-4 flex items-center justify-between"
            >
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-2">Status</label>
                <p className="text-base font-bold text-gray-900">{currentProjectStatus}</p>
              </div>
              <button
                type="button"
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  setSelectedStatus(currentProjectStatus);
                  setIsStatusEditModalOpen(true);
                }}
                className="bg-[#FA5426] hover:bg-[#E94A1F] text-white rounded-md flex items-center gap-2 px-3 py-2 font-bold text-xs shadow-sm transition-all duration-200 cursor-pointer active:scale-95 hover:scale-105"
              >
                <Edit2 className="w-4 h-4" strokeWidth={2.5} />
                Edit
              </button>
            </motion.div>
          </div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.45 }}
            className="bg-white rounded-md border border-gray-300 flex flex-col"
            style={{ height: 'calc(100vh - 420px)' }}
          >
            <div className="border-b border-gray-300 px-5 py-3.5 flex-shrink-0">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <h2 className="text-lg font-bold text-gray-900">
                    {activeTab === 'OVERVIEW' ? 'Progress' : 'Files'}
                  </h2>
                  {activeTab === 'OVERVIEW' ? (
                    <motion.button
                      onClick={handleAddEntry}
                      className="bg-[#FA5426] hover:bg-[#E94A1F] text-white rounded-md flex items-center gap-2 px-4 py-2 font-bold text-xs shadow-sm transition-all duration-200"
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                    >
                      <Plus className="w-4 h-4" strokeWidth={2.5} />
                      Add Entry
                    </motion.button>
                  ) : (
                    <div className="flex items-center gap-2">
                      <motion.button
                        onClick={handleAddFolder}
                        className="bg-[#FA5426] hover:bg-[#E94A1F] text-white rounded-md flex items-center gap-2 px-4 py-2 font-bold text-xs shadow-sm transition-all duration-200"
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                      >
                        <Plus className="w-4 h-4" strokeWidth={2.5} />
                        Add Folder
                      </motion.button>
                      <motion.button
                        onClick={handleUploadFile}
                        className="bg-[#FA5426] hover:bg-[#E94A1F] text-white rounded-md flex items-center gap-2 px-4 py-2 font-bold text-xs shadow-sm transition-all duration-200"
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                      >
                        <Upload className="w-4 h-4" strokeWidth={2.5} />
                        Upload File
                      </motion.button>
                    </div>
                  )}
                </div>

                <div className="flex items-center gap-0 bg-white rounded-full overflow-hidden border border-gray-300 relative">
                  <motion.div
                    className="absolute top-0 bottom-0 bg-[#2563EB] rounded-full"
                    initial={false}
                    animate={{
                      left: activeTab === 'OVERVIEW' ? '0%' : '50%',
                      width: '50%',
                    }}
                    transition={{
                      type: 'spring',
                      stiffness: 300,
                      damping: 30,
                      duration: 0.3
                    }}
                  />
                  <button
                    onClick={() => setActiveTab('OVERVIEW')}
                    className={`relative z-10 px-6 py-2 font-bold text-xs transition-all duration-300 ${
                      activeTab === 'OVERVIEW'
                        ? 'text-white'
                        : 'text-gray-700 hover:text-gray-900'
                    }`}
                  >
                    OVERVIEW
                  </button>
                  <button
                    onClick={() => setActiveTab('FILES')}
                    className={`relative z-10 px-6 py-2 font-bold text-xs transition-all duration-300 ${
                      activeTab === 'FILES'
                        ? 'text-white'
                        : 'text-gray-700 hover:text-gray-900'
                    }`}
                  >
                    FILES
                  </button>
                </div>
              </div>
            </div>

            <div className="flex-1 overflow-hidden">
              <AnimatePresence mode="wait">
                {activeTab === 'OVERVIEW' ? (
                  <motion.div
                    key="overview"
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    transition={{ duration: 0.3 }}
                    className="h-full overflow-y-auto"
                  >
                    <table className="w-full">
                      <thead className="bg-white sticky top-0 z-10">
                        <tr className="border-b border-gray-200">
                          <th className="text-left py-3.5 px-5 text-xs font-bold text-gray-700">
                            Name
                          </th>
                          <th className="text-left py-3.5 px-5 text-xs font-bold text-gray-700">
                            Date modified
                          </th>
                          <th className="py-3.5 px-5 w-16"></th>
                        </tr>
                      </thead>
                      <tbody>
                        {isLoadingReports ? (
                          <tr>
                            <td colSpan={3} className="text-center py-8">
                              <div className="flex items-center justify-center gap-2">
                                <div className="animate-spin h-4 w-4 border-2 border-[#FA5426] border-t-transparent rounded-full"></div>
                                <span className="text-sm text-gray-600">Loading progress reports...</span>
                              </div>
                            </td>
                          </tr>
                        ) : progressReports.length === 0 ? (
                          <tr>
                            <td colSpan={3} className="text-center py-8">
                              <span className="text-sm text-gray-600">No progress reports yet. Click "Add Entry" to create one.</span>
                            </td>
                          </tr>
                        ) : (
                          progressReports.map((report, index) => (
                            <motion.tr
                              key={report.id}
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.3, delay: 0.5 + index * 0.05 }}
                            className="border-b border-gray-100 hover:bg-gray-50 transition-colors duration-150"
                          >
                            <td
                              className="py-3.5 px-5 cursor-pointer"
                              onClick={() => handleReportClick(report)}
                            >
                              <span className="text-sm font-medium text-gray-900 hover:text-[#FA5426] transition-colors">
                                {report.name}
                              </span>
                            </td>
                            <td className="py-3.5 px-5">
                              <span className="text-sm text-gray-600">{report.dateModified}</span>
                            </td>
                            <td className="py-3.5 px-5 relative">
                              <div className="flex items-center justify-end">
                                <button
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    setOpenActionMenu(openActionMenu === report.id ? null : report.id);
                                  }}
                                  className="text-gray-400 hover:text-gray-600 transition-colors p-1"
                                >
                                  <MoreVertical className="w-4 h-4" />
                                </button>

                                {openActionMenu === report.id && (
                                  <motion.div
                                    initial={{ opacity: 0, scale: 0.95, y: -10 }}
                                    animate={{ opacity: 1, scale: 1, y: 0 }}
                                    className="absolute right-8 top-10 bg-white rounded-lg shadow-lg border border-gray-200 py-1 z-20 min-w-[120px]"
                                    onClick={(e) => e.stopPropagation()}
                                  >
                                    <button
                                      onClick={() => handleRename(report.id)}
                                      className="w-full text-left px-3 py-2 text-xs text-gray-700 hover:bg-gray-50 transition-colors flex items-center gap-2"
                                    >
                                      <Edit2 className="w-3.5 h-3.5" />
                                      Rename
                                    </button>
                                    <button
                                      onClick={() => handleDelete(report.id)}
                                      className="w-full text-left px-3 py-2 text-xs text-red-600 hover:bg-red-50 transition-colors flex items-center gap-2"
                                    >
                                      <Trash2 className="w-3.5 h-3.5" />
                                      Delete
                                    </button>
                                  </motion.div>
                                )}
                              </div>
                            </td>
                          </motion.tr>
                          ))
                        )}
                      </tbody>
                    </table>
                  </motion.div>
                ) : (
                  <motion.div
                    key="files"
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    transition={{ duration: 0.3 }}
                    className="h-full overflow-y-auto"
                  >
                    <div className="p-4">
                      {/* Breadcrumb Navigation */}
                      <div className="mb-4 flex items-center gap-2">
                        {folderBreadcrumb.map((breadcrumb, index) => (
                          <div key={breadcrumb.id || 'root'} className="flex items-center gap-2">
                            <button
                              onClick={() => handleBreadcrumbClick(breadcrumb.id, index)}
                              className="text-xs font-medium text-[#FA5426] hover:text-[#E94A1F] transition-colors"
                            >
                              {breadcrumb.name}
                            </button>
                            {index < folderBreadcrumb.length - 1 && (
                              <span className="text-gray-400">/</span>
                            )}
                          </div>
                        ))}
                      </div>

                      <h3 className="text-sm font-bold text-gray-900 mb-4">Files</h3>
                      <table className="w-full">
                        <thead className="bg-gray-50 border-b border-gray-200">
                          <tr>
                            <th className="text-left py-3 px-4 text-xs font-semibold text-gray-700">
                              Name
                            </th>
                            <th className="text-left py-3 px-4 text-xs font-semibold text-gray-700">
                              Date modified
                            </th>
                            <th className="py-3 px-4 w-16"></th>
                          </tr>
                        </thead>
                        <tbody>
                          {files.map((file, index) => (
                            <motion.tr
                              key={file.id}
                              initial={{ opacity: 0, y: 10 }}
                              animate={{ opacity: 1, y: 0 }}
                              transition={{ duration: 0.3, delay: 0.5 + index * 0.05 }}
                              className={`border-b border-gray-100 ${file.type === 'folder' ? 'hover:bg-gray-50 cursor-pointer' : 'hover:bg-gray-50'} transition-colors duration-150`}
                              onClick={() => file.type === 'folder' && handleFolderClick(file.id, file.name)}
                            >
                              <td className="py-3 px-4">
                                <div className="flex items-center gap-3">
                                  {getFileIcon(file)}
                                  <span className={`text-sm ${file.type === 'folder' ? 'font-semibold text-[#FA5426] hover:text-[#E94A1F]' : 'text-gray-900'}`}>
                                    {file.name}
                                  </span>
                                </div>
                              </td>
                              <td className="py-3 px-4">
                                <span className="text-sm text-gray-600">{file.dateModified}</span>
                              </td>
                              <td className="py-3 px-4 relative">
                                <div className="flex items-center justify-end">
                                  <button
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      setOpenActionMenu(openActionMenu === file.id ? null : file.id);
                                    }}
                                    className="text-gray-400 hover:text-gray-600 transition-colors p-1"
                                  >
                                    <MoreVertical className="w-4 h-4" />
                                  </button>

                                  {openActionMenu === file.id && (
                                    <motion.div
                                      initial={{ opacity: 0, scale: 0.95, y: -10 }}
                                      animate={{ opacity: 1, scale: 1, y: 0 }}
                                      className="absolute right-8 top-10 bg-white rounded-lg shadow-lg border border-gray-200 py-1 z-20 min-w-[140px]"
                                      onClick={(e) => e.stopPropagation()}
                                    >
                                      {file.type === 'file' && (
                                        <button
                                          onClick={() => handleDownloadFile(file)}
                                          className="w-full text-left px-3 py-2 text-xs text-blue-600 hover:bg-blue-50 transition-colors flex items-center gap-2"
                                        >
                                          <Upload className="w-3.5 h-3.5" />
                                          Download
                                        </button>
                                      )}
                                      <button
                                        onClick={() => handleFileRename(file.id)}
                                        className="w-full text-left px-3 py-2 text-xs text-gray-700 hover:bg-gray-50 transition-colors flex items-center gap-2"
                                      >
                                        <Edit2 className="w-3.5 h-3.5" />
                                        Rename
                                      </button>
                                      <button
                                        onClick={() => handleFileDelete(file.id)}
                                        className="w-full text-left px-3 py-2 text-xs text-red-600 hover:bg-red-50 transition-colors flex items-center gap-2"
                                      >
                                        <Trash2 className="w-3.5 h-3.5" />
                                        Delete
                                      </button>
                                    </motion.div>
                                  )}
                                </div>
                              </td>
                            </motion.tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </motion.div>
        </div>
      </div>

      <input
        ref={fileInputRef}
        type="file"
        multiple
        onChange={handleFileChange}
        className="hidden"
      />

      <AddEntryModal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        onSubmit={handleAddModalSubmit}
      />

      <RenameModal
        isOpen={isRenameModalOpen}
        onClose={() => {
          setIsRenameModalOpen(false);
          setSelectedReportId(null);
          setSelectedFileId(null);
        }}
        onSubmit={selectedFileId ? handleFileRenameSubmit : handleRenameSubmit}
        currentName={selectedFile?.name || selectedReport?.name || ''}
      />

      <AnimatePresence>
        {isAddFolderModalOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50"
              onClick={() => {
                setIsAddFolderModalOpen(false);
                setNewFolderName('');
              }}
            />

            <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
              <motion.div
                initial={{ opacity: 0, scale: 0.9, y: 20 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.9, y: 20 }}
                transition={{ duration: 0.3 }}
                className="bg-white rounded-lg shadow-2xl w-full max-w-xs"
                onClick={(e) => e.stopPropagation()}
              >
                <div className="p-6">
                  <h2 className="text-lg font-bold text-gray-900 mb-4 text-center">Add Folder</h2>

                  <div className="mb-5">
                    <input
                      type="text"
                      value={newFolderName}
                      onChange={(e) => setNewFolderName(e.target.value)}
                      placeholder="Folder Name"
                      className="w-full px-3 py-2 border border-gray-300 rounded focus:outline-none focus:ring-1 focus:ring-[#FA5426] focus:border-[#FA5426] transition-all duration-200 text-sm"
                      autoFocus
                      onKeyPress={(e) => {
                        if (e.key === 'Enter') {
                          handleAddFolderSubmit();
                        }
                      }}
                    />
                  </div>

                  <div className="flex items-center justify-center gap-3">
                    <motion.button
                      type="button"
                      onClick={() => {
                        setIsAddFolderModalOpen(false);
                        setNewFolderName('');
                      }}
                      className="px-8 py-2 bg-white hover:bg-gray-50 text-gray-700 font-medium rounded border border-gray-300 transition-all duration-200 text-sm"
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                    >
                      Cancel
                    </motion.button>

                    <motion.button
                      type="button"
                      onClick={handleAddFolderSubmit}
                      className="px-8 py-2 bg-[#FA5426] hover:bg-[#E94A1F] text-white font-bold rounded shadow-md transition-all duration-200 text-sm"
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                    >
                      Done
                    </motion.button>
                  </div>
                </div>
              </motion.div>
            </div>

      <AnimatePresence>
        {isStatusEditModalOpen && (
          <>
            {/* Status Edit Modal */}
            <motion.div
              key="status-modal-backdrop"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.15 }}
              className="fixed inset-0 bg-black/50 flex items-center justify-center z-[9999]"
              onClick={() => !isUpdatingStatus && setIsStatusEditModalOpen(false)}
            >
              <motion.div
                key="status-modal-content"
                initial={{ scale: 0.85, opacity: 0, y: 20 }}
                animate={{ scale: 1, opacity: 1, y: 0 }}
                exit={{ scale: 0.85, opacity: 0, y: 20 }}
                transition={{ duration: 0.2, type: "spring", stiffness: 300, damping: 30 }}
                className="bg-white rounded-lg shadow-xl max-w-md w-full mx-4"
                onClick={(e) => e.stopPropagation()}
              >
                <div className="border-b border-gray-200 px-6 py-4 flex items-center justify-between">
                  <h3 className="text-lg font-bold text-gray-900">Update Project Status</h3>
                  <button
                    onClick={() => !isUpdatingStatus && setIsStatusEditModalOpen(false)}
                    className="text-gray-400 hover:text-gray-600 transition-colors"
                    disabled={isUpdatingStatus}
                  >
                    <X className="w-5 h-5" strokeWidth={2} />
                  </button>
                </div>

                <div className="p-6">
                  <label className="block text-sm font-medium text-gray-900 mb-3">
                    Select New Status
                  </label>
                  <div className="relative">
                    <select
                      value={selectedStatus}
                      onChange={(e) => setSelectedStatus(e.target.value)}
                      disabled={isUpdatingStatus}
                      className="w-full px-4 py-2.5 border-2 border-gray-300 rounded-lg focus:border-[#FA5426] focus:ring-1 focus:ring-[#FA5426] outline-none transition-all duration-200 text-sm appearance-none bg-white pr-10 disabled:bg-gray-100 disabled:cursor-not-allowed"
                    >
                      <option value="Ongoing">Ongoing</option>
                      <option value="Completed">Completed</option>
                      <option value="On Hold">On Hold</option>
                    </select>
                    <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500 pointer-events-none" strokeWidth={2} />
                  </div>

                  <div className="flex items-center justify-end gap-3 mt-6">
                    <button
                      onClick={() => setIsStatusEditModalOpen(false)}
                      disabled={isUpdatingStatus}
                      className="px-6 py-2.5 bg-white hover:bg-gray-50 text-gray-700 font-medium rounded-lg border border-gray-300 transition-all duration-200 text-sm disabled:bg-gray-100 disabled:cursor-not-allowed"
                    >
                      Cancel
                    </button>

                    <button
                      onClick={handleUpdateStatus}
                      disabled={isUpdatingStatus || selectedStatus === currentProjectStatus}
                      className="px-6 py-2.5 bg-[#FA5426] hover:bg-[#E94A1F] text-white font-bold rounded-lg shadow-md transition-all duration-200 text-sm disabled:bg-gray-400 disabled:cursor-not-allowed"
                    >
                      {isUpdatingStatus ? 'Updating...' : 'Update Status'}
                    </button>
                  </div>
                </div>
              </motion.div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}
