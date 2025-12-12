import { useState } from 'react';
import { API_BASE_URL } from '../../utils/apiConfig';
import { motion } from 'framer-motion';
import { ChevronDown, X } from 'lucide-react';

interface AddInventoryModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: InventoryFormData) => void;
  projects: string[];
  isLoading?: boolean;
}

export interface InventoryFormData {
  itemCode: string;
  itemDescription: string;
  category: string;
  unit: string;
  unitCost: string;
  quantityOnHand: string;
  reorderLevel: string;
  projectName: string;
  supplier: string;
  remarks: string;
}

const CATEGORIES = [
  'Steel',
  'Electrical',
  'Concrete',
  'Lumber',
  'Paint & Coatings',
  'Plumbing',
  'HVAC',
  'Hardware',
  'Tools',
  'Safety Equipment',
  'Other'
];

const UNITS = [
  { code: 'PC', name: 'Piece (PC)' },
  { code: 'M', name: 'Meter (M)' },
  { code: 'KG', name: 'Kilogram (KG)' },
  { code: 'L', name: 'Liter (L)' },
  { code: 'BOX', name: 'Box (BOX)' },
  { code: 'BUNDLE', name: 'Bundle (BUNDLE)' },
  { code: 'ROLL', name: 'Roll (ROLL)' },
  { code: 'SHEET', name: 'Sheet (SHEET)' },
  { code: 'PAIR', name: 'Pair (PAIR)' },
  { code: 'SET', name: 'Set (SET)' }
];

