import { useState, useEffect, useMemo } from 'react';
import { motion } from 'framer-motion';
import { ChevronDown, Download, FileText, BarChart3, Users, Package, Clock, Loader, Search } from 'lucide-react';
import Sidebar from '../../components/Layout/Sidebar';
import SuccessModal from '../../components/SuccessModal';
import ErrorModal from '../../components/ErrorModal';
import { generateReportsAnalyticsPDF } from '../../utils/reportsAnalyticsGenerator';
import { generateComprehensiveProjectPDF, ReportType } from '../../utils/comprehensiveProjectPDF';
import { API_BASE_URL } from '../../utils/apiConfig';

interface Report {
  id: string;
  name: string;
  type: string;
  dateCreated: string;
  project: string;
  expenses: number;
  payroll: number;
  itemCount?: number;
  attendanceCount?: number;
  lowStockCount?: number;
  details?: Record<string, any>;
}

interface DashboardStats {
  totalProjects: number;
  totalExpenses: number;
  totalPayroll: number;
  totalEmployees: number;
  totalInventoryItems: number;
  lowStockItems: number;
  totalHoursWorked: number;
  projectsByStatus?: Record<string, number>;
  approvedExpenses: number;
  payrollEntries: number;
  timeEntries: number;
}


export default function ReportsAnalytics() {
  const [selectedProject, setSelectedProject] = useState('All Projects');
  const [reportType, setReportType] = useState('All Types');
  const [dateRange, setDateRange] = useState('All Time');
  const [reports, setReports] = useState<Report[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [dashboardStats, setDashboardStats] = useState<DashboardStats | null>(null);
  const [availableProjects, setAvailableProjects] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [showErrorModal, setShowErrorModal] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');
  const [errorMessage, setErrorMessage] = useState('');

  // Fetch available projects and initial data
  useEffect(() => {
    const fetchFilterOptions = async () => {
      try {
        setLoading(true);
        const response = await fetch(`${API_BASE_URL}/api/reports/filters`);
        if (response.ok) {
          const data = await response.json();
          setAvailableProjects(data.filters.projects);
        }
      } catch (error) {
        console.error('Error fetching filter options:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchFilterOptions();
  }, []);

  // Fetch dashboard stats
  useEffect(() => {
    const fetchStats = async () => {
      try {
        const params = new URLSearchParams({
          project: selectedProject,
          date_range: dateRange
        });

        const response = await fetch(`${API_BASE_URL}/api/reports/dashboard-stats?${params}`);
        if (response.ok) {
          const data = await response.json();
          setDashboardStats(data.stats);
        }

        // Fetch payroll, expenses, employee and time entry data to calculate accurate stats
        const payrollResponse = await fetch(`${API_BASE_URL}/api/payroll`);
        const employeesResponse = await fetch(`${API_BASE_URL}/api/employees`);
        const timeEntriesResponse = await fetch(`${API_BASE_URL}/api/time-entries`);
        const projectCostsResponse = await fetch(`${API_BASE_URL}/api/project-costs`);

        if (employeesResponse.ok && timeEntriesResponse.ok && projectCostsResponse.ok) {
          const employeesData = await employeesResponse.json();
          const timeEntriesData = await timeEntriesResponse.json();
          const projectCostsData = await projectCostsResponse.json();

          // Filter data by selected project (if not "All Projects")
          let filteredTimeEntries = timeEntriesData;
          let filteredProjectCosts = projectCostsData.items || [];

          if (selectedProject !== 'All Projects') {
            // Filter time entries by project
            filteredTimeEntries = timeEntriesData.filter((entry: any) => entry.project === selectedProject);

            // Filter project costs by project
            filteredProjectCosts = (projectCostsData.items || []).filter((item: any) => item.project_name === selectedProject);
          }

          // Calculate total payroll from time entries and employee rates
          // Group time entries by day and employee to calculate regular vs overtime
          const entriesByEmployeeDay = new Map<string, any[]>();
          filteredTimeEntries.forEach((entry: any) => {
            const key = `${entry.employeeName}_${new Date(entry.timeIn).toDateString()}`;
            if (!entriesByEmployeeDay.has(key)) {
              entriesByEmployeeDay.set(key, []);
            }
            entriesByEmployeeDay.get(key)!.push(entry);
          });

          // Calculate payroll with regular and overtime
          let totalPayroll = 0;
          const employeePayroll = new Map<string, { regular: number; overtime: number }>();

          entriesByEmployeeDay.forEach((dayEntries, key) => {
            const employeeName = key.split('_')[0];
            const employee = employeesData.find((e: any) => e.name === employeeName);
            
            if (employee) {
              const regularRate = employee.rate || 0;
              const overtimeRate = employee.overtimeRate || regularRate * 1.5;
              
              const dayTotal = dayEntries.reduce((sum: number, entry: any) => sum + (entry.hoursWorked || 0), 0);
              
              let regularPay = 0;
              let overtimePay = 0;
              
              if (dayTotal <= 8) {
                regularPay = dayTotal * regularRate;
              } else {
                regularPay = 8 * regularRate;
                overtimePay = (dayTotal - 8) * overtimeRate;
              }
              
              const dayPay = regularPay + overtimePay;
              totalPayroll += dayPay;
              
              // Track employee payroll
              if (!employeePayroll.has(employeeName)) {
                employeePayroll.set(employeeName, { regular: 0, overtime: 0 });
              }
              const current = employeePayroll.get(employeeName)!;
              current.regular += regularPay;
              current.overtime += overtimePay;
            }
          });
          
          // Calculate total expenses from filtered project costs
          const totalExpenses = filteredProjectCosts.reduce((sum: number, entry: any) => sum + (entry.total || 0), 0);
          
          // Approved expenses are only the approved ones from filtered costs
          const approvedExpenses = filteredProjectCosts
            .filter((entry: any) => entry.status === 'Approved')
            .reduce((sum: number, entry: any) => sum + (entry.total || 0), 0);

          // Update dashboard stats with accurate, filtered data
          setDashboardStats(prevStats => ({
            ...prevStats || {
              totalProjects: 0,
              totalExpenses: 0,
              totalPayroll: 0,
              totalEmployees: 0,
              totalInventoryItems: 0,
              lowStockItems: 0,
              totalHoursWorked: 0,
              approvedExpenses: 0,
              payrollEntries: 0,
              timeEntries: 0
            },
            totalExpenses: totalExpenses,
            totalPayroll: totalPayroll,
            totalEmployees: selectedProject === 'All Projects' ? employeesData.length : new Set(filteredTimeEntries.map((e: any) => e.employeeName)).size,
            payrollEntries: employeePayroll.size,
            timeEntries: filteredTimeEntries.length,
            approvedExpenses: approvedExpenses,
            totalHoursWorked: filteredTimeEntries.reduce((sum: number, entry: any) => sum + (entry.hoursWorked || 0), 0)
          }));
        }
      } catch (error) {
        console.error('Error fetching dashboard stats:', error);
      }
    };

    fetchStats();
  }, [selectedProject, dateRange]);

  // Fetch reports data
  useEffect(() => {
    const fetchReports = async () => {
      try {
        setLoading(true);
        const params = new URLSearchParams({
          project: selectedProject,
          type: reportType,
          date_range: dateRange
        });

        // Fetch reports from backend
        const response = await fetch(`${API_BASE_URL}/api/reports/generate?${params}`);
        if (response.ok) {
          let reportsData = await response.json();
          let reports = reportsData.reports || [];

          // Fetch actual expenses and time entry data to calculate payroll dynamically
          const projectCostsResponse = await fetch(`${API_BASE_URL}/api/project-costs`);
          const employeesResponse = await fetch(`${API_BASE_URL}/api/employees`);
          const timeEntriesResponse = await fetch(`${API_BASE_URL}/api/time-entries`);
          
          if (projectCostsResponse.ok && employeesResponse.ok && timeEntriesResponse.ok) {
            const projectCostsData = await projectCostsResponse.json();
            const employeesData = await employeesResponse.json();
            const timeEntriesData = await timeEntriesResponse.json();

            // Map actual data to reports - ONLY for their specific project
            reports = reports.map((report: Report) => {
              let projectExpenses = 0;
              let projectPayroll = 0;
              
              // Get the report's project name
              const reportProject = report.project;

              // Filter expenses by the report's SPECIFIC project
              if (projectCostsData.success && Array.isArray(projectCostsData.items)) {
                projectExpenses = projectCostsData.items
                  .filter((item: any) => item.project_name === reportProject)
                  .reduce((sum: number, item: any) => sum + (item.total || 0), 0);
              }

              // Calculate payroll for this specific project from time entries
              // Get time entries only for this project
              const projectTimeEntries = timeEntriesData.filter((entry: any) => entry.project === reportProject);
              
              // Group by employee and day
              const entriesByEmployeeDay = new Map<string, any[]>();
              projectTimeEntries.forEach((entry: any) => {
                const key = `${entry.employeeName}_${new Date(entry.timeIn).toDateString()}`;
                if (!entriesByEmployeeDay.has(key)) {
                  entriesByEmployeeDay.set(key, []);
                }
                entriesByEmployeeDay.get(key)!.push(entry);
              });

              // Calculate payroll with regular and overtime for this project
              entriesByEmployeeDay.forEach((dayEntries, key) => {
                const employeeName = key.split('_')[0];
                const employee = employeesData.find((e: any) => e.name === employeeName);
                
                if (employee) {
                  const regularRate = employee.rate || 0;
                  const overtimeRate = employee.overtimeRate || regularRate * 1.5;
                  
                  const dayTotal = dayEntries.reduce((sum: number, entry: any) => sum + (entry.hoursWorked || 0), 0);
                  
                  let regularPay = 0;
                  let overtimePay = 0;
                  
                  if (dayTotal <= 8) {
                    regularPay = dayTotal * regularRate;
                  } else {
                    regularPay = 8 * regularRate;
                    overtimePay = (dayTotal - 8) * overtimeRate;
                  }
                  
                  projectPayroll += (regularPay + overtimePay);
                }
              });

              return {
                ...report,
                expenses: projectExpenses,
                payroll: projectPayroll
              };
            });
          }

          setReports(reports);
        } else {
          throw new Error('Failed to fetch reports');
        }
      } catch (error) {
        console.error('Error fetching reports:', error);
        setErrorMessage('Failed to load reports. Please try again.');
        setShowErrorModal(true);
      } finally {
        setLoading(false);
      }
    };

    fetchReports();
  }, [selectedProject, reportType, dateRange]);

  const handleDownload = async (report: Report) => {
    try {
      setLoading(true);

      // Determine report type based on current filters
      let reportType: ReportType = 'Comprehensive';
      if (reportType === 'Portfolio') reportType = 'Portfolio';
      else if (reportType === 'Costs Only') reportType = 'Costs';
      else if (reportType === 'Inventory Only') reportType = 'Inventory';
      else if (reportType === 'Payroll Only') reportType = 'Payroll';

      // Fetch all necessary project-specific data
      const [projectsRes, costsRes, employeesRes, timeEntriesRes, inventoryRes] = await Promise.all([
        fetch(`${API_BASE_URL}/api/projects`),
        fetch(`${API_BASE_URL}/api/project-costs`),
        fetch(`${API_BASE_URL}/api/employees`),
        fetch(`${API_BASE_URL}/api/time-entries`),
        fetch(`${API_BASE_URL}/api/inventory`)
      ]);

      if (!projectsRes.ok || !costsRes.ok || !employeesRes.ok || !timeEntriesRes.ok || !inventoryRes.ok) {
        throw new Error('Failed to fetch report data');
      }

      const projectsData = await projectsRes.json();
      const costsData = await costsRes.json();
      const employeesData = await employeesRes.json();
      const timeEntriesData = await timeEntriesRes.json();
      const inventoryData = await inventoryRes.json();

      // Find the project for this report
      const project = projectsData.find((p: any) => p.projectName === report.project);
      if (!project) {
        throw new Error(`Project "${report.project}" not found`);
      }

      // Filter costs for this specific project
      const projectCosts = (costsData.items || []).filter((item: any) => item.project_name === report.project);

      // Filter time entries for this specific project
      const projectTimeEntries = (timeEntriesData || []).filter((entry: any) => entry.project === report.project);

      // Filter inventory for this specific project
      const projectInventory = (inventoryData.items || []).filter((item: any) => item.project_name === report.project);

      // Calculate payroll from time entries with employee rates
      const payrollEntries: any[] = [];
      const employeePayrollMap = new Map<string, any>();

      projectTimeEntries.forEach((timeEntry: any) => {
        const employee = employeesData.find((e: any) => e.name === timeEntry.employeeName);
        if (employee) {
          const key = `${timeEntry.employeeName}_${new Date(timeEntry.timeIn).toDateString()}`;
          if (!employeePayrollMap.has(key)) {
            employeePayrollMap.set(key, {
              employeeName: timeEntry.employeeName,
              dateAdded: timeEntry.dateAdded || timeEntry.timeIn,
              rate: employee.rate || 0,
              hoursWorked: timeEntry.hoursWorked || 0,
              totalPay: (timeEntry.hoursWorked || 0) * (employee.rate || 0),
              project: report.project,
              position: employee.position || 'N/A'
            });
          }
        }
      });

      employeePayrollMap.forEach(entry => payrollEntries.push(entry));

      // Calculate totals
      const totalExpenses = projectCosts.reduce((sum: number, cost: any) => sum + (cost.total || 0), 0);
      const totalPayroll = payrollEntries.reduce((sum: number, entry: any) => sum + (entry.totalPay || 0), 0);
      const totalInventoryValue = projectInventory.reduce((sum: number, item: any) => sum + (item.total_amount || 0), 0);
      const totalHours = projectTimeEntries.reduce((sum: number, entry: any) => sum + (entry.hoursWorked || 0), 0);
      const uniqueEmployees = new Set(projectTimeEntries.map((e: any) => e.employeeName)).size;

      // Prepare comprehensive report data
      const reportData = {
        project,
        costs: projectCosts,
        payroll: payrollEntries,
        inventory: projectInventory,
        timeEntries: projectTimeEntries,
        reportType: reportType as ReportType,
        totalStats: {
          totalExpenses,
          totalPayroll,
          totalInventoryValue,
          totalHours,
          employeeCount: uniqueEmployees
        }
      };

      const filename = `${report.project.replace(/\s+/g, '_')}_${reportType}_${new Date().toISOString().split('T')[0]}.pdf`;
      generateComprehensiveProjectPDF(reportData, filename);

      setSuccessMessage(`Downloaded: ${report.name} (${reportType})`);
      setShowSuccessModal(true);
    } catch (error) {
      console.error('Error downloading report:', error);
      setErrorMessage(error instanceof Error ? error.message : 'Failed to download report. Please try again.');
      setShowErrorModal(true);
    } finally {
      setLoading(false);
    }
  };

  const handleExportPDF = () => {
    if (reports.length === 0) {
      setErrorMessage('No reports to export. Please adjust your filters.');
      setShowErrorModal(true);
      return;
    }

    if (!dashboardStats) {
      setErrorMessage('Dashboard statistics not available');
      setShowErrorModal(true);
      return;
    }

    try {
      setLoading(true);
      
      const exportData = {
        reports: filteredReports,
        dashboardStats: dashboardStats,
        filters: {
          project: selectedProject,
          reportType: reportType,
          dateRange: dateRange
        }
      };

      generateReportsAnalyticsPDF(
        exportData,
        `reports-analytics-${new Date().toISOString().split('T')[0]}.pdf`
      );

      setSuccessMessage(`Exported ${filteredReports.length} reports to PDF successfully!`);
      setShowSuccessModal(true);
    } catch (error) {
      console.error('Error exporting PDF:', error);
      setErrorMessage('Failed to export PDF. Please try again.');
      setShowErrorModal(true);
    } finally {
      setLoading(false);
    }
  };

  const handleExportExcel = () => {
    if (reports.length === 0) {
      setErrorMessage('No reports to export. Please adjust your filters.');
      setShowErrorModal(true);
      return;
    }

    try {
      const headers = ['Report Name', 'Type', 'Project', 'Date Created', 'Expenses (P)', 'Payroll (P)'];
      const rows = reports.map(report => [
        report.name,
        report.type,
        report.project,
        report.dateCreated,
        report.expenses.toFixed(2),
        report.payroll.toFixed(2)
      ]);

      const totalExpenses = dashboardStats?.totalExpenses.toFixed(2) || '0.00';
      const totalPayroll = dashboardStats?.totalPayroll.toFixed(2) || '0.00';
      rows.push(['', '', '', 'TOTALS:', totalExpenses, totalPayroll]);

      let csvContent = headers.join(',') + '\n';
      rows.forEach(row => {
        csvContent += row.map(cell => `"${cell}"`).join(',') + '\n';
      });

      const blob = new Blob([csvContent], { type: 'text/csv' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `reports-analytics-${new Date().toISOString().split('T')[0]}.csv`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);

      setSuccessMessage(`Exported ${reports.length} reports to Excel successfully!`);
      setShowSuccessModal(true);
    } catch (error) {
      console.error('Error exporting Excel:', error);
      setErrorMessage('Failed to export Excel');
      setShowErrorModal(true);
    }
  };

  const handleClearFilters = () => {
    setSelectedProject('All Projects');
    setReportType('All Types');
    setDateRange('All Time');
    setSuccessMessage('Filters cleared successfully!');
    setShowSuccessModal(true);
  };

  const filteredReports = useMemo(() => {
    return reports.filter(report =>
      report.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      report.type.toLowerCase().includes(searchQuery.toLowerCase()) ||
      report.project.toLowerCase().includes(searchQuery.toLowerCase())
    );
  }, [reports, searchQuery]);

  return (
    <div className="flex h-screen bg-gray-50 overflow-hidden">
      <Sidebar activePage="reports" />

      <div className="flex-1 ml-[280px] overflow-auto">
        <div className="p-8">
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
            className="mb-8"
          >
            <h1 className="text-3xl font-bold text-gray-900 mb-2">Reports & Analytics</h1>
            <p className="text-gray-600 mb-6">Comprehensive reporting and data analytics dashboard</p>

            <div className="flex items-center justify-between mb-6 flex-wrap gap-4">
              <div className="flex items-center gap-4 flex-wrap">
                <div className="relative">
                  <select
                    value={selectedProject}
                    onChange={(e) => setSelectedProject(e.target.value)}
                    className="appearance-none bg-white border-2 border-gray-300 rounded-lg px-4 py-2.5 pr-10 text-sm text-gray-700 font-medium cursor-pointer hover:border-gray-400 focus:outline-none focus:ring-2 focus:ring-[#FA5426] focus:border-transparent transition-all duration-200 min-w-[180px]"
                  >
                    {availableProjects.map(project => (
                      <option key={project} value={project}>{project}</option>
                    ))}
                  </select>
                  <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500 pointer-events-none" />
                </div>

                <div className="relative">
                  <select
                    value={reportType}
                    onChange={(e) => setReportType(e.target.value)}
                    className="appearance-none bg-white border-2 border-gray-300 rounded-lg px-4 py-2.5 pr-10 text-sm text-gray-700 font-medium cursor-pointer hover:border-gray-400 focus:outline-none focus:ring-2 focus:ring-[#FA5426] focus:border-transparent transition-all duration-200 min-w-[200px]"
                  >
                    <option value="All Types">All Types</option>
                    <option value="Company-Wide Reports">Company-Wide Reports</option>
                    <option value="Expense Reports">Expense Reports</option>
                    <option value="Attendance Reports">Attendance Reports</option>
                    <option value="Payroll & Materials Reports">Payroll & Materials Reports</option>
                    <option value="Inventory Reports">Inventory Reports</option>
                  </select>
                  <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500 pointer-events-none" />
                </div>

                <div className="relative">
                  <select
                    value={dateRange}
                    onChange={(e) => setDateRange(e.target.value)}
                    className="appearance-none bg-white border-2 border-gray-300 rounded-lg px-4 py-2.5 pr-10 text-sm text-gray-700 font-medium cursor-pointer hover:border-gray-400 focus:outline-none focus:ring-2 focus:ring-[#FA5426] focus:border-transparent transition-all duration-200 min-w-[160px]"
                  >
                    <option value="All Time">All Time</option>
                    <option value="Last 7 Days">Last 7 Days</option>
                    <option value="Last 30 Days">Last 30 Days</option>
                    <option value="Last 3 Months">Last 3 Months</option>
                    <option value="This Year">This Year</option>
                  </select>
                  <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500 pointer-events-none" />
                </div>

                <motion.button
                  onClick={handleClearFilters}
                  className="bg-gray-600 hover:bg-gray-700 text-white rounded-lg px-5 py-2.5 font-bold text-sm shadow-md transition-all duration-200"
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                >
                  Clear Filters
                </motion.button>
              </div>

              <div className="flex items-center gap-3 flex-wrap">
                <motion.button
                  onClick={handleExportPDF}
                  className="bg-[#FA5426] hover:bg-[#E94A1F] text-white rounded-lg px-5 py-2.5 font-bold text-sm shadow-md transition-all duration-200 flex items-center gap-2"
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                >
                  <FileText className="w-4 h-4" />
                  Export to PDF
                </motion.button>

                <motion.button
                  onClick={handleExportExcel}
                  className="bg-green-700 hover:bg-green-800 text-white rounded-lg px-5 py-2.5 font-bold text-sm shadow-md transition-all duration-200 flex items-center gap-2"
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                >
                  <BarChart3 className="w-4 h-4" />
                  Export to Excel
                </motion.button>
              </div>
            </div>

            {/* Dashboard Stats Cards */}
            {dashboardStats && (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4 mb-6">
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.4, delay: 0.1 }}
                  className="bg-white rounded-lg border border-gray-200 p-4 shadow-sm hover:shadow-md transition-shadow"
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-xs text-gray-600 mb-1">Total Projects</p>
                      <p className="text-2xl font-bold text-gray-900">{dashboardStats.totalProjects}</p>
                    </div>
                    <BarChart3 className="w-8 h-8 text-[#FA5426] opacity-60" />
                  </div>
                </motion.div>

                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.4, delay: 0.15 }}
                  className="bg-white rounded-lg border border-gray-200 p-4 shadow-sm hover:shadow-md transition-shadow"
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-xs text-gray-600 mb-1">Total Expenses</p>
                      <p className="text-lg font-bold text-gray-900">P{dashboardStats.totalExpenses.toLocaleString('en-PH', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</p>
                    </div>
                    <FileText className="w-8 h-8 text-blue-500 opacity-60" />
                  </div>
                </motion.div>

                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.4, delay: 0.2 }}
                  className="bg-white rounded-lg border border-gray-200 p-4 shadow-sm hover:shadow-md transition-shadow"
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-xs text-gray-600 mb-1">Total Payroll</p>
                      <p className="text-lg font-bold text-gray-900">P{dashboardStats.totalPayroll.toLocaleString('en-PH', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</p>
                    </div>
                    <Users className="w-8 h-8 text-green-500 opacity-60" />
                  </div>
                </motion.div>

                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.4, delay: 0.25 }}
                  className="bg-white rounded-lg border border-gray-200 p-4 shadow-sm hover:shadow-md transition-shadow"
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-xs text-gray-600 mb-1">Employees</p>
                      <p className="text-2xl font-bold text-gray-900">{dashboardStats.totalEmployees}</p>
                    </div>
                    <Users className="w-8 h-8 text-purple-500 opacity-60" />
                  </div>
                </motion.div>

                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.4, delay: 0.3 }}
                  className="bg-white rounded-lg border border-gray-200 p-4 shadow-sm hover:shadow-md transition-shadow"
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-xs text-gray-600 mb-1">Inventory Items</p>
                      <p className="text-2xl font-bold text-gray-900">{dashboardStats.totalInventoryItems}</p>
                      <p className="text-xs text-red-500 mt-1">{dashboardStats.lowStockItems} low stock</p>
                    </div>
                    <Package className="w-8 h-8 text-orange-500 opacity-60" />
                  </div>
                </motion.div>
              </div>
            )}
          </motion.div>

          {/* Reports Table */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.35 }}
            className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden"
          >
            {/* Search Bar */}
            <div className="p-6 border-b border-gray-200 bg-gray-50">
              <div className="relative max-w-md">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                <input
                  type="text"
                  placeholder="Search reports by name, type, or project..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#FA5426] focus:border-transparent transition-all"
                />
              </div>
            </div>

            {/* Table */}
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="bg-blue-50 border-b border-gray-200">
                    <th className="text-left py-4 px-6 text-sm font-bold text-gray-900">Report Name</th>
                    <th className="text-left py-4 px-6 text-sm font-bold text-gray-900">Type</th>
                    <th className="text-left py-4 px-6 text-sm font-bold text-gray-900">Project</th>
                    <th className="text-left py-4 px-6 text-sm font-bold text-gray-900">Date Created</th>
                    <th className="text-right py-4 px-6 text-sm font-bold text-gray-900">Expenses</th>
                    <th className="text-right py-4 px-6 text-sm font-bold text-gray-900">Payroll</th>
                    <th className="text-center py-4 px-6 text-sm font-bold text-gray-900">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {loading ? (
                    <tr>
                      <td colSpan={7} className="py-8 text-center">
                        <div className="flex items-center justify-center gap-2">
                          <Loader className="w-5 h-5 animate-spin text-[#FA5426]" />
                          <p className="text-gray-500 text-sm">Loading reports...</p>
                        </div>
                      </td>
                    </tr>
                  ) : filteredReports.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="py-8 text-center">
                        <p className="text-gray-500 text-sm">
                          {searchQuery 
                            ? 'No reports found matching your search.'
                            : 'No reports found matching the selected filters.'}
                        </p>
                      </td>
                    </tr>
                  ) : (
                    filteredReports.map((report, index) => (
                      <motion.tr
                        key={report.id}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.3, delay: 0.35 + index * 0.05 }}
                        className="border-b border-gray-100 hover:bg-gray-50 transition-colors duration-150"
                      >
                        <td className="py-4 px-6">
                          <span className="text-sm font-medium text-gray-900">{report.name}</span>
                        </td>
                        <td className="py-4 px-6">
                          <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                            {report.type}
                          </span>
                        </td>
                        <td className="py-4 px-6">
                          <span className="text-sm text-gray-700">{report.project}</span>
                        </td>
                        <td className="py-4 px-6">
                          <span className="text-sm text-gray-700">{report.dateCreated}</span>
                        </td>
                        <td className="py-4 px-6 text-right">
                          <span className="text-sm font-semibold text-gray-900">P{report.expenses.toLocaleString('en-PH', { minimumFractionDigits: 2 })}</span>
                        </td>
                        <td className="py-4 px-6 text-right">
                          <span className="text-sm font-semibold text-gray-900">P{report.payroll.toLocaleString('en-PH', { minimumFractionDigits: 2 })}</span>
                        </td>
                        <td className="py-4 px-6 text-center">
                          <motion.button
                            onClick={() => handleDownload(report)}
                            className="text-[#FA5426] hover:text-[#E94A1F] font-semibold text-sm flex items-center justify-center gap-1 transition-colors duration-200 w-full"
                            whileHover={{ scale: 1.05 }}
                            whileTap={{ scale: 0.95 }}
                          >
                            <Download className="w-4 h-4" />
                            Download
                          </motion.button>
                        </td>
                      </motion.tr>
                    ))
                  )}
                </tbody>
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
