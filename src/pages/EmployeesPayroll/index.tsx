import { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Plus, ChevronDown, MoreVertical, Edit2, Trash2 } from 'lucide-react';
import Sidebar from '../../components/Layout/Sidebar';
import AddEmployeeModal, { EmployeeData } from '../../components/EmployeesPayroll/AddEmployeeModal';
import SuccessModal from '../../components/SuccessModal';

interface PayrollEntry {
  id: string;
  employeeName: string;
  position: string;
  rate: number;
  daysWorked: number;
  overtimeHours: number;
  overtimeRate: number;
  totalPay: number;
  dateAdded: Date;
}

const mockPayrollData: PayrollEntry[] = [
  {
    id: '1',
    employeeName: 'John Doe',
    position: 'Foreman',
    rate: 500,
    daysWorked: 22,
    overtimeHours: 10,
    overtimeRate: 75,
    totalPay: 11750,
    dateAdded: new Date('2025-01-15')
  },
  {
    id: '2',
    employeeName: 'Jane Smith',
    position: 'Engineer',
    rate: 600,
    daysWorked: 20,
    overtimeHours: 5,
    overtimeRate: 90,
    totalPay: 12450,
    dateAdded: new Date('2025-01-10')
  },
  {
    id: '3',
    employeeName: 'Mike Johnson',
    position: 'Carpenter',
    rate: 450,
    daysWorked: 25,
    overtimeHours: 8,
    overtimeRate: 65,
    totalPay: 11770,
    dateAdded: new Date('2024-12-20')
  }
];

