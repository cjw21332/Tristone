import jsPDF from 'jspdf';
import 'jspdf-autotable';
import * as XLSX from 'xlsx';

interface ComprehensiveReportData {
  dateGenerated: string;
  reportPeriod: string;
  projectCount: number;
  totalExpenses: number;
  totalPayroll: number;
  totalEmployees: number;
  totalInventoryItems: number;
  totalHours: number;
  projects: Array<{
    name: string;
    status: string;
    expenses: number;
    location: string;
    client: string;
  }>;
  expenses: Array<{
    date: string;
    project: string;
    category: string;
    amount: number;
    status: string;
  }>;
  payroll: Array<{
    employee: string;
    position: string;
    amount: number;
    date: string;
  }>;
  inventory: Array<{
    itemCode: string;
    description: string;
    quantity: number;
    unitCost: number;
    value: number;
  }>;
}

export const generateComprehensivePDF = (data: ComprehensiveReportData) => {
  const doc = new jsPDF('p', 'mm', 'a4');
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 15;
  const contentWidth = pageWidth - 2 * margin;

  let yPosition = margin;

  // Header
  doc.setFontSize(20);
  doc.setFont('', 'bold');
  doc.setTextColor(250, 84, 38);
  doc.text('TRI-STONE', margin, yPosition);
  yPosition += 7;

  doc.setFontSize(9);
  doc.setFont('', 'normal');
  doc.setTextColor(100, 100, 100);
  doc.text('Construction Services', margin, yPosition);
  doc.text('Professional Project Management & Cost Control System', margin, yPosition + 5);
  yPosition += 12;

  doc.setDrawColor(200, 200, 200);
  doc.setLineWidth(0.3);
  doc.line(margin, yPosition, pageWidth - margin, yPosition);
  yPosition += 5;

  // Title
  doc.setFontSize(24);
  doc.setFont('', 'bold');
  doc.setTextColor(50, 50, 50);
  doc.text('COMPREHENSIVE PROJECT REPORT', margin, yPosition);
  yPosition += 10;

  doc.setFontSize(11);
  doc.setFont('', 'normal');
  doc.setTextColor(100, 100, 100);
  doc.text('Complete System Analysis & Financial Overview', margin, yPosition);
  yPosition += 10;

  // Report Details
  doc.setFontSize(9);
  doc.setFont('', 'bold');
  doc.setTextColor(250, 84, 38);
  doc.text('REPORT PERIOD:', margin, yPosition);
  doc.setFont('', 'normal');
  doc.setTextColor(50, 50, 50);
  doc.text(data.reportPeriod, margin + 50, yPosition);
  yPosition += 6;

  doc.setFont('', 'bold');
  doc.setTextColor(250, 84, 38);
  doc.text('DATE GENERATED:', margin, yPosition);
  doc.setFont('', 'normal');
  doc.setTextColor(50, 50, 50);
  doc.text(data.dateGenerated, margin + 50, yPosition);
  yPosition += 12;

  // Executive Summary Box
  doc.setFillColor(230, 240, 255);
  doc.rect(margin, yPosition, contentWidth, 50, 'F');
  doc.setDrawColor(100, 150, 200);
  doc.setLineWidth(0.5);
  doc.rect(margin, yPosition, contentWidth, 50);

  doc.setFontSize(10);
  doc.setFont('', 'bold');
  doc.setTextColor(50, 50, 50);
  doc.text('EXECUTIVE SUMMARY', margin + 5, yPosition + 5);

  let summaryY = yPosition + 12;
  doc.setFontSize(8);
  doc.setFont('', 'normal');
  doc.text(`Total Projects: ${data.projectCount}`, margin + 5, summaryY);
  doc.text(`Total Employees: ${data.totalEmployees}`, pageWidth / 2 + 5, summaryY);

  summaryY += 6;
  doc.text(`Total Expenses: P${data.totalExpenses.toLocaleString('en-PH', { minimumFractionDigits: 2 })}`, margin + 5, summaryY);
  doc.text(`Inventory Items: ${data.totalInventoryItems}`, pageWidth / 2 + 5, summaryY);

  summaryY += 6;
  doc.text(`Total Payroll: P${data.totalPayroll.toLocaleString('en-PH', { minimumFractionDigits: 2 })}`, margin + 5, summaryY);
  doc.text(`Hours Worked: ${data.totalHours.toLocaleString()}`, pageWidth / 2 + 5, summaryY);

  yPosition += 55;

  // Footer
  const footerY = pageHeight - 15;
  doc.setFontSize(8);
  doc.setTextColor(150, 150, 150);
  doc.setFont('', 'normal');
  doc.text(
    `Generated: ${new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}`,
    margin,
    footerY
  );
  doc.text(
    'TRI-STONE Construction Services | Confidential',
    pageWidth - margin - 60,
    footerY,
    { align: 'right' }
  );

  doc.save(`Comprehensive_Report_${new Date().toISOString().split('T')[0]}.pdf`);
};

