import { useCollection } from './store';
import { daysBetween } from './dates';

export type ProjectStatus = 'Ongoing' | 'Completed';

export interface Project {
  id: string;
  title: string;
  client: string;
  startDate: string; // YYYY-MM-DD
  deadline: string; // YYYY-MM-DD
  siteLocation: string;
  description: string;
  status: ProjectStatus;
  budget?: number; // optional; older saved projects have none
}

export interface ProgressEntry {
  id: string;
  projectId: string;
  date: string;
  description: string;
  photos: string[]; // data URLs, downscaled on upload
}

export interface FileItem {
  id: string;
  projectId: string;
  parentId: string | null;
  name: string;
  kind: 'file' | 'folder';
  size?: number;
  dataUrl?: string; // file contents, only for files up to MAX_FILE_BYTES
  uploadedAt: string;
}

export interface Cost {
  id: string;
  date: string;
  projectId: string;
  category: string;
  vendor: string;
  receiptNo: string;
  amount: number;
  notes: string;
}

export interface Employee {
  id: string;
  name: string;
  position: string;
  phone: string;
  dailyRate: number;
  daysWorked: number; // current pay period
  status: 'Active' | 'Inactive';
  projectId?: string; // assigned site
}

export interface StockMovement {
  id: string;
  itemId: string;
  projectId?: string;
  date: string;
  quantity: number; // negative = used on site, positive = restock
  note: string;
}

export interface PayrollLine {
  employeeId: string;
  name: string;
  position: string;
  dailyRate: number;
  daysWorked: number;
  gross: number;
}

export interface PayrollRun {
  id: string;
  periodStart: string;
  periodEnd: string;
  closedOn: string;
  lines: PayrollLine[];
  total: number;
}

export interface Settings {
  id: 'settings';
  companyName: string;
  currency: string;
  theme: 'light' | 'dark' | 'system';
  payPeriodStart: string; // start of the open pay period
}

export interface InventoryItem {
  id: string;
  name: string;
  unit: string;
  quantity: number;
  unitCost: number;
  reorderLevel: number;
  location: string;
}

const SEED_FILES: FileItem[] = [];
const EMPTY_RUNS: PayrollRun[] = [];
const SEED_PROJECTS: Project[] = [
  { id: 'p-1', title: 'Riverside Townhomes', client: 'Santos Development Corp.', startDate: '2026-09-01', deadline: '2027-06-30', siteLocation: '12 Riverside Ave.', description: 'Six-unit two-storey townhouse block: foundations, structural frame and roofing.', status: 'Ongoing', budget: 250000 },
  { id: 'p-2', title: 'Warehouse Extension', client: 'Northline Logistics', startDate: '2024-10-01', deadline: '2025-03-31', siteLocation: 'Lot 4, Industrial Park', description: '1,200 m² steel-frame extension with loading bay.', status: 'Completed' },
  { id: 'p-3', title: 'Clinic Renovation', client: 'St. Clare Medical', startDate: '2024-10-01', deadline: '2025-01-31', siteLocation: '88 Mabini St.', description: 'Interior fit-out of the outpatient wing, MEP upgrades.', status: 'Completed' },
  { id: 'p-4', title: 'Seaview Residence', client: 'R. Delgado', startDate: '2026-10-01', deadline: '2027-08-15', siteLocation: 'Seaview Subdivision, Blk 2', description: 'Single-family home, reinforced concrete, three bedrooms.', status: 'Ongoing', budget: 120000 },
];

const SEED_ENTRIES: ProgressEntry[] = [
  { id: 'e-1', projectId: 'p-1', date: '2026-09-03', description: 'Site cleared and staked. Temporary fencing installed.', photos: [] },
  { id: 'e-2', projectId: 'p-1', date: '2026-09-10', description: 'Excavation for footings completed on units 1–3.', photos: [] },
  { id: 'e-3', projectId: 'p-1', date: '2026-12-08', description: 'Roof trusses installed on units 1–4; purlins in progress.', photos: [] },
  { id: 'e-4', projectId: 'p-4', date: '2026-11-21', description: 'Ground-floor CHB walls up to lintel level.', photos: [] },
];

const SEED_EMPLOYEES: Employee[] = [
  { id: 'emp-1', name: 'Juan Dela Cruz', position: 'Foreman', phone: '0917 000 0001', dailyRate: 120, daysWorked: 12, status: 'Active', projectId: 'p-1' },
  { id: 'emp-2', name: 'Maria Reyes', position: 'Mason', phone: '0917 000 0002', dailyRate: 85, daysWorked: 10, status: 'Active', projectId: 'p-4' },
  { id: 'emp-3', name: 'Ramon Santos', position: 'Carpenter', phone: '0917 000 0003', dailyRate: 90, daysWorked: 11, status: 'Active', projectId: 'p-1' },
  { id: 'emp-4', name: 'Liza Bautista', position: 'Site Engineer', phone: '0917 000 0004', dailyRate: 160, daysWorked: 9, status: 'Active', projectId: 'p-4' },
  { id: 'emp-5', name: 'Carlo Mendoza', position: 'Electrician', phone: '0917 000 0005', dailyRate: 95, daysWorked: 0, status: 'Inactive' },
];

