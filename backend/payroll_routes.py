from flask import Blueprint, request, jsonify
from datetime import datetime
from bson.objectid import ObjectId
from db import get_db

payroll_bp = Blueprint('payroll', __name__)

db = get_db()
employees_collection = db['employees']
payroll_collection = db['payroll']
time_entries_collection = db['time_entries']

# ==================== EMPLOYEE ENDPOINTS ====================

@payroll_bp.route('/employees', methods=['GET'])
def get_employees():
    """Fetch all employees"""
    try:
        employees = list(employees_collection.find({}, {'_id': 1, 'name': 1, 'position': 1, 'rate': 1, 'overtimeRate': 1, 'dateAdded': 1}))
        # Convert ObjectId to string for JSON serialization
        for emp in employees:
            emp['_id'] = str(emp['_id'])
            # Ensure overtime rate exists
            if 'overtimeRate' not in emp:
                emp['overtimeRate'] = emp.get('rate', 0) * 1.5  # Default to 1.5x regular rate
        return jsonify(employees), 200
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@payroll_bp.route('/employees', methods=['POST'])
def add_employee():
    """Add a new employee"""
    try:
        data = request.get_json()
        
        # Validate required fields
        if not data.get('name') or not data.get('position'):
            return jsonify({'error': 'Name and position are required'}), 400
        
        regular_rate = float(data.get('rate', 0))
        # Default overtime rate to 1.5x regular rate if not provided
        overtime_rate = float(data.get('overtimeRate', regular_rate * 1.5))
        
        employee = {
            'name': data.get('name'),
            'position': data.get('position'),
            'rate': regular_rate,
            'overtimeRate': overtime_rate,
            'dateAdded': datetime.utcnow()
        }
        
        result = employees_collection.insert_one(employee)
        employee['_id'] = str(result.inserted_id)
        
        return jsonify({'message': 'Employee added successfully', 'employee': employee}), 201
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@payroll_bp.route('/employees/<employee_id>', methods=['PUT'])
def update_employee(employee_id):
    """Update an employee"""
    try:
        data = request.get_json()
        
        regular_rate = float(data.get('rate', 0))
        overtime_rate = float(data.get('overtimeRate', regular_rate * 1.5))
        
        update_data = {
            'name': data.get('name'),
            'position': data.get('position'),
            'rate': regular_rate,
            'overtimeRate': overtime_rate
        }
        
        result = employees_collection.update_one(
            {'_id': ObjectId(employee_id)},
            {'$set': update_data}
        )
        
        if result.matched_count == 0:
            return jsonify({'error': 'Employee not found'}), 404
        
        return jsonify({'message': 'Employee updated successfully'}), 200
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@payroll_bp.route('/employees/<employee_id>', methods=['DELETE'])
def delete_employee(employee_id):
    """Delete an employee"""
    try:
        result = employees_collection.delete_one({'_id': ObjectId(employee_id)})
        
        if result.deleted_count == 0:
            return jsonify({'error': 'Employee not found'}), 404
        
        # Also delete associated payroll entries and time entries
        payroll_collection.delete_many({'employeeId': ObjectId(employee_id)})
        time_entries_collection.delete_many({'employeeId': ObjectId(employee_id)})
        
        return jsonify({'message': 'Employee deleted successfully'}), 200
    except Exception as e:
        return jsonify({'error': str(e)}), 500

# ==================== PAYROLL ENDPOINTS ====================

