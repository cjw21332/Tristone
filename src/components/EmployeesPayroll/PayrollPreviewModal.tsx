import { motion } from 'framer-motion';
import { X, Download } from 'lucide-react';

interface PayrollEntry {
  _id: string;
  employeeName: string;
  position: string;
  rate: number;
  overtimeRate: number;
  daysWorked: number;
  regularHours: number;
  overtimeHours: number;
  regularPay: number;
  overtimePay: number;
  totalPay: number;
  dateAdded: string;
}

interface PayrollPreviewModalProps {
  isOpen: boolean;
  payrollEntries: PayrollEntry[];
  onClose: () => void;
  onConfirm: () => void;
  onExportPDF: () => void;
  loading?: boolean;
}

const formatCurrency = (value: number) => `P${value.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',')}`;

const formatDate = (dateString: string) => {
  const date = new Date(dateString);
  return date.toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });
};

export default function PayrollPreviewModal({
  isOpen,
  payrollEntries,
  onClose,
  onConfirm,
  onExportPDF,
  loading = false
}: PayrollPreviewModalProps) {
  if (!isOpen) return null;

  const totalPayroll = payrollEntries.reduce((sum, entry) => sum + entry.totalPay, 0);
  const totalDaysWorked = payrollEntries.reduce((sum, entry) => sum + entry.daysWorked, 0);
  const totalOvertimeHours = payrollEntries.reduce((sum, entry) => sum + entry.overtimeHours, 0);
  const totalRegularHours = payrollEntries.reduce((sum, entry) => sum + entry.regularHours, 0);
  const totalRegularPay = payrollEntries.reduce((sum, entry) => sum + entry.regularPay, 0);
  const totalOvertimePay = payrollEntries.reduce((sum, entry) => sum + entry.overtimePay, 0);

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.95 }}
        className="bg-white rounded-lg shadow-2xl w-full max-w-4xl max-h-[90vh] flex flex-col"
      >
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <div>
            <h2 className="text-2xl font-bold text-gray-900">Payroll Summary Report</h2>
            <p className="text-sm text-gray-600 mt-1">Generated: {formatDate(new Date().toISOString())}</p>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <X className="w-6 h-6 text-gray-500" />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6">
          {/* Statistics */}
          <div className="grid grid-cols-5 gap-4 mb-8">
            <div className="bg-gradient-to-br from-blue-50 to-blue-100 rounded-lg p-4 border border-blue-200">
              <p className="text-sm font-semibold text-blue-900 mb-1">Employees</p>
              <p className="text-2xl font-bold text-blue-600">{payrollEntries.length}</p>
            </div>
            <div className="bg-gradient-to-br from-green-50 to-green-100 rounded-lg p-4 border border-green-200">
              <p className="text-sm font-semibold text-green-900 mb-1">Total Days</p>
              <p className="text-2xl font-bold text-green-600">{totalDaysWorked}</p>
            </div>
            <div className="bg-gradient-to-br from-cyan-50 to-cyan-100 rounded-lg p-4 border border-cyan-200">
              <p className="text-sm font-semibold text-cyan-900 mb-1">Regular Hours</p>
              <p className="text-2xl font-bold text-cyan-600">{totalRegularHours.toFixed(2)}</p>
            </div>
            <div className="bg-gradient-to-br from-orange-50 to-orange-100 rounded-lg p-4 border border-orange-200">
              <p className="text-sm font-semibold text-orange-900 mb-1">Overtime Hours</p>
              <p className="text-2xl font-bold text-orange-600">{totalOvertimeHours.toFixed(2)}</p>
            </div>
            <div className="bg-gradient-to-br from-purple-50 to-purple-100 rounded-lg p-4 border border-purple-200">
              <p className="text-sm font-semibold text-purple-900 mb-1">Total Payroll</p>
              <p className="text-2xl font-bold text-purple-600">{formatCurrency(totalPayroll)}</p>
            </div>
          </div>

          {/* Pay Breakdown */}
          <div className="grid grid-cols-3 gap-4 mb-8">
            <div className="bg-gradient-to-br from-green-50 to-green-100 rounded-lg p-4 border-2 border-green-300">
              <p className="text-sm font-semibold text-green-900 mb-1">Regular Pay</p>
              <p className="text-2xl font-bold text-green-700">{formatCurrency(totalRegularPay)}</p>
            </div>
            <div className="bg-gradient-to-br from-orange-50 to-orange-100 rounded-lg p-4 border-2 border-orange-300">
              <p className="text-sm font-semibold text-orange-900 mb-1">Overtime Pay</p>
              <p className="text-2xl font-bold text-orange-700">{formatCurrency(totalOvertimePay)}</p>
            </div>
            <div className="bg-gradient-to-br from-purple-50 to-purple-100 rounded-lg p-4 border-2 border-purple-300">
              <p className="text-sm font-semibold text-purple-900 mb-1">Grand Total</p>
              <p className="text-2xl font-bold text-purple-700">{formatCurrency(totalPayroll)}</p>
            </div>
          </div>

          {/* Table */}
          <div className="bg-white border border-gray-200 rounded-lg overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gradient-to-r from-gray-50 to-gray-100 border-b border-gray-200">
                  <tr>
                    <th className="px-4 py-3 text-left text-xs font-semibold text-gray-700">Employee Name</th>
                    <th className="px-4 py-3 text-left text-xs font-semibold text-gray-700">Position</th>
                    <th className="px-4 py-3 text-right text-xs font-semibold text-gray-700">Reg Rate</th>
                    <th className="px-4 py-3 text-right text-xs font-semibold text-gray-700">OT Rate</th>
                    <th className="px-4 py-3 text-right text-xs font-semibold text-gray-700">Reg Hrs</th>
                    <th className="px-4 py-3 text-right text-xs font-semibold text-gray-700">OT Hrs</th>
                    <th className="px-4 py-3 text-right text-xs font-semibold text-green-700 bg-green-50">Reg Pay</th>
                    <th className="px-4 py-3 text-right text-xs font-semibold text-orange-700 bg-orange-50">OT Pay</th>
                    <th className="px-4 py-3 text-right text-xs font-semibold text-purple-700 bg-purple-50">Total</th>
                  </tr>
                </thead>
                <tbody>
                  {payrollEntries.map((entry, idx) => (
                    <tr key={entry._id} className={idx % 2 === 0 ? 'bg-white' : 'bg-gray-50'}>
                      <td className="px-4 py-3 text-sm font-medium text-gray-900">{entry.employeeName}</td>
                      <td className="px-4 py-3 text-sm text-gray-600">{entry.position}</td>
                      <td className="px-4 py-3 text-sm text-right font-semibold text-gray-700">{formatCurrency(entry.rate)}</td>
                      <td className="px-4 py-3 text-sm text-right font-semibold text-gray-700">{formatCurrency(entry.overtimeRate)}</td>
                      <td className="px-4 py-3 text-sm text-right font-semibold text-gray-700">{entry.regularHours.toFixed(2)}</td>
                      <td className="px-4 py-3 text-sm text-right font-semibold text-gray-700">{entry.overtimeHours.toFixed(2)}</td>
                      <td className="px-4 py-3 text-sm text-right font-semibold text-green-700 bg-green-50">{formatCurrency(entry.regularPay)}</td>
                      <td className="px-4 py-3 text-sm text-right font-semibold text-orange-700 bg-orange-50">{formatCurrency(entry.overtimePay)}</td>
                      <td className="px-4 py-3 text-sm text-right font-bold text-purple-700 bg-purple-50">{formatCurrency(entry.totalPay)}</td>
                    </tr>
                  ))}
                </tbody>
                <tfoot className="bg-gray-900 border-t border-gray-200">
                  <tr>
                    <td colSpan={6} className="px-4 py-3 text-right text-sm font-bold text-white">TOTALS:</td>
                    <td className="px-4 py-3 text-right text-sm font-bold text-green-300">{formatCurrency(totalRegularPay)}</td>
                    <td className="px-4 py-3 text-right text-sm font-bold text-orange-300">{formatCurrency(totalOvertimePay)}</td>
                    <td className="px-4 py-3 text-right text-sm font-bold text-purple-300">{formatCurrency(totalPayroll)}</td>
                  </tr>
                </tfoot>
              </table>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="flex gap-3 p-6 border-t border-gray-200 bg-gray-50">
          <button
            onClick={onClose}
            disabled={loading}
            className="px-6 py-2 bg-white border border-gray-300 hover:bg-gray-50 disabled:bg-gray-100 text-gray-700 font-semibold rounded-lg transition-all"
          >
            Cancel
          </button>
          <button
            onClick={onExportPDF}
            disabled={loading}
            className="px-6 py-2 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400 text-white font-semibold rounded-lg transition-all flex items-center gap-2"
          >
            <Download className="w-4 h-4" />
            Export PDF
          </button>
          <button
            onClick={onConfirm}
            disabled={loading}
            className="px-6 py-2 bg-[#FA5426] hover:bg-[#E94A1F] disabled:bg-gray-400 text-white font-semibold rounded-lg transition-all flex-1"
          >
            {loading ? 'Generating...' : 'Confirm & Save'}
          </button>
        </div>
      </motion.div>
    </div>
  );
}
