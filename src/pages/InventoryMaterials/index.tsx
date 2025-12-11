import { useState, useMemo, useEffect } from 'react';
import { motion } from 'framer-motion';
import { ChevronDown, Trash2, Edit2, Plus, MoreVertical } from 'lucide-react';
import Sidebar from '../../components/Layout/Sidebar';
import AddInventoryModal, { InventoryFormData } from '../../components/InventoryMaterials/AddInventoryModal';
import EditInventoryModal, { EditInventoryFormData, InventoryItem } from '../../components/InventoryMaterials/EditInventoryModal';
import MaterialsAdjustmentModal, { AdjustmentData } from '../../components/InventoryMaterials/MaterialsAdjustmentModal';
import AdjustmentHistoryModal from '../../components/InventoryMaterials/AdjustmentHistoryModal';
import { API_BASE_URL } from '../../utils/apiConfig';

interface InventoryItemData {
  _id: string;
  item_code: string;
  item_description: string;
  category: string;
  unit: string;
  quantity_on_hand: number;
  beginning_quantity: number;
  materials_in: number;
  materials_out: number;
  unit_cost: number;
  total_amount: number;
  project_name: string;
  project_id?: string;
  supplier?: string;
  remarks?: string;
}

// Alias properties for backward compatibility in JSX
type DisplayInventoryItem = InventoryItemData & {
  itemCode: string;
  itemDescription: string;
};

const transformInventoryItem = (item: InventoryItemData): DisplayInventoryItem => ({
  ...item,
  itemCode: item.item_code,
  itemDescription: item.item_description
});

const formatCurrency = (value: number): string => {
  if (value >= 1000000) {
    return `₱${(value / 1000000).toFixed(2)}M`;
  } else if (value >= 1000) {
    return `₱${(value / 1000).toFixed(2)}K`;
  } else {
    return `₱${value.toFixed(2)}`;
  }
};