export default function AddInventoryModal({ isOpen, onClose, onSubmit, projects, isLoading = false }: AddInventoryModalProps) {
  const [formData, setFormData] = useState<InventoryFormData>({
    itemCode: '',
    itemDescription: '',
    category: '',
    unit: 'PC',
    unitCost: '',
    quantityOnHand: '',
    reorderLevel: '',
    projectName: 'All Projects',
    supplier: '',
    remarks: ''
  });

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [showCategoryDropdown, setShowCategoryDropdown] = useState(false);
  const [showUnitDropdown, setShowUnitDropdown] = useState(false);
  const [showProjectDropdown, setShowProjectDropdown] = useState(false);

  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {};

    if (!formData.itemCode.trim()) newErrors.itemCode = 'Item code is required';
    if (!formData.itemDescription.trim()) newErrors.itemDescription = 'Item description is required';
    if (!formData.category) newErrors.category = 'Category is required';
    if (!formData.unit) newErrors.unit = 'Unit is required';
    if (!formData.unitCost || parseFloat(formData.unitCost) <= 0) newErrors.unitCost = 'Valid unit cost is required';
    if (!formData.quantityOnHand || parseFloat(formData.quantityOnHand) < 0) newErrors.quantityOnHand = 'Valid quantity is required';
    if (!formData.reorderLevel || parseFloat(formData.reorderLevel) < 0) newErrors.reorderLevel = 'Valid reorder level is required';
    if (!formData.projectName || formData.projectName === 'All Projects') newErrors.projectName = 'Project selection is required';

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (validateForm()) {
      onSubmit(formData);
      setFormData({
        itemCode: '',
        itemDescription: '',
        category: '',
        unit: 'PC',
        unitCost: '',
        quantityOnHand: '',
        reorderLevel: '',
        projectName: 'All Projects',
        supplier: '',
        remarks: ''
      });
      setErrors({});
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    if (errors[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: ''
      }));
    }
  };

  const handleCategoryChange = async (category: string) => {
    setFormData(prev => ({ ...prev, category }));
    setShowCategoryDropdown(false);
    
    try {
      const response = await fetch(`${API_BASE_URL}/api/inventory/next-code/${category}`);
      const data = await response.json();
      
      if (data.success && data.next_code) {
        setFormData(prev => ({ ...prev, itemCode: data.next_code }));
      }
    } catch (error) {
      console.error('Error generating item code:', error);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.95 }}
        className="bg-white rounded-xl shadow-2xl max-w-2xl w-full mx-4 max-h-[90vh] overflow-y-auto"
      >
        <div className="sticky top-0 bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between">
          <h2 className="text-2xl font-bold text-gray-900">Add Inventory Item</h2>
          <button
            onClick={onClose}
            className="text-gray-500 hover:text-gray-700 transition-colors"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div className="grid grid-cols-2 gap-4">
            {/* Item Code */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Item Code <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                name="itemCode"
                value={formData.itemCode}
                placeholder="Auto-generated by category"
                disabled
                className="w-full px-4 py-2.5 border-2 border-gray-300 rounded-lg focus:outline-none transition-all disabled:bg-gray-100 disabled:cursor-not-allowed text-gray-600"
              />
              {errors.itemCode && <p className="text-red-500 text-sm mt-1">{errors.itemCode}</p>}
            </div>

            {/* Item Description */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Item Description <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                name="itemDescription"
                value={formData.itemDescription}
                onChange={handleInputChange}
                placeholder="e.g., Steel Beams"
                className={`w-full px-4 py-2.5 border-2 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#FA5426] transition-all bg-white text-gray-900 placeholder-gray-400 ${
                  errors.itemDescription ? 'border-red-500' : 'border-gray-300'
                }`}
              />
              {errors.itemDescription && <p className="text-red-500 text-sm mt-1">{errors.itemDescription}</p>}
            </div>

            {/* Category */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Category <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setShowCategoryDropdown(!showCategoryDropdown)}
                  className={`w-full px-4 py-2.5 border-2 rounded-lg text-left flex items-center justify-between focus:outline-none focus:ring-2 focus:ring-[#FA5426] transition-all ${
                    errors.category ? 'border-red-500' : 'border-gray-300'
                  }`}
                >
                  {formData.category || 'Select Category'}
                  <ChevronDown className={`w-5 h-5 transition-transform ${showCategoryDropdown ? 'rotate-180' : ''}`} />
                </button>
                {showCategoryDropdown && (
                  <motion.div
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="absolute top-full left-0 right-0 mt-2 bg-white border border-gray-200 rounded-lg shadow-lg z-10 max-h-48 overflow-y-auto"
                  >
                    {CATEGORIES.map(cat => (
                      <button
                        key={cat}
                        type="button"
                        onClick={() => handleCategoryChange(cat)}
                        className="w-full text-left px-4 py-2.5 hover:bg-gray-100 transition-colors text-sm"
                      >
                        {cat}
                      </button>
                    ))}
                  </motion.div>
                )}
              </div>
              {errors.category && <p className="text-red-500 text-sm mt-1">{errors.category}</p>}
            </div>

            {/* Unit */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Unit <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setShowUnitDropdown(!showUnitDropdown)}
                  className={`w-full px-4 py-2.5 border-2 rounded-lg text-left flex items-center justify-between focus:outline-none focus:ring-2 focus:ring-[#FA5426] transition-all ${
                    errors.unit ? 'border-red-500' : 'border-gray-300'
                  }`}
                >
                  {UNITS.find(u => u.code === formData.unit)?.name || 'Select Unit'}
                  <ChevronDown className={`w-5 h-5 transition-transform ${showUnitDropdown ? 'rotate-180' : ''}`} />
                </button>
                {showUnitDropdown && (
                  <motion.div
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="absolute top-full left-0 right-0 mt-2 bg-white border border-gray-200 rounded-lg shadow-lg z-10"
                  >
                    {UNITS.map(unit => (
                      <button
                        key={unit.code}
                        type="button"
                        onClick={() => {
                          setFormData(prev => ({ ...prev, unit: unit.code }));
                          setShowUnitDropdown(false);
                        }}
                        className="w-full text-left px-4 py-2.5 hover:bg-gray-100 transition-colors text-sm"
                      >
                        {unit.name}
                      </button>
                    ))}
                  </motion.div>
                )}
              </div>
              {errors.unit && <p className="text-red-500 text-sm mt-1">{errors.unit}</p>}
            </div>

            {/* Unit Cost */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Unit Cost (₱) <span className="text-red-500">*</span>
              </label>
              <input
                type="number"
                name="unitCost"
                value={formData.unitCost}
                onChange={handleInputChange}
                placeholder="0.00"
                step="0.01"
                min="0"
                className={`w-full px-4 py-2.5 border-2 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#FA5426] transition-all bg-white text-gray-900 placeholder-gray-400 ${
                  errors.unitCost ? 'border-red-500' : 'border-gray-300'
                }`}
              />
              {errors.unitCost && <p className="text-red-500 text-sm mt-1">{errors.unitCost}</p>}
            </div>

            {/* Quantity On Hand */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Quantity on Hand <span className="text-red-500">*</span>
              </label>
              <input
                type="number"
                name="quantityOnHand"
                value={formData.quantityOnHand}
                onChange={handleInputChange}
                placeholder="0"
                step="0.01"
                min="0"
                className={`w-full px-4 py-2.5 border-2 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#FA5426] transition-all bg-white text-gray-900 placeholder-gray-400 ${
                  errors.quantityOnHand ? 'border-red-500' : 'border-gray-300'
                }`}
              />
              {errors.quantityOnHand && <p className="text-red-500 text-sm mt-1">{errors.quantityOnHand}</p>}
            </div>

            {/* Reorder Level */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Reorder Level <span className="text-red-500">*</span>
              </label>
              <input
                type="number"
                name="reorderLevel"
                value={formData.reorderLevel}
                onChange={handleInputChange}
                placeholder="0"
                step="0.01"
                min="0"
                className={`w-full px-4 py-2.5 border-2 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#FA5426] transition-all bg-white text-gray-900 placeholder-gray-400 ${
                  errors.reorderLevel ? 'border-red-500' : 'border-gray-300'
                }`}
              />
              {errors.reorderLevel && <p className="text-red-500 text-sm mt-1">{errors.reorderLevel}</p>}
            </div>

            {/* Project Name */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Project <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setShowProjectDropdown(!showProjectDropdown)}
                  className={`w-full px-4 py-2.5 border-2 rounded-lg text-left flex items-center justify-between focus:outline-none focus:ring-2 focus:ring-[#FA5426] transition-all ${
                    errors.projectName ? 'border-red-500' : 'border-gray-300'
                  }`}
                >
                  {formData.projectName}
                  <ChevronDown className={`w-5 h-5 transition-transform ${showProjectDropdown ? 'rotate-180' : ''}`} />
                </button>
                {showProjectDropdown && (
                  <motion.div
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="absolute top-full left-0 right-0 mt-2 bg-white border border-gray-200 rounded-lg shadow-lg z-10 max-h-48 overflow-y-auto"
                  >
                    {projects.map(project => (
                      <button
                        key={project}
                        type="button"
                        onClick={() => {
                          setFormData(prev => ({ ...prev, projectName: project }));
                          setShowProjectDropdown(false);
                        }}
                        className="w-full text-left px-4 py-2.5 hover:bg-gray-100 transition-colors text-sm"
                      >
                        {project}
                      </button>
                    ))}
                  </motion.div>
                )}
              </div>
              {errors.projectName && <p className="text-red-500 text-sm mt-1">{errors.projectName}</p>}
            </div>

            {/* Supplier */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Supplier
              </label>
              <input
                type="text"
                name="supplier"
                value={formData.supplier}
                onChange={handleInputChange}
                placeholder="Supplier name"
                className="w-full px-4 py-2.5 border-2 border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#FA5426] transition-all bg-white text-gray-900 placeholder-gray-400"
              />
            </div>
          </div>

          {/* Remarks */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              Remarks
            </label>
            <textarea
              name="remarks"
              value={formData.remarks}
              onChange={handleInputChange}
              placeholder="Additional notes or remarks"
              rows={3}
              className="w-full px-4 py-2.5 border-2 border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#FA5426] transition-all resize-none bg-white text-gray-900 placeholder-gray-400"
            />
          </div>

          {/* Action Buttons */}
          <div className="flex gap-3 pt-4 border-t border-gray-200">
            <button
              type="button"
              onClick={onClose}
              disabled={isLoading}
              className="flex-1 px-6 py-2.5 border-2 border-gray-300 rounded-lg text-gray-700 font-semibold hover:bg-gray-50 transition-colors disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isLoading}
              className="flex-1 px-6 py-2.5 bg-[#FA5426] hover:bg-[#E94A1F] text-white rounded-lg font-semibold transition-colors disabled:opacity-50 flex items-center justify-center gap-2"
            >
              {isLoading && <div className="animate-spin h-4 w-4 border-2 border-white border-t-transparent rounded-full"></div>}
              {isLoading ? 'Adding...' : 'Add Item'}
            </button>
          </div>
        </form>
      </motion.div>
    </div>
  );
}
