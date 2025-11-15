import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ChevronDown } from 'lucide-react';
import Sidebar from '../components/Layout/Sidebar';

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

const mockData: CostEntry[] = [
  {
    id: '1',
    projectName: 'Condominium 1',
    date: 'Oct. 15, 2025',
    type: 'Materials',
    category: 'Civil Works',
    quantityHours: '500 bags',
    amount: 245000.00,
    status: 'Approved'
  },
  {
    id: '2',
    projectName: 'Metro Office Renovation',
    date: 'Oct. 18, 2025',
    type: 'Equipment',
    category: 'Tools & Equipment',
    quantityHours: '5 days',
    amount: 175500.00,
    status: 'Pending'
  },
  {
    id: '3',
    projectName: 'Apartment Renovation',
    date: 'Oct. 20, 2025',
    type: 'Materials',
    category: 'Painting',
    quantityHours: '250 gallons',
    amount: 87500.00,
    status: 'Rejected'
  },
  {
    id: '4',
    projectName: 'Condominium 1',
    date: 'Oct. 21, 2025',
    type: 'Materials',
    category: 'Structural Steel work',
    quantityHours: '12 tons',
    amount: 468000.00,
    status: 'Pending'
  },
  {
    id: '5',
    projectName: 'Residential Complex',
    date: 'Oct. 22, 2025',
    type: 'Subcontractor',
    category: 'Electrical',
    quantityHours: '1 project',
    amount: 295000.00,
    status: 'Approved'
  },
  {
    id: '6',
    projectName: 'Apartment Renovation',
    date: 'Oct. 23, 2025',
    type: 'Materials',
    category: 'Painting',
    quantityHours: '250 gallons',
    amount: 87500.00,
    status: 'Rejected'
  },
  {
    id: '7',
    projectName: 'Condominium 1',
    date: 'Oct. 24, 2025',
    type: 'Materials',
    category: 'Structural Steel work',
    quantityHours: '12 tons',
    amount: 468000.00,
    status: 'Pending'
  },
  {
    id: '8',
    projectName: 'Residential Complex',
    date: 'Oct. 25, 2025',
    type: 'Subcontractor',
    category: 'Electrical',
    quantityHours: '1 project',
    amount: 295000.00,
    status: 'Approved'
  }
];

