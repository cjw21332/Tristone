import { useState, useEffect, useRef } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, MoreVertical, Edit2, Trash2, ArrowLeft, Folder, FileText, Image as ImageIcon, Upload } from 'lucide-react';
import Sidebar from '../../components/Layout/Sidebar';
import AddEntryModal from '../../components/PortfolioManagement/ProjectProgress/AddEntryModal';
import RenameModal from '../../components/PortfolioManagement/ProjectProgress/RenameModal';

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
  const project = location.state?.project as ProjectData;

  const [activeTab, setActiveTab] = useState<'OVERVIEW' | 'FILES'>('OVERVIEW');
  const [openActionMenu, setOpenActionMenu] = useState<string | null>(null);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isRenameModalOpen, setIsRenameModalOpen] = useState(false);
  const [selectedReportId, setSelectedReportId] = useState<string | null>(null);
  const [selectedFileId, setSelectedFileId] = useState<string | null>(null);
  const [isAddFolderModalOpen, setIsAddFolderModalOpen] = useState(false);
  const [newFolderName, setNewFolderName] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [progressReports, setProgressReports] = useState<ProgressReport[]>([
    { id: '1', name: 'Progress Report 1', dateModified: '1 October 2025' },
    { id: '2', name: 'Progress Report 2', dateModified: '5 October 2025' },
    { id: '3', name: 'Progress Report 3', dateModified: '9 October 2025' },
  ]);

  const [files, setFiles] = useState<FileItem[]>([
    { id: '1', name: 'Agreements', type: 'folder', dateModified: '1 October 2025' },
    { id: '2', name: 'Construction Site Photo', type: 'folder', dateModified: '3 October 2025' },
    { id: '3', name: 'Contract.pdf', type: 'file', dateModified: '6 October 2025', fileType: 'pdf' },
    { id: '4', name: 'Site.png', type: 'file', dateModified: '6 October 2025', fileType: 'png' },
  ]);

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

  const handleAddEntry = () => {
    setIsAddModalOpen(true);
  };

  const handleAddModalSubmit = (title: string, date: string, description: string, photos: string[]) => {
    const newReport: ProgressReport = {
      id: String(Date.now()),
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
    setProgressReports(prev => [...prev, newReport]);
    setIsAddModalOpen(false);
  };

  const handleRename = (reportId: string) => {
    setSelectedReportId(reportId);
    setOpenActionMenu(null);
    setIsRenameModalOpen(true);
  };

  const handleRenameSubmit = (newName: string) => {
    if (selectedReportId) {
      setProgressReports(prev =>
        prev.map(report =>
          report.id === selectedReportId
            ? { ...report, name: newName, title: newName }
            : report
        )
      );
      setIsRenameModalOpen(false);
      setSelectedReportId(null);
    }
  };

  const handleDelete = (reportId: string) => {
    setProgressReports(prev => prev.filter(report => report.id !== reportId));
    setOpenActionMenu(null);
  };

  const handleReportClick = (report: ProgressReport) => {
    navigate(`/progress-entry/${report.id}`, {
      state: {
        entry: {
          id: report.id,
          projectName: project.title,
          progressTitle: report.name,
          date: new Date(report.dateModified).toISOString().split('T')[0],
          description: report.description || 'Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisl ut aliquip ex ea commodo consequat.',
          images: report.photos?.map((photo, index) => ({
            id: String(index + 1),
            name: 'Progress.png',
            url: photo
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

  const handleAddFolderSubmit = () => {
    if (newFolderName.trim()) {
      const newFolder: FileItem = {
        id: String(Date.now()),
        name: newFolderName,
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
    }
  };

  const handleUploadFile = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const uploadedFiles = e.target.files;
    if (uploadedFiles) {
      Array.from(uploadedFiles).forEach((file) => {
        const fileExtension = file.name.split('.').pop()?.toLowerCase() || '';
        const newFile: FileItem = {
          id: String(Date.now() + Math.random()),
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
      });
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  const handleFileRename = (fileId: string) => {
    setSelectedFileId(fileId);
    setOpenActionMenu(null);
    setIsRenameModalOpen(true);
  };

  const handleFileRenameSubmit = (newName: string) => {
    if (selectedFileId) {
      setFiles(prev =>
        prev.map(file =>
          file.id === selectedFileId
            ? { ...file, name: newName }
            : file
        )
      );
      setIsRenameModalOpen(false);
      setSelectedFileId(null);
    }
  };

  const handleFileDelete = (fileId: string) => {
    setFiles(prev => prev.filter(file => file.id !== fileId));
    setOpenActionMenu(null);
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

      <div className="flex-1 ml-[230px] overflow-hidden flex flex-col">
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
              className="bg-white rounded-md border border-gray-300 p-4"
            >
              <label className="block text-xs font-medium text-gray-600 mb-2">Status</label>
              <p className="text-base font-bold text-gray-900">{project.status}</p>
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
                        {progressReports.map((report, index) => (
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
                        ))}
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
                              className="border-b border-gray-100 hover:bg-gray-50 transition-colors duration-150"
                            >
                              <td className="py-3 px-4">
                                <div className="flex items-center gap-3">
                                  {getFileIcon(file)}
                                  <span className="text-sm text-gray-900">{file.name}</span>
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
                                      className="absolute right-8 top-10 bg-white rounded-lg shadow-lg border border-gray-200 py-1 z-20 min-w-[120px]"
                                      onClick={(e) => e.stopPropagation()}
                                    >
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
          </>
        )}
      </AnimatePresence>
    </div>
  );
}
