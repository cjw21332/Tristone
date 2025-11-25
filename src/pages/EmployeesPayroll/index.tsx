import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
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

interface TimeEntry {
  id: string;
  employeeName: string;
  position: string;
  daysWorked: number;
  overtimeHours: number;
  overtimeRate: number;
  timeIn: string;
  timeOut: string;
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

const mockTimeEntries: TimeEntry[] = [
  {
    id: '1',
    employeeName: 'John Doe',
    position: 'Foreman',
    daysWorked: 22,
    overtimeHours: 10,
    overtimeRate: 75,
    timeIn: '08:00',
    timeOut: '17:00',
    dateAdded: new Date()
  },
  {
    id: '2',
    employeeName: 'Jane Smith',
    position: 'Engineer',
    daysWorked: 20,
    overtimeHours: 5,
    overtimeRate: 90,
    timeIn: '08:30',
    timeOut: '17:30',
    dateAdded: new Date()
  }
];

const POSITIONS = [
  'Foreman',
  'Engineer',
  'Laborer',
  'Carpenter',
  'Electrician',
  'Plumber',
  'Mason',
  'Welder',
  'Operator',
  'Helper'
];

export default function EmployeesPayroll() {
  const [payrollEntries, setPayrollEntries] = useState<PayrollEntry[]>(mockPayrollData);
  const [timeEntries, setTimeEntries] = useState<TimeEntry[]>(mockTimeEntries);
  const [activeTab, setActiveTab] = useState<'employees' | 'timeinout' | 'payroll'>('employees');
  const [dataRange, setDataRange] = useState('All Time');
  const [openActionMenu, setOpenActionMenu] = useState<string | null>(null);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isTimeModalOpen, setIsTimeModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [editingEntry, setEditingEntry] = useState<PayrollEntry | null>(null);
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');
  const [timeFormData, setTimeFormData] = useState({
    employeeName: '',
    position: '',
    daysWorked: '',
    rate: '',
    overtimeHours: '',
    overtimeRate: '',
    timeIn: '',
    timeOut: ''
  });
  const [selectedEmployees, setSelectedEmployees] = useState<string[]>([]);
  const [showEmployeeCheckboxes, setShowEmployeeCheckboxes] = useState(false);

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

  const totalEmployees = payrollEntries.length;
  const totalPayroll = payrollEntries.reduce((sum, entry) => sum + entry.totalPay, 0);

  const handleAddEmployee = () => {
    setIsAddModalOpen(true);
  };

  const handleAddTimeInOut = () => {
    setIsTimeModalOpen(true);
  };

  const handleTimeFormChange = (field: string, value: string) => {
    setTimeFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleSubmitTimeEntry = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!timeFormData.employeeName || !timeFormData.position || !timeFormData.timeIn || !timeFormData.timeOut) {
      alert('Please fill in all required fields');
      return;
    }

    const newTimeEntry: TimeEntry = {
      id: String(Date.now()),
      employeeName: timeFormData.employeeName,
      position: timeFormData.position,
      daysWorked: parseInt(timeFormData.daysWorked) || 0,
      overtimeHours: parseInt(timeFormData.overtimeHours) || 0,
      overtimeRate: parseInt(timeFormData.overtimeRate) || 0,
      timeIn: timeFormData.timeIn,
      timeOut: timeFormData.timeOut,
      dateAdded: new Date()
    };

    setTimeEntries(prev => [...prev, newTimeEntry]);
    setTimeFormData({
      employeeName: '',
      position: '',
      daysWorked: '',
      rate: '',
      overtimeHours: '',
      overtimeRate: '',
      timeIn: '',
      timeOut: ''
    });
    setIsTimeModalOpen(false);
    setSuccessMessage('Time entry added successfully!');
    setShowSuccessModal(true);
  };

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
    const content = payrollEntries.map(entry =>
      `${entry.employeeName} | ${entry.position} | Rate: ₱${entry.rate} | Days: ${entry.daysWorked} | OT Hours: ${entry.overtimeHours} | OT Rate: ₱${entry.overtimeRate} | Total: ₱${entry.totalPay.toLocaleString()}`
    ).join('\n');

    const fullContent = `EMPLOYEES & PAYROLL REPORT\n${'='.repeat(100)}\n\n${content}\n\n${'='.repeat(100)}\nTOTAL PAYROLL: ₱${totalPayroll.toLocaleString()}\n\nGenerated: ${new Date().toLocaleString()}`;

