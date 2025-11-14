import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X } from 'lucide-react';

interface AddProjectModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (projectData: ProjectData) => void;
}

export interface ProjectData {
  title: string;
  client: string;
  startDate: string;
  deadline: string;
  siteLocation: string;
  description: string;
}

export default function AddProjectModal({ isOpen, onClose, onSubmit }: AddProjectModalProps) {
  const [formData, setFormData] = useState<ProjectData>({
    title: '',
    client: '',
    startDate: '',
    deadline: '',
    siteLocation: '',
    description: ''
  });

  const formatDateInput = (value: string) => {
    const numbers = value.replace(/\D/g, '');

    if (numbers.length <= 2) {
      return numbers;
    } else if (numbers.length <= 4) {
      return `${numbers.slice(0, 2)}/${numbers.slice(2)}`;
    } else {
      return `${numbers.slice(0, 2)}/${numbers.slice(2, 4)}/${numbers.slice(4, 8)}`;
    }
  };

  const isValidDate = (dateString: string): boolean => {
    if (dateString.length !== 10) return false;

    const [month, day, year] = dateString.split('/').map(num => parseInt(num, 10));

    if (!month || !day || !year) return false;
    if (month < 1 || month > 12) return false;
    if (day < 1 || day > 31) return false;
    if (year < 1900 || year > 2100) return false;

    const date = new Date(year, month - 1, day);
    return date.getFullYear() === year &&
           date.getMonth() === month - 1 &&
           date.getDate() === day;
  };

  const handleChange = (field: keyof ProjectData, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleDateChange = (field: 'startDate' | 'deadline', value: string) => {
    const formatted = formatDateInput(value);
    setFormData(prev => ({ ...prev, [field]: formatted }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!isValidDate(formData.startDate)) {
      alert('Please enter a valid Start Date in MM/DD/YYYY format');
      return;
    }

    if (!isValidDate(formData.deadline)) {
      alert('Please enter a valid Deadline in MM/DD/YYYY format');
      return;
    }

    onSubmit(formData);
    setFormData({
      title: '',
      client: '',
      startDate: '',
      deadline: '',
      siteLocation: '',
      description: ''
    });
  };

  const handleCancel = () => {
    setFormData({
      title: '',
      client: '',
      startDate: '',
      deadline: '',
      siteLocation: '',
      description: ''
    });
    onClose();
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
            className="fixed inset-0 bg-black/50 backdrop-blur-sm z-40"
            onClick={handleCancel}
          />

          <div className="fixed inset-0 flex items-center justify-center z-50 p-8">
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              transition={{ duration: 0.3, ease: "easeOut" }}
              className="bg-white rounded-3xl shadow-2xl w-full max-w-5xl"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="p-12">
                <form onSubmit={handleSubmit} className="space-y-8">
                  <div className="grid grid-cols-3 gap-8">
                    <div>
                      <label className="block text-sm font-semibold text-gray-900 mb-3">
                        Project Title
                      </label>
                      <input
                        type="text"
                        value={formData.title}
                        onChange={(e) => handleChange('title', e.target.value)}
                        placeholder="Enter Project Title"
                        className="w-full px-5 py-3.5 rounded-lg border border-gray-300 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 outline-none transition-all duration-200 text-sm placeholder:text-gray-400"
                        required
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-semibold text-gray-900 mb-3">
                        Start Date
                      </label>
                      <input
                        type="text"
                        value={formData.startDate}
                        onChange={(e) => handleDateChange('startDate', e.target.value)}
                        placeholder="MM/DD/YYYY"
                        maxLength={10}
                        className="w-full px-5 py-3.5 rounded-lg border border-gray-300 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 outline-none transition-all duration-200 text-sm placeholder:text-gray-400"
                        required
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-semibold text-gray-900 mb-3">
                        Deadline
                      </label>
                      <input
                        type="text"
                        value={formData.deadline}
                        onChange={(e) => handleDateChange('deadline', e.target.value)}
                        placeholder="MM/DD/YYYY"
                        maxLength={10}
                        className="w-full px-5 py-3.5 rounded-lg border border-gray-300 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 outline-none transition-all duration-200 text-sm placeholder:text-gray-400"
                        required
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-8">
                    <div>
                      <label className="block text-sm font-semibold text-gray-900 mb-3">
                        Client
                      </label>
                      <input
                        type="text"
                        value={formData.client}
                        onChange={(e) => handleChange('client', e.target.value)}
                        placeholder="Enter Client's Name"
                        className="w-full px-5 py-3.5 rounded-lg border border-gray-300 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 outline-none transition-all duration-200 text-sm placeholder:text-gray-400"
                        required
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-semibold text-gray-900 mb-3">
                        Site Location
                      </label>
                      <input
                        type="text"
                        value={formData.siteLocation}
                        onChange={(e) => handleChange('siteLocation', e.target.value)}
                        placeholder="Enter Construction Site Address"
                        className="w-full px-5 py-3.5 rounded-lg border border-gray-300 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 outline-none transition-all duration-200 text-sm placeholder:text-gray-400"
                        required
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-gray-900 mb-3">
                      Project Description
                    </label>
                    <textarea
                      value={formData.description}
                      onChange={(e) => handleChange('description', e.target.value)}
                      placeholder="Enter Project Description"
                      rows={6}
                      className="w-full px-5 py-3.5 rounded-lg border border-gray-300 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 outline-none transition-all duration-200 text-sm placeholder:text-gray-400 resize-none"
                      required
                    />
                  </div>

                  <div className="flex items-center justify-center gap-6 pt-6">
                    <motion.button
                      type="button"
                      onClick={handleCancel}
                      className="bg-red-600 hover:bg-red-700 text-white font-bold py-3.5 px-16 rounded-full shadow-lg transition-all duration-200 text-sm"
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                    >
                      Cancel
                    </motion.button>

                    <motion.button
                      type="submit"
                      className="bg-green-600 hover:bg-green-700 text-white font-bold py-3.5 px-16 rounded-full shadow-lg transition-all duration-200 text-sm"
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                    >
                      Add Project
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
