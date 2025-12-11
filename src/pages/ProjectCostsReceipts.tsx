import { useState, useMemo, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronDown, CheckCircle } from 'lucide-react';
import Sidebar from '../components/Layout/Sidebar';
import NewProjectModal, { ProjectFormData } from '../components/ProjectCosts/NewProjectModal';
import { generateProjectCostsReport } from '../utils/projectCostsReportPDF';
import { generateProjectCostsExcel } from '../utils/projectCostsExcel';
import { API_BASE_URL } from '../utils/apiConfig';

interface CostEntry {
  _id: string;
  projectName: string;
  date: string;
  type: string;
  category: string;
  quantityHours: string;
  amount: number;
  status: 'Approved' | 'Pending' | 'Rejected';
}

interface RawCostEntry {
  _id: string;
  project_name: string;
  date: string;
  type: string;
  category: string;
  quantity: number;
  unit: string;
  unit_cost: number;
  total: number;
  status: 'Approved' | 'Pending' | 'Rejected';
}

export default function ProjectCostsReceipts() {
  const navigate = useNavigate();
  const [selectProject, setSelectProject] = useState('All Projects');
  const [dataRange, setDataRange] = useState('All Time');
  const [category, setCategory] = useState('All Categories');
  const [showExportDropdown, setShowExportDropdown] = useState(false);
  const [entries, setEntries] = useState<CostEntry[]>([]);
  const [rawEntries, setRawEntries] = useState<RawCostEntry[]>([]); // Store raw database entries
  const [isNewProjectModalOpen, setIsNewProjectModalOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [projects, setProjects] = useState<string[]>([]);
  const [categories, setCategories] = useState<string[]>([]);
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');

  // Fetch projects from Portfolio Management backend
  useEffect(() => {
    const fetchProjects = async () => {
      try {
        const response = await fetch(`${API_BASE_URL}/api/projects`);
        if (!response.ok) {
          throw new Error(`Failed to fetch projects: ${response.status}`);
        }

        const projectsData = await response.json();

        if (Array.isArray(projectsData)) {
          // Extract project names from Portfolio Management
          const projectNames = projectsData.map((project: { projectName: string }) => project.projectName);
          setProjects(['All Projects', ...projectNames]);
        }
      } catch (err) {
        console.error('Error fetching projects from Portfolio Management:', err);
        setProjects(['All Projects']);
      }
    };

    fetchProjects();
  }, []);

  // Fetch project costs from backend
  useEffect(() => {
    const fetchProjectCosts = async () => {
      setIsLoading(true);
      try {
        const response = await fetch(`${API_BASE_URL}/api/project-costs`);
        if (!response.ok) {
          throw new Error(`Failed to fetch project costs: ${response.status}`);
        }

        const data = await response.json();

        if (data.success && Array.isArray(data.items)) {
          // Store raw entries for later use
          setRawEntries(data.items);

          // Transform backend data to match frontend format for display
          const costs: CostEntry[] = data.items.map((item: RawCostEntry) => {
            // Parse date properly
            let formattedDate = item.date;
            try {
              const dateObj = new Date(item.date);
              formattedDate = dateObj.toLocaleDateString('en-US', {
                month: 'short',
                day: 'numeric',
                year: 'numeric'
              });
            } catch {
              console.warn('Error parsing date:', item.date);
            }

            return {
              _id: item._id,
              projectName: item.project_name,
              date: formattedDate,
              type: item.type,
              category: item.category,
              quantityHours: `${item.quantity} ${item.unit}`,
              amount: item.total,
              status: item.status
            };
          });

          setEntries(costs);

          // Extract unique categories from costs
          const uniqueCategories = [...new Set(costs.map(c => c.category))];
          
          setCategories(['All Categories', ...uniqueCategories]);
        }
      } catch (err) {
        console.error('Error fetching project costs:', err);
        // Keep empty array if fetch fails
        setEntries([]);
      } finally {
        setIsLoading(false);
      }
    };

    fetchProjectCosts();
  }, []);

  const filteredEntries = useMemo(() => {
    return entries.filter(entry => {
      const projectMatch = selectProject === 'All Projects' || entry.projectName === selectProject;
      const categoryMatch = category === 'All Categories' || entry.category === category;

      let dateMatch = true;
      if (dataRange !== 'All Time') {
        const entryDate = new Date(entry.date);
        const today = new Date();

        if (dataRange === 'Last 7 Days') {
          const weekAgo = new Date(today.getTime() - 7 * 24 * 60 * 60 * 1000);
          dateMatch = entryDate >= weekAgo;
        } else if (dataRange === 'Last 30 Days') {
          const monthAgo = new Date(today.getTime() - 30 * 24 * 60 * 60 * 1000);
          dateMatch = entryDate >= monthAgo;
        } else if (dataRange === 'Last 3 Months') {
          const threeMonthsAgo = new Date(today.getTime() - 90 * 24 * 60 * 60 * 1000);
          dateMatch = entryDate >= threeMonthsAgo;
        }
      }

      return projectMatch && categoryMatch && dateMatch;
    });
  }, [entries, selectProject, category, dataRange]);

  const totalExpenses = filteredEntries.reduce((sum, entry) => sum + entry.amount, 0);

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
    setIsNewProjectModalOpen(true);
  };

  const handleNewProjectSubmit = async (projectData: ProjectFormData) => {
    try {
      // Calculate total from quantity and unit cost
      const qty = parseFloat(projectData.quantity) || 0;
      const cost = parseFloat(projectData.unitCost) || 0;
      const total = qty * cost;

      const response = await fetch(`${API_BASE_URL}/api/project-costs`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          project_name: projectData.projectNameId,
          date: projectData.date,
          type: projectData.typeOfExpense,
          category: projectData.category,
          quantity: parseFloat(projectData.quantity),
          unit: projectData.unit,
          unit_cost: parseFloat(projectData.unitCost),
          total: total,
          status: 'Pending',
          receipts: projectData.receipts.map(file => ({
            name: file.name,
            size: file.size,
            type: file.type
          }))
        })
      });

      if (!response.ok) {
        throw new Error(`Failed to create project cost: ${response.status}`);
      }

      const data = await response.json();

      if (data.success) {
        // Add new entry to the list
        const newEntry: CostEntry = {
          _id: data.cost_id,
          projectName: projectData.projectNameId,
          date: new Date(projectData.date).toLocaleDateString('en-US', {
            month: 'short',
            day: 'numeric',
            year: 'numeric'
          }),
          type: projectData.typeOfExpense,
          category: projectData.category,
          quantityHours: `${projectData.quantity} ${projectData.unit}`,
          amount: total,
          status: 'Pending'
        };

        setEntries(prev => [newEntry, ...prev]);

        // Update unique projects and categories
        if (!projects.includes(projectData.projectNameId)) {
          setProjects(prev => [...prev, projectData.projectNameId]);
        }
        if (!categories.includes(projectData.category)) {
          setCategories(prev => [...prev, projectData.category]);
        }

        setIsNewProjectModalOpen(false);
      } else {
        throw new Error(data.message || 'Failed to create project cost');
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to create project cost';
      alert(`Error: ${errorMessage}`);
      console.error('Error creating project cost:', err);
    }
  };

  const handleViewSummary = () => {
    navigate('/expense-summary');
  };

  const handleExportPDF = async () => {
    try {
      const dataToExport = {
        filters: { project: selectProject, dateRange: dataRange, category },
        entries: filteredEntries,
        totalExpenses,
        generatedDate: new Date().toISOString()
      };
      
      await generateProjectCostsReport(dataToExport, `Project_Costs_${selectProject}_${new Date().getTime()}.pdf`);
      
      setSuccessMessage('PDF Report exported successfully!');
      setShowSuccessModal(true);
      setShowExportDropdown(false);
      
      setTimeout(() => setShowSuccessModal(false), 3000);
    } catch (error) {
      console.error('Error exporting PDF:', error);
      alert('Failed to export PDF. Please try again.');
    }
  };

  const handleExportExcel = async () => {
    try {
      const dataToExport = {
        filters: { project: selectProject, dateRange: dataRange, category },
        entries: filteredEntries,
        totalExpenses,
        generatedDate: new Date().toISOString()
      };
      
      await generateProjectCostsExcel(dataToExport, `Project_Costs_${selectProject}_${new Date().getTime()}.xlsx`);
      
      setSuccessMessage('Excel Report exported successfully!');
      setShowSuccessModal(true);
      setShowExportDropdown(false);
      
      setTimeout(() => setShowSuccessModal(false), 3000);
    } catch (error) {
      console.error('Error exporting Excel:', error);
      alert('Failed to export Excel. Please try again.');
    }
  };

  const handleRowClick = (entry: CostEntry) => {
    // Find the raw entry with matching ID
    const rawEntry = rawEntries.find(raw => raw._id === entry._id);
    navigate('/expense-review-approval', {
      state: { entry: rawEntry || entry }
    });
  };

  return (
    <div className="flex h-screen bg-gray-50 overflow-hidden">
      <Sidebar activePage="costs" />

      <div className="flex-1 ml-[280px] overflow-auto">
        <div className="p-8">
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
            className="mb-8"
          >
            <h1 className="text-3xl font-bold text-gray-900 mb-6">Project Costs & Receipts</h1>

            <div className="flex items-center justify-between gap-6 mb-6">
              <div className="flex items-center gap-4 flex-1 min-w-0">
                <div className="relative flex-1 min-w-[160px] max-w-xs">
                  <select
                    value={selectProject}
                    onChange={(e) => setSelectProject(e.target.value)}
                    className="w-full appearance-none bg-white border-2 border-gray-300 rounded-lg px-4 py-2.5 pr-10 text-sm text-gray-700 font-medium cursor-pointer hover:border-gray-400 focus:outline-none focus:ring-2 focus:ring-[#FA5426] focus:border-transparent transition-all duration-200"
                  >
                    {projects.map(project => (
                      <option key={project} value={project}>{project}</option>
                    ))}
                  </select>
                  <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500 pointer-events-none" />
                </div>

                <div className="relative flex-1 min-w-[160px] max-w-xs">
                  <select
                    value={dataRange}
                    onChange={(e) => setDataRange(e.target.value)}
                    className="w-full appearance-none bg-white border-2 border-gray-300 rounded-lg px-4 py-2.5 pr-10 text-sm text-gray-700 font-medium cursor-pointer hover:border-gray-400 focus:outline-none focus:ring-2 focus:ring-[#FA5426] focus:border-transparent transition-all duration-200"
                  >
                    <option value="All Time">All Time</option>
                    <option value="Last 7 Days">Last 7 Days</option>
                    <option value="Last 30 Days">Last 30 Days</option>
                    <option value="Last 3 Months">Last 3 Months</option>
                  </select>
                  <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500 pointer-events-none" />
                </div>

                <div className="relative flex-1 min-w-[160px] max-w-xs">
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="w-full appearance-none bg-white border-2 border-gray-300 rounded-lg px-4 py-2.5 pr-10 text-sm text-gray-700 font-medium cursor-pointer hover:border-gray-400 focus:outline-none focus:ring-2 focus:ring-[#FA5426] focus:border-transparent transition-all duration-200"
                  >
                    {categories.map(cat => (
                      <option key={cat} value={cat}>{cat}</option>
                    ))}
                  </select>
                  <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500 pointer-events-none" />
                </div>
              </div>

              <div className="flex items-center gap-4 flex-shrink-0">
                <motion.button
                  onClick={handleNewProject}
                  className="bg-[#FA5426] hover:bg-[#E94A1F] text-white rounded-lg px-5 py-2.5 font-bold text-sm shadow-md transition-all duration-200 flex items-center gap-2 whitespace-nowrap"
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                >
                  <span className="text-lg">+</span>
                  New Project
                </motion.button>

                <motion.button
                  onClick={handleViewSummary}
                  className="bg-[#FA5426] hover:bg-[#E94A1F] text-white rounded-lg px-5 py-2.5 font-bold text-sm shadow-md transition-all duration-200 whitespace-nowrap"
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                >
                  View Summary
                </motion.button>

                <div className="relative">
                  <motion.button
                    onClick={() => setShowExportDropdown(!showExportDropdown)}
                    className="bg-[#FA5426] hover:bg-[#E94A1F] text-white rounded-lg px-5 py-2.5 font-bold text-sm shadow-md transition-all duration-200 whitespace-nowrap"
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
                        className="w-full text-left px-4 py-3 text-sm text-gray-700 hover:bg-red-50 hover:text-red-700 transition-all duration-200 font-medium flex items-center gap-2 border-l-4 border-l-transparent hover:border-l-red-500"
                      >
                        <span className="text-red-600 font-bold">●</span>
                        PDF
                      </button>
                      <button
                        onClick={handleExportExcel}
                        className="w-full text-left px-4 py-3 text-sm text-gray-700 hover:bg-green-50 hover:text-green-700 transition-all duration-200 font-medium flex items-center gap-2 border-l-4 border-l-transparent hover:border-l-green-500"
                      >
                        <span className="text-green-600 font-bold">●</span>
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
                  {isLoading ? (
                    <tr>
                      <td colSpan={7} className="py-8 text-center">
                        <div className="flex items-center justify-center gap-2">
                          <div className="animate-spin h-4 w-4 border-2 border-[#FA5426] border-t-transparent rounded-full"></div>
                          <span className="text-sm text-gray-600">Loading project costs...</span>
                        </div>
                      </td>
                    </tr>
                  ) : filteredEntries.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="py-8 text-center">
                        <p className="text-gray-500 text-sm">No entries found matching the selected filters.</p>
                      </td>
                    </tr>
                  ) : (
                    filteredEntries.map((entry, index) => (
                      <motion.tr
                        key={entry._id}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.3, delay: 0.2 + index * 0.05 }}
                        onClick={() => handleRowClick(entry)}
                        className="border-b border-gray-100 hover:bg-gray-50 transition-colors duration-150 cursor-pointer"
                      >
                        <td className="py-4 px-6">
                          <span className="text-sm text-gray-900 hover:text-[#FA5426] transition-colors">{entry.projectName}</span>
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
                    ))
                  )}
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

      <NewProjectModal
        isOpen={isNewProjectModalOpen}
        onClose={() => setIsNewProjectModalOpen(false)}
        onSubmit={handleNewProjectSubmit}
        projects={projects}
      />

      {/* Success Modal */}
      <AnimatePresence>
        {showSuccessModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 bg-black/50 flex items-center justify-center z-50"
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              transition={{ duration: 0.3, type: 'spring', stiffness: 200 }}
              className="bg-white rounded-2xl shadow-2xl p-8 max-w-md w-full mx-4"
            >
              <div className="flex flex-col items-center justify-center">
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ delay: 0.1, type: 'spring', stiffness: 200 }}
                  className="mb-4"
                >
                  <CheckCircle className="w-16 h-16 text-green-500" strokeWidth={1.5} />
                </motion.div>

                <h3 className="text-2xl font-bold text-gray-900 mb-2 text-center">
                  Export Successful!
                </h3>

                <p className="text-gray-600 text-center mb-6">
                  {successMessage}
                </p>

                <div className="text-sm text-gray-500 text-center">
                  <p>Your file has been downloaded successfully.</p>
                  <p className="mt-1">Check your downloads folder.</p>
                </div>

                <motion.button
                  onClick={() => setShowSuccessModal(false)}
                  className="mt-6 w-full bg-green-500 hover:bg-green-600 text-white font-bold py-2.5 px-4 rounded-lg transition-all duration-200"
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                >
                  Got It
                </motion.button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
