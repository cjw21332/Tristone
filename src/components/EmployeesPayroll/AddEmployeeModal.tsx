import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronDown } from 'lucide-react';

interface AddEmployeeModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (employeeData: EmployeeData) => void;
  editMode?: boolean;
  initialData?: EmployeeData;
}

export interface EmployeeData {
  name: string;
  position: string;
  rate: number;
  daysWorked: number;
  overtimeHours: number;
  overtimeRate: number;
}

const POSITIONS = [
  'Foreman',
  'Engineer',
  'Laborer',
  'Carpenter',
  'Electrician',
  'Plumber',
  'Mason',
  'Welder',
  'Operator',
  'Helper'
];

export default function AddEmployeeModal({ isOpen, onClose, onSubmit, editMode = false, initialData }: AddEmployeeModalProps) {
  const [formData, setFormData] = useState<EmployeeData>({
    name: '',
    position: '',
    rate: 0,
    daysWorked: 0,
    overtimeHours: 0,
    overtimeRate: 0
  });

  useEffect(() => {
    if (isOpen && editMode && initialData) {
      setFormData(initialData);
    } else if (isOpen && !editMode) {
      setFormData({
        name: '',
        position: '',
        rate: 0,
        daysWorked: 0,
        overtimeHours: 0,
        overtimeRate: 0
      });
    }
  }, [isOpen, editMode, initialData]);

  const handleChange = (field: keyof EmployeeData, value: string | number) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit(formData);
    setFormData({
      name: '',
      position: '',
      rate: 0,
      daysWorked: 0,
      overtimeHours: 0,
      overtimeRate: 0
    });
  };

  const handleCancel = () => {
    setFormData({
      name: '',
      position: '',
      rate: 0,
      daysWorked: 0,
      overtimeHours: 0,
      overtimeRate: 0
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
              className="bg-white rounded-lg shadow-2xl w-full max-w-sm"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="p-6">
                <h2 className="text-xl font-bold text-gray-900 text-center mb-6">{editMode ? 'Edit Employee' : 'Add Employee'}</h2>

                <form onSubmit={handleSubmit} className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-900 mb-1.5">
                      Name
                    </label>
                    <input
                      type="text"
                      value={formData.name}
                      onChange={(e) => handleChange('name', e.target.value)}
                      className="w-full px-3 py-2 border border-[#FA5426] rounded focus:outline-none focus:ring-1 focus:ring-[#FA5426] transition-all duration-200 text-sm"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-900 mb-1.5">
                      Position
                    </label>
                    <div className="relative">
                      <select
                        value={formData.position}
                        onChange={(e) => handleChange('position', e.target.value)}
                        className="w-full px-3 py-2 border border-[#FA5426] rounded focus:outline-none focus:ring-1 focus:ring-[#FA5426] appearance-none bg-white transition-all duration-200 text-sm"
                        required
                      >
                        <option value=""></option>
                        {POSITIONS.map(pos => (
                          <option key={pos} value={pos}>{pos}</option>
                        ))}
                      </select>
                      <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500 pointer-events-none" />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-sm font-medium text-gray-900 mb-1.5">
                        Rate
                      </label>
                      <input
                        type="number"
                        step="0.01"
                        value={formData.rate || ''}
                        onChange={(e) => handleChange('rate', parseFloat(e.target.value) || 0)}
                        className="w-full px-3 py-2 border border-[#FA5426] rounded focus:outline-none focus:ring-1 focus:ring-[#FA5426] transition-all duration-200 text-sm"
                        required
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-900 mb-1.5">
                        Days Worked
                      </label>
                      <input
                        type="number"
                        step="0.5"
                        value={formData.daysWorked || ''}
                        onChange={(e) => handleChange('daysWorked', parseFloat(e.target.value) || 0)}
                        className="w-full px-3 py-2 border border-[#FA5426] rounded focus:outline-none focus:ring-1 focus:ring-[#FA5426] transition-all duration-200 text-sm"
                        required
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-sm font-medium text-gray-900 mb-1.5">
                        Overtime Hours
                      </label>
                      <input
                        type="number"
                        step="0.5"
                        value={formData.overtimeHours || ''}
                        onChange={(e) => handleChange('overtimeHours', parseFloat(e.target.value) || 0)}
                        className="w-full px-3 py-2 border border-[#FA5426] rounded focus:outline-none focus:ring-1 focus:ring-[#FA5426] transition-all duration-200 text-sm"
                        required
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-900 mb-1.5">
                        Overtime Rate
                      </label>
                      <input
                        type="number"
                        step="0.01"
                        value={formData.overtimeRate || ''}
                        onChange={(e) => handleChange('overtimeRate', parseFloat(e.target.value) || 0)}
                        className="w-full px-3 py-2 border border-[#FA5426] rounded focus:outline-none focus:ring-1 focus:ring-[#FA5426] transition-all duration-200 text-sm"
                        required
                      />
                    </div>
                  </div>

                  <div className="flex items-center gap-3 pt-4">
                    <motion.button
                      type="button"
                      onClick={handleCancel}
                      className="flex-1 bg-white hover:bg-gray-50 text-gray-700 font-medium py-2 px-4 rounded border border-gray-300 transition-all duration-200 text-sm"
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                    >
                      Cancel
                    </motion.button>

                    <motion.button
                      type="submit"
                      className="flex-1 bg-[#FA5426] hover:bg-[#E94A1F] text-white font-bold py-2 px-4 rounded transition-all duration-200 text-sm shadow-sm"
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
