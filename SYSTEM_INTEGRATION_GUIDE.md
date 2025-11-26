# System Integration Guide

## Overview
This document outlines how the Inventory & Materials module integrates with Portfolio Management and Project Costs & Receipts to create a cohesive construction project management system.

## System Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                  CCMS - Construction Management System            │
└─────────────────────────────────────────────────────────────────┘
         │                    │                    │
         │                    │                    │
    ┌────▼────┐         ┌─────▼─────┐      ┌──────▼──────┐
    │Portfolio│         │Inventory &│      │ Project     │
    │Management│         │Materials  │      │ Costs &     │
    │          │◄──────►│           │◄────►│ Receipts    │
    └──────────┘        └───────────┘      └─────────────┘
         │                    │                    │
         └────────┬───────────┴────────┬──────────┘
                  │                    │
           ┌──────▼────────────────────▼──────┐
           │      MongoDB Database             │
           │  ├─ projects                     │
           │  ├─ inventory                    │
           │  ├─ project_costs                │
           │  ├─ project_progress             │
           │  └─ admins                       │
           └─────────────────────────────────┘
```

## Data Flow

### 1. Project Creation (Portfolio Management → Inventory & Costs)

```
User creates new project
    ↓
Project stored in 'projects' collection
    ↓
Project name available in:
    - Inventory item creation (project selection)
    - Project costs entry (project selection)
```

**Data Structure:**
```javascript
// projects collection
{
  _id: ObjectId,
  projectName: "Office Renovation",
  location: "123 Business Ave",
  client: "ABC Corporation",
  startDate: "01/15/2024",
  endDate: "03/15/2024",
  status: "Ongoing"
}
```

### 2. Inventory Item Creation (Inventory Module)

```
User adds inventory item
    ↓
Item linked to specific project
    ↓
Item stored with:
    - project_name (reference)
    - project_id (if needed)
    - quantity_on_hand (beginning inventory)
    - reorder_level (threshold for low stock alerts)
```

**Data Structure:**
```javascript
// inventory collection
{
  _id: ObjectId,
  item_code: "S00005",
  item_description: "Steel Beams",
  category: "Steel",
  unit: "PC",
  unit_cost: 2500,
  quantity_on_hand: 20,
  beginning_quantity: 20,
  project_name: "Office Renovation",
  reorder_level: 10,
  materials_in: 0,
  materials_out: 0,
  total_amount: 50000
}
```

### 3. Project Cost Creation (Project Costs & Receipts → Inventory)

```
User creates cost entry
    ↓
Cost includes:
    - project_name (links to project)
    - category (e.g., "Steel", "Labor", "Equipment")
    - quantity (quantity used/purchased)
    - unit (unit of measurement)
    - unit_cost (cost per unit)
    - total (quantity × unit_cost)
    ↓
Cost stored with "Pending" status
    ↓
Data structure:
```

**Data Structure:**
```javascript
// project_costs collection
{
  _id: ObjectId,
  project_name: "Office Renovation",
  date: "2024-01-20T10:30:00Z",
  type: "Materials",
  category: "Steel",
  quantity: 5,
  unit: "PC",
  unit_cost: 2500,
  total: 12500,
  status: "Pending",
  receipt_metadata: []
}
```

### 4. Inventory-Cost Linking (Integration Point)

```
Step 1: User approves project cost
    ↓
Step 2: Cost status changes to "Approved"
    ↓
Step 3: Link cost to inventory item:
    POST /api/project-costs/{costId}/link-inventory
    {
      "inventory_item_id": "{inventoryId}",
      "quantity_deducted": 5
    }
    ↓
Step 4: Automatic inventory adjustment:
    - quantity_on_hand: 20 - 5 = 15
    - materials_out: 0 + 5 = 5
    - total_amount: 15 × 2500 = 37,500
    ↓
Step 5: Adjustment recorded in history
```

### 5. Real-time Updates (Dashboard)

```
Inventory Dashboard receives updates:
    ↓
    ├─ Total Items: 5
    ├─ Total Value: ₱150,000
    ├─ Low Stock: 2 items
    ├─ Out of Stock: 0 items
    ↓
Statistics calculated from:
    - Sum of all quantity_on_hand
    - Sum of all total_amount
    - Count where quantity_on_hand ≤ reorder_level
    - Count where quantity_on_hand = 0
