import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Edit2, Trash2, ChevronDown } from 'lucide-react';
import { useState } from 'react';

interface ExpenseItem {
  date: string;
  material: string;
  quantity: string;
  unitCost: number;
  total: number;
  project: string;
}

const mockExpenses: ExpenseItem[] = [
  {
    date: 'Oct 5, 2025',
    material: 'Cement',
    quantity: '50 bags',
    unitCost: 350,
    total: 17500,
    project: 'Building D'
  },
  {
    date: 'Oct 4, 2025',
    material: 'Steel Bars',
    quantity: '100 pcs',
    unitCost: 45,
    total: 4500,
    project: 'Building C'
  },
  {
    date: 'Oct 3, 2025',
    material: 'Gravel',
    quantity: '3 cubic meters',
    unitCost: 1000,
    total: 3000,
    project: 'Building B'
  }
];

interface StatCardProps {
  iconSrc: string;
  label: string;
  value: string;
  subtext: string;
  borderColor: string;
}

function StatCard({ iconSrc, label, value, subtext, borderColor }: StatCardProps) {
  return (
    <motion.div
      className="bg-white rounded-xl shadow-sm overflow-hidden"
      style={{ borderLeft: `4px solid ${borderColor}` }}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      whileHover={{ y: -2, boxShadow: "0 8px 20px rgba(0,0,0,0.08)" }}
    >
      <div className="p-5 flex items-center justify-between">
        <div className="flex-1">
          <p className="text-xs font-semibold text-gray-900 uppercase tracking-wide mb-2">{label}</p>
          <p className="text-3xl font-bold text-gray-900 mb-1">{value}</p>
          <p className="text-xs text-gray-500">{subtext}</p>
        </div>
        <div className="ml-4">
          <img src={iconSrc} alt={label} className="w-12 h-12 object-contain" />
        </div>
      </div>
    </motion.div>
  );
}

interface FilterDropdownProps {
  defaultValue: string;
}

