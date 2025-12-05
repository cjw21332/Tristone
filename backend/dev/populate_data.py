"""
Data Population Script for Tristone Construction Services
Creates sample projects, employees, time entries, and other data for testing
"""

from pymongo import MongoClient
from datetime import datetime, timedelta
import random

MONGO_URI = "mongodb://localhost:27017/"
DB_NAME = "tristone_construction"

def get_db_connection():
    """Create and return a MongoDB database connection"""
    client = MongoClient(MONGO_URI)
    db = client[DB_NAME]
    return db

def populate_projects():
    """Create 10 sample construction projects"""
    db = get_db_connection()
    projects_collection = db['projects']
    
    # Check if projects already exist
    if projects_collection.count_documents({}) > 0:
        print("Projects already exist in database. Skipping project creation.")
        return
    
    projects = [
        {
            "projectName": "SM South EDSA Renovation",
            "location": "EDSA, Makati City",
            "client": "SM Development Corporation",
            "startDate": "01/15/2025",
            "endDate": "06/30/2025",
            "description": "Complete renovation and modernization of SM South EDSA commercial space",
            "status": "Ongoing",
            "category": "Commercial",
            "dateAdded": datetime.now().isoformat()
        },
        {
            "projectName": "BGC Office Complex Development",
            "location": "Bonifacio Global City, Taguig",
            "client": "Ayala Corporation",
            "startDate": "02/01/2025",
            "endDate": "08/31/2025",
            "description": "Construction of 15-storey office complex with modern amenities",
            "status": "Ongoing",
            "category": "Commercial",
            "dateAdded": datetime.now().isoformat()
        },
        {
            "projectName": "Residential Complex Phase 1",
            "location": "Quezon City",
            "client": "Century Properties",
            "startDate": "12/01/2024",
            "endDate": "05/31/2025",
            "description": "Construction of 200-unit residential complex with swimming pool and gym",
            "status": "Ongoing",
            "category": "Residential",
            "dateAdded": datetime.now().isoformat()
        },
        {
            "projectName": "Highway Infrastructure Expansion",
            "location": "NLEX Extension, Bulacan",
            "client": "Department of Public Works and Highways",
            "startDate": "01/10/2025",
            "endDate": "12/31/2025",
            "description": "Expansion and improvement of NLEX with additional lanes and interchange",
            "status": "Ongoing",
            "category": "Infrastructure",
            "dateAdded": datetime.now().isoformat()
        },
        {
            "projectName": "Robinsons Galleria Expansion",
            "location": "Pasig City",
            "client": "Robinsons Land Corporation",
            "startDate": "03/01/2025",
            "endDate": "09/30/2025",
            "description": "Retail expansion adding 50,000 sqm of commercial space",
            "status": "Ongoing",
            "category": "Commercial",
            "dateAdded": datetime.now().isoformat()
        },
        {
            "projectName": "Polytechnic Building - University Campus",
            "location": "Diliman, Quezon City",
            "client": "University of the Philippines",
            "startDate": "01/20/2025",
            "endDate": "07/15/2025",
            "description": "Construction of state-of-the-art engineering and technology building",
            "status": "Ongoing",
            "category": "Educational",
            "dateAdded": datetime.now().isoformat()
        },
        {
            "projectName": "Makati Medical Center Annex",
            "location": "Makati City",
            "client": "Makati Medical Center",
            "startDate": "02/15/2025",
            "endDate": "10/31/2025",
            "description": "Hospital annex construction with ICU and emergency facilities",
            "status": "Ongoing",
            "category": "Medical",
            "dateAdded": datetime.now().isoformat()
        },
        {
            "projectName": "Coastal Road Development",
            "location": "Manila Bay Area, Parañaque",
            "client": "Metropolitan Manila Development Authority",
            "startDate": "01/05/2025",
            "endDate": "11/30/2025",
            "description": "Development of coastal road with seawall reinforcement",
            "status": "Ongoing",
            "category": "Infrastructure",
            "dateAdded": datetime.now().isoformat()
        },
        {
            "projectName": "Industrial Park - Cavite",
            "location": "Cavite Economic Zone",
            "client": "Cavite Authority Limited",
            "startDate": "01/01/2025",
            "endDate": "12/31/2025",
            "description": "Development of 500-hectare industrial park with warehouses and factories",
            "status": "Ongoing",
            "category": "Industrial",
            "dateAdded": datetime.now().isoformat()
        },
        {
            "projectName": "Green Park Subdivision Phase 2",
            "location": "Laguna Province",
            "client": "Prime Realty Development",
            "startDate": "02/20/2025",
            "endDate": "08/20/2025",
            "description": "Development of 300-unit residential subdivision with amenities",
            "status": "Ongoing",
            "category": "Residential",
            "dateAdded": datetime.now().isoformat()
        }
    ]
    
    result = projects_collection.insert_many(projects)
    print(f"✅ Created {len(result.inserted_ids)} projects successfully!")
    return result.inserted_ids

