/**
 * Project Categories Constants
 * Centralized project categories used across the application
 */

export const PROJECT_CATEGORIES = [
  'Residential Projects',
  'Exterior and Site Development',
  'Commercial Projects',
  'Project Management and Maintenance',
  'Structural and Civil Works',
  'Electrical and Mechanical Works',
  'Architectural and Finishing Works'
];

/**
 * Company Services Mapping
 * Maps project categories to their associated services
 */
export const CATEGORY_SERVICES: Record<string, string[]> = {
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
};

/**
 * Get all services for a specific category
 */
export function getServicesForCategory(category: string): string[] {
  return CATEGORY_SERVICES[category] || [];
}

/**
 * Validate if a category is valid
 */
export function isValidCategory(category: string): boolean {
  return PROJECT_CATEGORIES.includes(category);
}
