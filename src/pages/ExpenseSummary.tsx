import { useState, useMemo, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowLeft } from 'lucide-react';
import Sidebar from '../components/Layout/Sidebar';
import SuccessModal from '../components/SuccessModal';
import ErrorModal from '../components/ErrorModal';
import { generateExpenseSummaryPDF, generateExpenseSummaryExcel } from '../utils/expenseSummaryGenerator';
import { API_BASE_URL } from '../utils/apiConfig';

interface ExpenseCategory {
  category: string;
  totalCost: number;
}

interface ExpenseItem {
  _id: string;
  category: string;
  total: number;
  project_name: string;
  date: string;
}

export default function ExpenseSummary() {
  const navigate = useNavigate();
  const [selectProject, setSelectProject] = useState('All Projects');
  const [dataRange, setDataRange] = useState('All Time');
  const [category, setCategory] = useState('All Categories');
  const [expenses, setExpenses] = useState<ExpenseItem[]>([]);
  const [projects, setProjects] = useState<string[]>(['All Projects']);
  const [categories, setCategories] = useState<string[]>(['All Categories']);
  const [isLoading, setIsLoading] = useState(true);
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [showErrorModal, setShowErrorModal] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');
  const [errorMessage, setErrorMessage] = useState('');

  const filteredExpenses = useMemo(() => {
    return expenses.filter(expense => {
      const projectMatch = selectProject === 'All Projects' || expense.project_name === selectProject;
      const categoryMatch = category === 'All Categories' || expense.category === category;

      let dateMatch = true;
      if (dataRange !== 'All Time') {
        const expenseDate = new Date(expense.date);
        const today = new Date();

        if (dataRange === 'Last 7 Days') {
          const weekAgo = new Date(today.getTime() - 7 * 24 * 60 * 60 * 1000);
          dateMatch = expenseDate >= weekAgo;
        } else if (dataRange === 'Last 30 Days') {
          const monthAgo = new Date(today.getTime() - 30 * 24 * 60 * 60 * 1000);
          dateMatch = expenseDate >= monthAgo;
        } else if (dataRange === 'Last 3 Months') {
          const threeMonthsAgo = new Date(today.getTime() - 90 * 24 * 60 * 60 * 1000);
          dateMatch = expenseDate >= threeMonthsAgo;
        }
      }

      return projectMatch && categoryMatch && dateMatch;
    });
  }, [expenses, selectProject, category, dataRange]);

  const groupedExpenses = useMemo(() => {
    const grouped = filteredExpenses.reduce((acc, expense) => {
      if (!acc[expense.category]) {
        acc[expense.category] = 0;
      }
      acc[expense.category] += expense.total;
      return acc;
    }, {} as Record<string, number>);

    return Object.entries(grouped).map(([category, totalCost]) => ({
      category,
      totalCost
    }));
  }, [filteredExpenses]);

  const subtotal = groupedExpenses.reduce((sum, expense) => sum + expense.totalCost, 0);

  // Fetch all project costs from backend
  useEffect(() => {
    const fetchProjectCosts = async () => {
      setIsLoading(true);
      try {
        const response = await fetch(`${API_BASE_URL}/api/project-costs`);
        if (!response.ok) {
          throw new Error(`Failed to fetch project costs: ${response.status}`);
        }

        const data = await response.json();

        if (data.success && Array.isArray(data.items)) {
          // Transform backend data
          const costs: ExpenseItem[] = data.items.map((item: any) => ({
            _id: item._id,
            category: item.category,
            total: item.total,
            project_name: item.project_name,
            date: item.date
          }));

          setExpenses(costs);

          // Extract unique projects
          const uniqueProjects = [...new Set(costs.map(c => c.project_name))];
          setProjects(['All Projects', ...uniqueProjects]);

          // Extract unique categories
          const uniqueCategories = [...new Set(costs.map(c => c.category))];
          setCategories(['All Categories', ...uniqueCategories]);
        }
      } catch (err) {
        const errorMsg = err instanceof Error ? err.message : 'Failed to fetch project costs';
        console.error('Error fetching project costs:', err);
        setErrorMessage(errorMsg);
        setShowErrorModal(true);
      } finally {
        setIsLoading(false);
      }
    };

    fetchProjectCosts();
  }, []);

  // Fetch projects from Portfolio Management for dropdown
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
          setProjects(['All Projects', ...projectNames]);
        }
      } catch (err) {
        console.error('Error fetching projects:', err);
      }
    };

    fetchProjects();
  }, []);

  const handleBack = () => {
    navigate('/project-costs-receipts');
  };

  const handleExportPDF = async () => {
    if (groupedExpenses.length === 0) {
      setErrorMessage('No expenses to export. Please adjust your filters.');
      setShowErrorModal(true);
      return;
    }

    try {
      const dataToExport = {
        expenses: groupedExpenses,
        subtotal,
        generatedDate: new Date().toISOString()
      };

      await generateExpenseSummaryPDF(dataToExport, `expense-summary-${new Date().toISOString().split('T')[0]}.pdf`);

      setSuccessMessage('Expense Summary PDF exported successfully!');
      setShowSuccessModal(true);

      setTimeout(() => setShowSuccessModal(false), 3000);
    } catch (error) {
      console.error('Error exporting PDF:', error);
      setErrorMessage('Failed to export PDF. Please try again.');
      setShowErrorModal(true);
    }
  };

  const handleExportExcel = async () => {
    if (groupedExpenses.length === 0) {
      setErrorMessage('No expenses to export. Please adjust your filters.');
      setShowErrorModal(true);
      return;
    }

    try {
      const dataToExport = {
        expenses: groupedExpenses,
        subtotal,
        generatedDate: new Date().toISOString()
      };

      await generateExpenseSummaryExcel(dataToExport, `expense-summary-${new Date().toISOString().split('T')[0]}.xlsx`);

      setSuccessMessage('Expense Summary Excel exported successfully!');
      setShowSuccessModal(true);

      setTimeout(() => setShowSuccessModal(false), 3000);
    } catch (error) {
      console.error('Error exporting Excel:', error);
      setErrorMessage('Failed to export Excel. Please try again.');
      setShowErrorModal(true);
    }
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
                onClick={handleBack}
                className="bg-[#FA5426] hover:bg-[#E94A1F] text-white rounded-lg px-5 py-2.5 font-bold text-sm shadow-md transition-all duration-200 flex items-center gap-2"
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
              >
                <ArrowLeft className="w-4 h-4" />
                Back
              </motion.button>
            </div>

            <div className="flex items-center justify-end gap-6">
              <motion.button
                onClick={handleExportPDF}
                className="bg-[#FA5426] hover:bg-[#E94A1F] text-white rounded-lg px-5 py-2.5 font-bold text-sm shadow-md transition-all duration-200"
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
              >
                Export to PDF
              </motion.button>

              <motion.button
                onClick={handleExportExcel}
                className="bg-green-700 hover:bg-green-800 text-white rounded-lg px-5 py-2.5 font-bold text-sm shadow-md transition-all duration-200"
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
              >
                Export to Excel
              </motion.button>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.1 }}
            className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden"
          >
            <div className="p-6 border-b border-gray-200">
              <h2 className="text-xl font-bold text-gray-900">Automated Expense Summary</h2>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="bg-blue-50 border-b border-gray-200">
                    <th className="text-center py-4 px-6 text-sm font-bold text-gray-900">
                      Category
                    </th>
                    <th className="text-center py-4 px-6 text-sm font-bold text-gray-900">
                      Total Cost ( ₱ )
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {isLoading ? (
                    <tr>
                      <td colSpan={2} className="py-8 text-center">
                        <div className="flex items-center justify-center gap-2">
                          <div className="animate-spin h-4 w-4 border-2 border-[#FA5426] border-t-transparent rounded-full"></div>
                          <span className="text-sm text-gray-600">Loading expense data...</span>
                        </div>
                      </td>
                    </tr>
                  ) : groupedExpenses.length === 0 ? (
                    <tr>
                      <td colSpan={2} className="py-8 text-center">
                        <p className="text-gray-500 text-sm">No expenses found matching the selected filters.</p>
                      </td>
                    </tr>
                  ) : (
                    groupedExpenses.map((expense, index) => (
                    <motion.tr
                      key={index}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.3, delay: 0.2 + index * 0.05 }}
                      className="border-b border-gray-100 hover:bg-gray-50 transition-colors duration-150"
                    >
                      <td className="py-4 px-6 text-center">
                        <span className="text-sm text-gray-900">{expense.category}</span>
                      </td>
                      <td className="py-4 px-6 text-center">
                        <span className="text-sm font-semibold text-gray-900">
                          ₱{expense.totalCost.toLocaleString('en-PH', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                        </span>
                      </td>
                    </motion.tr>
                  )))}
                </tbody>
                <tfoot>
                  <tr className="bg-blue-100 border-t-2 border-gray-300">
                    <td className="py-4 px-6 text-center">
                      <span className="text-base font-bold text-gray-900">Subtotal</span>
                    </td>
                    <td className="py-4 px-6 text-center">
                      <span className="text-base font-bold text-gray-900">
                        ₱{subtotal.toLocaleString('en-PH', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                      </span>
                    </td>
                  </tr>
                </tfoot>
              </table>
            </div>
          </motion.div>
        </div>
      </div>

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
