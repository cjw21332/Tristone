import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus } from 'lucide-react';
import AddProjectModal, { ProjectData } from '../../components/PortfolioManagement/AddProjectModal';

interface Project {
  id: string;
  title: string;
  date: string;
  progress: 'Ongoing' | 'Completed';
  color: 'yellow' | 'green';
}

const initialProjects: Project[] = [
  { id: '00001', title: 'Construction 1', date: 'October 1, 2025', progress: 'Ongoing', color: 'yellow' },
  { id: '00002', title: 'Construction 2', date: 'October 1, 2024', progress: 'Completed', color: 'green' },
  { id: '00003', title: 'Construction 3', date: 'October 1, 2024', progress: 'Completed', color: 'green' },
  { id: '00004', title: 'Construction 4', date: 'October 1, 2025', progress: 'Ongoing', color: 'yellow' },
  { id: '00005', title: 'Construction 5', date: 'October 1, 2024', progress: 'Completed', color: 'green' },
  { id: '00006', title: 'Construction 6', date: 'October 1, 2024', progress: 'Ongoing', color: 'yellow' },
];

export default function PortfolioManagement() {
  const navigate = useNavigate();
  const [activeFilter, setActiveFilter] = useState<'ALL' | 'ONGOING' | 'COMPLETED'>('ALL');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [projects, setProjects] = useState<Project[]>(initialProjects);

  const handleGoBack = () => {
    navigate('/dashboard');
  };

  const handleAddProject = () => {
    setIsModalOpen(true);
  };

  const handleModalClose = () => {
    setIsModalOpen(false);
  };

  const handleProjectSubmit = (projectData: ProjectData) => {
    const newProject: Project = {
      id: String(projects.length + 1).padStart(5, '0'),
      title: projectData.title,
      date: projectData.startDate,
      progress: 'Ongoing',
      color: 'yellow'
    };

    setProjects(prev => [...prev, newProject]);
    setIsModalOpen(false);
  };

  const filteredProjects = projects.filter(project => {
    const matchesFilter = activeFilter === 'ALL' || project.progress.toUpperCase() === activeFilter;
    return matchesFilter;
  });

  const getColorClass = (color: 'yellow' | 'green') => {
    return color === 'yellow'
      ? 'bg-[#FDB022]'
      : 'bg-green-600';
  };

  return (
    <div className="min-h-screen bg-white">
      <div className="max-w-7xl mx-auto px-8 py-6">
        <div className="flex items-center justify-between mb-8">
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.4 }}
          >
            <img
              src="/Logo for dashboard copy.png"
              alt="TRI-STONE Construction Services"
              className="h-12 w-auto"
            />
          </motion.div>

          <motion.div
            className="flex items-center gap-3"
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.1 }}
          >
            <img
              src="/PortfolioManagement_orange.png"
              alt="Portfolio Management"
              className="w-8 h-8 object-contain"
            />
            <h1 className="text-2xl font-bold text-gray-900">Portfolio Management</h1>
          </motion.div>

          <motion.button
            onClick={handleGoBack}
            className="bg-[#FA5426] hover:bg-[#E94A1F] text-white rounded-full px-8 py-2.5 font-bold text-sm uppercase tracking-wide shadow-md transition-all duration-200"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.4, delay: 0.2 }}
            whileHover={{ scale: 1.05, boxShadow: "0 10px 25px rgba(250, 84, 38, 0.3)" }}
            whileTap={{ scale: 0.95 }}
          >
            GO BACK
          </motion.button>
        </div>

        <div className="flex items-center justify-between mb-6">
          <motion.button
            onClick={handleAddProject}
            className="bg-[#FA5426] hover:bg-[#E94A1F] text-white rounded-full flex items-center gap-2 px-5 py-2.5 font-bold text-sm shadow-md transition-all duration-200"
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.4, delay: 0.3 }}
            whileHover={{ scale: 1.05, boxShadow: "0 8px 20px rgba(250, 84, 38, 0.3)" }}
            whileTap={{ scale: 0.95 }}
          >
            <Plus className="w-5 h-5" strokeWidth={3} />
            ADD A PROJECT
          </motion.button>

          <motion.div
            className="flex items-center gap-3"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.4, delay: 0.4 }}
          >
            <motion.button
              onClick={() => setActiveFilter('ALL')}
              className={`px-6 py-2 rounded-full font-semibold text-sm transition-all duration-300 ${
                activeFilter === 'ALL'
                  ? 'bg-blue-600 text-white shadow-md'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              ALL
            </motion.button>
            <motion.button
              onClick={() => setActiveFilter('ONGOING')}
              className={`px-6 py-2 rounded-full font-semibold text-sm transition-all duration-300 ${
                activeFilter === 'ONGOING'
                  ? 'bg-[#FDB022] text-white shadow-md'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              ONGOING
            </motion.button>
            <motion.button
              onClick={() => setActiveFilter('COMPLETED')}
              className={`px-6 py-2 rounded-full font-semibold text-sm transition-all duration-300 ${
                activeFilter === 'COMPLETED'
                  ? 'bg-green-600 text-white shadow-md'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              COMPLETED
            </motion.button>
            <span className="text-sm font-semibold text-gray-600 ml-2">THIS MONTH</span>
          </motion.div>
        </div>

        <motion.div
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5 }}
        >
          <AnimatePresence mode="popLayout">
            {filteredProjects.map((project, index) => (
              <motion.div
                key={project.id}
                layout
                initial={{ opacity: 0, scale: 0.9, y: 20 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.9, y: -20 }}
                transition={{
                  duration: 0.3,
                  delay: index * 0.05,
                  layout: { duration: 0.3 }
                }}
                whileHover={{ y: -5, scale: 1.02, boxShadow: "0 10px 30px rgba(0,0,0,0.15)" }}
                onClick={() => navigate(`/project-progress/${project.id}`, {
                  state: {
                    project: {
                      id: project.id,
                      title: project.title,
                      clientName: 'Client Name',
                      description: '',
                      startDate: project.date,
                      deadline: new Date(new Date(project.date).setMonth(new Date(project.date).getMonth() + 6)).toISOString().split('T')[0],
                      progress: project.progress
                    }
                  }
                })}
                className="bg-white rounded-xl border-2 border-gray-200 hover:border-gray-300 shadow-sm hover:shadow-md transition-all duration-300 overflow-hidden cursor-pointer relative flex"
              >
                <div className={`w-2 ${getColorClass(project.color)}`}></div>

                <div className="p-5 flex-1">
                  <div className="flex items-start justify-between mb-3">
                    <h3 className="text-xl font-bold text-gray-900">{project.title}</h3>
                    <span className="text-xs font-semibold text-gray-400 bg-gray-100 px-2 py-1 rounded">{project.id}</span>
                  </div>

                  <div className="space-y-1 text-sm">
                    <div>
                      <span className="font-medium text-gray-700">Date : </span>
                      <span className="text-gray-600">{project.date}</span>
                    </div>
                    <div>
                      <span className="font-medium text-gray-700">Progress : </span>
                      <span className="font-semibold">{project.progress}</span>
                    </div>
                  </div>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </motion.div>

        {filteredProjects.length === 0 && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center py-16"
          >
            <p className="text-gray-500 text-lg">No projects found matching your criteria.</p>
          </motion.div>
        )}
      </div>

      <AddProjectModal
        isOpen={isModalOpen}
        onClose={handleModalClose}
        onSubmit={handleProjectSubmit}
      />
    </div>
  );
}
