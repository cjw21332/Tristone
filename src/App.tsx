import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import Login from './pages/Login';
import ForgotPassword from './pages/ForgotPassword';
import VerifyOTP from './pages/VerifyOTP';
import SecurityQuestion from './pages/SecurityQuestion';
import CreateNewPassword from './pages/CreateNewPassword';
import PortfolioManagement from './pages/PortfolioManagement';
import ProjectProgress from './pages/PortfolioManagement/ProjectProgress';
import OldProjectProgress from './pages/PortfolioManagement/ProjectProgress/index';
import ProjectProgressEntry from './pages/PortfolioManagement/ProjectProgressEntry';
import ProgressEntry from './pages/ProgressEntry';
import ProjectCostsReceipts from './pages/ProjectCostsReceipts';
import WeeklyExpensesInput from './pages/WeeklyExpensesInput';
import WeeklyExpensesForm from './pages/WeeklyExpensesForm';
import WeeklyExpensesOutput from './pages/WeeklyExpensesOutput';
import ReviewApproveCosts from './pages/ReviewApproveCosts';
import EmployeesPayroll from './pages/EmployeesPayroll/index';
import ExpenseSummary from './pages/ExpenseSummary';
import ExpenseReviewApproval from './pages/ExpenseReviewApproval';
import InventoryMaterials from './pages/InventoryMaterials';
import ReportsAnalytics from './pages/ReportsAnalytics';
import ComprehensiveReports from './pages/ReportsAnalytics/Comprehensive';
import Contacts from './pages/Contacts';

function App() {
  return (
    <AuthProvider>
      <Router>
        <Routes>
          <Route path="/" element={<Login />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />
          <Route path="/verify-otp" element={<VerifyOTP />} />
          <Route path="/security-question" element={<SecurityQuestion />} />
          <Route path="/create-new-password" element={<CreateNewPassword />} />
          <Route path="/portfolio-management" element={<ProtectedRoute><PortfolioManagement /></ProtectedRoute>} />
          <Route path="/project-progress/:projectId" element={<ProtectedRoute><ProjectProgress /></ProtectedRoute>} />
          <Route path="/project-progress-detailed/:projectId" element={<ProtectedRoute><OldProjectProgress /></ProtectedRoute>} />
          <Route path="/project-progress-entry" element={<ProtectedRoute><ProjectProgressEntry /></ProtectedRoute>} />
          <Route path="/progress-entry/:reportId" element={<ProtectedRoute><ProgressEntry /></ProtectedRoute>} />
          <Route path="/project-costs-receipts" element={<ProtectedRoute><ProjectCostsReceipts /></ProtectedRoute>} />
          <Route path="/weekly-expenses-input" element={<ProtectedRoute><WeeklyExpensesInput /></ProtectedRoute>} />
          <Route path="/weekly-expenses-form" element={<ProtectedRoute><WeeklyExpensesForm /></ProtectedRoute>} />
          <Route path="/weekly-expenses-output" element={<ProtectedRoute><WeeklyExpensesOutput /></ProtectedRoute>} />
          <Route path="/review-approve-costs" element={<ProtectedRoute><ReviewApproveCosts /></ProtectedRoute>} />
          <Route path="/employees-payroll" element={<ProtectedRoute><EmployeesPayroll /></ProtectedRoute>} />
          <Route path="/expense-summary" element={<ProtectedRoute><ExpenseSummary /></ProtectedRoute>} />
          <Route path="/expense-review-approval" element={<ProtectedRoute><ExpenseReviewApproval /></ProtectedRoute>} />
          <Route path="/inventory-materials" element={<ProtectedRoute><InventoryMaterials /></ProtectedRoute>} />
          <Route path="/reports-analytics" element={<ProtectedRoute><ReportsAnalytics /></ProtectedRoute>} />
          <Route path="/reports-comprehensive" element={<ProtectedRoute><ComprehensiveReports /></ProtectedRoute>} />
          <Route path="/contacts" element={<ProtectedRoute><Contacts /></ProtectedRoute>} />
        </Routes>
      </Router>
    </AuthProvider>
  );
}

export default App;
