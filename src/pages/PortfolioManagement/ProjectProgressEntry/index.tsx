import { useNavigate, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Image as ImageIcon, ZoomIn } from 'lucide-react';
import { useState } from 'react';
import { API_BASE_URL } from '../../../utils/apiConfig';

interface ProgressEntry {
  id: string;
  date: string;
  description: string;
  photos?: string[];
  projectTitle?: string;
}

export default function ProjectProgressEntry() {
  const navigate = useNavigate();
  const location = useLocation();
  const entry = location.state?.entry as ProgressEntry;
  const projectTitle = location.state?.projectTitle as string;
  const [selectedPhoto, setSelectedPhoto] = useState<string | null>(null);

  if (!entry) {
    navigate(-1);
    return null;
  }

  const handleGoBack = () => {
    navigate(-1);
  };

  const formatDate = (dateString: string) => {
    const months = [
      'January', 'February', 'March', 'April', 'May', 'June',
      'July', 'August', 'September', 'October', 'November', 'December'
    ];

    const parts = dateString.split(' ');
    if (parts.length === 3) {
      const month = months.indexOf(parts[0].charAt(0) + parts[0].slice(1).toLowerCase());
      const day = parseInt(parts[1].replace(',', ''));
      const year = parseInt(parts[2]);

      if (month !== -1 && !isNaN(day) && !isNaN(year)) {
        return `${months[month]} ${day}, ${year}`;
      }
    }

    return dateString;
  };

  const displayPhotos = entry.photos?.map(photo => API_BASE_URL + photo) || [];

  return (
    <div className="h-screen bg-gray-50 overflow-hidden flex flex-col">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 sm:py-6 flex-1 flex flex-col overflow-hidden">
        {/* Header */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 sm:gap-4 mb-4 sm:mb-6 flex-shrink-0">
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.4 }}
            className="flex-shrink-0"
          >
            <img
              src="/for-login-logo.png"
              alt="TRI-STONE Construction Services"
              className="h-10 sm:h-12 w-auto"
            />
          </motion.div>

          <motion.h1
            className="text-xl sm:text-2xl font-bold text-gray-900 text-center"
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.1 }}
          >
            Project Progress Entry
          </motion.h1>

          <motion.button
            onClick={handleGoBack}
            className="bg-[#FA5426] hover:bg-[#E94A1F] text-white rounded-full px-6 sm:px-8 py-2.5 font-bold text-sm uppercase tracking-wide shadow-md transition-all duration-200 flex-shrink-0"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.4, delay: 0.2 }}
            whileHover={{ scale: 1.05, boxShadow: "0 10px 25px rgba(250, 84, 38, 0.3)" }}
            whileTap={{ scale: 0.95 }}
          >
            GO BACK
          </motion.button>
        </div>

        {/* First Row: Project Title and Date */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 sm:gap-4 mb-3 sm:mb-4 flex-shrink-0">
          {/* Project Title Card */}
          <motion.div
            className="bg-white rounded-xl shadow-sm border-2 border-gray-200 overflow-hidden flex"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.3 }}
            whileHover={{
              boxShadow: "0 8px 20px rgba(0,0,0,0.1)",
              scale: 1.01,
              transition: { duration: 0.2 }
            }}
          >
            <div className="w-2 bg-[#FDB022]"></div>
            <div className="p-3 sm:p-4 flex-1">
              <h2 className="text-base sm:text-lg font-bold text-gray-900">
                {projectTitle || 'Project Title 1'}
              </h2>
            </div>
          </motion.div>

          {/* Date Card */}
          <motion.div
            className="bg-white rounded-xl shadow-sm border-2 border-gray-200 overflow-hidden flex"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.35 }}
            whileHover={{
              boxShadow: "0 8px 20px rgba(0,0,0,0.1)",
              scale: 1.01,
              transition: { duration: 0.2 }
            }}
          >
            <div className="w-2 bg-[#FDB022]"></div>
            <div className="p-3 sm:p-4 flex-1">
              <h2 className="text-base sm:text-lg font-bold text-gray-900">
                {formatDate(entry.date)}
              </h2>
            </div>
          </motion.div>
        </div>

        {/* Progress Description Card - Takes remaining space */}
        <motion.div
          className="bg-white rounded-xl shadow-sm border-2 border-gray-200 overflow-hidden flex flex-1 min-h-0"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.4 }}
          whileHover={{
            boxShadow: "0 8px 20px rgba(0,0,0,0.1)",
            transition: { duration: 0.2 }
          }}
        >
          <div className="w-2 bg-[#FDB022] flex-shrink-0"></div>
          <div className="p-4 sm:p-6 flex-1 flex flex-col overflow-hidden">
            <h3 className="text-base sm:text-lg font-bold text-gray-900 mb-3 sm:mb-4 flex-shrink-0">Progress Description</h3>

            {/* Single Scrollable Container - Description + Photos share ONE scrollbar */}
            <div
              className="flex-1 overflow-y-auto pr-2 custom-scrollbar"
              style={{
                scrollbarWidth: 'thin',
                scrollbarColor: '#FDB022 #f3f4f6'
              }}
            >
              {/* Description Text */}
              <div className="text-gray-700 leading-relaxed text-justify mb-6">
                {entry.description ||
                  'Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat. Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat. Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat.'
                }
              </div>

              {/* Photo Grid - Part of the same scrollable content */}
              {displayPhotos.length > 0 ? (
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-2 sm:gap-3 pb-2">
                  {displayPhotos.map((photo, index) => (
                    <motion.div
                      key={index}
                      className="relative aspect-square bg-gray-200 rounded-lg overflow-hidden group cursor-pointer shadow-sm hover:shadow-xl"
                      initial={{ opacity: 0, scale: 0.8, y: 20 }}
                      animate={{ opacity: 1, scale: 1, y: 0 }}
                      transition={{
                        duration: 0.4,
                        delay: 0.5 + index * 0.05,
                        type: "spring",
                        stiffness: 100
                      }}
                      whileHover={{
                        scale: 1.05,
                        zIndex: 10,
                        transition: { duration: 0.2 }
                      }}
                      whileTap={{ scale: 0.95 }}
                      onClick={() => setSelectedPhoto(photo)}
                    >
                      {photo ? (
                        <>
                          <img
                            src={photo}
                            alt={`Progress photo ${index + 1}`}
                            className="w-full h-full object-cover transition-all duration-300 group-hover:scale-110 group-hover:brightness-75"
                          />
                          <motion.div
                            className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-40 transition-all duration-300 flex items-center justify-center"
                            initial={{ opacity: 0 }}
                            whileHover={{ opacity: 1 }}
                          >
                            <ZoomIn className="w-6 h-6 sm:w-8 sm:h-8 text-white opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                          </motion.div>
                        </>
                      ) : (
                        <motion.div
                          className="w-full h-full flex items-center justify-center"
                          initial={{ opacity: 0.5 }}
                          whileHover={{ opacity: 1 }}
                          transition={{ duration: 0.2 }}
                        >
                          <ImageIcon
                            className="w-8 h-8 sm:w-10 sm:h-10 text-gray-400 transition-colors duration-200 group-hover:text-gray-600"
                            strokeWidth={1.5}
                          />
                        </motion.div>
                      )}
                    </motion.div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8 text-gray-400">
                  <ImageIcon className="w-12 h-12 sm:w-16 sm:h-16 mx-auto mb-3 sm:mb-4 opacity-50" />
                  <p className="text-xs sm:text-sm">No photos uploaded yet</p>
                </div>
              )}
            </div>
          </div>
        </motion.div>
      </div>

      {/* Photo Modal */}
      {selectedPhoto && (
        <motion.div
          className="fixed inset-0 bg-black bg-opacity-90 z-50 flex items-center justify-center p-4"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={() => setSelectedPhoto(null)}
        >
          <motion.div
            className="relative max-w-6xl max-h-[90vh] w-full"
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.8, opacity: 0 }}
            transition={{ type: "spring", stiffness: 200, damping: 25 }}
            onClick={(e) => e.stopPropagation()}
          >
            <img
              src={selectedPhoto}
              alt="Full size preview"
              className="w-full h-full object-contain rounded-lg"
            />
            <button
              onClick={() => setSelectedPhoto(null)}
              className="absolute top-4 right-4 bg-white bg-opacity-20 hover:bg-opacity-30 backdrop-blur-sm text-white rounded-full p-3 transition-all duration-200"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </motion.div>
        </motion.div>
      )}

      <style>{`
        .custom-scrollbar::-webkit-scrollbar {
          width: 8px;
        }

        .custom-scrollbar::-webkit-scrollbar-track {
          background: #f3f4f6;
          border-radius: 4px;
        }

        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: #FDB022;
          border-radius: 4px;
          transition: background 0.2s;
        }

        .custom-scrollbar::-webkit-scrollbar-thumb:hover {
          background: #F59E0B;
        }

        .custom-scrollbar::-webkit-scrollbar-thumb:active {
          background: #D97706;
        }
      `}</style>
    </div>
  );
}
