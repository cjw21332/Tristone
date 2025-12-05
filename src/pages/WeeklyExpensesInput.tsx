import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowUpRight } from 'lucide-react';
import { useState } from 'react';

interface ExpenseCardProps {
  title: string;
  iconSrcOrange: string;
  iconSrcWhite: string;
  onClick?: () => void;
  variant?: 'default' | 'gradient';
}

function ExpenseCard({ title, iconSrcOrange, iconSrcWhite, onClick, variant = 'default' }: ExpenseCardProps) {
  const [isHovered, setIsHovered] = useState(false);

  const getBackgroundStyle = () => {
    if (variant === 'gradient' || isHovered) {
      return {
        backgroundImage: 'linear-gradient(135deg, #FA5426 0%, #F57611 100%)'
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
        ${variant === 'gradient' || isHovered
          ? 'text-white shadow-2xl'
          : 'text-[#1E1E1E] border-2 border-gray-200 shadow-lg'
        }
        rounded-[32px] p-10 relative cursor-pointer transition-all duration-300 ease-in-out
        flex flex-col justify-center items-center min-h-[280px]
      `}
      whileHover={{ scale: 1.02, y: -4 }}
      transition={{ duration: 0.3, ease: "easeOut" }}
    >
      <div className="absolute top-6 right-6">
        <motion.div
          className={`
            w-10 h-10 rounded-full flex items-center justify-center transition-all duration-300 ease-in-out border-2
            ${variant === 'gradient' || isHovered ? 'border-white/40 bg-white/10' : 'border-[#FA5426] bg-transparent'}
          `}
        >
          <ArrowUpRight
            className={`w-5 h-5 transition-colors duration-300 ease-in-out ${variant === 'gradient' || isHovered ? 'text-white' : 'text-[#FA5426]'}`}
            strokeWidth={2.5}
          />
        </motion.div>
      </div>

      <div className="flex flex-col items-center justify-center flex-1">
        <div className="mb-6 relative w-20 h-20">
          <motion.img
            src={iconSrcOrange}
            alt={title}
            className="object-contain w-20 h-20 absolute inset-0"
            initial={{ opacity: 1 }}
            animate={{
              opacity: variant === 'gradient' || isHovered ? 0 : 1,
              scale: variant === 'gradient' || isHovered ? 0.85 : 1
            }}
            transition={{ duration: 0.3, ease: "easeInOut" }}
          />
          <motion.img
            src={iconSrcWhite}
            alt={title}
            className="object-contain w-20 h-20 absolute inset-0"
            initial={{ opacity: 0 }}
            animate={{
              opacity: variant === 'gradient' || isHovered ? 1 : 0,
              scale: variant === 'gradient' || isHovered ? 1 : 0.85
            }}
            transition={{ duration: 0.3, ease: "easeInOut" }}
          />
        </div>

        <h2 className="font-bold leading-snug text-[19px] text-center transition-colors duration-300 max-w-[260px]">
          {title}
        </h2>
      </div>
    </motion.div>
  );
}

export default function WeeklyExpensesInput() {
  const navigate = useNavigate();

  const handleGoBack = () => {
    navigate('/project-costs-receipts');
  };

  return (
    <div className="min-h-screen bg-white">
      <div className="max-w-6xl mx-auto px-8 py-6">
        <div className="flex items-center justify-between mb-12">
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.4 }}
          >
            <img
              src="/for-login-logo.png"
              alt="TRI-STONE Construction Services"
              className="h-20 w-auto drop-shadow-lg"
            />
          </motion.div>

          <motion.h1
            className="text-2xl font-bold text-gray-900"
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.1 }}
          >
            Weekly Expenses Input
          </motion.h1>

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
              <ExpenseCard
                title="Weekly Expenses & Upload Receipt"
                iconSrcOrange="/weekly_expenses_input_orangelogo.png"
                iconSrcWhite="/weekly_expenses_input_whitelogo.png"
                onClick={() => navigate('/weekly-expenses-form')}
              />
            </motion.div>

            <motion.div
              initial={{ opacity: 0, x: 30 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.5, delay: 0.4 }}
            >
              <ExpenseCard
                title="Review and Approve Costs & Generate Expenses Report"
                iconSrcOrange="/review_orangelogo.png"
                iconSrcWhite="/review_whitelogo.png"
                onClick={() => navigate('/review-approve-costs')}
              />
            </motion.div>
          </div>
        </section>
      </div>
    </div>
  );
}
