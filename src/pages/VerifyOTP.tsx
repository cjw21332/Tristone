import { useState, useRef, KeyboardEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import SuccessModal from '../components/SuccessModal';

function VerifyOTP() {
  const navigate = useNavigate();
  const [otp, setOtp] = useState(['', '', '', '', '', '']);
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');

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
    setSuccessMessage('OTP verified successfully!');
    setShowSuccessModal(true);
  };

  const handleResendOTP = () => {
    setOtp(['', '', '', '', '', '']);
    inputRefs[0].current?.focus();
    setSuccessMessage('A new OTP has been sent to your email.');
    setShowSuccessModal(true);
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
                className="w-full bg-[#FA5426] hover:bg-[#E94A1F] text-white font-bold py-4 px-6 rounded-lg transition-all duration-300 transform hover:scale-[1.02] hover:shadow-xl active:scale-[0.98]"
                whileHover={{ y: -2 }}
                whileTap={{ scale: 0.98 }}
              >
                Verify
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
    </div>
  );
}

export default VerifyOTP;
