import { useState, useMemo } from 'react';
import { motion } from 'framer-motion';
import { ChevronDown, Download } from 'lucide-react';
import Sidebar from '../../components/Layout/Sidebar';
import SuccessModal from '../../components/SuccessModal';

interface Report {
  id: string;
  name: string;
  type: string;
  dateCreated: string;
  project: string;
  expenses: number;
  payroll: number;
}

const mockReports: Report[] = [
  {
    id: '1',
    name: 'Company-Wide Reports-Building1',
    type: 'Company-Wide Reports',
    dateCreated: '08/20/2024',
    project: 'Building1',
    expenses: 125000,
    payroll: 35000
  },
  {
    id: '2',
    name: 'Expense Reports-House1',
    type: 'Expense Reports',
    dateCreated: '06/20/2024',
    project: 'House1',
    expenses: 85000,
    payroll: 22000
  },
  {
    id: '3',
    name: 'Attendance Reports-House1',
    type: 'Attendance Reports',
    dateCreated: '05/20/2024',
    project: 'House1',
    expenses: 45000,
    payroll: 18000
  },
  {
    id: '4',
    name: 'Payroll & Materials Reports-Building1',
    type: 'Payroll & Materials Reports',
    dateCreated: '03/20/2024',
    project: 'Building1',
    expenses: 95000,
    payroll: 28000
  },
  {
    id: '5',
    name: 'Company-Wide Reports-Condominium 1',
    type: 'Company-Wide Reports',
    dateCreated: '01/15/2025',
    project: 'Condominium 1',
    expenses: 150000,
    payroll: 45000
  },
  {
    id: '6',
    name: 'Expense Reports-Building1',
    type: 'Expense Reports',
    dateCreated: '12/10/2024',
    project: 'Building1',
    expenses: 78000,
    payroll: 25000
  },
  {
    id: '7',
    name: 'Payroll & Materials Reports-House1',
    type: 'Payroll & Materials Reports',
    dateCreated: '11/05/2024',
    project: 'House1',
    expenses: 62000,
    payroll: 19000
  },
  {
    id: '8',
    name: 'Attendance Reports-Condominium 1',
    type: 'Attendance Reports',
    dateCreated: '10/22/2024',
    project: 'Condominium 1',
    expenses: 55000,
    payroll: 16000
  }
];

