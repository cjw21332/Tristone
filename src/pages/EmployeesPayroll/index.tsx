import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, ChevronDown, MoreVertical, Edit2, Trash2, Loader } from 'lucide-react';
import Sidebar from '../../components/Layout/Sidebar';
import AddEmployeeModal, { EmployeeData } from '../../components/EmployeesPayroll/AddEmployeeModal';
import AddTimeEntryModal, { TimeEntryData } from '../../components/EmployeesPayroll/AddTimeEntryModal';
import PayrollPreviewModal from '../../components/EmployeesPayroll/PayrollPreviewModal';
import SuccessModal from '../../components/SuccessModal';
import ErrorModal from '../../components/ErrorModal';
import { generatePayrollPDF } from '../../utils/payrollGenerator';

interface Employee {
  _id: string;
  name: string;
  position: string;
  rate: number;
  overtimeRate?: number;
  dateAdded: string;
}

interface PayrollEntry {
  _id: string;
  employeeName: string;
  position: string;
  rate: number;
  overtimeRate: number;
  hoursWorked: number;
  regularHours: number;
  overtimeHours: number;
  regularPay: number;
  overtimePay: number;
  totalPay: number;
  dateAdded: string;
  daysWorked?: number;
}

interface TimeEntry {
  _id: string;
  employeeName: string;
  position: string;
  project: string;
  hoursWorked: number;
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

import { API_BASE_URL } from '../../utils/apiConfig';
const API_BASE = `${API_BASE_URL}/api`;

// Helper function to format time from ISO string to HH:MM AM/PM
const formatTimeDisplay = (timeString: string): string => {
  try {
    if (!timeString) return '--:-- --';
    
    // Parse the ISO datetime string
    const date = new Date(timeString);
    
    // Check if date is valid
    if (isNaN(date.getTime())) {
      console.error('Invalid date string:', timeString);
      return '--:-- --';
    }
    
    const hours = date.getHours();
    const minutes = date.getMinutes();
    const ampm = hours >= 12 ? 'PM' : 'AM';
    const displayHours = hours % 12 || 12;
    const displayMinutes = minutes.toString().padStart(2, '0');
    
    return `${displayHours}:${displayMinutes} ${ampm}`;
  } catch (error) {
    console.error('Error formatting time:', error, timeString);
    return '--:-- --';
  }
};

// Helper function to format date from ISO string or stored date field
const formatDateDisplay = (dateString: string): string => {
  try {
    if (!dateString) return 'N/A';
    
    // Parse the date string (could be YYYY-MM-DD or ISO datetime)
    const date = new Date(dateString);
    
    // Check if date is valid
    if (isNaN(date.getTime())) {
      console.error('Invalid date string:', dateString);
      return 'N/A';
    }
    
    return date.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
  } catch (error) {
    console.error('Error formatting date:', error, dateString);
    return 'N/A';
  }
};

export default function EmployeesPayroll() {
  // State management
  const [activeTab, setActiveTab] = useState<'employees' | 'timeinout' | 'payroll'>('employees');
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [payrollEntries, setPayrollEntries] = useState<PayrollEntry[]>([]);
  const [timeEntries, setTimeEntries] = useState<TimeEntry[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  
  const [loading, setLoading] = useState(false);
  const [openActionMenu, setOpenActionMenu] = useState<string | null>(null);
  
  // Modal states
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isAddTimeModalOpen, setIsAddTimeModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [editingPayrollId, setEditingPayrollId] = useState<string | null>(null);
  const [editingEmployee, setEditingEmployee] = useState<Employee | null>(null);
  const [isEditEmployeeModalOpen, setIsEditEmployeeModalOpen] = useState(false);
  const [selectedTimeEntry, setSelectedTimeEntry] = useState<TimeEntry | null>(null);
  const [isTimeEntryDetailModalOpen, setIsTimeEntryDetailModalOpen] = useState(false);
  
  // Form states
  const [payrollFormData, setPayrollFormData] = useState({
    employeeId: '',
    employeeName: '',
    position: '',
    rate: '',
    overtimeRate: '',
    daysWorked: '',
    regularHours: '',
    overtimeHours: ''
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
        // Find time entries for this employee and sum hours
        const empTimeEntries = timeData.filter((t: TimeEntry) => t.employeeName === emp.name);
        
        // Group entries by day to calculate daily regular and overtime hours
        const entriesByDay = new Map<string, TimeEntry[]>();
        empTimeEntries.forEach(entry => {
          const dayKey = new Date(entry.timeIn).toDateString();
          if (!entriesByDay.has(dayKey)) {
            entriesByDay.set(dayKey, []);
          }
          entriesByDay.get(dayKey)!.push(entry);
        });
        
        // Calculate regular and overtime hours (8 hours per day is regular, anything beyond is OT)
        let regularHours = 0;
        let overtimeHours = 0;
        
        entriesByDay.forEach((dayEntries) => {
          const dayTotal = dayEntries.reduce((sum, entry) => sum + (entry.hoursWorked || 0), 0);
          if (dayTotal <= 8) {
            regularHours += dayTotal;
          } else {
            regularHours += 8;
            overtimeHours += (dayTotal - 8);
          }
        });
        
        const totalHours = regularHours + overtimeHours;
        const overtimeRate = emp.overtimeRate || (emp.rate * 1.5);
        const regularPay = regularHours * emp.rate;
        const overtimePay = overtimeHours * overtimeRate;
        const totalPay = regularPay + overtimePay;
        
        // Calculate days worked (unique dates with time entries)
        const daysWorked = entriesByDay.size;
        
        return {
          _id: emp._id,
          employeeName: emp.name,
          position: emp.position,
          rate: emp.rate,
          overtimeRate: overtimeRate,
          hoursWorked: totalHours,
          regularHours: regularHours,
          overtimeHours: overtimeHours,
          regularPay: regularPay,
          overtimePay: overtimePay,
          totalPay: totalPay,
          dateAdded: emp.dateAdded,
          daysWorked: daysWorked
        };
      });

      setPayrollEntries(payrollView);
    } catch (error) {
      console.error('Error generating payroll entries:', error);
    }
  };  // Fetch payroll entries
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

