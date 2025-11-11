import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus } from 'lucide-react';
import AddProjectModal, { ProjectData } from '../../components/PortfolioManagement/AddProjectModal';

interface Project {
  id: number;
  title: string;
  created_at: string;
  status: 'in_progress' | 'completed' | 'planned';
}

export default function PortfolioManagement() {
  const navigate = useNavigate();
  const [activeFilter, setActiveFilter] = useState<'ALL' | 'ONGOING' | 'COMPLETED'>('ALL');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [projects, setProjects] = useState<Project[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [userId, setUserId] = useState<number | null>(null);

  useEffect(() => {
    const storedUser = localStorage.getItem('user');
    if (storedUser) {
      const user = JSON.parse(storedUser);
      setUserId(user.id);
      fetchProjects(user.id);
    } else {
      navigate('/');
    }
  }, [navigate]);

  // When fetching projects, ensure your status field is properly populated
 const fetchProjects = async (uid: number) => {
  try {
    setIsLoading(true);
    const response = await fetch(`http://localhost:5000/api/projects/${uid}`);
    if (!response.ok) throw new Error('Failed to fetch projects');

    const data = await response.json();
    const mappedProjects = (data.projects || []).map((p: any) => ({
      id: p.id,
      title: p.title,
      created_at: p.created_at, // ISO string
      status: p.status || 'planned' // default to planned if undefined
    }));
    setProjects(mappedProjects);
  } catch (error) {
    console.error('Error fetching projects:', error);
    alert('Failed to load projects');
  } finally {
    setIsLoading(false);
  }
 };

  const handleGoBack = () => {
    navigate('/dashboard');
  };

  const handleAddProject = () => {
    setIsModalOpen(true);
  };

  const handleModalClose = () => {
    setIsModalOpen(false);
  };

  const handleProjectSubmit = async (projectData: ProjectData) => {
    if (!userId) return;

    try {
      const response = await fetch('http://localhost:5000/api/projects', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: projectData.title,
          description: projectData.description,
          userId,
          client: projectData.client,
          siteLocation: projectData.siteLocation,
          startDate: projectData.startDate,
          deadline: projectData.deadline
        })
      });

      if (!response.ok) throw new Error('Failed to create project');
      setIsModalOpen(false);
      await fetchProjects(userId);
    } catch (error) {
      console.error('Error creating project:', error);
      alert('Failed to create project');
    }
  };

  // Filter logic remains mostly the same
 const filteredProjects = projects.filter(project => {
  if (activeFilter === 'ALL') return true;
  if (activeFilter === 'ONGOING') return project.status === 'in_progress';
  if (activeFilter === 'COMPLETED') return project.status === 'completed';
  return true;
 });

  const getColorClass = (status: string) => {
    return status === 'in_progress'
      ? 'bg-[#FDB022]'
      : 'bg-green-600';
  };

  const getStatusDisplay = (status: string) => {
  switch (status) {
    case 'in_progress':
      return 'Ongoing';
    case 'completed':
      return 'Completed';
    case 'planned':
      return 'Planned';
    default:
      return 'Unknown';
    }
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

        {isLoading ? (
          <div className="flex items-center justify-center py-16">
            <div className="text-center">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#FA5426] mx-auto mb-4"></div>
              <p className="text-gray-600">Loading projects...</p>
            </div>
          </div>
        ) : (
          <>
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
                          status: project.status,
                          created_at: project.created_at
                        }
                      }
                    })}
                    className="bg-white rounded-xl border-2 border-gray-200 hover:border-gray-300 shadow-sm hover:shadow-md transition-all duration-300 overflow-hidden cursor-pointer relative flex"
                  >
                    <div className={`w-2 ${getColorClass(project.status)}`}></div>

                    <div className="p-5 flex-1">
                      <div className="flex items-start justify-between mb-3">
                        <h3 className="text-xl font-bold text-gray-900">{project.title}</h3>
                        <span className="text-xs font-semibold text-gray-400 bg-gray-100 px-2 py-1 rounded">{project.id.toString().padStart(5, '0')}</span>
                      </div>

                      <div className="space-y-1 text-sm">
                        <div>
                          <span className="font-medium text-gray-700">Date : </span>
                          <span className="text-gray-600">{new Date(project.created_at).toLocaleDateString()}</span>
                        </div>
                        <div>
                          <span className="font-medium text-gray-700">Progress : </span>
                          <span className="font-semibold">{getStatusDisplay(project.status)}</span>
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
          </>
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
