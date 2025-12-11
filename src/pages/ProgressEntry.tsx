import { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowLeft, Edit2, Plus, Trash2 } from 'lucide-react';
import Sidebar from '../components/Layout/Sidebar';
import { API_BASE_URL } from '../utils/apiConfig';

interface ProgressEntryData {
  id: string;
  projectName: string;
  projectId: string;
  progressTitle: string;
  date: string;
  description: string;
  images: Array<{
    id: string;
    name: string;
    url: string;
  }>;
}

export default function ProgressEntry() {
  const navigate = useNavigate();
  const location = useLocation();
  const entryData = location.state?.entry as ProgressEntryData;

  const [isEditingProgress, setIsEditingProgress] = useState(false);
  const [isEditingDate, setIsEditingDate] = useState(false);
  const [isEditingDescription, setIsEditingDescription] = useState(false);
  const [isDeletingImage, setIsDeletingImage] = useState(false);

  const [projectName] = useState(entryData?.projectName || 'Construction ABC Project');
  const [progressTitle, setProgressTitle] = useState(entryData?.progressTitle || 'Progress Report 1');
  const [date, setDate] = useState(entryData?.date || '2025-10-01');
  const [description, setDescription] = useState(
    entryData?.description ||
    'Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisl ut aliquip ex ea commodo consequat.'
  );
  const [images, setImages] = useState<Array<{ id: string; name: string; url: string }>>(
    entryData?.images || [
      { id: '1', name: 'Progress.png', url: '' },
      { id: '2', name: 'Progress.png', url: '' },
    ]
  );

  const handleBack = () => {
    navigate(-1);
  };

  const handleAddImage = () => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'image/*';
    input.multiple = true;
    input.onchange = (e) => {
      const files = (e.target as HTMLInputElement).files;
      if (files) {
        Array.from(files).forEach((file) => {
          const reader = new FileReader();
          reader.onloadend = () => {
            setImages((prev) => [
              ...prev,
              {
                id: String(Date.now() + Math.random()),
                name: file.name,
                url: reader.result as string,
              },
            ]);
          };
          reader.readAsDataURL(file);
        });
      }
    };
    input.click();
  };

  const handleRemoveImage = async (imageId: string, imageIndex: number) => {
    // If it's an API URL (from database), delete from database
    const image = images.find(img => img.id === imageId);
    if (image && image.url.startsWith('/api') && entryData?.projectId && entryData?.id) {
      setIsDeletingImage(true);
      try {
        const response = await fetch(
          `${API_BASE_URL}/api/projects/${entryData.projectId}/progress-entries/${entryData.id}/photos/${imageIndex}`,
          {
            method: 'DELETE',
            headers: {
              'Content-Type': 'application/json'
            }
          }
        );

        if (!response.ok) {
          throw new Error(`Failed to delete image: ${response.status}`);
        }

        const data = await response.json();
        
        if (data.success) {
          // Remove from local state after successful deletion
          setImages((prev) => prev.filter((img) => img.id !== imageId));
        } else {
          throw new Error(data.message || 'Failed to delete image');
        }
      } catch (err) {
        const errorMessage = err instanceof Error ? err.message : 'Failed to delete image';
        alert(`Error: ${errorMessage}`);
        console.error('Error deleting image:', err);
      } finally {
        setIsDeletingImage(false);
      }
    } else {
      // If it's a local file (not yet uploaded), just remove from state
      setImages((prev) => prev.filter((img) => img.id !== imageId));
    }
  };

  return (
    <div className="flex h-screen bg-gray-50 overflow-hidden">
      <Sidebar activePage="portfolio" />

      <div className="flex-1 ml-[280px] overflow-auto">
        <div className="p-6">
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
            className="flex items-center justify-between mb-6"
          >
            <h1 className="text-2xl font-bold text-gray-900">Progress Entry</h1>

            <motion.button
              onClick={handleBack}
              className="bg-[#FA5426] hover:bg-[#E94A1F] text-white rounded-md px-6 py-2 font-semibold text-sm shadow-md transition-all duration-200 flex items-center gap-2"
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
            >
              <ArrowLeft className="w-4 h-4" />
              Back
            </motion.button>
          </motion.div>

          <div className="grid grid-cols-3 gap-4 mb-4">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: 0.1 }}
              className="bg-white rounded-lg border border-gray-300 p-4"
            >
              <label className="block text-xs font-medium text-gray-600 mb-2">Project Name</label>
              <p className="text-base font-semibold text-gray-900">{projectName}</p>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: 0.15 }}
              className="bg-white rounded-lg border border-gray-300 p-4 relative"
            >
              <label className="block text-xs font-medium text-gray-600 mb-2">Progress</label>
              {isEditingProgress ? (
                <input
                  type="text"
                  value={progressTitle}
                  onChange={(e) => setProgressTitle(e.target.value)}
                  onBlur={() => setIsEditingProgress(false)}
                  className="text-base font-semibold text-gray-900 border-b border-gray-300 focus:outline-none focus:border-[#FA5426] w-full"
                  autoFocus
                />
              ) : (
                <p className="text-base font-semibold text-gray-900">{progressTitle}</p>
              )}
              <button
                onClick={() => setIsEditingProgress(true)}
                className="absolute top-4 right-4 text-gray-400 hover:text-gray-600 transition-colors"
              >
                <Edit2 className="w-4 h-4" />
              </button>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: 0.2 }}
              className="bg-white rounded-lg border border-gray-300 p-4 relative"
            >
              <label className="block text-xs font-medium text-gray-600 mb-2">Date</label>
              {isEditingDate ? (
                <input
                  type="date"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  onBlur={() => setIsEditingDate(false)}
                  className="text-base font-semibold text-gray-900 border-b border-gray-300 focus:outline-none focus:border-[#FA5426] w-full"
                  autoFocus
                />
              ) : (
                <p className="text-base font-semibold text-gray-900">{date}</p>
              )}
              <button
                onClick={() => setIsEditingDate(true)}
                className="absolute top-4 right-4 text-gray-400 hover:text-gray-600 transition-colors"
              >
                <Edit2 className="w-4 h-4" />
              </button>
            </motion.div>
          </div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.25 }}
            className="bg-white rounded-lg border border-gray-300 p-6 relative min-h-[500px]"
          >
            <div className="flex items-center justify-between mb-4">
              <label className="block text-base font-semibold text-gray-900">Progress Description</label>
              <button
                onClick={() => setIsEditingDescription(!isEditingDescription)}
                className="text-gray-400 hover:text-gray-600 transition-colors"
              >
                <Edit2 className="w-4 h-4" />
              </button>
            </div>

            {isEditingDescription ? (
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="w-full text-sm text-gray-700 leading-relaxed border border-gray-300 rounded-lg p-3 focus:outline-none focus:border-[#FA5426] resize-none mb-6"
                rows={4}
              />
            ) : (
              <p className="text-sm text-gray-700 leading-relaxed mb-6">{description}</p>
            )}

            <motion.button
              onClick={handleAddImage}
              className="bg-[#FA5426] hover:bg-[#E94A1F] text-white rounded-md px-4 py-2 font-semibold text-sm shadow-md transition-all duration-200 flex items-center gap-2 mb-6"
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
            >
              <Plus className="w-4 h-4" strokeWidth={2.5} />
              Add Image
            </motion.button>

            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
              {images.map((image, index) => (
                <motion.div
                  key={image.id}
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 0.3, delay: 0.3 + index * 0.05 }}
                  className="relative bg-white rounded-lg border border-gray-300 overflow-hidden shadow-sm"
                >
                  <div className="aspect-square bg-gray-100 flex items-center justify-center relative group">
                    {image.url ? (
                      <>
                        <img 
                          src={image.url.startsWith('/api') ? `${API_BASE_URL}${image.url}` : image.url} 
                          alt={image.name} 
                          className="w-full h-full object-cover"
                          onError={(e) => {
                            console.error(`Failed to load image: ${image.url}`);
                            e.currentTarget.style.display = 'none';
                          }}
                        />
                        {/* Delete Button on Upper Right */}
                        <motion.button
                          onClick={() => handleRemoveImage(image.id, index)}
                          disabled={isDeletingImage}
                          className="absolute top-2 right-2 bg-red-500 hover:bg-red-600 disabled:bg-red-400 text-white rounded-lg p-2 shadow-lg transition-all duration-200 z-10 flex items-center justify-center"
                          whileHover={{ scale: 1.1 }}
                          whileTap={{ scale: 0.95 }}
                        >
                          <Trash2 className="w-4 h-4" />
                        </motion.button>
                      </>
                    ) : (
                      <>
                        <div className="flex flex-col items-center justify-center text-gray-400">
                          <svg
                            className="w-16 h-16 mb-2"
                            fill="none"
                            stroke="currentColor"
                            viewBox="0 0 24 24"
                          >
                            <circle cx="12" cy="12" r="3" strokeWidth="1.5" />
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth="1.5"
                              d="M3 8.5A3.5 3.5 0 016.5 5h11A3.5 3.5 0 0121 8.5v7a3.5 3.5 0 01-3.5 3.5h-11A3.5 3.5 0 013 15.5v-7z"
                            />
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth="1.5"
                              d="M15 9.5h.01"
                            />
                          </svg>
                        </div>
                        {/* Delete Button for empty images */}
                        <motion.button
                          onClick={() => handleRemoveImage(image.id, index)}
                          className="absolute top-2 right-2 bg-red-500 hover:bg-red-600 text-white rounded-lg p-2 shadow-lg transition-all duration-200 z-10 flex items-center justify-center"
                          whileHover={{ scale: 1.1 }}
                          whileTap={{ scale: 0.95 }}
                        >
                          <Trash2 className="w-4 h-4" />
                        </motion.button>
                      </>
                    )}
                  </div>

                  <div className="p-2 border-t border-gray-200 flex items-center justify-center">
                    <span className="text-xs text-gray-600 truncate">{image.name}</span>
                  </div>
                </motion.div>
              ))}
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
}
