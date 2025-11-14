import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Plus } from 'lucide-react';
import { useState } from 'react';
import AddPayrollModal, { PayrollData } from '../../components/EmployeesPayroll/AddPayrollModal';

interface StatCardProps {
  iconSrc: string;
  label: string;
  value: string;
  subtext: string;
  borderColor: string;
}

function StatCard({ iconSrc, label, value, subtext, borderColor }: StatCardProps) {
  return (
    <motion.div
      className="bg-white rounded-xl shadow-md overflow-hidden"
      style={{ borderBottom: `4px solid ${borderColor}` }}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      whileHover={{ y: -4, boxShadow: "0 12px 24px rgba(0,0,0,0.12)" }}
    >
      <div className="p-6 flex items-center gap-4">
        <div className="flex-shrink-0">
          <img src={iconSrc} alt={label} className="w-14 h-14 object-contain" />
        </div>
        <div className="flex-1">
          <p className="text-xs font-bold text-gray-900 uppercase tracking-wide mb-1">{label}</p>
          <p className="text-4xl font-bold text-gray-900 mb-1">{value}</p>
          <p className="text-xs text-gray-600">{subtext}</p>
        </div>
      </div>
    </motion.div>
  );
}

interface PayrollEntry {
  id: string;
  employeeName: string;
  hourlyRate: number;
  hoursWorked: number;
  projectAssigned: string;
  date: string;
  status: 'Paid' | 'Pending';
}

const mockPayrollData: PayrollEntry[] = [
  {
    id: '1',
    employeeName: 'Christine Joyce Dela Cruz',
    hourlyRate: 0.00,
    hoursWorked: 8,
    projectAssigned: 'project name',
    date: 'October 15, 2025',
    status: 'Paid'
  }
];

export default function EmployeesPayroll() {
  const navigate = useNavigate();
  const [payrollEntries, setPayrollEntries] = useState<PayrollEntry[]>(mockPayrollData);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const handleGoBack = () => {
    navigate('/dashboard');
  };

  const handleAddPayroll = () => {
    setIsModalOpen(true);
  };

  const handleModalClose = () => {
    setIsModalOpen(false);
  };

  const handlePayrollSubmit = (payrollData: PayrollData) => {
    const newEntry: PayrollEntry = {
      id: String(payrollEntries.length + 1),
      employeeName: payrollData.employeeName,
      hourlyRate: payrollData.hourlyRate,
      hoursWorked: payrollData.hoursWorked,
      projectAssigned: payrollData.projectAssigned,
      date: new Date(payrollData.date).toLocaleDateString('en-US', {
        month: 'long',
        day: 'numeric',
        year: 'numeric'
      }),
      status: 'Pending'
    };

    setPayrollEntries(prev => [...prev, newEntry]);
    setIsModalOpen(false);
  };

  const handleExport = () => {
    console.log('Export clicked');
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-[1400px] mx-auto px-8 py-6">
        <div className="flex items-center justify-between mb-8">
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.4 }}
          >
            <img
              src="/Logo for dashboard copy.png"
              alt="TRI-STONE Construction Services"
              className="h-12 w-auto"
            />
          </motion.div>

          <motion.h1
            className="text-3xl font-bold text-gray-900"
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.1 }}
          >
            Employees & Payroll
          </motion.h1>

          <motion.button
            onClick={handleGoBack}
            className="bg-[#FA5426] hover:bg-[#E94A1F] text-white rounded-full px-8 py-2.5 font-bold text-sm uppercase tracking-wide shadow-md transition-all duration-200"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.4, delay: 0.2 }}
            whileHover={{ scale: 1.05, boxShadow: "0 10px 25px rgba(250, 84, 38, 0.3)" }}
            whileTap={{ scale: 0.95 }}
          >
            GO BACK
          </motion.button>
        </div>

        <motion.div
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ staggerChildren: 0.1, delayChildren: 0.3 }}
        >
          <StatCard
            iconSrc="/total_employees.png"
            label="TOTAL EMPLOYEES"
            value="15"
            subtext="Active Workers"
            borderColor="#9333EA"
          />
          <StatCard
            iconSrc="/present_today.png"
            label="PRESENT TODAY"
            value="14"
            subtext="99% attendance"
            borderColor="#10B981"
          />
          <StatCard
            iconSrc="/pending_payroll.png"
            label="PENDING PAYROLL"
            value="10k"
            subtext="This Period"
            borderColor="#FDB022"
          />
          <StatCard
            iconSrc="/total_paid.png"
            label="TOTAL PAID (OCT)"
            value="₱20K"
            subtext="Last Payroll"
            borderColor="#EF4444"
          />
        </motion.div>

        <motion.div
          className="bg-white rounded-2xl shadow-lg border border-gray-200 p-8"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.5 }}
        >
          <div className="flex items-center justify-between mb-6">
            <motion.button
              onClick={handleAddPayroll}
              className="bg-[#FA5426] hover:bg-[#E94A1F] text-white rounded-full flex items-center gap-2 px-6 py-3 font-bold text-sm shadow-md transition-all duration-200"
              whileHover={{ scale: 1.05, boxShadow: "0 8px 20px rgba(250, 84, 38, 0.3)" }}
              whileTap={{ scale: 0.95 }}
            >
              <Plus className="w-5 h-5" strokeWidth={3} />
              ADD PAYROLL
            </motion.button>

            <motion.button
              onClick={handleExport}
              className="bg-green-700 hover:bg-green-800 text-white rounded-full px-8 py-3 font-bold text-sm shadow-md transition-all duration-200"
              whileHover={{ scale: 1.05, boxShadow: "0 8px 20px rgba(21, 128, 61, 0.3)" }}
              whileTap={{ scale: 0.95 }}
            >
              EXPORT
            </motion.button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-200">
                <tr>
                  <th className="text-left py-4 px-6 text-sm font-bold text-gray-900">Employee Name</th>
                  <th className="text-left py-4 px-6 text-sm font-bold text-gray-900">Hourly Rate</th>
                  <th className="text-left py-4 px-6 text-sm font-bold text-gray-900">Hours Worked</th>
                  <th className="text-left py-4 px-6 text-sm font-bold text-gray-900">Project Assigned</th>
                  <th className="text-left py-4 px-6 text-sm font-bold text-gray-900">Date</th>
                  <th className="text-left py-4 px-6 text-sm font-bold text-gray-900">Status</th>
                </tr>
              </thead>
              <tbody className="bg-white">
                {payrollEntries.map((entry, index) => (
                  <motion.tr
                    key={entry.id}
                    className="border-b border-gray-200 hover:bg-gray-50 transition-colors"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.6 + index * 0.05 }}
                  >
                    <td className="py-4 px-6 text-sm text-gray-900">{entry.employeeName}</td>
                    <td className="py-4 px-6 text-sm text-gray-900">{entry.hourlyRate.toFixed(2)}</td>
                    <td className="py-4 px-6 text-sm text-gray-900">{entry.hoursWorked}</td>
                    <td className="py-4 px-6 text-sm text-gray-900">{entry.projectAssigned}</td>
                    <td className="py-4 px-6 text-sm text-gray-900">{entry.date}</td>
                    <td className="py-4 px-6 text-sm text-gray-900">{entry.status}</td>
                  </motion.tr>
                ))}
              </tbody>
            </table>
          </div>
        </motion.div>
      </div>

      <AddPayrollModal
        isOpen={isModalOpen}
        onClose={handleModalClose}
        onSubmit={handlePayrollSubmit}
      />
    </div>
  );
}
