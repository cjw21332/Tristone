import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { X } from 'lucide-react';
import { useState } from 'react';

interface UploadedFile {
  id: string;
  name: string;
  size: string;
  date: string;
}

export default function WeeklyExpensesForm() {
  const navigate = useNavigate();
  const [uploadedFiles, setUploadedFiles] = useState<UploadedFile[]>([
    {
      id: '1',
      name: 'receipt_cement_oct05.jpg',
      size: '245 KB',
      date: 'Uploaded: Oct 5, 2025'
    },
    {
      id: '2',
      name: 'receipt_steel_oct04.pdf',
      size: '158 KB',
      date: 'Uploaded: Oct 4, 2025'
    }
  ]);

  const [formData, setFormData] = useState({
    materialName: '',
    date: '',
    quantity: '138',
    unitCost: '138',
    totalAmount: '',
    projectAssignment: '',
    notes: ''
  });

  const handleGoBack = () => {
    navigate('/weekly-expenses-input');
  };

  const handleRemoveFile = (id: string) => {
    setUploadedFiles(uploadedFiles.filter(file => file.id !== id));
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSaveExpenses = () => {
    console.log('Saving expenses:', formData);
  };

  const handleSaveReceipts = () => {
    console.log('Saving receipts');
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-8 py-6">
        {/* Header */}
        <div className="flex items-center justify-between mb-12">
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.4 }}
          >
            <img
              src="/Logo for dashboard copy.png"
              alt="TRI-STONE Construction Services"
              className="h-12 w-auto"
            />
          </motion.div>

          <motion.div
            className="flex flex-col items-center"
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.1 }}
          >
            <h1 className="text-3xl font-bold text-gray-900">Weekly Expenses Input</h1>
            <p className="text-gray-600 text-sm mt-1">View and analyze expense records</p>
          </motion.div>

          <motion.button
            onClick={handleGoBack}
            className="bg-[#FA5426] hover:bg-[#E94A1F] text-white rounded-full px-8 py-2.5 font-bold text-sm uppercase tracking-wide shadow-md transition-all duration-200"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.4, delay: 0.2 }}
            whileHover={{ scale: 1.05, boxShadow: "0 10px 25px rgba(250, 84, 38, 0.3)" }}
            whileTap={{ scale: 0.95 }}
          >
            GO BACK
          </motion.button>
        </div>

        {/* Main Content */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
          {/* Left Panel - Add Weekly Expenses */}
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5, delay: 0.3 }}
            className="bg-white rounded-2xl p-8 shadow-lg border border-gray-100"
          >
            {/* Section Header */}
            <div className="flex items-center gap-3 mb-8">
              <img
                src="/weekly_expenses_orangelogo copy copy.png"
                alt="Add Weekly Expenses"
                className="w-10 h-10 object-contain"
              />
              <h2 className="text-2xl font-bold text-gray-900">Add Weekly Expenses</h2>
            </div>

            {/* Form Fields */}
            <div className="space-y-6">
              {/* Material Name & Date Row */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-gray-900 font-semibold text-sm mb-2">Material Name</label>
                  <input
                    type="text"
                    name="materialName"
                    value={formData.materialName}
                    onChange={handleInputChange}
                    className="w-full px-4 py-2.5 border-2 border-[#FA5426] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#FA5426] focus:ring-opacity-50 text-gray-900"
                    placeholder=""
                  />
                </div>
                <div>
                  <label className="block text-gray-900 font-semibold text-sm mb-2">Date</label>
                  <input
                    type="text"
                    name="date"
                    value={formData.date}
                    onChange={handleInputChange}
                    className="w-full px-4 py-2.5 border-2 border-[#FA5426] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#FA5426] focus:ring-opacity-50 text-gray-900"
                    placeholder="DD/MM/YYY"
                  />
                </div>
              </div>

              {/* Quantity & Unit Cost Row */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-gray-900 font-semibold text-sm mb-2">Quantity</label>
                  <select
                    name="quantity"
                    value={formData.quantity}
                    onChange={handleInputChange}
                    className="w-full px-4 py-2.5 border-2 border-[#FA5426] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#FA5426] focus:ring-opacity-50 text-gray-900 appearance-none bg-white cursor-pointer"
                  >
                    <option>138</option>
                    <option>100</option>
                    <option>150</option>
                  </select>
                </div>
                <div>
                  <label className="block text-gray-900 font-semibold text-sm mb-2">Unit Cost (₱)</label>
                  <select
                    name="unitCost"
                    value={formData.unitCost}
                    onChange={handleInputChange}
                    className="w-full px-4 py-2.5 border-2 border-[#FA5426] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#FA5426] focus:ring-opacity-50 text-gray-900 appearance-none bg-white cursor-pointer"
                  >
                    <option>138</option>
                    <option>100</option>
                    <option>150</option>
                  </select>
                </div>
              </div>

              {/* Total Amount */}
              <div>
                <label className="block text-gray-900 font-semibold text-sm mb-2">Total Amount (₱)</label>
                <input
                  type="text"
                  name="totalAmount"
                  value={formData.totalAmount}
                  onChange={handleInputChange}
                  className="w-full px-4 py-2.5 border-2 border-[#FA5426] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#FA5426] focus:ring-opacity-50 text-gray-900"
                  placeholder=""
                />
              </div>

              {/* Project Assignment */}
              <div>
                <label className="block text-gray-900 font-semibold text-sm mb-2">Project Assignment</label>
                <select
                  name="projectAssignment"
                  value={formData.projectAssignment}
                  onChange={handleInputChange}
                  className="w-full px-4 py-2.5 border-2 border-[#FA5426] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#FA5426] focus:ring-opacity-50 text-gray-900 appearance-none bg-white cursor-pointer"
                >
                  <option>Select project..</option>
                  <option>Project A</option>
                  <option>Project B</option>
                </select>
              </div>

              {/* Notes */}
              <div>
                <label className="block text-gray-900 font-semibold text-sm mb-2">Notes (optional)</label>
                <textarea
                  name="notes"
                  value={formData.notes}
                  onChange={handleInputChange}
                  className="w-full px-4 py-2.5 border-2 border-[#FA5426] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#FA5426] focus:ring-opacity-50 text-gray-900 resize-none"
                  rows={3}
                  placeholder="Additional details about this expense.."
                />
              </div>

              {/* Save Button */}
              <motion.button
                onClick={handleSaveExpenses}
                className="w-full bg-[#FA5426] hover:bg-[#E94A1F] text-white rounded-lg px-6 py-3 font-bold text-sm uppercase tracking-wide shadow-md transition-all duration-200 flex items-center justify-center gap-2 mt-8"
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
              >
                <span>+</span> Save Expens to data base
              </motion.button>
            </div>
          </motion.div>

          {/* Right Panel - Upload Receipt */}
          <motion.div
            initial={{ opacity: 0, x: 30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5, delay: 0.3 }}
            className="bg-white rounded-2xl p-8 shadow-lg border border-gray-100"
          >
            {/* Section Header */}
            <div className="flex items-center gap-3 mb-8">
              <img
                src="/upload_receipts.png"
                alt="Upload Receipt"
                className="w-10 h-10 object-contain"
              />
              <h2 className="text-2xl font-bold text-gray-900">Upload Receipt</h2>
            </div>

            {/* Related Expense Dropdown */}
            <div className="mb-8">
              <label className="block text-gray-900 font-semibold text-sm mb-2">Related Expense</label>
              <select className="w-full px-4 py-2.5 border-2 border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#FA5426] focus:ring-opacity-50 text-gray-600 appearance-none bg-white cursor-pointer">
                <option>Select expense to attach recipt</option>
                <option>Expense 1</option>
                <option>Expense 2</option>
              </select>
            </div>

            {/* Drop Zone */}
            <motion.div
              className="border-2 border-dashed border-gray-300 rounded-xl p-8 text-center mb-8 hover:border-[#FA5426] transition-colors duration-300 cursor-pointer"
              whileHover={{ borderColor: '#FA5426' }}
            >
              <motion.div
                animate={{ y: [0, -8, 0] }}
                transition={{ duration: 2, repeat: Infinity }}
                className="mb-4"
              >
                <img
                  src="/upload_receipts.png"
                  alt="Upload"
                  className="w-12 h-12 mx-auto object-contain"
                />
              </motion.div>
              <p className="font-semibold text-gray-900 mb-1">Drop receipt file here or click to browse</p>
              <p className="text-gray-500 text-sm">System checks file type before upload</p>
            </motion.div>

            {/* Uploaded Receipts */}
            <div>
              <h3 className="font-bold text-gray-900 mb-4">Uploaded Receipts ({uploadedFiles.length})</h3>
              <div className="space-y-3 mb-8">
                {uploadedFiles.map((file) => (
                  <motion.div
                    key={file.id}
                    className="flex items-center justify-between p-4 bg-gray-50 rounded-lg border border-gray-200 hover:border-gray-300 transition-colors"
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                  >
                    <div className="flex items-center gap-3 flex-1">
                      <div className="w-10 h-10 bg-gray-200 rounded-lg flex items-center justify-center">
                        <img
                          src="/upload_receipts.png"
                          alt="File"
                          className="w-5 h-5 object-contain"
                        />
                      </div>
                      <div className="flex-1">
                        <p className="font-semibold text-gray-900 text-sm">{file.name}</p>
                        <p className="text-gray-500 text-xs">{file.size} • {file.date}</p>
                      </div>
                    </div>
                    <motion.button
                      onClick={() => handleRemoveFile(file.id)}
                      className="text-red-500 hover:text-red-700 transition-colors p-2"
                      whileHover={{ scale: 1.1 }}
                      whileTap={{ scale: 0.95 }}
                    >
                      <X className="w-5 h-5" />
                    </motion.button>
                  </motion.div>
                ))}
              </div>
            </div>

            {/* Save Button */}
            <motion.button
              onClick={handleSaveReceipts}
              className="w-full bg-[#FA5426] hover:bg-[#E94A1F] text-white rounded-lg px-6 py-3 font-bold text-sm uppercase tracking-wide shadow-md transition-all duration-200"
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
            >
              Save
            </motion.button>
          </motion.div>
        </div>
      </div>
    </div>
  );
}
