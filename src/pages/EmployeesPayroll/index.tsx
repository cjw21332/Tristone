import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, ChevronDown, MoreVertical, Edit2, Trash2, Loader } from 'lucide-react';
import Sidebar from '../../components/Layout/Sidebar';
import AddEmployeeModal, { EmployeeData } from '../../components/EmployeesPayroll/AddEmployeeModal';
import PayrollPreviewModal from '../../components/EmployeesPayroll/PayrollPreviewModal';
import SuccessModal from '../../components/SuccessModal';
import ErrorModal from '../../components/ErrorModal';
import { generatePayrollPDF } from '../../utils/payrollGenerator';

interface Employee {
  _id: string;
  name: string;
  position: string;
  rate: number;
  dateAdded: string;
}

interface PayrollEntry {
  _id: string;
  employeeName: string;
  position: string;
  rate: number;
  daysWorked: number;
  overtimeHours: number;
  overtimeRate: number;
  totalPay: number;
  dateAdded: string;
}

interface TimeEntry {
  _id: string;
  employeeName: string;
  position: string;
  daysWorked: number;
  overtimeHours: number;
  overtimeRate: number;
  timeIn: string;
  timeOut: string;
  dateAdded: string;
}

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

const API_BASE = 'http://localhost:5000/api';

export default function EmployeesPayroll() {
  // State management
  const [activeTab, setActiveTab] = useState<'employees' | 'timeinout' | 'payroll'>('employees');
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [payrollEntries, setPayrollEntries] = useState<PayrollEntry[]>([]);
  const [timeEntries, setTimeEntries] = useState<TimeEntry[]>([]);
  
  const [loading, setLoading] = useState(false);
  const [openActionMenu, setOpenActionMenu] = useState<string | null>(null);
  
  // Modal states
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isAddTimeModalOpen, setIsAddTimeModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [editingPayrollId, setEditingPayrollId] = useState<string | null>(null);
  
  // Form states
  const [timeFormData, setTimeFormData] = useState({
    employeeId: '',
    employeeName: '',
    position: '',
    daysWorked: '',
    overtimeHours: '',
    overtimeRate: '',
    timeIn: '',
    timeOut: ''
  });

  const [payrollFormData, setPayrollFormData] = useState({
    employeeId: '',
    employeeName: '',
    position: '',
    rate: '',
    daysWorked: '',
    overtimeHours: '',
    overtimeRate: ''
  });

  // Notification states
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [showErrorModal, setShowErrorModal] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  
  // Selected employees for payroll generation
  const [selectedEmployees, setSelectedEmployees] = useState<string[]>([]);
  
  // Payroll preview state
  const [showPayrollPreview, setShowPayrollPreview] = useState(false);
  const [payrollPreviewData, setPayrollPreviewData] = useState<PayrollEntry[]>([]);

  // Fetch employees
  const fetchEmployees = async () => {
    try {
      const response = await fetch(`${API_BASE}/employees`);
      if (!response.ok) throw new Error('Failed to fetch employees');
      const data = await response.json();
      setEmployees(data);
      // Auto-populate payroll entries with employees
      await generatePayrollEntriesFromEmployees(data);
    } catch (error) {
      console.error('Error fetching employees:', error);
    }
  };

  // Generate payroll entries from employees data
  const generatePayrollEntriesFromEmployees = async (employeesList: Employee[]) => {
    try {
      // Get existing time entries
      const timeRes = await fetch(`${API_BASE}/time-entries`);
      const timeData = timeRes.ok ? await timeRes.json() : [];
      
      // Create payroll view combining employees + their time entry data
      const payrollView: PayrollEntry[] = employeesList.map(emp => {
        // Find time entry for this employee
        const timeEntry = timeData.find((t: TimeEntry) => t.employeeName === emp.name);
        
        return {
          _id: emp._id,
          employeeName: emp.name,
          position: emp.position,
          rate: emp.rate,
          daysWorked: timeEntry?.daysWorked || 0,
          overtimeHours: timeEntry?.overtimeHours || 0,
          overtimeRate: timeEntry?.overtimeRate || 0,
          totalPay: (emp.rate * (timeEntry?.daysWorked || 0)) + ((timeEntry?.overtimeRate || 0) * (timeEntry?.overtimeHours || 0)),
          dateAdded: emp.dateAdded
        };
      });
      
      setPayrollEntries(payrollView);
    } catch (error) {
      console.error('Error generating payroll entries:', error);
    }
  };

  // Fetch payroll entries
  const fetchPayroll = async () => {
    try {
      const response = await fetch(`${API_BASE}/payroll`);
      if (!response.ok) throw new Error('Failed to fetch payroll');
      const data = await response.json();
      setPayrollEntries(data);
    } catch (error) {
      console.error('Error fetching payroll:', error);
    }
  };

  // Fetch time entries
  const fetchTimeEntries = async () => {
    try {
      const response = await fetch(`${API_BASE}/time-entries`);
      if (!response.ok) throw new Error('Failed to fetch time entries');
      const data = await response.json();
      setTimeEntries(data);
      // Regenerate payroll view when time entries change
      if (employees.length > 0) {
        await generatePayrollEntriesFromEmployees(employees);
      }
    } catch (error) {
      console.error('Error fetching time entries:', error);
    }
  };

  // Initial load
  useEffect(() => {
    fetchEmployees();
    fetchTimeEntries();
  }, []);

  // Handle add employee
  const handleAddEmployee = async (employeeData: EmployeeData) => {
    try {
      setLoading(true);
      const response = await fetch(`${API_BASE}/employees`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: employeeData.name,
          position: employeeData.position,
          rate: employeeData.rate
        })
      });

      if (!response.ok) throw new Error('Failed to add employee');
      
      setSuccessMessage('Employee added successfully!');
      setShowSuccessModal(true);
      setIsAddModalOpen(false);
      
      // Refresh employees list
      await fetchEmployees();
    } catch (error) {
      setErrorMessage('Error adding employee: ' + (error instanceof Error ? error.message : 'Unknown error'));
      setShowErrorModal(true);
    } finally {
      setLoading(false);
    }
  };

  // Handle delete employee
  const handleDeleteEmployee = async (employeeId: string) => {
    if (!window.confirm('Are you sure you want to delete this employee?')) return;

    try {
      setLoading(true);
      const response = await fetch(`${API_BASE}/employees/${employeeId}`, { method: 'DELETE' });
      
      if (!response.ok) throw new Error('Failed to delete employee');
      
      setSuccessMessage('Employee deleted successfully!');
      setShowSuccessModal(true);
      await fetchEmployees();
    } catch (error) {
      setErrorMessage('Error deleting employee: ' + (error instanceof Error ? error.message : 'Unknown error'));
      setShowErrorModal(true);
    } finally {
      setLoading(false);
    }
  };

  // Handle add payroll entry
  const handleAddPayrollEntry = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!payrollFormData.employeeId || !payrollFormData.daysWorked || !payrollFormData.rate) {
      setErrorMessage('Please fill in all required fields');
      setShowErrorModal(true);
      return;
    }

    try {
      setLoading(true);
      const response = await fetch(`${API_BASE}/payroll`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          employeeId: payrollFormData.employeeId,
          employeeName: payrollFormData.employeeName,
          position: payrollFormData.position,
          rate: parseFloat(payrollFormData.rate),
          daysWorked: parseInt(payrollFormData.daysWorked),
          overtimeHours: parseInt(payrollFormData.overtimeHours) || 0,
          overtimeRate: parseFloat(payrollFormData.overtimeRate) || 0
        })
      });

      if (!response.ok) throw new Error('Failed to add payroll entry');
      
      setSuccessMessage('Payroll entry added successfully!');
      setShowSuccessModal(true);
      
      // Reset form
      setPayrollFormData({
        employeeId: '',
        employeeName: '',
        position: '',
        rate: '',
        daysWorked: '',
        overtimeHours: '',
        overtimeRate: ''
      });

      await fetchPayroll();
    } catch (error) {
      setErrorMessage('Error adding payroll entry: ' + (error instanceof Error ? error.message : 'Unknown error'));
      setShowErrorModal(true);
    } finally {
      setLoading(false);
    }
  };

  // Handle delete payroll entry
  const handleDeletePayroll = async (payrollId: string) => {
    if (!window.confirm('Are you sure you want to delete this payroll entry?')) return;

    try {
      setLoading(true);
      const response = await fetch(`${API_BASE}/payroll/${payrollId}`, { method: 'DELETE' });
      
      if (!response.ok) throw new Error('Failed to delete payroll entry');
      
      setSuccessMessage('Payroll entry deleted successfully!');
      setShowSuccessModal(true);
      await fetchPayroll();
    } catch (error) {
      setErrorMessage('Error deleting payroll entry: ' + (error instanceof Error ? error.message : 'Unknown error'));
      setShowErrorModal(true);
    } finally {
      setLoading(false);
    }
  };

  // Handle add time entry
  const handleAddTimeEntry = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!timeFormData.employeeId || !timeFormData.timeIn || !timeFormData.timeOut) {
      setErrorMessage('Please fill in all required fields');
      setShowErrorModal(true);
      return;
    }

    try {
      setLoading(true);
      const response = await fetch(`${API_BASE}/time-entries`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          employeeId: timeFormData.employeeId,
          employeeName: timeFormData.employeeName,
          position: timeFormData.position,
          daysWorked: parseInt(timeFormData.daysWorked) || 0,
          overtimeHours: parseInt(timeFormData.overtimeHours) || 0,
          overtimeRate: parseFloat(timeFormData.overtimeRate) || 0,
          timeIn: timeFormData.timeIn,
          timeOut: timeFormData.timeOut
        })
      });

      if (!response.ok) throw new Error('Failed to add time entry');
      
      setSuccessMessage('Time entry added successfully!');
      setShowSuccessModal(true);
      
      // Reset form
      setTimeFormData({
        employeeId: '',
        employeeName: '',
        position: '',
        daysWorked: '',
        overtimeHours: '',
        overtimeRate: '',
        timeIn: '',
        timeOut: ''
      });

      setIsAddTimeModalOpen(false);
      await fetchTimeEntries();
    } catch (error) {
      setErrorMessage('Error adding time entry: ' + (error instanceof Error ? error.message : 'Unknown error'));
      setShowErrorModal(true);
    } finally {
      setLoading(false);
    }
  };

  // Handle delete time entry
  const handleDeleteTimeEntry = async (entryId: string) => {
    if (!window.confirm('Are you sure you want to delete this time entry?')) return;

    try {
      setLoading(true);
      const response = await fetch(`${API_BASE}/time-entries/${entryId}`, { method: 'DELETE' });
      
      if (!response.ok) throw new Error('Failed to delete time entry');
      
      setSuccessMessage('Time entry deleted successfully!');
      setShowSuccessModal(true);
      await fetchTimeEntries();
    } catch (error) {
      setErrorMessage('Error deleting time entry: ' + (error instanceof Error ? error.message : 'Unknown error'));
      setShowErrorModal(true);
    } finally {
      setLoading(false);
    }
  };

  // Handle employee selection for payroll
  const handleSelectEmployeeForPayroll = (employee: Employee) => {
    setPayrollFormData({
      employeeId: employee._id,
      employeeName: employee.name,
      position: employee.position,
      rate: employee.rate.toString(),
      daysWorked: '',
      overtimeHours: '',
      overtimeRate: ''
    });
  };

  // Handle employee selection for time entry
  const handleSelectEmployeeForTime = (employee: Employee) => {
    setTimeFormData({
      employeeId: employee._id,
      employeeName: employee.name,
      position: employee.position,
      daysWorked: '',
      overtimeHours: '',
      overtimeRate: '',
      timeIn: '',
      timeOut: ''
    });
  };

  // Handle Generate Payroll for selected employees
  // Handle Generate Payroll for selected employees - Show preview first
  const handleGeneratePayroll = async () => {
    if (selectedEmployees.length === 0) {
      setErrorMessage('Please select at least one employee');
      setShowErrorModal(true);
      return;
    }

    try {
      // Get the selected payroll entries
      const selectedData = payrollEntries.filter(p => selectedEmployees.includes(p._id));
      
      if (selectedData.length === 0) {
        setErrorMessage('No payroll data found for selected employees');
        setShowErrorModal(true);
        return;
      }

      // Show preview
      setPayrollPreviewData(selectedData);
      setShowPayrollPreview(true);
    } catch (error) {
      setErrorMessage('Error preparing payroll: ' + (error instanceof Error ? error.message : 'Unknown error'));
      setShowErrorModal(true);
    }
  };

  // Handle Confirm & Save Payroll
  const handleConfirmPayroll = async () => {
    try {
      setLoading(true);
      let successCount = 0;
      let failureCount = 0;
      const errors: string[] = [];

      // Save each payroll entry to backend
      for (const entry of payrollPreviewData) {
        try {
          const payloadData = {
            employeeId: entry._id,
            employeeName: entry.employeeName,
            position: entry.position,
            rate: entry.rate,
            daysWorked: entry.daysWorked,
            overtimeHours: entry.overtimeHours,
            overtimeRate: entry.overtimeRate
          };

          console.log('Sending payroll data:', payloadData);

          const response = await fetch(`${API_BASE}/payroll`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payloadData)
          });

          const responseData = await response.json();
          console.log('Response:', responseData);

          if (response.ok) {
            successCount++;
          } else {
            failureCount++;
            errors.push(`${entry.employeeName}: ${responseData.error || 'Unknown error'}`);
          }
        } catch (err) {
          failureCount++;
          errors.push(`${entry.employeeName}: ${err instanceof Error ? err.message : 'Network error'}`);
          console.error('Error saving payroll for', entry.employeeName, err);
        }
      }

      // Clear selection and preview
      setSelectedEmployees([]);
      setShowPayrollPreview(false);
      setPayrollPreviewData([]);

      // Show result message
      if (successCount > 0) {
        const message = `Payroll saved successfully for ${successCount} employee${successCount !== 1 ? 's' : ''}${failureCount > 0 ? ` (${failureCount} could not be processed)` : ''}`;
        setSuccessMessage(message);
        setShowSuccessModal(true);
      } else {
        const message = errors.length > 0 
          ? `Payroll could not be processed: ${errors[0]}`
          : 'Payroll could not be processed';
        setErrorMessage(message);
        setShowErrorModal(true);
      }

      // Refresh time entries to update payroll view
      await fetchTimeEntries();
    } catch (error) {
      setErrorMessage('Error saving payroll: ' + (error instanceof Error ? error.message : 'Unknown error'));
      setShowErrorModal(true);
    } finally {
      setLoading(false);
    }
  };

  // Handle Export Payroll PDF
  const handleExportPayrollPDF = () => {
    try {
      if (payrollPreviewData.length === 0) {
        setErrorMessage('No payroll data to export');
        setShowErrorModal(true);
        return;
      }

      generatePayrollPDF(payrollPreviewData, `payroll_${new Date().toISOString().split('T')[0]}.pdf`);
      
      setSuccessMessage('Payroll report exported successfully!');
      setShowSuccessModal(true);
    } catch (error) {
      setErrorMessage('Error exporting PDF: ' + (error instanceof Error ? error.message : 'Unknown error'));
      setShowErrorModal(true);
    }
  };

  // Handle Export to PDF
  const handleExportPDF = async () => {
    try {
      const dataToExport = selectedEmployees.length > 0 
        ? payrollEntries.filter(p => selectedEmployees.includes(p._id))
        : payrollEntries;

      if (dataToExport.length === 0) {
        setErrorMessage('No payroll data to export');
        setShowErrorModal(true);
        return;
      }

      // Dynamic import jsPDF
      const { jsPDF } = await import('jspdf');
      const doc = new jsPDF();
      
      // Title
      doc.setFontSize(16);
      doc.text('PAYROLL REPORT', 20, 20);
      doc.setFontSize(10);
      doc.text(`Generated: ${new Date().toLocaleDateString()}`, 20, 28);
      
      // Table headers
      const headers = ['Employee Name', 'Position', 'Rate', 'Days', 'OT Hours', 'Total Pay'];
      const rows: string[][] = [];
      let totalPayroll = 0;

      dataToExport.forEach(entry => {
        totalPayroll += entry.totalPay;
        rows.push([
          entry.employeeName,
          entry.position,
          `P${entry.rate.toFixed(2)}`,
          entry.daysWorked.toString(),
          entry.overtimeHours.toString(),
          formatCurrency(entry.totalPay)
        ]);
      });

      // Add table (using basic formatting since jspdf-autotable might not be available)
      let yPosition = 40;
      
      // Headers
      doc.setFont(undefined, 'bold');
      doc.text(headers.join('    '), 20, yPosition);
      yPosition += 10;
      
      // Data rows
      doc.setFont(undefined, 'normal');
      rows.forEach(row => {
        doc.text(row.join('    '), 20, yPosition);
        yPosition += 8;
        if (yPosition > 280) {
          doc.addPage();
          yPosition = 20;
        }
      });

      // Total
      yPosition += 5;
      doc.setFont(undefined, 'bold');
      doc.text(`Total Payroll: ${formatCurrency(totalPayroll)}`, 20, yPosition);

      // Download
      doc.save(`payroll_${new Date().toISOString().split('T')[0]}.pdf`);
      
      setSuccessMessage('Payroll report exported successfully!');
      setShowSuccessModal(true);
    } catch (error) {
      setErrorMessage('Error exporting PDF: ' + (error instanceof Error ? error.message : 'Unknown error'));
      setShowErrorModal(true);
    }
  };

  // Handle Export to Excel (CSV)
  const handleExportExcel = () => {
    try {
      const dataToExport = selectedEmployees.length > 0 
        ? payrollEntries.filter(p => selectedEmployees.includes(p._id))
        : payrollEntries;

      if (dataToExport.length === 0) {
        setErrorMessage('No payroll data to export');
        setShowErrorModal(true);
        return;
      }

      // Prepare CSV data
      const headers = ['Employee Name', 'Position', 'Rate', 'Days Worked', 'Overtime Hours', 'Overtime Rate', 'Total Pay'];
      const rows: string[][] = [];
      let totalPayroll = 0;

      dataToExport.forEach(entry => {
        totalPayroll += entry.totalPay;
        rows.push([
          entry.employeeName,
          entry.position,
          entry.rate.toString(),
          entry.daysWorked.toString(),
          entry.overtimeHours.toString(),
          entry.overtimeRate.toString(),
          entry.totalPay.toFixed(2)
        ]);
      });

      // Add total row
      rows.push(['', '', '', '', '', 'TOTAL:', totalPayroll.toFixed(2)]);

      // Convert to CSV
      const csvContent = [
        'PAYROLL REPORT',
        `Generated: ${new Date().toLocaleDateString()}`,
        '',
        headers.join(','),
        ...rows.map(row => row.map(cell => `"${cell}"`).join(','))
      ].join('\n');

      // Create blob and download
      const blob = new Blob([csvContent], { type: 'text/csv' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `payroll_${new Date().toISOString().split('T')[0]}.csv`;
      link.click();
      URL.revokeObjectURL(url);

      setSuccessMessage('Payroll exported to Excel successfully!');
      setShowSuccessModal(true);
    } catch (error) {
      setErrorMessage('Error exporting Excel: ' + (error instanceof Error ? error.message : 'Unknown error'));
      setShowErrorModal(true);
    }
  };

  // Calculate totals
  const totalEmployees = employees.length;
  const totalPayroll = payrollEntries.reduce((sum, entry) => sum + entry.totalPay, 0);
  const totalDaysWorked = payrollEntries.reduce((sum, entry) => sum + entry.daysWorked, 0);

  const formatCurrency = (value: number) => `P${value.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',')}`;

  return (
    <div className="flex min-h-screen bg-gray-100">
      <Sidebar />

      <div className="flex-1 ml-[280px] p-6">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-2">Employees & Payroll</h1>
          <p className="text-gray-600">Manage employee records and payroll information</p>
        </div>

        {/* Date Range Filter */}
        <div className="mb-6 flex gap-4">
          <select className="px-4 py-2 border border-gray-300 rounded-lg text-sm text-gray-700 bg-white hover:border-gray-400 focus:outline-none focus:ring-1 focus:ring-[#FA5426]">
            <option>Date Range</option>
            <option>This Week</option>
            <option>This Month</option>
            <option>This Year</option>
            <option>All Time</option>
          </select>
        </div>

        {/* Statistics Cards */}
        <div className="grid grid-cols-3 gap-6 mb-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white rounded-lg p-6 shadow-sm border border-gray-200"
          >
            <p className="text-sm text-gray-600 mb-2">Total Employees</p>
            <p className="text-3xl font-bold text-gray-900">{totalEmployees}</p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="bg-white rounded-lg p-6 shadow-sm border border-gray-200"
          >
            <p className="text-sm text-gray-600 mb-2">Total Days Worked</p>
            <p className="text-3xl font-bold text-gray-900">{totalDaysWorked}</p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="bg-white rounded-lg p-6 shadow-sm border border-gray-200"
          >
            <p className="text-sm text-gray-600 mb-2">Total Payroll</p>
            <p className="text-3xl font-bold text-[#FA5426]">{formatCurrency(totalPayroll)}</p>
          </motion.div>
        </div>

        {/* Tab Navigation */}
        <div className="flex gap-6 mb-6 border-b border-gray-300">
          {(['employees', 'timeinout', 'payroll'] as const).map((tab) => (
            <motion.button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`pb-3 px-2 font-semibold transition-colors ${
                activeTab === tab
                  ? 'text-[#FA5426] border-b-2 border-[#FA5426]'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
              whileHover={{ scale: 1.05 }}
            >
              {tab === 'employees' && 'Employee List'}
              {tab === 'timeinout' && 'Time In/Out'}
              {tab === 'payroll' && 'Payroll Summary'}
            </motion.button>
          ))}
        </div>

        {/* Tab Content */}
        <AnimatePresence mode="wait">
          {/* Employees Tab */}
          {activeTab === 'employees' && (
            <motion.div
              key="employees"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            >
              <div className="mb-6 flex justify-end">
                <motion.button
                  onClick={() => setIsAddModalOpen(true)}
                  className="flex items-center gap-2 bg-[#FA5426] hover:bg-[#E94A1F] text-white px-6 py-3 rounded-lg font-semibold shadow-md transition-all"
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                >
                  <Plus className="w-5 h-5" />
                  Add Employee
                </motion.button>
              </div>

              <div className="bg-white rounded-lg shadow-sm overflow-hidden border border-gray-200">
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead className="bg-gray-50 border-b border-gray-200">
                      <tr>
                        <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600">Employee Name</th>
                        <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600">Position</th>
                        <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600">Rate</th>
                        <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600">Date Added</th>
                        <th className="px-6 py-3 text-center text-xs font-semibold text-gray-600">Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {employees.length === 0 ? (
                        <tr>
                          <td colSpan={5} className="px-6 py-8 text-center text-gray-500">
                            No employees found. Click "Add Employee" to create one.
                          </td>
                        </tr>
                      ) : (
                        employees.map((employee) => (
                          <tr key={employee._id} className="border-b border-gray-200 hover:bg-gray-50 transition-colors">
                            <td className="px-6 py-4 text-sm text-gray-900 font-medium">{employee.name}</td>
                            <td className="px-6 py-4 text-sm text-gray-600">{employee.position}</td>
                            <td className="px-6 py-4 text-sm text-gray-900 font-semibold">{formatCurrency(employee.rate)}</td>
                            <td className="px-6 py-4 text-sm text-gray-600">
                              {new Date(employee.dateAdded).toLocaleDateString()}
                            </td>
                            <td className="px-6 py-4 text-center">
                              <motion.button
                                onClick={() => handleDeleteEmployee(employee._id)}
                                className="text-red-500 hover:text-red-700 transition-colors"
                                whileHover={{ scale: 1.1 }}
                                whileTap={{ scale: 0.95 }}
                              >
                                <Trash2 className="w-4 h-4" />
                              </motion.button>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </motion.div>
          )}

          {/* Time In/Out Tab */}
          {activeTab === 'timeinout' && (
            <motion.div
              key="timeinout"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            >
              <div className="mb-6 flex justify-end">
                <motion.button
                  onClick={() => setIsAddTimeModalOpen(true)}
                  className="flex items-center gap-2 bg-[#FA5426] hover:bg-[#E94A1F] text-white px-6 py-3 rounded-lg font-semibold shadow-md transition-all"
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                >
                  <Plus className="w-5 h-5" />
                  Add Time In/Out
                </motion.button>
              </div>

              <div className="bg-white rounded-lg shadow-sm overflow-hidden border border-gray-200">
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead className="bg-gray-50 border-b border-gray-200">
                      <tr>
                        <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600">Employee Name</th>
                        <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600">Position</th>
                        <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600">Days Worked</th>
                        <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600">Overtime Hours</th>
                        <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600">Time In</th>
                        <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600">Time Out</th>
                        <th className="px-6 py-3 text-center text-xs font-semibold text-gray-600">Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {timeEntries.length === 0 ? (
                        <tr>
                          <td colSpan={7} className="px-6 py-8 text-center text-gray-500">
                            No time entries found.
                          </td>
                        </tr>
                      ) : (
                        timeEntries.map((entry) => (
                          <tr key={entry._id} className="border-b border-gray-200 hover:bg-gray-50 transition-colors">
                            <td className="px-6 py-4 text-sm text-gray-900 font-medium">{entry.employeeName}</td>
                            <td className="px-6 py-4 text-sm text-gray-600">{entry.position}</td>
                            <td className="px-6 py-4 text-sm text-gray-900">{entry.daysWorked}</td>
                            <td className="px-6 py-4 text-sm text-gray-900">{entry.overtimeHours}</td>
                            <td className="px-6 py-4 text-sm text-gray-900 font-semibold">{entry.timeIn}</td>
                            <td className="px-6 py-4 text-sm text-gray-900 font-semibold">{entry.timeOut}</td>
                            <td className="px-6 py-4 text-center">
                              <motion.button
                                onClick={() => handleDeleteTimeEntry(entry._id)}
                                className="text-red-500 hover:text-red-700 transition-colors"
                                whileHover={{ scale: 1.1 }}
                                whileTap={{ scale: 0.95 }}
                              >
                                <Trash2 className="w-4 h-4" />
                              </motion.button>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Add Time Entry Modal */}
              <AnimatePresence>
                {isAddTimeModalOpen && (
                  <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
                    <motion.div
                      initial={{ opacity: 0, scale: 0.95, y: 20 }}
                      animate={{ opacity: 1, scale: 1, y: 0 }}
                      exit={{ opacity: 0, scale: 0.95, y: 20 }}
                      className="bg-white rounded-lg shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto"
                    >
                      <div className="bg-gradient-to-r from-[#FA5426] to-[#FF6B3D] px-8 py-6 flex items-center justify-between border-b border-orange-200">
                        <h2 className="text-2xl font-bold text-white">Add Time In/Out Entry</h2>
                        <motion.button
                          onClick={() => setIsAddTimeModalOpen(false)}
                          className="text-white hover:bg-white hover:bg-opacity-20 p-2 rounded transition-colors"
                          whileHover={{ scale: 1.1 }}
                        >
                          ✕
                        </motion.button>
                      </div>

                      <form onSubmit={handleAddTimeEntry} className="p-8 space-y-6">
                        {/* Employee Selection */}
                        <div>
                          <label className="block text-sm font-semibold text-gray-900 mb-3">Select Employee</label>
                          <div className="grid grid-cols-2 gap-3 max-h-48 overflow-y-auto border border-gray-300 rounded-lg p-3">
                            {employees.map((emp) => (
                              <button
                                key={emp._id}
                                type="button"
                                onClick={() => handleSelectEmployeeForTime(emp)}
                                className={`p-3 border rounded text-left transition-all ${
                                  timeFormData.employeeId === emp._id
                                    ? 'bg-[#FA5426] text-white border-[#FA5426]'
                                    : 'bg-white text-gray-900 border-gray-300 hover:border-[#FA5426]'
                                }`}
                              >
                                <p className="font-semibold">{emp.name}</p>
                                <p className="text-xs opacity-75">{emp.position}</p>
                              </button>
                            ))}
                          </div>
                        </div>

                        {/* Time In/Out Fields */}
                        <div className="grid grid-cols-2 gap-4">
                          <div>
                            <label className="block text-xs font-semibold text-gray-900 mb-1">Time In</label>
                            <input
                              type="time"
                              value={timeFormData.timeIn}
                              onChange={(e) => setTimeFormData({ ...timeFormData, timeIn: e.target.value })}
                              className="w-full px-3 py-2 border border-gray-300 rounded focus:outline-none focus:ring-1 focus:ring-[#FA5426]"
                              required
                            />
                          </div>
                          <div>
                            <label className="block text-xs font-semibold text-gray-900 mb-1">Time Out</label>
                            <input
                              type="time"
                              value={timeFormData.timeOut}
                              onChange={(e) => setTimeFormData({ ...timeFormData, timeOut: e.target.value })}
                              className="w-full px-3 py-2 border border-gray-300 rounded focus:outline-none focus:ring-1 focus:ring-[#FA5426]"
                              required
                            />
                          </div>
                        </div>

                        {/* Other Fields */}
                        <div className="grid grid-cols-2 gap-4">
                          <div>
                            <label className="block text-xs font-semibold text-gray-900 mb-1">Days Worked</label>
                            <input
                              type="number"
                              value={timeFormData.daysWorked}
                              onChange={(e) => setTimeFormData({ ...timeFormData, daysWorked: e.target.value })}
                              className="w-full px-3 py-2 border border-gray-300 rounded focus:outline-none focus:ring-1 focus:ring-[#FA5426]"
                            />
                          </div>
                          <div>
                            <label className="block text-xs font-semibold text-gray-900 mb-1">Overtime Hours</label>
                            <input
                              type="number"
                              value={timeFormData.overtimeHours}
                              onChange={(e) => setTimeFormData({ ...timeFormData, overtimeHours: e.target.value })}
                              className="w-full px-3 py-2 border border-gray-300 rounded focus:outline-none focus:ring-1 focus:ring-[#FA5426]"
                            />
                          </div>
                        </div>

                        <div>
                          <label className="block text-xs font-semibold text-gray-900 mb-1">Overtime Rate</label>
                          <input
                            type="number"
                            value={timeFormData.overtimeRate}
                            onChange={(e) => setTimeFormData({ ...timeFormData, overtimeRate: e.target.value })}
                            className="w-full px-3 py-2 border border-gray-300 rounded focus:outline-none focus:ring-1 focus:ring-[#FA5426]"
                          />
                        </div>

                        {/* Action Buttons */}
                        <div className="flex gap-3 pt-6">
                          <motion.button
                            type="button"
                            onClick={() => setIsAddTimeModalOpen(false)}
                            className="flex-1 px-6 py-2 bg-gray-200 hover:bg-gray-300 text-gray-700 font-semibold rounded transition-all"
                            whileHover={{ scale: 1.02 }}
                            whileTap={{ scale: 0.98 }}
                          >
                            Cancel
                          </motion.button>
                          <motion.button
                            type="submit"
                            disabled={loading}
                            className="flex-1 px-6 py-2 bg-[#FA5426] hover:bg-[#E94A1F] text-white font-semibold rounded flex items-center justify-center gap-2 disabled:opacity-50"
                            whileHover={{ scale: 1.02 }}
                            whileTap={{ scale: 0.98 }}
                          >
                            {loading && <Loader className="w-4 h-4 animate-spin" />}
                            Submit
                          </motion.button>
                        </div>
                      </form>
                    </motion.div>
                  </div>
                )}
              </AnimatePresence>
            </motion.div>
          )}

          {/* Payroll Tab */}
          {activeTab === 'payroll' && (
            <motion.div
              key="payroll"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            >
              {/* Top Controls */}
              <div className="mb-6 flex justify-between items-center">
                <div>
                  <motion.button
                    onClick={() => handleGeneratePayroll()}
                    disabled={selectedEmployees.length === 0 || loading}
                    className="px-8 py-3 bg-[#FA5426] hover:bg-[#E94A1F] disabled:bg-gray-400 text-white font-bold rounded-lg flex items-center gap-2 transition-all shadow-md"
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                  >
                    {loading && <Loader className="w-5 h-5 animate-spin" />}
                    Generate Payroll
                  </motion.button>
                </div>
                <div className="flex gap-2">
                  <motion.button
                    onClick={handleExportPDF}
                    className="px-6 py-2 bg-white border border-gray-300 hover:bg-gray-50 text-gray-700 font-semibold rounded-lg transition-all"
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                  >
                    Export to PDF
                  </motion.button>
                  <motion.button
                    onClick={handleExportExcel}
                    className="px-6 py-2 bg-green-600 hover:bg-green-700 text-white font-semibold rounded-lg transition-all"
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                  >
                    Export to Excel
                  </motion.button>
                </div>
              </div>

              {/* Payroll Table */}
              <div className="bg-white rounded-lg shadow-sm overflow-hidden border border-gray-200">
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead className="bg-gray-50 border-b border-gray-200">
                      <tr>
                        <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600">
                          <input
                            type="checkbox"
                            checked={selectedEmployees.length === employees.length && employees.length > 0}
                            onChange={(e) => {
                              if (e.target.checked) {
                                setSelectedEmployees(employees.map(emp => emp._id));
                              } else {
                                setSelectedEmployees([]);
                              }
                            }}
                            className="w-4 h-4 rounded border-gray-300 cursor-pointer"
                          />
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600">Employee Name</th>
                        <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600">Position</th>
                        <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600">Rate</th>
                        <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600">Days Worked</th>
                        <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600">Overtime Hours</th>
                        <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600">Overtime Rate</th>
                        <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600">Total Pay</th>
                      </tr>
                    </thead>
                    <tbody>
                      {payrollEntries.length === 0 ? (
                        <tr>
                          <td colSpan={8} className="px-6 py-8 text-center text-gray-500">
                            No payroll entries found.
                          </td>
                        </tr>
                      ) : (
                        payrollEntries.map((entry) => (
                          <tr 
                            key={entry._id} 
                            className={`border-b border-gray-200 transition-colors ${
                              selectedEmployees.includes(entry._id) ? 'bg-orange-50' : 'hover:bg-gray-50'
                            }`}
                          >
                            <td className="px-6 py-4">
                              <input
                                type="checkbox"
                                checked={selectedEmployees.includes(entry._id)}
                                onChange={(e) => {
                                  if (e.target.checked) {
                                    setSelectedEmployees([...selectedEmployees, entry._id]);
                                  } else {
                                    setSelectedEmployees(selectedEmployees.filter(id => id !== entry._id));
                                  }
                                }}
                                className="w-4 h-4 rounded border-gray-300 cursor-pointer"
                              />
                            </td>
                            <td className="px-6 py-4 text-sm text-gray-900 font-medium">{entry.employeeName}</td>
                            <td className="px-6 py-4 text-sm text-gray-600">{entry.position}</td>
                            <td className="px-6 py-4 text-sm text-gray-900 font-semibold">{formatCurrency(entry.rate)}</td>
                            <td className="px-6 py-4 text-sm text-gray-900">{entry.daysWorked}</td>
                            <td className="px-6 py-4 text-sm text-gray-900">{entry.overtimeHours}</td>
                            <td className="px-6 py-4 text-sm text-gray-900 font-semibold">{formatCurrency(entry.overtimeRate)}</td>
                            <td className="px-6 py-4 text-sm font-bold text-[#FA5426]">{formatCurrency(entry.totalPay)}</td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>

                {/* Payroll Summary */}
                {payrollEntries.length > 0 && (
                  <div className="bg-gray-50 border-t border-gray-200 px-6 py-4 flex justify-end">
                    <div className="text-right">
                      <p className="text-sm text-gray-600 mb-2">TOTAL:</p>
                      <p className="text-2xl font-bold text-[#FA5426]">{formatCurrency(totalPayroll)}</p>
                    </div>
                  </div>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Modals */}
      <AddEmployeeModal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        onSubmit={handleAddEmployee}
      />

      <PayrollPreviewModal
        isOpen={showPayrollPreview}
        payrollEntries={payrollPreviewData}
        onClose={() => {
          setShowPayrollPreview(false);
          setPayrollPreviewData([]);
        }}
        onConfirm={handleConfirmPayroll}
        onExportPDF={handleExportPayrollPDF}
        loading={loading}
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
