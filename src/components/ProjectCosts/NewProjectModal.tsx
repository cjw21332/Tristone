import { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Upload, ChevronDown } from 'lucide-react';

interface NewProjectModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (projectData: ProjectFormData) => void;
  projects?: string[];
}

export interface ProjectFormData {
  projectNameId: string;
  date: string;
  typeOfExpense: string;
  category: string;
  quantity: string;
  unit: string;
  unitCost: string;
  total: string;
  receipts: File[];
}

const EXPENSE_TYPES = ['Materials', 'Equipment', 'Labor', 'Subcontractor', 'Other'];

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
  { code: 'SET', name: 'Set (SET)' },
  { code: 'HOURS', name: 'Hours (HOURS)' },
  { code: 'DAYS', name: 'Days (DAYS)' },
  { code: 'MONTHS', name: 'Months (MONTHS)' },
  { code: 'EACH', name: 'Each (EACH)' },
  { code: 'LOT', name: 'Lot (LOT)' }
];

const UNIT_BY_EXPENSE_TYPE: Record<string, typeof UNITS> = {
  'Materials': [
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
  ],
  'Equipment': [
    { code: 'EACH', name: 'Each (EACH)' },
    { code: 'SET', name: 'Set (SET)' },
    { code: 'LOT', name: 'Lot (LOT)' },
    { code: 'DAYS', name: 'Days (DAYS)' },
    { code: 'MONTHS', name: 'Months (MONTHS)' }
  ],
  'Labor': [
    { code: 'HOURS', name: 'Hours (HOURS)' },
    { code: 'DAYS', name: 'Days (DAYS)' },
    { code: 'EACH', name: 'Each (EACH)' }
  ],
  'Subcontractor': [
    { code: 'EACH', name: 'Each (EACH)' },
    { code: 'LOT', name: 'Lot (LOT)' },
    { code: 'DAYS', name: 'Days (DAYS)' },
    { code: 'MONTHS', name: 'Months (MONTHS)' }
  ],
  'Other': UNITS
};

const CATEGORIES = [
  'Civil Works',
  'Steelworks',
  'Carpentry',
  'Masonry',
  'Plumbing',
  'Electrical',
  'Mechanical',
  'Structural Steel Work',
  'Aluminum/Glass Work',
  'Excavation/Hauling',
  'Roofing',
  'Payroll'
];

