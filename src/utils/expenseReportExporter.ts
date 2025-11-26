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
}

type RGBColor = [number, number, number];

/**
 * Generate a professional construction company expense report in PDF format
 */
export const generateProfessionalPDF = (data: ExpenseReportData) => {
  const doc = new jsPDF('p', 'mm', 'a4');
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 20;
  const contentWidth = pageWidth - 2 * margin;
  const col1X = margin + 3;
  const col2X = margin + contentWidth / 2 + 5;

  // Colors
  const primaryColor: RGBColor = [250, 84, 38]; // Orange (#FA5426)
  const darkGray: RGBColor = [50, 50, 50];
  const textGray: RGBColor = [80, 80, 80];
  const lightBorder: RGBColor = [220, 220, 220];

  let yPosition = margin;

  // ===== HEADER =====
  doc.setFontSize(24);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(primaryColor[0], primaryColor[1], primaryColor[2]);
  doc.text('TRI-STONE', col1X, yPosition);

  doc.setFontSize(9);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(textGray[0], textGray[1], textGray[2]);
  doc.text('Construction Services', col1X, yPosition + 6);

  // Report title on the right
  doc.setFontSize(16);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(darkGray[0], darkGray[1], darkGray[2]);
  doc.text('EXPENSE REPORT', col1X, yPosition + 14);

  // Report date on the far right
  doc.setFontSize(9);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(120, 120, 120);
  const reportDate = new Date().toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  });
  doc.text(`Report Date: ${reportDate}`, col2X + 30, yPosition + 14);

  yPosition += 22;

  // Separator line
  doc.setDrawColor(lightBorder[0], lightBorder[1], lightBorder[2]);
  doc.setLineWidth(0.5);
  doc.line(margin, yPosition, pageWidth - margin, yPosition);

  yPosition += 8;

  // ===== TWO COLUMN LAYOUT FOR DETAILS =====
  // Format currency with 'P' prefix for Philippine Peso
  const formatPeso = (value: string): string => {
    // Remove any existing peso signs or P prefix
    const cleanValue = value.replace(/[₱P\s]/g, '').trim();
    return 'P ' + cleanValue;
  };

  const unitCostDisplay = formatPeso(data.unitCost);
  const totalAmountDisplay = formatPeso(data.totalAmount);

  // Left column data
  const leftColumnData = [
    { label: 'Project Name', value: data.projectName },
    { label: 'Expense Type', value: data.type },
    { label: 'Material / Description', value: data.material },
    { label: 'Quantity', value: data.quantity },
  ];

  // Right column data
  const rightColumnData = [
    { label: 'Expense Date', value: data.date },
    { label: 'Category', value: data.category },
    { label: 'Unit Cost', value: unitCostDisplay },
  ];

  // Draw left column
  let leftY = yPosition;
  leftColumnData.forEach((item) => {
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9);
    doc.setTextColor(darkGray[0], darkGray[1], darkGray[2]);
    doc.text(item.label, col1X, leftY);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9);
    doc.setTextColor(textGray[0], textGray[1], textGray[2]);
    doc.text(item.value, col1X, leftY + 5);

    leftY += 12;
  });

  // Draw right column
  let rightY = yPosition;
  rightColumnData.forEach((item) => {
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9);
    doc.setTextColor(darkGray[0], darkGray[1], darkGray[2]);
    doc.text(item.label, col2X, rightY);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9);
    doc.setTextColor(textGray[0], textGray[1], textGray[2]);
    doc.text(item.value, col2X, rightY + 5);

    rightY += 12;
  });

  yPosition += 52;

  // ===== TOTAL AMOUNT SECTION =====
  doc.setFillColor(primaryColor[0], primaryColor[1], primaryColor[2]);
  doc.rect(margin, yPosition, contentWidth, 12, 'F');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(12);
  doc.setTextColor(255, 255, 255);
  doc.text('TOTAL AMOUNT', margin + 5, yPosition + 8);

  doc.setFontSize(13);
  doc.setFont('helvetica', 'bold');
  doc.text(totalAmountDisplay, pageWidth - margin - 20, yPosition + 8, { align: 'right' });

  yPosition += 18;

  // ===== APPROVAL STATUS =====
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9);
  doc.setTextColor(darkGray[0], darkGray[1], darkGray[2]);
  doc.text('Status:', margin, yPosition);

  // Status badge
  let statusColor: RGBColor = [255, 193, 7]; // Yellow for Pending
  let statusTextColor: RGBColor = [255, 255, 255];
  
  if (data.status === 'Approved') {
    statusColor = [76, 175, 80]; // Green
  } else if (data.status === 'Rejected') {
    statusColor = [244, 67, 54]; // Red
  }

  doc.setFillColor(statusColor[0], statusColor[1], statusColor[2]);
  doc.rect(margin + 20, yPosition - 2.5, 40, 7, 'F');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9);
  doc.setTextColor(statusTextColor[0], statusTextColor[1], statusTextColor[2]);
  doc.text(data.status, margin + 23, yPosition + 2);

  // ===== FOOTER =====
  const footerY = pageHeight - 10;

  doc.setFontSize(8);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(150, 150, 150);
  doc.text('TRI-STONE Construction Services', margin, footerY);
  doc.text(`Page 1`, pageWidth - margin - 10, footerY, { align: 'right' });

  // Save the PDF
  const filename = `Expense_Report_${data.projectName.replace(/\s+/g, '_')}_${new Date().toISOString().split('T')[0]}.pdf`;
  doc.save(filename);
};

