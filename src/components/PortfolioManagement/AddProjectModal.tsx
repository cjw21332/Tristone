import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, ChevronDown } from 'lucide-react';
import { API_BASE_URL } from '../../utils/apiConfig';
import { PROJECT_CATEGORIES } from '../../constants/projectCategories';

interface AddProjectModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (projectData: ProjectData) => void;
  editMode?: boolean;
  initialData?: ProjectData;
}

export interface ProjectData {
  id?: string;
  title: string;
  client: string;
  startDate: string;
  deadline: string;
  siteLocation: string;
  description: string;
  category?: string;
}

export default function AddProjectModal({ isOpen, onClose, onSubmit, editMode = false, initialData }: AddProjectModalProps) {
  const [formData, setFormData] = useState<ProjectData>({
    title: '',
    client: '',
    startDate: '',
    deadline: '',
    siteLocation: '',
    description: '',
    category: 'Residential Projects'
  });

  // Update form data when modal opens with initial data
  useEffect(() => {
    if (isOpen && editMode && initialData) {
      setFormData(initialData);
    } else if (isOpen && !editMode) {
      setFormData({
        title: '',
        client: '',
        startDate: '',
        deadline: '',
        siteLocation: '',
        description: '',
        category: 'Residential Projects'
      });
    }
  }, [isOpen, editMode, initialData]);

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

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!isValidDate(formData.startDate)) {
      alert('Please enter a valid Start Date in MM/DD/YYYY format');
      return;
    }

    if (!isValidDate(formData.deadline)) {
      alert('Please enter a valid Deadline in MM/DD/YYYY format');
      return;
    }

    try {
      let response;

      if (editMode && initialData?.id) {
        // Update existing project
        response = await fetch(`${API_BASE_URL}/api/projects/${initialData.id}`, {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            projectName: formData.title,
            location: formData.siteLocation,
            client: formData.client,
            startDate: formData.startDate,
            endDate: formData.deadline,
            description: formData.description
          })
        });
      } else {
        // Create new project
        response = await fetch(`${API_BASE_URL}/api/projects/add`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            projectName: formData.title,
            location: formData.siteLocation,
            client: formData.client,
            startDate: formData.startDate,
            endDate: formData.deadline,
            description: formData.description,
            category: formData.category || 'Residential Projects'
          })
        });
      }

      const data = await response.json();

      if (response.ok && data.success) {
        onSubmit(formData);
        setFormData({
          title: '',
          client: '',
          startDate: '',
          deadline: '',
          siteLocation: '',
          description: ''
        });
      } else {
        alert(data.message || `Failed to ${editMode ? 'update' : 'create'} project. Please try again.`);
      }
    } catch (error) {
      console.error('Error submitting project:', error);
      alert(`An error occurred while ${editMode ? 'updating' : 'creating'} the project. Please check your connection and try again.`);
    }
  };

  const handleCancel = () => {
    setFormData({
      title: '',
      client: '',
      startDate: '',
      deadline: '',
      siteLocation: '',
      description: '',
      category: 'Residential Projects'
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

          <div className="fixed inset-0 flex items-center justify-center z-50 p-4">
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              transition={{ duration: 0.3, ease: "easeOut" }}
              className="bg-white rounded-lg shadow-2xl w-full max-w-md"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="p-6">
                <h2 className="text-xl font-bold text-gray-900 mb-6 text-center">{editMode ? 'Update Project' : 'Add Project'}</h2>

                <form onSubmit={handleSubmit} className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-900 mb-1.5">
                      Project Name
                    </label>
                    <input
                      type="text"
                      value={formData.title}
                      onChange={(e) => handleChange('title', e.target.value)}
                      className="w-full px-3 py-2 rounded border border-gray-300 focus:border-[#FA5426] focus:ring-1 focus:ring-[#FA5426] outline-none transition-all duration-200 text-sm"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-900 mb-1.5">
                      Location
                    </label>
                    <input
                      type="text"
                      value={formData.siteLocation}
                      onChange={(e) => handleChange('siteLocation', e.target.value)}
                      className="w-full px-3 py-2 rounded border border-gray-300 focus:border-[#FA5426] focus:ring-1 focus:ring-[#FA5426] outline-none transition-all duration-200 text-sm"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-900 mb-1.5">
                      Client
                    </label>
                    <input
                      type="text"
                      value={formData.client}
                      onChange={(e) => handleChange('client', e.target.value)}
                      className="w-full px-3 py-2 rounded border border-gray-300 focus:border-[#FA5426] focus:ring-1 focus:ring-[#FA5426] outline-none transition-all duration-200 text-sm"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-900 mb-1.5">
                      Project Category
                    </label>
                    <div className="relative">
                      <select
                        value={formData.category || 'Residential Projects'}
                        onChange={(e) => handleChange('category', e.target.value)}
                        className="w-full px-3 py-2 rounded border border-gray-300 focus:border-[#FA5426] focus:ring-1 focus:ring-[#FA5426] outline-none transition-all duration-200 text-sm appearance-none bg-white pr-10"
                        required
                      >
                        {PROJECT_CATEGORIES.map(category => (
                          <option key={category} value={category}>{category}</option>
                        ))}
                      </select>
                      <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500 pointer-events-none" />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-900 mb-1.5">
                        Start Date
                      </label>
                      <input
                        type="text"
                        value={formData.startDate}
                        onChange={(e) => handleDateChange('startDate', e.target.value)}
                        placeholder="MM/DD/YYYY"
                        maxLength={10}
                        className="w-full px-3 py-2 rounded border border-gray-300 focus:border-[#FA5426] focus:ring-1 focus:ring-[#FA5426] outline-none transition-all duration-200 text-sm"
                        required
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-900 mb-1.5">
                        End Date
                      </label>
                      <input
                        type="text"
                        value={formData.deadline}
                        onChange={(e) => handleDateChange('deadline', e.target.value)}
                        placeholder="MM/DD/YYYY"
                        maxLength={10}
                        className="w-full px-3 py-2 rounded border border-gray-300 focus:border-[#FA5426] focus:ring-1 focus:ring-[#FA5426] outline-none transition-all duration-200 text-sm"
                        required
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-900 mb-1.5">
                      Description
                    </label>
                    <textarea
                      value={formData.description}
                      onChange={(e) => handleChange('description', e.target.value)}
                      rows={4}
                      className="w-full px-3 py-2 rounded border border-gray-300 focus:border-[#FA5426] focus:ring-1 focus:ring-[#FA5426] outline-none transition-all duration-200 text-sm resize-none"
                      required
                    />
                  </div>

                  <div className="flex items-center gap-3 pt-4">
                    <motion.button
                      type="button"
                      onClick={handleCancel}
                      className="flex-1 bg-white hover:bg-gray-50 text-gray-700 font-medium py-2.5 px-4 rounded border border-gray-300 transition-all duration-200 text-sm"
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                    >
                      Cancel
                    </motion.button>

                    <motion.button
                      type="submit"
                      className="flex-1 bg-[#FA5426] hover:bg-[#E94A1F] text-white font-medium py-2.5 px-4 rounded transition-all duration-200 text-sm"
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                    >
                      {editMode ? 'Update' : 'Submit'}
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
