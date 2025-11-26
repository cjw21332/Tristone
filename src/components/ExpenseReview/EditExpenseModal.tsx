import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronDown } from 'lucide-react';

interface EditExpenseModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (updatedData: ExpenseFormData) => void;
  initialData: ExpenseFormData;
  projects?: string[];
}

export interface ExpenseFormData {
  projectName: string;
  date: string;
  type: string;
  category: string;
  material: string;
  quantity: string;
  unit: string;
  unitCost: string;
}

const EXPENSE_TYPES = ['Materials', 'Equipment', 'Labor', 'Subcontractor', 'Other'];

const CATEGORIES = [
  'Civil Works',
  'Steelworks',
  'Carpentry',
  'Masonry',
  'Plumbing',
  'Electrical',
  'Mechanical',
  'Structural Steel Work',
  'Aluminum/Glass Work',
  'Excavation/Hauling',
  'Roofing',
  'Painting',
  'Tools & Equipment',
  'Payroll'
];

export default function EditExpenseModal({ isOpen, onClose, onSubmit, initialData, projects = [] }: EditExpenseModalProps) {
  const [formData, setFormData] = useState<ExpenseFormData>(initialData);

  useEffect(() => {
    if (isOpen) {
      setFormData(initialData);
    }
  }, [isOpen, initialData]);

  const handleChange = (field: keyof ExpenseFormData, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit(formData);
  };

  const handleCancel = () => {
    setFormData(initialData);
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
            className="fixed inset-0 bg-black/60 z-50"
            onClick={handleCancel}
          />

          <div className="fixed inset-0 flex items-center justify-center z-50 p-4">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              transition={{ duration: 0.2 }}
              className="bg-white rounded-lg shadow-2xl w-full max-w-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="px-6 py-5 border-b border-gray-200">
                <h2 className="text-xl font-bold text-gray-900">Edit Expense</h2>
              </div>

              <form onSubmit={handleSubmit} className="p-6 space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-semibold text-gray-900 mb-1.5">
                      Project Name
                    </label>
                    <div className="relative">
                      <select
                        value={formData.projectName}
                        onChange={(e) => handleChange('projectName', e.target.value)}
                        className="w-full px-3 py-2 border-2 border-[#FA5426] rounded focus:outline-none focus:ring-0 focus:border-[#FA5426] text-sm text-gray-700 appearance-none bg-white pr-10"
                        required
                      >
                        {projects.filter(p => p !== 'Select Project').map(project => (
                          <option key={project} value={project}>{project}</option>
                        ))}
                      </select>
                      <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500 pointer-events-none" />
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-gray-900 mb-1.5">
                      Date
                    </label>
                    <input
                      type="date"
                      value={formData.date}
                      onChange={(e) => handleChange('date', e.target.value)}
                      className="w-full px-3 py-2 border-2 border-[#FA5426] rounded focus:outline-none focus:ring-0 focus:border-[#FA5426] text-sm text-gray-700"
                      required
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-semibold text-gray-900 mb-1.5">
                      Type of Expense
                    </label>
                    <div className="relative">
                      <select
                        value={formData.type}
                        onChange={(e) => handleChange('type', e.target.value)}
                        className="w-full px-3 py-2 border-2 border-[#FA5426] rounded focus:outline-none focus:ring-0 focus:border-[#FA5426] text-sm text-gray-700 appearance-none bg-white pr-10"
                        required
                      >
                        {EXPENSE_TYPES.map(type => (
                          <option key={type} value={type}>{type}</option>
                        ))}
                      </select>
                      <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500 pointer-events-none" />
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-gray-900 mb-1.5">
                      Category
                    </label>
                    <div className="relative">
                      <select
                        value={formData.category}
                        onChange={(e) => handleChange('category', e.target.value)}
                        className="w-full px-3 py-2 border-2 border-[#FA5426] rounded focus:outline-none focus:ring-0 focus:border-[#FA5426] text-sm text-gray-700 appearance-none bg-white pr-10"
                        required
                      >
                        {CATEGORIES.map(category => (
                          <option key={category} value={category}>{category}</option>
                        ))}
                      </select>
                      <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500 pointer-events-none" />
                    </div>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-900 mb-1.5">
                    Material
                  </label>
                  <input
                    type="text"
                    value={formData.material}
                    onChange={(e) => handleChange('material', e.target.value)}
                    className="w-full px-3 py-2 border-2 border-[#FA5426] rounded focus:outline-none focus:ring-0 focus:border-[#FA5426] text-sm text-gray-700"
                    required
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-semibold text-gray-900 mb-1.5">
                      Quantity
                    </label>
                    <input
                      type="number"
                      step="0.01"
                      value={formData.quantity}
                      onChange={(e) => handleChange('quantity', e.target.value)}
                      className="w-full px-3 py-2 border-2 border-[#FA5426] rounded focus:outline-none focus:ring-0 focus:border-[#FA5426] text-sm text-gray-700"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-gray-900 mb-1.5">
                      Unit
                    </label>
                    <input
                      type="text"
                      value={formData.unit}
                      onChange={(e) => handleChange('unit', e.target.value)}
                      className="w-full px-3 py-2 border-2 border-[#FA5426] rounded focus:outline-none focus:ring-0 focus:border-[#FA5426] text-sm text-gray-700"
                      placeholder="e.g., bags, gallons, tons"
                      required
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-semibold text-gray-900 mb-1.5">
                      Unit Cost (₱)
                    </label>
                    <input
                      type="number"
                      step="0.01"
                      value={formData.unitCost}
                      onChange={(e) => handleChange('unitCost', e.target.value)}
                      className="w-full px-3 py-2 border-2 border-[#FA5426] rounded focus:outline-none focus:ring-0 focus:border-[#FA5426] text-sm text-gray-700"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-gray-900 mb-1.5">
                      Total (₱)
                    </label>
                    <input
                      type="text"
                      value={(parseFloat(formData.quantity || '0') * parseFloat(formData.unitCost || '0')).toFixed(2)}
                      readOnly
                      className="w-full px-3 py-2 border-2 border-[#FA5426] rounded bg-gray-100 text-sm text-gray-700 cursor-not-allowed"
                    />
                  </div>
                </div>

                <div className="flex items-center gap-3 pt-4">
                  <motion.button
                    type="button"
                    onClick={handleCancel}
                    className="flex-1 bg-white hover:bg-gray-50 text-gray-700 font-semibold py-2.5 px-4 rounded border border-gray-300 transition-colors duration-200 text-sm"
                    whileHover={{ scale: 1.01 }}
                    whileTap={{ scale: 0.99 }}
                  >
                    Cancel
                  </motion.button>

                  <motion.button
                    type="submit"
                    className="flex-1 bg-[#FA5426] hover:bg-[#E94A1F] text-white font-bold py-2.5 px-4 rounded transition-colors duration-200 text-sm shadow-sm"
                    whileHover={{ scale: 1.01 }}
                    whileTap={{ scale: 0.99 }}
                  >
                    Save Changes
                  </motion.button>
                </div>
              </form>
            </motion.div>
          </div>
        </>
      )}
    </AnimatePresence>
  );
}
