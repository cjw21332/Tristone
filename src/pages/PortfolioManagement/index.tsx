import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, MoreVertical, ChevronDown, Edit, Trash2 } from 'lucide-react';
import Sidebar from '../../components/Layout/Sidebar';
import AddProjectModal, { ProjectData } from '../../components/PortfolioManagement/AddProjectModal';
import { API_BASE_URL } from '../../utils/apiConfig';

interface Project {
  id: string;
  name: string;
  location: string;
  status: 'Ongoing' | 'Completed' | 'On Hold';
  client: string;
  startDate: string;
  endDate: string;
  description?: string;
}

const initialProjects: Project[] = [
  {
    id: '1',
    name: 'Building 1',
    location: 'Location',
    status: 'Ongoing',
    client: 'Client',
    startDate: 'Start Date',
    endDate: 'End Date'
  },
  {
    id: '2',
    name: 'House 1',
    location: 'Location',
    status: 'Completed',
    client: 'Client',
    startDate: 'Start Date',
    endDate: 'End Date'
  },
  {
    id: '3',
    name: 'House 2',
    location: 'Location',
    status: 'On Hold',
    client: 'Client',
    startDate: 'Start Date',
    endDate: 'End Date'
  }
];

export default function PortfolioManagement() {
  const navigate = useNavigate();
  const [projects, setProjects] = useState<Project[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingProject, setEditingProject] = useState<Project | null>(null);
  const [statusFilter, setStatusFilter] = useState('All');
  const [monthFilter, setMonthFilter] = useState('All');
  const [openActionMenu, setOpenActionMenu] = useState<string | null>(null);

  const fetchProjects = async () => {
    setIsLoading(true);
    setError(null);

    try {
      const response = await fetch(`${API_BASE_URL}/api/projects`);

      if (!response.ok) {
        throw new Error(`Failed to fetch projects: ${response.status}`);
      }

      const data = await response.json();

      // Transform backend data to match frontend Project interface
      const transformedProjects: Project[] = data.map((project: any) => ({
        id: project._id || project.id,
        name: project.projectName,
        location: project.location,
        status: project.status as 'Ongoing' | 'Completed' | 'On Hold',
        client: project.client,
        startDate: project.startDate,
        endDate: project.endDate,
        description: project.description
      }));

      setProjects(transformedProjects);
      setIsLoading(false);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'An error occurred while fetching projects';
      setError(errorMessage);
      setIsLoading(false);
      console.error('Error fetching projects:', err);
    }
  };

  useEffect(() => {
    fetchProjects();
  }, []);

  const handleAddProject = () => {
    setEditingProject(null);
    setIsModalOpen(true);
  };

  const handleModalClose = () => {
    setIsModalOpen(false);
    setEditingProject(null);
  };

  const handleProjectSubmit = async (projectData: ProjectData) => {
    if (editingProject) {
      // Update existing project - API call handled in modal
      // After successful update, refetch the list
      await fetchProjects();
    } else {
      // After adding a new project, refetch the list to get the updated data
      await fetchProjects();
    }
    setIsModalOpen(false);
    setEditingProject(null);
  };

  const handleEdit = async (projectId: string) => {
    setOpenActionMenu(null);

    // Find the project to edit
    const projectToEdit = projects.find(p => p.id === projectId);

    if (projectToEdit) {
      setEditingProject(projectToEdit);
      setIsModalOpen(true);
    } else {
      alert('Project not found');
    }
  };

  const handleDelete = async (projectId: string) => {
    setOpenActionMenu(null);

    // Show confirmation dialog
    const confirmed = window.confirm('Are you sure you want to delete this project? This action cannot be undone.');

    if (!confirmed) {
      return;
    }

    try {
      const response = await fetch(`${API_BASE_URL}/api/projects/${projectId}`, {
        method: 'DELETE',
      });

      if (!response.ok) {
        throw new Error(`Failed to delete project: ${response.status}`);
      }

      const data = await response.json();

      if (data.success) {
        // Refresh the project list
        await fetchProjects();
      } else {
        alert(data.message || 'Failed to delete project');
      }
    } catch (error) {
      console.error('Error deleting project:', error);
      alert('An error occurred while deleting the project. Please try again.');
    }
  };

  const handleProjectClick = (project: Project) => {
    navigate(`/project-progress/${project.id}`, {
      state: {
        project: {
          id: project.id,
          title: project.name,
          clientName: project.client,
          description: project.description || 'Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua.',
          startDate: project.startDate,
          deadline: project.endDate,
          location: project.location,
          status: project.status,
        }
      }
    });
  };

  const handleStatusChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setStatusFilter(e.target.value);
  };

  const handleMonthChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setMonthFilter(e.target.value);
  };

  const getMonthFromDate = (dateString: string): string => {
    const monthNames = [
      'January', 'February', 'March', 'April', 'May', 'June',
      'July', 'August', 'September', 'October', 'November', 'December'
    ];

    // Try to parse the date string
    // Handle MM/DD/YYYY format
    const datePattern = /(\d{1,2})\/(\d{1,2})\/(\d{4})/;
    const match = dateString.match(datePattern);

    if (match) {
      const month = parseInt(match[1], 10) - 1; // Convert to 0-indexed
      if (month >= 0 && month < 12) {
        return monthNames[month];
      }
    }

    // Try standard Date parsing
    const date = new Date(dateString);
    if (!isNaN(date.getTime())) {
      return monthNames[date.getMonth()];
    }

    return '';
  };

  const filteredProjects = projects.filter(project => {
    // Filter by status
    const statusMatch = statusFilter === 'All' || project.status === statusFilter;

    // Filter by month (check both startDate and endDate)
    let monthMatch = true;
    if (monthFilter !== 'All') {
      const startMonth = getMonthFromDate(project.startDate);
      const endMonth = getMonthFromDate(project.endDate);
      monthMatch = startMonth === monthFilter || endMonth === monthFilter;
    }

    return statusMatch && monthMatch;
  });

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'Ongoing':
        return 'bg-yellow-400 text-yellow-900';
      case 'Completed':
        return 'bg-green-500 text-white';
      case 'On Hold':
        return 'bg-orange-500 text-white';
      default:
        return 'bg-gray-400 text-white';
    }
  };

  // Close action menu when clicking outside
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

  return (
    <div className="flex h-screen bg-gray-50 overflow-hidden">
      <Sidebar activePage="portfolio" />

      <div className="flex-1 ml-[280px] overflow-auto">
        <div className="p-8">
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
            className="mb-8"
          >
            <h1 className="text-3xl font-bold text-gray-900">Projects</h1>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.1 }}
            className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden"
          >
            <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200">
              <div className="flex items-center gap-3">
                <div className="relative">
                  <select
                    value={statusFilter}
                    onChange={handleStatusChange}
                    className="appearance-none bg-white border border-gray-300 rounded-lg px-4 py-2 pr-10 text-sm text-gray-700 font-medium cursor-pointer hover:border-gray-400 focus:outline-none focus:ring-2 focus:ring-[#FA5426] focus:border-transparent transition-all duration-200"
                  >
                    <option value="All">All Status</option>
                    <option value="Ongoing">Ongoing</option>
                    <option value="Completed">Completed</option>
                    <option value="On Hold">On Hold</option>
                  </select>
                  <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500 pointer-events-none" />
                </div>

                <div className="relative">
                  <select
                    value={monthFilter}
                    onChange={handleMonthChange}
                    className="appearance-none bg-white border border-gray-300 rounded-lg px-4 py-2 pr-10 text-sm text-gray-700 font-medium cursor-pointer hover:border-gray-400 focus:outline-none focus:ring-2 focus:ring-[#FA5426] focus:border-transparent transition-all duration-200"
                  >
                    <option value="All">All Months</option>
                    <option value="January">January</option>
                    <option value="February">February</option>
                    <option value="March">March</option>
                    <option value="April">April</option>
                    <option value="May">May</option>
                    <option value="June">June</option>
                    <option value="July">July</option>
                    <option value="August">August</option>
                    <option value="September">September</option>
                    <option value="October">October</option>
                    <option value="November">November</option>
                    <option value="December">December</option>
                  </select>
                  <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500 pointer-events-none" />
                </div>
              </div>

              <motion.button
                onClick={handleAddProject}
                className="bg-[#FA5426] hover:bg-[#E94A1F] text-white rounded-lg px-5 py-2 font-semibold text-sm shadow-md transition-all duration-200 flex items-center gap-2"
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
              >
                <Plus className="w-4 h-4" strokeWidth={2.5} />
                New Project
              </motion.button>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full table-fixed">
                <thead>
                  <tr className="border-b border-gray-200 bg-gray-50">
                    <th className="text-left py-3.5 px-6 text-sm font-semibold text-gray-900 w-[18%]">
                      Project Name
                    </th>
                    <th className="text-left py-3.5 px-6 text-sm font-semibold text-gray-900 w-[15%]">
                      Location
                    </th>
                    <th className="text-left py-3.5 px-6 text-sm font-semibold text-gray-900 w-[13%]">
                      Status
                    </th>
                    <th className="text-left py-3.5 px-6 text-sm font-semibold text-gray-900 w-[15%]">
                      Client
                    </th>
                    <th className="text-left py-3.5 px-6 text-sm font-semibold text-gray-900 w-[16%]">
                      Start Date
                    </th>
                    <th className="text-left py-3.5 px-6 text-sm font-semibold text-gray-900 w-[16%]">
                      End Date
                    </th>
                    <th className="py-3.5 px-6 w-[7%]"></th>
                  </tr>
                </thead>
                <tbody>
                  {isLoading ? (
                    <tr>
                      <td colSpan={7} className="py-12 text-center">
                        <div className="flex flex-col items-center justify-center">
                          <motion.div
                            animate={{ rotate: 360 }}
                            transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                            className="w-8 h-8 border-4 border-[#FA5426] border-t-transparent rounded-full mb-3"
                          />
                          <p className="text-sm text-gray-500">Loading projects...</p>
                        </div>
                      </td>
                    </tr>
                  ) : filteredProjects.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="py-12 text-center">
                        <p className="text-sm text-gray-500">
                          {projects.length === 0
                            ? 'No projects found. Click + New Project to add one.'
                            : 'No projects match the selected filters.'}
                        </p>
                      </td>
                    </tr>
                  ) : (
                    filteredProjects.map((project, index) => (
                      <motion.tr
                        key={project.id}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.3, delay: 0.2 + index * 0.05 }}
                        onClick={() => handleProjectClick(project)}
                        className="border-b border-gray-100 hover:bg-gray-50 transition-colors duration-150 cursor-pointer group"
                      >
                        <td className="py-3.5 px-6">
                          <span className="text-sm font-medium text-gray-900 group-hover:text-[#FA5426] transition-colors">{project.name}</span>
                        </td>
                        <td className="py-3.5 px-6">
                          <span className="text-sm text-gray-700">{project.location}</span>
                        </td>
                        <td className="py-3.5 px-6">
                          <span
                            className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold ${getStatusColor(
                              project.status
                            )}`}
                          >
                            {project.status}
                          </span>
                        </td>
                        <td className="py-3.5 px-6">
                          <span className="text-sm text-gray-700">{project.client}</span>
                        </td>
                        <td className="py-3.5 px-6">
                          <span className="text-sm text-gray-700">{project.startDate}</span>
                        </td>
                        <td className="py-3.5 px-6">
                          <span className="text-sm text-gray-700">{project.endDate}</span>
                        </td>
                        <td className="py-3.5 px-6 relative">
                          <div className="flex items-center justify-center">
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                setOpenActionMenu(openActionMenu === project.id ? null : project.id);
                              }}
                              className="text-gray-400 hover:text-gray-700 transition-colors p-1 rounded hover:bg-gray-100"
                            >
                              <MoreVertical className="w-5 h-5" />
                            </button>
                          </div>

                          <AnimatePresence>
                            {openActionMenu === project.id && (
                              <motion.div
                                initial={{ opacity: 0, scale: 0.95 }}
                                animate={{ opacity: 1, scale: 1 }}
                                exit={{ opacity: 0, scale: 0.95 }}
                                transition={{ duration: 0.15 }}
                                className="absolute right-full top-0 mr-2 bg-white rounded-lg shadow-xl border border-gray-200 py-1 z-50 min-w-[130px] overflow-hidden"
                                onClick={(e) => e.stopPropagation()}
                              >
                                <motion.button
                                  onClick={() => handleEdit(project.id)}
                                  className="w-full text-left px-3 py-2 text-sm text-gray-700 hover:bg-gray-50 transition-colors flex items-center gap-2 font-medium"
                                  whileHover={{ backgroundColor: 'rgba(243, 244, 246, 1)' }}
                                >
                                  <Edit className="w-4 h-4 text-gray-600" strokeWidth={2} />
                                  Rename
                                </motion.button>
                                <motion.button
                                  onClick={() => handleDelete(project.id)}
                                  className="w-full text-left px-3 py-2 text-sm text-red-600 hover:bg-red-50 transition-colors flex items-center gap-2 font-medium"
                                  whileHover={{ backgroundColor: 'rgba(254, 242, 242, 1)' }}
                                >
                                  <Trash2 className="w-4 h-4 text-red-600" strokeWidth={2} />
                                  Delete
                                </motion.button>
                              </motion.div>
                            )}
                          </AnimatePresence>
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

      <AddProjectModal
        isOpen={isModalOpen}
        onClose={handleModalClose}
        onSubmit={handleProjectSubmit}
        editMode={!!editingProject}
        initialData={editingProject ? {
          id: editingProject.id,
          title: editingProject.name,
          client: editingProject.client,
          startDate: editingProject.startDate,
          deadline: editingProject.endDate,
          siteLocation: editingProject.location,
          description: editingProject.description || ''
        } : undefined}
      />
    </div>
  );
}
