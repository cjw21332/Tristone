import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import SuccessModal from '../components/SuccessModal';
import ErrorModal from '../components/ErrorModal';

function SecurityQuestion() {
  const navigate = useNavigate();
  const [answer, setAnswer] = useState('');
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [errorModal, setErrorModal] = useState({ isOpen: false, message: '', title: 'Error' });

  const SECURITY_ANSWER = 'Franco';

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Validate the security answer (case-insensitive)
    if (answer.trim().toLowerCase() === SECURITY_ANSWER.toLowerCase()) {
      setShowSuccessModal(true);
    } else {
      setErrorModal({
        isOpen: true,
        title: 'Incorrect Answer',
        message: 'The answer you provided is incorrect. Please try again.'
      });
      setAnswer('');
    }
  };

  const handleErrorClose = () => {
    setErrorModal({ isOpen: false, message: '', title: 'Error' });
  };

  const handleSuccessClose = () => {
    setShowSuccessModal(false);
    setTimeout(() => {
      navigate('/create-new-password', { state: { method: 'security' } });
    }, 300);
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
                Provide your security answer to continue the<br />
                password recovery process.
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-6">

              <div className="space-y-3">
                <label
                  htmlFor="answer"
                  className="block text-sm font-bold text-[#1E1E1E]"
                >
                  What is your oldest sibling's middle name?
                </label>
                <motion.input
                  id="answer"
                  type="text"
                  value={answer}
                  onChange={(e) => setAnswer(e.target.value)}
                  className="w-full px-4 py-3 border-2 border-[#FA5426] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#FA5426] focus:border-[#FA5426] transition-all duration-200 text-[#1E1E1E] placeholder-gray-400"
                  placeholder="Type your answer"
                  required
                  whileFocus={{ scale: 1.01 }}
                />
              </div>

              <motion.button
                type="submit"
                className="w-full bg-[#FA5426] hover:bg-[#E94A1F] text-white font-bold py-4 px-6 rounded-lg transition-all duration-300 transform hover:scale-[1.02] hover:shadow-xl active:scale-[0.98]"
                whileHover={{ y: -2 }}
                whileTap={{ scale: 0.98 }}
              >
                Confirm
              </motion.button>

              <div className="text-center">
                <button
                  type="button"
                  onClick={handleReturnToLogin}
                  className="text-sm text-[#1E1E1E] hover:text-[#FA5426] transition-colors duration-200 font-medium"
                >
                  Return to log in
                </button>
              </div>
            </form>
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

      <SuccessModal
        isOpen={showSuccessModal}
        onClose={handleSuccessClose}
        message="Security question answered correctly!"
      />

      <ErrorModal
        isOpen={errorModal.isOpen}
        onClose={handleErrorClose}
        title={errorModal.title}
        message={errorModal.message}
      />
    </div>
  );
}

export default SecurityQuestion;
