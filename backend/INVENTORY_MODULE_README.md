# Inventory & Materials Module - Refactored

## Overview

The Inventory & Materials module has been completely refactored to provide comprehensive inventory tracking and seamless integration with the Portfolio Management and Project Costs & Receipts modules. This allows for real-time tracking of materials across projects and automatic inventory adjustments based on project costs.

## Key Features

### 1. **Comprehensive Inventory Management**
- Add, edit, and delete inventory items
- Track inventory by category and project
- Monitor beginning quantity, materials in/out, and ending quantity
- Automatic total amount calculation (Quantity × Unit Cost)
- Reorder level alerts for low stock items

### 2. **Category-based Organization**
- Pre-defined material categories:
  - Steel, Electrical, Concrete, Lumber, Paint & Coatings
  - Plumbing, HVAC, Hardware, Tools, Safety Equipment, Other
- Filter inventory by category for better organization

### 3. **Project Integration**
- Link inventory items to specific projects
- Filter inventory by project
- View all materials allocated to each project
- Track materials usage per project

### 4. **Cost Tracking Integration**
- Automatic inventory adjustment when project costs are created
- Link inventory items directly to project cost entries
- Track which cost entries affected which inventory items
- Materials In/Out tracking shows usage patterns

### 5. **Real-time Analytics Dashboard**
- Total inventory items count
- Total inventory value (₱)
- Low stock warnings (customizable threshold)
- Out of stock alerts
- Dynamic statistics based on filters

## Backend API Endpoints

### Inventory Management

#### `GET /api/inventory`
Retrieve all inventory items with optional filtering.

**Query Parameters:**
- `category`: Filter by category
- `project_id`: Filter by project
- `low_stock`: Filter low stock items (true/false)

**Response:**
```json
{
  "success": true,
  "items": [
    {
      "_id": "objectId",
      "item_code": "S00005",
      "item_description": "Steel Beams",
      "category": "Steel",
      "unit": "PC",
      "quantity_on_hand": 15,
      "beginning_quantity": 20,
      "materials_in": 0,
      "materials_out": 5,
      "unit_cost": 2500.00,
      "total_amount": 37500.00,
      "project_name": "Office Renovation",
      "supplier": "Steel Corp",
      "remarks": "Buffer stock"
    }
  ],
  "count": 1
}
```

#### `POST /api/inventory`
Create a new inventory item.

**Request Body:**
```json
{
  "item_code": "S00005",
  "item_description": "Steel Beams",
  "category": "Steel",
  "unit": "PC",
  "unit_cost": 2500.00,
  "quantity_on_hand": 20,
  "reorder_level": 10,
  "project_name": "Office Renovation",
  "supplier": "Steel Corp",
  "remarks": "Buffer stock"
}
```

#### `PATCH /api/inventory/<item_id>`
Update an inventory item.

**Request Body:** (all fields optional)
```json
{
  "item_description": "Steel Beams (Updated)",
  "category": "Steel",
  "unit_cost": 2600.00,
  "quantity_on_hand": 18,
  "reorder_level": 12,
  "supplier": "Updated Supplier",
  "remarks": "Updated remarks"
}
```

#### `PATCH /api/inventory/<item_id>/adjust-quantity`
Adjust inventory quantity (materials in/out).

**Request Body:**
```json
{
  "type": "in" or "out",
  "quantity": 5,
  "reason": "Received from supplier",
  "related_cost_id": "objectId"
}
```

#### `DELETE /api/inventory/<item_id>`
Delete an inventory item.

#### `GET /api/inventory/<item_id>`
Get a specific inventory item.

#### `GET /api/inventory/stats/summary`
Get inventory summary statistics.

**Response:**
```json
{
  "success": true,
  "total_items": 5,
  "total_value": 150000.00,
  "low_stock": 2,
  "out_of_stock": 0
}
```

#### `GET /api/inventory/project/<project_id>`
Get all inventory items for a specific project.

### Project Costs Integration

#### `POST /api/project-costs/<cost_id>/link-inventory`
Link a project cost to an inventory item for automatic tracking.

**Request Body:**
```json
{
  "inventory_item_id": "objectId",
  "quantity_deducted": 5
}
```

**Response:**
```json
{
  "success": true,
  "message": "Inventory linked to project cost successfully",
  "new_inventory_quantity": 15
}
```

#### `GET /api/project-costs/inventory/summary`
Get a summary of all project costs grouped by category and their inventory impact.

## Frontend Components

### Main Page: `src/pages/InventoryMaterials/index.tsx`
- Displays inventory items in a tabbed interface
- Filter by category and project
- View different perspectives (Beginning, In/Out, Ending, Total)
- Add, edit, and delete inventory items

### AddInventoryModal: `src/components/InventoryMaterials/AddInventoryModal.tsx`
- Form to create new inventory items
- Category and unit selection
- Project linking
- Form validation with error handling

### EditInventoryModal: `src/components/InventoryMaterials/EditInventoryModal.tsx`
- Form to update existing inventory items
- Pre-populated with current data
- Similar validation as add modal

## Data Structure