export default function ReportsAnalytics() {
  const [selectedProject, setSelectedProject] = useState('All Projects');
  const [reportType, setReportType] = useState('All Types');
  const [dateRange, setDateRange] = useState('All Time');
  const [reports] = useState<Report[]>(mockReports);
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');

  const filteredReports = useMemo(() => {
    return reports.filter(report => {
      const projectMatch = selectedProject === 'All Projects' || report.project === selectedProject;
      const typeMatch = reportType === 'All Types' || report.type === reportType;

      let dateMatch = true;
      if (dateRange !== 'All Time') {
        const reportDate = new Date(report.dateCreated);
        const today = new Date();

        if (dateRange === 'Last 7 Days') {
          const weekAgo = new Date(today.getTime() - 7 * 24 * 60 * 60 * 1000);
          dateMatch = reportDate >= weekAgo;
        } else if (dateRange === 'Last 30 Days') {
          const monthAgo = new Date(today.getTime() - 30 * 24 * 60 * 60 * 1000);
          dateMatch = reportDate >= monthAgo;
        } else if (dateRange === 'Last 3 Months') {
          const threeMonthsAgo = new Date(today.getTime() - 90 * 24 * 60 * 60 * 1000);
          dateMatch = reportDate >= threeMonthsAgo;
        } else if (dateRange === 'This Year') {
          dateMatch = reportDate.getFullYear() === today.getFullYear();
        }
      }

      return projectMatch && typeMatch && dateMatch;
    });
  }, [reports, selectedProject, reportType, dateRange]);

  const uniqueProjects = useMemo(() => {
    const projects = new Set(reports.map(r => r.project));
    return Array.from(projects);
  }, [reports]);

  const totalProjects = uniqueProjects.length;
  const totalExpenses = useMemo(() => {
    return filteredReports.reduce((sum, report) => sum + report.expenses, 0);
  }, [filteredReports]);

  const totalPayroll = useMemo(() => {
    return filteredReports.reduce((sum, report) => sum + report.payroll, 0);
  }, [filteredReports]);

  const handleDownload = (report: Report) => {
    const reportContent = `${report.name}\n${'='.repeat(50)}\n\nType: ${report.type}\nProject: ${report.project}\nDate Created: ${report.dateCreated}\nExpenses: ₱${report.expenses.toLocaleString('en-PH', { minimumFractionDigits: 2 })}\nPayroll: ₱${report.payroll.toLocaleString('en-PH', { minimumFractionDigits: 2 })}\n\nGenerated: ${new Date().toLocaleString()}`;

    const blob = new Blob([reportContent], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${report.name.replace(/\s+/g, '_')}_${new Date().toISOString().split('T')[0]}.txt`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);

    setSuccessMessage(`Downloaded: ${report.name}`);
    setShowSuccessModal(true);
  };

  const handleExportPDF = () => {
    if (filteredReports.length === 0) {
      setSuccessMessage('No reports to export. Please adjust your filters.');
      setShowSuccessModal(true);
      return;
    }

    const content = filteredReports.map(report =>
      `${report.name} | ${report.type} | ${report.project} | ${report.dateCreated} | Expenses: ₱${report.expenses.toLocaleString('en-PH', { minimumFractionDigits: 2 })} | Payroll: ₱${report.payroll.toLocaleString('en-PH', { minimumFractionDigits: 2 })}`
    ).join('\n');

    const fullContent = `REPORTS & ANALYTICS\n${'='.repeat(100)}\n\nFilters Applied:\n- Project: ${selectedProject}\n- Report Type: ${reportType}\n- Date Range: ${dateRange}\n\n${'='.repeat(100)}\n\n${content}\n\n${'='.repeat(100)}\n\nSummary:\nTotal Reports: ${filteredReports.length}\nTotal Projects: ${totalProjects}\nTotal Expenses: ₱${totalExpenses.toLocaleString('en-PH', { minimumFractionDigits: 2 })}\nTotal Payroll: ₱${totalPayroll.toLocaleString('en-PH', { minimumFractionDigits: 2 })}\n\nGenerated: ${new Date().toLocaleString()}`;

    const blob = new Blob([fullContent], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `reports-analytics-${new Date().toISOString().split('T')[0]}.txt`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);

    setSuccessMessage(`Exported ${filteredReports.length} reports to PDF successfully!`);
    setShowSuccessModal(true);
  };

  const handleExportExcel = () => {
    if (filteredReports.length === 0) {
      setSuccessMessage('No reports to export. Please adjust your filters.');
      setShowSuccessModal(true);
      return;
    }

    const headers = ['Report Name', 'Type', 'Project', 'Date Created', 'Expenses (₱)', 'Payroll (₱)'];
    const rows = filteredReports.map(report => [
      report.name,
      report.type,
      report.project,
      report.dateCreated,
      report.expenses.toFixed(2),
      report.payroll.toFixed(2)
    ]);

    rows.push(['', '', '', 'TOTALS:', totalExpenses.toFixed(2), totalPayroll.toFixed(2)]);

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

    setSuccessMessage(`Exported ${filteredReports.length} reports to Excel successfully!`);
    setShowSuccessModal(true);
  };

  const handleClearFilters = () => {
    setSelectedProject('All Projects');
    setReportType('All Types');
    setDateRange('All Time');
    setSuccessMessage('Filters cleared successfully!');
    setShowSuccessModal(true);
  };

  return (
    <div className="flex h-screen bg-gray-50 overflow-hidden">
      <Sidebar activePage="reports" />

      <div className="flex-1 ml-[230px] overflow-auto">
        <div className="p-8">
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
            className="mb-8"
          >
            <h1 className="text-3xl font-bold text-gray-900 mb-6">Reports & Analytics</h1>

            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-4">
                <div className="relative">
                  <select
                    value={selectedProject}
                    onChange={(e) => setSelectedProject(e.target.value)}
                    className="appearance-none bg-white border-2 border-gray-300 rounded-lg px-4 py-2.5 pr-10 text-sm text-gray-700 font-medium cursor-pointer hover:border-gray-400 focus:outline-none focus:ring-2 focus:ring-[#FA5426] focus:border-transparent transition-all duration-200 min-w-[180px]"
                  >
                    <option value="All Projects">All Projects</option>
                    {uniqueProjects.map(project => (
                      <option key={project} value={project}>{project}</option>
                    ))}
                  </select>
                  <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500 pointer-events-none" />
                </div>

                <div className="relative">
                  <select
                    value={reportType}
                    onChange={(e) => setReportType(e.target.value)}
                    className="appearance-none bg-white border-2 border-gray-300 rounded-lg px-4 py-2.5 pr-10 text-sm text-gray-700 font-medium cursor-pointer hover:border-gray-400 focus:outline-none focus:ring-2 focus:ring-[#FA5426] focus:border-transparent transition-all duration-200 min-w-[180px]"
                  >
                    <option value="All Types">All Types</option>
                    <option value="Company-Wide Reports">Company-Wide Reports</option>
                    <option value="Expense Reports">Expense Reports</option>
                    <option value="Attendance Reports">Attendance Reports</option>
                    <option value="Payroll & Materials Reports">Payroll & Materials Reports</option>
                  </select>
                  <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500 pointer-events-none" />
                </div>

                <div className="relative">
                  <select
                    value={dateRange}
                    onChange={(e) => setDateRange(e.target.value)}
                    className="appearance-none bg-white border-2 border-gray-300 rounded-lg px-4 py-2.5 pr-10 text-sm text-gray-700 font-medium cursor-pointer hover:border-gray-400 focus:outline-none focus:ring-2 focus:ring-[#FA5426] focus:border-transparent transition-all duration-200 min-w-[180px]"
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

            <div className="grid grid-cols-3 gap-6 mb-6">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, delay: 0.1 }}
                className="bg-white rounded-lg border border-gray-200 p-6 shadow-sm"
              >
                <p className="text-sm text-gray-600 mb-2">Total Projects</p>
                <p className="text-4xl font-bold text-gray-900">{totalProjects}</p>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, delay: 0.15 }}
                className="bg-white rounded-lg border border-gray-200 p-6 shadow-sm"
              >
                <p className="text-sm text-gray-600 mb-2">Total Expenses</p>
                <p className="text-4xl font-bold text-gray-900">₱{totalExpenses.toLocaleString('en-PH', { minimumFractionDigits: 2 })}</p>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, delay: 0.2 }}
                className="bg-white rounded-lg border border-gray-200 p-6 shadow-sm"
              >
                <p className="text-sm text-gray-600 mb-2">Total Payroll</p>
                <p className="text-4xl font-bold text-gray-900">₱{totalPayroll.toLocaleString('en-PH', { minimumFractionDigits: 2 })}</p>
              </motion.div>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.25 }}
            className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden"
          >
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="bg-blue-50 border-b border-gray-200">
                    <th className="text-left py-4 px-6 text-sm font-bold text-gray-900">
                      Report Name
                    </th>
                    <th className="text-left py-4 px-6 text-sm font-bold text-gray-900">
                      Type
                    </th>
                    <th className="text-left py-4 px-6 text-sm font-bold text-gray-900">
                      Date Created
                    </th>
                    <th className="text-left py-4 px-6 text-sm font-bold text-gray-900">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {filteredReports.length === 0 ? (
                    <tr>
                      <td colSpan={4} className="py-8 text-center">
                        <p className="text-gray-500 text-sm">No reports found matching the selected filters.</p>
                      </td>
                    </tr>
                  ) : (
                    filteredReports.map((report, index) => (
                      <motion.tr
                        key={report.id}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.3, delay: 0.3 + index * 0.05 }}
                        className="border-b border-gray-100 hover:bg-gray-50 transition-colors duration-150"
                      >
                        <td className="py-4 px-6">
                          <span className="text-sm text-gray-900">{report.name}</span>
                        </td>
                        <td className="py-4 px-6">
                          <span className="text-sm text-gray-900">{report.type}</span>
                        </td>
                        <td className="py-4 px-6">
                          <span className="text-sm text-gray-900">{report.dateCreated}</span>
                        </td>
                        <td className="py-4 px-6">
                          <motion.button
                            onClick={() => handleDownload(report)}
                            className="text-[#FA5426] hover:text-[#E94A1F] font-semibold text-sm flex items-center gap-2 transition-colors duration-200"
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
    </div>
  );
}
