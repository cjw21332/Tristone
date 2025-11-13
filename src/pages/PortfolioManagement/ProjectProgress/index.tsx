import { useState, useRef, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { Plus, FileText, Folder, Upload, X } from "lucide-react";
import axios from "axios";
import AddProgressEntryModal from "../../../components/PortfolioManagement/ProjectProgress/AddProgressEntryModal";
import NewFolderModal from "../../../components/PortfolioManagement/ProjectProgress/NewFolderModal";

interface ProgressEntry {
  id: number;
  entry_date: string;
  description: string;
  notes?: string;
  photos?: string[];
}

interface Project {
  id: number;
  title: string;
  client: string;
  description: string;
  start_date: string;
  deadline: string;
  status: "planned" | "in_progress" | "completed";
}

interface FileItem {
  id: number;
  name: string;
  type: "file" | "folder";
  file_type?: string;
  size?: number;
  uploaded_at?: string;
  url?: string;
}

export default function ProjectProgress() {
  const navigate = useNavigate();
  const location = useLocation();
  const project = location.state?.project as Project;

  const [activeTab, setActiveTab] = useState<"OVERVIEW" | "FILES">("OVERVIEW");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isNewFolderModalOpen, setIsNewFolderModalOpen] = useState(false);
  const [progressEntries, setProgressEntries] = useState<ProgressEntry[]>([]);
  const [files, setFiles] = useState<FileItem[]>([]);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // ✅ Fetch project progress + files
  useEffect(() => {
    if (!project?.id) {
      navigate("/portfolio-management");
      return;
    }

    const fetchProgress = async () => {
      try {
        const res = await axios.get(`http://localhost:5000/api/projects/${project.id}/progress`);
        if (res.data?.success) setProgressEntries(res.data.progress || []);
        else setProgressEntries([]);
      } catch (err) {
        console.error("Error loading progress:", err);
      }
    };

    const fetchFiles = async () => {
      try {
        const res = await axios.get(`http://localhost:5000/api/projects/${project.id}/files`);
        if (res.data?.success) setFiles(res.data.files || []);
        else setFiles([]);
      } catch (err) {
        console.error("Error loading files:", err);
      }
    };

    fetchProgress();
    fetchFiles();
  }, [project, navigate]);

  const calculateDaysSinceStart = () => {
    const start = new Date(project.start_date);
    const today = new Date();
    const diffTime = Math.abs(today.getTime() - start.getTime());
    return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  };

  const handleGoBack = () => navigate("/portfolio-management");

  const handleAddEntry = () => setIsModalOpen(true);
  const handleModalClose = () => setIsModalOpen(false);

  // ✅ Add a progress entry
  const handleEntrySubmit = async (date: string, description: string, percentage: number, photos: string[]) => {
    try {
      await axios.post(`http://localhost:5000/api/projects/${project.id}/progress`, {
        entryDate: new Date(date).toISOString().split("T")[0],
        description,
        percentage,
        photos,
      });

      const res = await axios.get(`http://localhost:5000/api/projects/${project.id}/progress`);
  if (res.data?.success) setProgressEntries(res.data.progress || []);
} catch (err) {
  console.error("Failed to save progress entry", err);
} finally {
  setIsModalOpen(false);
}
  };

  const handleEntryClick = (entry: ProgressEntry) => {
  navigate(`/project-progress-entry/${entry.id}`, {
    state: { projectTitle: project.title },
  });
};


  const handleNewFileClick = () => fileInputRef.current?.click();

  // ✅ Upload a file (placeholder — metadata only)
  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const uploadedFiles = event.target.files;
    if (!uploadedFiles) return;

    try {
      for (const file of Array.from(uploadedFiles)) {
        await axios.post(`http://localhost:5000/api/projects/${project.id}/files`, {
          name: file.name,
          type: "file",
          fileType: file.name.split(".").pop(),
          size: file.size,
          url: `/uploads/${file.name}`, // placeholder for now
        });
      }

      const res = await axios.get(`http://localhost:5000/api/projects/${project.id}/files`);
      if (res.data?.success) setFiles(res.data.files || []);
    } catch (err) {
      console.error("File upload failed", err);
    } finally {
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  const handleNewFolder = () => setIsNewFolderModalOpen(true);

  // ✅ Create new folder
  const handleFolderSubmit = async (folderName: string) => {
    try {
      await axios.post(`http://localhost:5000/api/projects/${project.id}/files/folder`, {
        name: folderName,
      });
      const res = await axios.get(`http://localhost:5000/api/projects/${project.id}/files`);
      if (res.data?.success) setFiles(res.data.files || []);
    } catch (err) {
      console.error("Failed to create folder", err);
    } finally {
      setIsNewFolderModalOpen(false);
    }
  };

  // ✅ Delete file
  const handleDeleteFile = async (fileId: number, e: React.MouseEvent) => {
    e.stopPropagation();
    try {
      await axios.delete(`http://localhost:5000/api/projects/files/${fileId}`);
      setFiles((prev) => prev.filter((file) => file.id !== fileId));
    } catch (err) {
      console.error("Failed to delete file", err);
    }
  };

  const formatFileSize = (bytes?: number) => {
    if (!bytes) return "";
    if (bytes < 1024) return bytes + " B";
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + " KB";
    return (bytes / (1024 * 1024)).toFixed(1) + " MB";
  };

  const getFileIcon = (fileType?: string) => {
    const iconClass = "w-6 h-6";
    switch (fileType?.toLowerCase()) {
      case "pdf":
        return <FileText className={iconClass} style={{ color: "#E94A1F" }} />;
      case "doc":
      case "docx":
        return <FileText className={iconClass} style={{ color: "#2B579A" }} />;
      case "jpg":
      case "jpeg":
      case "png":
      case "gif":
        return <FileText className={iconClass} style={{ color: "#10B981" }} />;
      default:
        return <FileText className={iconClass} style={{ color: "#6B7280" }} />;
    }
  };

  if (!project) return null;

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-8 py-6">
        {/* HEADER */}
        <div className="flex items-center justify-between mb-8">
          <motion.img
            src="/Logo for dashboard copy.png"
            alt="TRI-STONE Construction Services"
            className="h-12 w-auto"
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
          />
          <motion.h1
            className="text-2xl font-bold text-gray-900"
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
          >
            Project Progress
          </motion.h1>
          <motion.button
            onClick={handleGoBack}
            className="bg-[#FA5426] hover:bg-[#E94A1F] text-white rounded-full px-8 py-2.5 font-bold text-sm uppercase tracking-wide shadow-md"
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            GO BACK
          </motion.button>
        </div>

        {/* PROJECT DETAILS */}
        <div className="flex items-center gap-4 mb-6">
          <div className="flex-1 bg-white border-2 border-gray-200 rounded-xl p-5 flex">
            <div className="w-2 bg-[#FDB022] mr-4" />
            <h2 className="text-xl font-bold text-gray-900">{project.title}</h2>
          </div>
          <div className="flex-1 bg-white border-2 border-gray-200 rounded-xl p-5 flex">
            <div className="w-2 bg-[#FDB022] mr-4" />
            <h2 className="text-xl font-bold text-gray-900">{project.client}</h2>
          </div>
          <div className="relative bg-gray-200 rounded-full p-1 flex items-center">
            <motion.div
              className="absolute bg-blue-600 rounded-full h-[calc(100%-8px)] transition-all"
              animate={{
                left: activeTab === "OVERVIEW" ? "4px" : "calc(50% - 4px)",
                width: "calc(50% - 0px)",
              }}
            />
            <button
              onClick={() => setActiveTab("OVERVIEW")}
              className={`relative z-10 px-8 py-2.5 rounded-full font-bold text-xs ${
                activeTab === "OVERVIEW" ? "text-white" : "text-gray-600"
              }`}
            >
              OVERVIEW
            </button>
            <button
              onClick={() => setActiveTab("FILES")}
              className={`relative z-10 px-8 py-2.5 rounded-full font-bold text-xs ${
                activeTab === "FILES" ? "text-white" : "text-gray-600"
              }`}
            >
              FILES
            </button>
          </div>
        </div>

        {/* PROJECT OVERVIEW + PROGRESS / FILES */}
        <motion.div className="bg-white border-2 border-gray-200 rounded-2xl p-6 min-h-[500px]">
          <AnimatePresence mode="wait">
            {activeTab === "OVERVIEW" ? (
              // ========================
              // PROGRESS TAB
              // ========================
              <motion.div
                key="progress"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
              >
                <div className="flex justify-between items-center mb-6">
                  <h3 className="text-2xl font-bold text-gray-900">Progress</h3>
                  <button
                    onClick={handleAddEntry}
                    className="bg-[#FA5426] hover:bg-[#E94A1F] text-white rounded-full px-5 py-2.5 flex items-center gap-2 font-bold text-sm"
                  >
                    <Plus className="w-5 h-5" /> Add Entry
                  </button>
                </div>

                {progressEntries.length === 0 ? (
                  <div className="text-gray-500 text-center py-10">
                    No progress entries yet.
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {progressEntries.map((entry) => (
                      <div
                        key={entry.id}
                        onClick={() => handleEntryClick(entry)}
                        className="bg-white border-2 border-gray-200 rounded-xl p-4 flex cursor-pointer hover:border-[#FDB022]"
                      >
                        <div className="w-2 bg-[#FDB022] mr-3" />
                        <div>
                          <h4 className="text-sm font-bold uppercase text-gray-900">
                            {new Date(entry.entry_date).toLocaleDateString()}
                          </h4>
                          {entry.description && (
                            <p className="text-xs text-gray-600 mt-2 line-clamp-2">
                              {entry.description}
                            </p>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </motion.div>
            ) : (
              // ========================
              // FILES TAB
              // ========================
              <motion.div
                key="files"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
              >
                <div className="flex justify-between items-center mb-6">
                  <h3 className="text-2xl font-bold text-gray-900">Files</h3>
                  <div className="flex gap-3">
                    <input
                      ref={fileInputRef}
                      type="file"
                      multiple
                      onChange={handleFileUpload}
                      className="hidden"
                    />
                    <button
                      onClick={handleNewFileClick}
                      className="bg-[#FA5426] hover:bg-[#E94A1F] text-white rounded-full px-5 py-2.5 flex items-center gap-2 font-bold text-sm"
                    >
                      <Upload className="w-5 h-5" /> New File
                    </button>
                    <button
                      onClick={handleNewFolder}
                      className="bg-[#FA5426] hover:bg-[#E94A1F] text-white rounded-full px-5 py-2.5 flex items-center gap-2 font-bold text-sm"
                    >
                      <Plus className="w-5 h-5" /> New Folder
                    </button>
                  </div>
                </div>

                {files.length === 0 ? (
                  <div className="flex flex-col items-center justify-center py-16 text-gray-400">
                    <Folder className="w-20 h-20 mb-4" />
                    <p>No files or folders yet</p>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {files.map((file) => (
                      <div
                        key={file.id}
                        className="relative bg-white border-2 border-gray-200 rounded-xl p-4 flex items-center gap-3 hover:border-[#FDB022]"
                      >
                        <button
                          onClick={(e) => handleDeleteFile(file.id, e)}
                          className="absolute top-2 right-2 w-8 h-8 bg-red-500 text-white rounded-full flex items-center justify-center hover:bg-red-600"
                        >
                          <X className="w-4 h-4" />
                        </button>
                        <div className="w-12 h-12 bg-gray-100 rounded-lg flex items-center justify-center">
                          {file.type === "folder" ? (
                            <Folder className="w-6 h-6 text-[#FDB022]" />
                          ) : (
                            getFileIcon(file.file_type)
                          )}
                        </div>
                        <div className="flex-1">
                          <h4 className="text-sm font-semibold truncate">
                            {file.name}
                          </h4>
                          <p className="text-xs text-gray-500 mt-1">
                            {file.type === "folder"
                              ? "Folder"
                              : formatFileSize(file.size)}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      </div>

      {/* Modals */}
      <AddProgressEntryModal
        isOpen={isModalOpen}
        onClose={handleModalClose}
        onSubmit={handleEntrySubmit}
      />
      <NewFolderModal
        isOpen={isNewFolderModalOpen}
        onClose={() => setIsNewFolderModalOpen(false)}
        onSubmit={handleFolderSubmit}
      />
    </div>
  );
}
