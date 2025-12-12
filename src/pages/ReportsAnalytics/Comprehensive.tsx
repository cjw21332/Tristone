import { useState, useEffect, useMemo } from 'react';
import { motion } from 'framer-motion';
import {
  ChevronDown,
  FileText,
  Users,
  Package,
  DollarSign,
  Calendar,
  Loader,
  Search,
  Filter
} from 'lucide-react';
import Sidebar from '../../components/Layout/Sidebar';
import SuccessModal from '../../components/SuccessModal';
import ErrorModal from '../../components/ErrorModal';
import { generateComprehensiveReport } from '../../utils/comprehensiveReportPDF';
import { API_BASE_URL } from '../../utils/apiConfig';

interface Project {
  _id: string;
  projectName: string;
  location: string;
  client: string;
  startDate: string;
  endDate: string;
  description: string;
  status: string;
  category?: string;
  progress_entries?: Record<string, unknown>[];
}

interface CostEntry {
  _id: string;
  project_name: string;
  date: string;
  type: string;
  category: string;
  quantity: number;
  unit: string;
  unit_cost: number;
  total: number;
  status: string;
}

interface PayrollEntry {
  _id: string;
  employeeName: string;
  dateAdded: string;
  rate: number;
  hoursWorked: number;
  totalPay: number;
  project?: string;
}

interface InventoryItem {
  _id: string;
  item_code: string;
  item_description: string;
  category: string;
  quantity_on_hand: number;
  unit_cost: number;
  total_amount: number;
  project_name?: string;
}

interface TimeEntry {
  _id: string;
  employeeName: string;
  dateAdded: string;
  timeIn: string;
  timeOut: string;
  hoursWorked: number;
  project?: string;
}

interface ReportStats {
  totalExpenses: number;
  totalPayroll: number;
  totalInventoryValue: number;
  totalHours: number;
  projectCount: number;
  costCount: number;
  employeeCount: number;
  itemCount: number;
}

