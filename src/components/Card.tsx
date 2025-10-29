import { motion } from 'framer-motion';
import { ArrowUpRight } from 'lucide-react';
import { useState } from 'react';

interface CardProps {
  title: string;
  iconSrc: string;
  variant?: 'gradient' | 'default';
  className?: string;
  onClick?: () => void;
}

export default function Card({ title, iconSrc, variant = 'default', className = '', onClick }: CardProps) {
  const isGradient = variant === 'gradient';
  const [isHovered, setIsHovered] = useState(false);

  const getBackgroundStyle = () => {
    if (isGradient || isHovered) {
      return {
        backgroundImage: 'linear-gradient(180deg, #FA5426 0%, #F57611 100%)'
      };
    }
    return {
      backgroundColor: '#FFFFFF'
    };
  };

  return (
    <motion.button
      role="button"
      aria-label={`Open ${title}`}
      tabIndex={0}
      onClick={onClick}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      style={getBackgroundStyle()}
      className={`
        group relative rounded-2xl p-6 shadow-md
        ${isGradient || isHovered ? 'text-white' : 'text-[#FA5426]'}
        focus:outline-none focus:ring-2 focus:ring-orange-300
        transition-all duration-300 ease-in-out
        hover:scale-[1.03] hover:shadow-xl
        ${className}
      `}
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
    >
      <div className="flex items-start gap-4">
        <div className="flex-none">
          <img
            src={iconSrc}
            alt={`${title} icon`}
            className="w-12 h-12 md:w-14 md:h-14 object-contain transition-all duration-300"
          />
        </div>
        <div className="flex-1 text-left mt-1">
          <h3 className={`text-base md:text-lg font-bold transition-colors duration-300 ${isGradient || isHovered ? 'text-white' : 'text-slate-900'}`}>
            {title}
          </h3>
        </div>
      </div>

      <div
        className={`absolute top-4 right-4 w-9 h-9 rounded-full flex items-center justify-center transition-all duration-300 ${
          isGradient || isHovered ? 'bg-white/20 border border-white/30' : 'bg-orange-50'
        }`}
      >
        <ArrowUpRight
          className={`transition-colors duration-300 w-5 h-5 ${isGradient || isHovered ? 'text-white' : 'text-[#FA5426]'}`}
          strokeWidth={2.5}
        />
      </div>
    </motion.button>
  );
}