export default function InventoryMaterials() {
  const [inventoryItems, setInventoryItems] = useState<InventoryItemData[]>([]);
  const [activeTab, setActiveTab] = useState<'beginning' | 'inout' | 'ending' | 'total'>('beginning');
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isAdjustmentModalOpen, setIsAdjustmentModalOpen] = useState(false);
  const [isHistoryModalOpen, setIsHistoryModalOpen] = useState(false);
  const [selectedItem, setSelectedItem] = useState<InventoryItem | null>(null);
  const [selectedItemForAdjustment, setSelectedItemForAdjustment] = useState<InventoryItemData | null>(null);
  const [adjustmentHistory, setAdjustmentHistory] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [filterCategory, setFilterCategory] = useState('All Categories');
  const [filterProject, setFilterProject] = useState('All Projects');
  const [projects, setProjects] = useState<string[]>(['All Projects']);
  const [categories, setCategories] = useState<string[]>(['All Categories']);
  const [showAddDropdown, setShowAddDropdown] = useState(false);
  const [showCategoryDropdown, setShowCategoryDropdown] = useState(false);
  const [showProjectDropdown, setShowProjectDropdown] = useState(false);

  // Fetch projects
  useEffect(() => {
    const fetchProjects = async () => {
      try {
        const response = await fetch(`${API_BASE_URL}/api/projects`);
        if (response.ok) {
          const projectsData = await response.json();
          if (Array.isArray(projectsData)) {
            const projectNames = projectsData.map((p: any) => p.projectName);
            setProjects(['All Projects', ...projectNames]);
          }
        }
      } catch (err) {
        console.error('Error fetching projects:', err);
      }
    };

    fetchProjects();
  }, []);

  // Fetch inventory items
  useEffect(() => {
    const fetchInventory = async () => {
      setIsLoading(true);
      try {
        const response = await fetch('http://localhost:5000/api/inventory');
        if (response.ok) {
          const data = await response.json();
          if (data.success && Array.isArray(data.items)) {
            // Ensure all items have beginning_quantity from database
            const itemsWithBeginning = data.items.map((item: InventoryItemData) => ({
              ...item,
              beginning_quantity: item.beginning_quantity !== undefined && item.beginning_quantity !== null
                ? item.beginning_quantity
                : item.quantity_on_hand
            }));
            setInventoryItems(itemsWithBeginning);

            // Extract unique categories
            const uniqueCategories = [...new Set(data.items.map((item: any) => item.category))];
            setCategories(['All Categories', ...uniqueCategories]);
          }
        }
      } catch (err) {
        console.error('Error fetching inventory:', err);
      } finally {
        setIsLoading(false);
      }
    };

    fetchInventory();
  }, []);

  const filteredItems = useMemo(() => {
    return inventoryItems.filter(item => {
      const categoryMatch = filterCategory === 'All Categories' || item.category === filterCategory;
      const projectMatch = filterProject === 'All Projects' || item.project_name === filterProject;
      return categoryMatch && projectMatch;
    });
  }, [inventoryItems, filterCategory, filterProject]);

  const totalItems = filteredItems.length;
  const totalValue = filteredItems.reduce((sum, item) => sum + item.total_amount, 0);
  const lowStock = filteredItems.filter(item => item.quantity_on_hand <= 10).length;
  const outOfStock = filteredItems.filter(item => item.quantity_on_hand === 0).length;

  const handleAddItem = async (formData: InventoryFormData) => {
    try {
      const response = await fetch(`${API_BASE_URL}/api/inventory`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          item_code: formData.itemCode,
          item_description: formData.itemDescription,
          category: formData.category,
          unit: formData.unit,
          unit_cost: parseFloat(formData.unitCost),
          quantity_on_hand: parseFloat(formData.quantityOnHand),
          reorder_level: parseFloat(formData.reorderLevel),
          project_name: formData.projectName,
          supplier: formData.supplier,
          remarks: formData.remarks
        })
      });

      if (response.ok) {
        const data = await response.json();
        if (data.success) {
          // Refresh inventory
          const response = await fetch(`${API_BASE_URL}/api/inventory`);
          if (response.ok) {
            const updatedData = await response.json();
            if (updatedData.success) {
              setInventoryItems(updatedData.items);
              setIsAddModalOpen(false);
            }
          }
        }
      }
    } catch (err) {
      console.error('Error adding inventory item:', err);
      alert('Failed to add inventory item');
    }
  };

  const handleEditItem = (item: InventoryItemData) => {
    setSelectedItem({
      _id: item._id,
      itemCode: item.item_code,
      itemDescription: item.item_description,
      category: item.category,
      unit: item.unit,
      unitCost: item.unit_cost,
      quantityOnHand: item.quantity_on_hand,
      reorderLevel: 0, // Will be populated from backend
      projectName: item.project_name,
      supplier: item.supplier,
      remarks: item.remarks
    });
    setIsEditModalOpen(true);
  };

  const handleUpdateItem = async (formData: EditInventoryFormData) => {
    if (!selectedItem) return;

    try {
      const response = await fetch(`${API_BASE_URL}/api/inventory/${selectedItem._id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          item_description: formData.itemDescription,
          category: formData.category,
          unit: formData.unit,
          unit_cost: parseFloat(formData.unitCost),
          quantity_on_hand: parseFloat(formData.quantityOnHand),
          reorder_level: parseFloat(formData.reorderLevel),
          supplier: formData.supplier,
          remarks: formData.remarks
        })
      });

      if (response.ok) {
        const data = await response.json();
        if (data.success) {
          // Refresh inventory
          const response = await fetch(`${API_BASE_URL}/api/inventory`);
          if (response.ok) {
            const updatedData = await response.json();
            if (updatedData.success) {
              setInventoryItems(updatedData.items);
              setIsEditModalOpen(false);
              setSelectedItem(null);
            }
          }
        }
      }
    } catch (err) {
      console.error('Error updating inventory item:', err);
      alert('Failed to update inventory item');
    }
  };

  const handleDeleteItem = async (itemId: string) => {
    if (!confirm('Are you sure you want to delete this inventory item?')) return;

    try {
      const response = await fetch(`http://localhost:5000/api/inventory/${itemId}`, {
        method: 'DELETE'
      });

      if (response.ok) {
        const data = await response.json();
        if (data.success) {
          setInventoryItems(inventoryItems.filter(item => item._id !== itemId));
        }
      }
    } catch (err) {
      console.error('Error deleting inventory item:', err);
      alert('Failed to delete inventory item');
    }
  };

  const handleAdjustMaterials = (item: InventoryItemData) => {
    setSelectedItemForAdjustment(item);
    setIsAdjustmentModalOpen(true);
  };

  const handleViewHistory = async (item: InventoryItemData) => {
    setSelectedItemForAdjustment(item);
    
    try {
      const response = await fetch(`${API_BASE_URL}/api/inventory/${item._id}/adjustment-history`);
      if (response.ok) {
        const data = await response.json();
        if (data.success) {
          setAdjustmentHistory(data.adjustment_history || []);
        }
      }
    } catch (err) {
      console.error('Error fetching adjustment history:', err);
    }
    
    setIsHistoryModalOpen(true);
  };

  const handleMaterialsAdjustment = async (adjustmentData: AdjustmentData) => {
    try {
      const response = await fetch(`${API_BASE_URL}/api/inventory/${adjustmentData.itemId}/adjust-quantity`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type: adjustmentData.type,
          quantity: adjustmentData.quantity,
          reason: adjustmentData.reason
        })
      });

      if (response.ok) {
        const data = await response.json();
        if (data.success) {
          // Refresh inventory
          const response = await fetch(`${API_BASE_URL}/api/inventory`);
          if (response.ok) {
            const updatedData = await response.json();
            if (updatedData.success) {
              setInventoryItems(updatedData.items);
              setIsAdjustmentModalOpen(false);
              alert(`Materials ${adjustmentData.type === 'in' ? 'added' : 'removed'} successfully!`);
            }
          }
        }
      }
    } catch (err) {
      console.error('Error adjusting materials:', err);
      alert('Failed to adjust materials');
    }
  };

  return (
    <div className="flex h-screen bg-gray-50 overflow-hidden">
      <Sidebar activePage="inventory" />

      <div className="flex-1 ml-[280px] overflow-auto">
        <div className="p-8">
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
            className="mb-8"
          >
            <h1 className="text-3xl font-bold text-gray-900 mb-6">Inventory & Materials</h1>

            <div className="grid grid-cols-4 gap-4 mb-6">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, delay: 0.1 }}
                className="bg-white rounded-lg border-2 border-gray-200 p-5"
              >
                <p className="text-xs text-gray-600 mb-2">Total Items</p>
                <p className="text-3xl font-bold text-gray-900">{totalItems}</p>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, delay: 0.15 }}
                className="bg-white rounded-lg border-2 border-gray-200 p-5"
              >
                <p className="text-xs text-gray-600 mb-2">Total Value</p>
                <p className="text-3xl font-bold text-gray-900">
                  {formatCurrency(totalValue)}
                </p>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, delay: 0.2 }}
                className="bg-white rounded-lg border-2 border-gray-200 p-5"
              >
                <p className="text-xs text-gray-600 mb-2">Low Stock</p>
                <p className="text-3xl font-bold text-yellow-600">{lowStock}</p>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, delay: 0.25 }}
                className="bg-white rounded-lg border-2 border-gray-200 p-5"
              >
                <p className="text-xs text-gray-600 mb-2">Out of Stock</p>
                <p className="text-3xl font-bold text-red-600">{outOfStock}</p>
              </motion.div>
            </div>

            {/* Filters and Actions */}
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-3">
                {/* Category Filter */}
                <div className="relative">
                  <button
                    onClick={() => setShowCategoryDropdown(!showCategoryDropdown)}
                    className="appearance-none bg-white border-2 border-gray-300 rounded-lg px-4 py-2.5 pr-10 text-sm text-gray-700 font-medium cursor-pointer hover:border-gray-400 focus:outline-none focus:ring-2 focus:ring-[#FA5426] transition-all flex items-center gap-2"
                  >
                    {filterCategory}
                    <ChevronDown className="w-4 h-4" />
                  </button>
                  {showCategoryDropdown && (
                    <motion.div
                      initial={{ opacity: 0, y: -10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="absolute top-full left-0 mt-2 bg-white border border-gray-200 rounded-lg shadow-lg z-10 min-w-[200px]"
                    >
                      {categories.map(cat => (
                        <button
                          key={cat}
                          onClick={() => {
                            setFilterCategory(cat);
                            setShowCategoryDropdown(false);
                          }}
                          className="w-full text-left px-4 py-2.5 hover:bg-gray-100 transition-colors text-sm"
                        >
                          {cat}
                        </button>
                      ))}
                    </motion.div>
                  )}
                </div>

                {/* Project Filter */}
                <div className="relative">
                  <button
                    onClick={() => setShowProjectDropdown(!showProjectDropdown)}
                    className="appearance-none bg-white border-2 border-gray-300 rounded-lg px-4 py-2.5 pr-10 text-sm text-gray-700 font-medium cursor-pointer hover:border-gray-400 focus:outline-none focus:ring-2 focus:ring-[#FA5426] transition-all flex items-center gap-2"
                  >
                    {filterProject}
                    <ChevronDown className="w-4 h-4" />
                  </button>
                  {showProjectDropdown && (
                    <motion.div
                      initial={{ opacity: 0, y: -10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="absolute top-full left-0 mt-2 bg-white border border-gray-200 rounded-lg shadow-lg z-10 min-w-[200px] max-h-48 overflow-y-auto"
                    >
                      {projects.map(proj => (
                        <button
                          key={proj}
                          onClick={() => {
                            setFilterProject(proj);
                            setShowProjectDropdown(false);
                          }}
                          className="w-full text-left px-4 py-2.5 hover:bg-gray-100 transition-colors text-sm"
                        >
                          {proj}
                        </button>
                      ))}
                    </motion.div>
                  )}
                </div>
              </div>

              {/* Add Button */}
              <motion.button
                onClick={() => setIsAddModalOpen(true)}
                className="bg-[#FA5426] hover:bg-[#E94A1F] text-white rounded-lg px-6 py-2.5 font-bold text-sm shadow-md transition-all flex items-center gap-2"
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
              >
                <span className="text-lg">+</span>
                Add Item
              </motion.button>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.3 }}
            className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden"
          >
            <div className="border-b border-gray-200 px-6 py-4">
              <div className="flex items-center gap-6">
                <button
                  onClick={() => setActiveTab('beginning')}
                  className={`text-sm font-semibold pb-1 transition-colors duration-200 ${
                    activeTab === 'beginning'
                      ? 'text-[#FA5426] border-b-2 border-[#FA5426]'
                      : 'text-gray-600 hover:text-gray-900'
                  }`}
                >
                  Beginning Quantity
                </button>
                <button
                  onClick={() => setActiveTab('inout')}
                  className={`text-sm font-semibold pb-1 transition-colors duration-200 ${
                    activeTab === 'inout'
                      ? 'text-[#FA5426] border-b-2 border-[#FA5426]'
                      : 'text-gray-600 hover:text-gray-900'
                  }`}
                >
                  Materials In/Out
                </button>
                <button
                  onClick={() => setActiveTab('ending')}
                  className={`text-sm font-semibold pb-1 transition-colors duration-200 ${
                    activeTab === 'ending'
                      ? 'text-[#FA5426] border-b-2 border-[#FA5426]'
                      : 'text-gray-600 hover:text-gray-900'
                  }`}
                >
                  Ending Quantity
                </button>
                <button
                  onClick={() => setActiveTab('total')}
                  className={`text-sm font-semibold pb-1 transition-colors duration-200 ${
                    activeTab === 'total'
                      ? 'text-[#FA5426] border-b-2 border-[#FA5426]'
                      : 'text-gray-600 hover:text-gray-900'
                  }`}
                >
                  Total Amount
                </button>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="bg-blue-50 border-b border-gray-200">
                    <th className="text-center py-4 px-6 text-sm font-bold text-gray-900">
                      Item Code
                    </th>
                    <th className="text-center py-4 px-6 text-sm font-bold text-gray-900">
                      Item Description
                    </th>
                    <th className="text-center py-4 px-6 text-sm font-bold text-gray-900">
                      Category
                    </th>
                    <th className="text-center py-4 px-6 text-sm font-bold text-gray-900">
                      Unit
                    </th>
                    {activeTab === 'beginning' && (
                      <th className="text-center py-4 px-6 text-sm font-bold text-gray-900">
                        Beginning
                      </th>
                    )}
                    {activeTab === 'inout' && (
                      <>
                        <th className="text-center py-4 px-6 text-sm font-bold text-gray-900">
                          Materials In
                        </th>
                        <th className="text-center py-4 px-6 text-sm font-bold text-gray-900">
                          Materials Out
                        </th>
                      </>
                    )}
                    {activeTab === 'ending' && (
                      <>
                        <th className="text-center py-4 px-6 text-sm font-bold text-gray-900">
                          Ending Quantity
                        </th>
                        <th className="text-center py-4 px-6 text-sm font-bold text-gray-900">
                          Unit Cost
                        </th>
                      </>
                    )}
                    {activeTab === 'total' && (
                      <>
                        <th className="text-center py-4 px-6 text-sm font-bold text-gray-900">
                          Quantity
                        </th>
                        <th className="text-center py-4 px-6 text-sm font-bold text-gray-900">
                          Unit Cost
                        </th>
                        <th className="text-center py-4 px-6 text-sm font-bold text-gray-900">
                          Total Amount
                        </th>
                      </>
                    )}
                    {activeTab !== 'total' && (
                      <th className="text-center py-4 px-6 text-sm font-bold text-gray-900">
                        Project Name
                      </th>
                    )}
                    <th className="text-center py-4 px-6 text-sm font-bold text-gray-900">
                      Remarks
                    </th>
                    <th className="text-center py-4 px-6 text-sm font-bold text-gray-900">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {isLoading ? (
                    <tr>
                      <td colSpan={10} className="py-8 text-center">
                        <div className="flex items-center justify-center gap-2">
                          <div className="animate-spin h-4 w-4 border-2 border-[#FA5426] border-t-transparent rounded-full"></div>
                          <span className="text-sm text-gray-600">Loading inventory...</span>
                        </div>
                      </td>
                    </tr>
                  ) : filteredItems.length === 0 ? (
                    <tr>
                      <td colSpan={10} className="py-8 text-center">
                        <p className="text-gray-500 text-sm">No inventory items found.</p>
                      </td>
                    </tr>
                  ) : (
                    filteredItems.map((item, index) => {
                      const displayItem = transformInventoryItem(item);
                      return (
                      <motion.tr
                        key={item._id}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.3, delay: 0.4 + index * 0.05 }}
                        className="border-b border-gray-100 hover:bg-gray-50 transition-colors duration-150"
                      >
                        <td className="py-4 px-6 text-center">
                          <span className="text-sm text-gray-900 font-medium">{displayItem.itemCode}</span>
                        </td>
                        <td className="py-4 px-6 text-center">
                          <span className="text-sm text-gray-900">{displayItem.itemDescription}</span>
                        </td>
                        <td className="py-4 px-6 text-center">
                          <span className="text-sm text-gray-900">{item.category}</span>
                        </td>
                        <td className="py-4 px-6 text-center">
                          <span className="text-sm text-gray-900">{item.unit}</span>
                        </td>
                        {activeTab === 'beginning' && (
                          <td className="py-4 px-6 text-center">
                            <span className="text-sm font-semibold text-gray-900">
                              {item.beginning_quantity !== undefined && item.beginning_quantity !== null 
                                ? item.beginning_quantity 
                                : item.quantity_on_hand}
                            </span>
                          </td>
                        )}
                        {activeTab === 'inout' && (
                          <>
                            <td className="py-4 px-6 text-center">
                              <span className="text-sm text-green-600 font-medium">+{item.materials_in}</span>
                            </td>
                            <td className="py-4 px-6 text-center">
                              <span className="text-sm text-red-600 font-medium">-{item.materials_out}</span>
                            </td>
                          </>
                        )}
                        {activeTab === 'ending' && (
                          <>
                            <td className="py-4 px-6 text-center">
                              <span className="text-sm text-gray-900">{item.quantity_on_hand}</span>
                            </td>
                            <td className="py-4 px-6 text-center">
                              <span className="text-sm text-gray-900">
                                ₱{item.unit_cost.toLocaleString('en-PH', {
                                  minimumFractionDigits: 2,
                                  maximumFractionDigits: 2
                                })}
                              </span>
                            </td>
                          </>
                        )}
                        {activeTab === 'total' && (
                          <>
                            <td className="py-4 px-6 text-center">
                              <span className="text-sm text-gray-900">{item.quantity_on_hand}</span>
                            </td>
                            <td className="py-4 px-6 text-center">
                              <span className="text-sm text-gray-900">
                                ₱{item.unit_cost.toLocaleString('en-PH', {
                                  minimumFractionDigits: 2,
                                  maximumFractionDigits: 2
                                })}
                              </span>
                            </td>
                            <td className="py-4 px-6 text-center">
                              <span className="text-sm font-semibold text-gray-900">
                                ₱{item.total_amount.toLocaleString('en-PH', {
                                  minimumFractionDigits: 2,
                                  maximumFractionDigits: 2
                                })}
                              </span>
                            </td>
                          </>
                        )}
                        {activeTab !== 'total' && (
                          <td className="py-4 px-6 text-center">
                            <span className="text-sm text-gray-900">{item.project_name}</span>
                          </td>
                        )}
                        <td className="py-4 px-6 text-center">
                          <span className="text-sm text-gray-600">{item.remarks || '-'}</span>
                        </td>
                        <td className="py-4 px-6 text-center">
                          <div className="flex items-center justify-center gap-2">
                            <motion.button
                              onClick={() => handleAdjustMaterials(item)}
                              className="p-2 text-green-600 hover:bg-green-50 rounded-lg transition-colors"
                              whileHover={{ scale: 1.1 }}
                              whileTap={{ scale: 0.95 }}
                              title="Adjust Materials In/Out"
                            >
                              <Plus className="w-4 h-4" />
                            </motion.button>
                            <motion.button
                              onClick={() => handleViewHistory(item)}
                              className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                              whileHover={{ scale: 1.1 }}
                              whileTap={{ scale: 0.95 }}
                              title="View History"
                            >
                              <MoreVertical className="w-4 h-4" />
                            </motion.button>
                            <motion.button
                              onClick={() => handleEditItem(item)}
                              className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                              whileHover={{ scale: 1.1 }}
                              whileTap={{ scale: 0.95 }}
                              title="Edit"
                            >
                              <Edit2 className="w-4 h-4" />
                            </motion.button>
                            <motion.button
                              onClick={() => handleDeleteItem(item._id)}
                              className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                              whileHover={{ scale: 1.1 }}
                              whileTap={{ scale: 0.95 }}
                              title="Delete"
                            >
                              <Trash2 className="w-4 h-4" />
                            </motion.button>
                          </div>
                        </td>
                      </motion.tr>
                    );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </motion.div>
        </div>
      </div>

      <AddInventoryModal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        onSubmit={handleAddItem}
        projects={projects.filter(p => p !== 'All Projects')}
      />

      {selectedItem && (
        <EditInventoryModal
          isOpen={isEditModalOpen}
          onClose={() => {
            setIsEditModalOpen(false);
            setSelectedItem(null);
          }}
          onSubmit={handleUpdateItem}
          initialData={selectedItem}
        />
      )}

      <MaterialsAdjustmentModal
        isOpen={isAdjustmentModalOpen}
        onClose={() => {
          setIsAdjustmentModalOpen(false);
          setSelectedItemForAdjustment(null);
        }}
        onSubmit={handleMaterialsAdjustment}
        itemData={selectedItemForAdjustment}
      />

      <AdjustmentHistoryModal
        isOpen={isHistoryModalOpen}
        onClose={() => {
          setIsHistoryModalOpen(false);
          setSelectedItemForAdjustment(null);
          setAdjustmentHistory([]);
        }}
        itemData={selectedItemForAdjustment}
        adjustmentHistory={adjustmentHistory}
      />
    </div>
  );
}
