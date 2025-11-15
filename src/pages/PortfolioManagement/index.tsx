import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Plus, MoreVertical, ChevronDown } from 'lucide-react';
import Sidebar from '../../components/Layout/Sidebar';
import AddProjectModal, { ProjectData } from '../../components/PortfolioManagement/AddProjectModal';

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
  const [projects, setProjects] = useState<Project[]>(initialProjects);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingProject, setEditingProject] = useState<Project | null>(null);
  const [statusFilter, setStatusFilter] = useState('Status');
  const [monthFilter, setMonthFilter] = useState('Month');
  const [openActionMenu, setOpenActionMenu] = useState<string | null>(null);

  const handleAddProject = () => {
    setEditingProject(null);
    setIsModalOpen(true);
  };

  const handleModalClose = () => {
    setIsModalOpen(false);
    setEditingProject(null);
  };

  const handleProjectSubmit = (projectData: ProjectData) => {
    if (editingProject) {
      // Update existing project
      setProjects(prev => prev.map(p =>
        p.id === editingProject.id
          ? {
              ...p,
              name: projectData.title,
              location: projectData.siteLocation,
              client: projectData.client,
              startDate: projectData.startDate,
              endDate: projectData.deadline,
              description: projectData.description
            }
          : p
      ));
    } else {
      // Add new project
      const newProject: Project = {
        id: String(projects.length + 1),
        name: projectData.title,
        location: projectData.siteLocation,
        status: 'Ongoing',
        client: projectData.client,
        startDate: projectData.startDate,
        endDate: projectData.deadline,
        description: projectData.description
      };
      setProjects(prev => [...prev, newProject]);
    }
    setIsModalOpen(false);
    setEditingProject(null);
  };

  const handleEdit = (projectId: string) => {
    const projectToEdit = projects.find(p => p.id === projectId);
    if (projectToEdit) {
      setEditingProject(projectToEdit);
      setIsModalOpen(true);
    }
    setOpenActionMenu(null);
  };

  const handleDelete = (projectId: string) => {
    setProjects(prev => prev.filter(p => p.id !== projectId));
    setOpenActionMenu(null);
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

      <div className="flex-1 ml-[230px] overflow-auto">
        <div className="p-8">
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
            className="mb-8 flex items-center justify-between"
          >
            <h1 className="text-3xl font-bold text-gray-900">Projects</h1>
            <motion.button
              onClick={() => navigate('/dashboard')}
              className="bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-lg px-6 py-2 font-semibold text-sm transition-all duration-200"
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
            >
              Back to Dashboard
            </motion.button>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.1 }}
            className="bg-white rounded-xl shadow-sm border border-gray-200 p-6"
          >
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-3">
                <div className="relative">
                  <select
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value)}
                    className="appearance-none bg-white border border-gray-300 rounded-lg px-4 py-2 pr-10 text-sm text-gray-700 font-medium cursor-pointer hover:border-gray-400 focus:outline-none focus:ring-2 focus:ring-[#FA5426] focus:border-transparent transition-all duration-200"
                  >
                    <option>Status</option>
                    <option>Ongoing</option>
                    <option>Completed</option>
                    <option>On Hold</option>
                  </select>
                  <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500 pointer-events-none" />
                </div>

                <div className="relative">
                  <select
                    value={monthFilter}
                    onChange={(e) => setMonthFilter(e.target.value)}
                    className="appearance-none bg-white border border-gray-300 rounded-lg px-4 py-2 pr-10 text-sm text-gray-700 font-medium cursor-pointer hover:border-gray-400 focus:outline-none focus:ring-2 focus:ring-[#FA5426] focus:border-transparent transition-all duration-200"
                  >
                    <option>Month</option>
                    <option>January</option>
                    <option>February</option>
                    <option>March</option>
                    <option>April</option>
                    <option>May</option>
                    <option>June</option>
                    <option>July</option>
                    <option>August</option>
                    <option>September</option>
                    <option>October</option>
                    <option>November</option>
                    <option>December</option>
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
              <table className="w-full">
                <thead>
                  <tr className="border-b border-gray-200">
                    <th className="text-left py-4 px-4 text-sm font-semibold text-gray-700 bg-gray-50">
                      Project Name
                    </th>
                    <th className="text-left py-4 px-4 text-sm font-semibold text-gray-700 bg-gray-50">
                      Location
                    </th>
                    <th className="text-left py-4 px-4 text-sm font-semibold text-gray-700 bg-gray-50">
                      Status
                    </th>
                    <th className="text-left py-4 px-4 text-sm font-semibold text-gray-700 bg-gray-50">
                      Client
                    </th>
                    <th className="text-left py-4 px-4 text-sm font-semibold text-gray-700 bg-gray-50">
                      Start Date
                    </th>
                    <th className="text-left py-4 px-4 text-sm font-semibold text-gray-700 bg-gray-50">
                      End Date
                    </th>
                    <th className="py-4 px-4 bg-gray-50"></th>
                  </tr>
                </thead>
                <tbody>
                  {projects.map((project, index) => (
                    <motion.tr
                      key={project.id}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.3, delay: 0.2 + index * 0.05 }}
                      onClick={() => handleProjectClick(project)}
                      className="border-b border-gray-100 hover:bg-gray-50 transition-colors duration-150 cursor-pointer"
                    >
                      <td className="py-4 px-4">
                        <span className="text-sm font-medium text-gray-900 hover:text-[#FA5426] transition-colors">{project.name}</span>
                      </td>
                      <td className="py-4 px-4">
                        <span className="text-sm text-gray-600">{project.location}</span>
                      </td>
                      <td className="py-4 px-4">
                        <span
                          className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold ${getStatusColor(
                            project.status
                          )}`}
                        >
                          {project.status}
                        </span>
                      </td>
                      <td className="py-4 px-4">
                        <span className="text-sm text-gray-600">{project.client}</span>
                      </td>
                      <td className="py-4 px-4">
                        <span className="text-sm text-gray-600">{project.startDate}</span>
                      </td>
                      <td className="py-4 px-4">
                        <span className="text-sm text-gray-600">{project.endDate}</span>
                      </td>
                      <td className="py-4 px-4 relative">
                        <div className="flex items-center justify-end">
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              setOpenActionMenu(openActionMenu === project.id ? null : project.id);
                            }}
                            className="text-gray-400 hover:text-gray-600 transition-colors p-1"
                          >
                            <MoreVertical className="w-5 h-5" />
                          </button>

                          {openActionMenu === project.id && (
                            <motion.div
                              initial={{ opacity: 0, scale: 0.95, y: -10 }}
                              animate={{ opacity: 1, scale: 1, y: 0 }}
                              exit={{ opacity: 0, scale: 0.95, y: -10 }}
                              className="absolute right-8 top-12 bg-white rounded-lg shadow-lg border border-gray-200 py-1 z-10 min-w-[120px]"
                              onClick={(e) => e.stopPropagation()}
                            >
                              <button
                                onClick={() => handleEdit(project.id)}
                                className="w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 transition-colors flex items-center gap-2"
                              >
                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
                                </svg>
                                Edit
                              </button>
                              <button
                                onClick={() => handleDelete(project.id)}
                                className="w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-red-50 transition-colors flex items-center gap-2"
                              >
                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                                </svg>
                                Delete
                              </button>
                            </motion.div>
                          )}
                        </div>
                      </td>
                    </motion.tr>
                  ))}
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
