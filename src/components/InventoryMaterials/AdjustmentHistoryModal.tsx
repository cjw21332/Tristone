import { useState } from 'react';
import { motion } from 'framer-motion';
import { X, TrendingUp, TrendingDown, Calendar, FileText } from 'lucide-react';

interface AdjustmentHistoryModalProps {
  isOpen: boolean;
  onClose: () => void;
  itemData: {
    _id: string;
    item_code: string;
    item_description: string;
    beginning_quantity: number;
    materials_in: number;
    materials_out: number;
    quantity_on_hand: number;
  } | null;
  adjustmentHistory: AdjustmentRecord[];
  isLoading?: boolean;
}

interface AdjustmentRecord {
  type: 'in' | 'out';
  quantity: number;
  reason: string;
  timestamp: string;
}

export default function AdjustmentHistoryModal({
  isOpen,
  onClose,
  itemData,
  adjustmentHistory,
  isLoading = false
}: AdjustmentHistoryModalProps) {
  const [sortBy, setSortBy] = useState<'newest' | 'oldest'>('newest');

  if (!isOpen || !itemData) return null;

  const sortedHistory = [...adjustmentHistory].sort((a, b) => {
    const dateA = new Date(a.timestamp).getTime();
    const dateB = new Date(b.timestamp).getTime();
    return sortBy === 'newest' ? dateB - dateA : dateA - dateB;
  });

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.95 }}
        className="bg-white rounded-xl shadow-2xl max-w-4xl w-full mx-4 max-h-[90vh] overflow-hidden flex flex-col"
      >
        <div className="sticky top-0 bg-gradient-to-r from-blue-50 to-blue-100 border-b border-blue-200 px-6 py-4 flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold text-gray-900">Adjustment History</h2>
            <p className="text-sm text-gray-600 mt-1">
              {itemData.item_code} - {itemData.item_description}
            </p>
          </div>
          <button
            onClick={onClose}
            className="text-gray-500 hover:text-gray-700 transition-colors"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto">
          <div className="p-6">
            {/* Summary Cards */}
            <div className="grid grid-cols-4 gap-4 mb-6">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-gradient-to-br from-blue-50 to-blue-100 rounded-lg p-4 border border-blue-200"
              >
                <p className="text-xs text-gray-600 font-semibold mb-1">BEGINNING</p>
                <p className="text-2xl font-bold text-gray-900">{itemData.beginning_quantity.toLocaleString()}</p>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 }}
                className="bg-gradient-to-br from-green-50 to-green-100 rounded-lg p-4 border border-green-200"
              >
                <p className="text-xs text-gray-600 font-semibold mb-1">IN</p>
                <p className="text-2xl font-bold text-green-600">+{itemData.materials_in.toLocaleString()}</p>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
                className="bg-gradient-to-br from-red-50 to-red-100 rounded-lg p-4 border border-red-200"
              >
                <p className="text-xs text-gray-600 font-semibold mb-1">OUT</p>
                <p className="text-2xl font-bold text-red-600">-{itemData.materials_out.toLocaleString()}</p>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 }}
                className="bg-gradient-to-br from-purple-50 to-purple-100 rounded-lg p-4 border border-purple-200"
              >
                <p className="text-xs text-gray-600 font-semibold mb-1">CURRENT</p>
                <p className="text-2xl font-bold text-purple-600">{itemData.quantity_on_hand.toLocaleString()}</p>
              </motion.div>
            </div>

            {/* Sort Controls */}
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-semibold text-gray-900">Transaction Details</h3>
              <div className="flex gap-2">
                <button
                  onClick={() => setSortBy('newest')}
                  className={`px-4 py-2 rounded-lg text-sm font-semibold transition-all ${
                    sortBy === 'newest'
                      ? 'bg-[#FA5426] text-white'
                      : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                  }`}
                >
                  Newest First
                </button>
                <button
                  onClick={() => setSortBy('oldest')}
                  className={`px-4 py-2 rounded-lg text-sm font-semibold transition-all ${
                    sortBy === 'oldest'
                      ? 'bg-[#FA5426] text-white'
                      : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                  }`}
                >
                  Oldest First
                </button>
              </div>
            </div>

            {/* History List */}
            {isLoading ? (
              <div className="flex items-center justify-center py-8">
                <div className="animate-spin h-6 w-6 border-2 border-[#FA5426] border-t-transparent rounded-full"></div>
              </div>
            ) : sortedHistory.length === 0 ? (
              <div className="text-center py-12">
                <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-gray-100 mb-4">
                  <FileText className="w-8 h-8 text-gray-400" />
                </div>
                <p className="text-gray-600 text-sm">No adjustment history recorded yet</p>
              </div>
            ) : (
              <div className="space-y-3">
                {sortedHistory.map((record, index) => {
                  const timestamp = new Date(record.timestamp);
                  const isRecent = new Date().getTime() - timestamp.getTime() < 24 * 60 * 60 * 1000;

                  return (
                    <motion.div
                      key={index}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: index * 0.05 }}
                      className={`p-4 rounded-lg border-2 transition-all hover:shadow-md ${
                        record.type === 'in'
                          ? 'border-green-200 bg-green-50 hover:border-green-300'
                          : 'border-red-200 bg-red-50 hover:border-red-300'
                      }`}
                    >
                      <div className="flex items-start justify-between">
                        <div className="flex items-start gap-4 flex-1">
                          <div
                            className={`p-2 rounded-lg mt-1 ${
                              record.type === 'in'
                                ? 'bg-green-200'
                                : 'bg-red-200'
                            }`}
                          >
                            {record.type === 'in' ? (
                              <TrendingUp className={`w-5 h-5 ${record.type === 'in' ? 'text-green-700' : 'text-red-700'}`} />
                            ) : (
                              <TrendingDown className="w-5 h-5 text-red-700" />
                            )}
                          </div>
                          <div className="flex-1">
                            <div className="flex items-baseline gap-2">
                              <span className="font-semibold text-gray-900">
                                {record.type === 'in' ? 'Materials In' : 'Materials Out'}
                              </span>
                              <span className={`text-lg font-bold ${record.type === 'in' ? 'text-green-600' : 'text-red-600'}`}>
                                {record.type === 'in' ? '+' : '-'}{record.quantity.toLocaleString()}
                              </span>
                            </div>
                            <p className="text-sm text-gray-600 mt-1">{record.reason}</p>
                            <div className="flex items-center gap-4 mt-2 text-xs text-gray-500">
                              <div className="flex items-center gap-1">
                                <Calendar className="w-3 h-3" />
                                {timestamp.toLocaleString('en-US', { 
                                  month: 'short',
                                  day: 'numeric',
                                  year: 'numeric',
                                  hour: '2-digit',
                                  minute: '2-digit',
                                  second: '2-digit'
                                })}
                              </div>
                              {isRecent && (
                                <span className="bg-yellow-100 text-yellow-800 px-2 py-1 rounded text-xs font-semibold">
                                  Recent
                                </span>
                              )}
                            </div>
                          </div>
                        </div>
                      </div>
                    </motion.div>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="border-t border-gray-200 px-6 py-4 bg-gray-50">
          <button
            onClick={onClose}
            className="w-full px-6 py-2.5 bg-[#FA5426] hover:bg-[#E94A1F] text-white rounded-lg font-semibold transition-colors"
          >
            Close
          </button>
        </div>
      </motion.div>
    </div>
  );
}
