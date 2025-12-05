"""
Verification Script - Check populated data in database
"""

from pymongo import MongoClient

MONGO_URI = "mongodb://localhost:27017/"
DB_NAME = "tristone_construction"

def verify_data():
    client = MongoClient(MONGO_URI)
    db = client[DB_NAME]
    
    print("=" * 60)
    print("DATABASE VERIFICATION REPORT")
    print("=" * 60)
    print()
    
    # Count documents in each collection
    print("📊 Collection Counts:")
    print(f"  • Projects: {db.projects.count_documents({})}")
    print(f"  • Employees: {db.employees.count_documents({})}")
    print(f"  • Time Entries: {db['time_entries'].count_documents({})}")
    print(f"  • Inventory: {db.inventory.count_documents({})}")
    print(f"  • Project Costs: {db.project_costs.count_documents({})}")
    print()
    
    # Show sample projects
    print("🏢 Sample Projects:")
    projects = list(db.projects.find().limit(10))
    for i, project in enumerate(projects, 1):
        print(f"  {i}. {project.get('projectName')}")
        print(f"     Location: {project.get('location')}")
        print(f"     Status: {project.get('status')}")
        print()
    
    # Show sample employees
    print("👥 Sample Employees:")
    employees = list(db.employees.find().limit(10))
    for i, emp in enumerate(employees, 1):
        print(f"  {i}. {emp.get('name')} - {emp.get('position')}")
        print(f"     Rate: P{emp.get('rate'):,.2f}")
    
    print()
    print("=" * 60)
    print("✅ VERIFICATION COMPLETE")
    print("=" * 60)

if __name__ == "__main__":
    verify_data()
