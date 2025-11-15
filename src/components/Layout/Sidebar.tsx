import { useNavigate, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import { LogOut } from 'lucide-react';

interface SidebarProps {
  activePage?: string;
}

const menuItems = [
  {
    id: 'dashboard',
    label: 'Dashboard',
    icon: '/Dashboard.png',
    path: '/dashboard'
  },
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
    path: '#'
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
    path: '#'
  }
];

export default function Sidebar({ activePage }: SidebarProps) {
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => {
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
    <div className="w-[230px] bg-white border-r border-gray-200 flex flex-col h-screen fixed left-0 top-0">
      <div className="p-5 border-b border-gray-200">
        <img
          src="/Logo for dashboard copy.png"
          alt="TRI-STONE Construction Services"
          className="w-full h-auto"
        />
      </div>

      <nav className="flex-1 py-4">
        {menuItems.map((item, index) => (
          <div key={item.id}>
            <motion.button
              onClick={() => handleMenuClick(item.path)}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.3, delay: index * 0.05 }}
              className={`
                w-full px-5 py-3.5 flex items-center gap-3 text-left transition-all duration-200
                ${item.id === 'portfolio'
                  ? (isPortfolioActive() ? 'bg-[#FA5426] text-white' : 'text-gray-700 hover:bg-gray-100')
                  : (isActive(item.path) ? 'bg-[#FA5426] text-white' : 'text-gray-700 hover:bg-gray-100')
                }
              `}
            >
              <img
                src={item.icon}
                alt={item.label}
                className="w-6 h-6 object-contain"
                style={{
                  filter: (item.id === 'portfolio' ? isPortfolioActive() : isActive(item.path))
                    ? 'brightness(0) invert(1)'
                    : 'none'
                }}
              />
              <span className="text-sm font-semibold leading-tight">{item.label}</span>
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
                    w-full pl-14 pr-5 py-3 flex items-center text-left transition-all duration-200
                    ${isOnProjectProgressPage()
                      ? 'text-[#FA5426] bg-red-50'
                      : 'text-gray-600 hover:bg-gray-50'
                    }
                  `}
                >
                  <span className="text-sm font-medium">Project Progress</span>
                </motion.button>

                {isOnProgressEntryPage() && (
                  <motion.button
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    transition={{ duration: 0.2 }}
                    className="w-full pl-14 pr-5 py-3 flex items-center text-left transition-all duration-200 text-[#FA5426] bg-red-50"
                  >
                    <span className="text-sm font-medium ml-4">Progress Entry</span>
                  </motion.button>
                )}
              </motion.div>
            )}
          </div>
        ))}
      </nav>

      <div className="p-5 border-t border-gray-200">
        <motion.button
          onClick={handleLogout}
          className="w-full bg-[#FA5426] hover:bg-[#E94A1F] text-white rounded-full px-5 py-3 font-bold text-xs uppercase tracking-wide shadow-md transition-all duration-200 flex items-center justify-center gap-2"
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
        >
          <LogOut className="w-4 h-4" />
          LOG OUT
        </motion.button>
      </div>
    </div>
  );
}
