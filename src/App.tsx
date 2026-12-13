import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { MotionConfig } from 'framer-motion';
import { TooltipProvider } from '@/components/ui/shadcn/tooltip';
import RequireAuth from './components/layout/RequireAuth';
import ErrorBoundary from './components/layout/ErrorBoundary';
import Login from './pages/Login';
import ForgotPassword from './pages/ForgotPassword';
import VerifyOTP from './pages/VerifyOTP';
import SecurityQuestion from './pages/SecurityQuestion';
import CreateNewPassword from './pages/CreateNewPassword';
import Dashboard from './pages/Dashboard';
import ProjectList from './pages/portfolio/ProjectList';
import ProjectDetail from './pages/portfolio/ProjectDetail';
import EntryDetail from './pages/portfolio/EntryDetail';
import Costs from './pages/Costs';
import Employees from './pages/Employees';
import Payroll from './pages/Payroll';
import PayrollRunDetail from './pages/PayrollRunDetail';
import Inventory from './pages/Inventory';
import Reports from './pages/Reports';
import Settings from './pages/Settings';
import { ToastProvider } from './lib/toast';
import { useSettings } from './lib/models';
import { setCurrency } from './lib/dates';
import { useApplyTheme } from './lib/theme';

export default function App() {
  const { settings } = useSettings();
  setCurrency(settings.currency);
  useApplyTheme(settings.theme);

  return (
    <MotionConfig reducedMotion="user">
      <TooltipProvider delayDuration={200}>
        <ToastProvider>
          <ErrorBoundary>
          <BrowserRouter>
            {/* key: re-render every page with the new currency format */}
            <Routes key={settings.currency}>
              <Route path="/" element={<Login />} />
              <Route path="/forgot-password" element={<ForgotPassword />} />
              <Route path="/verify-otp" element={<VerifyOTP />} />
              <Route path="/security-question" element={<SecurityQuestion />} />
              <Route path="/create-new-password" element={<CreateNewPassword />} />

              <Route element={<RequireAuth />}>
                <Route path="/dashboard" element={<Dashboard />} />
                <Route path="/portfolio-management" element={<ProjectList />} />
                <Route path="/portfolio-management/:projectId" element={<ProjectDetail />} />
                <Route path="/portfolio-management/:projectId/entries/:entryId" element={<EntryDetail />} />
                <Route path="/costs" element={<Costs />} />
                <Route path="/employees" element={<Employees />} />
                <Route path="/payroll" element={<Payroll />} />
                <Route path="/payroll/:runId" element={<PayrollRunDetail />} />
                <Route path="/inventory" element={<Inventory />} />
                <Route path="/reports" element={<Reports />} />
                <Route path="/settings" element={<Settings />} />
              </Route>

              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </BrowserRouter>
          </ErrorBoundary>
        </ToastProvider>
      </TooltipProvider>
    </MotionConfig>
  );
}
