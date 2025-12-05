from flask import Blueprint, request, jsonify
from pymongo import MongoClient
from bson import ObjectId
from datetime import datetime, timedelta

reports_bp = Blueprint('reports_bp', __name__)

MONGO_URI = "mongodb://localhost:27017/"
DB_NAME = "tristone_construction"

def get_db_connection():
    """Create and return a MongoDB database connection"""
    client = MongoClient(MONGO_URI)
    db = client[DB_NAME]
    return db

def format_date(date_obj):
    """Format datetime object to ISO string"""
    if isinstance(date_obj, datetime):
        return date_obj.isoformat()
    return date_obj

def parse_date_filter(date_filter):
    """Parse date filter and return start and end dates"""
    today = datetime.utcnow()
    
    if date_filter == "Last 7 Days":
        start_date = today - timedelta(days=7)
        end_date = today
    elif date_filter == "Last 30 Days":
        start_date = today - timedelta(days=30)
        end_date = today
    elif date_filter == "Last 3 Months":
        start_date = today - timedelta(days=90)
        end_date = today
    elif date_filter == "This Year":
        start_date = datetime(today.year, 1, 1)
        end_date = today
    else:  # All Time
        start_date = datetime(2000, 1, 1)
        end_date = today
    
    return start_date, end_date

@reports_bp.route('/reports/dashboard-stats', methods=['GET'])
def get_dashboard_stats():
    """
    Get dashboard statistics: total projects, total expenses, total payroll
    Query Parameters:
        - project: Filter by project name (optional)
        - date_range: Filter by date range (All Time, Last 7 Days, Last 30 Days, Last 3 Months, This Year)
    """
    try:
        db = get_db_connection()
        projects_collection = db['projects']
        costs_collection = db['project_costs']
        payroll_collection = db['payroll']
        employees_collection = db['employees']
        inventory_collection = db['inventory']
        time_entries_collection = db['time_entries']

        # Get filter parameters
        project_filter = request.args.get('project')
        date_range = request.args.get('date_range', 'All Time')

        start_date, end_date = parse_date_filter(date_range)

        # Count total projects
        project_query = {}
        if project_filter and project_filter != 'All Projects':
            project_query['projectName'] = project_filter
        
        total_projects = projects_collection.count_documents(project_query)
        
        # Get projects for context
        projects_list = list(projects_collection.find(project_query, {'projectName': 1, 'status': 1}))
        projects_by_status = {}
        for proj in projects_list:
            status = proj.get('status', 'Ongoing')
            projects_by_status[status] = projects_by_status.get(status, 0) + 1

        # Calculate total expenses
        expenses_query = {}
        if project_filter and project_filter != 'All Projects':
            expenses_query['project_name'] = project_filter
        expenses_query['date'] = {'$gte': start_date, '$lte': end_date}

        expenses = list(costs_collection.find(expenses_query))
        total_expenses = sum(float(exp.get('total', 0)) for exp in expenses)

        # Calculate total payroll
        payroll_query = {}
        payroll_query['dateAdded'] = {'$gte': start_date, '$lte': end_date}

        payroll_entries = list(payroll_collection.find(payroll_query))
        total_payroll = sum(float(entry.get('totalPay', 0)) for entry in payroll_entries)

        # Count employees
        total_employees = employees_collection.count_documents({})

        # Count inventory items
        total_inventory_items = inventory_collection.count_documents({})
        low_stock_items = inventory_collection.count_documents({'$expr': {'$lte': ['$quantity_on_hand', '$reorder_level']}})

        # Get time entries for the period
        time_entries = list(time_entries_collection.find({'dateAdded': {'$gte': start_date, '$lte': end_date}}))
        total_hours_worked = 0
        for entry in time_entries:
            time_in = entry.get('timeIn')
            time_out = entry.get('timeOut')
            if time_in and time_out:
                try:
                    ti = datetime.fromisoformat(time_in.replace('Z', '+00:00'))
                    to = datetime.fromisoformat(time_out.replace('Z', '+00:00'))
                    hours = (to - ti).total_seconds() / 3600
                    total_hours_worked += hours
                except:
                    pass

        # Count report types
        approved_expenses = costs_collection.count_documents(expenses_query) if not expenses_query.get('status') else costs_collection.count_documents({**expenses_query, 'status': 'Approved'})

        return jsonify({
            'success': True,
            'stats': {
                'totalProjects': total_projects,
                'totalExpenses': round(total_expenses, 2),
                'totalPayroll': round(total_payroll, 2),
                'totalEmployees': total_employees,
                'totalInventoryItems': total_inventory_items,
                'lowStockItems': low_stock_items,
                'totalHoursWorked': round(total_hours_worked, 2),
                'projectsByStatus': projects_by_status,
                'approvedExpenses': approved_expenses,
                'payrollEntries': len(payroll_entries),
                'timeEntries': len(time_entries)
            },
            'dateRange': date_range,
            'filterApplied': project_filter if project_filter else 'None'
        }), 200

    except Exception as e:
        print(f"Error in get_dashboard_stats: {str(e)}")
        return jsonify({
            'success': False,
            'message': f'An error occurred while fetching dashboard stats: {str(e)}'
        }), 500

