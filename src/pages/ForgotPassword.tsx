import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';

function ForgotPassword() {
  const navigate = useNavigate();
  const [hoveredButton, setHoveredButton] = useState<'otp' | 'security' | null>(null);

  const handleMethodSelect = (method: 'otp' | 'security') => {
    if (method === 'otp') {
      navigate('/verify-otp');
    } else {
      navigate('/security-question');
    }
  };

  const handleReturnToLogin = () => {
    navigate('/');
  };

  return (
    <div className="min-h-screen w-full relative overflow-hidden flex items-center justify-center">
      <div className="absolute inset-0 bg-[url('/bg.jpg')] bg-cover bg-center"></div>
      <div className="absolute inset-0 bg-black/40 backdrop-blur-[2px]"></div>

      <div className="relative z-10 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 flex flex-col items-center justify-center min-h-screen">

        <motion.div
          className="text-center mb-8"
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <div className="inline-flex items-center justify-center">
            <img
              src="/logo on the log in copy.png"
              alt="TRI-STONE Construction Services"
              className="h-20 sm:h-24 w-auto drop-shadow-2xl"
            />
          </div>
        </motion.div>

        <motion.div
          className="w-full max-w-md"
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.4, delay: 0.2 }}
        >
          <div className="bg-white rounded-xl shadow-2xl p-10 transition-all duration-300">

            <div className="text-center mb-8">
              <h1 className="text-3xl font-bold text-[#1E1E1E] mb-3">
                Forgot Password
              </h1>
              <p className="text-sm text-gray-700 leading-relaxed">
                Select preferred password recovery option:<br />
                OTP or Security Question.
              </p>
            </div>

            <div className="space-y-4 mb-6">
              <motion.button
                onClick={() => handleMethodSelect('otp')}
                onMouseEnter={() => setHoveredButton('otp')}
                onMouseLeave={() => setHoveredButton(null)}
                className="w-full bg-[#FA5426] hover:bg-[#E94A1F] text-white font-bold py-4 px-6 rounded-lg transition-all duration-300 transform hover:scale-[1.02] hover:shadow-xl active:scale-[0.98]"
                whileHover={{ y: -2 }}
                whileTap={{ scale: 0.98 }}
              >
                Send OTP
              </motion.button>

              <motion.button
                onClick={() => handleMethodSelect('security')}
                onMouseEnter={() => setHoveredButton('security')}
                onMouseLeave={() => setHoveredButton(null)}
                className="w-full bg-[#FA5426] hover:bg-[#E94A1F] text-white font-bold py-4 px-6 rounded-lg transition-all duration-300 transform hover:scale-[1.02] hover:shadow-xl active:scale-[0.98]"
                whileHover={{ y: -2 }}
                whileTap={{ scale: 0.98 }}
              >
                Security Question
              </motion.button>
            </div>

            <div className="text-center">
              <button
                type="button"
                onClick={handleReturnToLogin}
                className="text-sm text-[#1E1E1E] hover:text-[#FA5426] transition-colors duration-200 font-medium"
              >
                Return to log in
              </button>
            </div>
          </div>
        </motion.div>

        <motion.div
          className="mt-10 text-center"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.5, delay: 0.4 }}
        >
          <p className="text-white text-sm drop-shadow-lg">
            Tri-stone Construction Services | All Rights Reserved
          </p>
        </motion.div>
      </div>
    </div>
  );
}

export default ForgotPassword;
