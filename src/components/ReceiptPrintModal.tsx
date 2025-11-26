import { motion } from 'framer-motion';
import { X, Printer } from 'lucide-react';

interface ReceiptPrintModalProps {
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
    receiptFile?: string;
    status: string;
  };
}

export default function ReceiptPrintModal({ isOpen, onClose, data }: ReceiptPrintModalProps) {
  if (!isOpen) return null;

  const handlePrint = () => {
    window.print();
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
        className="bg-white rounded-xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-auto"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="sticky top-0 bg-white border-b border-gray-200 px-8 py-6 flex items-center justify-between z-10">
          <h2 className="text-2xl font-bold text-gray-900">Print Receipt</h2>
          <motion.button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.95 }}
          >
            <X className="w-6 h-6 text-gray-600" />
          </motion.button>
        </div>

        {/* Receipt Content */}
        <div className="p-8">
          <div className="border-2 border-gray-300 rounded-lg p-8 bg-white print:border-black print:p-12">
            {/* Company Header */}
            <div className="text-center mb-8 pb-8 border-b-2 border-gray-300">
              <h1 className="text-3xl font-bold text-[#FA5426] mb-2">TRI-STONE</h1>
              <p className="text-sm text-gray-600 font-medium">Construction Services</p>
              <p className="text-xs text-gray-500 mt-2">Professional Construction & Project Management</p>
            </div>

            {/* Receipt Title */}
            <div className="text-center mb-8">
              <h2 className="text-2xl font-bold text-gray-900">EXPENSE RECEIPT</h2>
              <p className="text-xs text-gray-600 mt-1">Project Cost & Material Documentation</p>
            </div>

            {/* Receipt Details Section 1 */}
            <div className="mb-8">
              <div className="grid grid-cols-2 gap-6">
                <div>
                  <p className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-1">Project Name</p>
                  <p className="text-sm font-semibold text-gray-900">{data.projectName}</p>
                </div>
                <div>
                  <p className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-1">Receipt Date</p>
                  <p className="text-sm font-semibold text-gray-900">{data.date}</p>
                </div>
                <div>
                  <p className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-1">Expense Type</p>
                  <p className="text-sm font-semibold text-gray-900">{data.type}</p>
                </div>
                <div>
                  <p className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-1">Category</p>
                  <p className="text-sm font-semibold text-gray-900">{data.category}</p>
                </div>
              </div>
            </div>

            {/* Divider */}
            <div className="border-t-2 border-gray-300 my-6"></div>

            {/* Cost Details Section */}
            <div className="mb-8">
              <h3 className="text-sm font-bold text-gray-900 uppercase tracking-wider mb-4 pb-2 border-b-2 border-[#FA5426]">Cost Details</h3>
              
              <div className="space-y-4">
                <div className="flex justify-between">
                  <span className="text-sm font-medium text-gray-700">Material/Service Description</span>
                  <span className="text-sm font-semibold text-gray-900">{data.material}</span>
                </div>
                
                <div className="flex justify-between">
                  <span className="text-sm font-medium text-gray-700">Quantity</span>
                  <span className="text-sm font-semibold text-gray-900">{data.quantity}</span>
                </div>
                
                <div className="flex justify-between">
                  <span className="text-sm font-medium text-gray-700">Unit Cost</span>
                  <span className="text-sm font-semibold text-gray-900">{data.unitCost}</span>
                </div>
                
                {/* Total Amount Highlight */}
                <div className="bg-gradient-to-r from-blue-50 to-blue-100 border-2 border-blue-300 rounded-lg px-4 py-4 mt-6">
                  <div className="flex justify-between items-center">
                    <span className="text-base font-bold text-gray-900">TOTAL AMOUNT</span>
                    <span className="text-2xl font-bold text-[#FA5426]">{data.totalAmount}</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Divider */}
            <div className="border-t-2 border-gray-300 my-6"></div>

            {/* Status Section */}
            <div className="mb-8">
              <p className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-3">Current Status</p>
              <div className={`inline-flex items-center px-4 py-2 rounded-full border-2 font-bold text-sm ${
                data.status === 'Approved'
                  ? 'bg-green-50 border-green-300 text-green-700'
                  : data.status === 'Rejected'
                  ? 'bg-red-50 border-red-300 text-red-700'
                  : 'bg-yellow-50 border-yellow-300 text-yellow-700'
              }`}>
                {data.status}
              </div>
            </div>

            {/* Footer */}
            <div className="border-t-2 border-gray-300 pt-6 mt-8">
              <p className="text-xs text-gray-600 text-center mb-3">
                Receipt Generated: {new Date().toLocaleDateString('en-US', { 
                  year: 'numeric', 
                  month: 'long', 
                  day: 'numeric',
                  hour: '2-digit',
                  minute: '2-digit'
                })}
              </p>
              <p className="text-xs text-gray-500 text-center italic">
                This is an official expense receipt for Project Costs & Receipts Management System
              </p>
              <p className="text-xs text-gray-500 text-center mt-2">
                TRI-STONE Construction Services | Professional Construction Management
              </p>
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="sticky bottom-0 bg-gray-50 border-t border-gray-200 px-8 py-4 flex items-center justify-end gap-3 print:hidden">
          <motion.button
            onClick={onClose}
            className="bg-gray-300 hover:bg-gray-400 text-gray-900 rounded-lg px-6 py-2.5 font-semibold text-sm shadow-sm transition-all duration-200"
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
          >
            Close
          </motion.button>
          
          <motion.button
            onClick={handlePrint}
            className="bg-[#FA5426] hover:bg-[#E94A1F] text-white rounded-lg px-8 py-2.5 font-semibold text-sm shadow-md transition-all duration-200 flex items-center gap-2"
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
          >
            <Printer className="w-4 h-4" />
            Print Receipt
          </motion.button>
        </div>
      </motion.div>

      {/* Print Styles */}
      <style>{`
        @media print {
          body {
            margin: 0;
            padding: 0;
            background: white;
          }
          * {
            box-shadow: none !important;
            text-shadow: none !important;
          }
          .print\\:hidden {
            display: none !important;
          }
          .print\\:border-black {
            border-color: black !important;
          }
          .print\\:p-12 {
            padding: 3rem !important;
          }
        }
      `}</style>
    </motion.div>
  );
}
