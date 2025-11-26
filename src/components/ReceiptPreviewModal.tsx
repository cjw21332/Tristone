import { motion } from 'framer-motion';
import { X, Download, Printer } from 'lucide-react';
import { generateReceiptPDF } from '../utils/receiptGenerator';

interface ReceiptData {
  projectName: string;
  date: string;
  type: string;
  category: string;
  material: string;
  quantity: string;
  unitCost: string;
  totalAmount: string;
  status: 'Approved' | 'Rejected' | 'Pending';
}

interface ReceiptPreviewModalProps {
  isOpen: boolean;
  onClose: () => void;
  data: ReceiptData;
}

/**
 * Format currency with P prefix
 */
const formatCurrency = (value: string | number): string => {
  const num = typeof value === 'string' ? parseFloat(value) : value;
  if (isNaN(num)) return 'P0.00';
  return `P${num.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',')}`;
};

export default function ReceiptPreviewModal({ isOpen, onClose, data }: ReceiptPreviewModalProps) {
  if (!isOpen) return null;

  const handleDownloadReceipt = () => {
    generateReceiptPDF(data);
  };

  const handlePrint = () => {
    window.print();
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'Approved':
        return 'bg-green-100 text-green-800 border-green-300';
      case 'Rejected':
        return 'bg-red-100 text-red-800 border-red-300';
      default:
        return 'bg-yellow-100 text-yellow-800 border-yellow-300';
    }
  };

  const getStatusBadgeColor = (status: string) => {
    switch (status) {
      case 'Approved':
        return '#4CAF50';
      case 'Rejected':
        return '#F44336';
      default:
        return '#FFC107';
    }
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
        className="bg-white rounded-xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="sticky top-0 bg-gradient-to-r from-[#FA5426] to-[#FF6B3D] px-8 py-6 flex items-center justify-between border-b border-orange-200">
          <h2 className="text-2xl font-bold text-white">Receipt Preview</h2>
          <motion.button
            onClick={onClose}
            className="p-2 hover:bg-white hover:bg-opacity-20 rounded-lg transition-colors"
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.95 }}
          >
            <X className="w-6 h-6 text-white" />
          </motion.button>
        </div>

        {/* Receipt Preview Content */}
        <div className="p-8">
          {/* Receipt Document */}
          <div className="bg-white border-2 border-gray-200 rounded-lg p-8 mb-6 shadow-sm print:shadow-none print:border-none">
            {/* Header */}
            <div className="flex justify-between items-start mb-8 pb-4 border-b-2 border-gray-300">
              <div>
                <h1 className="text-3xl font-bold text-[#FA5426]">TRI-STONE</h1>
                <p className="text-sm text-gray-600">Construction Services</p>
              </div>
              <div className="text-right text-sm text-gray-600">
                <p className="font-semibold">
                  Receipt No: {`RCP-${Date.now().toString().slice(-6)}`}
                </p>
                <p>Date: {data.date}</p>
              </div>
            </div>

            {/* Receipt Title */}
            <h2 className="text-2xl font-bold text-gray-900 mb-6 text-center">EXPENSE RECEIPT</h2>

            {/* Project Details */}
            <div className="grid grid-cols-2 gap-6 mb-8 pb-6 border-b border-gray-300">
              <div>
                <p className="text-sm font-semibold text-gray-600">Project Name</p>
                <p className="text-lg font-semibold text-gray-900">{data.projectName}</p>
              </div>
              <div>
                <p className="text-sm font-semibold text-gray-600">Expense Date</p>
                <p className="text-lg font-semibold text-gray-900">{data.date}</p>
              </div>
              <div>
                <p className="text-sm font-semibold text-gray-600">Expense Type</p>
                <p className="text-lg font-semibold text-gray-900">{data.type}</p>
              </div>
              <div>
                <p className="text-sm font-semibold text-gray-600">Category</p>
                <p className="text-lg font-semibold text-gray-900">{data.category}</p>
              </div>
            </div>

            {/* Item Details */}
            <div className="mb-8">
              <h3 className="text-lg font-bold text-gray-900 mb-4">Item Details</h3>
              <div className="bg-gray-100 rounded-lg p-4 mb-4">
                <div className="grid grid-cols-3 gap-4 mb-3 pb-3 border-b-2 border-gray-300">
                  <div className="font-semibold text-gray-700">Description</div>
                  <div className="font-semibold text-gray-700 text-center">Quantity</div>
                  <div className="font-semibold text-gray-700 text-right">Unit Cost</div>
                </div>
                <div className="grid grid-cols-3 gap-4">
                  <div className="text-gray-900">{data.material}</div>
                  <div className="text-center text-gray-900">{data.quantity}</div>
                  <div className="text-right text-gray-900">{formatCurrency(data.unitCost)}</div>
                </div>
              </div>
            </div>

            {/* Total Amount */}
            <div className="bg-[#FA5426] text-white rounded-lg p-4 mb-6 flex justify-between items-center">
              <span className="text-lg font-semibold">TOTAL AMOUNT</span>
              <span className="text-2xl font-bold">{formatCurrency(data.totalAmount)}</span>
            </div>

            {/* Status */}
            <div className="flex items-center gap-4 mb-8">
              <span className="font-semibold text-gray-700">Status:</span>
              <span
                className={`inline-block px-4 py-2 rounded-full font-semibold text-white ${getStatusColor(data.status).split(' ')[0]}`}
                style={{ backgroundColor: getStatusBadgeColor(data.status) }}
              >
                {data.status}
              </span>
            </div>

            {/* Footer */}
            <div className="pt-6 border-t-2 border-gray-300 text-center text-sm text-gray-600">
              <p className="mb-2">Thank you for your business!</p>
              <p className="text-xs">This receipt serves as proof of expense documentation.</p>
              <p className="text-xs mt-4">
                TRI-STONE Construction Services | Professional Project Management
              </p>
              <p className="text-xs mt-2 text-gray-500">
                Generated: {new Date().toLocaleString()}
              </p>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex gap-3 print:hidden">
            <motion.button
              onClick={handleDownloadReceipt}
              className="flex-1 bg-[#FA5426] hover:bg-[#E94A1F] text-white rounded-lg px-6 py-3 font-semibold flex items-center justify-center gap-2 shadow-md transition-all duration-200"
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
            >
              <Download className="w-5 h-5" />
              Download Receipt (PDF)
            </motion.button>

            <motion.button
              onClick={handlePrint}
              className="flex-1 bg-gray-600 hover:bg-gray-700 text-white rounded-lg px-6 py-3 font-semibold flex items-center justify-center gap-2 shadow-md transition-all duration-200"
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
            >
              <Printer className="w-5 h-5" />
              Print Receipt
            </motion.button>

            <motion.button
              onClick={onClose}
              className="flex-1 bg-gray-200 hover:bg-gray-300 text-gray-700 rounded-lg px-6 py-3 font-semibold transition-all duration-200"
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
            >
              Close
            </motion.button>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}
