import { useNavigate, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import { LogOut } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

interface SidebarProps {
  activePage?: string;
}

const menuItems = [
  {
    id: 'portfolio',
    label: 'Portfolio Management',
    icon: '/PortfolioManagement_orange.png',
    path: '/portfolio-management'
  },
  {
    id: 'costs',
    label: 'Project Costs & Receipts',
    icon: '/Project Costs & Receipts icon.png',
    path: '/project-costs-receipts'
  },
  {
    id: 'inventory',
    label: 'Inventory & Materials',
    icon: '/Inventory & Materials icon.png',
    path: '/inventory-materials'
  },
  {
    id: 'employees',
    label: 'Employees & Payroll',
    icon: '/Employees & Payroll icon.png',
    path: '/employees-payroll'
  },
  {
    id: 'reports',
    label: 'Reports & Analytics',
    icon: '/Reports & Analytics Icon.png',
    path: '/reports-analytics'
  }
];

export default function Sidebar({ activePage }: SidebarProps) {
  const navigate = useNavigate();
  const location = useLocation();
  const { logout } = useAuth();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const handleMenuClick = (path: string) => {
    if (path !== '#') {
      navigate(path);
    }
  };

  const isActive = (path: string) => {
    if (activePage) {
      return menuItems.find(item => item.path === path)?.id === activePage;
    }
    return location.pathname === path;
  };

  const isOnProjectProgressPage = () => {
    return location.pathname.includes('/project-progress');
  };

  const isOnProgressEntryPage = () => {
    return location.pathname.includes('/progress-entry');
  };

  const isInPortfolioSection = () => {
    return location.pathname.includes('/project-progress') ||
           location.pathname.includes('/progress-entry');
  };

  const isPortfolioActive = () => {
    return isActive('/portfolio-management') || isInPortfolioSection();
  };

  return (
    <div className="w-[230px] bg-white flex flex-col h-screen fixed left-0 top-0 shadow-sm">
      <div className="px-4 py-6 flex flex-col items-center">
        <img
          src="/Logo for dashboard copy.png"
          alt="TRI-STONE Construction Services"
          className="w-32 h-auto mb-2"
        />
      </div>

      <div className="px-4 py-2">
        <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1">Dashboard</h3>
      </div>

      <nav className="flex-1 px-4">
        {menuItems.map((item, index) => (
          <div key={item.id}>
            <motion.button
              onClick={() => handleMenuClick(item.path)}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.3, delay: index * 0.05 }}
              className={`
                w-full px-3 py-2.5 flex items-center gap-3 text-left transition-all duration-200 rounded-lg mb-1
                ${item.id === 'portfolio'
                  ? (isPortfolioActive() ? 'text-[#FA5426]' : 'text-gray-700 hover:bg-gray-50')
                  : (isActive(item.path) ? 'text-[#FA5426]' : 'text-gray-700 hover:bg-gray-50')
                }
              `}
            >
              <img
                src={item.icon}
                alt={item.label}
                className="w-5 h-5 object-contain flex-shrink-0"
              />
              <span className="text-sm font-normal leading-tight">{item.label}</span>
            </motion.button>

            {item.id === 'portfolio' && isInPortfolioSection() && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: 0.2 }}
              >
                <motion.button
                  className={`
                    w-full pl-8 pr-3 py-2 flex items-center text-left transition-all duration-200 rounded-lg mb-1
                    ${isOnProjectProgressPage()
                      ? 'text-[#FA5426]'
                      : 'text-gray-600 hover:bg-gray-50'
                    }
                  `}
                >
                  <span className="text-sm font-normal">Project Progress</span>
                </motion.button>

                {isOnProgressEntryPage() && (
                  <motion.button
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    transition={{ duration: 0.2 }}
                    className="w-full pl-12 pr-3 py-2 flex items-center text-left transition-all duration-200 rounded-lg mb-1 text-[#FA5426]"
                  >
                    <span className="text-sm font-normal">Progress Entry</span>
                  </motion.button>
                )}
              </motion.div>
            )}
          </div>
        ))}
      </nav>

      <div className="px-4 pb-6">
        <motion.button
          onClick={handleLogout}
          className="w-full bg-[#FA5426] hover:bg-[#E94A1F] text-white rounded-full px-5 py-2.5 font-semibold text-sm shadow-md transition-all duration-200 flex items-center justify-center gap-2"
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
        >
          LOG OUT
        </motion.button>
      </div>
    </div>
  );
}