```

## Integration Scenarios

### Scenario 1: Basic Material Tracking

**Setup:**
1. Create project: "Warehouse Expansion"
2. Add inventory: 100 units of "Concrete" at ₱500/unit
3. Create project cost: 20 units concrete purchased for ₱10,000

**Integration:**
```
Timeline:
├─ T0: Create project "Warehouse Expansion"
├─ T1: Add 100 units concrete to inventory
│   └─ Inventory: 100 units, ₱50,000 total
├─ T2: Create cost entry: 20 units @ ₱500 = ₱10,000 (Pending)
├─ T3: Link cost to inventory (Optional but recommended)
│   └─ Inventory: 80 units, ₱40,000 total
│   └─ Materials Out: 20
├─ T4: Approve cost
│   └─ Cost status: Approved
│   └─ Adjustment recorded in history
└─ Result: Complete traceability of material usage
```

### Scenario 2: Multiple Projects, Shared Materials

**Setup:**
1. Warehouse with shared inventory
2. Two projects: "Renovation" and "New Construction"
3. Same material (Steel) used in both projects

**Integration:**
```
Create separate inventory items for each project:

Item 1: Steel - Office Renovation
├─ Quantity: 50 units
├─ Project: Office Renovation
└─ Tracked separately

Item 2: Steel - Warehouse Expansion
├─ Quantity: 75 units
├─ Project: Warehouse Expansion
└─ Tracked separately

Benefits:
├─ Project-specific material tracking
├─ Accurate cost allocation per project
├─ Prevent cross-project confusion
└─ Detailed project reports
```

### Scenario 3: Low Stock Alerts & Reordering

**Setup:**
1. Inventory item: Steel with reorder_level = 20 units
2. Current stock: 25 units

**Integration:**
```
Current State:
├─ quantity_on_hand: 25
├─ reorder_level: 20
├─ Status: OK (green indicator)

Materials used from project cost:
├─ Create cost: 10 units steel
├─ Link to inventory
└─ Adjust: 25 - 10 = 15 units

New State:
├─ quantity_on_hand: 15
├─ reorder_level: 20
├─ Status: LOW STOCK (yellow indicator)
└─ Action: Alert user to reorder

Notification sent to:
├─ Dashboard warning
└─ Admin email (future feature)
```

## API Integration Patterns

### Pattern 1: Create and Link in One Workflow

```javascript
// Frontend workflow
1. User creates project cost with quantity: 10 units
2. Cost saved with ID: "cost123"
3. User clicks "Link to Inventory"
4. Select inventory item: "Steel" ID: "inv456"
5. Call endpoint:
   POST /api/project-costs/cost123/link-inventory
   {
     "inventory_item_id": "inv456",
     "quantity_deducted": 10
   }
6. Response: Inventory updated successfully
7. User sees new quantity in Inventory dashboard
```

### Pattern 2: Batch Inventory Summary

```javascript
// Get all costs grouped by category
GET /api/project-costs/inventory/summary

Response:
{
  summary: [
    {
      _id: { category: "Steel", status: "Approved" },
      count: 5,
      total_quantity: 50,
      total_amount: 125000
    },
    {
      _id: { category: "Electrical", status: "Pending" },
      count: 3,
      total_quantity: 200,
      total_amount: 45000
    }
  ]
}
```

### Pattern 3: Project-specific Inventory

```javascript
// Get inventory for specific project
GET /api/inventory/project/project123

Response:
{
  items: [
    {
      item_code: "S001",
      item_description: "Steel Beams",
      quantity_on_hand: 15,
      unit_cost: 2500,
      total_amount: 37500
    },
    {
      item_code: "E001",
      item_description: "Wiring",
      quantity_on_hand: 300,
      unit_cost: 45,
      total_amount: 13500
    }
  ]
}
```

## Database Relationships

### Foreign Key References

```
projects
├─ _id: ObjectId
├─ projectName: String
└─ [Used as reference in inventory and costs]

inventory
├─ _id: ObjectId
├─ project_name: String [FK→projects.projectName]
├─ project_id: String (optional) [FK→projects._id]
├─ quantity_on_hand: Number
└─ adjustment_history:
   └─ related_cost_id: String [FK→project_costs._id]