/**
 * Generate a professional construction company expense report in Excel format
 */
export const generateProfessionalExcel = (data: ExpenseReportData) => {
  // Create a new workbook
  const wb = XLSX.utils.book_new();

  // Report metadata
  const reportDate = new Date().toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  });

  // Ensure Philippine Peso sign (₱) is used, fallback to 'P' if it can't be handled
  const formatPeso = (value: string): string => {
    if (value.includes('₱') || value.includes('P')) {
      return value;
    }
    try {
      const pesoSign = '₱';
      // Test if the peso sign can be used
      if (pesoSign && pesoSign.charCodeAt(0) === 8369) {
        return pesoSign + value;
      }
      return 'P' + value;
    } catch (error) {
      return 'P' + value;
    }
  };

  const unitCostDisplay = formatPeso(data.unitCost);
  const totalAmountDisplay = formatPeso(data.totalAmount);

  // Prepare data for Excel with professional formatting
  const reportData: any[][] = [
    ['TRI-STONE CONSTRUCTION SERVICES'],
    ['EXPENSE REPORT'],
    [''],
    ['Project Name', data.projectName],
    ['Expense Date', data.date],
    ['Expense Type', data.type],
    ['Category', data.category],
    ['Material / Description', data.material],
    ['Quantity', data.quantity],
    ['Unit Cost', unitCostDisplay],
    [''],
    ['TOTAL AMOUNT', totalAmountDisplay],
    [''],
    ['Status', data.status],
    [''],
    ['Report Date', reportDate],
  ];

  // Create worksheet
  const ws = XLSX.utils.aoa_to_sheet(reportData);

  // Set column widths
  ws['!cols'] = [
    { wch: 28 },
    { wch: 45 },
  ];

  // Define styles
  const primaryColorHex = 'FFFA5426'; // Orange
  const darkColorHex = 'FF323232';
  const greenHex = 'FF4CAF50';
  const redHex = 'FFF44336';
  const yellowHex = 'FFFFC107';

  // Title styling
  const titleStyle = {
    font: { bold: true, size: 14, color: { rgb: primaryColorHex } },
    alignment: { horizontal: 'left', vertical: 'center' },
  };

  // Subtitle styling
  const subtitleStyle = {
    font: { bold: true, size: 12, color: { rgb: darkColorHex } },
    alignment: { horizontal: 'left', vertical: 'center' },
  };

  // Label styling
  const labelStyle = {
    font: { bold: true, size: 11, color: { rgb: darkColorHex } },
    alignment: { horizontal: 'left', vertical: 'center' },
  };

  // Total amount styling
  const totalStyle = {
    font: { bold: true, size: 12, color: { rgb: primaryColorHex } },
    alignment: { horizontal: 'left', vertical: 'center' },
    fill: { fgColor: { rgb: 'FFEFEBEB' } },
    border: {
      top: { style: 'medium', color: { rgb: primaryColorHex } },
      bottom: { style: 'medium', color: { rgb: primaryColorHex } },
      left: { style: 'medium', color: { rgb: primaryColorHex } },
      right: { style: 'medium', color: { rgb: primaryColorHex } },
    },
  };

  // Status styling
  const getStatusStyle = () => {
    let bgColor = yellowHex;
    if (data.status === 'Approved') bgColor = greenHex;
    else if (data.status === 'Rejected') bgColor = redHex;

    return {
      font: { bold: true, size: 11, color: { rgb: 'FFFFFFFF' } },
      alignment: { horizontal: 'left', vertical: 'center' },
      fill: { fgColor: { rgb: bgColor } },
    };
  };

  // Apply styles
  if (ws['A1']) ws['A1'].s = titleStyle;
  if (ws['A2']) ws['A2'].s = subtitleStyle;

  // Label styling for rows
  [4, 5, 6, 7, 8, 9, 12, 14].forEach(row => {
    const cellRef = `A${row}`;
    if (ws[cellRef]) ws[cellRef].s = labelStyle;
  });

  // Total amount styling
  if (ws['A12']) ws['A12'].s = labelStyle;
  if (ws['B12']) ws['B12'].s = totalStyle;

  // Status styling
  if (ws['A14']) ws['A14'].s = labelStyle;
  if (ws['B14']) ws['B14'].s = getStatusStyle();

  // Add worksheet to workbook
  XLSX.utils.book_append_sheet(wb, ws, 'Expense Report');

  // Generate Excel file
  const filename = `Expense_Report_${data.projectName.replace(/\s+/g, '_')}_${new Date().toISOString().split('T')[0]}.xlsx`;
  XLSX.writeFile(wb, filename);
};