export default function EmployeesPayroll() {
  const navigate = useNavigate();
  const [payrollEntries, setPayrollEntries] = useState<PayrollEntry[]>(mockPayrollData);
  const [dataRange, setDataRange] = useState('All Time');
  const [openActionMenu, setOpenActionMenu] = useState<string | null>(null);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [editingEntry, setEditingEntry] = useState<PayrollEntry | null>(null);
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');

  useEffect(() => {
    const handleClickOutside = () => {
      if (openActionMenu) {
        setOpenActionMenu(null);
      }
    };

    if (openActionMenu) {
      document.addEventListener('click', handleClickOutside);
      return () => document.removeEventListener('click', handleClickOutside);
    }
  }, [openActionMenu]);

  const handleAddEmployee = () => {
    setIsAddModalOpen(true);
  };

  const filteredEntries = useMemo(() => {
    if (dataRange === 'All Time') {
      return payrollEntries;
    }

    const today = new Date();
    let daysAgo = 0;

    switch (dataRange) {
      case 'Last 7 Days':
        daysAgo = 7;
        break;
      case 'Last 30 Days':
        daysAgo = 30;
        break;
      case 'Last 3 Months':
        daysAgo = 90;
        break;
      default:
        return payrollEntries;
    }

    const cutoffDate = new Date(today.getTime() - daysAgo * 24 * 60 * 60 * 1000);
    return payrollEntries.filter(entry => entry.dateAdded >= cutoffDate);
  }, [payrollEntries, dataRange]);

  const handleModalSubmit = (employeeData: EmployeeData) => {
    const totalPay = (employeeData.rate * employeeData.daysWorked) +
                     (employeeData.overtimeRate * employeeData.overtimeHours);

    const newEntry: PayrollEntry = {
      id: String(Date.now()),
      employeeName: employeeData.name,
      position: employeeData.position,
      rate: employeeData.rate,
      daysWorked: employeeData.daysWorked,
      overtimeHours: employeeData.overtimeHours,
      overtimeRate: employeeData.overtimeRate,
      totalPay: totalPay,
      dateAdded: new Date()
    };

    setPayrollEntries(prev => [...prev, newEntry]);
    setIsAddModalOpen(false);
    setSuccessMessage('Employee payroll added successfully!');
    setShowSuccessModal(true);
  };

  const handleEditModalSubmit = (employeeData: EmployeeData) => {
    if (!editingEntry) return;

    const totalPay = (employeeData.rate * employeeData.daysWorked) +
                     (employeeData.overtimeRate * employeeData.overtimeHours);

    setPayrollEntries(prev => prev.map(entry =>
      entry.id === editingEntry.id
        ? {
            ...entry,
            employeeName: employeeData.name,
            position: employeeData.position,
            rate: employeeData.rate,
            daysWorked: employeeData.daysWorked,
            overtimeHours: employeeData.overtimeHours,
            overtimeRate: employeeData.overtimeRate,
            totalPay: totalPay
          }
        : entry
    ));
    setIsEditModalOpen(false);
    setEditingEntry(null);
    setSuccessMessage('Employee payroll updated successfully!');
    setShowSuccessModal(true);
  };

  const handleExportPDF = () => {
    const content = filteredEntries.map(entry =>
      `${entry.employeeName} | ${entry.position} | Rate: ₱${entry.rate} | Days: ${entry.daysWorked} | OT Hours: ${entry.overtimeHours} | OT Rate: ₱${entry.overtimeRate} | Total: ₱${entry.totalPay.toLocaleString('en-PH', { minimumFractionDigits: 2 })}`
    ).join('\n');

    const totalPayroll = filteredEntries.reduce((sum, entry) => sum + entry.totalPay, 0);
    const fullContent = `EMPLOYEES & PAYROLL REPORT\n${'='.repeat(100)}\n\n${content}\n\n${'='.repeat(100)}\nTOTAL PAYROLL: ₱${totalPayroll.toLocaleString('en-PH', { minimumFractionDigits: 2 })}\n\nGenerated: ${new Date().toLocaleString()}`;

    const blob = new Blob([fullContent], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `payroll-report-${new Date().toISOString().split('T')[0]}.txt`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);

    setSuccessMessage('PDF export completed! (Note: Exported as text file for demo)');
    setShowSuccessModal(true);
  };

  const handleExportExcel = () => {
    const headers = ['Employee Name', 'Position', 'Rate', 'Days Worked', 'Overtime Hours', 'Overtime Rate', 'Total Pay'];
    const rows = filteredEntries.map(entry => [
      entry.employeeName,
      entry.position,
      entry.rate,
      entry.daysWorked,
      entry.overtimeHours,
      entry.overtimeRate,
      entry.totalPay
    ]);

    const totalPayroll = filteredEntries.reduce((sum, entry) => sum + entry.totalPay, 0);
    rows.push(['', '', '', '', '', 'TOTAL:', totalPayroll]);

    let csvContent = headers.join(',') + '\n';
    rows.forEach(row => {
      csvContent += row.join(',') + '\n';
    });

    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `payroll-report-${new Date().toISOString().split('T')[0]}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);

    setSuccessMessage('Excel export completed!');
    setShowSuccessModal(true);
  };

  const handleEdit = (id: string) => {
    const entry = payrollEntries.find(e => e.id === id);
    if (entry) {
      setEditingEntry(entry);
      setIsEditModalOpen(true);
    }
    setOpenActionMenu(null);
  };

  const handleDelete = (id: string) => {
    setPayrollEntries(prev => prev.filter(entry => entry.id !== id));
    setOpenActionMenu(null);
    setSuccessMessage('Employee payroll deleted successfully!');
    setShowSuccessModal(true);
  };

  return (
    <div className="flex h-screen bg-gray-50 overflow-hidden">
      <Sidebar activePage="employees" />

      <div className="flex-1 ml-[230px] overflow-auto">
        <div className="p-8">
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
            className="mb-8"
          >
            <h1 className="text-3xl font-bold text-gray-900 mb-6">Employees & Payroll</h1>

            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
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
              </div>

              <div className="flex items-center gap-3">
                <motion.button
                  onClick={handleAddEmployee}
                  className="bg-[#FA5426] hover:bg-[#E94A1F] text-white rounded-lg px-5 py-2.5 font-bold text-sm shadow-md transition-all duration-200 flex items-center gap-2"
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                >
                  <Plus className="w-4 h-4" strokeWidth={2.5} />
                  Add Employee Payroll
                </motion.button>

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
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="bg-blue-50 border-b border-gray-200">
                    <th className="text-center py-4 px-6 text-sm font-bold text-gray-900">
                      Employee Name
                    </th>
                    <th className="text-center py-4 px-6 text-sm font-bold text-gray-900">
                      Position
                    </th>
                    <th className="text-center py-4 px-6 text-sm font-bold text-gray-900">
                      Rate
                    </th>
                    <th className="text-center py-4 px-6 text-sm font-bold text-gray-900">
                      Days Worked
                    </th>
                    <th className="text-center py-4 px-6 text-sm font-bold text-gray-900">
                      Overtime Hours
                    </th>
                    <th className="text-center py-4 px-6 text-sm font-bold text-gray-900">
                      Overtime Rate
                    </th>
                    <th className="text-center py-4 px-6 text-sm font-bold text-gray-900">
                      Total Pay
                    </th>
                    <th className="py-4 px-6"></th>
                  </tr>
                </thead>
                <tbody>
                  {filteredEntries.length === 0 ? (
                    <tr>
                      <td colSpan={8} className="py-8 text-center">
                        <p className="text-gray-500 text-sm">No payroll entries found for the selected date range.</p>
                      </td>
                    </tr>
                  ) : (
                    filteredEntries.map((entry, index) => (
                    <motion.tr
                      key={entry.id}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.3, delay: 0.2 + index * 0.05 }}
                      className="border-b border-gray-100 hover:bg-gray-50 transition-colors duration-150"
                    >
                      <td className="py-4 px-6 text-center">
                        <span className="text-sm text-gray-900">{entry.employeeName}</span>
                      </td>
                      <td className="py-4 px-6 text-center">
                        <span className="text-sm text-gray-900">{entry.position}</span>
                      </td>
                      <td className="py-4 px-6 text-center">
                        <span className="text-sm text-gray-900">{entry.rate}</span>
                      </td>
                      <td className="py-4 px-6 text-center">
                        <span className="text-sm text-gray-900">{entry.daysWorked}</span>
                      </td>
                      <td className="py-4 px-6 text-center">
                        <span className="text-sm text-gray-900">{entry.overtimeHours}</span>
                      </td>
                      <td className="py-4 px-6 text-center">
                        <span className="text-sm text-gray-900">{entry.overtimeRate}</span>
                      </td>
                      <td className="py-4 px-6 text-center">
                        <span className="text-sm font-semibold text-gray-900">{entry.totalPay}</span>
                      </td>
                      <td className="py-4 px-6 relative">
                        <div className="flex items-center justify-center">
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              setOpenActionMenu(openActionMenu === entry.id ? null : entry.id);
                            }}
                            className="text-gray-400 hover:text-gray-600 transition-colors p-1"
                          >
                            <MoreVertical className="w-5 h-5" />
                          </button>

                          {openActionMenu === entry.id && (
                            <motion.div
                              initial={{ opacity: 0, scale: 0.95, y: -10 }}
                              animate={{ opacity: 1, scale: 1, y: 0 }}
                              exit={{ opacity: 0, scale: 0.95, y: -10 }}
                              className="absolute right-8 top-12 bg-white rounded-lg shadow-lg border border-gray-200 py-1 z-10 min-w-[120px]"
                              onClick={(e) => e.stopPropagation()}
                            >
                              <button
                                onClick={() => handleEdit(entry.id)}
                                className="w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 transition-colors flex items-center gap-2"
                              >
                                <Edit2 className="w-4 h-4" />
                                Edit
                              </button>
                              <button
                                onClick={() => handleDelete(entry.id)}
                                className="w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-red-50 transition-colors flex items-center gap-2"
                              >
                                <Trash2 className="w-4 h-4" />
                                Delete
                              </button>
                            </motion.div>
                          )}
                        </div>
                      </td>
                    </motion.tr>
                  )))}
                </tbody>
              </table>
            </div>
          </motion.div>
        </div>
      </div>

      <AddEmployeeModal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        onSubmit={handleModalSubmit}
      />

      <AddEmployeeModal
        isOpen={isEditModalOpen}
        onClose={() => {
          setIsEditModalOpen(false);
          setEditingEntry(null);
        }}
        onSubmit={handleEditModalSubmit}
        editMode={true}
        initialData={editingEntry ? {
          name: editingEntry.employeeName,
          position: editingEntry.position,
          rate: editingEntry.rate,
          daysWorked: editingEntry.daysWorked,
          overtimeHours: editingEntry.overtimeHours,
          overtimeRate: editingEntry.overtimeRate
        } : undefined}
      />

      <SuccessModal
        isOpen={showSuccessModal}
        onClose={() => setShowSuccessModal(false)}
        message={successMessage}
      />
    </div>
  );
}