const SEED_INVENTORY: InventoryItem[] = [
  { id: 'inv-1', name: 'Portland cement', unit: 'bag', quantity: 140, unitCost: 6.5, reorderLevel: 50, location: 'Main yard' },
  { id: 'inv-2', name: 'Rebar 12mm', unit: 'pc', quantity: 30, unitCost: 4.2, reorderLevel: 40, location: 'Main yard' },
  { id: 'inv-3', name: 'Plywood 3/4"', unit: 'sheet', quantity: 85, unitCost: 18, reorderLevel: 30, location: 'Warehouse B' },
  { id: 'inv-4', name: 'Hollow blocks 6"', unit: 'pc', quantity: 1200, unitCost: 0.45, reorderLevel: 500, location: 'Main yard' },
  { id: 'inv-5', name: 'Washed sand', unit: 'm³', quantity: 6, unitCost: 32, reorderLevel: 10, location: 'Site stockpile' },
];

const SEED_COSTS: Cost[] = [
  { id: 'c-1', date: '2026-09-05', projectId: 'p-1', category: 'Materials', vendor: 'BuildMart', receiptNo: 'OR-10231', amount: 2450, notes: 'Cement and aggregates' },
  { id: 'c-2', date: '2026-09-12', projectId: 'p-1', category: 'Equipment', vendor: 'HeavyLift Rentals', receiptNo: 'OR-10288', amount: 3800, notes: 'Backhoe, 4 days' },
  { id: 'c-3', date: '2026-10-02', projectId: 'p-4', category: 'Permits', vendor: 'City Engineering Office', receiptNo: 'BP-2026-114', amount: 1250, notes: 'Building permit' },
  { id: 'c-4', date: '2026-11-18', projectId: 'p-4', category: 'Materials', vendor: 'Steel Depot', receiptNo: 'OR-55120', amount: 5320, notes: 'Rebar and tie wire' },
  { id: 'c-5', date: '2026-12-03', projectId: 'p-1', category: 'Labor', vendor: 'Subcon — roofing', receiptNo: 'AR-0091', amount: 4100, notes: 'Roof framing progress billing' },
  { id: 'c-6', date: '2026-12-09', projectId: 'p-4', category: 'Transport', vendor: 'QuickHaul Trucking', receiptNo: 'OR-7731', amount: 640, notes: 'Two deliveries' },
];

// shortcut: browser storage is ~5 MB total, so uploads are capped; raise once files go to real storage
export const MAX_FILE_BYTES = 1024 * 1024;

export const CATEGORIES = ['Materials', 'Labor', 'Equipment', 'Permits', 'Transport', 'Other'];

export const DEFAULT_SETTINGS: Settings = { id: 'settings', companyName: 'Tri-Stone Construction Services', currency: 'USD', theme: 'system', payPeriodStart: '2026-12-01' };
const SEED_SETTINGS = [DEFAULT_SETTINGS];
const SEED_MOVEMENTS: StockMovement[] = [
  { id: 'm-1', itemId: 'inv-1', projectId: 'p-1', date: '2026-09-04', quantity: -60, note: 'Footings pour' },
  { id: 'm-2', itemId: 'inv-4', projectId: 'p-4', date: '2026-11-20', quantity: -400, note: 'Ground floor walls' },
  { id: 'm-3', itemId: 'inv-3', date: '2026-12-01', quantity: 40, note: 'Delivery DR-1042' },
];

export const useProjects = () => useCollection<Project>('projects', SEED_PROJECTS);
export const useEntries = () => useCollection<ProgressEntry>('entries', SEED_ENTRIES);
export const useFiles = () => useCollection<FileItem>('files', SEED_FILES);
export const useCosts = () => useCollection<Cost>('costs', SEED_COSTS);
export const useEmployees = () => useCollection<Employee>('employees', SEED_EMPLOYEES);
export const useInventory = () => useCollection<InventoryItem>('inventory', SEED_INVENTORY);
export const useMovements = () => useCollection<StockMovement>('movements', SEED_MOVEMENTS);
export const usePayrollRuns = () => useCollection<PayrollRun>('payroll-runs', EMPTY_RUNS);
export const useSettingsCollection = () => useCollection<Settings>('settings', SEED_SETTINGS);

export function useSettings() {
  const { items, update } = useSettingsCollection();
  const settings = { ...DEFAULT_SETTINGS, ...items[0] };
  return { settings, save: (patch: Partial<Settings>) => update('settings', patch) };
}

/** Data keys included in backups and reset. Session/OTP keys live in sessionStorage and are excluded. */
export const DATA_KEYS = ['projects', 'entries', 'files', 'costs', 'employees', 'inventory', 'movements', 'payroll-runs', 'settings'] as const;

/** Share of the start→deadline window that has elapsed (100 once completed). */
export function timeProgress(p: Project) {
  if (p.status === 'Completed') return 100;
  const total = daysBetween(p.startDate, p.deadline);
  if (total <= 0) return 0;
  return Math.max(0, Math.min(100, Math.round((daysBetween(p.startDate) / total) * 100)));
}