    const blob = new Blob([fullContent], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `payroll-report-${new Date().toISOString().split('T')[0]}.txt`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);

    setSuccessMessage('PDF export completed!');
    setShowSuccessModal(true);
  };

  const handleExportExcel = () => {
    const headers = ['Employee Name', 'Position', 'Rate', 'Days Worked', 'Overtime Hours', 'Overtime Rate', 'Total Pay'];
    const rows = payrollEntries.map(entry => [
      entry.employeeName,
      entry.position,
      entry.rate,
      entry.daysWorked,
      entry.overtimeHours,
      entry.overtimeRate,
      entry.totalPay
    ]);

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

  const handleDeleteTimeEntry = (id: string) => {
    setTimeEntries(prev => prev.filter(entry => entry.id !== id));
    setSuccessMessage('Time entry deleted successfully!');
    setShowSuccessModal(true);
  };

  const handleSelectAllEmployees = () => {
    if (selectedEmployees.length === payrollEntries.length) {
      setSelectedEmployees([]);
    } else {
      setSelectedEmployees(payrollEntries.map(emp => emp.id));
    }
  };

  const handleGeneratePayroll = () => {
    if (selectedEmployees.length === 0) {
      setSuccessMessage('Please select at least one employee to generate payroll!');
      setShowSuccessModal(true);
      return;
    }

    const selectedEmpData = payrollEntries.filter(emp => selectedEmployees.includes(emp.id));
    const selectedTotal = selectedEmpData.reduce((sum, emp) => sum + emp.totalPay, 0);

    const content = selectedEmpData.map(entry =>
      `${entry.employeeName} | ${entry.position} | Rate: ₱${entry.rate} | Days: ${entry.daysWorked} | OT Hours: ${entry.overtimeHours} | OT Rate: ₱${entry.overtimeRate} | Total: ₱${entry.totalPay.toLocaleString()}`
    ).join('\n');

    const fullContent = `PAYROLL SUMMARY - GENERATED PAYROLL\n${'='.repeat(100)}\nGenerated: ${new Date().toLocaleString()}\n\n${content}\n\n${'='.repeat(100)}\nSELECTED EMPLOYEES TOTAL: ₱${selectedTotal.toLocaleString()}`;

    const blob = new Blob([fullContent], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `payroll-generated-${new Date().toISOString().split('T')[0]}.txt`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);

    setSuccessMessage(`Payroll generated for ${selectedEmpData.length} employee(s) - Total: ₱${selectedTotal.toLocaleString()}`);
    setShowSuccessModal(true);
    setSelectedEmployees([]);
    setShowEmployeeCheckboxes(false);
  };

  return (
    <div className="flex h-screen bg-gray-50 overflow-hidden">
      <Sidebar activePage="employees" />

      <div className="flex-1 ml-[230px] flex flex-col overflow-hidden">
        <div className="flex-1 overflow-auto">
          <div className="p-6">
            {/* Header with Controls */}
            <motion.div
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4 }}
              className="mb-6"
            >
              <div className="flex items-center justify-between mb-4">
                <h1 className="text-3xl font-bold text-gray-900">Employees & Payroll</h1>
              </div>

              {/* Top Controls Row */}
              <div className="flex items-center justify-between mb-4">
                <div className="relative w-48">
                  <select
                    value={dataRange}
                    onChange={(e) => setDataRange(e.target.value)}
                    className="appearance-none w-full bg-white border-2 border-gray-300 rounded-lg px-4 py-2 pr-10 text-xs text-gray-700 font-medium cursor-pointer hover:border-gray-400 focus:outline-none focus:ring-1 focus:ring-[#FA5426] transition-all"
                  >
                    <option value="All Time">Date Range</option>
                    <option value="Last 7 Days">Last 7 Days</option>
                    <option value="Last 30 Days">Last 30 Days</option>
                    <option value="Last 3 Months">Last 3 Months</option>
                  </select>
                  <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500 pointer-events-none" />
                </div>

                {/* Action Buttons */}
                <div className="flex items-center gap-3">
                  {activeTab === 'employees' && (
                    <>
                      <motion.button
                        onClick={handleAddEmployee}
                        className="bg-[#FA5426] hover:bg-[#E94A1F] text-white rounded-md px-4 py-2 font-bold text-xs shadow-sm transition-all flex items-center gap-2"
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                      >
                        <Plus className="w-4 h-4" strokeWidth={2.5} />
                        Add Employee
                      </motion.button>
                      <motion.button
                        onClick={handleExportPDF}
                        className="bg-[#FA5426] hover:bg-[#E94A1F] text-white rounded-md px-4 py-2 font-bold text-xs shadow-sm transition-all"
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                      >
                        Export to PDF
                      </motion.button>
                      <motion.button
                        onClick={handleExportExcel}
                        className="bg-green-700 hover:bg-green-800 text-white rounded-md px-4 py-2 font-bold text-xs shadow-sm transition-all"
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                      >
                        Export to Excel
                      </motion.button>
                    </>
                  )}

                  {activeTab === 'timeinout' && (
                    <>
                      <motion.button
                        onClick={handleAddTimeInOut}
                        className="bg-[#FA5426] hover:bg-[#E94A1F] text-white rounded-md px-4 py-2 font-bold text-xs shadow-sm transition-all flex items-center gap-2"
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                      >
                        <Plus className="w-4 h-4" strokeWidth={2.5} />
                        Add Time In/Out
                      </motion.button>
                      <motion.button
                        onClick={handleExportPDF}
                        className="bg-[#DC2626] hover:bg-[#B91C1C] text-white rounded-md px-4 py-2 font-bold text-xs shadow-sm transition-all"
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                      >
                        Export to PDF
                      </motion.button>
                      <motion.button
                        onClick={handleExportExcel}
                        className="bg-green-700 hover:bg-green-800 text-white rounded-md px-4 py-2 font-bold text-xs shadow-sm transition-all"
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                      >
                        Export to Excel
                      </motion.button>
                    </>
                  )}

                  {activeTab === 'payroll' && (
                    <>
                      <div className="relative w-48">
                        <button
                          onClick={() => setShowEmployeeCheckboxes(!showEmployeeCheckboxes)}
                          className="appearance-none w-full bg-white border-2 border-gray-300 rounded-lg px-4 py-2 pr-10 text-xs text-gray-700 font-medium cursor-pointer hover:border-gray-400 focus:outline-none focus:ring-1 focus:ring-[#FA5426] transition-all text-left"
                        >
                          {selectedEmployees.length === 0 ? "Select Employee's" : `${selectedEmployees.length} Selected`}
                        </button>
                        <ChevronDown className={`absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500 pointer-events-none transition-transform ${showEmployeeCheckboxes ? 'rotate-180' : ''}`} />
                        
                        {showEmployeeCheckboxes && (
                          <div className="absolute top-full left-0 right-0 mt-2 bg-white border-2 border-gray-300 rounded-lg shadow-lg z-50 max-h-56 overflow-y-auto">
                            <div className="sticky top-0 bg-white border-b border-gray-200 px-4 py-2">
                              <button
                                onClick={handleSelectAllEmployees}
                                className="w-full text-left px-0 py-2 text-xs font-bold text-[#FA5426] hover:text-[#E94A1F] transition-colors"
                              >
                                {selectedEmployees.length === payrollEntries.length ? '✓ Unselect All' : 'Select All'}
                              </button>
                            </div>
                            {payrollEntries.map((employee) => (
                              <label key={employee.id} className="flex items-center px-4 py-2 hover:bg-gray-100 cursor-pointer border-b border-gray-200 last:border-b-0">
                                <input
                                  type="checkbox"
                                  checked={selectedEmployees.includes(employee.id)}
                                  onChange={(e) => {
                                    if (e.target.checked) {
                                      setSelectedEmployees([...selectedEmployees, employee.id]);
                                    } else {
                                      setSelectedEmployees(selectedEmployees.filter(id => id !== employee.id));
                                    }
                                  }}
                                  className="w-4 h-4 text-[#FA5426] bg-white border-gray-300 rounded cursor-pointer"
                                />
                                <span className="ml-3 text-xs font-medium text-gray-700">{employee.employeeName}</span>
                              </label>
                            ))}
                          </div>
                        )}
                      </div>
                      <motion.button
                        onClick={handleGeneratePayroll}
                        className="bg-[#FA5426] hover:bg-[#E94A1F] text-white rounded-md px-4 py-2 font-bold text-xs shadow-sm transition-all"
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                      >
                        Generate Payroll
                      </motion.button>
                      <motion.button
                        onClick={handleExportPDF}
                        className="bg-[#DC2626] hover:bg-[#B91C1C] text-white rounded-md px-4 py-2 font-bold text-xs shadow-sm transition-all"
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                      >
                        Export to PDF
                      </motion.button>
                      <motion.button
                        onClick={handleExportExcel}
                        className="bg-green-700 hover:bg-green-800 text-white rounded-md px-4 py-2 font-bold text-xs shadow-sm transition-all"
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                      >
                        Export to Excel
                      </motion.button>
                    </>
                  )}
                </div>
              </div>
            </motion.div>

            {/* Statistics Cards */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: 0.1 }}
              className="grid grid-cols-3 gap-4 mb-6"
            >
              <div className="bg-white border border-gray-200 rounded-lg p-4">
                <p className="text-gray-600 text-sm font-medium mb-2">Total Employees</p>
                <p className="text-3xl font-bold text-gray-900">{totalEmployees}</p>
              </div>
              <div className="bg-white border border-gray-200 rounded-lg p-4">
                <p className="text-gray-600 text-sm font-medium mb-2">Total Days Worked</p>
                <p className="text-3xl font-bold text-gray-900">₱2.4M</p>
              </div>
              <div className="bg-white border border-gray-200 rounded-lg p-4">
                <p className="text-gray-600 text-sm font-medium mb-2">Total Payroll</p>
                <p className="text-3xl font-bold text-gray-900">{payrollEntries.length}</p>
              </div>
            </motion.div>

            {/* Tabs Container */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: 0.15 }}
              className="bg-white rounded-lg border border-gray-200 mb-6 overflow-hidden"
            >
              {/* Tab Navigation */}
              <div className="flex items-center border-b border-gray-200 px-4 py-2">
                <button
                  onClick={() => setActiveTab('employees')}
                  className={`px-0 py-3 text-sm font-bold transition-colors border-b-2 ${
                    activeTab === 'employees'
                      ? 'text-[#FA5426] border-[#FA5426]'
                      : 'text-gray-600 border-transparent hover:text-gray-900'
                  }`}
                >
                  Employee List
                </button>
                <button
                  onClick={() => setActiveTab('timeinout')}
                  className={`ml-6 px-0 py-3 text-sm font-bold transition-colors border-b-2 ${
                    activeTab === 'timeinout'
                      ? 'text-[#FA5426] border-[#FA5426]'
                      : 'text-gray-600 border-transparent hover:text-gray-900'
                  }`}
                >
                  Time In/Out
                </button>
                <button
                  onClick={() => setActiveTab('payroll')}
                  className={`ml-6 px-0 py-3 text-sm font-bold transition-colors border-b-2 ${
                    activeTab === 'payroll'
                      ? 'text-[#FA5426] border-[#FA5426]'
                      : 'text-gray-600 border-transparent hover:text-gray-900'
                  }`}
                >
                  Payroll Summary
                </button>
              </div>

              {/* Tab Content - Employee List */}
              <AnimatePresence mode="wait">
                {activeTab === 'employees' && (
                  <motion.div
                    key="employees"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="overflow-x-auto"
                  >
                    <table className="w-full">
                      <thead>
                        <tr className="bg-gray-50 border-b border-gray-200">
                          <th className="text-left py-3 px-4 text-xs font-bold text-gray-700">Employee Name</th>
                          <th className="text-left py-3 px-4 text-xs font-bold text-gray-700">Position</th>
                          <th className="text-left py-3 px-4 text-xs font-bold text-gray-700">Rate</th>
                          <th className="text-left py-3 px-4 text-xs font-bold text-gray-700">Days Worked</th>
                          <th className="text-left py-3 px-4 text-xs font-bold text-gray-700">Overtime Hours</th>
                          <th className="text-left py-3 px-4 text-xs font-bold text-gray-700">Overtime Rate</th>
                          <th className="text-left py-3 px-4 text-xs font-bold text-gray-700">Total Pay</th>
                          <th className="py-3 px-4 w-12"></th>
                        </tr>
                      </thead>
                      <tbody>
                        {payrollEntries.map((entry, index) => (
                          <motion.tr
                            key={entry.id}
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.2, delay: index * 0.02 }}
                            className="border-b border-gray-100 hover:bg-gray-50 transition-colors"
                          >
                            <td className="py-3 px-4">
                              <span className="text-sm text-gray-900">{entry.employeeName}</span>
                            </td>
                            <td className="py-3 px-4">
                              <span className="text-sm text-gray-900">{entry.position}</span>
                            </td>
                            <td className="py-3 px-4">
                              <span className="text-sm text-gray-900">₱{entry.rate.toLocaleString()}</span>
                            </td>
                            <td className="py-3 px-4">
                              <span className="text-sm text-gray-900">{entry.daysWorked}</span>
                            </td>
                            <td className="py-3 px-4">
                              <span className="text-sm text-gray-900">{entry.overtimeHours}</span>
                            </td>
                            <td className="py-3 px-4">
                              <span className="text-sm text-gray-900">₱{entry.overtimeRate.toLocaleString()}</span>
                            </td>
                            <td className="py-3 px-4">
                              <span className="text-sm font-semibold text-gray-900">₱{entry.totalPay.toLocaleString()}</span>
                            </td>
                            <td className="py-3 px-4 relative">
                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setOpenActionMenu(openActionMenu === entry.id ? null : entry.id);
                                }}
                                className="text-gray-400 hover:text-gray-600 p-1"
                              >
                                <MoreVertical className="w-4 h-4" />
                              </button>

                              {openActionMenu === entry.id && (
                                <motion.div
                                  initial={{ opacity: 0, scale: 0.95 }}
                                  animate={{ opacity: 1, scale: 1 }}
                                  className="absolute right-8 top-6 bg-white rounded-lg shadow-lg border border-gray-200 z-10 min-w-[120px]"
                                  onClick={(e) => e.stopPropagation()}
                                >
                                  <button
                                    onClick={() => handleEdit(entry.id)}
                                    className="w-full text-left px-3 py-2 text-xs text-gray-700 hover:bg-gray-50 flex items-center gap-2"
                                  >
                                    <Edit2 className="w-3 h-3" />
                                    Edit
                                  </button>
                                  <button
                                    onClick={() => handleDelete(entry.id)}
                                    className="w-full text-left px-3 py-2 text-xs text-red-600 hover:bg-red-50 flex items-center gap-2"
                                  >
                                    <Trash2 className="w-3 h-3" />
                                    Delete
                                  </button>
                                </motion.div>
                              )}
                            </td>
                          </motion.tr>
                        ))}
                      </tbody>
                    </table>
                  </motion.div>
                )}

                {/* Tab Content - Time In/Out */}
                {activeTab === 'timeinout' && (
                  <motion.div
                    key="timeinout"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="overflow-x-auto"
                  >
                    <table className="w-full">
                      <thead>
                        <tr className="bg-gray-50 border-b border-gray-200">
                          <th className="text-left py-3 px-4 text-xs font-bold text-gray-700">Employee Name</th>
                          <th className="text-left py-3 px-4 text-xs font-bold text-gray-700">Position</th>
                          <th className="text-left py-3 px-4 text-xs font-bold text-gray-700">Days Worked</th>
                          <th className="text-left py-3 px-4 text-xs font-bold text-gray-700">Overtime Hours</th>
                          <th className="text-left py-3 px-4 text-xs font-bold text-gray-700">Overtime Rate</th>
                          <th className="text-left py-3 px-4 text-xs font-bold text-gray-700">Time In</th>
                          <th className="text-left py-3 px-4 text-xs font-bold text-gray-700">Time Out</th>
                          <th className="py-3 px-4 w-12"></th>
                        </tr>
                      </thead>
                      <tbody>
                        {timeEntries.map((entry, index) => (
                          <motion.tr
                            key={entry.id}
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.2, delay: index * 0.02 }}
                            className="border-b border-gray-100 hover:bg-gray-50 transition-colors"
                          >
                            <td className="py-3 px-4">
                              <span className="text-sm text-gray-900">{entry.employeeName}</span>
                            </td>
                            <td className="py-3 px-4">
                              <span className="text-sm text-gray-900">{entry.position}</span>
                            </td>
                            <td className="py-3 px-4">
                              <span className="text-sm text-gray-900">{entry.daysWorked}</span>
                            </td>
                            <td className="py-3 px-4">
                              <span className="text-sm text-gray-900">{entry.overtimeHours}</span>
                            </td>
                            <td className="py-3 px-4">
                              <span className="text-sm text-gray-900">₱{entry.overtimeRate.toLocaleString()}</span>
                            </td>
                            <td className="py-3 px-4">
                              <span className="text-sm text-gray-900">{entry.timeIn}</span>
                            </td>
                            <td className="py-3 px-4">
                              <span className="text-sm text-gray-900">{entry.timeOut}</span>
                            </td>
                            <td className="py-3 px-4 relative">
                              <button
                                onClick={() => handleDeleteTimeEntry(entry.id)}
                                className="text-red-600 hover:text-red-700 p-1"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </td>
                          </motion.tr>
                        ))}
                      </tbody>
                    </table>
                  </motion.div>
                )}

                {/* Tab Content - Payroll Summary */}
                {activeTab === 'payroll' && (
                  <motion.div
                    key="payroll"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="overflow-x-auto"
                  >
                    <table className="w-full">
                      <thead>
                        <tr className="bg-gray-50 border-b border-gray-200">
                          <th className="text-left py-3 px-4 text-xs font-bold text-gray-700">Employee Name</th>
                          <th className="text-left py-3 px-4 text-xs font-bold text-gray-700">Position</th>
                          <th className="text-left py-3 px-4 text-xs font-bold text-gray-700">Rate</th>
                          <th className="text-left py-3 px-4 text-xs font-bold text-gray-700">Days Worked</th>
                          <th className="text-left py-3 px-4 text-xs font-bold text-gray-700">Overtime Hours</th>
                          <th className="text-left py-3 px-4 text-xs font-bold text-gray-700">Overtime Rate</th>
                          <th className="text-left py-3 px-4 text-xs font-bold text-gray-700">Total Pay</th>
                        </tr>
                      </thead>
                      <tbody>
                        {payrollEntries.map((entry, index) => (
                          <motion.tr
                            key={entry.id}
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.2, delay: index * 0.02 }}
                            className="border-b border-gray-100 hover:bg-gray-50 transition-colors"
                          >
                            <td className="py-3 px-4">
                              <span className="text-sm text-gray-900">{entry.employeeName}</span>
                            </td>
                            <td className="py-3 px-4">
                              <span className="text-sm text-gray-900">{entry.position}</span>
                            </td>
                            <td className="py-3 px-4">
                              <span className="text-sm text-gray-900">₱{entry.rate.toLocaleString()}</span>
                            </td>
                            <td className="py-3 px-4">
                              <span className="text-sm text-gray-900">{entry.daysWorked}</span>
                            </td>
                            <td className="py-3 px-4">
                              <span className="text-sm text-gray-900">{entry.overtimeHours}</span>
                            </td>
                            <td className="py-3 px-4">
                              <span className="text-sm text-gray-900">₱{entry.overtimeRate.toLocaleString()}</span>
                            </td>
                            <td className="py-3 px-4">
                              <span className="text-sm font-semibold text-gray-900">₱{entry.totalPay.toLocaleString()}</span>
                            </td>
                          </motion.tr>
                        ))}
                        <tr className="bg-gray-50 border-t-2 border-gray-200">
                          <td colSpan={6} className="py-3 px-4 text-right">
                            <span className="text-sm font-bold text-gray-900">TOTAL:</span>
                          </td>
                          <td className="py-3 px-4">
                            <span className="text-sm font-bold text-gray-900">₱{totalPayroll.toLocaleString()}</span>
                          </td>
                        </tr>
                      </tbody>
                    </table>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          </div>
        </div>
      </div>

      {/* Modals */}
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

      {/* Time In/Out Modal */}
      <AnimatePresence>
        {isTimeModalOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="fixed inset-0 bg-black/50 backdrop-blur-sm z-40"
              onClick={() => setIsTimeModalOpen(false)}
            />

            <div className="fixed inset-0 z-40 flex items-center justify-center p-4">
              <motion.div
                initial={{ opacity: 0, scale: 0.9, y: 20 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.9, y: 20 }}
                transition={{ duration: 0.3 }}
                className="bg-white rounded-lg shadow-2xl w-full max-w-md"
                onClick={(e) => e.stopPropagation()}
              >
                <form onSubmit={handleSubmitTimeEntry} className="p-6">
                  <h2 className="text-lg font-bold text-gray-900 mb-5 text-center">Time In / Time Out</h2>

                  <div className="space-y-4">
                    <div>
                      <label className="block text-xs font-semibold text-gray-900 mb-1">Employee Name</label>
                      <input
                        type="text"
                        value={timeFormData.employeeName}
                        onChange={(e) => handleTimeFormChange('employeeName', e.target.value)}
                        className="w-full px-3 py-2 border border-gray-300 rounded focus:outline-none focus:ring-1 focus:ring-[#FA5426] text-sm"
                        placeholder="Enter name"
                        required
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-gray-900 mb-1">Position</label>
                      <select
                        value={timeFormData.position}
                        onChange={(e) => handleTimeFormChange('position', e.target.value)}
                        className="w-full px-3 py-2 border border-gray-300 rounded focus:outline-none focus:ring-1 focus:ring-[#FA5426] text-sm appearance-none"
                        required
                      >
                        <option value="">Select position</option>
                        {POSITIONS.map(pos => (
                          <option key={pos} value={pos}>{pos}</option>
                        ))}
                      </select>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs font-semibold text-gray-900 mb-1">Days Worked</label>
                        <input
                          type="number"
                          value={timeFormData.daysWorked}
                          onChange={(e) => handleTimeFormChange('daysWorked', e.target.value)}
                          className="w-full px-3 py-2 border border-gray-300 rounded focus:outline-none focus:ring-1 focus:ring-[#FA5426] text-sm"
                          placeholder="0"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-gray-900 mb-1">Rate</label>
                        <input
                          type="number"
                          value={timeFormData.rate}
                          onChange={(e) => handleTimeFormChange('rate', e.target.value)}
                          className="w-full px-3 py-2 border border-gray-300 rounded focus:outline-none focus:ring-1 focus:ring-[#FA5426] text-sm"
                          placeholder="0"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs font-semibold text-gray-900 mb-1">Overtime Hours</label>
                        <input
                          type="number"
                          value={timeFormData.overtimeHours}
                          onChange={(e) => handleTimeFormChange('overtimeHours', e.target.value)}
                          className="w-full px-3 py-2 border border-gray-300 rounded focus:outline-none focus:ring-1 focus:ring-[#FA5426] text-sm"
                          placeholder="0"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-gray-900 mb-1">Overtime Rate</label>
                        <input
                          type="number"
                          value={timeFormData.overtimeRate}
                          onChange={(e) => handleTimeFormChange('overtimeRate', e.target.value)}
                          className="w-full px-3 py-2 border border-gray-300 rounded focus:outline-none focus:ring-1 focus:ring-[#FA5426] text-sm"
                          placeholder="0"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs font-semibold text-gray-900 mb-1">Time In</label>
                        <input
                          type="time"
                          value={timeFormData.timeIn}
                          onChange={(e) => handleTimeFormChange('timeIn', e.target.value)}
                          className="w-full px-3 py-2 border border-gray-300 rounded focus:outline-none focus:ring-1 focus:ring-[#FA5426] text-sm"
                          required
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-gray-900 mb-1">Time Out</label>
                        <input
                          type="time"
                          value={timeFormData.timeOut}
                          onChange={(e) => handleTimeFormChange('timeOut', e.target.value)}
                          className="w-full px-3 py-2 border border-gray-300 rounded focus:outline-none focus:ring-1 focus:ring-[#FA5426] text-sm"
                          required
                        />
                      </div>
                    </div>

                    <div className="flex items-center justify-center gap-3 pt-3">
                      <motion.button
                        type="button"
                        onClick={() => setIsTimeModalOpen(false)}
                        className="px-6 py-2 bg-white hover:bg-gray-50 text-gray-700 font-medium rounded border border-gray-300 transition-all text-sm"
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                      >
                        Cancel
                      </motion.button>

                      <motion.button
                        type="submit"
                        className="px-6 py-2 bg-[#FA5426] hover:bg-[#E94A1F] text-white font-bold rounded shadow-md transition-all text-sm"
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                      >
                        Submit
                      </motion.button>
                    </div>
                  </div>
                </form>
              </motion.div>
            </div>
          </>
        )}
      </AnimatePresence>

      <SuccessModal
        isOpen={showSuccessModal}
        onClose={() => setShowSuccessModal(false)}
        message={successMessage}
      />
    </div>
  );
}
