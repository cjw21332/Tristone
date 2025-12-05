import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Loader, X } from 'lucide-react';

interface Employee {
  _id: string;
  name: string;
  position: string;
  rate: number;
}

interface TimeEntryModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (timeData: TimeEntryData) => Promise<void>;
  employees: Employee[];
}

export interface TimeEntryData {
  employeeId: string;
  employeeName: string;
  position: string;
  date: string;
  project: string;
  timeIn: string;
  timeOut: string;
}

export default function AddTimeEntryModal({
  isOpen,
  onClose,
  onSubmit,
  employees
}: TimeEntryModalProps) {
  const [loading, setLoading] = useState(false);
  const [selectedEmployee, setSelectedEmployee] = useState<Employee | null>(null);
  
  const [formData, setFormData] = useState<TimeEntryData>({
    employeeId: '',
    employeeName: '',
    position: '',
    date: new Date().toISOString().split('T')[0],
    project: 'All Projects',
    timeIn: '',
    timeOut: ''
  });

  const [errors, setErrors] = useState<Record<string, string>>({});

  // Reset form when modal closes
  useEffect(() => {
    if (!isOpen) {
      setFormData({
        employeeId: '',
        employeeName: '',
        position: '',
        date: new Date().toISOString().split('T')[0],
        project: 'All Projects',
        timeIn: '',
        timeOut: ''
      });
      setSelectedEmployee(null);
      setErrors({});
      setLoading(false);
    }
  }, [isOpen]);

  const handleEmployeeSelect = (employee: Employee) => {
    setSelectedEmployee(employee);
    setFormData(prev => ({
      ...prev,
      employeeId: employee._id,
      employeeName: employee.name,
      position: employee.position
    }));
    setErrors(prev => {
      const newErrors = { ...prev };
      delete newErrors.employeeId;
      return newErrors;
    });
  };

  const handleInputChange = (field: keyof TimeEntryData, value: string | number) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
    // Clear error for this field when user starts typing
    if (errors[field]) {
      setErrors(prev => {
        const newErrors = { ...prev };
        delete newErrors[field];
        return newErrors;
      });
    }
  };

  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {};

    if (!formData.employeeId) {
      newErrors.employeeId = 'Please select an employee';
    }
    if (!formData.timeIn) {
      newErrors.timeIn = 'Time In is required';
    }
    if (!formData.timeOut) {
      newErrors.timeOut = 'Time Out is required';
    }
    if (formData.timeIn && formData.timeOut && formData.timeIn >= formData.timeOut) {
      newErrors.timeOut = 'Time Out must be after Time In';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateForm()) {
      return;
    }

    try {
      setLoading(true);
      await onSubmit(formData);
      
      // Reset form after successful submission
      setFormData({
        employeeId: '',
        employeeName: '',
        position: '',
        project: 'All Projects',
        timeIn: '',
        timeOut: ''
      });
      setSelectedEmployee(null);
      setErrors({});
      onClose();
    } catch (error) {
      console.error('Error submitting time entry:', error);
      setErrors(prev => ({
        ...prev,
        submit: error instanceof Error ? error.message : 'Failed to submit time entry'
      }));
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = () => {
    setFormData({
      employeeId: '',
      employeeName: '',
      position: '',
      project: 'All Projects',
      timeIn: '',
      timeOut: ''
    });
    setSelectedEmployee(null);
    setErrors({});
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
              className="bg-white rounded-3xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Header */}
              <div className="sticky top-0 bg-gradient-to-r from-[#FA5426] to-[#FF6B3D] px-8 py-6 flex items-center justify-between border-b border-orange-200 z-10">
                <div>
                  <h2 className="text-2xl font-bold text-white">Add Time In/Out Entry</h2>
                  <p className="text-orange-100 text-sm mt-1">Record employee time entries</p>
                </div>
                <motion.button
                  onClick={handleCancel}
                  className="text-white hover:bg-white hover:bg-opacity-20 p-2 rounded-lg transition-colors"
                  whileHover={{ scale: 1.1 }}
                  whileTap={{ scale: 0.95 }}
                >
                  <X className="w-6 h-6" />
                </motion.button>
              </div>

              {/* Error Alert */}
              {errors.submit && (
                <motion.div
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="mx-8 mt-4 p-4 bg-red-50 border border-red-200 rounded-lg"
                >
                  <p className="text-red-700 text-sm font-medium">{errors.submit}</p>
                </motion.div>
              )}

              <form onSubmit={handleSubmit} className="p-8 space-y-6">
                {/* Employee Selection */}
                <div>
                  <label className="block text-sm font-semibold text-gray-900 mb-3">
                    Select Employee *
                  </label>
                  {errors.employeeId && (
                    <p className="text-red-500 text-xs mb-2">{errors.employeeId}</p>
                  )}
                  <div className="grid grid-cols-2 gap-3 max-h-48 overflow-y-auto border border-gray-300 rounded-lg p-3 bg-gray-50">
                    {employees.length === 0 ? (
                      <div className="col-span-2 py-8 text-center text-gray-500">
                        <p>No employees available. Please add an employee first.</p>
                      </div>
                    ) : (
                      employees.map((emp) => (
                        <motion.button
                          key={emp._id}
                          type="button"
                          onClick={() => handleEmployeeSelect(emp)}
                          whileHover={{ scale: 1.02 }}
                          whileTap={{ scale: 0.98 }}
                          className={`p-3 border-2 rounded-lg text-left transition-all ${
                            selectedEmployee?._id === emp._id
                              ? 'bg-[#FA5426] text-white border-[#FA5426]'
                              : 'bg-white text-gray-900 border-gray-300 hover:border-[#FA5426]'
                          }`}
                        >
                          <p className="font-semibold text-sm">{emp.name}</p>
                          <p className="text-xs opacity-75">{emp.position}</p>
                        </motion.button>
                      ))
                    )}
                  </div>
                </div>

                {/* Date Section */}
                <div className="bg-green-50 border border-green-200 rounded-lg p-5">
                  <div>
                    <label className="block text-sm font-semibold text-gray-900 mb-2">
                      Date *
                    </label>
                    <input
                      type="date"
                      value={formData.date}
                      onChange={(e) => handleInputChange('date', e.target.value)}
                      className="w-full px-4 py-3 rounded-lg border-2 border-green-300 focus:border-[#FA5426] focus:ring-2 focus:ring-[#FA5426]/20 outline-none transition-all"
                    />
                    <p className="text-xs text-gray-600 mt-1">Today's date is automatically selected</p>
                  </div>
                </div>

                {/* Time In/Out Section */}
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-5 space-y-4">
                  <h3 className="font-semibold text-gray-900 text-sm">Time Details</h3>
                  
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-gray-900 mb-2">
                        Time In (HH:MM) *
                      </label>
                      {errors.timeIn && (
                        <p className="text-red-500 text-xs mb-1">{errors.timeIn}</p>
                      )}
                      <input
                        type="time"
                        value={formData.timeIn}
                        onChange={(e) => handleInputChange('timeIn', e.target.value)}
                        className={`w-full px-4 py-3 rounded-lg border-2 outline-none transition-all ${
                          errors.timeIn
                            ? 'border-red-400 focus:ring-red-200'
                            : 'border-[#FA5426] focus:ring-[#FA5426]/20'
                        } focus:ring-2`}
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-gray-900 mb-2">
                        Time Out (HH:MM) *
                      </label>
                      {errors.timeOut && (
                        <p className="text-red-500 text-xs mb-1">{errors.timeOut}</p>
                      )}
                      <input
                        type="time"
                        value={formData.timeOut}
                        onChange={(e) => handleInputChange('timeOut', e.target.value)}
                        className={`w-full px-4 py-3 rounded-lg border-2 outline-none transition-all ${
                          errors.timeOut
                            ? 'border-red-400 focus:ring-red-200'
                            : 'border-[#FA5426] focus:ring-[#FA5426]/20'
                        } focus:ring-2`}
                      />
                    </div>
                  </div>

                  {/* Calculated Hours Display */}
                  {formData.timeIn && formData.timeOut && (
                    <div className="bg-white border border-blue-300 rounded-lg p-3 mt-3">
                      <p className="text-xs font-semibold text-gray-700 mb-1">Hours Worked (Calculated)</p>
                      <p className="text-lg font-bold text-[#FA5426]">
                        {(() => {
                          try {
                            const timeIn = new Date(`2000-01-01T${formData.timeIn}`);
                            const timeOut = new Date(`2000-01-01T${formData.timeOut}`);
                            if (timeOut <= timeIn) return '0.00 hrs';
                            const hours = (timeOut.getTime() - timeIn.getTime()) / (1000 * 60 * 60);
                            return `${hours.toFixed(2)} hrs`;
                          } catch {
                            return '0.00 hrs';
                          }
                        })()}
                      </p>
                    </div>
                  )}
                </div>

                {/* Project Selection Section */}
                <div className="bg-purple-50 border border-purple-200 rounded-lg p-5 space-y-4">
                  <h3 className="font-semibold text-gray-900 text-sm">Project Assignment</h3>
                  
                  <div>
                    <label className="block text-xs font-semibold text-gray-900 mb-2">
                      Project (Optional)
                    </label>
                    <input
                      type="text"
                      value={formData.project}
                      onChange={(e) => handleInputChange('project', e.target.value)}
                      placeholder="Enter project name or 'All Projects'"
                      className="w-full px-4 py-3 rounded-lg border-2 border-purple-300 focus:border-[#FA5426] focus:ring-2 focus:ring-[#FA5426]/20 outline-none transition-all"
                    />
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="flex items-center justify-center gap-4 pt-6 border-t border-gray-200">
                  <motion.button
                    type="button"
                    onClick={handleCancel}
                    className="flex-1 bg-gray-200 hover:bg-gray-300 text-gray-700 font-bold py-3 px-6 rounded-lg shadow transition-all duration-200"
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    disabled={loading}
                  >
                    Cancel
                  </motion.button>

                  <motion.button
                    type="submit"
                    disabled={loading}
                    className="flex-1 bg-[#FA5426] hover:bg-[#E94A1F] disabled:bg-gray-400 text-white font-bold py-3 px-6 rounded-lg shadow flex items-center justify-center gap-2 transition-all duration-200"
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                  >
                    {loading && <Loader className="w-5 h-5 animate-spin" />}
                    {loading ? 'Submitting...' : 'Submit'}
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