@payroll_bp.route('/payroll', methods=['GET'])
def get_payroll():
    """Fetch all payroll entries"""
    try:
        payroll_entries = list(payroll_collection.find({}).sort('dateAdded', -1))
        
        # Fetch employee details for each payroll entry
        for entry in payroll_entries:
            entry['_id'] = str(entry['_id'])
            if 'employeeId' in entry:
                entry['employeeId'] = str(entry['employeeId'])
            
            # Get employee info
            if 'employeeId' in entry:
                employee = employees_collection.find_one({'_id': ObjectId(entry['employeeId'])})
                if employee:
                    entry['employeeName'] = employee.get('name', '')
                    entry['position'] = employee.get('position', '')
        
        return jsonify(payroll_entries), 200
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@payroll_bp.route('/payroll', methods=['POST'])
def add_payroll_entry():
    """Add a new payroll entry"""
    try:
        data = request.get_json()
        
        if not data:
            return jsonify({'error': 'No data provided'}), 400
        
        # Validate required fields - these are critical
        required_fields = ['employeeName', 'position', 'rate', 'daysWorked', 'overtimeHours', 'overtimeRate']
        missing_fields = [field for field in required_fields if field not in data]
        
        if missing_fields:
            return jsonify({'error': f'Missing required fields: {", ".join(missing_fields)}'}), 400
        
        try:
            # Calculate total pay
            rate = float(data.get('rate', 0))
            daysWorked = int(data.get('daysWorked', 0))
            overtimeHours = int(data.get('overtimeHours', 0))
            overtimeRate = float(data.get('overtimeRate', 0))
            
            totalPay = (rate * daysWorked) + (overtimeRate * overtimeHours)
            
            # Convert employeeId safely
            employeeId = None
            if data.get('employeeId'):
                try:
                    employeeId = ObjectId(data.get('employeeId'))
                except Exception as e:
                    print(f"Warning: Could not convert employeeId: {e}")
                    employeeId = None
            
            payroll_entry = {
                'employeeId': employeeId,
                'employeeName': str(data.get('employeeName')).strip(),
                'position': str(data.get('position')).strip(),
                'rate': rate,
                'daysWorked': daysWorked,
                'overtimeHours': overtimeHours,
                'overtimeRate': overtimeRate,
                'totalPay': totalPay,
                'dateAdded': datetime.utcnow()
            }
            
            result = payroll_collection.insert_one(payroll_entry)
            payroll_entry['_id'] = str(result.inserted_id)
            if payroll_entry['employeeId']:
                payroll_entry['employeeId'] = str(payroll_entry['employeeId'])
            
            print(f"Payroll entry created successfully: {result.inserted_id}")
            
            return jsonify({'message': 'Payroll entry added successfully', 'payroll': payroll_entry}), 201
        except ValueError as ve:
            return jsonify({'error': f'Invalid data type: {str(ve)}'}), 400
        except Exception as e:
            return jsonify({'error': f'Data processing error: {str(e)}'}), 400
    except Exception as e:
        print(f"Error in add_payroll_entry: {str(e)}")
        return jsonify({'error': str(e)}), 500
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@payroll_bp.route('/payroll/<payroll_id>', methods=['PUT'])
def update_payroll_entry(payroll_id):
    """Update a payroll entry"""
    try:
        data = request.get_json()
        
        # Calculate total pay
        rate = float(data.get('rate', 0))
        daysWorked = int(data.get('daysWorked', 0))
        overtimeHours = int(data.get('overtimeHours', 0))
        overtimeRate = float(data.get('overtimeRate', 0))
        
        totalPay = (rate * daysWorked) + (overtimeRate * overtimeHours)
        
        update_data = {
            'employeeName': data.get('employeeName'),
            'position': data.get('position'),
            'rate': rate,
            'daysWorked': daysWorked,
            'overtimeHours': overtimeHours,
            'overtimeRate': overtimeRate,
            'totalPay': totalPay
        }
        
        result = payroll_collection.update_one(
            {'_id': ObjectId(payroll_id)},
            {'$set': update_data}
        )
        
        if result.matched_count == 0:
            return jsonify({'error': 'Payroll entry not found'}), 404
        
        return jsonify({'message': 'Payroll entry updated successfully'}), 200
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@payroll_bp.route('/payroll/<payroll_id>', methods=['DELETE'])
def delete_payroll_entry(payroll_id):
    """Delete a payroll entry"""
    try:
        result = payroll_collection.delete_one({'_id': ObjectId(payroll_id)})
        
        if result.deleted_count == 0:
            return jsonify({'error': 'Payroll entry not found'}), 404
        
        return jsonify({'message': 'Payroll entry deleted successfully'}), 200
    except Exception as e:
        return jsonify({'error': str(e)}), 500

# ==================== TIME ENTRY ENDPOINTS ====================