def populate_employees():
    """Create sample employees with hourly rates"""
    db = get_db_connection()
    employees_collection = db['employees']
    
    # Check if employees already exist
    if employees_collection.count_documents({}) > 0:
        print("Employees already exist in database. Skipping employee creation.")
        return
    
    employees = [
        {
            "name": "Charles",
            "position": "Senior Engineer",
            "rate": 450,  # P450/hour
            "dateAdded": datetime.now().isoformat()
        },
        {
            "name": "Maria Santos",
            "position": "Project Manager",
            "rate": 550,  # P550/hour
            "dateAdded": datetime.now().isoformat()
        },
        {
            "name": "Juan Dela Cruz",
            "position": "Site Supervisor",
            "rate": 380,  # P380/hour
            "dateAdded": datetime.now().isoformat()
        },
        {
            "name": "Anna Garcia",
            "position": "Architect",
            "rate": 500,  # P500/hour
            "dateAdded": datetime.now().isoformat()
        },
        {
            "name": "Roberto Morales",
            "position": "Safety Officer",
            "rate": 300,  # P300/hour
            "dateAdded": datetime.now().isoformat()
        }
    ]
    
    result = employees_collection.insert_many(employees)
    print(f"✅ Created {len(result.inserted_ids)} employees successfully!")
    return result.inserted_ids

def populate_time_entries(employee_names, project_names):
    """Create sample time entries with proper date field"""
    db = get_db_connection()
    time_entries_collection = db['time_entries']
    
    # Check if time entries already exist
    if time_entries_collection.count_documents({}) > 0:
        print("Time entries already exist in database. Skipping time entry creation.")
        return
    
    time_entries = []
    
    # Create 30-50 time entries for testing
    for i in range(40):
        employee = random.choice(employee_names)
        project = random.choice(project_names)
        
        # Create random date within the last 30 days
        days_ago = random.randint(0, 29)
        work_date = datetime.now() - timedelta(days=days_ago)
        
        # Random working hours (6-10 hours)
        hours = random.uniform(6, 10)
        
        # Create time in and time out
        time_in = work_date.replace(hour=8, minute=0, second=0)
        time_out = time_in + timedelta(hours=hours)
        
        time_entry = {
            "employeeName": employee,
            "position": "Construction Worker",
            "project": project,
            "date": work_date.strftime("%m/%d/%Y"),  # Date field in MM/DD/YYYY format
            "timeIn": time_in.isoformat(),
            "timeOut": time_out.isoformat(),
            "hoursWorked": round(hours, 2),
            "dateAdded": work_date.isoformat()
        }
        time_entries.append(time_entry)
    
    result = time_entries_collection.insert_many(time_entries)
    print(f"✅ Created {len(result.inserted_ids)} time entries successfully!")
    return result.inserted_ids

def populate_inventory():
    """Create sample inventory items with proper codes and units"""
    db = get_db_connection()
    inventory_collection = db['inventory']
    
    # Check if inventory already exists
    if inventory_collection.count_documents({}) > 0:
        print("Inventory already exists in database. Skipping inventory creation.")
        return
    
    inventory_items = [
        {
            "item_code": "CN-001",
            "item_description": "Portland Cement 50kg Bag",
            "category": "Concrete",
            "unit": "PC",
            "quantity_on_hand": 500,
            "unit_cost": 280,
            "total_amount": 140000,
            "project_name": "SM South EDSA Renovation",
            "dateAdded": datetime.now().isoformat()
        },
        {
            "item_code": "ST-001",
            "item_description": "Steel Reinforcement Bar 16mm",
            "category": "Steel",
            "unit": "M",
            "quantity_on_hand": 300,
            "unit_cost": 450,
            "total_amount": 135000,
            "project_name": "BGC Office Complex Development",
            "dateAdded": datetime.now().isoformat()
        },
        {
            "item_code": "HW-001",
            "item_description": "Red Brick - Box of 100",
            "category": "Hardware",
            "unit": "PC",
            "quantity_on_hand": 1000,
            "unit_cost": 320,
            "total_amount": 320000,
            "project_name": "Residential Complex Phase 1",
            "dateAdded": datetime.now().isoformat()
        },
        {
            "item_code": "PT-001",
            "item_description": "Ceramic Floor Tile 60x60cm",
            "category": "Paint & Coatings",
            "unit": "M",
            "quantity_on_hand": 200,
            "unit_cost": 850,
            "total_amount": 170000,
            "project_name": "Robinsons Galleria Expansion",
            "dateAdded": datetime.now().isoformat()
        },
        {
            "item_code": "PT-002",
            "item_description": "Exterior Paint - 20L",
            "category": "Paint & Coatings",
            "unit": "L",
            "quantity_on_hand": 150,
            "unit_cost": 1200,
            "total_amount": 180000,
            "project_name": "Highway Infrastructure Expansion",
            "dateAdded": datetime.now().isoformat()
        },
        {
            "item_code": "CN-002",
            "item_description": "Construction Sand - Cubic Meter",
            "category": "Concrete",
            "unit": "M",
            "quantity_on_hand": 800,
            "unit_cost": 500,
            "total_amount": 400000,
            "project_name": "Coastal Road Development",
            "dateAdded": datetime.now().isoformat()
        },
        {
            "item_code": "PL-001",
            "item_description": "PVC Pipe 4 inch",
            "category": "Plumbing",
            "unit": "M",
            "quantity_on_hand": 250,
            "unit_cost": 350,
            "total_amount": 87500,
            "project_name": "Polytechnic Building - University Campus",
            "dateAdded": datetime.now().isoformat()
        },
        {
            "item_code": "EL-001",
            "item_description": "Electrical Wire 2.5mm",
            "category": "Electrical",
            "unit": "M",
            "quantity_on_hand": 1200,
            "unit_cost": 25,
            "total_amount": 30000,
            "project_name": "Makati Medical Center Annex",
            "dateAdded": datetime.now().isoformat()
        }
    ]
    
    result = inventory_collection.insert_many(inventory_items)
    print(f"✅ Created {len(result.inserted_ids)} inventory items successfully!")
    return result.inserted_ids

