import { useState } from 'react';
import { motion } from 'framer-motion';
import { ChevronDown } from 'lucide-react';
import Sidebar from '../../components/Layout/Sidebar';

interface InventoryItem {
  id: string;
  itemCode: string;
  itemDescription: string;
  category: string;
  unit: string;
  beginningQuantity: number;
  materialsIn: number;
  materialsOut: number;
  endingQuantity: number;
  unitCost: number;
  totalAmount: number;
  projectName: string;
  remarks: string;
}

const mockInventoryData: InventoryItem[] = [
  {
    id: '1',
    itemCode: 'S00005',
    itemDescription: 'Steel Beams',
    category: 'Steel',
    unit: 'PC',
    beginningQuantity: 15,
    materialsIn: 5,
    materialsOut: 10,
    endingQuantity: 15,
    unitCost: 2500.00,
    totalAmount: 37500.00,
    projectName: 'Office Renovation',
    remarks: 'Buffer'
  },
  {
    id: '2',
    itemCode: 'W00003',
    itemDescription: 'Wiring',
    category: 'Electrical',
    unit: 'M',
    beginningQuantity: 300,
    materialsIn: 150,
    materialsOut: 200,
    endingQuantity: 300,
    unitCost: 45.00,
    totalAmount: 13500.00,
    projectName: 'Warehouse Expansion',
    remarks: 'Buffrtical installation'
  }
];

export default function InventoryMaterials() {
  const [inventoryItems] = useState<InventoryItem[]>(mockInventoryData);
  const [activeTab, setActiveTab] = useState<'beginning' | 'inout' | 'ending' | 'total'>('beginning');

  const totalItems = 156;
  const totalValue = 2400000;
  const lowStock = 8;
  const outOfStock = 3;

  return (
    <div className="flex h-screen bg-gray-50 overflow-hidden">
      <Sidebar activePage="inventory" />

      <div className="flex-1 ml-[230px] overflow-auto">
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
                  ₱{(totalValue / 1000000).toFixed(1)}M
                </p>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, delay: 0.2 }}
                className="bg-white rounded-lg border-2 border-gray-200 p-5"
              >
                <p className="text-xs text-gray-600 mb-2">Low Stock</p>
                <p className="text-3xl font-bold text-gray-900">{lowStock}</p>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, delay: 0.25 }}
                className="bg-white rounded-lg border-2 border-gray-200 p-5"
              >
                <p className="text-xs text-gray-600 mb-2">Out of Stock</p>
                <p className="text-3xl font-bold text-gray-900">{outOfStock}</p>
              </motion.div>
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
                  </tr>
                </thead>
                <tbody>
                  {inventoryItems.length === 0 ? (
                    <tr>
                      <td colSpan={activeTab === 'inout' ? 8 : activeTab === 'ending' ? 8 : activeTab === 'total' ? 8 : 7} className="py-8 text-center">
                        <p className="text-gray-500 text-sm">No inventory items found.</p>
                      </td>
                    </tr>
                  ) : (
                    inventoryItems.map((item, index) => (
                      <motion.tr
                        key={item.id}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.3, delay: 0.4 + index * 0.05 }}
                        className="border-b border-gray-100 hover:bg-gray-50 transition-colors duration-150"
                      >
                        <td className="py-4 px-6 text-center">
                          <span className="text-sm text-gray-900">{item.itemCode}</span>
                        </td>
                        <td className="py-4 px-6 text-center">
                          <span className="text-sm text-gray-900">{item.itemDescription}</span>
                        </td>
                        <td className="py-4 px-6 text-center">
                          <span className="text-sm text-gray-900">{item.category}</span>
                        </td>
                        <td className="py-4 px-6 text-center">
                          <span className="text-sm text-gray-900">{item.unit}</span>
                        </td>
                        {activeTab === 'beginning' && (
                          <td className="py-4 px-6 text-center">
                            <span className="text-sm text-gray-900">{item.beginningQuantity}</span>
                          </td>
                        )}
                        {activeTab === 'inout' && (
                          <>
                            <td className="py-4 px-6 text-center">
                              <span className="text-sm text-gray-900">{item.materialsIn}</span>
                            </td>
                            <td className="py-4 px-6 text-center">
                              <span className="text-sm text-gray-900">{item.materialsOut}</span>
                            </td>
                          </>
                        )}
                        {activeTab === 'ending' && (
                          <>
                            <td className="py-4 px-6 text-center">
                              <span className="text-sm text-gray-900">{item.endingQuantity}</span>
                            </td>
                            <td className="py-4 px-6 text-center">
                              <span className="text-sm text-gray-900">
                                ₱{item.unitCost.toLocaleString('en-PH', {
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
                              <span className="text-sm text-gray-900">{item.endingQuantity}</span>
                            </td>
                            <td className="py-4 px-6 text-center">
                              <span className="text-sm text-gray-900">
                                ₱{item.unitCost.toLocaleString('en-PH', {
                                  minimumFractionDigits: 2,
                                  maximumFractionDigits: 2
                                })}
                              </span>
                            </td>
                            <td className="py-4 px-6 text-center">
                              <span className="text-sm font-semibold text-gray-900">
                                ₱{item.totalAmount.toLocaleString('en-PH', {
                                  minimumFractionDigits: 2,
                                  maximumFractionDigits: 2
                                })}
                              </span>
                            </td>
                          </>
                        )}
                        {activeTab !== 'total' && (
                          <td className="py-4 px-6 text-center">
                            <span className="text-sm text-gray-900">{item.projectName}</span>
                          </td>
                        )}
                        <td className="py-4 px-6 text-center">
                          <span className="text-sm text-gray-900">{item.remarks}</span>
                        </td>
                      </motion.tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
}