@reports_bp.route('/reports/generate', methods=['GET'])
def generate_reports():
    """
    Generate reports with full details from database
    Query Parameters:
        - project: Filter by project name (optional)
        - type: Filter by report type (All Types, Company-Wide Reports, Expense Reports, Attendance Reports, Payroll & Materials Reports, Inventory Reports)
        - date_range: Filter by date range
    """
    try:
        db = get_db_connection()
        projects_collection = db['projects']
        costs_collection = db['project_costs']
        payroll_collection = db['payroll']
        employees_collection = db['employees']
        inventory_collection = db['inventory']
        time_entries_collection = db['time_entries']

        # Get filter parameters
        project_filter = request.args.get('project')
        report_type = request.args.get('type', 'All Types')
        date_range = request.args.get('date_range', 'All Time')

        start_date, end_date = parse_date_filter(date_range)

        reports = []
        report_id = 1

        # Company-Wide Reports
        if report_type in ['All Types', 'Company-Wide Reports']:
            projects_query = {}
            if project_filter and project_filter != 'All Projects':
                projects_query['projectName'] = project_filter
            
            projects_list = list(projects_collection.find(projects_query))
            
            # Get total payroll for the period
            payroll_query = {'dateAdded': {'$gte': start_date, '$lte': end_date}}
            all_payroll_entries = list(payroll_collection.find(payroll_query))
            total_payroll_period = sum(float(entry.get('totalPay', 0)) for entry in all_payroll_entries)
            
            for project in projects_list:
                project_name = project.get('projectName', 'N/A')
                
                # Get expenses for this project
                exp_query = {'project_name': project_name, 'date': {'$gte': start_date, '$lte': end_date}}
                project_expenses = sum(float(e.get('total', 0)) for e in costs_collection.find(exp_query))
                
                # Distribute payroll across projects proportionally
                # Since payroll is company-wide, allocate based on project proportion
                project_payroll = total_payroll_period if len(projects_list) == 1 else (total_payroll_period / len(projects_list))
                
                reports.append({
                    'id': str(report_id),
                    'name': f'Company-Wide Reports-{project_name}',
                    'type': 'Company-Wide Reports',
                    'dateCreated': datetime.utcnow().strftime('%m/%d/%Y'),
                    'project': project_name,
                    'expenses': round(project_expenses, 2),
                    'payroll': round(project_payroll, 2),
                    'status': project.get('status', 'Ongoing'),
                    'details': {
                        'projectId': str(project.get('_id', '')),
                        'location': project.get('location', 'N/A'),
                        'client': project.get('client', 'N/A'),
                        'startDate': project.get('startDate', 'N/A'),
                        'endDate': project.get('endDate', 'N/A'),
                        'description': project.get('description', 'N/A'),
                        'createdAt': format_date(project.get('createdAt', '')),
                        'updatedAt': format_date(project.get('updatedAt', ''))
                    }
                })
                report_id += 1

        # Expense Reports
        if report_type in ['All Types', 'Expense Reports']:
            project_names = set()
            expenses_query = {'date': {'$gte': start_date, '$lte': end_date}}
            
            if project_filter and project_filter != 'All Projects':
                expenses_query['project_name'] = project_filter
            
            expenses_list = list(costs_collection.find(expenses_query).sort('date', -1))
            
            # Group by project for reports
            expense_groups = {}
            for expense in expenses_list:
                proj = expense.get('project_name', 'N/A')
                if proj not in expense_groups:
                    expense_groups[proj] = {'expenses': 0, 'count': 0, 'items': []}
                expense_groups[proj]['expenses'] += float(expense.get('total', 0))
                expense_groups[proj]['count'] += 1
                expense_groups[proj]['items'].append({
                    'date': format_date(expense.get('date', '')),
                    'category': expense.get('category', 'N/A'),
                    'material': expense.get('material', 'N/A'),
                    'quantity': expense.get('quantity', 0),
                    'unitCost': float(expense.get('unit_cost', 0)),
                    'total': float(expense.get('total', 0)),
                    'status': expense.get('status', 'Pending')
                })
            
            for proj, data in expense_groups.items():
                reports.append({
                    'id': str(report_id),
                    'name': f'Expense Reports-{proj}',
                    'type': 'Expense Reports',
                    'dateCreated': datetime.utcnow().strftime('%m/%d/%Y'),
                    'project': proj,
                    'expenses': round(data['expenses'], 2),
                    'payroll': 0,
                    'itemCount': data['count'],
                    'details': {
                        'items': data['items'],
                        'totalExpenseAmount': round(data['expenses'], 2)
                    }
                })
                report_id += 1

        # Attendance Reports (Time Entries)
        if report_type in ['All Types', 'Attendance Reports']:
            time_entries = list(time_entries_collection.find({'dateAdded': {'$gte': start_date, '$lte': end_date}}))
            
            if time_entries:
                total_hours = 0
                entry_details = []
                
                for entry in time_entries:
                    time_in = entry.get('timeIn')
                    time_out = entry.get('timeOut')
                    hours = 0
                    
                    if time_in and time_out:
                        try:
                            ti = datetime.fromisoformat(time_in.replace('Z', '+00:00'))
                            to = datetime.fromisoformat(time_out.replace('Z', '+00:00'))
                            hours = (to - ti).total_seconds() / 3600
                            total_hours += hours
                        except:
                            pass
                    
                    entry_details.append({
                        'employeeName': entry.get('employeeName', 'N/A'),
                        'date': format_date(entry.get('dateAdded', '')),
                        'timeIn': entry.get('timeIn', 'N/A'),
                        'timeOut': entry.get('timeOut', 'N/A'),
                        'hoursWorked': round(hours, 2),
                        'workDetails': entry.get('workDetails', 'N/A')
                    })
                
                reports.append({
                    'id': str(report_id),
                    'name': 'Attendance Reports-All Projects',
                    'type': 'Attendance Reports',
                    'dateCreated': datetime.utcnow().strftime('%m/%d/%Y'),
                    'project': 'All Projects',
                    'expenses': 0,
                    'payroll': 0,
                    'attendanceCount': len(entry_details),
                    'details': {
                        'totalHoursWorked': round(total_hours, 2),
                        'entries': entry_details
                    }
                })
                report_id += 1

        # Payroll & Materials Reports
        if report_type in ['All Types', 'Payroll & Materials Reports']:
            payroll_query = {'dateAdded': {'$gte': start_date, '$lte': end_date}}
            payroll_entries = list(payroll_collection.find(payroll_query).sort('dateAdded', -1))
            
            # Get inventory data
            inventory_items = list(inventory_collection.find({}))
            low_stock = [item for item in inventory_items if item.get('quantity_on_hand', 0) <= item.get('reorder_level', 0)]
            
            if payroll_entries or inventory_items:
                total_payroll = sum(float(entry.get('totalPay', 0)) for entry in payroll_entries)
                total_inventory_value = sum(float(item.get('unit_cost', 0)) * item.get('quantity_on_hand', 0) for item in inventory_items)
                
                payroll_details = []
                for entry in payroll_entries:
                    payroll_details.append({
                        'employeeName': entry.get('employeeName', 'N/A'),
                        'position': entry.get('position', 'N/A'),
                        'daysWorked': entry.get('daysWorked', 0),
                        'rate': float(entry.get('rate', 0)),
                        'overtimeHours': entry.get('overtimeHours', 0),
                        'overtimeRate': float(entry.get('overtimeRate', 0)),
                        'totalPay': float(entry.get('totalPay', 0)),
                        'date': format_date(entry.get('dateAdded', ''))
                    })
                
                reports.append({
                    'id': str(report_id),
                    'name': 'Payroll & Materials Reports-All Projects',
                    'type': 'Payroll & Materials Reports',
                    'dateCreated': datetime.utcnow().strftime('%m/%d/%Y'),
                    'project': 'All Projects',
                    'expenses': round(total_inventory_value, 2),
                    'payroll': round(total_payroll, 2),
                    'employeeCount': len(set(e.get('employeeName') for e in payroll_entries)),
                    'details': {
                        'totalPayroll': round(total_payroll, 2),
                        'totalInventoryValue': round(total_inventory_value, 2),
                        'lowStockItems': len(low_stock),
                        'payrollEntries': payroll_details,
                        'inventoryItems': [{
                            'itemCode': item.get('item_code', 'N/A'),
                            'itemDescription': item.get('item_description', 'N/A'),
                            'category': item.get('category', 'N/A'),
                            'quantityOnHand': item.get('quantity_on_hand', 0),
                            'reorderLevel': item.get('reorder_level', 0),
                            'unitCost': float(item.get('unit_cost', 0))
                        } for item in inventory_items]
                    }
                })
                report_id += 1

        # Inventory Reports
        if report_type in ['All Types', 'Inventory Reports']:
            inventory_items = list(inventory_collection.find({}))
            
            if inventory_items:
                total_value = sum(float(item.get('unit_cost', 0)) * item.get('quantity_on_hand', 0) for item in inventory_items)
                low_stock = [item for item in inventory_items if item.get('quantity_on_hand', 0) <= item.get('reorder_level', 0)]
                
                inventory_details = []
                for item in inventory_items:
                    inventory_details.append({
                        'itemCode': item.get('item_code', 'N/A'),
                        'itemDescription': item.get('item_description', 'N/A'),
                        'category': item.get('category', 'N/A'),
                        'unit': item.get('unit', 'N/A'),
                        'quantityOnHand': item.get('quantity_on_hand', 0),
                        'reorderLevel': item.get('reorder_level', 0),
                        'unitCost': float(item.get('unit_cost', 0)),
                        'totalValue': float(item.get('unit_cost', 0)) * item.get('quantity_on_hand', 0)
                    })
                
                reports.append({
                    'id': str(report_id),
                    'name': 'Inventory Reports-All Items',
                    'type': 'Inventory Reports',
                    'dateCreated': datetime.utcnow().strftime('%m/%d/%Y'),
                    'project': 'All Projects',
                    'expenses': round(total_value, 2),
                    'payroll': 0,
                    'itemCount': len(inventory_items),
                    'lowStockCount': len(low_stock),
                    'details': {
                        'totalInventoryValue': round(total_value, 2),
                        'lowStockItems': len(low_stock),
                        'items': inventory_details
                    }
                })
                report_id += 1

        return jsonify({
            'success': True,
            'reports': reports,
            'count': len(reports),
            'filters': {
                'project': project_filter if project_filter else 'All Projects',
                'type': report_type,
                'dateRange': date_range
            }
        }), 200

    except Exception as e:
        print(f"Error in generate_reports: {str(e)}")
        return jsonify({
            'success': False,
            'message': f'An error occurred while generating reports: {str(e)}'
        }), 500

@reports_bp.route('/reports/filters', methods=['GET'])
def get_report_filters():
    """Get available filter options for reports"""
    try:
        db = get_db_connection()
        projects_collection = db['projects']

        # Get unique projects
        projects = list(projects_collection.find({}, {'projectName': 1}))
        project_names = ['All Projects'] + [p.get('projectName', 'N/A') for p in projects if p.get('projectName')]

        # Report types
        report_types = [
            'All Types',
            'Company-Wide Reports',
            'Expense Reports',
            'Attendance Reports',
            'Payroll & Materials Reports',
            'Inventory Reports'
        ]

        # Date ranges
        date_ranges = [
            'All Time',
            'Last 7 Days',
            'Last 30 Days',
            'Last 3 Months',
            'This Year'
        ]

        return jsonify({
            'success': True,
            'filters': {
                'projects': project_names,
                'reportTypes': report_types,
                'dateRanges': date_ranges
            }
        }), 200

    except Exception as e:
        return jsonify({
            'success': False,
            'message': f'An error occurred while fetching filter options: {str(e)}'
        }), 500