project_costs
├─ _id: ObjectId
├─ project_name: String [FK→projects.projectName]
├─ category: String
├─ quantity: Number
├─ linked_inventory_id: String (optional) [FK→inventory._id]
└─ inventory_adjusted: Boolean
```

## Synchronization Strategies

### Strategy 1: Immediate Sync (Current Implementation)

```
User Action → API Call → Database Update → Frontend Refresh
└─ Advantages: Real-time updates, immediate consistency
└─ Disadvantages: More API calls
```

### Strategy 2: Batch Sync (Potential Future)

```
User Action → Queue Update → Batch Process → DB → Frontend
└─ Advantages: Fewer API calls, better performance
└─ Disadvantages: Slight delay in updates
```

### Strategy 3: Event-driven (Potential Future)

```
Cost Approved Event → Trigger Inventory Adjustment → Notify Dashboard
└─ Advantages: Decoupled services, scalable
└─ Disadvantages: More complex infrastructure
```

## Error Handling & Validation

### Validation Chain

```
User Input
    ↓
Frontend Validation
├─ Required fields present
├─ Numeric values valid
├─ Dates in correct format
    ↓
Backend Validation
├─ ObjectID validity
├─ Data types correct
├─ Business rules:
│  ├─ Item code uniqueness
│  ├─ Sufficient inventory available
│  └─ Cost amounts match calculations
    ↓
Database Constraints
├─ Duplicate key check
├─ Reference integrity
└─ Data type validation
    ↓
Response to Frontend
├─ Success: Update UI
├─ Error: Display message
└─ Retry: Provide options
```

### Common Scenarios

**Scenario: Insufficient Inventory**
```
User tries to deduct 50 units but only 30 available

Response:
{
  "success": false,
  "message": "Insufficient inventory. Available: 30"
}

Frontend: Shows error alert to user
```

**Scenario: Item Code Already Exists**
```
User tries to add item with duplicate code

Response:
{
  "success": false,
  "message": "Item code 'S00005' already exists"
}

Frontend: Highlights item_code field with error
```

## Performance Considerations

### Query Optimization

```javascript
// Efficient queries
1. Index on project_name for fast filtering
2. Index on category for category-based searches
3. Index on quantity_on_hand for low stock queries
4. Compound index on (project_name, category)

// Aggregation pipeline
- Group by category for summaries
- Sum total amounts for value calculations
- Filter in pipeline before returning data
```

### Caching Strategy (Future)

```javascript
// Cache inventory summary
Cache Key: 'inventory:summary:all'
TTL: 5 minutes
Update: On any inventory change

// Cache project list
Cache Key: 'projects:list'
TTL: 10 minutes
Update: On any project creation/update
```

## Troubleshooting Integration Issues

### Issue 1: Cost not updating inventory

**Cause:** Manual linking not done or failed

**Solution:**
1. Check if cost and inventory exist
2. Verify IDs are correct ObjectIds
3. Call link endpoint:
   ```
   POST /api/project-costs/{costId}/link-inventory
   ```
4. Check response for errors

### Issue 2: Inventory quantity mismatch

**Cause:** Multiple updates without proper synchronization

**Solution:**
1. Refresh page to fetch latest data
2. Check adjustment history for all changes
3. Verify no duplicate adjustments
4. Contact admin if data still incorrect

### Issue 3: Dashboard not updating

**Cause:** Stale cache or API not called

**Solution:**
1. Manually refresh page (F5)
2. Clear browser cache
3. Check network tab for failed requests
4. Verify backend is running

## Future Integration Points

### 1. Employee/Labor Payroll
```
When labor cost created:
├─ Link to project
├─ Update project expense summary
└─ Potential inventory: Equipment hours tracking
```

### 2. Expense Review System
```
When expense approved:
├─ If material cost → Adjust inventory
├─ If equipment → Update maintenance logs
└─ Generate receipt and record
```

### 3. Reports & Analytics
```
Generate reports combining:
├─ Project progress (from Portfolio)
├─ Material usage (from Inventory)
├─ Cost breakdown (from Costs)
└─ Employee hours (from Payroll)
```

## Summary

The integrated system provides:
- ✅ **Complete Material Tracking**: From inventory to project usage
- ✅ **Accurate Cost Allocation**: Link costs to inventory
- ✅ **Real-time Analytics**: Dashboard shows current state
- ✅ **Project Integration**: All data tied to projects
- ✅ **Audit Trail**: Complete history of all changes
- ✅ **Error Prevention**: Validation at multiple levels
- ✅ **Scalability**: Ready for future enhancements
