import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowUpRight } from 'lucide-react';
import { useState } from 'react';

interface WeeklyExpensesCardProps {
  title: string;
  iconSrcOrange: string;
  iconSrcWhite: string;
  onClick?: () => void;
}

function WeeklyExpensesCard({ title, iconSrcOrange, iconSrcWhite, onClick }: WeeklyExpensesCardProps) {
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
          : 'text-[#1E1E1E] border-2 border-gray-200'
        }
        rounded-3xl p-8 shadow-md hover:shadow-xl
        relative cursor-pointer transition-all duration-300 ease-in-out
        flex flex-col justify-between min-h-[200px]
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
          {title}
        </h2>
      </div>
    </motion.div>
  );
}

export default function ProjectCostsReceipts() {
  const navigate = useNavigate();

  const handleGoBack = () => {
    navigate('/dashboard');
  };

  return (
    <div className="min-h-screen bg-gray-50">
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
              src="/Project Costs & Receipts icon.png"
              alt="Project Costs & Receipts"
              className="w-8 h-8 object-contain"
            />
            <h1 className="text-2xl font-bold text-gray-900">Project Costs & Receipts</h1>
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

        <section className="flex items-center justify-center min-h-[calc(100vh-200px)]">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 w-full max-w-4xl">
            <motion.div
              initial={{ opacity: 0, x: -30 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.5, delay: 0.3 }}
            >
              <WeeklyExpensesCard
                title="Weekly Expenses (Input)"
                iconSrcOrange="/weekly_expenses_input_orangelogo.png"
                iconSrcWhite="/weekly_expenses_input_whitelogo.png"
                onClick={() => navigate('/weekly-expenses-input')}
              />
            </motion.div>

            <motion.div
              initial={{ opacity: 0, x: 30 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.5, delay: 0.4 }}
            >
              <WeeklyExpensesCard
                title="Weekly Expenses (Output)"
                iconSrcOrange="/weekly_expenses_output_orangelogo.png"
                iconSrcWhite="/weekly_expenses_output_whitelogo.png"
                onClick={() => navigate('/weekly-expenses-output')}
              />
            </motion.div>
          </div>
        </section>
      </div>
    </div>
  );
}
