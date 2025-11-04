import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Login from './pages/Login';
import ForgotPassword from './pages/ForgotPassword';
import VerifyOTP from './pages/VerifyOTP';
import SecurityQuestion from './pages/SecurityQuestion';
import CreateNewPassword from './pages/CreateNewPassword';
import Dashboard from './pages/Dashboard';
import PortfolioManagement from './pages/PortfolioManagement';
import ProjectProgress from './pages/PortfolioManagement/ProjectProgress';
import ProjectProgressEntry from './pages/PortfolioManagement/ProjectProgressEntry';
import { useEffect } from 'react';

function App() {
  useEffect(() => {
    const testConnection = async () => {
      try {
        const res = await fetch('http://localhost:5000/test-db');
        const data = await res.json();
        console.log(data.message); // should print “Database connected successfully”
      } catch (error) {
        console.error('Connection failed:', error);
      }
    };
    testConnection();
  }, []);

  return (
    <Router>
      <Routes>
        <Route path="/" element={<Login />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="/verify-otp" element={<VerifyOTP />} />
        <Route path="/security-question" element={<SecurityQuestion />} />
        <Route path="/create-new-password" element={<CreateNewPassword />} />
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/portfolio-management" element={<PortfolioManagement />} />
        <Route path="/project-progress/:projectId" element={<ProjectProgress />} />
        <Route path="/project-progress-entry" element={<ProjectProgressEntry />} />
      </Routes>
    </Router>
  );
}

export default App;
