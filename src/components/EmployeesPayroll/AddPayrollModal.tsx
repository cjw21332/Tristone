import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

interface AddPayrollModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (payrollData: PayrollData) => void;
}

export interface PayrollData {
  employeeName: string;
  date: string;
  hourlyRate: number;
  hoursWorked: number;
  projectAssigned: string;
}

export default function AddPayrollModal({ isOpen, onClose, onSubmit }: AddPayrollModalProps) {
  const [formData, setFormData] = useState<PayrollData>({
    employeeName: '',
    date: '',
    hourlyRate: 0,
    hoursWorked: 0,
    projectAssigned: ''
  });

  const handleChange = (field: keyof PayrollData, value: string | number) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit(formData);
    setFormData({
      employeeName: '',
      date: '',
      hourlyRate: 0,
      hoursWorked: 0,
      projectAssigned: ''
    });
  };

  const handleCancel = () => {
    setFormData({
      employeeName: '',
      date: '',
      hourlyRate: 0,
      hoursWorked: 0,
      projectAssigned: ''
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
              className="bg-white rounded-3xl shadow-2xl w-full max-w-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="p-10">
                <h2 className="text-3xl font-bold text-gray-900 text-center mb-8">Add Payroll</h2>

                <form onSubmit={handleSubmit} className="space-y-6">
                  <div className="grid grid-cols-2 gap-6">
                    <div>
                      <label className="block text-sm font-semibold text-gray-900 mb-2">
                        Employee Name
                      </label>
                      <input
                        type="text"
                        value={formData.employeeName}
                        onChange={(e) => handleChange('employeeName', e.target.value)}
                        placeholder="Enter Employee Name"
                        className="w-full px-4 py-3 rounded-lg border-2 border-[#FA5426] focus:border-[#FA5426] focus:ring-2 focus:ring-[#FA5426]/20 outline-none transition-all duration-200 text-sm placeholder:text-gray-400"
                        required
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-semibold text-gray-900 mb-2">
                        Date
                      </label>
                      <input
                        type="text"
                        value={formData.date}
                        onChange={(e) => handleChange('date', e.target.value)}
                        placeholder="MM-DD-YYYY"
                        onFocus={(e) => {
                          e.target.type = 'date';
                        }}
                        onBlur={(e) => {
                          if (!e.target.value) {
                            e.target.type = 'text';
                          }
                        }}
                        className="w-full px-4 py-3 rounded-lg border-2 border-[#FA5426] focus:border-[#FA5426] focus:ring-2 focus:ring-[#FA5426]/20 outline-none transition-all duration-200 text-sm placeholder:text-gray-400"
                        required
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-6">
                    <div>
                      <label className="block text-sm font-semibold text-gray-900 mb-2">
                        Hourly Rate
                      </label>
                      <input
                        type="number"
                        step="0.01"
                        value={formData.hourlyRate || ''}
                        onChange={(e) => handleChange('hourlyRate', parseFloat(e.target.value) || 0)}
                        placeholder="Enter Hourly Rate"
                        className="w-full px-4 py-3 rounded-lg border-2 border-[#FA5426] focus:border-[#FA5426] focus:ring-2 focus:ring-[#FA5426]/20 outline-none transition-all duration-200 text-sm placeholder:text-gray-400"
                        required
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-semibold text-gray-900 mb-2">
                        Hours Worked
                      </label>
                      <input
                        type="number"
                        step="0.5"
                        value={formData.hoursWorked || ''}
                        onChange={(e) => handleChange('hoursWorked', parseFloat(e.target.value) || 0)}
                        placeholder="Enter Hours Worked"
                        className="w-full px-4 py-3 rounded-lg border-2 border-[#FA5426] focus:border-[#FA5426] focus:ring-2 focus:ring-[#FA5426]/20 outline-none transition-all duration-200 text-sm placeholder:text-gray-400"
                        required
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-gray-900 mb-2">
                      Project Assigned
                    </label>
                    <input
                      type="text"
                      value={formData.projectAssigned}
                      onChange={(e) => handleChange('projectAssigned', e.target.value)}
                      placeholder="Choose project Assigned"
                      className="w-full px-4 py-3 rounded-lg border-2 border-[#FA5426] focus:border-[#FA5426] focus:ring-2 focus:ring-[#FA5426]/20 outline-none transition-all duration-200 text-sm placeholder:text-gray-400"
                      required
                    />
                  </div>

                  <div className="flex items-center justify-center gap-6 pt-4">
                    <motion.button
                      type="button"
                      onClick={handleCancel}
                      className="bg-red-600 hover:bg-red-700 text-white font-bold py-3 px-16 rounded-full shadow-lg transition-all duration-200 text-sm"
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                    >
                      Cancel
                    </motion.button>

                    <motion.button
                      type="submit"
                      className="bg-green-600 hover:bg-green-700 text-white font-bold py-3 px-16 rounded-full shadow-lg transition-all duration-200 text-sm"
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                    >
                      Confirm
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