export default function ProjectCostsReceipts() {
  const navigate = useNavigate();
  const [selectProject, setSelectProject] = useState('Select Project');
  const [dataRange, setDataRange] = useState('Data Range');
  const [category, setCategory] = useState('Category');
  const [showExportDropdown, setShowExportDropdown] = useState(false);
  const [entries] = useState<CostEntry[]>(mockData);

  const totalExpenses = entries.reduce((sum, entry) => sum + entry.amount, 0);

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'Approved':
        return 'bg-green-500 text-white';
      case 'Pending':
        return 'bg-yellow-400 text-yellow-900';
      case 'Rejected':
        return 'bg-red-500 text-white';
      default:
        return 'bg-gray-400 text-white';
    }
  };

  const handleNewProject = () => {
    console.log('New Project clicked');
  };

  const handleViewSummary = () => {
    console.log('View Summary clicked');
  };

  const handleExportPDF = () => {
    console.log('Export PDF clicked');
    setShowExportDropdown(false);
  };

  const handleExportExcel = () => {
    console.log('Export Excel clicked');
    setShowExportDropdown(false);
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
            <h1 className="text-3xl font-bold text-gray-900 mb-6">Project Costs & Receipts</h1>

            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-4">
                <div className="relative">
                  <select
                    value={selectProject}
                    onChange={(e) => setSelectProject(e.target.value)}
                    className="appearance-none bg-white border-2 border-gray-300 rounded-lg px-4 py-2.5 pr-10 text-sm text-gray-700 font-medium cursor-pointer hover:border-gray-400 focus:outline-none focus:ring-2 focus:ring-[#FA5426] focus:border-transparent transition-all duration-200 min-w-[180px]"
                  >
                    <option>Select Project</option>
                    <option>Condominium 1</option>
                    <option>Metro Office Renovation</option>
                    <option>Apartment Renovation</option>
                    <option>Residential Complex</option>
                  </select>
                  <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500 pointer-events-none" />
                </div>

                <div className="relative">
                  <select
                    value={dataRange}
                    onChange={(e) => setDataRange(e.target.value)}
                    className="appearance-none bg-white border-2 border-gray-300 rounded-lg px-4 py-2.5 pr-10 text-sm text-gray-700 font-medium cursor-pointer hover:border-gray-400 focus:outline-none focus:ring-2 focus:ring-[#FA5426] focus:border-transparent transition-all duration-200 min-w-[180px]"
                  >
                    <option>Data Range</option>
                    <option>Last 7 Days</option>
                    <option>Last 30 Days</option>
                    <option>Last 3 Months</option>
                    <option>Custom Range</option>
                  </select>
                  <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500 pointer-events-none" />
                </div>

                <div className="relative">
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="appearance-none bg-white border-2 border-gray-300 rounded-lg px-4 py-2.5 pr-10 text-sm text-gray-700 font-medium cursor-pointer hover:border-gray-400 focus:outline-none focus:ring-2 focus:ring-[#FA5426] focus:border-transparent transition-all duration-200 min-w-[180px]"
                  >
                    <option>Category</option>
                    <option>Civil Works</option>
                    <option>Tools & Equipment</option>
                    <option>Painting</option>
                    <option>Structural Steel work</option>
                    <option>Electrical</option>
                  </select>
                  <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500 pointer-events-none" />
                </div>
              </div>

              <div className="flex items-center gap-3">
                <motion.button
                  onClick={handleNewProject}
                  className="bg-[#FA5426] hover:bg-[#E94A1F] text-white rounded-lg px-5 py-2.5 font-bold text-sm shadow-md transition-all duration-200 flex items-center gap-2"
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                >
                  <span className="text-lg">+</span>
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

                <div className="relative">
                  <motion.button
                    onClick={() => setShowExportDropdown(!showExportDropdown)}
                    className="bg-[#FA5426] hover:bg-[#E94A1F] text-white rounded-lg px-5 py-2.5 font-bold text-sm shadow-md transition-all duration-200"
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                  >
                    Export Report
                  </motion.button>

                  {showExportDropdown && (
                    <motion.div
                      initial={{ opacity: 0, y: -10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="absolute right-0 top-full mt-2 bg-white rounded-lg shadow-xl border border-gray-200 py-2 z-10 min-w-[140px]"
                    >
                      <button
                        onClick={handleExportPDF}
                        className="w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 transition-colors font-medium"
                      >
                        PDF
                      </button>
                      <button
                        onClick={handleExportExcel}
                        className="w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 transition-colors font-medium"
                      >
                        Excel
                      </button>
                    </motion.div>
                  )}
                </div>
              </div>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.1 }}
            className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden"
          >
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="bg-gray-100 border-b border-gray-200">
                    <th className="text-left py-4 px-6 text-sm font-bold text-gray-900">
                      Project Name / ID
                    </th>
                    <th className="text-left py-4 px-6 text-sm font-bold text-gray-900">
                      Date
                    </th>
                    <th className="text-left py-4 px-6 text-sm font-bold text-gray-900">
                      Type
                    </th>
                    <th className="text-left py-4 px-6 text-sm font-bold text-gray-900">
                      Category
                    </th>
                    <th className="text-left py-4 px-6 text-sm font-bold text-gray-900">
                      Quantity / Hours
                    </th>
                    <th className="text-left py-4 px-6 text-sm font-bold text-gray-900">
                      Amount
                    </th>
                    <th className="text-left py-4 px-6 text-sm font-bold text-gray-900">
                      Status
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {entries.map((entry, index) => (
                    <motion.tr
                      key={entry.id}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.3, delay: 0.2 + index * 0.05 }}
                      className="border-b border-gray-100 hover:bg-gray-50 transition-colors duration-150"
                    >
                      <td className="py-4 px-6">
                        <span className="text-sm text-gray-900">{entry.projectName}</span>
                      </td>
                      <td className="py-4 px-6">
                        <span className="text-sm text-gray-900">{entry.date}</span>
                      </td>
                      <td className="py-4 px-6">
                        <span className="text-sm text-gray-900">{entry.type}</span>
                      </td>
                      <td className="py-4 px-6">
                        <span className="text-sm text-gray-900">{entry.category}</span>
                      </td>
                      <td className="py-4 px-6">
                        <span className="text-sm text-gray-900">{entry.quantityHours}</span>
                      </td>
                      <td className="py-4 px-6">
                        <span className="text-sm font-semibold text-gray-900">
                          ₱{entry.amount.toLocaleString('en-PH', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                        </span>
                      </td>
                      <td className="py-4 px-6">
                        <span
                          className={`inline-flex items-center px-4 py-1.5 rounded-full text-xs font-bold ${getStatusColor(
                            entry.status
                          )}`}
                        >
                          {entry.status}
                        </span>
                      </td>
                    </motion.tr>
                  ))}
                </tbody>
                <tfoot>
                  <tr className="bg-blue-50 border-t-2 border-gray-200">
                    <td colSpan={5} className="py-4 px-6">
                      <span className="text-base font-bold text-gray-900">Total Expenses</span>
                    </td>
                    <td colSpan={2} className="py-4 px-6">
                      <span className="text-base font-bold text-gray-900">
                        ₱{totalExpenses.toLocaleString('en-PH', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                      </span>
                    </td>
                  </tr>
                </tfoot>
              </table>
            </div>
          </motion.div>
        </div>
      </div>

      {showExportDropdown && (
        <div
          className="fixed inset-0 z-0"
          onClick={() => setShowExportDropdown(false)}
        />
      )}
    </div>
  );
}