export default function NewProjectModal({ isOpen, onClose, onSubmit, projects = [] }: NewProjectModalProps) {
  const [formData, setFormData] = useState<ProjectFormData>({
    projectNameId: '',
    date: '',
    typeOfExpense: '',
    category: '',
    quantity: '',
    unit: '',
    unitCost: '',
    total: '₱0.00',
    receipts: []
  });

  const [isDragging, setIsDragging] = useState(false);
  const [showUnitDropdown, setShowUnitDropdown] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const getAvailableUnits = () => {
    if (!formData.typeOfExpense) return [];
    return UNIT_BY_EXPENSE_TYPE[formData.typeOfExpense] || UNITS;
  };

  const handleChange = (field: keyof ProjectFormData, value: string) => {
    setFormData(prev => {
      const updated = { ...prev, [field]: value };

      // Reset unit when expense type changes
      if (field === 'typeOfExpense') {
        updated.unit = '';
      }

      if (field === 'quantity' || field === 'unitCost') {
        const qty = parseFloat(field === 'quantity' ? value : updated.quantity) || 0;
        const cost = parseFloat(field === 'unitCost' ? value : updated.unitCost) || 0;
        updated.total = `₱${(qty * cost).toFixed(2)}`;
      }

      return updated;
    });
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);

    const files = Array.from(e.dataTransfer.files);
    setFormData(prev => ({ ...prev, receipts: [...prev.receipts, ...files] }));
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      const files = Array.from(e.target.files);
      setFormData(prev => ({ ...prev, receipts: [...prev.receipts, ...files] }));
    }
  };

  const removeReceipt = (index: number) => {
    setFormData(prev => ({
      ...prev,
      receipts: prev.receipts.filter((_, i) => i !== index)
    }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit(formData);
    setFormData({
      projectNameId: '',
      date: '',
      typeOfExpense: '',
      category: '',
      quantity: '',
      unit: '',
      unitCost: '',
      total: '₱0.00',
      receipts: []
    });
  };

  const handleCancel = () => {
    setFormData({
      projectNameId: '',
      date: '',
      typeOfExpense: '',
      category: '',
      quantity: '',
      unit: '',
      unitCost: '',
      total: '₱0.00',
      receipts: []
    });
    onClose();
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 bg-black/60 z-50"
            onClick={handleCancel}
          />

          <div className="fixed inset-0 flex items-center justify-center z-50 p-4">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              transition={{ duration: 0.2 }}
              className="bg-white rounded-lg shadow-2xl w-full max-w-[380px]"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="px-5 py-4">
                <h2 className="text-base font-bold text-gray-900 mb-4 text-center">New Project</h2>

                <form onSubmit={handleSubmit} className="space-y-2.5">
                  <div>
                    <label className="block text-[11px] font-semibold text-gray-900 mb-1">
                      Project Name / ID
                    </label>
                    <div className="relative">
                      <select
                        value={formData.projectNameId}
                        onChange={(e) => handleChange('projectNameId', e.target.value)}
                        className="w-full px-2.5 py-1.5 border-2 border-[#FA5426] rounded focus:outline-none focus:ring-0 focus:border-[#FA5426] text-xs text-gray-700 appearance-none bg-white pr-8"
                        required
                      >
                        <option value="">Select Project</option>
                        {projects.filter(p => p !== 'All Projects').map(project => (
                          <option key={project} value={project}>{project}</option>
                        ))}
                      </select>
                      <ChevronDown className="absolute right-2 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-gray-500 pointer-events-none" />
                    </div>
                  </div>

                  <div>
                    <label className="block text-[11px] font-semibold text-gray-900 mb-1">
                      Date
                    </label>
                    <input
                      type="date"
                      value={formData.date}
                      onChange={(e) => handleChange('date', e.target.value)}
                      className="w-full px-2.5 py-1.5 border-2 border-[#FA5426] rounded focus:outline-none focus:ring-0 focus:border-[#FA5426] text-xs text-gray-700"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-semibold text-gray-900 mb-1">
                      Type of Expense
                    </label>
                    <div className="relative">
                      <select
                        value={formData.typeOfExpense}
                        onChange={(e) => handleChange('typeOfExpense', e.target.value)}
                        className="w-full px-2.5 py-1.5 border-2 border-[#FA5426] rounded focus:outline-none focus:ring-0 focus:border-[#FA5426] text-xs text-gray-700 appearance-none bg-white pr-8"
                        required
                      >
                        <option value="">Select Type</option>
                        {EXPENSE_TYPES.map(type => (
                          <option key={type} value={type}>{type}</option>
                        ))}
                      </select>
                      <ChevronDown className="absolute right-2 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-gray-500 pointer-events-none" />
                    </div>
                  </div>

                  <div>
                    <label className="block text-[11px] font-semibold text-gray-900 mb-1">
                      Category
                    </label>
                    <div className="relative">
                      <select
                        value={formData.category}
                        onChange={(e) => handleChange('category', e.target.value)}
                        className="w-full px-2.5 py-1.5 border-2 border-[#FA5426] rounded focus:outline-none focus:ring-0 focus:border-[#FA5426] text-xs text-gray-700 appearance-none bg-white pr-8"
                        required
                      >
                        <option value="">Select Category</option>
                        {CATEGORIES.map(category => (
                          <option key={category} value={category}>{category}</option>
                        ))}
                      </select>
                      <ChevronDown className="absolute right-2 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-gray-500 pointer-events-none" />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="block text-[11px] font-semibold text-gray-900 mb-1">
                        Quantity
                      </label>
                      <input
                        type="number"
                        step="0.01"
                        value={formData.quantity}
                        onChange={(e) => handleChange('quantity', e.target.value)}
                        className="w-full px-2.5 py-1.5 border-2 border-[#FA5426] rounded focus:outline-none focus:ring-0 focus:border-[#FA5426] text-xs text-gray-700"
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-semibold text-gray-900 mb-1">
                        Unit
                      </label>
                      <div className="relative">
                        <button
                          type="button"
                          onClick={() => setShowUnitDropdown(!showUnitDropdown)}
                          disabled={!formData.typeOfExpense}
                          className="w-full px-2.5 py-1.5 border-2 border-[#FA5426] rounded focus:outline-none focus:ring-0 focus:border-[#FA5426] text-xs text-gray-700 bg-white appearance-none text-left flex items-center justify-between disabled:bg-gray-100 disabled:cursor-not-allowed"
                        >
                          <span>{getAvailableUnits().find(u => u.code === formData.unit)?.name || 'Select Unit'}</span>
                          <ChevronDown className={`w-3.5 h-3.5 text-gray-500 transition-transform ${showUnitDropdown ? 'rotate-180' : ''}`} />
                        </button>
                        {showUnitDropdown && formData.typeOfExpense && (
                          <div className="absolute top-full left-0 right-0 mt-1 bg-white border-2 border-[#FA5426] rounded shadow-lg z-10 max-h-40 overflow-y-auto">
                            {getAvailableUnits().map(unit => (
                              <button
                                key={unit.code}
                                type="button"
                                onClick={() => {
                                  handleChange('unit', unit.code);
                                  setShowUnitDropdown(false);
                                }}
                                className="w-full text-left px-2.5 py-1.5 hover:bg-orange-50 transition-colors text-xs text-gray-700 border-b border-gray-100 last:border-b-0"
                              >
                                {unit.name}
                              </button>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="block text-[11px] font-semibold text-gray-900 mb-1">
                        Unit Cost
                      </label>
                      <input
                        type="number"
                        step="0.01"
                        value={formData.unitCost}
                        onChange={(e) => handleChange('unitCost', e.target.value)}
                        className="w-full px-2.5 py-1.5 border-2 border-[#FA5426] rounded focus:outline-none focus:ring-0 focus:border-[#FA5426] text-xs text-gray-700"
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-semibold text-gray-900 mb-1">
                        Total
                      </label>
                      <input
                        type="text"
                        value={formData.total}
                        readOnly
                        className="w-full px-2.5 py-1.5 border-2 border-[#FA5426] rounded bg-white text-xs text-gray-700"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-[11px] font-semibold text-gray-900 mb-1">
                      Upload Receipts
                    </label>
                    <div
                      onDragOver={handleDragOver}
                      onDragLeave={handleDragLeave}
                      onDrop={handleDrop}
                      className={`border-2 border-dashed rounded py-3 px-3 text-center transition-colors ${
                        isDragging ? 'border-[#FA5426] bg-orange-50' : 'border-gray-300'
                      }`}
                    >
                      <Upload className="w-5 h-5 text-gray-400 mx-auto mb-1" strokeWidth={1.5} />
                      <p className="text-[9px] text-gray-400 mb-0.5 uppercase tracking-wide">
                        .PDF .PNG .JPG DOCS
                      </p>
                      <p className="text-[10px] text-gray-500">
                        Drag & drop files here, or{' '}
                        <button
                          type="button"
                          onClick={() => fileInputRef.current?.click()}
                          className="text-[#FA5426] hover:underline font-medium"
                        >
                          browse
                        </button>
                      </p>
                      <input
                        ref={fileInputRef}
                        type="file"
                        multiple
                        accept=".pdf,.png,.jpg,.jpeg,.doc,.docx"
                        onChange={handleFileSelect}
                        className="hidden"
                      />

                      {formData.receipts.length > 0 && (
                        <div className="mt-1.5 space-y-1 text-left">
                          {formData.receipts.map((file, index) => (
                            <div
                              key={index}
                              className="flex items-center justify-between bg-gray-50 px-1.5 py-1 rounded text-[10px]"
                            >
                              <span className="text-gray-700 truncate">{file.name}</span>
                              <button
                                type="button"
                                onClick={() => removeReceipt(index)}
                                className="text-gray-400 hover:text-red-600 ml-1.5 transition-colors"
                              >
                                <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                                </svg>
                              </button>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-2 pt-2">
                    <motion.button
                      type="button"
                      onClick={handleCancel}
                      className="flex-1 bg-white hover:bg-gray-50 text-gray-700 font-semibold py-1.5 px-3 rounded border border-gray-300 transition-colors duration-200 text-xs"
                      whileHover={{ scale: 1.01 }}
                      whileTap={{ scale: 0.99 }}
                    >
                      Cancel
                    </motion.button>

                    <motion.button
                      type="submit"
                      className="flex-1 bg-[#FA5426] hover:bg-[#E94A1F] text-white font-bold py-1.5 px-3 rounded transition-colors duration-200 text-xs shadow-sm"
                      whileHover={{ scale: 1.01 }}
                      whileTap={{ scale: 0.99 }}
                    >
                      Submit
                    </motion.button>
                  </div>
                </form>
              </div>
            </motion.div>
          </div>
        </>
      )}
    </AnimatePresence>
  );
}
