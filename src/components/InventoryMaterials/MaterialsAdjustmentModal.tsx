import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { ChevronDown, X, TrendingUp, TrendingDown } from 'lucide-react';

interface MaterialsAdjustmentModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: AdjustmentData) => void;
  itemData: {
    _id: string;
    item_code: string;
    item_description: string;
    quantity_on_hand: number;
    beginning_quantity: number;
    materials_in: number;
    materials_out: number;
    unit: string;
  } | null;
  isLoading?: boolean;
}

export interface AdjustmentData {
  itemId: string;
  type: 'in' | 'out';
  quantity: number;
  reason: string;
}

const ADJUSTMENT_REASONS = [
  'Initial Stock',
  'Purchase Order Received',
  'Stock Return',
  'Field Usage',
  'Wastage/Damage',
  'Inventory Count Adjustment',
  'Transfer to Project',
  'Transfer from Project',
  'Supplier Return',
  'Other'
];

export default function MaterialsAdjustmentModal({
  isOpen,
  onClose,
  onSubmit,
  itemData,
  isLoading = false
}: MaterialsAdjustmentModalProps) {
  const [adjustmentType, setAdjustmentType] = useState<'in' | 'out'>('in');
  const [quantity, setQuantity] = useState('');
  const [reason, setReason] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [showReasonDropdown, setShowReasonDropdown] = useState(false);

  // Reset form when modal opens
  useEffect(() => {
    if (isOpen) {
      setAdjustmentType('in');
      setQuantity('');
      setReason('');
      setErrors({});
      setShowReasonDropdown(false);
    }
  }, [isOpen]);

  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {};

    const qty = parseFloat(quantity);
    if (!quantity || qty <= 0) {
      newErrors.quantity = 'Valid quantity is required';
    }

    if (adjustmentType === 'out' && itemData && qty > itemData.quantity_on_hand) {
      newErrors.quantity = `Cannot remove more than available (${itemData.quantity_on_hand} ${itemData.unit})`;
    }

    if (!reason.trim()) {
      newErrors.reason = 'Reason is required';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (validateForm() && itemData) {
      onSubmit({
        itemId: itemData._id,
        type: adjustmentType,
        quantity: parseFloat(quantity),
        reason: reason.trim()
      });

      // Reset form
      setQuantity('');
      setReason('');
      setAdjustmentType('in');
      setErrors({});
    }
  };

  const calculateNewQuantity = (): number => {
    if (!itemData || !quantity) return itemData?.quantity_on_hand || 0;
    const qty = parseFloat(quantity);
    if (adjustmentType === 'in') {
      return itemData.quantity_on_hand + qty;
    } else {
      return itemData.quantity_on_hand - qty;
    }
  };

  if (!isOpen || !itemData) return null;

  const newQuantity = calculateNewQuantity();
  const quantityChange = parseFloat(quantity) || 0;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.95 }}
        className="bg-white rounded-xl shadow-2xl max-w-2xl w-full mx-4 max-h-[90vh] overflow-y-auto"
      >
        <div className="sticky top-0 bg-gradient-to-r from-blue-50 to-blue-100 border-b border-blue-200 px-6 py-4 flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold text-gray-900">Materials Adjustment</h2>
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

        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          {/* Current Status */}
          <div className="grid grid-cols-2 gap-4 p-4 bg-gradient-to-br from-gray-50 to-gray-100 rounded-lg border border-gray-200">
            <div>
              <p className="text-xs text-gray-600 font-semibold mb-1">CURRENT QUANTITY</p>
              <p className="text-2xl font-bold text-gray-900">{itemData.quantity_on_hand.toLocaleString()}</p>
              <p className="text-xs text-gray-500 mt-1">{itemData.unit}</p>
            </div>
            <div>
              <p className="text-xs text-gray-600 font-semibold mb-1">AFTER ADJUSTMENT</p>
              <p className={`text-2xl font-bold ${
                newQuantity < 0 ? 'text-red-600' : 
                newQuantity > itemData.quantity_on_hand ? 'text-green-600' : 
                'text-gray-900'
              }`}>
                {newQuantity.toLocaleString()}
              </p>
              <p className="text-xs text-gray-500 mt-1">{itemData.unit}</p>
            </div>
          </div>

          {/* Adjustment Type Selection */}
          <div className="grid grid-cols-2 gap-4">
            <motion.button
              type="button"
              onClick={() => setAdjustmentType('in')}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              className={`p-4 rounded-lg border-2 transition-all ${
                adjustmentType === 'in'
                  ? 'border-green-500 bg-green-50'
                  : 'border-gray-300 bg-white hover:border-green-300'
              }`}
            >
              <div className="flex items-center gap-3">
                <div className={`p-2 rounded-lg ${adjustmentType === 'in' ? 'bg-green-200' : 'bg-gray-200'}`}>
                  <TrendingUp className={`w-5 h-5 ${adjustmentType === 'in' ? 'text-green-600' : 'text-gray-600'}`} />
                </div>
                <div className="text-left">
                  <p className="font-semibold text-gray-900">Materials In</p>
                  <p className="text-xs text-gray-600">Add to inventory</p>
                </div>
              </div>
            </motion.button>

            <motion.button
              type="button"
              onClick={() => setAdjustmentType('out')}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              className={`p-4 rounded-lg border-2 transition-all ${
                adjustmentType === 'out'
                  ? 'border-red-500 bg-red-50'
                  : 'border-gray-300 bg-white hover:border-red-300'
              }`}
            >
              <div className="flex items-center gap-3">
                <div className={`p-2 rounded-lg ${adjustmentType === 'out' ? 'bg-red-200' : 'bg-gray-200'}`}>
                  <TrendingDown className={`w-5 h-5 ${adjustmentType === 'out' ? 'text-red-600' : 'text-gray-600'}`} />
                </div>
                <div className="text-left">
                  <p className="font-semibold text-gray-900">Materials Out</p>
                  <p className="text-xs text-gray-600">Remove from inventory</p>
                </div>
              </div>
            </motion.button>
          </div>

          {/* Quantity Input */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              Quantity to {adjustmentType === 'in' ? 'Add' : 'Remove'} <span className="text-red-500">*</span>
            </label>
            <div className="relative">
              <input
                type="number"
                value={quantity}
                onChange={(e) => {
                  setQuantity(e.target.value);
                  if (errors.quantity) {
                    setErrors(prev => ({ ...prev, quantity: '' }));
                  }
                }}
                placeholder="Enter quantity"
                step="0.01"
                min="0"
                className={`w-full px-4 py-3 border-2 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#FA5426] transition-all bg-white text-gray-900 placeholder-gray-400 text-lg ${
                  errors.quantity ? 'border-red-500' : 'border-gray-300'
                }`}
              />
              <span className="absolute right-4 top-1/2 transform -translate-y-1/2 text-gray-600 font-semibold">
                {itemData.unit}
              </span>
            </div>
            {errors.quantity && <p className="text-red-500 text-sm mt-1">{errors.quantity}</p>}
          </div>

          {/* Reason Selection */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              Reason for Adjustment <span className="text-red-500">*</span>
            </label>
            <div className="relative">
              <button
                type="button"
                onClick={() => setShowReasonDropdown(!showReasonDropdown)}
                className={`w-full px-4 py-3 border-2 rounded-lg text-left flex items-center justify-between focus:outline-none focus:ring-2 focus:ring-[#FA5426] transition-all ${
                  errors.reason ? 'border-red-500' : 'border-gray-300'
                }`}
              >
                {reason || 'Select a reason'}
                <ChevronDown className={`w-5 h-5 transition-transform ${showReasonDropdown ? 'rotate-180' : ''}`} />
              </button>
              {showReasonDropdown && (
                <motion.div
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="absolute top-full left-0 right-0 mt-2 bg-white border border-gray-200 rounded-lg shadow-lg z-10 max-h-48 overflow-y-auto"
                >
                  {ADJUSTMENT_REASONS.map(r => (
                    <button
                      key={r}
                      type="button"
                      onClick={() => {
                        setReason(r);
                        setShowReasonDropdown(false);
                        if (errors.reason) {
                          setErrors(prev => ({ ...prev, reason: '' }));
                        }
                      }}
                      className="w-full text-left px-4 py-3 hover:bg-gray-100 transition-colors text-sm border-b border-gray-100 last:border-b-0"
                    >
                      {r}
                    </button>
                  ))}
                </motion.div>
              )}
            </div>
            {errors.reason && <p className="text-red-500 text-sm mt-1">{errors.reason}</p>}
          </div>

          {/* Summary */}
          {quantity && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              className={`p-4 rounded-lg border-2 ${
                adjustmentType === 'in'
                  ? 'border-green-200 bg-green-50'
                  : 'border-red-200 bg-red-50'
              }`}
            >
              <p className="text-sm text-gray-700">
                <span className="font-semibold">Summary:</span> You are about to{' '}
                <span className={adjustmentType === 'in' ? 'text-green-600 font-semibold' : 'text-red-600 font-semibold'}>
                  {adjustmentType === 'in' ? 'add' : 'remove'}
                </span>
                {' '}{quantityChange.toLocaleString()} {itemData.unit} from inventory.
              </p>
              <p className="text-sm text-gray-600 mt-2">
                Ending quantity will be: <span className="font-semibold text-gray-900">{newQuantity.toLocaleString()} {itemData.unit}</span>
              </p>
            </motion.div>
          )}

          {/* Action Buttons */}
          <div className="flex gap-3 pt-4 border-t border-gray-200">
            <button
              type="button"
              onClick={onClose}
              disabled={isLoading}
              className="flex-1 px-6 py-3 border-2 border-gray-300 rounded-lg text-gray-700 font-semibold hover:bg-gray-50 transition-colors disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isLoading || !quantity || !reason}
              className={`flex-1 px-6 py-3 text-white rounded-lg font-semibold transition-colors disabled:opacity-50 flex items-center justify-center gap-2 ${
                adjustmentType === 'in'
                  ? 'bg-green-600 hover:bg-green-700'
                  : 'bg-red-600 hover:bg-red-700'
              }`}
            >
              {isLoading && <div className="animate-spin h-4 w-4 border-2 border-white border-t-transparent rounded-full"></div>}
              {isLoading ? 'Processing...' : `Confirm ${adjustmentType === 'in' ? 'Materials In' : 'Materials Out'}`}
            </button>
          </div>
        </form>
      </motion.div>
    </div>
  );
}
