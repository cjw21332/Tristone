import jsPDF from 'jspdf';
import 'jspdf-autotable';
import * as XLSX from 'xlsx';

interface ExpenseReportData {
  projectName: string;
  date: string;
  type: string;
  category: string;
  material: string;
  quantity: string;
  unitCost: string;
  totalAmount: string;
  status: string;
  dateGenerated?: string;
}

export const generatePDFReport = (data: ExpenseReportData) => {
  const doc = new jsPDF('p', 'mm', 'a4');
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 15;
  const contentWidth = pageWidth - 2 * margin;

  // Helper function to add section title
  const addSectionTitle = (y: number, title: string) => {
    doc.setFontSize(11);
    doc.setFont(undefined, 'bold');
    doc.setTextColor(250, 84, 38); // Orange
    doc.text(title, margin, y);
    doc.setDrawColor(250, 84, 38);
    doc.setLineWidth(0.5);
    doc.line(margin, y + 2, pageWidth - margin, y + 2);
    return y + 8;
  };

  let yPosition = margin;

  // Header - Company Logo and Title
  doc.setFontSize(24);
  doc.setFont(undefined, 'bold');
  doc.setTextColor(250, 84, 38);
  doc.text('TRI-STONE', margin, yPosition);
  yPosition += 7;

  doc.setFontSize(10);
  doc.setFont(undefined, 'normal');
  doc.setTextColor(100, 100, 100);
  doc.text('Construction Services', margin, yPosition);
  doc.text('Professional Project Management & Cost Control', margin, yPosition + 5);
  yPosition += 12;

  // Horizontal line
  doc.setDrawColor(200, 200, 200);
  doc.setLineWidth(0.3);
  doc.line(margin, yPosition, pageWidth - margin, yPosition);
  yPosition += 5;

  // Report Title
  doc.setFontSize(16);
  doc.setFont(undefined, 'bold');
  doc.setTextColor(50, 50, 50);
  doc.text('EXPENSE REPORT', margin, yPosition);
  yPosition += 8;

  doc.setFontSize(9);
  doc.setFont(undefined, 'normal');
  doc.setTextColor(120, 120, 120);
  doc.text('Expense Review & Approval Documentation', margin, yPosition);
  yPosition += 8;

  // Project Information Section
  yPosition = addSectionTitle(yPosition, 'PROJECT INFORMATION');

  doc.setFontSize(9);
  doc.setFont(undefined, 'normal');
  doc.setTextColor(50, 50, 50);

  const projectInfo = [
    { label: 'Project Name:', value: data.projectName },
    { label: 'Report Date:', value: new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' }) },
    { label: 'Expense Date:', value: data.date },
  ];

  projectInfo.forEach((info, index) => {
    doc.setFont(undefined, 'bold');
    doc.text(info.label, margin, yPosition);
    doc.setFont(undefined, 'normal');
    doc.text(info.value, margin + 45, yPosition);
    yPosition += 6;
  });

  yPosition += 3;

  // Expense Details Section
  yPosition = addSectionTitle(yPosition, 'EXPENSE DETAILS');

  const expenseDetails = [
    { label: 'Expense Type:', value: data.type },
    { label: 'Category:', value: data.category },
    { label: 'Material / Description:', value: data.material },
    { label: 'Quantity:', value: data.quantity },
    { label: 'Unit Cost:', value: data.unitCost },
  ];

  expenseDetails.forEach((detail, index) => {
    doc.setFont(undefined, 'bold');
    doc.setFontSize(9);
    doc.text(detail.label, margin, yPosition);
    doc.setFont(undefined, 'normal');
    doc.text(detail.value, margin + 45, yPosition);
    yPosition += 6;
  });

  yPosition += 5;

  // Total Amount Section - Highlighted Box
  doc.setFillColor(230, 240, 255); // Light blue
  doc.rect(margin, yPosition, contentWidth, 15, 'F');
  doc.setDrawColor(100, 150, 200);
  doc.setLineWidth(0.5);
  doc.rect(margin, yPosition, contentWidth, 15);

  doc.setFontSize(11);
  doc.setFont(undefined, 'bold');
  doc.setTextColor(50, 50, 50);
  doc.text('TOTAL AMOUNT:', margin + 5, yPosition + 6);

  doc.setFontSize(14);
  doc.setTextColor(250, 84, 38);
  doc.text(data.totalAmount, pageWidth - margin - 30, yPosition + 6);

  yPosition += 20;

  // Status Section
  yPosition = addSectionTitle(yPosition, 'APPROVAL STATUS');

  doc.setFontSize(10);
  doc.setFont(undefined, 'bold');

  // Status badge styling
  let statusColor = [255, 193, 7]; // Yellow for Pending
  if (data.status === 'Approved') {
    statusColor = [76, 175, 80]; // Green
  } else if (data.status === 'Rejected') {
    statusColor = [244, 67, 54]; // Red
  }

  doc.setFillColor(...statusColor);
  doc.rect(margin, yPosition, 40, 10, 'F');
  doc.setTextColor(255, 255, 255);
  doc.text(data.status, margin + 5, yPosition + 7);

  yPosition += 15;

  // Footer Section
  yPosition = pageHeight - 20;

  doc.setFontSize(8);
  doc.setTextColor(150, 150, 150);
  doc.setFont(undefined, 'normal');

  doc.text(
    `Report Generated: ${new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit' })}`,
    margin,
    yPosition
  );

  doc.text(
    'This is an official expense report for Project Costs & Receipts Management System',
    margin,
    yPosition + 5
  );

  doc.text(
    'TRI-STONE Construction Services | Professional Project Management',
    margin,
    yPosition + 10
  );

  // Page number
  doc.setTextColor(200, 200, 200);
  doc.text(`Page 1`, pageWidth - margin - 15, yPosition + 10, { align: 'right' });

  // Download the PDF
  doc.save(`Expense_Report_${data.projectName}_${new Date().toISOString().split('T')[0]}.pdf`);
};

export const generateExcelReport = (data: ExpenseReportData) => {
  // Create a new workbook
  const wb = XLSX.utils.book_new();

  // Prepare data for Excel
  const reportData: any[][] = [
    ['TRI-STONE CONSTRUCTION SERVICES'],
    ['EXPENSE REPORT - Project Costs & Receipts Management'],
    [''],
    ['PROJECT INFORMATION'],
    ['Project Name:', data.projectName],
    ['Report Date:', new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })],
    ['Expense Date:', data.date],
    [''],
    ['EXPENSE DETAILS'],
    ['Expense Type:', data.type],
    ['Category:', data.category],
    ['Material / Description:', data.material],
    ['Quantity:', data.quantity],
    ['Unit Cost:', data.unitCost],
    [''],
    ['TOTAL AMOUNT:', data.totalAmount],
    [''],
    ['APPROVAL STATUS:', data.status],
    [''],
    ['Report Generated:', new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit' })],
    ['', 'TRI-STONE Construction Services | Professional Project Management'],
  ];

  // Create worksheet
  const ws = XLSX.utils.aoa_to_sheet(reportData);

  // Set column widths
  ws['!cols'] = [
    { wch: 25 },
    { wch: 45 },
  ];

  // Style the header rows
  const headerStyle = {
    font: { bold: true, size: 14, color: { rgb: 'FFFA5426' } },
    alignment: { horizontal: 'left', vertical: 'center' },
  };

  // Apply styling to specific cells
  if (ws['A1']) ws['A1'].s = headerStyle;
  if (ws['A2']) {
    ws['A2'].s = {
      font: { bold: true, size: 11, color: { rgb: 'FF333333' } },
      alignment: { horizontal: 'left', vertical: 'center' },
    };
  }

  // Style section headers
  const sectionStyle = {
    font: { bold: true, size: 11, color: { rgb: 'FFFA5426' } },
    fill: { fgColor: { rgb: 'FFF5F5F5' } },
  };

  [4, 9, 16, 18].forEach(row => {
    const cellRef = `A${row}`;
    if (ws[cellRef]) ws[cellRef].s = sectionStyle;
  });

  // Style the total amount row
  if (ws['A16']) {
    ws['A16'].s = {
      font: { bold: true, size: 12, color: { rgb: 'FFFA5426' } },
      fill: { fgColor: { rgb: 'FFE6F0FF' } },
      border: {
        top: { style: 'thin', color: { rgb: 'FF6496C8' } },
        bottom: { style: 'thin', color: { rgb: 'FF6496C8' } },
        left: { style: 'thin', color: { rgb: 'FF6496C8' } },
        right: { style: 'thin', color: { rgb: 'FF6496C8' } },
      },
    };
  }

  if (ws['B16']) {
    ws['B16'].s = {
      font: { bold: true, size: 12, color: { rgb: 'FFFA5426' } },
      fill: { fgColor: { rgb: 'FFE6F0FF' } },
      border: {
        top: { style: 'thin', color: { rgb: 'FF6496C8' } },
        bottom: { style: 'thin', color: { rgb: 'FF6496C8' } },
        left: { style: 'thin', color: { rgb: 'FF6496C8' } },
        right: { style: 'thin', color: { rgb: 'FF6496C8' } },
      },
    };
  }

  // Add worksheet to workbook
  XLSX.utils.book_append_sheet(wb, ws, 'Expense Report');

  // Generate Excel file
  XLSX.writeFile(wb, `Expense_Report_${data.projectName}_${new Date().toISOString().split('T')[0]}.xlsx`);
};
