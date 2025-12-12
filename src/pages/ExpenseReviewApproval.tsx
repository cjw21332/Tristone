import { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ChevronDown, Plus, Check, X, AlertCircle, ArrowLeft, Trash2 } from 'lucide-react';
import { API_BASE_URL } from '../utils/apiConfig';
import Sidebar from '../components/Layout/Sidebar';
import SuccessModal from '../components/SuccessModal';
import ErrorModal from '../components/ErrorModal';
import EditExpenseModal, { ExpenseFormData } from '../components/ExpenseReview/EditExpenseModal';
import ExportReportModal from '../components/ExportReportModal';
import ReceiptPreviewModal from '../components/ReceiptPreviewModal';

interface CostEntry {
  _id: string;
  project_name: string;
  date: string;
  type: string;
  category: string;
  quantity: number;
  unit: string;
  unit_cost: number;
  total: number;
  status: 'Approved' | 'Pending' | 'Rejected' | 'Paid';
}

export default function ExpenseReviewApproval() {
  const location = useLocation();
  const navigate = useNavigate();
  const costId = location.state?.entry?._id;

  const [costEntry, setCostEntry] = useState<CostEntry | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [projects, setProjects] = useState<string[]>([]);
  const [categories, setCategories] = useState<string[]>([]);
  const [selectProject, setSelectProject] = useState('Select Project');
  const [dataRange, setDataRange] = useState('Data Range');
  const [category, setCategory] = useState('Category');
  const [currentStatus, setCurrentStatus] = useState<'Approved' | 'Pending' | 'Rejected' | 'Paid'>('Pending');
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [showErrorModal, setShowErrorModal] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [expenseFormData, setExpenseFormData] = useState<ExpenseFormData>({
    projectName: '',
    date: '',
    type: '',
    category: '',
    material: '',
    quantity: '',
    unit: '',
    unitCost: '0'
  });
  const [showExportModal, setShowExportModal] = useState(false);
  const [showReceiptPreviewModal, setShowReceiptPreviewModal] = useState(false);

  // Fetch projects from Portfolio Management
  useEffect(() => {
    const fetchProjects = async () => {
      try {
        const response = await fetch(`${API_BASE_URL}/api/projects`);
        if (!response.ok) {
          throw new Error(`Failed to fetch projects: ${response.status}`);
        }

        const projectsData = await response.json();

        if (Array.isArray(projectsData)) {
          const projectNames = projectsData.map((project: any) => project.projectName);
          setProjects(['Select Project', ...projectNames]);
        }
      } catch (err) {
        console.error('Error fetching projects:', err);
        setProjects(['Select Project']);
      }
    };

    fetchProjects();
  }, []);

  // Fetch categories from project costs
  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const response = await fetch(`${API_BASE_URL}/api/project-costs`);
        if (!response.ok) {
          throw new Error(`Failed to fetch project costs: ${response.status}`);
        }

        const data = await response.json();

        if (data.success && Array.isArray(data.items)) {
          const uniqueCategories = [...new Set(data.items.map((item: any) => item.category))] as string[];
          setCategories(['Category', ...uniqueCategories]);
        }
      } catch (err) {
        console.error('Error fetching categories:', err);
        setCategories(['Category']);
      }
    };

    fetchCategories();
  }, []);

  // Fetch cost entry from backend
  useEffect(() => {
    const fetchCostEntry = async () => {
      if (!costId) {
        setIsLoading(false);
        return;
      }

      setIsLoading(true);
      try {
        const response = await fetch(`${API_BASE_URL}/api/project-costs/${costId}`);
        if (!response.ok) {
          throw new Error(`Failed to fetch cost entry: ${response.status}`);
        }

        const data = await response.json();

        if (data.success) {
          const cost = data.cost;
          setCostEntry(cost);
          setCurrentStatus(cost.status);
          setSelectProject(cost.project_name);
          setCategory(cost.category);

          setExpenseFormData({
            projectName: cost.project_name,
            date: new Date(cost.date).toISOString().split('T')[0],
            type: cost.type,
            category: cost.category,
            material: cost.category,
            quantity: cost.quantity.toString(),
            unit: cost.unit,
            unitCost: cost.unit_cost.toString()
          });
        } else {
          throw new Error(data.message || 'Failed to load cost entry');
        }
      } catch (err) {
        const errorMsg = err instanceof Error ? err.message : 'Failed to load cost entry';
        console.error('Error fetching cost entry:', err);
        setErrorMessage(errorMsg);
        setShowErrorModal(true);
      } finally {
        setIsLoading(false);
      }
    };

    fetchCostEntry();
  }, [costId]);

  const calculateTotal = () => {
    if (!costEntry) return 0;
    return costEntry.total;
  };

  const formatCurrency = (amount: number): string => {
    return `₱${amount.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',')}`;
  };

  const expenseData = {
    project_name: expenseFormData.projectName,
    projectName: expenseFormData.projectName,
    date: expenseFormData.date,
    type: expenseFormData.type,
    category: expenseFormData.category,
    material: expenseFormData.material,
    quantity: expenseFormData.quantity,
    unit: expenseFormData.unit,
    unit_cost: parseFloat(expenseFormData.unitCost) || 0,
    unitCost: parseFloat(expenseFormData.unitCost) || 0,
    total: calculateTotal(),
    totalAmount: calculateTotal(),
    status: currentStatus
  };

  const handleReject = async () => {
    if (!costId) {
      setErrorMessage('Cost entry ID not found');
      setShowErrorModal(true);
      return;
    }

    if (currentStatus === 'Rejected') {
      setErrorMessage('This expense has already been rejected.');
      setShowErrorModal(true);
      return;
    }

    try {
      const response = await fetch(`${API_BASE_URL}/api/project-costs/${costId}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          status: 'Rejected'
        })
      });

      if (!response.ok) {
        throw new Error(`Failed to update status: ${response.status}`);
      }

      const data = await response.json();

      if (data.success) {
        setCurrentStatus('Rejected');
        setSuccessMessage('Expense has been rejected successfully and saved to the database.');
        setShowSuccessModal(true);
        // Auto-redirect after 2 seconds
        setTimeout(() => {
          navigate('/project-costs-receipts', { replace: true });
        }, 2000);
      } else {
        throw new Error(data.message || 'Failed to update expense status');
      }
    } catch (err) {
      const errorMsg = err instanceof Error ? err.message : 'Failed to reject expense';
      console.error('Error rejecting expense:', err);
      setErrorMessage(errorMsg);
      setShowErrorModal(true);
    }
  };

  const handleApprove = async () => {
    if (!costId) {
      setErrorMessage('Cost entry ID not found');
      setShowErrorModal(true);
      return;
    }

    if (currentStatus === 'Approved') {
      setErrorMessage('This expense has already been approved.');
      setShowErrorModal(true);
      return;
    }

    try {
      const response = await fetch(`${API_BASE_URL}/api/project-costs/${costId}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          status: 'Approved'
        })
      });

      if (!response.ok) {
        throw new Error(`Failed to update status: ${response.status}`);
      }

      const data = await response.json();

      if (data.success) {
        setCurrentStatus('Approved');
        setSuccessMessage('Expense has been approved successfully and saved to the database.');
        setShowSuccessModal(true);
        // Auto-redirect after 2 seconds
        setTimeout(() => {
          navigate('/project-costs-receipts', { replace: true });
        }, 2000);
      } else {
        throw new Error(data.message || 'Failed to update expense status');
      }
    } catch (err) {
      const errorMsg = err instanceof Error ? err.message : 'Failed to approve expense';
      console.error('Error approving expense:', err);
      setErrorMessage(errorMsg);
      setShowErrorModal(true);
    }
  };

  const handlePaid = async () => {
    if (!costId) {
      setErrorMessage('Cost entry ID not found');
      setShowErrorModal(true);
      return;
    }

    if (currentStatus === 'Paid') {
      setErrorMessage('This expense has already been marked as paid.');
      setShowErrorModal(true);
      return;
    }

    try {
      const response = await fetch(`${API_BASE_URL}/api/project-costs/${costId}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          status: 'Paid'
        })
      });

      if (!response.ok) {
        throw new Error(`Failed to update status: ${response.status}`);
      }

      const data = await response.json();

      if (data.success) {
        setCurrentStatus('Paid');
        setSuccessMessage('Expense has been marked as paid successfully and saved to the database.');
        setShowSuccessModal(true);
        // Auto-redirect after 2 seconds
        setTimeout(() => {
          navigate('/project-costs-receipts', { replace: true });
        }, 2000);
      } else {
        throw new Error(data.message || 'Failed to update expense status');
      }
    } catch (err) {
      const errorMsg = err instanceof Error ? err.message : 'Failed to mark expense as paid';
      console.error('Error marking expense as paid:', err);
      setErrorMessage(errorMsg);
      setShowErrorModal(true);
    }
  };

  const handleEdit = () => {
    setIsEditModalOpen(true);
  };

  const handleDelete = async () => {
    if (!costId) {
      setErrorMessage('Cost entry ID not found');
      setShowErrorModal(true);
      return;
    }

    if (!window.confirm('Are you sure you want to delete this expense? This action cannot be undone.')) {
      return;
    }

    try {
      const response = await fetch(`${API_BASE_URL}/api/project-costs/${costId}`, {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json'
        }
      });

      if (!response.ok) {
        throw new Error(`Failed to delete expense: ${response.status}`);
      }

      const data = await response.json();

      if (data.success) {
        setSuccessMessage('Expense has been deleted successfully.');
        setShowSuccessModal(true);
        // Auto-redirect after 2 seconds
        setTimeout(() => {
          navigate('/project-costs-receipts', { replace: true });
        }, 2000);
      } else {
        throw new Error(data.message || 'Failed to delete expense');
      }
    } catch (err) {
      const errorMsg = err instanceof Error ? err.message : 'Failed to delete expense';
      console.error('Error deleting expense:', err);
      setErrorMessage(errorMsg);
      setShowErrorModal(true);
    }
  };

  const handleEditSubmit = async (updatedData: ExpenseFormData) => {
    if (!costId) {
      setErrorMessage('Cost entry ID not found');
      setShowErrorModal(true);
      return;
    }

    try {
      const qty = parseFloat(updatedData.quantity) || 0;
      const cost = parseFloat(updatedData.unitCost) || 0;
      const total = qty * cost;

      const response = await fetch(`${API_BASE_URL}/api/project-costs/${costId}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          project_name: updatedData.projectName,
          date: updatedData.date,
          type: updatedData.type,
          category: updatedData.category,
          quantity: qty,
          unit: updatedData.unit,
          unit_cost: cost,
          total: total
        })
      });

      if (!response.ok) {
        throw new Error(`Failed to update expense: ${response.status}`);
      }

      const data = await response.json();

      if (data.success) {
        setExpenseFormData(updatedData);
        setCostEntry(prev => prev ? {
          ...prev,
          project_name: updatedData.projectName,
          date: updatedData.date,
          type: updatedData.type,
          category: updatedData.category,
          quantity: qty,
          unit: updatedData.unit,
          unit_cost: cost,
          total: total
        } : null);
        setIsEditModalOpen(false);
        setSuccessMessage('Expense has been updated successfully and saved to the database.');
        setShowSuccessModal(true);
        // Auto-redirect after 2 seconds to refresh parent table
        setTimeout(() => {
          navigate('/project-costs-receipts', { replace: true });
        }, 2000);
      } else {
        throw new Error(data.message || 'Failed to update expense');
      }
    } catch (err) {
      const errorMsg = err instanceof Error ? err.message : 'Failed to update expense';
      console.error('Error updating expense:', err);
      setErrorMessage(errorMsg);
      setShowErrorModal(true);
    }
  };

  if (isLoading) {
    return (
      <div className="flex h-screen bg-gray-50 overflow-hidden">
        <Sidebar activePage="costs" />
        <div className="flex-1 ml-[280px] overflow-auto">
          <div className="p-8 flex items-center justify-center h-full">
            <div className="flex flex-col items-center gap-3">
              <motion.div
                animate={{ rotate: 360 }}
                transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                className="w-8 h-8 border-4 border-[#FA5426] border-t-transparent rounded-full"
              />
              <p className="text-sm text-gray-500">Loading expense details...</p>
            </div>
          </div>
        </div>
      </div>
    );
  }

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
    setShowExportModal(true);
  };

  const handleGoBack = () => {
    navigate('/project-costs-receipts');
  };

  return (
    <div className="flex h-screen bg-gray-50 overflow-hidden">
      <Sidebar activePage="costs" />

      <div className="flex-1 ml-[280px] overflow-auto">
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

            <div className="flex items-center justify-end gap-8">
              <motion.button
                onClick={handleNewProject}
                className="bg-[#FA5426] hover:bg-[#E94A1F] text-white rounded-lg px-6 py-2.5 font-bold text-sm shadow-md transition-all duration-200 flex items-center gap-2 whitespace-nowrap"
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
              >
                <Plus className="w-4 h-4" strokeWidth={2.5} />
                New Project
              </motion.button>

              <motion.button
                onClick={handleViewSummary}
                className="bg-[#FA5426] hover:bg-[#E94A1F] text-white rounded-lg px-6 py-2.5 font-bold text-sm shadow-md transition-all duration-200 whitespace-nowrap"
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
              >
                View Summary
              </motion.button>

              <motion.button
                onClick={handleExportReport}
                className="bg-[#FA5426] hover:bg-[#E94A1F] text-white rounded-lg px-6 py-2.5 font-bold text-sm shadow-md transition-all duration-200 whitespace-nowrap"
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
              >
                Export Report
              </motion.button>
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
                      <span className="font-bold text-gray-900 text-lg">{formatCurrency(expenseData.totalAmount)}</span>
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
                {/* Receipt Preview Section */}
                <div className="bg-gradient-to-br from-blue-50 to-blue-100 rounded-lg p-6 border-2 border-blue-200 mb-6">
                  <div className="flex items-center justify-center mb-4">
                    <svg className="w-12 h-12 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z" />
                    </svg>
                  </div>
                  <h4 className="text-lg font-bold text-blue-900 text-center mb-2">Receipt Preview</h4>
                  <p className="text-sm text-blue-700 text-center mb-4">Click the button below to view and download the receipt for this expense</p>
                  <motion.button
                    onClick={() => setShowReceiptPreviewModal(true)}
                    className="w-full bg-blue-600 hover:bg-blue-700 text-white rounded-lg px-6 py-3 font-semibold text-sm shadow-md transition-all duration-200"
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                  >
                    View & Download Receipt
                  </motion.button>
                </div>

                <div className="mt-6">
                  <h3 className="text-base font-bold text-gray-900 mb-3">Current Status:</h3>
                  <div className={`inline-flex items-center px-5 py-2 rounded-full border ${
                    currentStatus === 'Approved'
                      ? 'bg-green-100 border-green-300'
                      : currentStatus === 'Rejected'
                      ? 'bg-red-100 border-red-300'
                      : currentStatus === 'Paid'
                      ? 'bg-blue-100 border-blue-300'
                      : 'bg-yellow-100 border-yellow-300'
                  }`}>
                    {currentStatus === 'Approved' ? (
                      <Check className="w-5 h-5 mr-2 text-green-700" strokeWidth={2.5} />
                    ) : currentStatus === 'Rejected' ? (
                      <X className="w-5 h-5 mr-2 text-red-700" strokeWidth={2.5} />
                    ) : currentStatus === 'Paid' ? (
                      <Check className="w-5 h-5 mr-2 text-blue-700" strokeWidth={2.5} />
                    ) : (
                      <AlertCircle className="w-5 h-5 mr-2 text-yellow-700" strokeWidth={2.5} />
                    )}
                    <span className={`font-bold text-sm ${
                      currentStatus === 'Approved'
                        ? 'text-green-700'
                        : currentStatus === 'Rejected'
                        ? 'text-red-700'
                        : currentStatus === 'Paid'
                        ? 'text-blue-700'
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

                <motion.button
                  onClick={handlePaid}
                  className="bg-[#3B82F6] hover:bg-[#2563EB] text-white rounded-md px-8 py-2 font-semibold text-sm shadow-sm transition-all duration-200"
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                >
                  Paid
                </motion.button>
              </div>

              <div className="flex items-center gap-3">
                <motion.button
                  onClick={handleEdit}
                  className="bg-[#FA5426] hover:bg-[#E94A1F] text-white rounded-md px-10 py-2 font-semibold text-sm shadow-sm transition-all duration-200"
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                >
                  Edit
                </motion.button>

                <motion.button
                  onClick={handleDelete}
                  className="bg-[#EF4444] hover:bg-[#DC2626] text-white rounded-md px-6 py-2 font-semibold text-sm shadow-sm transition-all duration-200 flex items-center gap-2"
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                >
                  <Trash2 className="w-4 h-4" />
                  Delete
                </motion.button>
              </div>
            </div>
          </motion.div>
        </div>
      </div>

      <EditExpenseModal
        isOpen={isEditModalOpen}
        onClose={() => setIsEditModalOpen(false)}
        onSubmit={handleEditSubmit}
        initialData={expenseFormData}
        projects={projects}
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

      <ExportReportModal
        isOpen={showExportModal}
        onClose={() => setShowExportModal(false)}
        data={expenseData}
      />

      <ReceiptPreviewModal
        isOpen={showReceiptPreviewModal}
        onClose={() => setShowReceiptPreviewModal(false)}
        data={expenseData}
      />
    </div>
  );
}
