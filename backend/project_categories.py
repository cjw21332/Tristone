"""
Project Categories Constants for Backend
Centralized project categories used throughout the application
"""

PROJECT_CATEGORIES = [
    'Residential Projects',
    'Exterior and Site Development',
    'Commercial Projects',
    'Project Management and Maintenance',
    'Structural and Civil Works',
    'Electrical and Mechanical Works',
    'Architectural and Finishing Works'
]

# Mapping of categories to their services
CATEGORY_SERVICES = {
    'Residential Projects': [
        'Construction of Houses, Apartments, and Condominiums',
        'Home Renovation and Remodeling',
        'Building Expansions and Additions'
    ],
    'Commercial Projects': [
        'Office Buildings',
        'Retail and Business Establishments',
        'Warehouses and Storage Facilities'
    ],
    'Structural and Civil Works': [
        'Foundation Works and Concrete Slabs'
    ],
    'Electrical and Mechanical Works': [
        'Electrical System Installation (Wiring, Lighting, Power Distribution)'
    ],
    'Architectural and Finishing Works': [
        'Painting, Tiling, and Flooring',
        'Ceiling and Partition Works',
        'Glass and Aluminum Installation',
        'Carpentry and Joinery Works'
    ],
    'Exterior and Site Development': [
        'Landscaping and Exterior Enhancements'
    ],
    'Project Management and Maintenance': [
        'Project Management and Cost Estimation',
        'Maintenance and Repair Services'
    ]
}

def is_valid_category(category):
    """Validate if a category is valid"""
    return category in PROJECT_CATEGORIES

def get_services_for_category(category):
    """Get all services for a specific category"""
    return CATEGORY_SERVICES.get(category, [])
