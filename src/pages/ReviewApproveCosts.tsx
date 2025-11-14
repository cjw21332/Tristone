import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ChevronDown } from 'lucide-react';
import { useState } from 'react';

interface ExpenseItem {
  id: string;
  title: string;
  quantity?: string;
  unitCost?: string;
  date?: string;
  hasReceipt: boolean;
  amount: number;
  status: 'pending' | 'approved' | 'rejected';
}

const mockExpenses: ExpenseItem[] = [
  {
    id: '1',
    title: 'Cement Purchase - Building A',
    amount: 17500,
    status: 'pending',
    hasReceipt: true
  },
  {
    id: '2',
    title: 'Steel Bars - Building A',
    quantity: '100 pcs',
    unitCost: '₱45/pc',
    date: 'Oct 4, 2025',
    hasReceipt: true,
    amount: 4500,
    status: 'pending'
  }
];

export default function ReviewApproveCosts() {
  const navigate = useNavigate();
  const [expenses, setExpenses] = useState<ExpenseItem[]>(mockExpenses);
  const [projectFilter, setProjectFilter] = useState('All project');
  const [reportPeriod, setReportPeriod] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');

  const handleGoBack = () => {
    navigate('/weekly-expenses-input');
  };

  const handleApprove = (id: string) => {
    setExpenses(prev =>
      prev.map(exp =>
        exp.id === id ? { ...exp, status: 'approved' as const } : exp
      )
    );
  };

  const handleReject = (id: string) => {
    setExpenses(prev =>
      prev.map(exp =>
        exp.id === id ? { ...exp, status: 'rejected' as const } : exp
      )
    );
  };

  const handleViewDetails = (id: string) => {
    console.log('View details for expense:', id);
  };

  const handleGenerateReport = () => {
    console.log('Generating report with:', {
      projectFilter,
      reportPeriod,
      startDate,
      endDate
    });
  };

  const handleExportPDF = () => {
    console.log('Exporting as PDF');
  };

  const handleExportExcel = () => {
    console.log('Exporting as Excel');
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-[1400px] mx-auto px-8 py-6">
        <div className="flex items-center justify-between mb-8">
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
            className="text-center"
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.1 }}
          >
            <h1 className="text-3xl font-bold text-gray-900">Weekly Expenses Input</h1>
            <p className="text-sm text-gray-500 mt-1">View and analyze expense records</p>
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

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <motion.div
            className="space-y-6"
            initial={{ opacity: 0, x: -30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5, delay: 0.3 }}
          >
            <div className="bg-white rounded-2xl shadow-md p-8 border border-gray-200">
              <h2 className="text-2xl font-bold text-gray-900 mb-6">Generate Expense Report</h2>

              <div className="space-y-5">
                <div>
                  <label className="block text-sm font-bold text-gray-900 mb-2">
                    Project Filter
                  </label>
                  <div className="relative">
                    <select
                      value={projectFilter}
                      onChange={(e) => setProjectFilter(e.target.value)}
                      className="w-full px-4 py-3 border-2 border-[#FA5426] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#FA5426] appearance-none bg-white text-gray-900 cursor-pointer"
                    >
                      <option>All project</option>
                      <option>Building A</option>
                      <option>Building B</option>
                      <option>Building C</option>
                    </select>
                    <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400 pointer-events-none" />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-bold text-gray-900 mb-2">
                    Report Period
                  </label>
                  <input
                    type="text"
                    value={reportPeriod}
                    onChange={(e) => setReportPeriod(e.target.value)}
                    className="w-full px-4 py-3 border-2 border-[#FA5426] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#FA5426] text-gray-900"
                    placeholder=""
                  />
                </div>

                <div>
                  <label className="block text-sm font-bold text-gray-900 mb-2">
                    Start Date (Custom Range)
                  </label>
                  <input
                    type="text"
                    value={startDate}
                    onChange={(e) => setStartDate(e.target.value)}
                    onFocus={(e) => {
                      e.target.type = 'date';
                    }}
                    onBlur={(e) => {
                      if (!e.target.value) {
                        e.target.type = 'text';
                      }
                    }}
                    className="w-full px-4 py-3 border-2 border-[#FA5426] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#FA5426] text-gray-900"
                    placeholder="DD/MM/YYY"
                  />
                </div>

                <div>
                  <label className="block text-sm font-bold text-gray-900 mb-2">
                    End Date (Custom Range)
                  </label>
                  <input
                    type="text"
                    value={endDate}
                    onChange={(e) => setEndDate(e.target.value)}
                    onFocus={(e) => {
                      e.target.type = 'date';
                    }}
                    onBlur={(e) => {
                      if (!e.target.value) {
                        e.target.type = 'text';
                      }
                    }}
                    className="w-full px-4 py-3 border-2 border-[#FA5426] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#FA5426] text-gray-900"
                    placeholder="DD/MM/YYY"
                  />
                </div>

                <motion.button
                  onClick={handleGenerateReport}
                  className="w-full bg-[#FA5426] hover:bg-[#E94A1F] text-white rounded-full px-6 py-3.5 font-bold text-sm shadow-md transition-all duration-200"
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                >
                  Generate Report
                </motion.button>
              </div>
            </div>

            <div className="bg-white rounded-2xl shadow-md p-8 border border-gray-200">
              <h2 className="text-2xl font-bold text-gray-900 mb-6">Choose Export Format</h2>

              <div className="space-y-4">
                <motion.button
                  onClick={handleExportPDF}
                  className="w-full bg-[#DC2626] hover:bg-[#B91C1C] text-white rounded-full px-6 py-3.5 font-bold text-sm shadow-md transition-all duration-200"
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                >
                  Export as PDF
                </motion.button>

                <motion.button
                  onClick={handleExportExcel}
                  className="w-full bg-[#15803D] hover:bg-[#166534] text-white rounded-full px-6 py-3.5 font-bold text-sm shadow-md transition-all duration-200"
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                >
                  Export as Excel (XLSX)
                </motion.button>
              </div>
            </div>
          </motion.div>

          <motion.div
            className="lg:col-span-2"
            initial={{ opacity: 0, x: 30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5, delay: 0.3 }}
          >
            <div className="bg-white rounded-2xl shadow-md p-8 border border-gray-200">
              <h2 className="text-2xl font-bold text-gray-900 mb-6">Review and Approve Costs</h2>

              <div className="space-y-4">
                {expenses.map((expense, index) => (
                  <motion.div
                    key={expense.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.3, delay: 0.4 + index * 0.1 }}
                    className="bg-gray-50 rounded-xl p-6 border-2 border-gray-200 hover:border-gray-300 transition-all duration-200"
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex-1">
                        <h3 className="text-lg font-bold text-gray-900 mb-1">
                          {expense.title}
                        </h3>
                        {(expense.quantity || expense.date || expense.hasReceipt) && (
                          <p className="text-sm text-gray-600">
                            {[
                              expense.quantity,
                              expense.unitCost,
                              expense.date,
                              expense.hasReceipt && 'Receipt attached'
                            ]
                              .filter(Boolean)
                              .join(' • ')}
                          </p>
                        )}
                      </div>

                      <div className="flex items-center gap-3 ml-6">
                        {expense.status === 'pending' && (
                          <>
                            <motion.button
                              onClick={() => handleApprove(expense.id)}
                              className="bg-green-600 hover:bg-green-700 text-white rounded-full px-6 py-2 font-bold text-sm shadow-md transition-all duration-200"
                              whileHover={{ scale: 1.05 }}
                              whileTap={{ scale: 0.95 }}
                            >
                              Approve
                            </motion.button>

                            <motion.button
                              onClick={() => handleReject(expense.id)}
                              className="bg-red-600 hover:bg-red-700 text-white rounded-full px-6 py-2 font-bold text-sm shadow-md transition-all duration-200"
                              whileHover={{ scale: 1.05 }}
                              whileTap={{ scale: 0.95 }}
                            >
                              Reject
                            </motion.button>
                          </>
                        )}

                        {expense.status === 'approved' && (
                          <span className="bg-green-100 text-green-700 px-6 py-2 rounded-full font-bold text-sm">
                            Approved
                          </span>
                        )}

                        {expense.status === 'rejected' && (
                          <span className="bg-red-100 text-red-700 px-6 py-2 rounded-full font-bold text-sm">
                            Rejected
                          </span>
                        )}

                        <motion.button
                          onClick={() => handleViewDetails(expense.id)}
                          className="bg-blue-600 hover:bg-blue-700 text-white rounded-full px-6 py-2 font-bold text-sm shadow-md transition-all duration-200"
                          whileHover={{ scale: 1.05 }}
                          whileTap={{ scale: 0.95 }}
                        >
                          View Details
                        </motion.button>

                        <div className="text-right ml-4">
                          <p className="text-2xl font-bold text-[#FA5426]">
                            ₱{expense.amount.toLocaleString()}
                          </p>
                          <p className="text-xs text-[#FA5426] font-semibold">
                            {expense.status === 'pending' ? 'Pending Approval' : ''}
                          </p>
                        </div>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
}
