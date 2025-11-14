import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowUpRight } from 'lucide-react';
import { useState } from 'react';

interface DashboardCardProps {
  title: string;
  iconSrcOrange: string;
  iconSrcWhite: string;
  className?: string;
  onClick?: () => void;
}

function DashboardCard({ title, iconSrcOrange, iconSrcWhite, className = '', onClick }: DashboardCardProps) {
  const [isHovered, setIsHovered] = useState(false);

  const getBackgroundStyle = () => {
    if (isHovered) {
      return {
        backgroundImage: 'linear-gradient(180deg, #FA5426 0%, #F57611 100%)'
      };
    }
    return {
      backgroundColor: '#FFFFFF'
    };
  };

  return (
    <motion.div
      onClick={onClick}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      style={getBackgroundStyle()}
      className={`
        ${isHovered
          ? 'text-white'
          : 'text-[#1E1E1E] border border-gray-200'
        }
        rounded-3xl p-8 shadow-md hover:shadow-xl
        relative cursor-pointer transition-all duration-300 ease-in-out
        flex flex-col justify-between min-h-[200px]
        ${className}
      `}
      whileHover={{ scale: 1.03, y: -4 }}
      transition={{ duration: 0.3, ease: "easeOut" }}
    >
      <div className="absolute top-6 right-6">
        <motion.div
          className={`
            w-10 h-10 rounded-full flex items-center justify-center transition-all duration-300 ease-in-out
            ${isHovered ? 'bg-white/20 backdrop-blur-sm' : 'bg-[#FA5426]/10'}
          `}
          animate={{
            backgroundColor: isHovered ? 'rgba(255, 255, 255, 0.2)' : 'rgba(250, 84, 38, 0.1)'
          }}
        >
          <ArrowUpRight
            className={`w-5 h-5 transition-colors duration-300 ease-in-out ${isHovered ? 'text-white' : 'text-[#FA5426]'}`}
            strokeWidth={2.5}
          />
        </motion.div>
      </div>

      <div className="flex flex-col justify-center flex-1">
        <div className="mb-5 relative">
          <motion.img
            src={iconSrcOrange}
            alt={title}
            className="object-contain w-20 h-20 absolute"
            initial={{ opacity: 1 }}
            animate={{
              opacity: isHovered ? 0 : 1,
              scale: isHovered ? 0.9 : 1
            }}
            transition={{ duration: 0.3, ease: "easeInOut" }}
          />
          <motion.img
            src={iconSrcWhite}
            alt={title}
            className="object-contain w-20 h-20"
            initial={{ opacity: 0 }}
            animate={{
              opacity: isHovered ? 1 : 0,
              scale: isHovered ? 1 : 0.9
            }}
            transition={{ duration: 0.3, ease: "easeInOut" }}
          />
        </div>

        <h2 className="font-bold leading-snug text-[22px] transition-colors duration-300">
          {title.split('&').map((part, i) => (
            <span key={i}>
              {part.trim()}
              {i < title.split('&').length - 1 && <> &<br /></>}
            </span>
          ))}
        </h2>
      </div>
    </motion.div>
  );
}

export default function Dashboard() {
  const navigate = useNavigate();

  const handleLogout = () => {
    navigate('/');
  };

  return (
    <main className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-6 md:px-12 py-8">
        <header className="mb-12">
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6 mb-10">
            <div className="flex items-center">
              <img
                src="/Logo for dashboard copy.png"
                alt="TRI-STONE Construction Services"
                className="h-14 w-auto"
              />
            </div>

            <div className="flex-1 flex justify-center">
              <div className="text-center">
                <div className="flex items-center justify-center gap-3 mb-1">
                  <img
                    src="/Dashboard.png"
                    alt="Dashboard"
                    className="w-7 h-7 object-contain"
                  />
                  <h1 className="text-3xl font-bold text-[#1E1E1E]">
                    Dashboard Overview
                  </h1>
                </div>
                <p className="text-sm text-gray-500">
                  Your complete overview of system reports and management tools.
                </p>
              </div>
            </div>

            <motion.button
              onClick={handleLogout}
              className="bg-[#FA5426] hover:bg-[#E94A1F] text-white rounded-full px-8 py-3 font-bold text-sm uppercase tracking-wide shadow-md transition-colors duration-200"
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              LOG OUT
            </motion.button>
          </div>
        </header>

        <section className="flex items-center justify-center min-h-[calc(100vh-280px)]">
          <div className="space-y-6 w-full">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <DashboardCard
                title="Portfolio Management"
                iconSrcOrange="/PortfolioManagement_orange.png"
                iconSrcWhite="/Portfolio Management icon.png"
                onClick={() => navigate('/portfolio-management')}
              />

              <DashboardCard
                title="Project Costs & Receipts"
                iconSrcOrange="/Project Costs & Receipts icon.png"
                iconSrcWhite="/ProjecCostAndReceipts_white.png"
                onClick={() => navigate('/project-costs-receipts')}
              />

              <DashboardCard
                title="Employees & Payroll"
                iconSrcOrange="/Employees & Payroll icon.png"
                iconSrcWhite="/Employees_white.png"
                onClick={() => navigate('/employees-payroll')}
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <DashboardCard
                title="Inventory & Materials"
                iconSrcOrange="/Inventory & Materials icon.png"
                iconSrcWhite="/Inventory_white.png"
              />

              <DashboardCard
                title="Reports & Analytics"
                iconSrcOrange="/Reports & Analytics Icon.png"
                iconSrcWhite="/Reports_white.png"
              />
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}
