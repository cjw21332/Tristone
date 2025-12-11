import { useState, useRef, KeyboardEvent } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import { API_BASE_URL } from '../utils/apiConfig';
import SuccessModal from '../components/SuccessModal';
import ErrorModal from '../components/ErrorModal';

function VerifyOTP() {
  const navigate = useNavigate();
  const location = useLocation();
  const [otp, setOtp] = useState(['', '', '', '', '', '']);
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');
  const [isVerifying, setIsVerifying] = useState(false);
  const [email] = useState(location.state?.email || 'waletcharlesjames3@gmail.com');
  const [errorModal, setErrorModal] = useState({ isOpen: false, message: '', title: 'Error' });

  const inputRefs = [
    useRef<HTMLInputElement>(null),
    useRef<HTMLInputElement>(null),
    useRef<HTMLInputElement>(null),
    useRef<HTMLInputElement>(null),
    useRef<HTMLInputElement>(null),
    useRef<HTMLInputElement>(null),
  ];

  const handleChange = (index: number, value: string) => {
    if (!/^\d*$/.test(value)) return;

    const newOtp = [...otp];
    newOtp[index] = value.slice(-1);
    setOtp(newOtp);

    if (value && index < 5) {
      inputRefs[index + 1].current?.focus();
    }
  };

  const handleKeyDown = (index: number, e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Backspace' && !otp[index] && index > 0) {
      inputRefs[index - 1].current?.focus();
    }
  };

  const handlePaste = (e: React.ClipboardEvent) => {
    e.preventDefault();
    const pastedData = e.clipboardData.getData('text').slice(0, 6);
    const newOtp = [...otp];

    for (let i = 0; i < pastedData.length; i++) {
      if (/^\d$/.test(pastedData[i])) {
        newOtp[i] = pastedData[i];
      }
    }

    setOtp(newOtp);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Check if all OTP fields are filled
    if (otp.some(digit => !digit)) {
      setErrorModal({
        isOpen: true,
        title: 'Incomplete OTP',
        message: 'Please enter all 6 digits of the OTP'
      });
      return;
    }
    
    const otpCode = otp.join('');
    setIsVerifying(true);

    try {
      // Call backend to verify OTP
      const response = await fetch(`${API_BASE_URL}/api/verify-otp`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          email: email,
          otp: otpCode
        })
      });

      const result = await response.json();

      if (result.success) {
        // Store reset token for use in password reset
        sessionStorage.setItem('reset_token', result.reset_token);
        setSuccessMessage('OTP verified successfully!');
        setShowSuccessModal(true);
      } else {
        setErrorModal({
          isOpen: true,
          title: 'OTP Verification Failed',
          message: result.message || 'Invalid or expired OTP. Please try again.'
        });
      }
    } catch (err) {
      console.error('Error verifying OTP:', err);
      setErrorModal({
        isOpen: true,
        title: 'Connection Error',
        message: 'Failed to verify OTP. Please check your connection and try again.'
      });
    } finally {
      setIsVerifying(false);
    }
  };

  const handleResendOTP = async () => {
    setOtp(['', '', '', '', '', '']);
    inputRefs[0].current?.focus();

    try {
      // Call backend to request new OTP
      const response = await fetch(`${API_BASE_URL}/api/request-otp`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          email: email
        })
      });

      const result = await response.json();

      if (result.success) {
        setSuccessMessage('A new OTP has been sent to your email.');
        setShowSuccessModal(true);
      } else {
        setErrorModal({
          isOpen: true,
          title: 'Resend Failed',
          message: result.message || 'Failed to resend OTP. Please try again.'
        });
      }
    } catch (err) {
      console.error('Error resending OTP:', err);
      setErrorModal({
        isOpen: true,
        title: 'Connection Error',
        message: 'Failed to resend OTP. Please try again.'
      });
    }
  };

  const handleSuccessClose = () => {
    setShowSuccessModal(false);
    if (successMessage.includes('verified')) {
      setTimeout(() => {
        navigate('/create-new-password', { state: { method: 'otp' } });
      }, 300);
    }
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
                Verify OTP
              </h1>
              <p className="text-sm text-gray-700 leading-relaxed">
                We've sent an OTP to your email. Enter it<br />
                below to continue.
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-6">

              <div className="flex justify-center gap-2">
                {otp.map((digit, index) => (
                  <motion.input
                    key={index}
                    ref={inputRefs[index]}
                    type="text"
                    inputMode="numeric"
                    maxLength={1}
                    value={digit}
                    onChange={(e) => handleChange(index, e.target.value)}
                    onKeyDown={(e) => handleKeyDown(index, e)}
                    onPaste={handlePaste}
                    className="w-12 h-12 text-center text-xl font-bold border-2 border-[#FA5426] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#FA5426] focus:border-[#FA5426] transition-all duration-200 text-[#1E1E1E]"
                    whileFocus={{ scale: 1.05 }}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.3, delay: index * 0.05 }}
                  />
                ))}
              </div>

              <div className="text-center text-sm">
                <span className="text-gray-700">Didn't receive the OTP? </span>
                <button
                  type="button"
                  onClick={handleResendOTP}
                  className="text-[#FA5426] hover:text-[#E94A1F] font-semibold transition-colors duration-200"
                >
                  Resend OTP
                </button>
              </div>

              <motion.button
                type="submit"
                disabled={isVerifying}
                className="w-full bg-[#FA5426] hover:bg-[#E94A1F] disabled:opacity-50 disabled:cursor-not-allowed text-white font-bold py-4 px-6 rounded-lg transition-all duration-300 transform hover:scale-[1.02] hover:shadow-xl active:scale-[0.98]"
                whileHover={{ y: -2 }}
                whileTap={{ scale: 0.98 }}
              >
                {isVerifying ? 'Verifying...' : 'Verify'}
              </motion.button>

              <p className="text-center text-xs text-gray-600">
                For authorized administrators only.
              </p>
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
        message={successMessage}
      />

      <ErrorModal
        isOpen={errorModal.isOpen}
        onClose={() => setErrorModal({ isOpen: false, message: '', title: 'Error' })}
        message={errorModal.message}
        title={errorModal.title}
      />
    </div>
  );
}

export default VerifyOTP;
