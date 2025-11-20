import { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ChevronDown, Plus, Check, X, AlertCircle, ArrowLeft } from 'lucide-react';
import Sidebar from '../components/Layout/Sidebar';
import SuccessModal from '../components/SuccessModal';
import ErrorModal from '../components/ErrorModal';
import EditExpenseModal, { ExpenseFormData } from '../components/ExpenseReview/EditExpenseModal';

interface CostEntry {
  id: string;
  projectName: string;
  date: string;
  type: string;
  category: string;
  quantityHours: string;
  amount: number;
  status: 'Approved' | 'Pending' | 'Rejected';
}

export default function ExpenseReviewApproval() {
  const location = useLocation();
  const navigate = useNavigate();
  const entry = location.state?.entry as CostEntry;

  const [selectProject, setSelectProject] = useState(entry?.projectName || 'Select Project');
  const [dataRange, setDataRange] = useState('Data Range');
  const [category, setCategory] = useState(entry?.category || 'Category');
  const [currentStatus, setCurrentStatus] = useState<'Approved' | 'Pending' | 'Rejected'>(entry?.status || 'Pending');
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [showErrorModal, setShowErrorModal] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [expenseFormData, setExpenseFormData] = useState<ExpenseFormData>({
    projectName: entry?.projectName || 'Condominium 1',
    date: entry?.date ? new Date(entry.date).toISOString().split('T')[0] : '2025-10-15',
    type: entry?.type || 'Materials',
    category: entry?.category || 'Civil Works',
    material: 'Cement',
    quantity: entry?.quantityHours || '500 bags',
    unitCost: '490.00'
  });

  const calculateTotal = () => {
    const qtyMatch = expenseFormData.quantity.match(/\d+/);
    const qty = qtyMatch ? parseFloat(qtyMatch[0]) : 0;
    const cost = parseFloat(expenseFormData.unitCost) || 0;
    return qty * cost;
  };

  const expenseData = {
    projectName: expenseFormData.projectName,
    date: new Date(expenseFormData.date).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' }),
    type: expenseFormData.type,
    category: expenseFormData.category,
    material: expenseFormData.material,
    quantity: expenseFormData.quantity,
    unitCost: '₱' + parseFloat(expenseFormData.unitCost).toLocaleString('en-PH', { minimumFractionDigits: 2, maximumFractionDigits: 2 }),
    totalAmount: '₱' + calculateTotal().toLocaleString('en-PH', { minimumFractionDigits: 2, maximumFractionDigits: 2 }),
    status: currentStatus,
    receiptFile: 'receipt_cement_oct15.jpeg'
  };

  const handleReject = () => {
    if (currentStatus === 'Rejected') {
      setErrorMessage('This expense has already been rejected.');
      setShowErrorModal(true);
      return;
    }
    setCurrentStatus('Rejected');
    setSuccessMessage('Expense has been rejected successfully.');
    setShowSuccessModal(true);
  };

  const handleApprove = () => {
    if (currentStatus === 'Approved') {
      setErrorMessage('This expense has already been approved.');
      setShowErrorModal(true);
      return;
    }
    setCurrentStatus('Approved');
    setSuccessMessage('Expense has been approved successfully.');
    setShowSuccessModal(true);
  };

  const handleEdit = () => {
    setIsEditModalOpen(true);
  };

  const handleEditSubmit = (updatedData: ExpenseFormData) => {
    setExpenseFormData(updatedData);
    setIsEditModalOpen(false);
    setSuccessMessage('Expense has been updated successfully.');
    setShowSuccessModal(true);
  };

  const handleDownloadReceipt = () => {
    const link = document.createElement('a');
    link.href = '#';
    link.download = expenseData.receiptFile;
    setSuccessMessage('Receipt download started.');
    setShowSuccessModal(true);
  };

  const handleNewProject = () => {
    navigate('/project-costs-receipts');
  };

  const handleViewSummary = () => {
    navigate('/expense-summary');
  };

  const handleExportReport = () => {
    setSuccessMessage('Report exported successfully.');
    setShowSuccessModal(true);
  };

  const handleGoBack = () => {
    navigate('/project-costs-receipts');
  };

  return (
    <div className="flex h-screen bg-gray-50 overflow-hidden">
      <Sidebar activePage="costs" />

      <div className="flex-1 ml-[230px] overflow-auto">
        <div className="p-8">
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
            className="mb-8"
          >
            <div className="flex items-center justify-between mb-6">
              <h1 className="text-3xl font-bold text-gray-900">Project Costs & Receipts</h1>
              <motion.button
                onClick={handleGoBack}
                className="bg-[#FA5426] hover:bg-[#E94A1F] text-white rounded-lg px-5 py-2.5 font-bold text-sm shadow-md transition-all duration-200 flex items-center gap-2"
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
              >
                <ArrowLeft className="w-4 h-4" />
                Back
              </motion.button>
            </div>

            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="relative">
                  <select
                    value={selectProject}
                    onChange={(e) => setSelectProject(e.target.value)}
                    className="appearance-none bg-white border border-gray-300 rounded-md px-4 py-2 pr-10 text-sm text-gray-700 cursor-pointer hover:border-gray-400 focus:outline-none focus:ring-2 focus:ring-[#FA5426] focus:border-transparent transition-all duration-200 min-w-[140px]"
                  >
                    <option value="Select Project">Select Project</option>
                    <option value="Condominium 1">Condominium 1</option>
                    <option value="Metro Office Renovation">Metro Office Renovation</option>
                    <option value="Apartment Renovation">Apartment Renovation</option>
                    <option value="Residential Complex">Residential Complex</option>
                  </select>
                  <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500 pointer-events-none" />
                </div>

                <div className="relative">
                  <select
                    value={dataRange}
                    onChange={(e) => setDataRange(e.target.value)}
                    className="appearance-none bg-white border border-gray-300 rounded-md px-4 py-2 pr-10 text-sm text-gray-700 cursor-pointer hover:border-gray-400 focus:outline-none focus:ring-2 focus:ring-[#FA5426] focus:border-transparent transition-all duration-200 min-w-[140px]"
                  >
                    <option value="Data Range">Data Range</option>
                    <option value="Last 7 Days">Last 7 Days</option>
                    <option value="Last 30 Days">Last 30 Days</option>
                    <option value="Last 3 Months">Last 3 Months</option>
                  </select>
                  <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500 pointer-events-none" />
                </div>

                <div className="relative">
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="appearance-none bg-white border border-gray-300 rounded-md px-4 py-2 pr-10 text-sm text-gray-700 cursor-pointer hover:border-gray-400 focus:outline-none focus:ring-2 focus:ring-[#FA5426] focus:border-transparent transition-all duration-200 min-w-[140px]"
                  >
                    <option value="Category">Category</option>
                    <option value="Civil Works">Civil Works</option>
                    <option value="Tools & Equipment">Tools & Equipment</option>
                    <option value="Painting">Painting</option>
                    <option value="Structural Steel work">Structural Steel work</option>
                    <option value="Electrical">Electrical</option>
                  </select>
                  <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500 pointer-events-none" />
                </div>
              </div>

              <div className="flex items-center gap-3">
                <motion.button
                  onClick={handleNewProject}
                  className="bg-[#FA5426] hover:bg-[#E94A1F] text-white rounded-lg px-5 py-2.5 font-bold text-sm shadow-md transition-all duration-200 flex items-center gap-2"
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                >
                  <Plus className="w-4 h-4" strokeWidth={2.5} />
                  New Project
                </motion.button>

                <motion.button
                  onClick={handleViewSummary}
                  className="bg-[#FA5426] hover:bg-[#E94A1F] text-white rounded-lg px-5 py-2.5 font-bold text-sm shadow-md transition-all duration-200"
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                >
                  View Summary
                </motion.button>

                <motion.button
                  onClick={handleExportReport}
                  className="bg-[#FA5426] hover:bg-[#E94A1F] text-white rounded-lg px-5 py-2.5 font-bold text-sm shadow-md transition-all duration-200"
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                >
                  Export Report
                </motion.button>
              </div>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.1 }}
            className="mb-6"
          >
            <h2 className="text-2xl font-bold text-gray-900">Expense Review & Approval</h2>
          </motion.div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.4, delay: 0.2 }}
              className="bg-white rounded-lg border border-gray-200 overflow-hidden"
            >
              <div className="border-b-2 border-[#FA5426] px-6 py-3">
                <h3 className="text-base font-bold text-gray-900">Expense Information</h3>
              </div>

              <div className="p-6 space-y-3">
                <div className="flex">
                  <span className="font-semibold text-gray-900 w-36 text-sm">Project Name:</span>
                  <span className="text-gray-700 text-sm">{expenseData.projectName}</span>
                </div>
                <div className="flex">
                  <span className="font-semibold text-gray-900 w-36 text-sm">Date:</span>
                  <span className="text-gray-700 text-sm">{expenseData.date}</span>
                </div>
                <div className="flex">
                  <span className="font-semibold text-gray-900 w-36 text-sm">Type:</span>
                  <span className="text-gray-700 text-sm">{expenseData.type}</span>
                </div>
                <div className="flex">
                  <span className="font-semibold text-gray-900 w-36 text-sm">Category:</span>
                  <span className="text-gray-700 text-sm">{expenseData.category}</span>
                </div>
                <div className="flex">
                  <span className="font-semibold text-gray-900 w-36 text-sm">Material:</span>
                  <span className="text-gray-700 text-sm">{expenseData.material}</span>
                </div>
              </div>

              <div className="border-t border-gray-200">
                <div className="border-b-2 border-[#FA5426] px-6 py-3">
                  <h3 className="text-base font-bold text-gray-900">Cost Details</h3>
                </div>

                <div className="p-6 space-y-3">
                  <div className="flex">
                    <span className="font-semibold text-gray-900 w-36 text-sm">Quantity:</span>
                    <span className="text-gray-700 text-sm">{expenseData.quantity}</span>
                  </div>
                  <div className="flex">
                    <span className="font-semibold text-gray-900 w-36 text-sm">Unit Cost:</span>
                    <span className="text-gray-700 text-sm">{expenseData.unitCost}</span>
                  </div>
                  <div className="bg-blue-50 px-4 py-3 rounded mt-4">
                    <div className="flex justify-between items-center">
                      <span className="font-bold text-gray-900 text-sm">Total Amount:</span>
                      <span className="font-bold text-gray-900 text-lg">{expenseData.totalAmount}</span>
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.4, delay: 0.3 }}
              className="bg-white rounded-lg border border-gray-200 overflow-hidden"
            >
              <div className="border-b-2 border-[#FA5426] px-6 py-3">
                <h3 className="text-base font-bold text-gray-900">Receipt</h3>
              </div>

              <div className="p-6">
                <div className="bg-gray-100 rounded-lg p-8 flex flex-col items-center justify-center min-h-[280px] border border-gray-200">
                  <div className="w-16 h-16 bg-gray-300 rounded-full flex items-center justify-center mb-4">
                    <svg className="w-8 h-8 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                    </svg>
                  </div>
                  <p className="text-sm text-gray-700 text-center mb-4 font-medium">{expenseData.receiptFile}</p>
                  <motion.button
                    onClick={handleDownloadReceipt}
                    className="bg-[#FA5426] hover:bg-[#E94A1F] text-white rounded-md px-6 py-2 font-semibold text-sm shadow-sm transition-all duration-200"
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                  >
                    Download Receipt
                  </motion.button>
                </div>

                <div className="mt-6">
                  <h3 className="text-base font-bold text-gray-900 mb-3">Current Status:</h3>
                  <div className={`inline-flex items-center px-5 py-2 rounded-full border ${
                    currentStatus === 'Approved'
                      ? 'bg-green-100 border-green-300'
                      : currentStatus === 'Rejected'
                      ? 'bg-red-100 border-red-300'
                      : 'bg-yellow-100 border-yellow-300'
                  }`}>
                    {currentStatus === 'Approved' ? (
                      <Check className="w-5 h-5 mr-2 text-green-700" strokeWidth={2.5} />
                    ) : currentStatus === 'Rejected' ? (
                      <X className="w-5 h-5 mr-2 text-red-700" strokeWidth={2.5} />
                    ) : (
                      <AlertCircle className="w-5 h-5 mr-2 text-yellow-700" strokeWidth={2.5} />
                    )}
                    <span className={`font-bold text-sm ${
                      currentStatus === 'Approved'
                        ? 'text-green-700'
                        : currentStatus === 'Rejected'
                        ? 'text-red-700'
                        : 'text-yellow-700'
                    }`}>{currentStatus}</span>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.4 }}
            className="bg-white rounded-lg border border-gray-200 px-6 py-4"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <span className="text-base font-bold text-gray-900">Actions:</span>
                <motion.button
                  onClick={handleReject}
                  className="bg-[#DC2626] hover:bg-[#B91C1C] text-white rounded-md px-8 py-2 font-semibold text-sm shadow-sm transition-all duration-200"
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                >
                  Reject
                </motion.button>

                <motion.button
                  onClick={handleApprove}
                  className="bg-[#16A34A] hover:bg-[#15803D] text-white rounded-md px-8 py-2 font-semibold text-sm shadow-sm transition-all duration-200"
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                >
                  Approve
                </motion.button>
              </div>

              <motion.button
                onClick={handleEdit}
                className="bg-[#FA5426] hover:bg-[#E94A1F] text-white rounded-md px-10 py-2 font-semibold text-sm shadow-sm transition-all duration-200"
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
              >
                Edit
              </motion.button>
            </div>
          </motion.div>
        </div>
      </div>

      <EditExpenseModal
        isOpen={isEditModalOpen}
        onClose={() => setIsEditModalOpen(false)}
        onSubmit={handleEditSubmit}
        initialData={expenseFormData}
      />

      <SuccessModal
        isOpen={showSuccessModal}
        onClose={() => setShowSuccessModal(false)}
        message={successMessage}
      />

      <ErrorModal
        isOpen={showErrorModal}
        onClose={() => setShowErrorModal(false)}
        message={errorMessage}
      />
    </div>
  );
}