function FilterDropdown({ defaultValue }: FilterDropdownProps) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div className="relative">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="bg-white border border-gray-300 rounded-md px-4 py-2 text-sm text-gray-700 flex items-center gap-2 hover:bg-gray-50 transition-colors min-w-[140px] justify-between"
      >
        {defaultValue}
        <ChevronDown className="w-4 h-4" />
      </button>
      {isOpen && (
        <div className="absolute top-full left-0 mt-2 bg-white border border-gray-300 rounded-md shadow-lg z-10 min-w-[140px]">
          <div className="py-1">
            <button className="w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100">
              {defaultValue}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default function WeeklyExpensesOutput() {
  const navigate = useNavigate();
  const [selectedRows, setSelectedRows] = useState<Set<number>>(new Set());

  const handleGoBack = () => {
    navigate('/project-costs-receipts');
  };

  const toggleRowSelection = (index: number) => {
    const newSelected = new Set(selectedRows);
    if (newSelected.has(index)) {
      newSelected.delete(index);
    } else {
      newSelected.add(index);
    }
    setSelectedRows(newSelected);
  };

  const handleSelectAll = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.checked) {
      setSelectedRows(new Set(mockExpenses.map((_, i) => i)));
    } else {
      setSelectedRows(new Set());
    }
  };

  return (
    <div className="min-h-screen bg-white">
      <div className="max-w-[1400px] mx-auto px-12 py-8">
        <header className="flex items-start justify-between mb-8">
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.4 }}
          >
            <img
              src="/for-login-logo.png"
              alt="TRI-STONE Construction Services"
              className="h-20 w-auto drop-shadow-lg"
            />
          </motion.div>

          <motion.div
            className="text-center flex-1 mx-8"
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.1 }}
          >
            <h1 className="text-3xl font-bold text-gray-900 mb-1">Weekly Expenses Output</h1>
            <p className="text-sm text-gray-500">View and analyze expense records</p>
          </motion.div>

          <div className="flex items-center gap-3">
            <motion.button
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.4, delay: 0.15 }}
              className="bg-green-700 hover:bg-green-800 text-white rounded-full px-6 py-2.5 font-bold text-xs uppercase tracking-wide shadow-sm transition-all duration-200"
              whileHover={{ scale: 1.05, boxShadow: "0 6px 16px rgba(21, 128, 61, 0.3)" }}
              whileTap={{ scale: 0.95 }}
            >
              EXPORT EXCEL
            </motion.button>

            <motion.button
              onClick={handleGoBack}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.4, delay: 0.2 }}
              className="bg-[#FA5426] hover:bg-[#E94A1F] text-white rounded-full px-6 py-2.5 font-bold text-xs uppercase tracking-wide shadow-sm transition-all duration-200"
              whileHover={{ scale: 1.05, boxShadow: "0 6px 16px rgba(250, 84, 38, 0.3)" }}
              whileTap={{ scale: 0.95 }}
            >
              GO BACK
            </motion.button>
          </div>
        </header>

        <motion.div
          className="grid grid-cols-1 md:grid-cols-4 gap-5 mb-8"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ staggerChildren: 0.1, delayChildren: 0.3 }}
        >
          <StatCard
            iconSrc="/total_expenses.png"
            label="TOTAL EXPENSES"
            value="₱26,000"
            subtext="This week"
            borderColor="#FA5426"
          />
          <StatCard
            iconSrc="/items_purchased.png"
            label="ITEMS PURCHASED"
            value="28"
            subtext="Different materials"
            borderColor="#3B82F6"
          />
          <StatCard
            iconSrc="/active_projects.png"
            label="ACTIVE PROJECTS"
            value="4"
            subtext="With expenses"
            borderColor="#A855F7"
          />
          <StatCard
            iconSrc="/average_daily_cost.png"
            label="AVG. DAILY COST"
            value="₱3,714"
            subtext="Last 7 Days"
            borderColor="#10B981"
          />
        </motion.div>

        <motion.div
          className="mb-6"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.4 }}
        >
          <div className="flex items-center gap-4 mb-5">
            <span className="text-sm font-bold text-[#FA5426] uppercase tracking-wide">FILTER BY</span>
            <FilterDropdown defaultValue="All project" />
            <FilterDropdown defaultValue="Date" />
            <FilterDropdown defaultValue="Material" />
          </div>
        </motion.div>

        <motion.div
          className="bg-white rounded-xl border border-gray-200 shadow-sm mb-8 overflow-hidden"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.45 }}
        >
          <div className="p-6 border-b border-gray-200">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-bold text-gray-900">Expense List</h2>
              <div className="flex items-center gap-6">
                <button className="text-sm font-medium text-gray-600 hover:text-gray-900 px-4 py-2 border border-gray-300 rounded-md">
                  Export Selected
                </button>
                <button className="text-sm font-medium text-gray-600 hover:text-gray-900 px-4 py-2 border border-gray-300 rounded-md">
                  Delete Selected
                </button>
              </div>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="text-left py-4 px-6 w-12">
                    <input
                      type="checkbox"
                      checked={selectedRows.size === mockExpenses.length}
                      onChange={handleSelectAll}
                      className="w-4 h-4 rounded border-gray-300 text-[#FA5426] cursor-pointer focus:ring-[#FA5426]"
                    />
                  </th>
                  <th className="text-left py-4 px-6 text-xs font-bold text-gray-900 uppercase tracking-wider">DATE</th>
                  <th className="text-left py-4 px-6 text-xs font-bold text-gray-900 uppercase tracking-wider">MATERIAL</th>
                  <th className="text-left py-4 px-6 text-xs font-bold text-gray-900 uppercase tracking-wider">QUANTITY</th>
                  <th className="text-left py-4 px-6 text-xs font-bold text-gray-900 uppercase tracking-wider">UNIT COST</th>
                  <th className="text-left py-4 px-6 text-xs font-bold text-gray-900 uppercase tracking-wider">TOTAL</th>
                  <th className="text-left py-4 px-6 text-xs font-bold text-gray-900 uppercase tracking-wider">PROJECT</th>
                  <th className="text-left py-4 px-6 text-xs font-bold text-gray-900 uppercase tracking-wider">ACTIONS</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-100">
                {mockExpenses.map((expense, index) => (
                  <motion.tr
                    key={index}
                    className="hover:bg-gray-50 transition-colors"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.5 + index * 0.05 }}
                  >
                    <td className="py-4 px-6">
                      <input
                        type="checkbox"
                        checked={selectedRows.has(index)}
                        onChange={() => toggleRowSelection(index)}
                        className="w-4 h-4 rounded border-gray-300 text-[#FA5426] cursor-pointer focus:ring-[#FA5426]"
                      />
                    </td>
                    <td className="py-4 px-6 text-sm text-gray-900">{expense.date}</td>
                    <td className="py-4 px-6 text-sm text-gray-900">{expense.material}</td>
                    <td className="py-4 px-6 text-sm text-gray-900">{expense.quantity}</td>
                    <td className="py-4 px-6 text-sm text-gray-900">₱{expense.unitCost.toLocaleString()}</td>
                    <td className="py-4 px-6 text-sm font-bold text-[#FA5426]">₱{expense.total.toLocaleString()}</td>
                    <td className="py-4 px-6 text-sm text-gray-900">{expense.project}</td>
                    <td className="py-4 px-6">
                      <div className="flex items-center gap-2">
                        <button className="text-blue-600 hover:text-blue-800 transition-colors p-1.5 hover:bg-blue-50 rounded">
                          <Edit2 className="w-4 h-4" />
                        </button>
                        <button className="text-red-600 hover:text-red-800 transition-colors p-1.5 hover:bg-red-50 rounded">
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </motion.tr>
                ))}
              </tbody>
            </table>
          </div>
        </motion.div>

        <motion.div
          className="bg-white rounded-xl border border-gray-200 shadow-sm p-10"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.5 }}
        >
          <h3 className="text-2xl font-bold text-gray-900 mb-10 text-center">Weekly Summary</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-12">
            <div className="text-center">
              <p className="text-5xl font-bold text-[#FA5426] mb-3">₱26,000</p>
              <p className="text-sm text-gray-600 font-medium">Total Spent</p>
            </div>
            <div className="text-center">
              <p className="text-5xl font-bold text-[#FA5426] mb-3">₱8,500</p>
              <p className="text-sm text-gray-600 font-medium">Pending Approval</p>
            </div>
            <div className="text-center">
              <p className="text-5xl font-bold text-[#FA5426] mb-3">₱17,500</p>
              <p className="text-sm text-gray-600 font-medium">Approved Amount</p>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