@payroll_bp.route('/time-entries', methods=['GET'])
@payroll_bp.route('/time-entries', methods=['GET'])
def get_time_entries():
    """Fetch all time entries, optionally filtered by project"""
    try:
        project = request.args.get('project', None)
        
        query = {}
        if project and project != 'All Projects':
            query['project'] = project
        
        time_entries = list(time_entries_collection.find(query).sort('dateAdded', -1))
        
        for entry in time_entries:
            entry['_id'] = str(entry['_id'])
            if 'employeeId' in entry:
                entry['employeeId'] = str(entry['employeeId'])
            
            # Calculate hours worked if timeIn and timeOut exist
            if 'timeIn' in entry and 'timeOut' in entry:
                try:
                    time_in = datetime.fromisoformat(entry['timeIn'].replace('Z', '+00:00'))
                    time_out = datetime.fromisoformat(entry['timeOut'].replace('Z', '+00:00'))
                    hours_worked = (time_out - time_in).total_seconds() / 3600
                    entry['hoursWorked'] = round(hours_worked, 2)
                except:
                    entry['hoursWorked'] = 0
        
        return jsonify(time_entries), 200
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@payroll_bp.route('/time-entries', methods=['POST'])
def add_time_entry():
    """Add a new time entry"""
    try:
        data = request.get_json()
        
        if not data:
            return jsonify({'error': 'No data provided'}), 400
        
        # Validate required fields
        required_fields = ['employeeId', 'employeeName', 'timeIn', 'timeOut']
        missing_fields = [field for field in required_fields if not data.get(field)]
        
        if missing_fields:
            return jsonify({'error': f'Missing required fields: {", ".join(missing_fields)}'}), 400
        
        try:
            # Convert employeeId safely
            employeeId = None
            if data.get('employeeId'):
                try:
                    employeeId = ObjectId(data.get('employeeId'))
                except Exception as e:
                    print(f"Warning: Could not convert employeeId: {e}")
                    employeeId = None
            
            # Calculate hours worked
            try:
                time_in_str = str(data.get('timeIn')).strip()
                time_out_str = str(data.get('timeOut')).strip()
                
                # Parse ISO datetime strings (format: YYYY-MM-DDTHH:MM:SS)
                time_in = datetime.fromisoformat(time_in_str.replace('Z', '+00:00'))
                time_out = datetime.fromisoformat(time_out_str.replace('Z', '+00:00'))
                
                hours_worked = (time_out - time_in).total_seconds() / 3600
                hours_worked = round(hours_worked, 2)
            except Exception as e:
                print(f"Error calculating hours: {e}")
                hours_worked = 0
            
            time_entry = {
                'employeeId': employeeId,
                'employeeName': str(data.get('employeeName')).strip(),
                'position': str(data.get('position', '')).strip(),
                'date': str(data.get('date', '')).strip(),
                'project': str(data.get('project', 'All Projects')).strip(),
                'hoursWorked': hours_worked,
                'timeIn': str(data.get('timeIn')).strip(),
                'timeOut': str(data.get('timeOut')).strip(),
                'dateAdded': datetime.utcnow()
            }
            
            result = time_entries_collection.insert_one(time_entry)
            time_entry['_id'] = str(result.inserted_id)
            if time_entry['employeeId']:
                time_entry['employeeId'] = str(time_entry['employeeId'])
            
            print(f"Time entry created successfully: {result.inserted_id}")
            
            return jsonify({'message': 'Time entry added successfully', 'timeEntry': time_entry}), 201
        except ValueError as ve:
            return jsonify({'error': f'Invalid data type: {str(ve)}'}), 400
        except Exception as e:
            return jsonify({'error': f'Data processing error: {str(e)}'}), 400
    except Exception as e:
        print(f"Error in add_time_entry: {str(e)}")
        return jsonify({'error': str(e)}), 500

@payroll_bp.route('/time-entries/<entry_id>', methods=['DELETE'])
def delete_time_entry(entry_id):
    """Delete a time entry"""
    try:
        result = time_entries_collection.delete_one({'_id': ObjectId(entry_id)})
        
        if result.deleted_count == 0:
            return jsonify({'error': 'Time entry not found'}), 404
        
        return jsonify({'message': 'Time entry deleted successfully'}), 200
    except Exception as e:
        return jsonify({'error': str(e)}), 500

# ==================== STATISTICS ENDPOINTS ====================

@payroll_bp.route('/payroll/statistics/summary', methods=['GET'])
def get_payroll_summary():
    """Get payroll summary statistics"""
    try:
        total_employees = employees_collection.count_documents({})
        
        payroll_entries = list(payroll_collection.find({}))
        total_payroll = sum(entry.get('totalPay', 0) for entry in payroll_entries)
        total_days_worked = sum(entry.get('daysWorked', 0) for entry in payroll_entries)
        
        return jsonify({
            'totalEmployees': total_employees,
            'totalPayroll': total_payroll,
            'totalDaysWorked': total_days_worked,
            'averagePayPerEmployee': total_payroll / total_employees if total_employees > 0 else 0
        }), 200
    except Exception as e:
        return jsonify({'error': str(e)}), 500