export const generateComprehensiveExcel = (data: ComprehensiveReportData) => {
  const wb = XLSX.utils.book_new();

  // Sheet 1: Executive Summary
  const summaryData: string[][] = [
    ['TRI-STONE CONSTRUCTION SERVICES'],
    ['COMPREHENSIVE PROJECT REPORT'],
    [''],
    ['Report Period:', data.reportPeriod],
    ['Generated:', data.dateGenerated],
    [''],
    ['EXECUTIVE SUMMARY'],
    ['Total Projects:', data.projectCount.toString()],
    ['Total Expenses:', `P${data.totalExpenses.toLocaleString()}`],
    ['Total Payroll:', `P${data.totalPayroll.toLocaleString()}`],
    ['Total Employees:', data.totalEmployees.toString()],
    ['Inventory Items:', data.totalInventoryItems.toString()],
    ['Total Hours Worked:', data.totalHours.toLocaleString()],
  ];

  const summarySheet = XLSX.utils.aoa_to_sheet(summaryData);
  summarySheet['!cols'] = [{ wch: 30 }, { wch: 30 }];
  XLSX.utils.book_append_sheet(wb, summarySheet, 'Summary');

  // Sheet 2: Projects
  const projectHeaders = ['Project Name', 'Status', 'Location', 'Client', 'Expenses'];
  const projectData = data.projects.map(p => [
    p.name,
    p.status,
    p.location,
    p.client,
    p.expenses.toString(),
  ]);
  const projectSheet = XLSX.utils.aoa_to_sheet([projectHeaders, ...projectData]);
  projectSheet['!cols'] = [{ wch: 25 }, { wch: 15 }, { wch: 20 }, { wch: 20 }, { wch: 15 }];
  XLSX.utils.book_append_sheet(wb, projectSheet, 'Projects');

  // Sheet 3: Expenses
  const expenseHeaders = ['Date', 'Project', 'Category', 'Amount', 'Status'];
  const expenseData = data.expenses.map(e => [
    e.date,
    e.project,
    e.category,
    e.amount.toString(),
    e.status,
  ]);
  const expenseSheet = XLSX.utils.aoa_to_sheet([expenseHeaders, ...expenseData]);
  expenseSheet['!cols'] = [{ wch: 15 }, { wch: 20 }, { wch: 15 }, { wch: 15 }, { wch: 12 }];
  XLSX.utils.book_append_sheet(wb, expenseSheet, 'Expenses');

  // Sheet 4: Payroll
  const payrollHeaders = ['Employee', 'Position', 'Amount', 'Date'];
  const payrollData = data.payroll.map(p => [
    p.employee,
    p.position,
    p.amount.toString(),
    p.date,
  ]);
  const payrollSheet = XLSX.utils.aoa_to_sheet([payrollHeaders, ...payrollData]);
  payrollSheet['!cols'] = [{ wch: 20 }, { wch: 20 }, { wch: 15 }, { wch: 15 }];
  XLSX.utils.book_append_sheet(wb, payrollSheet, 'Payroll');

  // Sheet 5: Inventory
  const inventoryHeaders = ['Item Code', 'Description', 'Quantity', 'Unit Cost', 'Total Value'];
  const inventoryData = data.inventory.map(i => [
    i.itemCode,
    i.description,
    i.quantity.toString(),
    i.unitCost.toString(),
    i.value.toString(),
  ]);
  const inventorySheet = XLSX.utils.aoa_to_sheet([inventoryHeaders, ...inventoryData]);
  inventorySheet['!cols'] = [{ wch: 12 }, { wch: 30 }, { wch: 12 }, { wch: 12 }, { wch: 15 }];
  XLSX.utils.book_append_sheet(wb, inventorySheet, 'Inventory');

  XLSX.writeFile(wb, `Comprehensive_Report_${new Date().toISOString().split('T')[0]}.xlsx`);
};
