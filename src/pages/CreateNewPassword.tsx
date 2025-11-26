import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import SuccessModal from '../components/SuccessModal';

function CreateNewPassword() {
  const navigate = useNavigate();
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showSuccessModal, setShowSuccessModal] = useState(false);

  const hasMinLength = newPassword.length >= 8;
  const hasUppercase = /[A-Z]/.test(newPassword);
  const hasLowercase = /[a-z]/.test(newPassword);
  const hasNumber = /[0-9]/.test(newPassword);
  const hasSpecialChar = /[!@#$%^&*(),.?":{}|<>]/.test(newPassword);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setShowSuccessModal(true);
  };

  const handleSuccessClose = () => {
    setShowSuccessModal(false);
    setTimeout(() => {
      navigate('/');
    }, 300);
  };

  const handleReturnToLogin = () => {
    navigate('/');
  };

  const RequirementItem = ({ met, text }: { met: boolean; text: string }) => (
    <div className="flex items-start gap-1.5 text-xs">
      <span className={`mt-0.5 font-bold ${met ? 'text-green-600' : 'text-red-600'}`}>
        {met ? '✓' : '✗'}
      </span>
      <span className={met ? 'text-green-600' : 'text-red-600'}>{text}</span>
    </div>
  );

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
              <h1 className="text-3xl font-bold text-[#1E1E1E] mb-2">
                Create New Password
              </h1>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5">

              <div className="space-y-2">
                <label
                  htmlFor="newPassword"
                  className="block text-xs font-bold text-[#1E1E1E] uppercase tracking-wide"
                >
                  New Password
                </label>
                <motion.input
                  id="newPassword"
                  type="password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  className="w-full px-4 py-3 border-2 border-[#FA5426] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#FA5426] focus:border-[#FA5426] transition-all duration-200 text-[#1E1E1E]"
                  required
                  whileFocus={{ scale: 1.01 }}
                />
              </div>

              <div className="space-y-2">
                <label
                  htmlFor="confirmPassword"
                  className="block text-xs font-bold text-[#1E1E1E] uppercase tracking-wide"
                >
                  Re-enter Password
                </label>
                <motion.input
                  id="confirmPassword"
                  type="password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className="w-full px-4 py-3 border-2 border-[#FA5426] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#FA5426] focus:border-[#FA5426] transition-all duration-200 text-[#1E1E1E]"
                  required
                  whileFocus={{ scale: 1.01 }}
                />
              </div>

              <div className="bg-gray-50 rounded-lg p-4 space-y-1.5">
                <p className="text-xs font-bold text-[#1E1E1E] mb-2">Must contain:</p>
                <RequirementItem met={hasMinLength} text="8 characters or more" />
                <RequirementItem met={hasUppercase} text="Uppercase" />
                <RequirementItem met={hasLowercase} text="Lowercase" />
                <RequirementItem met={hasNumber} text="Number" />
                <RequirementItem met={hasSpecialChar} text="Special character" />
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
        message="Your password has been changed successfully!"
      />
    </div>
  );
}

export default CreateNewPassword;