export default function ComprehensiveReports() {
  const [selectedProject, setSelectedProject] = useState('All Projects');
  const [dateRange, setDateRange] = useState('All Time');
  const [reportType, setReportType] = useState('Comprehensive');
  const [searchQuery, setSearchQuery] = useState('');

  // Data states
  const [projects, setProjects] = useState<Project[]>([]);
  const [costs, setCosts] = useState<CostEntry[]>([]);
  const [payroll, setPayroll] = useState<PayrollEntry[]>([]);
  const [inventory, setInventory] = useState<InventoryItem[]>([]);
  const [timeEntries, setTimeEntries] = useState<TimeEntry[]>([]);
  const [employees, setEmployees] = useState<any[]>([]);
  const [reportStats, setReportStats] = useState<ReportStats | null>(null);
  const [availableProjects, setAvailableProjects] = useState<string[]>(['All Projects']);

  // UI states
  const [loading, setLoading] = useState(false);
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [showErrorModal, setShowErrorModal] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');
  const [errorMessage, setErrorMessage] = useState('');

  // Fetch data
  useEffect(() => {
    const fetchAllData = async () => {
      try {
        setLoading(true);

        // Fetch projects
        const projectsRes = await fetch(`${API_BASE_URL}/api/projects`);
        if (projectsRes.ok) {
          const projectsData = await projectsRes.json();
          setProjects(projectsData);
          const projectNames = projectsData.map((p: Project) => p.projectName);
          setAvailableProjects(['All Projects', ...projectNames]);
        }

        // Fetch project costs
        const costsRes = await fetch(`${API_BASE_URL}/api/project-costs`);
        if (costsRes.ok) {
          const costsData = await costsRes.json();
          setCosts(costsData.items || []);
        }

        // Don't fetch payroll from /api/payroll - we'll calculate from employees and time entries
        
        // Fetch employees for payroll calculation
        const employeesRes = await fetch(`${API_BASE_URL}/api/employees`);
        if (employeesRes.ok) {
          const employeesData = await employeesRes.json();
          setEmployees(employeesData);
        }

        // Fetch inventory
        const inventoryRes = await fetch(`${API_BASE_URL}/api/inventory`);
        if (inventoryRes.ok) {
          const inventoryData = await inventoryRes.json();
          setInventory(inventoryData.items || []);
        }

        // Fetch time entries
        const timeRes = await fetch(`${API_BASE_URL}/api/time-entries`);
        if (timeRes.ok) {
          const timeData = await timeRes.json();
          setTimeEntries(timeData);
        }
      } catch (error) {
        console.error('Error fetching data:', error);
        setErrorMessage('Failed to load data. Please check your connection.');
        setShowErrorModal(true);
      } finally {
        setLoading(false);
      }
    };

    fetchAllData();
  }, []);

  // Calculate statistics
  useEffect(() => {
    const filteredCosts = selectedProject !== 'All Projects'
      ? costs.filter(c => c.project_name === selectedProject)
      : costs;
    
    // Filter time entries by project
    const filteredTimeEntries = selectedProject !== 'All Projects'
      ? timeEntries.filter(t => t.project === selectedProject)
      : timeEntries;
    
    const filteredProjects = selectedProject !== 'All Projects'
      ? projects.filter(p => p.projectName === selectedProject)
      : projects;

    // Calculate total payroll from time entries and employee rates
    const entriesByEmployeeDay = new Map<string, any[]>();
    filteredTimeEntries.forEach((entry: any) => {
      const key = `${entry.employeeName}_${new Date(entry.timeIn).toDateString()}`;
      if (!entriesByEmployeeDay.has(key)) {
        entriesByEmployeeDay.set(key, []);
      }
      entriesByEmployeeDay.get(key)!.push(entry);
    });

    let totalPayroll = 0;
    const employeePayroll = new Map<string, boolean>();

    entriesByEmployeeDay.forEach((dayEntries, key) => {
      const employeeName = key.split('_')[0];
      const employee = employees.find((e: any) => e.name === employeeName);
      
      if (employee) {
        employeePayroll.set(employeeName, true);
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
      }
    });

    const totalExpenses = filteredCosts.reduce((sum, cost) => sum + cost.total, 0);
    const totalInventoryValue = inventory.reduce((sum, item) => sum + item.total_amount, 0);
    const totalHours = filteredTimeEntries.reduce((sum, entry) => {
      try {
        const timeIn = new Date(entry.timeIn).getTime();
        const timeOut = new Date(entry.timeOut).getTime();
        return sum + (timeOut - timeIn) / (1000 * 60 * 60); // Convert to hours
      } catch {
        return sum;
      }
    }, 0);

    setReportStats({
      totalExpenses,
      totalPayroll,
      totalInventoryValue,
      totalHours: Math.round(totalHours * 100) / 100,
      projectCount: filteredProjects.length,
      costCount: filteredCosts.length,
      employeeCount: employeePayroll.size,
      itemCount: inventory.length
    });
  }, [costs, employees, projects, inventory, timeEntries, selectedProject]);

  // Handle report generation
  const handleGenerateReport = async () => {
    try {
      setLoading(true);

      interface ReportData {
        projects: Project[];
        costs: CostEntry[];
        payroll: PayrollEntry[];
        inventory: InventoryItem[];
        timeEntries: TimeEntry[];
        filters: {
          project: string;
          reportType: string;
          dateRange: string;
        };
        generatedDate: string;
        totalStats?: {
          totalExpenses: number;
          totalPayroll: number;
          totalInventoryValue: number;
          totalHours: number;
        };
      }

      const reportData: ReportData = {
        projects: selectedProject === 'All Projects' ? projects : projects.filter(p => p.projectName === selectedProject),
        costs: selectedProject === 'All Projects' ? costs : costs.filter(c => c.project_name === selectedProject),
        payroll: payroll.length > 0 ? payroll : [], // Keep payroll array even if empty for backward compatibility
        inventory,
        timeEntries,
        filters: {
          project: selectedProject,
          reportType: reportType,
          dateRange: dateRange
        },
        generatedDate: new Date().toISOString(),
        totalStats: reportStats || {
          totalExpenses: 0,
          totalPayroll: 0,
          totalInventoryValue: 0,
          totalHours: 0
        }
      };

      const filename = `Comprehensive-Report-${selectedProject === 'All Projects' ? 'All' : selectedProject.replace(/\s+/g, '_')}-${new Date().toISOString().split('T')[0]}.pdf`;

      generateComprehensiveReport(reportData, filename);

      setSuccessMessage(`Report generated successfully: ${filename}`);
      setShowSuccessModal(true);
    } catch (error) {
      console.error('Error generating report:', error);
      setErrorMessage(error instanceof Error ? error.message : 'Failed to generate report');
      setShowErrorModal(true);
    } finally {
      setLoading(false);
    }
  };

  // Filter projects by search
  const filteredProjects = useMemo(() => {
    return projects.filter(
      project =>
        project.projectName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        project.client.toLowerCase().includes(searchQuery.toLowerCase()) ||
        project.location.toLowerCase().includes(searchQuery.toLowerCase())
    );
  }, [projects, searchQuery]);

  return (
    <div className="flex h-screen bg-gray-50 overflow-hidden">
      <Sidebar activePage="reports" />

      <div className="flex-1 ml-[280px] overflow-auto">
        <div className="p-8">
          {/* Header */}
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
            className="mb-8"
          >
            <h1 className="text-3xl font-bold text-gray-900 mb-2">Comprehensive Reports</h1>
            <p className="text-gray-600 mb-6">Professional, client-ready reports from all system modules</p>

            {/* Filter Controls */}
            <div className="bg-white rounded-lg border border-gray-200 p-6 shadow-sm mb-6">
              <div className="flex items-center gap-2 mb-4">
                <Filter className="w-5 h-5 text-gray-600" />
                <h2 className="text-sm font-bold text-gray-900">Report Parameters</h2>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
                {/* Project Filter */}
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-2">
                    Project
                  </label>
                  <div className="relative">
                    <select
                      value={selectedProject}
                      onChange={(e) => setSelectedProject(e.target.value)}
                      className="w-full appearance-none bg-white border-2 border-gray-300 rounded-lg px-4 py-2.5 pr-10 text-sm text-gray-700 font-medium cursor-pointer hover:border-gray-400 focus:outline-none focus:ring-2 focus:ring-[#FA5426] focus:border-transparent transition-all duration-200"
                    >
                      {availableProjects.map(project => (
                        <option key={project} value={project}>
                          {project}
                        </option>
                      ))}
                    </select>
                    <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500 pointer-events-none" />
                  </div>
                </div>

                {/* Report Type Filter */}
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-2">
                    Report Type
                  </label>
                  <div className="relative">
                    <select
                      value={reportType}
                      onChange={(e) => setReportType(e.target.value)}
                      className="w-full appearance-none bg-white border-2 border-gray-300 rounded-lg px-4 py-2.5 pr-10 text-sm text-gray-700 font-medium cursor-pointer hover:border-gray-400 focus:outline-none focus:ring-2 focus:ring-[#FA5426] focus:border-transparent transition-all duration-200"
                    >
                      <option value="Comprehensive">Comprehensive</option>
                      <option value="Projects Only">Projects Only</option>
                      <option value="Costs Only">Costs & Expenses Only</option>
                      <option value="Payroll Only">Payroll Only</option>
                      <option value="Inventory Only">Inventory Only</option>
                    </select>
                    <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500 pointer-events-none" />
                  </div>
                </div>

                {/* Date Range Filter */}
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-2">
                    Date Range
                  </label>
                  <div className="relative">
                    <select
                      value={dateRange}
                      onChange={(e) => setDateRange(e.target.value)}
                      className="w-full appearance-none bg-white border-2 border-gray-300 rounded-lg px-4 py-2.5 pr-10 text-sm text-gray-700 font-medium cursor-pointer hover:border-gray-400 focus:outline-none focus:ring-2 focus:ring-[#FA5426] focus:border-transparent transition-all duration-200"
                    >
                      <option value="All Time">All Time</option>
                      <option value="Last 7 Days">Last 7 Days</option>
                      <option value="Last 30 Days">Last 30 Days</option>
                      <option value="Last 3 Months">Last 3 Months</option>
                      <option value="This Year">This Year</option>
                    </select>
                    <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500 pointer-events-none" />
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex items-center gap-3 flex-wrap">
                <motion.button
                  onClick={handleGenerateReport}
                  disabled={loading}
                  className="bg-[#FA5426] hover:bg-[#E94A1F] disabled:bg-gray-400 text-white rounded-lg px-6 py-2.5 font-bold text-sm shadow-md transition-all duration-200 flex items-center gap-2"
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                >
                  {loading ? (
                    <>
                      <Loader className="w-4 h-4 animate-spin" />
                      Generating...
                    </>
                  ) : (
                    <>
                      <FileText className="w-4 h-4" />
                      Generate PDF Report
                    </>
                  )}
                </motion.button>

                <p className="text-xs text-gray-600">
                  Click to generate a professional PDF report with all selected data
                </p>
              </div>
            </div>
          </motion.div>

          {/* Dashboard Stats */}
          {reportStats && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4 }}
              className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8"
            >
              <motion.div
                className="bg-white rounded-lg border border-gray-200 p-4 shadow-sm"
                whileHover={{ scale: 1.02 }}
              >
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs text-gray-600 mb-1">Total Expenses</p>
                    <p className="text-2xl font-bold text-gray-900">
                      ₱{reportStats.totalExpenses.toLocaleString('en-PH', { minimumFractionDigits: 2 })}
                    </p>
                  </div>
                  <DollarSign className="w-8 h-8 text-blue-500 opacity-60" />
                </div>
              </motion.div>

              <motion.div
                className="bg-white rounded-lg border border-gray-200 p-4 shadow-sm"
                whileHover={{ scale: 1.02 }}
              >
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs text-gray-600 mb-1">Total Payroll</p>
                    <p className="text-2xl font-bold text-gray-900">
                      ₱{reportStats.totalPayroll.toLocaleString('en-PH', { minimumFractionDigits: 2 })}
                    </p>
                  </div>
                  <Users className="w-8 h-8 text-green-500 opacity-60" />
                </div>
              </motion.div>

              <motion.div
                className="bg-white rounded-lg border border-gray-200 p-4 shadow-sm"
                whileHover={{ scale: 1.02 }}
              >
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs text-gray-600 mb-1">Inventory Value</p>
                    <p className="text-2xl font-bold text-gray-900">
                      ₱{reportStats.totalInventoryValue.toLocaleString('en-PH', { minimumFractionDigits: 2 })}
                    </p>
                  </div>
                  <Package className="w-8 h-8 text-orange-500 opacity-60" />
                </div>
              </motion.div>

              <motion.div
                className="bg-white rounded-lg border border-gray-200 p-4 shadow-sm"
                whileHover={{ scale: 1.02 }}
              >
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs text-gray-600 mb-1">Total Hours</p>
                    <p className="text-2xl font-bold text-gray-900">{reportStats.totalHours}</p>
                  </div>
                  <Calendar className="w-8 h-8 text-purple-500 opacity-60" />
                </div>
              </motion.div>
            </motion.div>
          )}

          {/* Projects Preview */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.1 }}
            className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden"
          >
            <div className="p-6 border-b border-gray-200 bg-gray-50">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-bold text-gray-900">Projects in Report</h2>
                <span className="text-sm text-gray-600">
                  {selectedProject === 'All Projects' ? `${projects.length} projects` : '1 project'}
                </span>
              </div>

              <div className="relative max-w-md">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                <input
                  type="text"
                  placeholder="Search projects..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#FA5426] focus:border-transparent transition-all"
                />
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="bg-blue-50 border-b border-gray-200">
                    <th className="text-left py-4 px-6 text-sm font-bold text-gray-900">
                      Project Name
                    </th>
                    <th className="text-left py-4 px-6 text-sm font-bold text-gray-900">Client</th>
                    <th className="text-left py-4 px-6 text-sm font-bold text-gray-900">Location</th>
                    <th className="text-left py-4 px-6 text-sm font-bold text-gray-900">Status</th>
                    <th className="text-left py-4 px-6 text-sm font-bold text-gray-900">Category</th>
                    <th className="text-left py-4 px-6 text-sm font-bold text-gray-900">Start Date</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredProjects.map((project, index) => (
                    <motion.tr
                      key={project._id}
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      transition={{ delay: index * 0.05 }}
                      className="border-b border-gray-100 hover:bg-gray-50 transition-colors"
                    >
                      <td className="py-4 px-6">
                        <span className="text-sm font-medium text-gray-900">
                          {project.projectName}
                        </span>
                      </td>
                      <td className="py-4 px-6">
                        <span className="text-sm text-gray-700">{project.client || 'N/A'}</span>
                      </td>
                      <td className="py-4 px-6">
                        <span className="text-sm text-gray-700">{project.location || 'N/A'}</span>
                      </td>
                      <td className="py-4 px-6">
                        <span
                          className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-medium ${
                            project.status === 'Completed'
                              ? 'bg-green-100 text-green-800'
                              : project.status === 'On Hold'
                              ? 'bg-yellow-100 text-yellow-800'
                              : 'bg-blue-100 text-blue-800'
                          }`}
                        >
                          {project.status}
                        </span>
                      </td>
                      <td className="py-4 px-6">
                        <span className="text-sm text-gray-700">{project.category || 'N/A'}</span>
                      </td>
                      <td className="py-4 px-6">
                        <span className="text-sm text-gray-700">
                          {new Date(project.startDate).toLocaleDateString()}
                        </span>
                      </td>
                    </motion.tr>
                  ))}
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
