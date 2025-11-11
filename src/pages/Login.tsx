import { useState } from 'react';
import { Eye, EyeOff } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import SuccessModal from '../components/SuccessModal';

function Login() {
  const navigate = useNavigate();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [showSuccessModal, setShowSuccessModal] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      const response = await fetch('http://localhost:5000/api/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email: username, password }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        alert(errorData.error || 'Login failed');
        setIsLoading(false);
        return;
      }

      const data = await response.json();
      localStorage.setItem('user', JSON.stringify(data.user));
      setIsLoading(false);
      setShowSuccessModal(true);
    } catch (error) {
      console.error('Login error:', error);
      alert('Failed to connect to server');
      setIsLoading(false);
    }
  };

  const handleSuccessClose = () => {
    setShowSuccessModal(false);
    setTimeout(() => {
      navigate('/dashboard');
    }, 300);
  };

  const handleForgotPassword = () => {
    navigate('/forgot-password');
  };

  return (
    <div className="min-h-screen w-full relative overflow-hidden flex items-center justify-center">
      <div className="absolute inset-0 bg-[url('/bg.jpg')] bg-cover bg-center"></div>
      <div className="absolute inset-0 bg-black/30 backdrop-blur-sm"></div>

      <div className="relative z-10 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 flex flex-col items-center justify-center min-h-screen">

        <div className="text-center mb-6 sm:mb-8 animate-fadeIn">
          <div className="inline-flex items-center justify-center">
            <img
              src="/logo on the log in copy.png"
              alt="TRI-STONE Construction Services"
              className="h-20 sm:h-24 md:h-28 w-auto drop-shadow-2xl"
            />
          </div>
        </div>

        <div className="w-full max-w-md animate-slideUp">
          <div className="bg-white rounded-2xl shadow-2xl p-8 sm:p-10 transition-all duration-300">

            <div className="text-center mb-8">
              <h1 className="text-2xl sm:text-3xl font-bold text-[#1E1E1E] mb-2">
                Login as Admin
              </h1>
            </div>

            <form onSubmit={handleSubmit} className="space-y-6">

              <div className="space-y-2">
                <label
                  htmlFor="username"
                  className="block text-sm font-bold text-[#1E1E1E] uppercase tracking-wide"
                >
                  Username
                </label>
                <input
                  id="username"
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className="w-full px-4 py-3 border-2 border-[#FA5426] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#FA5426] focus:border-transparent transition-all duration-200 text-[#1E1E1E] placeholder-gray-400"
                  placeholder="Enter your username"
                  required
                />
              </div>

              <div className="space-y-2">
                <label
                  htmlFor="password"
                  className="block text-sm font-bold text-[#1E1E1E] uppercase tracking-wide"
                >
                  Password
                </label>
                <div className="relative">
                  <input
                    id="password"
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full px-4 py-3 border-2 border-[#FA5426] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#FA5426] focus:border-transparent transition-all duration-200 text-[#1E1E1E] placeholder-gray-400 pr-12"
                    placeholder="Enter your password"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-[#FA5426] transition-colors duration-200"
                  >
                    {showPassword ? (
                      <EyeOff className="w-5 h-5" />
                    ) : (
                      <Eye className="w-5 h-5" />
                    )}
                  </button>
                </div>
              </div>

              <div className="text-left">
                <button
                  type="button"
                  onClick={handleForgotPassword}
                  className="text-sm text-[#1E1E1E] hover:text-[#FA5426] transition-colors duration-200 underline"
                >
                  Forgot Password?
                </button>
              </div>

              <button
                type="submit"
                disabled={isLoading}
                className="w-full bg-[#FA5426] hover:bg-[#F57611] text-white font-bold py-3.5 px-6 rounded-lg transition-all duration-300 transform hover:scale-[1.02] active:scale-[0.98] shadow-lg hover:shadow-xl disabled:opacity-70 disabled:cursor-not-allowed disabled:transform-none"
              >
                {isLoading ? (
                  <span className="flex items-center justify-center">
                    <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    Logging in...
                  </span>
                ) : (
                  'Log in'
                )}
              </button>

              <p className="text-center text-xs text-gray-600 mt-4">
                For authorized administrators only.
              </p>
            </form>
          </div>
        </div>

        <div className="mt-8 sm:mt-12 text-center animate-fadeIn">
          <p className="text-white text-sm drop-shadow-lg">
            Tri-stone Construction Services | All Rights Reserved
          </p>
        </div>
      </div>

      <SuccessModal
        isOpen={showSuccessModal}
        onClose={handleSuccessClose}
        message="You have successfully logged in to the system."
      />
    </div>
  );
}

export default Login;
