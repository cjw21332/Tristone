import { useState, useMemo, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ChevronDown, ArrowLeft } from 'lucide-react';
import Sidebar from '../components/Layout/Sidebar';

interface ExpenseCategory {
  category: string;
  totalCost: number;
}

interface ExpenseItem {
  id: string;
  category: string;
  totalCost: number;
  projectName: string;
  date: string;
}

const mockExpenseData: ExpenseItem[] = [
  { id: '1', category: 'Civil Works', totalCost: 245000.00, projectName: 'Condominium 1', date: 'Oct. 15, 2025' },
  { id: '2', category: 'Tools & Equipment', totalCost: 175500.00, projectName: 'Metro Office Renovation', date: 'Oct. 18, 2025' },
  { id: '3', category: 'Painting', totalCost: 87500.00, projectName: 'Apartment Renovation', date: 'Oct. 20, 2025' },
  { id: '4', category: 'Structural Steel work', totalCost: 468000.00, projectName: 'Condominium 1', date: 'Oct. 21, 2025' },
  { id: '5', category: 'Electrical', totalCost: 295000.00, projectName: 'Residential Complex', date: 'Oct. 22, 2025' },
  { id: '6', category: 'Civil Works', totalCost: 245000.00, projectName: 'Condominium 1', date: 'Oct. 23, 2025' },
  { id: '7', category: 'Tools & Equipment', totalCost: 175500.00, projectName: 'Metro Office Renovation', date: 'Oct. 24, 2025' },
  { id: '8', category: 'Painting', totalCost: 87500.00, projectName: 'Apartment Renovation', date: 'Oct. 25, 2025' },
  { id: '9', category: 'Structural Steel work', totalCost: 468000.00, projectName: 'Residential Complex', date: 'Oct. 26, 2025' },
  { id: '10', category: 'Electrical', totalCost: 295000.00, projectName: 'Condominium 1', date: 'Oct. 27, 2025' },
];

export default function ExpenseSummary() {
  const navigate = useNavigate();
  const [selectProject, setSelectProject] = useState('All Projects');
  const [dataRange, setDataRange] = useState('All Time');
  const [category, setCategory] = useState('All Categories');
  const [expenses] = useState<ExpenseItem[]>(mockExpenseData);

  const filteredExpenses = useMemo(() => {
    return expenses.filter(expense => {
      const projectMatch = selectProject === 'All Projects' || expense.projectName === selectProject;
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
      acc[expense.category] += expense.totalCost;
      return acc;
    }, {} as Record<string, number>);

    return Object.entries(grouped).map(([category, totalCost]) => ({
      category,
      totalCost
    }));
  }, [filteredExpenses]);

  const subtotal = groupedExpenses.reduce((sum, expense) => sum + expense.totalCost, 0);

  useEffect(() => {
    console.log('Filters applied:', { selectProject, dataRange, category });
    console.log('Filtered expenses:', filteredExpenses.length);
  }, [selectProject, dataRange, category, filteredExpenses]);

  const handleBack = () => {
    navigate('/project-costs-receipts');
  };

  const handleExportPDF = () => {
    const dataToExport = {
      filters: { project: selectProject, dateRange: dataRange, category },
      expenses: groupedExpenses,
      subtotal
    };
    console.log('Exporting to PDF:', dataToExport);
    alert(`Exporting ${groupedExpenses.length} categories to PDF\nSubtotal: ₱${subtotal.toLocaleString('en-PH', { minimumFractionDigits: 2 })}`);
  };

  const handleExportExcel = () => {
    const dataToExport = {
      filters: { project: selectProject, dateRange: dataRange, category },
      expenses: groupedExpenses,
      subtotal
    };
    console.log('Exporting to Excel:', dataToExport);
    alert(`Exporting ${groupedExpenses.length} categories to Excel\nSubtotal: ₱${subtotal.toLocaleString('en-PH', { minimumFractionDigits: 2 })}`);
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
                onClick={handleBack}
                className="bg-[#FA5426] hover:bg-[#E94A1F] text-white rounded-lg px-5 py-2.5 font-bold text-sm shadow-md transition-all duration-200 flex items-center gap-2"
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
              >
                <ArrowLeft className="w-4 h-4" />
                Back
              </motion.button>
            </div>

            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="relative">
                  <select
                    value={selectProject}
                    onChange={(e) => setSelectProject(e.target.value)}
                    className="appearance-none bg-white border-2 border-gray-300 rounded-lg px-4 py-2.5 pr-10 text-sm text-gray-700 font-medium cursor-pointer hover:border-gray-400 focus:outline-none focus:ring-2 focus:ring-[#FA5426] focus:border-transparent transition-all duration-200 min-w-[180px]"
                  >
                    <option value="All Projects">All Projects</option>
                    <option value="Condominium 1">Condominium 1</option>
                    <option value="Metro Office Renovation">Metro Office Renovation</option>
                    <option value="Apartment Renovation">Apartment Renovation</option>
                    <option value="Residential Complex">Residential Complex</option>
                  </select>
                  <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500 pointer-events-none" />
                </div>

                <div className="relative">
                  <select
                    value={dataRange}
                    onChange={(e) => setDataRange(e.target.value)}
                    className="appearance-none bg-white border-2 border-gray-300 rounded-lg px-4 py-2.5 pr-10 text-sm text-gray-700 font-medium cursor-pointer hover:border-gray-400 focus:outline-none focus:ring-2 focus:ring-[#FA5426] focus:border-transparent transition-all duration-200 min-w-[180px]"
                  >
                    <option value="All Time">All Time</option>
                    <option value="Last 7 Days">Last 7 Days</option>
                    <option value="Last 30 Days">Last 30 Days</option>
                    <option value="Last 3 Months">Last 3 Months</option>
                  </select>
                  <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500 pointer-events-none" />
                </div>

                <div className="relative">
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="appearance-none bg-white border-2 border-gray-300 rounded-lg px-4 py-2.5 pr-10 text-sm text-gray-700 font-medium cursor-pointer hover:border-gray-400 focus:outline-none focus:ring-2 focus:ring-[#FA5426] focus:border-transparent transition-all duration-200 min-w-[180px]"
                  >
                    <option value="All Categories">All Categories</option>
                    <option value="Civil Works">Civil Works</option>
                    <option value="Tools & Equipment">Tools & Equipment</option>
                    <option value="Painting">Painting</option>
                    <option value="Structural Steel work">Structural Steel work</option>
                    <option value="Electrical">Electrical</option>
                  </select>
                  <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500 pointer-events-none" />
                </div>
              </div>

              <div className="flex items-center gap-3">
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
                  {groupedExpenses.length === 0 ? (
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
    </div>
  );
}
