import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, X, Image as ImageIcon } from 'lucide-react';

interface AddProgressEntryModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (date: string, description: string, photos: string[]) => void;
}

export default function AddProgressEntryModal({ isOpen, onClose, onSubmit }: AddProgressEntryModalProps) {
  const [startDate, setStartDate] = useState('');
  const [description, setDescription] = useState('');
  const [photos, setPhotos] = useState<string[]>([]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (startDate) {
      const formattedDate = new Date(startDate).toLocaleDateString('en-US', {
        month: 'long',
        day: 'numeric',
        year: 'numeric'
      });
      onSubmit(formattedDate, description, photos);
      setStartDate('');
      setDescription('');
      setPhotos([]);
    }
  };

  const handleClose = () => {
    setStartDate('');
    setDescription('');
    setPhotos([]);
    onClose();
  };

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files) {
      const fileArray = Array.from(files);
      let loadedCount = 0;
      const newPhotos: string[] = [];

      fileArray.forEach((file, fileIndex) => {
        const reader = new FileReader();
        reader.onloadend = () => {
          newPhotos[fileIndex] = reader.result as string;
          loadedCount++;
          
          // Only update state once all files are loaded
          if (loadedCount === fileArray.length) {
            setPhotos((prev) => [...prev, ...newPhotos.filter(p => p)]);
          }
        };
        reader.onerror = () => {
          loadedCount++;
          if (loadedCount === fileArray.length) {
            setPhotos((prev) => [...prev, ...newPhotos.filter(p => p)]);
          }
        };
        reader.readAsDataURL(file);
      });
    }
  };

  const removePhoto = (index: number) => {
    setPhotos((prev) => prev.filter((_, i) => i !== index));
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 bg-black/40 backdrop-blur-[2px] z-50"
            onClick={handleClose}
          />

          {/* Modal - Centered on screen */}
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              transition={{
                duration: 0.25,
                ease: [0.4, 0, 0.2, 1]
              }}
              className="w-full max-w-4xl"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="bg-white rounded-2xl shadow-2xl overflow-hidden">
                {/* Form */}
                <form onSubmit={handleSubmit} className="p-10">
                  <div className="grid grid-cols-2 gap-10">
                    {/* Left Column */}
                    <div className="space-y-6">
                      {/* Start Date */}
                      <motion.div
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 0.1, duration: 0.3 }}
                      >
                        <label className="block text-sm font-bold text-gray-900 mb-2">
                          Start Date
                        </label>
                        <motion.input
                          type="text"
                          value={startDate}
                          onChange={(e) => setStartDate(e.target.value)}
                          placeholder="MM/DD/YYYY"
                          onFocus={(e) => {
                            e.target.type = 'date';
                          }}
                          onBlur={(e) => {
                            if (!e.target.value) {
                              e.target.type = 'text';
                            }
                          }}
                          required
                          className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-400 focus:border-transparent transition-all duration-200 text-sm text-gray-600 placeholder:text-gray-400"
                          whileFocus={{ scale: 1.005 }}
                        />
                      </motion.div>

                      {/* Project Description */}
                      <motion.div
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 0.15, duration: 0.3 }}
                      >
                        <label className="block text-sm font-bold text-gray-900 mb-2">
                          Project Description
                        </label>
                        <motion.textarea
                          value={description}
                          onChange={(e) => setDescription(e.target.value)}
                          placeholder="Enter Project Description"
                          rows={9}
                          className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-400 focus:border-transparent transition-all duration-200 resize-none text-sm text-gray-600 placeholder:text-gray-400"
                          whileFocus={{ scale: 1.005 }}
                        />
                      </motion.div>
                    </div>

                    {/* Right Column - Upload Photo */}
                    <motion.div
                      initial={{ opacity: 0, x: 20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 0.2, duration: 0.3 }}
                    >
                      <label className="block text-sm font-bold text-gray-900 mb-2 text-center">
                        Upload Photo
                      </label>
                      <div className="border border-gray-300 rounded-lg p-8 h-[365px] flex flex-col bg-white">
                        {/* Photo Preview Area - Fixed height with internal scroll */}
                        <div className="flex-1 mb-6 overflow-y-auto custom-scrollbar pr-2">
                          {photos.length > 0 ? (
                            <div className="grid grid-cols-2 gap-3 auto-rows-min">
                              <AnimatePresence mode="popLayout">
                                {photos.map((photo, index) => (
                                  <motion.div
                                    key={index}
                                    layout
                                    initial={{ opacity: 0, scale: 0.6, rotate: -5 }}
                                    animate={{ opacity: 1, scale: 1, rotate: 0 }}
                                    exit={{ opacity: 0, scale: 0.6, rotate: 5 }}
                                    transition={{
                                      duration: 0.25,
                                      type: "spring",
                                      stiffness: 280,
                                      damping: 22,
                                      layout: { duration: 0.3 }
                                    }}
                                    className="relative aspect-square bg-gray-100 rounded-xl overflow-hidden shadow-sm"
                                    whileHover={{ scale: 1.05, rotate: 1 }}
                                  >
                                    <img
                                      src={photo}
                                      alt={`Upload ${index + 1}`}
                                      className="w-full h-full object-cover"
                                    />
                                    {/* X button overlapping the image at top-right corner */}
                                    <motion.button
                                      type="button"
                                      onClick={() => removePhoto(index)}
                                      className="absolute top-1.5 right-1.5 bg-red-500 text-white rounded-full p-1 shadow-lg z-20"
                                      initial={{ scale: 0 }}
                                      animate={{ scale: 1 }}
                                      whileHover={{
                                        scale: 1.15,
                                        backgroundColor: "#DC2626",
                                        boxShadow: "0 4px 12px rgba(220, 38, 38, 0.5)"
                                      }}
                                      whileTap={{ scale: 0.9 }}
                                      transition={{ type: "spring", stiffness: 400, damping: 17 }}
                                    >
                                      <X className="w-3.5 h-3.5" strokeWidth={3} />
                                    </motion.button>
                                  </motion.div>
                                ))}
                              </AnimatePresence>
                            </div>
                          ) : (
                            <div className="h-full flex items-center justify-center">
                              <div className="grid grid-cols-2 gap-4">
                                {[1, 2].map((i) => (
                                  <motion.div
                                    key={i}
                                    initial={{ opacity: 0, y: 15 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{
                                      delay: 0.3 + (i * 0.08),
                                      duration: 0.35,
                                      type: "spring",
                                      stiffness: 200
                                    }}
                                    className="w-[100px] h-[100px] bg-gray-200 rounded-xl flex items-center justify-center shadow-inner relative"
                                    whileHover={{ scale: 1.03 }}
                                  >
                                    <motion.div
                                      animate={{
                                        scale: [1, 1.08, 1],
                                        opacity: [0.6, 0.75, 0.6]
                                      }}
                                      transition={{
                                        duration: 2.5,
                                        repeat: Infinity,
                                        delay: i * 0.4
                                      }}
                                    >
                                      <ImageIcon className="w-12 h-12 text-gray-500" strokeWidth={1.5} />
                                    </motion.div>
                                    {/* Red X Circle overlapping at top-right */}
                                    <div className="absolute top-1 right-1 w-5 h-5 bg-red-500 rounded-full flex items-center justify-center shadow-sm">
                                      <X className="w-3 h-3 text-white" strokeWidth={3} />
                                    </div>
                                  </motion.div>
                                ))}
                              </div>
                            </div>
                          )}
                        </div>

                        {/* Add Photo Button */}
                        <div className="flex justify-center">
                          <motion.label
                            htmlFor="photo-upload"
                            className="bg-[#FA5426] hover:bg-[#E94A1F] text-white rounded-full px-8 py-2.5 font-bold text-sm shadow-md cursor-pointer inline-flex items-center gap-2 transition-colors duration-200 uppercase tracking-wide"
                            whileHover={{
                              scale: 1.05,
                              boxShadow: "0 8px 20px rgba(250, 84, 38, 0.35)",
                              y: -1
                            }}
                            whileTap={{ scale: 0.97, y: 0 }}
                            transition={{ type: "spring", stiffness: 400, damping: 17 }}
                          >
                            <motion.div
                              whileHover={{ rotate: 90 }}
                              transition={{ duration: 0.25 }}
                            >
                              <Plus className="w-4 h-4" strokeWidth={3.5} />
                            </motion.div>
                            Add Photo
                          </motion.label>
                          <input
                            id="photo-upload"
                            type="file"
                            accept="image/*"
                            multiple
                            onChange={handlePhotoUpload}
                            className="hidden"
                          />
                        </div>
                      </div>
                    </motion.div>
                  </div>

                  {/* Action Buttons */}
                  <motion.div
                    className="flex justify-center gap-5 mt-8"
                    initial={{ opacity: 0, y: 15 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.3, duration: 0.3 }}
                  >
                    <motion.button
                      type="button"
                      onClick={handleClose}
                      className="px-16 py-3 bg-red-600 hover:bg-red-700 text-white rounded-full font-bold text-sm shadow-md transition-colors duration-200"
                      whileHover={{
                        scale: 1.04,
                        boxShadow: "0 8px 20px rgba(220, 38, 38, 0.35)",
                        y: -1
                      }}
                      whileTap={{ scale: 0.97, y: 0 }}
                      transition={{ type: "spring", stiffness: 400, damping: 17 }}
                    >
                      Cancel
                    </motion.button>
                    <motion.button
                      type="submit"
                      className="px-12 py-3 bg-green-600 hover:bg-green-700 text-white rounded-full font-bold text-sm shadow-md transition-colors duration-200"
                      whileHover={{
                        scale: 1.04,
                        boxShadow: "0 8px 20px rgba(22, 163, 74, 0.35)",
                        y: -1
                      }}
                      whileTap={{ scale: 0.97, y: 0 }}
                      transition={{ type: "spring", stiffness: 400, damping: 17 }}
                    >
                      Add Progress
                    </motion.button>
                  </motion.div>
                </form>
              </div>
            </motion.div>
          </div>
        </>
      )}
    </AnimatePresence>
  );
}
