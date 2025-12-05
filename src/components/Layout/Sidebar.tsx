import { useNavigate, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import { LogOut, ChevronDown } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useState } from 'react';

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
  },
  {
    id: 'contacts',
    label: 'Contacts',
    icon: '/Contacts_orange_icon.svg',
    path: '/contacts'
  }
];

export default function Sidebar({ activePage }: SidebarProps) {
  const navigate = useNavigate();
  const location = useLocation();
  const { logout } = useAuth();
  const [expandedReports, setExpandedReports] = useState(false);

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

  const isInReportsSection = () => {
    return location.pathname.includes('/reports-analytics') ||
           location.pathname.includes('/reports-comprehensive');
  };

  const isPortfolioActive = () => {
    return isActive('/portfolio-management') || isInPortfolioSection();
  };

  return (
    <div className="w-[280px] bg-white flex flex-col h-screen fixed left-0 top-0 shadow-lg border-r border-gray-100">
      <div className="px-4 py-1 flex flex-col items-center border-b border-gray-100">
        <img
          src="/for-sidebar-logo.png"
          alt="TRI-STONE Construction Services"
          className="w-40 h-auto drop-shadow-lg"
          title="Tristone Construction Services"
        />
      </div>

      <div className="px-6 py-4">
        <h3 className="text-xs font-bold text-gray-400 uppercase tracking-widest">Navigation</h3>
      </div>

      <nav className="flex-1 px-4 space-y-2">
        {menuItems.map((item, index) => (
          <div key={item.id}>
            {item.id === 'reports' ? (
              <motion.button
                onClick={() => setExpandedReports(!expandedReports)}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.3, delay: index * 0.05 }}
                className={`
                  w-full px-4 py-3 flex items-center justify-between text-left transition-all duration-200 rounded-lg
                  ${(expandedReports || isInReportsSection())
                    ? 'bg-orange-50 text-[#FA5426] shadow-sm border border-orange-100' 
                    : 'text-gray-700 hover:bg-gray-50 hover:border border-gray-100'
                  }
                `}
              >
                <div className="flex items-center gap-3.5">
                  <img
                    src={item.icon}
                    alt={item.label}
                    className="w-5 h-5 object-contain flex-shrink-0"
                  />
                  <span className="text-sm font-medium leading-tight">{item.label}</span>
                </div>
                <ChevronDown
                  className={`w-4 h-4 transition-transform ${expandedReports ? 'rotate-180' : ''}`}
                />
              </motion.button>
            ) : (
              <motion.button
                onClick={() => handleMenuClick(item.path)}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.3, delay: index * 0.05 }}
                className={`
                  w-full px-4 py-3 flex items-center gap-3.5 text-left transition-all duration-200 rounded-lg
                  ${item.id === 'portfolio'
                    ? (isPortfolioActive() 
                      ? 'bg-orange-50 text-[#FA5426] shadow-sm border border-orange-100' 
                      : 'text-gray-700 hover:bg-gray-50 hover:border border-gray-100')
                    : (isActive(item.path) 
                      ? 'bg-orange-50 text-[#FA5426] shadow-sm border border-orange-100' 
                      : 'text-gray-700 hover:bg-gray-50 hover:border border-gray-100')
                  }
                `}
              >
                <img
                  src={item.icon}
                  alt={item.label}
                  className="w-5 h-5 object-contain flex-shrink-0"
                />
                <span className="text-sm font-medium leading-tight">{item.label}</span>
              </motion.button>
            )}

            {/* Reports submenu */}
            {item.id === 'reports' && expandedReports && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: 0.2 }}
                className="ml-2 mt-1 space-y-1"
              >
                <motion.button
                  onClick={() => {
                    navigate('/reports-analytics');
                    setExpandedReports(false);
                  }}
                  className={`
                    w-full pl-10 pr-4 py-2.5 flex items-center text-left transition-all duration-200 rounded-lg
                    ${location.pathname === '/reports-analytics'
                      ? 'text-[#FA5426] font-medium'
                      : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'
                    }
                  `}
                >
                  <span className="text-sm">Analytics Dashboard</span>
                </motion.button>

                <motion.button
                  onClick={() => {
                    navigate('/reports-comprehensive');
                    setExpandedReports(false);
                  }}
                  className={`
                    w-full pl-10 pr-4 py-2.5 flex items-center text-left transition-all duration-200 rounded-lg
                    ${location.pathname === '/reports-comprehensive'
                      ? 'text-[#FA5426] font-medium'
                      : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'
                    }
                  `}
                >
                  <span className="text-sm">Comprehensive Reports</span>
                </motion.button>
              </motion.div>
            )}

            {item.id === 'portfolio' && isInPortfolioSection() && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: 0.2 }}
                className="ml-2 mt-1 space-y-1"
              >
                <motion.button
                  className={`
                    w-full pl-10 pr-4 py-2.5 flex items-center text-left transition-all duration-200 rounded-lg
                    ${isOnProjectProgressPage()
                      ? 'text-[#FA5426] font-medium'
                      : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'
                    }
                  `}
                >
                  <span className="text-sm">Project Progress</span>
                </motion.button>

                {isOnProgressEntryPage() && (
                  <motion.button
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    transition={{ duration: 0.2 }}
                    className="w-full pl-14 pr-4 py-2 flex items-center text-left transition-all duration-200 rounded-lg text-[#FA5426] font-medium"
                  >
                    <span className="text-sm">Progress Entry</span>
                  </motion.button>
                )}
              </motion.div>
            )}
          </div>
        ))}
      </nav>

      <div className="px-4 py-6 border-t border-gray-100">
        <motion.button
          onClick={handleLogout}
          className="w-full bg-gradient-to-r from-[#FA5426] to-[#FF6B3D] hover:from-[#E94A1F] hover:to-[#F85A2D] text-white rounded-lg px-5 py-3 font-semibold text-sm shadow-md transition-all duration-200 flex items-center justify-center gap-2"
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
