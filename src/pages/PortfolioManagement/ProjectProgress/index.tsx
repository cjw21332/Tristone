import { useState, useRef } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, FileText, Folder, Upload, X } from 'lucide-react';
import AddProgressEntryModal from '../../../components/PortfolioManagement/ProjectProgress/AddProgressEntryModal';
import NewFolderModal from '../../../components/PortfolioManagement/ProjectProgress/NewFolderModal';

interface ProgressEntry {
  id: string;
  date: string;
  description: string;
  photos?: string[];
}

interface Project {
  id: string;
  title: string;
  clientName: string;
  description: string;
  startDate: string;
  deadline: string;
  progress: 'Ongoing' | 'Completed';
}

interface FileItem {
  id: string;
  name: string;
  type: 'file' | 'folder';
  size?: number;
  uploadedAt?: Date;
  fileType?: string;
}

export default function ProjectProgress() {
  const navigate = useNavigate();
  const location = useLocation();
  const project = location.state?.project as Project;

  const [activeTab, setActiveTab] = useState<'OVERVIEW' | 'FILES'>('OVERVIEW');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isNewFolderModalOpen, setIsNewFolderModalOpen] = useState(false);
  const [progressEntries, setProgressEntries] = useState<ProgressEntry[]>([
    { id: '1', date: 'SEPTEMBER 1, 2025', description: '' },
    { id: '2', date: 'SEPTEMBER 2, 2025', description: '' },
    { id: '3', date: 'SEPTEMBER 3, 2025', description: '' },
  ]);
  const [files, setFiles] = useState<FileItem[]>([
    { id: '1', name: 'Contract 1.pdf', type: 'file', fileType: 'pdf', uploadedAt: new Date() },
    { id: '2', name: 'Agreement.pdf', type: 'file', fileType: 'pdf', uploadedAt: new Date() },
  ]);
  const fileInputRef = useRef<HTMLInputElement>(null);

  if (!project) {
    navigate('/portfolio-management');
    return null;
  }

  const calculateDaysSinceStart = () => {
    const start = new Date(project.startDate);
    const today = new Date();
    const diffTime = Math.abs(today.getTime() - start.getTime());
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays;
  };

  const handleGoBack = () => {
    navigate('/portfolio-management');
  };

  const handleAddEntry = () => {
    setIsModalOpen(true);
  };

  const handleModalClose = () => {
    setIsModalOpen(false);
  };

  const handleEntrySubmit = (date: string, description: string, photos: string[]) => {
    const newEntry: ProgressEntry = {
      id: String(progressEntries.length + 1),
      date: date.toUpperCase(),
      description,
      photos,
    };

    setProgressEntries(prev => [...prev, newEntry]);
    setIsModalOpen(false);
  };

  const handleEntryClick = (entry: ProgressEntry) => {
    navigate('/project-progress-entry', {
      state: {
        entry,
        projectTitle: project.title,
      },
    });
  };

  const handleNewFileClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const uploadedFiles = event.target.files;
    if (!uploadedFiles) return;

    const newFiles: FileItem[] = Array.from(uploadedFiles).map((file, index) => {
      const fileExtension = file.name.split('.').pop()?.toLowerCase() || '';
      return {
        id: String(Date.now() + index),
        name: file.name,
        type: 'file' as const,
        size: file.size,
        uploadedAt: new Date(),
        fileType: fileExtension,
      };
    });

    setFiles(prev => [...newFiles, ...prev]);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleNewFolder = () => {
    setIsNewFolderModalOpen(true);
  };

  const handleFolderSubmit = (folderName: string) => {
    const newFolder: FileItem = {
      id: String(Date.now()),
      name: folderName,
      type: 'folder',
      uploadedAt: new Date(),
    };
    setFiles(prev => [newFolder, ...prev]);
    setIsNewFolderModalOpen(false);
  };

  const handleDeleteFile = (fileId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setFiles(prev => prev.filter(file => file.id !== fileId));
  };

  const formatFileSize = (bytes?: number) => {
    if (!bytes) return '';
    if (bytes < 1024) return bytes + ' B';
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
    return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
  };

  const getFileIcon = (fileType?: string) => {
    const iconClass = "w-6 h-6";
    switch (fileType?.toLowerCase()) {
      case 'pdf':
        return <FileText className={iconClass} strokeWidth={2} style={{ color: '#E94A1F' }} />;
      case 'doc':
      case 'docx':
        return <FileText className={iconClass} strokeWidth={2} style={{ color: '#2B579A' }} />;
      case 'jpg':
      case 'jpeg':
      case 'png':
      case 'gif':
        return <FileText className={iconClass} strokeWidth={2} style={{ color: '#10B981' }} />;
      default:
        return <FileText className={iconClass} strokeWidth={2} style={{ color: '#6B7280' }} />;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-8 py-6">
        <div className="flex items-center justify-between mb-8">
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.4 }}
          >
            <img
              src="/Logo for dashboard copy.png"
              alt="TRI-STONE Construction Services"
              className="h-12 w-auto"
            />
          </motion.div>

          <motion.h1
            className="text-2xl font-bold text-gray-900"
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.1 }}
          >
            Project Progress
          </motion.h1>

          <motion.button
            onClick={handleGoBack}
            className="bg-[#FA5426] hover:bg-[#E94A1F] text-white rounded-full px-8 py-2.5 font-bold text-sm uppercase tracking-wide shadow-md transition-all duration-200"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.4, delay: 0.2 }}
            whileHover={{ scale: 1.05, boxShadow: "0 10px 25px rgba(250, 84, 38, 0.3)" }}
            whileTap={{ scale: 0.95 }}
          >
            GO BACK
          </motion.button>
        </div>

        <div className="flex items-center gap-4 mb-6">
          <motion.div
            className="bg-white rounded-xl shadow-sm border-2 border-gray-200 overflow-hidden flex flex-1"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.3 }}
            whileHover={{ boxShadow: "0 8px 20px rgba(0,0,0,0.1)" }}
          >
            <div className="w-2 bg-[#FDB022]"></div>
            <div className="p-5 flex-1">
              <h2 className="text-xl font-bold text-gray-900">{project.title}</h2>
            </div>
          </motion.div>

          <motion.div
            className="bg-white rounded-xl shadow-sm border-2 border-gray-200 overflow-hidden flex flex-1"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.35 }}
            whileHover={{ boxShadow: "0 8px 20px rgba(0,0,0,0.1)" }}
          >
            <div className="w-2 bg-[#FDB022]"></div>
            <div className="p-5 flex-1">
              <h2 className="text-xl font-bold text-gray-900">{project.clientName}</h2>
            </div>
          </motion.div>

          <motion.div
            className="relative bg-gray-200 rounded-full p-1 flex items-center"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.4 }}
          >
            <motion.div
              className="absolute bg-blue-600 rounded-full h-[calc(100%-8px)] transition-all duration-300 ease-in-out"
              initial={false}
              animate={{
                left: activeTab === 'OVERVIEW' ? '4px' : 'calc(50% - 4px)',
                width: 'calc(50% - 0px)',
              }}
              transition={{ type: 'spring', stiffness: 300, damping: 30 }}
            />
            <button
              onClick={() => setActiveTab('OVERVIEW')}
              className={`relative z-10 px-8 py-2.5 rounded-full font-bold text-xs transition-all duration-300 ${
                activeTab === 'OVERVIEW'
                  ? 'text-white'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              OVERVIEW
            </button>
            <button
              onClick={() => setActiveTab('FILES')}
              className={`relative z-10 px-8 py-2.5 rounded-full font-bold text-xs transition-all duration-300 ${
                activeTab === 'FILES'
                  ? 'text-white'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              FILES
            </button>
          </motion.div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
          <motion.div
            className="lg:col-span-2 bg-white rounded-xl shadow-sm border-2 border-gray-200 overflow-hidden flex"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.45 }}
            whileHover={{ boxShadow: "0 8px 20px rgba(0,0,0,0.1)" }}
          >
            <div className="w-2 bg-[#FDB022]"></div>
            <div className="p-6 flex-1">
              <h3 className="text-xl font-bold text-gray-900 mb-4">Progress Description</h3>
              <p className="text-gray-700 leading-relaxed">
                {project.description || 'Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat.'}
              </p>
            </div>
          </motion.div>

          <motion.div
            className="bg-white rounded-xl shadow-sm border-2 border-gray-200 overflow-hidden flex"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.5 }}
            whileHover={{ boxShadow: "0 8px 20px rgba(0,0,0,0.1)" }}
          >
            <div className="w-2 bg-[#FDB022]"></div>
            <div className="p-6 flex-1">
              <div className="mb-4">
                <span className="text-5xl font-bold text-gray-900">{calculateDaysSinceStart()}</span>
                <span className="text-2xl font-semibold text-gray-900"> Days</span>
                <span className="text-sm text-gray-500 ml-2">since started</span>
              </div>
              <div className="space-y-2 text-sm">
                <div>
                  <span className="font-semibold text-gray-700">Date Started : </span>
                  <span className="text-gray-600">
                    {new Date(project.startDate).toLocaleDateString('en-US', {
                      month: 'long',
                      day: 'numeric',
                      year: 'numeric'
                    })}
                  </span>
                </div>
                <div>
                  <span className="font-semibold text-gray-700">Deadline : </span>
                  <span className="text-gray-600">
                    {new Date(project.deadline).toLocaleDateString('en-US', {
                      month: 'long',
                      day: 'numeric',
                      year: 'numeric'
                    })}
                  </span>
                </div>
              </div>
            </div>
          </motion.div>
        </div>

        <motion.div
          className="bg-white rounded-2xl shadow-sm border-2 border-gray-200 p-6 min-h-[500px]"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.55 }}
        >
          <AnimatePresence mode="wait">
            {activeTab === 'OVERVIEW' ? (
              <motion.div
                key="progress"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.3 }}
              >
                <div className="flex items-center gap-4 mb-6">
                  <h3 className="text-2xl font-bold text-gray-900">Progress</h3>
                  <motion.button
                    onClick={handleAddEntry}
                    className="bg-[#FA5426] hover:bg-[#E94A1F] text-white rounded-full flex items-center gap-2 px-5 py-2.5 font-bold text-sm shadow-md transition-all duration-200"
                    whileHover={{ scale: 1.05, boxShadow: "0 8px 20px rgba(250, 84, 38, 0.3)" }}
                    whileTap={{ scale: 0.95 }}
                  >
                    <Plus className="w-5 h-5" strokeWidth={3} />
                    ADD ENTRY
                  </motion.button>
                </div>

                <motion.div
                  className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4"
                  layout
                >
                  <AnimatePresence mode="popLayout">
                    {progressEntries.map((entry, index) => (
                      <motion.div
                        key={entry.id}
                        layout
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.9 }}
                        transition={{
                          duration: 0.3,
                          delay: index * 0.05,
                          layout: { duration: 0.3 }
                        }}
                        whileHover={{
                          y: -5,
                          scale: 1.02,
                          boxShadow: "0 8px 20px rgba(0,0,0,0.1)",
                          transition: { duration: 0.2 }
                        }}
                        whileTap={{ scale: 0.98 }}
                        onClick={() => handleEntryClick(entry)}
                        className="bg-white rounded-xl border-2 border-gray-200 overflow-hidden flex cursor-pointer hover:border-[#FDB022] transition-colors duration-200"
                      >
                        <div className="w-2 bg-[#FDB022]"></div>
                        <div className="p-4 flex-1">
                          <h4 className="text-sm font-bold text-gray-900 uppercase">{entry.date}</h4>
                          {entry.description && (
                            <p className="text-xs text-gray-600 mt-2 line-clamp-2">{entry.description}</p>
                          )}
                        </div>
                      </motion.div>
                    ))}
                  </AnimatePresence>
                </motion.div>
              </motion.div>
            ) : (
              <motion.div
                key="files"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.3 }}
              >
                <div className="flex items-center justify-between mb-6">
                  <h3 className="text-2xl font-bold text-gray-900">Files</h3>
                  <div className="flex items-center gap-3">
                    <input
                      ref={fileInputRef}
                      type="file"
                      multiple
                      accept=".pdf,.doc,.docx,.jpg,.jpeg,.png,.gif,.txt,.xls,.xlsx,.ppt,.pptx"
                      onChange={handleFileUpload}
                      className="hidden"
                    />
                    <motion.button
                      onClick={handleNewFileClick}
                      className="bg-[#FA5426] hover:bg-[#E94A1F] text-white rounded-full flex items-center gap-2 px-5 py-2.5 font-bold text-sm shadow-md transition-all duration-200"
                      whileHover={{ scale: 1.05, boxShadow: "0 8px 20px rgba(250, 84, 38, 0.3)" }}
                      whileTap={{ scale: 0.95 }}
                    >
                      <Upload className="w-5 h-5" strokeWidth={3} />
                      New File
                    </motion.button>
                    <motion.button
                      onClick={handleNewFolder}
                      className="bg-[#FA5426] hover:bg-[#E94A1F] text-white rounded-full flex items-center gap-2 px-5 py-2.5 font-bold text-sm shadow-md transition-all duration-200"
                      whileHover={{ scale: 1.05, boxShadow: "0 8px 20px rgba(250, 84, 38, 0.3)" }}
                      whileTap={{ scale: 0.95 }}
                    >
                      <Plus className="w-5 h-5" strokeWidth={3} />
                      New Folder
                    </motion.button>
                  </div>
                </div>

                {files.length === 0 ? (
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="flex flex-col items-center justify-center py-16 text-gray-400"
                  >
                    <Folder className="w-20 h-20 mb-4 stroke-1" />
                    <p className="text-lg font-medium">No files or folders yet</p>
                    <p className="text-sm mt-1">Upload files or create folders to get started</p>
                  </motion.div>
                ) : (
                  <motion.div
                    className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4"
                    layout
                  >
                    <AnimatePresence mode="popLayout">
                      {files.map((file, index) => (
                        <motion.div
                          key={file.id}
                          layout
                          initial={{ opacity: 0, scale: 0.9, y: 20 }}
                          animate={{ opacity: 1, scale: 1, y: 0 }}
                          exit={{ opacity: 0, scale: 0.9, x: -100 }}
                          transition={{
                            duration: 0.3,
                            delay: index * 0.05,
                            layout: { duration: 0.3 }
                          }}
                          whileHover={{
                            y: -5,
                            scale: 1.02,
                            boxShadow: "0 8px 20px rgba(0,0,0,0.1)",
                            transition: { duration: 0.2 }
                          }}
                          whileTap={{ scale: 0.98 }}
                          className="relative bg-white rounded-xl border-2 border-gray-200 overflow-hidden cursor-pointer hover:border-[#FDB022] transition-colors duration-200 group"
                        >
                          <motion.button
                            onClick={(e) => handleDeleteFile(file.id, e)}
                            className="absolute top-2 right-2 z-10 w-8 h-8 bg-red-500 hover:bg-red-600 text-white rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-200 shadow-lg"
                            whileHover={{ scale: 1.1 }}
                            whileTap={{ scale: 0.9 }}
                          >
                            <X className="w-4 h-4" strokeWidth={3} />
                          </motion.button>

                          <div className="p-4 flex items-center gap-3">
                            <motion.div
                              className="w-12 h-12 bg-gradient-to-br from-gray-100 to-gray-200 rounded-lg flex items-center justify-center flex-shrink-0 shadow-sm"
                              whileHover={{ rotate: [0, -5, 5, 0], transition: { duration: 0.4 } }}
                            >
                              {file.type === 'folder' ? (
                                <Folder className="w-6 h-6 text-[#FDB022]" strokeWidth={2} />
                              ) : (
                                getFileIcon(file.fileType)
                              )}
                            </motion.div>
                            <div className="flex-1 min-w-0">
                              <h4 className="text-sm font-semibold text-gray-900 truncate">{file.name}</h4>
                              {file.type === 'file' && file.size && (
                                <p className="text-xs text-gray-500 mt-0.5">{formatFileSize(file.size)}</p>
                              )}
                              {file.type === 'folder' && (
                                <p className="text-xs text-gray-500 mt-0.5">Folder</p>
                              )}
                            </div>
                          </div>
                        </motion.div>
                      ))}
                    </AnimatePresence>
                  </motion.div>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      </div>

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
