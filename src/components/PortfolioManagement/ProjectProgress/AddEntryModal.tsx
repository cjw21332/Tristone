import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Upload, X } from 'lucide-react';

interface AddEntryModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (title: string, date: string, description: string, photos: string[]) => void;
}

export default function AddEntryModal({ isOpen, onClose, onSubmit }: AddEntryModalProps) {
  const [progressTitle, setProgressTitle] = useState('');
  const [progressDate, setProgressDate] = useState('');
  const [description, setDescription] = useState('');
  const [photos, setPhotos] = useState<string[]>([]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (progressTitle && progressDate) {
      onSubmit(progressTitle, progressDate, description, photos);
      setProgressTitle('');
      setProgressDate('');
      setDescription('');
      setPhotos([]);
    }
  };

  const handleClose = () => {
    setProgressTitle('');
    setProgressDate('');
    setDescription('');
    setPhotos([]);
    onClose();
  };

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files && photos.length < 2) {
      const remainingSlots = 2 - photos.length;
      const filesToAdd = Array.from(files).slice(0, remainingSlots);
      let loadedCount = 0;
      const newPhotos: string[] = new Array(filesToAdd.length);

      filesToAdd.forEach((file, fileIndex) => {
        const reader = new FileReader();
        reader.onloadend = () => {
          newPhotos[fileIndex] = reader.result as string;
          loadedCount++;
          
          // Only update state once all files are loaded
          if (loadedCount === filesToAdd.length) {
            setPhotos((prev) => [...prev, ...newPhotos.filter(p => p)]);
          }
        };
        reader.onerror = () => {
          loadedCount++;
          if (loadedCount === filesToAdd.length) {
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
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50"
            onClick={handleClose}
          />

          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              transition={{ duration: 0.3 }}
              className="bg-white rounded-lg shadow-2xl w-full max-w-md"
              onClick={(e) => e.stopPropagation()}
            >
              <form onSubmit={handleSubmit} className="p-6">
                <h2 className="text-xl font-bold text-gray-900 mb-5 text-center">Add Entry</h2>

                <div className="space-y-4">
                  <div>
                    <label className="block text-xs font-semibold text-gray-900 mb-1.5">
                      Progress Title
                    </label>
                    <input
                      type="text"
                      value={progressTitle}
                      onChange={(e) => setProgressTitle(e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded focus:outline-none focus:ring-1 focus:ring-[#FA5426] focus:border-[#FA5426] transition-all duration-200 text-sm"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-gray-900 mb-1.5">
                      Progress Date
                    </label>
                    <input
                      type="date"
                      value={progressDate}
                      onChange={(e) => setProgressDate(e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded focus:outline-none focus:ring-1 focus:ring-[#FA5426] focus:border-[#FA5426] transition-all duration-200 text-sm"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-gray-900 mb-1.5">
                      Description
                    </label>
                    <textarea
                      value={description}
                      onChange={(e) => setDescription(e.target.value)}
                      rows={3}
                      className="w-full px-3 py-2 border border-gray-300 rounded focus:outline-none focus:ring-1 focus:ring-[#FA5426] focus:border-[#FA5426] transition-all duration-200 resize-none text-sm"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-gray-900 mb-1.5">
                      Upload Photo
                    </label>
                    <div className="border border-gray-300 rounded p-4">
                      <div className="flex items-center justify-center gap-3 mb-3">
                        {[0, 1].map((index) => (
                          <div
                            key={index}
                            className="relative w-16 h-16 bg-gray-100 rounded flex items-center justify-center border border-gray-200 overflow-hidden"
                          >
                            {photos[index] ? (
                              <>
                                <img
                                  src={photos[index]}
                                  alt={`Upload ${index + 1}`}
                                  className="w-full h-full object-cover"
                                />
                                <button
                                  type="button"
                                  onClick={() => removePhoto(index)}
                                  className="absolute -top-1 -right-1 bg-red-500 text-white rounded-full p-0.5 shadow-lg hover:bg-red-600 transition-colors z-10"
                                >
                                  <X className="w-3 h-3" strokeWidth={3} />
                                </button>
                              </>
                            ) : (
                              <>
                                <Upload className="w-6 h-6 text-gray-400" />
                                <div className="absolute -top-0.5 -right-0.5 w-3.5 h-3.5 bg-red-500 rounded-full flex items-center justify-center">
                                  <X className="w-2 h-2 text-white" strokeWidth={3} />
                                </div>
                              </>
                            )}
                          </div>
                        ))}
                      </div>

                      {photos.length < 2 && (
                        <div className="flex justify-center">
                          <label
                            htmlFor="photo-upload"
                            className="bg-gray-200 hover:bg-gray-300 text-gray-700 rounded px-4 py-1.5 font-medium text-xs cursor-pointer transition-colors duration-200 flex items-center gap-1.5"
                          >
                            <Upload className="w-3 h-3" />
                            Choose File
                          </label>
                          <input
                            id="photo-upload"
                            type="file"
                            accept="image/*"
                            multiple
                            onChange={handlePhotoUpload}
                            className="hidden"
                          />
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center justify-center gap-3 pt-3">
                    <motion.button
                      type="button"
                      onClick={handleClose}
                      className="px-10 py-2 bg-white hover:bg-gray-50 text-gray-700 font-medium rounded border border-gray-300 transition-all duration-200 text-sm"
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                    >
                      Cancel
                    </motion.button>

                    <motion.button
                      type="submit"
                      className="px-10 py-2 bg-[#FA5426] hover:bg-[#E94A1F] text-white font-bold rounded shadow-md transition-all duration-200 text-sm"
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                    >
                      Submit
                    </motion.button>
                  </div>
                </div>
              </form>
            </motion.div>
          </div>
        </>
      )}
    </AnimatePresence>
  );
}
