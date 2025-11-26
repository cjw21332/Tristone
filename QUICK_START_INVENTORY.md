# Quick Start Guide - Inventory & Materials Module

## 🚀 Getting Started in 5 Minutes

### 1. Start the Application
```bash
cd c:\Users\QCU\Desktop\CCMS
npm run electron-dev
```

Wait for both Vite dev server and Electron window to open.

### 2. Access Inventory Module
1. Open the application
2. Click on **"Inventory & Materials"** in the left sidebar
3. You should see the Inventory dashboard

### 3. Create Your First Inventory Item

**Option A: Using the UI**
1. Click the **"+ Add Item"** button (top right)
2. Fill in the form:
   - **Item Code**: S00001 (unique identifier)
   - **Description**: Steel Beams
   - **Category**: Steel
   - **Unit**: PC (pieces)
   - **Unit Cost**: 2500
   - **Quantity**: 20
   - **Reorder Level**: 10 (alert when below this)
   - **Project**: Select from dropdown
   - **Supplier**: (optional) ABC Steel Corp
   - **Remarks**: (optional) Buffer stock
3. Click **"Add Item"**

**Option B: Using API (via Postman or curl)**
```bash
curl -X POST http://localhost:5000/api/inventory \
  -H "Content-Type: application/json" \
  -d '{
    "item_code": "S00001",
    "item_description": "Steel Beams",
    "category": "Steel",
    "unit": "PC",
    "unit_cost": 2500,
    "quantity_on_hand": 20,
    "reorder_level": 10,
    "project_name": "Office Renovation",
    "supplier": "ABC Steel Corp",
    "remarks": "Buffer stock"
  }'
```

### 4. View Your Item
- Item appears in the inventory table
- Dashboard stats update automatically:
  - Total Items: 1
  - Total Value: ₱50,000
  - Low Stock: 0
  - Out of Stock: 0

### 5. Filter & Manage
- **Filter by Category**: Click category dropdown → select category
- **Filter by Project**: Click project dropdown → select project
- **Edit Item**: Click the pencil icon on any row
- **Delete Item**: Click the trash icon on any row

### 6. Create a Project Cost (Optional)
1. Navigate to **"Project Costs & Receipts"**
2. Click **"+ New Project"**
3. Fill in the cost form:
   - Project: "Office Renovation"
   - Date: Today
   - Type: Materials
   - Category: Steel
   - Quantity: 5
   - Unit: PC
   - Unit Cost: 2500
   - Total: 12,500
4. Click **"New Project"**

### 7. Link Cost to Inventory (Optional)
Link the project cost to your inventory item to track usage:

```bash
curl -X POST http://localhost:5000/api/project-costs/{costId}/link-inventory \
  -H "Content-Type: application/json" \
  -d '{
    "inventory_item_id": "{inventoryItemId}",
    "quantity_deducted": 5
  }'
```

Result: Inventory automatically updates
- Quantity: 20 → 15
- Materials Out: 0 → 5

## 📊 Dashboard Widgets

### Understanding the Statistics

| Widget | Meaning | Color |
|--------|---------|-------|
| **Total Items** | Number of different inventory items | Gray |
| **Total Value** | Sum of all item values (Qty × Cost) | Gray |
| **Low Stock** | Items below reorder level | Yellow |
| **Out of Stock** | Items with 0 quantity | Red |

## 🔍 View Modes

Switch between different views using tabs:

### Beginning Quantity
- Shows initial quantity when item was created
- Useful for tracking starting inventory
- Read-only for reference

### Materials In/Out
- **Materials In**: Total received/added
- **Materials Out**: Total used/removed
- Shows usage patterns over time

### Ending Quantity
- Current quantity on hand
- Unit cost per item
- Good for cost analysis

### Total Amount
- Current quantity
- Unit cost
- **Total Amount** (Qty × Cost)
- Most important view for inventory value

## 🎛️ Common Actions

### Add Multiple Items
1. Click "Add Item"
2. Fill form
3. Click "Add Item"
4. Repeat for each item

### Update Item Details
1. Click edit icon (pencil) on item
2. Modify fields
3. Click "Update Item"
4. Changes saved immediately

### Delete Item
1. Click delete icon (trash) on item
2. Confirm deletion
3. Item removed from inventory

### Filter by Project
1. Click project dropdown
2. Select "Office Renovation" (or your project)
3. Only items for that project shown
4. Select "All Projects" to show everything