### Inventory Item Document (MongoDB)
```javascript
{
  _id: ObjectId,
  item_code: String,           // Unique identifier
  item_description: String,     // Item name
  category: String,             // Material category
  unit: String,                 // Unit of measurement (PC, M, KG, etc.)
  unit_cost: Number,            // Cost per unit
  quantity_on_hand: Number,     // Current stock
  beginning_quantity: Number,   // Initial stock when created
  reorder_level: Number,        // Minimum threshold
  project_id: String,           // Associated project ID
  project_name: String,         // Associated project name
  supplier: String,             // Supplier name
  remarks: String,              // Additional notes
  materials_in: Number,         // Total quantity received
  materials_out: Number,        // Total quantity used
  total_amount: Number,         // quantity_on_hand × unit_cost
  adjustment_history: [
    {
      type: String,             // 'in' or 'out'
      quantity: Number,
      reason: String,
      related_cost_id: String,  // Link to project cost
      timestamp: Date
    }
  ],
  created_at: Date,
  updated_at: Date
}
```

## Integration Flow

### 1. **Create Inventory Item**
- User adds item through Inventory page
- Item is stored with project association
- Inventory dashboard updates automatically

### 2. **Create Project Cost**
- User creates cost entry in Project Costs & Receipts
- Cost includes quantity, category, and material details
- Cost is pending initially

### 3. **Link Cost to Inventory** (Optional but Recommended)
- Admin can manually link cost to inventory item
- Inventory quantity automatically reduced
- Adjustment history records the transaction
- Provides traceability of material usage

### 4. **Approve Cost**
- When cost status changes to "Approved"
- Inventory tracking is marked as adjusted
- Materials out count is incremented
- Low stock warnings trigger if needed

### 5. **Monitor & Report**
- Dashboard shows real-time inventory status
- Filter by project to see project-specific materials
- View materials in/out patterns
- Generate reports on inventory usage

## Key Features Implemented

✅ **Full CRUD Operations**
- Create, Read, Update, Delete inventory items
- Persistent storage in MongoDB

✅ **Dynamic Filtering**
- Filter by category
- Filter by project
- View low stock items

✅ **Automatic Calculations**
- Total amount = Quantity × Unit Cost
- Auto-update on quantity or cost changes

✅ **Material Tracking**
- Beginning quantity tracking
- Materials in/out tracking
- Adjustment history with timestamps

✅ **Project Integration**
- Link inventory to projects
- View all items for a project
- Track usage per project

✅ **Cost Integration**
- Link project costs to inventory
- Automatic quantity deduction
- Traceability of usage

✅ **Status Indicators**
- Low stock warnings (yellow)
- Out of stock alerts (red)
- Visual indicators in dashboard

✅ **User Experience**
- Modal-based forms with validation
- Real-time data updates
- Responsive design
- Smooth animations

## Usage Guide

### Adding Inventory
1. Click "Add Item" button
2. Fill in item details (code, description, category, etc.)
3. Select unit and costs
4. Enter quantity and reorder level
5. Select associated project
6. Submit

### Editing Inventory
1. Click edit icon on item row
2. Update desired fields
3. Submit changes
4. Dashboard updates automatically

### Filtering
1. Use category dropdown to filter by material type
2. Use project dropdown to filter by project
3. Combine filters for specific views

### Linking to Costs
1. Create project cost entry
2. Link cost to inventory item via API endpoint
3. Quantity automatically adjusted
4. Adjustment recorded in history

### Monitoring
1. Check dashboard cards for summary
2. Look for yellow/red indicators for low/out of stock
3. Review materials in/out to understand usage
4. Use project filter to see specific allocations

## Technical Stack

**Frontend:**
- React with TypeScript
- Framer Motion for animations
- Tailwind CSS for styling
- Lucide React for icons

**Backend:**
- Flask REST API
- MongoDB for data persistence
- Python for server logic

**Database:**
- MongoDB Collections:
  - `inventory` - Inventory items
  - `project_costs` - Project cost entries
  - `projects` - Portfolio projects

## Future Enhancements

- [ ] Automated reorder notifications
- [ ] Barcode/QR code scanning
- [ ] Supplier management integration
- [ ] Inventory forecasting
- [ ] Multi-location warehouse support
- [ ] Inventory adjustments history UI
- [ ] Batch operations (add/update multiple items)
- [ ] Export reports (PDF/Excel)
- [ ] Real-time inventory alerts
- [ ] Inventory valuation methods

## Troubleshooting

### Inventory items not showing
- Ensure MongoDB is running
- Check if backend is connecting properly
- Verify inventory routes are registered in app.py

### Linking to costs not working
- Ensure both inventory item and cost entry exist
- Check if IDs are valid ObjectIds
- Verify quantity available is sufficient

### Calculations incorrect
- Clear browser cache
- Refresh page
- Check if unit_cost and quantity are valid numbers

### Filters not working
- Ensure items exist in selected category/project
- Try clearing filters and selecting again
- Check browser console for errors

## Support

For issues or questions, check:
1. Browser console for error messages
2. Backend logs for API errors
3. MongoDB for data consistency
4. This documentation for usage examples
