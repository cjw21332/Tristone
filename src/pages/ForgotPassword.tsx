import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import ErrorModal from '../components/ErrorModal';
import { API_BASE_URL } from '../utils/apiConfig';

function ForgotPassword() {
  const navigate = useNavigate();
  const [hoveredButton, setHoveredButton] = useState<'otp' | 'security' | null>(null);
  const [isRequestingOTP, setIsRequestingOTP] = useState(false);
  const [errorModal, setErrorModal] = useState({ isOpen: false, message: '', title: 'Error' });

  const handleMethodSelect = async (method: 'otp' | 'security') => {
    if (method === 'otp') {
      setIsRequestingOTP(true);
      try {
        // Request OTP from backend
        const response = await fetch(`${API_BASE_URL}/api/request-otp`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            email: 'waletcharlesjames3@gmail.com'
          })
        });

        const result = await response.json();

        if (result.success) {
          // Navigate to OTP verification page
          navigate('/verify-otp', { state: { email: result.email } });
        } else {
          setErrorModal({
            isOpen: true,
            title: 'OTP Request Failed',
            message: result.message || 'Unable to send OTP. Please try again.'
          });
        }
      } catch (err) {
        console.error('Error requesting OTP:', err);
        setErrorModal({
          isOpen: true,
          title: 'Connection Error',
          message: 'Failed to request OTP. Please check your connection and try again.'
        });
      } finally {
        setIsRequestingOTP(false);
      }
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

      <div className="relative z-10 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex flex-col items-center justify-center min-h-screen">

        <motion.div
          className="text-center mb-4"
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <div className="inline-flex items-center justify-center">
            <img
              src="/for-login-logo.png"
              alt="TRI-STONE Construction Services"
              className="h-28 sm:h-32 w-auto drop-shadow-2xl"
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
                disabled={isRequestingOTP}
                className="w-full bg-[#FA5426] hover:bg-[#E94A1F] disabled:opacity-50 disabled:cursor-not-allowed text-white font-bold py-4 px-6 rounded-lg transition-all duration-300 transform hover:scale-[1.02] hover:shadow-xl active:scale-[0.98]"
                whileHover={{ y: -2 }}
                whileTap={{ scale: 0.98 }}
              >
                {isRequestingOTP ? 'Sending OTP...' : 'Send OTP'}
              </motion.button>

              <motion.button
                onClick={() => handleMethodSelect('security')}
                onMouseEnter={() => setHoveredButton('security')}
                onMouseLeave={() => setHoveredButton(null)}
                disabled={isRequestingOTP}
                className="w-full bg-[#FA5426] hover:bg-[#E94A1F] disabled:opacity-50 disabled:cursor-not-allowed text-white font-bold py-4 px-6 rounded-lg transition-all duration-300 transform hover:scale-[1.02] hover:shadow-xl active:scale-[0.98]"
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

      <ErrorModal
        isOpen={errorModal.isOpen}
        onClose={() => setErrorModal({ isOpen: false, message: '', title: 'Error' })}
        message={errorModal.message}
        title={errorModal.title}
      />
    </div>
  );
}

export default ForgotPassword;