def populate_project_costs(project_names):
    """Create sample project costs with proper types and categories"""
    db = get_db_connection()
    costs_collection = db['project_costs']
    
    # Check if costs already exist
    if costs_collection.count_documents({}) > 0:
        print("Project costs already exist in database. Skipping cost creation.")
        return
    
    cost_types = ["Materials", "Equipment", "Labor", "Subcontractor", "Other"]
    cost_categories = [
        "Residential Projects",
        "Exterior and Site Development",
        "Commercial Projects",
        "Project Management and Maintenance",
        "Structural and Civil Works",
        "Electrical and Mechanical Works",
        "Architectural and Finishing Works"
    ]
    units = ["PC", "M", "KG", "L", "HR", "DAY"]
    
    costs = []
    for project in project_names:
        for i in range(5):
            date_offset = random.randint(0, 60)
            quantity = random.randint(1, 50)
            unit_cost = random.randint(100, 5000)
            total = quantity * unit_cost
            
            cost_entry = {
                "project_name": project,
                "date": (datetime.now() - timedelta(days=date_offset)).strftime("%m/%d/%Y"),
                "type": random.choice(cost_types),
                "category": random.choice(cost_categories),
                "quantity": quantity,
                "unit": random.choice(units),
                "unit_cost": unit_cost,
                "total": total,
                "status": random.choice(["Pending", "Approved", "Paid"]),
                "dateAdded": datetime.now().isoformat()
            }
            costs.append(cost_entry)
    
    result = costs_collection.insert_many(costs)
    print(f"✅ Created {len(result.inserted_ids)} project costs successfully!")
    return result.inserted_ids

def main():
    """Main function to populate all data"""
    print("=" * 60)
    print("TRISTONE CONSTRUCTION SERVICES - DATA POPULATION SCRIPT")
    print("=" * 60)
    print()
    
    try:
        print("📊 Starting data population...")
        print()
        
        # Populate projects
        project_ids = populate_projects()
        if project_ids is None:
            project_ids = []
        
        # Get project names for reference
        db = get_db_connection()
        projects = list(db['projects'].find({}, {'projectName': 1}))
        project_names = [p['projectName'] for p in projects]
        
        # Populate employees
        employee_ids = populate_employees()
        if employee_ids is None:
            employee_ids = []
        
        # Get employee names for reference
        employees = list(db['employees'].find({}, {'name': 1}))
        employee_names = [e['name'] for e in employees]
        
        # Populate time entries
        populate_time_entries(employee_names, project_names)
        
        # Populate inventory
        populate_inventory()
        
        # Populate project costs
        populate_project_costs(project_names)
        
        print()
        print("=" * 60)
        print("✅ DATA POPULATION COMPLETED SUCCESSFULLY!")
        print("=" * 60)
        print()
        print("Summary:")
        print(f"  • Projects Available: {len(project_names)}")
        print(f"  • Employees Created: {len(employee_ids)}")
        print(f"  • Database: {DB_NAME}")
        print()
        print("You can now use the Tristone application with sample data!")
        print()
        
    except Exception as e:
        print(f"❌ Error during data population: {str(e)}")
        print()
        raise

if __name__ == "__main__":
    main()
