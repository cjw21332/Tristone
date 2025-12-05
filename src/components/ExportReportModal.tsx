import { motion } from 'framer-motion';
import { X, FileText, Sheet } from 'lucide-react';
import { generateProfessionalPDF, generateProfessionalExcel } from '../utils/expenseReportExporter';

interface ExportReportModalProps {
  isOpen: boolean;
  onClose: () => void;
  data: {
    projectName: string;
    date: string;
    type: string;
    category: string;
    material: string;
    quantity: string;
    unitCost: string;
    totalAmount: string;
    status: string;
  };
}

export default function ExportReportModal({ isOpen, onClose, data }: ExportReportModalProps) {
  if (!isOpen) return null;

  const handleExportPDF = () => {
    generateProfessionalPDF(data);
    onClose();
  };

  const handleExportExcel = () => {
    generateProfessionalExcel(data);
    onClose();
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.2 }}
      className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4"
      onClick={onClose}
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 20 }}
        transition={{ duration: 0.2 }}
        className="bg-white rounded-xl shadow-2xl w-full max-w-md overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="bg-gradient-to-r from-[#FA5426] to-[#E94A1F] px-8 py-6 flex items-center justify-between">
          <h2 className="text-2xl font-bold text-white">Export Report</h2>
          <motion.button
            onClick={onClose}
            className="p-2 hover:bg-white hover:bg-opacity-20 rounded-lg transition-colors"
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.95 }}
          >
            <X className="w-6 h-6 text-white" />
          </motion.button>
        </div>

        {/* Content */}
        <div className="p-8">
          <div className="space-y-4">
            {/* PDF Export Option */}
            <motion.button
              onClick={handleExportPDF}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              className="w-full bg-red-50 border-2 border-red-200 rounded-lg p-5 text-left hover:border-[#FA5426] transition-all duration-200 group"
            >
              <div className="flex items-center gap-4">
                <div className="bg-red-100 rounded-lg p-3 group-hover:bg-[#FA5426] transition-colors duration-200">
                  <FileText className="w-6 h-6 text-red-600 group-hover:text-white transition-colors duration-200" />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-gray-900">Export as PDF</h3>
                  <p className="text-sm text-gray-600">Professional formatted report</p>
                </div>
              </div>
            </motion.button>

            {/* Excel Export Option */}
            <motion.button
              onClick={handleExportExcel}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              className="w-full bg-green-50 border-2 border-green-200 rounded-lg p-5 text-left hover:border-green-500 transition-all duration-200 group"
            >
              <div className="flex items-center gap-4">
                <div className="bg-green-100 rounded-lg p-3 group-hover:bg-green-600 transition-colors duration-200">
                  <Sheet className="w-6 h-6 text-green-600 group-hover:text-white transition-colors duration-200" />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-gray-900">Export as Excel</h3>
                  <p className="text-sm text-gray-600">Editable spreadsheet format</p>
                </div>
              </div>
            </motion.button>
          </div>
        </div>

        {/* Footer */}
        <div className="bg-gray-50 border-t border-gray-200 px-8 py-4 flex items-center justify-end">
          <motion.button
            onClick={onClose}
            className="bg-gray-300 hover:bg-gray-400 text-gray-900 rounded-lg px-6 py-2.5 font-semibold text-sm shadow-sm transition-all duration-200"
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
          >
            Cancel
          </motion.button>
        </div>
      </motion.div>
    </motion.div>
  );
}