  // Handle edit employee
  const handleEditEmployeeClick = (employee: Employee) => {
    setEditingEmployee(employee);
    setIsEditEmployeeModalOpen(true);
  };

  // Handle update employee
  const handleUpdateEmployee = async (employeeData: EmployeeData) => {
    if (!editingEmployee) return;

    try {
      setLoading(true);
      const response = await fetch(`${API_BASE}/employees/${editingEmployee._id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: employeeData.name,
          position: employeeData.position,
          rate: employeeData.rate
        })
      });

      if (!response.ok) throw new Error('Failed to update employee');
      
      setSuccessMessage('Employee updated successfully!');
      setShowSuccessModal(true);
      setIsEditEmployeeModalOpen(false);
      setEditingEmployee(null);
      
      // Refresh employees list
      await fetchEmployees();
    } catch (error) {
      setErrorMessage('Error updating employee: ' + (error instanceof Error ? error.message : 'Unknown error'));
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
        overtimeRate: '',
        daysWorked: '',
        regularHours: '',
        overtimeHours: ''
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
  const handleAddTimeEntry = async (timeData: TimeEntryData) => {
    try {
      setLoading(true);
      
      if (!timeData.employeeId || !timeData.timeIn || !timeData.timeOut) {
        throw new Error('Please fill in all required fields (Employee, Time In, Time Out)');
      }

      const response = await fetch(`${API_BASE}/time-entries`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          employeeId: timeData.employeeId,
          employeeName: timeData.employeeName,
          position: timeData.position,
          date: timeData.date,
          project: timeData.project || 'All Projects',
          timeIn: timeData.timeIn,
          timeOut: timeData.timeOut
        })
      });

      const responseData = await response.json();
      
      if (!response.ok) {
        throw new Error(responseData.error || 'Failed to add time entry');
      }
      
      setSuccessMessage('Time entry added successfully!');
      setShowSuccessModal(true);
      
      // Refresh time entries
      await fetchTimeEntries();
    } catch (error) {
      setErrorMessage('Error adding time entry: ' + (error instanceof Error ? error.message : 'Unknown error'));
      setShowErrorModal(true);
      throw error; // Re-throw to let modal know there was an error
    } finally {
      setLoading(false);
    }
  };

  // Handle time entry row click
  const handleTimeEntryClick = (entry: TimeEntry) => {
    setSelectedTimeEntry(entry);
    setIsTimeEntryDetailModalOpen(true);
  };

  // Handle delete time entry from modal
  const handleDeleteTimeEntryFromModal = async () => {
    if (!selectedTimeEntry) return;
    
    if (!window.confirm('Are you sure you want to delete this time entry?')) return;

    try {
      setLoading(true);
      const response = await fetch(`${API_BASE}/time-entries/${selectedTimeEntry._id}`, { method: 'DELETE' });
      
      if (!response.ok) throw new Error('Failed to delete time entry');
      
      setSuccessMessage('Time entry deleted successfully!');
      setShowSuccessModal(true);
      setIsTimeEntryDetailModalOpen(false);
      setSelectedTimeEntry(null);
      
      // Refresh time entries
      await fetchTimeEntries();
    } catch (error) {
      setErrorMessage('Error deleting time entry: ' + (error instanceof Error ? error.message : 'Unknown error'));
      setShowErrorModal(true);
    } finally {
      setLoading(false);
    }
  };

  // Handle delete time entry (legacy, kept for compatibility)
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
      overtimeRate: (employee.overtimeRate || employee.rate * 1.5).toString(),
      daysWorked: '',
      regularHours: '',
      overtimeHours: ''
    });
  };

  // Handle Generate Payroll for selected employees - Show preview first
  const handleGeneratePayroll = async () => {
    if (selectedEmployees.length === 0) {
      setErrorMessage('Please select at least one employee to generate payroll');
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

      // Ensure all required fields are present
      const preparedData = selectedData.map(entry => ({
        ...entry,
        daysWorked: entry.daysWorked || 0,
        overtimeHours: entry.overtimeHours || 0,
        overtimeRate: entry.overtimeRate || 0
      }));

      // Show preview
      setPayrollPreviewData(preparedData);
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
            hoursWorked: entry.hoursWorked,
            totalPay: entry.totalPay,
            daysWorked: entry.daysWorked || 0,
            overtimeHours: entry.overtimeHours || 0,
            overtimeRate: entry.overtimeRate || 0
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
        
        // Refresh payroll entries
        if (employees.length > 0) {
          await generatePayrollEntriesFromEmployees(employees);
        }
      } else if (failureCount > 0) {
        const errorList = errors.join('; ');
        setErrorMessage(`Failed to save payroll: ${errorList}`);
        setShowErrorModal(true);
      }
    } catch (error) {
      setErrorMessage('Error confirming payroll: ' + (error instanceof Error ? error.message : 'Unknown error'));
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

      // Transform payroll data to match the PDF generator interface
      const transformedData = dataToExport.map(entry => ({
        _id: entry._id,
        employeeName: entry.employeeName,
        position: entry.position,
        rate: entry.rate,
        hoursWorked: entry.regularHours + entry.overtimeHours,
        totalPay: entry.totalPay,
        dateAdded: entry.dateAdded,
        regularRate: entry.rate,
        overtimeRate: entry.overtimeRate || entry.rate * 1.25,
        regularHours: entry.regularHours,
        overtimeHours: entry.overtimeHours,
        regularPay: entry.regularPay,
        overtimePay: entry.overtimePay,
        daysWorked: entry.daysWorked || 0
      }));

      // Generate PDF and check return value
      const pdfGenerationSuccess = generatePayrollPDF(
        transformedData, 
        `payroll_${new Date().toISOString().split('T')[0]}.pdf`
      );
      
      if (!pdfGenerationSuccess) {
        throw new Error('Failed to generate PDF - file may not have been saved properly');
      }
      
      // Small delay to ensure download completes
      setTimeout(() => {
        setSuccessMessage('Payroll report exported successfully!');
        setShowSuccessModal(true);
      }, 500);
    } catch (error) {
      console.error('PDF Export Error:', error);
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
      const headers = ['Employee Name', 'Position', 'Rate/Hour', 'Hours Worked', 'Total Pay'];
      const rows: string[][] = [];
      let totalPayroll = 0;

      dataToExport.forEach(entry => {
        totalPayroll += entry.totalPay;
        rows.push([
          entry.employeeName,
          entry.position,
          entry.rate.toString(),
          entry.hoursWorked.toFixed(2),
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
  const totalHoursWorked = payrollEntries.reduce((sum, entry) => sum + entry.hoursWorked, 0);
  const totalRegularHours = payrollEntries.reduce((sum, entry) => sum + entry.regularHours, 0);
  const totalOvertimeHours = payrollEntries.reduce((sum, entry) => sum + entry.overtimeHours, 0);
  const totalRegularPay = payrollEntries.reduce((sum, entry) => sum + entry.regularPay, 0);
  const totalOvertimePay = payrollEntries.reduce((sum, entry) => sum + entry.overtimePay, 0);

  const formatCurrency = (value: number) => `P${value.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',')}`;

  // Filter data based on search query
  const filteredEmployees = employees.filter(emp =>
    emp.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    emp.position.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const filteredTimeEntries = timeEntries.filter(entry =>
    entry.employeeName.toLowerCase().includes(searchQuery.toLowerCase()) ||
    entry.position.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const filteredPayrollEntries = payrollEntries.filter(entry =>
    entry.employeeName.toLowerCase().includes(searchQuery.toLowerCase()) ||
    entry.position.toLowerCase().includes(searchQuery.toLowerCase())
  );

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
            <p className="text-sm text-gray-600 mb-2">Total Hrs Worked</p>
            <p className="text-3xl font-bold text-gray-900">{totalHoursWorked.toFixed(2)}</p>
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
              <div className="mb-6 flex justify-between items-center gap-4">
                <div className="flex-1">
                  <div className="relative">
                    <input
                      type="text"
                      placeholder="Search by employee name or position..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="w-full px-4 py-2 pl-10 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#FA5426] focus:border-transparent"
                    />
                    <svg className="w-5 h-5 text-gray-400 absolute left-3 top-2.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                    </svg>
                  </div>
                </div>
                <motion.button
                  onClick={() => setIsAddModalOpen(true)}
                  className="flex items-center gap-2 bg-[#FA5426] hover:bg-[#E94A1F] text-white px-6 py-2 rounded-lg font-semibold shadow-md transition-all whitespace-nowrap"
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
                      {filteredEmployees.length === 0 ? (
                        <tr>
                          <td colSpan={5} className="px-6 py-8 text-center text-gray-500">
                            {searchQuery ? 'No employees found matching your search.' : 'No employees found. Click "Add Employee" to create one.'}
                          </td>
                        </tr>
                      ) : (
                        filteredEmployees.map((employee) => (
                          <tr key={employee._id} className="border-b border-gray-200 hover:bg-gray-50 transition-colors">
                            <td className="px-6 py-4 text-sm text-gray-900 font-medium">{employee.name}</td>
                            <td className="px-6 py-4 text-sm text-gray-600">{employee.position}</td>
                            <td className="px-6 py-4 text-sm text-gray-900 font-semibold">{formatCurrency(employee.rate)}</td>
                            <td className="px-6 py-4 text-sm text-gray-600">
                              {new Date(employee.dateAdded).toLocaleDateString()}
                            </td>
                            <td className="px-6 py-4 text-center">
                              <div className="flex items-center justify-center gap-3">
                                <motion.button
                                  onClick={() => handleEditEmployeeClick(employee)}
                                  className="text-blue-500 hover:text-blue-700 transition-colors"
                                  whileHover={{ scale: 1.1 }}
                                  whileTap={{ scale: 0.95 }}
                                  title="Edit employee"
                                >
                                  <Edit2 className="w-4 h-4" />
                                </motion.button>
                                <motion.button
                                  onClick={() => handleDeleteEmployee(employee._id)}
                                  className="text-red-500 hover:text-red-700 transition-colors"
                                  whileHover={{ scale: 1.1 }}
                                  whileTap={{ scale: 0.95 }}
                                  title="Delete employee"
                                >
                                  <Trash2 className="w-4 h-4" />
                                </motion.button>
                              </div>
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
              <div className="mb-6 flex justify-between items-center gap-4">
                <div className="flex-1">
                  <div className="relative">
                    <input
                      type="text"
                      placeholder="Search by employee name or position..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="w-full px-4 py-2 pl-10 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#FA5426] focus:border-transparent"
                    />
                    <svg className="w-5 h-5 text-gray-400 absolute left-3 top-2.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                    </svg>
                  </div>
                </div>
                <motion.button
                  onClick={() => setIsAddTimeModalOpen(true)}
                  className="flex items-center gap-2 bg-[#FA5426] hover:bg-[#E94A1F] text-white px-6 py-2 rounded-lg font-semibold shadow-md transition-all whitespace-nowrap"
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                >
                  <Plus className="w-5 h-5" />
                  Add Time in/Out
                </motion.button>
              </div>

              <div className="bg-white rounded-lg shadow-sm overflow-hidden border border-gray-200">
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead className="bg-gray-50 border-b border-gray-200">
                      <tr>
                        <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600">Employee Name</th>
                        <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600">Position</th>
                        <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600">Project</th>
                        <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600">Date</th>
                        <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600">Time In</th>
                        <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600">Time Out</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredTimeEntries.length === 0 ? (
                        <tr>
                          <td colSpan={6} className="px-6 py-8 text-center text-gray-500">
                            {searchQuery ? 'No time entries found matching your search.' : 'No time entries found.'}
                          </td>
                        </tr>
                      ) : (
                        filteredTimeEntries.map((entry) => {
                          // Use the stored date field if available, otherwise extract from timeIn
                          const dateStr = entry.dateAdded 
                            ? formatDateDisplay(entry.dateAdded) 
                            : (entry.timeIn ? formatDateDisplay(entry.timeIn) : 'N/A');
                          
                          return (
                            <motion.tr
                              key={entry._id}
                              onClick={() => handleTimeEntryClick(entry)}
                              className="border-b border-gray-200 hover:bg-gray-50 transition-colors cursor-pointer"
                              whileHover={{ backgroundColor: '#f9fafb' }}
                            >
                              <td className="px-6 py-4 text-sm text-gray-900 font-medium">{entry.employeeName}</td>
                              <td className="px-6 py-4 text-sm text-gray-600">{entry.position}</td>
                              <td className="px-6 py-4 text-sm text-gray-900">{entry.project || 'Unassigned'}</td>
                              <td className="px-6 py-4 text-sm text-gray-900">{dateStr}</td>
                              <td className="px-6 py-4 text-sm text-gray-900 font-semibold">{formatTimeDisplay(entry.timeIn)}</td>
                              <td className="px-6 py-4 text-sm text-gray-900 font-semibold">{formatTimeDisplay(entry.timeOut)}</td>
                            </motion.tr>
                          );
                        })
                      )}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Add Time Entry Modal */}
              <AddTimeEntryModal
                isOpen={isAddTimeModalOpen}
                onClose={() => setIsAddTimeModalOpen(false)}
                onSubmit={handleAddTimeEntry}
                employees={employees}
              />

              {/* Time Entry Detail Modal */}
              <AnimatePresence>
                {isTimeEntryDetailModalOpen && selectedTimeEntry && (
                  <>
                    <motion.div
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: 0.2 }}
                      className="fixed inset-0 bg-black/50 backdrop-blur-sm z-40"
                      onClick={() => {
                        setIsTimeEntryDetailModalOpen(false);
                        setSelectedTimeEntry(null);
                      }}
                    />
                    <div className="fixed inset-0 flex items-center justify-center z-50 p-4">
                      <motion.div
                        initial={{ opacity: 0, scale: 0.95, y: 20 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.95, y: 20 }}
                        transition={{ duration: 0.3, ease: 'easeOut' }}
                        className="bg-white rounded-lg shadow-2xl w-full max-w-md"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <div className="p-6">
                          <h2 className="text-xl font-bold text-gray-900 mb-4">Time Entry Details</h2>

                          <div className="space-y-4 mb-6">
                            <div>
                              <label className="block text-sm font-medium text-gray-600 mb-1">Employee Name</label>
                              <p className="text-gray-900 font-semibold">{selectedTimeEntry.employeeName}</p>
                            </div>

                            <div>
                              <label className="block text-sm font-medium text-gray-600 mb-1">Position</label>
                              <p className="text-gray-900">{selectedTimeEntry.position}</p>
                            </div>

                            <div>
                              <label className="block text-sm font-medium text-gray-600 mb-1">Project</label>
                              <p className="text-gray-900">{selectedTimeEntry.project || 'Unassigned'}</p>
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                              <div>
                                <label className="block text-sm font-medium text-gray-600 mb-1">Date</label>
                                <p className="text-gray-900">
                                  {formatDateDisplay(selectedTimeEntry.timeIn)}
                                </p>
                              </div>

                              <div>
                                <label className="block text-sm font-medium text-gray-600 mb-1">Hours Worked</label>
                                <p className="text-blue-600 font-semibold">{selectedTimeEntry.hoursWorked?.toFixed(2) || 0} hrs</p>
                              </div>
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                              <div>
                                <label className="block text-sm font-medium text-gray-600 mb-1">Time In</label>
                                <p className="text-gray-900 font-semibold">{formatTimeDisplay(selectedTimeEntry.timeIn)}</p>
                              </div>

                              <div>
                                <label className="block text-sm font-medium text-gray-600 mb-1">Time Out</label>
                                <p className="text-gray-900 font-semibold">{formatTimeDisplay(selectedTimeEntry.timeOut)}</p>
                              </div>
                            </div>
                          </div>

                          <div className="flex items-center gap-3 pt-4 border-t border-gray-200">
                            <motion.button
                              type="button"
                              onClick={() => {
                                setIsTimeEntryDetailModalOpen(false);
                                setSelectedTimeEntry(null);
                              }}
                              className="flex-1 bg-white hover:bg-gray-50 text-gray-700 font-medium py-2 px-4 rounded border border-gray-300 transition-all duration-200 text-sm"
                              whileHover={{ scale: 1.02 }}
                              whileTap={{ scale: 0.98 }}
                            >
                              Close
                            </motion.button>

                            <motion.button
                              type="button"
                              onClick={handleDeleteTimeEntryFromModal}
                              disabled={loading}
                              className="flex-1 bg-red-500 hover:bg-red-600 disabled:bg-red-300 text-white font-bold py-2 px-4 rounded transition-all duration-200 text-sm shadow-sm"
                              whileHover={{ scale: 1.02 }}
                              whileTap={{ scale: 0.98 }}
                            >
                              {loading ? 'Deleting...' : 'Delete'}
                            </motion.button>
                          </div>
                        </div>
                      </motion.div>
                    </div>
                  </>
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
              {/* Search Bar */}
              <div className="mb-6">
                <div className="relative">
                  <input
                    type="text"
                    placeholder="Search by employee name or position..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full px-4 py-2 pl-10 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#FA5426] focus:border-transparent"
                  />
                  <svg className="w-5 h-5 text-gray-400 absolute left-3 top-2.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                  </svg>
                </div>
              </div>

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
                    <thead className="bg-gradient-to-r from-gray-50 to-gray-100 border-b border-gray-200">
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
                        <th className="px-6 py-3 text-right text-xs font-semibold text-gray-600">Reg Rate</th>
                        <th className="px-6 py-3 text-right text-xs font-semibold text-gray-600">OT Rate</th>
                        <th className="px-6 py-3 text-right text-xs font-semibold text-gray-600">Reg Hrs</th>
                        <th className="px-6 py-3 text-right text-xs font-semibold text-gray-600">OT Hrs</th>
                        <th className="px-6 py-3 text-right text-xs font-semibold text-green-700 bg-green-50">Reg Pay</th>
                        <th className="px-6 py-3 text-right text-xs font-semibold text-orange-700 bg-orange-50">OT Pay</th>
                        <th className="px-6 py-3 text-right text-xs font-semibold text-purple-700 bg-purple-50">Total Pay</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredPayrollEntries.length === 0 ? (
                        <tr>
                          <td colSpan={6} className="px-6 py-8 text-center text-gray-500">
                            {searchQuery ? 'No payroll entries found matching your search.' : 'No payroll entries found.'}
                          </td>
                        </tr>
                      ) : (
                        filteredPayrollEntries.map((entry) => (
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
                            <td className="px-6 py-4 text-sm text-right font-semibold text-gray-700">{formatCurrency(entry.rate)}</td>
                            <td className="px-6 py-4 text-sm text-right font-semibold text-gray-700">{formatCurrency(entry.overtimeRate)}</td>
                            <td className="px-6 py-4 text-sm text-right font-semibold text-gray-700">{entry.regularHours.toFixed(2)}</td>
                            <td className="px-6 py-4 text-sm text-right font-semibold text-gray-700">{entry.overtimeHours.toFixed(2)}</td>
                            <td className="px-6 py-4 text-sm text-right font-semibold text-green-700 bg-green-50">{formatCurrency(entry.regularPay)}</td>
                            <td className="px-6 py-4 text-sm text-right font-semibold text-orange-700 bg-orange-50">{formatCurrency(entry.overtimePay)}</td>
                            <td className="px-6 py-4 text-sm font-bold text-purple-700 bg-purple-50">{formatCurrency(entry.totalPay)}</td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>

                {/* Payroll Summary */}
                {payrollEntries.length > 0 && (
                  <div className="bg-gradient-to-r from-gray-50 to-gray-100 border-t border-gray-200 px-6 py-6">
                    <div className="grid grid-cols-4 gap-4">
                      <div className="bg-white rounded-lg p-4 border border-cyan-200">
                        <p className="text-xs font-semibold text-cyan-900 mb-1">Total Regular Hours</p>
                        <p className="text-2xl font-bold text-cyan-600">{totalRegularHours.toFixed(2)}</p>
                      </div>
                      <div className="bg-white rounded-lg p-4 border border-orange-200">
                        <p className="text-xs font-semibold text-orange-900 mb-1">Total Overtime Hours</p>
                        <p className="text-2xl font-bold text-orange-600">{totalOvertimeHours.toFixed(2)}</p>
                      </div>
                      <div className="bg-gradient-to-br from-green-50 to-green-100 rounded-lg p-4 border-2 border-green-300">
                        <p className="text-xs font-semibold text-green-900 mb-1">Total Regular Pay</p>
                        <p className="text-2xl font-bold text-green-700">{formatCurrency(totalRegularPay)}</p>
                      </div>
                      <div className="bg-gradient-to-br from-orange-50 to-orange-100 rounded-lg p-4 border-2 border-orange-300">
                        <p className="text-xs font-semibold text-orange-900 mb-1">Total Overtime Pay</p>
                        <p className="text-2xl font-bold text-orange-700">{formatCurrency(totalOvertimePay)}</p>
                      </div>
                    </div>
                    <div className="mt-4 pt-4 border-t border-gray-300 flex justify-end">
                      <div className="bg-gradient-to-br from-purple-50 to-purple-100 rounded-lg p-4 border-2 border-purple-300 min-w-xs">
                        <p className="text-sm font-semibold text-purple-900 mb-1">GRAND TOTAL PAYROLL:</p>
                        <p className="text-3xl font-bold text-purple-700">{formatCurrency(totalPayroll)}</p>
                      </div>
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
        isOpen={isAddModalOpen || isEditEmployeeModalOpen}
        onClose={() => {
          setIsAddModalOpen(false);
          setIsEditEmployeeModalOpen(false);
          setEditingEmployee(null);
        }}
        onSubmit={isEditEmployeeModalOpen && editingEmployee ? handleUpdateEmployee : handleAddEmployee}
        editMode={isEditEmployeeModalOpen && editingEmployee !== null}
        initialData={editingEmployee ? {
          name: editingEmployee.name,
          position: editingEmployee.position,
          rate: editingEmployee.rate
        } : undefined}
      />

      <AddTimeEntryModal
        isOpen={isAddTimeModalOpen}
        onClose={() => setIsAddTimeModalOpen(false)}
        onSubmit={handleAddTimeEntry}
        employees={employees}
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
