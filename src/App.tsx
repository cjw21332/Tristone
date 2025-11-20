import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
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
import EmployeesPayroll from './pages/EmployeesPayroll';
import ExpenseSummary from './pages/ExpenseSummary';
import ExpenseReviewApproval from './pages/ExpenseReviewApproval';
import InventoryMaterials from './pages/InventoryMaterials';
import ReportsAnalytics from './pages/ReportsAnalytics';

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<Login />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="/verify-otp" element={<VerifyOTP />} />
        <Route path="/security-question" element={<SecurityQuestion />} />
        <Route path="/create-new-password" element={<CreateNewPassword />} />
        <Route path="/portfolio-management" element={<PortfolioManagement />} />
        <Route path="/project-progress/:projectId" element={<ProjectProgress />} />
        <Route path="/project-progress-detailed/:projectId" element={<OldProjectProgress />} />
        <Route path="/project-progress-entry" element={<ProjectProgressEntry />} />
        <Route path="/progress-entry/:reportId" element={<ProgressEntry />} />
        <Route path="/project-costs-receipts" element={<ProjectCostsReceipts />} />
        <Route path="/weekly-expenses-input" element={<WeeklyExpensesInput />} />
        <Route path="/weekly-expenses-form" element={<WeeklyExpensesForm />} />
        <Route path="/weekly-expenses-output" element={<WeeklyExpensesOutput />} />
        <Route path="/review-approve-costs" element={<ReviewApproveCosts />} />
        <Route path="/employees-payroll" element={<EmployeesPayroll />} />
        <Route path="/expense-summary" element={<ExpenseSummary />} />
        <Route path="/expense-review-approval" element={<ExpenseReviewApproval />} />
        <Route path="/inventory-materials" element={<InventoryMaterials />} />
        <Route path="/reports-analytics" element={<ReportsAnalytics />} />
      </Routes>
    </Router>
  );
}

export default App;