### Filter by Category
1. Click category dropdown
2. Select "Steel" (or your category)
3. Only items in that category shown
4. Select "All Categories" to show everything

## 📱 Form Validation

The forms validate data before submitting. You'll see red error messages if:
- Required fields are empty
- Numbers are invalid or negative
- Item code already exists
- Project not selected

Fix the errors and try again.

## 🔐 Data Persistence

All data is stored in MongoDB and persists:
- After closing and reopening the app
- After logging out and back in
- After system restart

## 🆘 Troubleshooting

### Issue: Items not showing
**Solution:**
1. Refresh page (F5)
2. Ensure backend is running (check terminal for "Running on http://127.0.0.1:5000")
3. Check MongoDB is running

### Issue: Can't add item
**Solution:**
1. Check for red error messages in form
2. Ensure item code is unique
3. Verify all required fields filled
4. Check backend console for error details

### Issue: Items disappeared
**Solution:**
1. Check filters - you might have category/project filters on
2. Refresh page to reload data
3. Check if items were deleted accidentally

### Issue: Quantity not updating
**Solution:**
1. Item might not be linked to cost
2. Try clicking link-inventory endpoint manually
3. Refresh page to see updated quantity

## 💡 Tips & Tricks

### Pro Tip 1: Use Consistent Item Codes
Create a system like:
- **S00001** = Steel 1
- **E00001** = Electrical 1
- **C00001** = Concrete 1

### Pro Tip 2: Set Realistic Reorder Levels
- Set based on typical monthly usage
- Add buffer for lead times
- Yellow alerts help you reorder in time

### Pro Tip 3: Link Costs to Inventory
- Automatic tracking of material usage
- Helps with project cost allocation
- Better for financial reporting

### Pro Tip 4: Use Project Filters
- Separate inventory per project for clarity
- Easier to generate project reports
- Better cost allocation

### Pro Tip 5: Review Materials In/Out
- Check tab periodically to see usage trends
- Helps identify high-usage materials
- Better for ordering and budgeting

## 📞 Need Help?

### Check Documentation
1. **INVENTORY_MODULE_README.md** - Complete technical guide
2. **SYSTEM_INTEGRATION_GUIDE.md** - How things connect
3. This file - Quick start guide

### API Reference
All endpoints documented in INVENTORY_MODULE_README.md

### Common Questions

**Q: Can I use same item code for different projects?**
A: No, item codes must be globally unique. Use suffixes like S00001-OFR, S00001-WEX

**Q: How do I track inventory across locations?**
A: Create separate inventory items with project suffixes or use remarks field

**Q: Can I import/export inventory?**
A: Not yet, but this is planned for future. Currently manual entry or API.

**Q: What if I delete an item by accident?**
A: No undo function currently. Consider re-creating the item or contact admin.

**Q: How often does the dashboard update?**
A: Real-time - updates immediately on any change

## 🎯 Next Steps

After getting comfortable with the basics:

1. **Create Projects First**
   - Portfolio Management → Add Project
   - Projects will appear in inventory filters

2. **Set Up Base Inventory**
   - Add all materials your company uses
   - Categorize properly
   - Set realistic reorder levels

3. **Track Project Costs**
   - Create cost entries in Project Costs
   - Link them to inventory items
   - Build audit trail

4. **Monitor Regularly**
   - Check dashboard for low stock
   - Review materials in/out trends
   - Plan reorders proactively

5. **Generate Reports**
   - Export inventory summary
   - Analyze usage patterns
   - Forecast future needs

## 🎓 Learning Path

**Day 1: Basics**
- Learn UI navigation
- Create 3-5 inventory items
- View different tabs

**Day 2: Integration**
- Create a project (if not done)
- Link inventory to projects
- Filter by project

**Day 3: Advanced**
- Create project costs
- Link costs to inventory
- Review materials in/out

**Week 1: Mastery**
- Regular inventory checks
- Generate reports
- Optimize inventory levels

## 🚀 Ready to Go!

You're now ready to use the Inventory & Materials module! Start by:

1. Opening the app
2. Creating your first inventory item
3. Exploring the dashboard
4. Checking the documentation

For detailed information, refer to:
- **INVENTORY_MODULE_README.md** - Full technical guide
- **SYSTEM_INTEGRATION_GUIDE.md** - System architecture

Happy inventory tracking! 📦✨
