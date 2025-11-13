import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Plus, X, Image as ImageIcon } from "lucide-react";

interface AddProgressEntryModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (
    entryDate: string,
    description: string,
    percentage: number,
    photos: string[]
  ) => void;
}

export default function AddProgressEntryModal({
  isOpen,
  onClose,
  onSubmit,
}: AddProgressEntryModalProps) {
  const [entryDate, setEntryDate] = useState("");
  const [description, setDescription] = useState("");
  const [progressPercent, setProgressPercent] = useState<number>(0);
  const [photos, setPhotos] = useState<string[]>([]);
  const [error, setError] = useState<string | null>(null);

  const resetForm = () => {
    setEntryDate("");
    setDescription("");
    setProgressPercent(0);
    setPhotos([]);
    setError(null);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!entryDate) {
      setError("Please select an entry date.");
      return;
    }

    if (progressPercent < 0 || progressPercent > 100) {
      setError("Progress percentage must be between 0 and 100.");
      return;
    }

    onSubmit(entryDate, description.trim(), progressPercent, photos);
    resetForm();
  };

  const handleClose = () => {
    resetForm();
    onClose();
  };

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files) return;

    const newPhotos: string[] = [];
    Array.from(files).forEach((file) => {
      if (!file.type.startsWith("image/")) return;
      const reader = new FileReader();
      reader.onloadend = () => {
        newPhotos.push(reader.result as string);
        if (newPhotos.length === files.length) {
          setPhotos((prev) => [...prev, ...newPhotos]);
        }
      };
      reader.readAsDataURL(file);
    });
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

          {/* Modal */}
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              transition={{ duration: 0.25, ease: [0.4, 0, 0.2, 1] }}
              className="w-full max-w-4xl"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="bg-white rounded-2xl shadow-2xl overflow-hidden">
                <form onSubmit={handleSubmit} className="p-10">
                  <div className="grid grid-cols-2 gap-10">
                    {/* Left Column */}
                    <div className="space-y-6">
                      {/* Entry Date */}
                      <div>
                        <label className="block text-sm font-bold text-gray-900 mb-2">
                          Entry Date
                        </label>
                        <motion.input
                          type="date"
                          value={entryDate}
                          onChange={(e) => setEntryDate(e.target.value)}
                          required
                          className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-400 text-sm text-gray-600"
                          whileFocus={{ scale: 1.005 }}
                        />
                      </div>

                      {/* Progress Percentage */}
                      <div>
                        <label className="block text-sm font-bold text-gray-900 mb-2">
                          Progress Percentage
                        </label>
                        <motion.input
                          type="number"
                          min={0}
                          max={100}
                          value={progressPercent}
                          onChange={(e) =>
                            setProgressPercent(Number(e.target.value))
                          }
                          placeholder="Enter percentage (0–100)"
                          required
                          className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-400 text-sm text-gray-600"
                          whileFocus={{ scale: 1.005 }}
                        />
                      </div>

                      {/* Description */}
                      <div>
                        <label className="block text-sm font-bold text-gray-900 mb-2">
                          Work Description
                        </label>
                        <motion.textarea
                          value={description}
                          onChange={(e) => setDescription(e.target.value)}
                          placeholder="Enter project progress details..."
                          rows={8}
                          required
                          className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-400 resize-none text-sm text-gray-600"
                          whileFocus={{ scale: 1.005 }}
                        />
                      </div>
                    </div>

                    {/* Right Column — Upload Photos */}
                    <div>
                      <label className="block text-sm font-bold text-gray-900 mb-2 text-center">
                        Upload Photos
                      </label>
                      <div className="border border-gray-300 rounded-lg p-8 h-[365px] flex flex-col bg-white">
                        <div className="flex-1 mb-6 overflow-y-auto pr-2">
                          {photos.length > 0 ? (
                            <div className="grid grid-cols-2 gap-3 auto-rows-min">
                              <AnimatePresence mode="popLayout">
                                {photos.map((photo, index) => (
                                  <motion.div
                                    key={index}
                                    layout
                                    initial={{ opacity: 0, scale: 0.6 }}
                                    animate={{ opacity: 1, scale: 1 }}
                                    exit={{ opacity: 0, scale: 0.6 }}
                                    transition={{
                                      duration: 0.25,
                                      type: "spring",
                                      stiffness: 280,
                                      damping: 22,
                                    }}
                                    className="relative aspect-square bg-gray-100 rounded-xl overflow-hidden shadow-sm"
                                  >
                                    <img
                                      src={photo}
                                      alt={`Upload ${index + 1}`}
                                      className="w-full h-full object-cover"
                                    />
                                    <motion.button
                                      type="button"
                                      onClick={() => removePhoto(index)}
                                      className="absolute top-1.5 right-1.5 bg-red-500 text-white rounded-full p-1 shadow-lg"
                                      whileHover={{
                                        scale: 1.1,
                                        backgroundColor: "#DC2626",
                                      }}
                                      whileTap={{ scale: 0.9 }}
                                    >
                                      <X className="w-3.5 h-3.5" strokeWidth={3} />
                                    </motion.button>
                                  </motion.div>
                                ))}
                              </AnimatePresence>
                            </div>
                          ) : (
                            <div className="h-full flex items-center justify-center">
                              <ImageIcon
                                className="w-16 h-16 text-gray-400"
                                strokeWidth={1.5}
                              />
                            </div>
                          )}
                        </div>

                        <div className="flex justify-center">
                          <motion.label
                            htmlFor="photo-upload"
                            className="bg-[#FA5426] hover:bg-[#E94A1F] text-white rounded-full px-8 py-2.5 font-bold text-sm shadow-md cursor-pointer inline-flex items-center gap-2 uppercase tracking-wide"
                            whileHover={{
                              scale: 1.05,
                              boxShadow:
                                "0 8px 20px rgba(250, 84, 38, 0.35)",
                              y: -1,
                            }}
                            whileTap={{ scale: 0.97 }}
                          >
                            <Plus className="w-4 h-4" strokeWidth={3.5} /> Add Photo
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
                    </div>
                  </div>

                  {/* Error message */}
                  {error && (
                    <p className="text-red-600 text-center text-sm mt-4 font-medium">
                      {error}
                    </p>
                  )}

                  {/* Buttons */}
                  <div className="flex justify-center gap-5 mt-8">
                    <motion.button
                      type="button"
                      onClick={handleClose}
                      className="px-16 py-3 bg-red-600 hover:bg-red-700 text-white rounded-full font-bold text-sm shadow-md"
                      whileHover={{
                        scale: 1.04,
                        boxShadow: "0 8px 20px rgba(220, 38, 38, 0.35)",
                      }}
                      whileTap={{ scale: 0.97 }}
                    >
                      Cancel
                    </motion.button>
                    <motion.button
                      type="submit"
                      className="px-12 py-3 bg-green-600 hover:bg-green-700 text-white rounded-full font-bold text-sm shadow-md"
                      whileHover={{
                        scale: 1.04,
                        boxShadow: "0 8px 20px rgba(22, 163, 74, 0.35)",
                      }}
                      whileTap={{ scale: 0.97 }}
                    >
                      Add Progress
                    </motion.button>
                  </div>
                </form>
              </div>
            </motion.div>
          </div>
        </>
      )}
    </AnimatePresence>
  );
}
