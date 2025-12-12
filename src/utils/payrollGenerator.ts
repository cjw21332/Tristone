import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';

interface PayrollEntry {
  _id: string;
  employeeName: string;
  position: string;
  rate: number;
  hoursWorked: number;
  totalPay: number;
  dateAdded: string;
  regularRate?: number;
  overtimeRate?: number;
  regularHours?: number;
  overtimeHours?: number;
  regularPay?: number;
  overtimePay?: number;
  contactNumber?: string;
  email?: string;
  address?: string;
  daysWorked?: number;
}

const COLORS = {
  primary: { r: 31, g: 41, b: 55 },
  accent: { r: 250, g: 84, b: 38 },
  success: { r: 34, g: 197, b: 94 },
  warning: { r: 234, g: 179, b: 8 },
  lightGray: { r: 249, g: 250, b: 251 },
  white: { r: 255, g: 255, b: 255 },
  darkText: { r: 31, g: 41, b: 55 },
  lightText: { r: 107, g: 114, b: 128 },
  borderGray: { r: 229, g: 231, b: 235 }
};

const formatCurrency = (value: number) => {
  return `P ${value.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',')}`;
};

const formatDate = (dateString: string) => {
  const date = new Date(dateString);
  return date.toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });
};

export const generatePayrollPDF = (payrollEntries: PayrollEntry[], filename?: string) => {
  try {
    const doc = new jsPDF('p', 'mm', 'a4'); // portrait mode for better layout
    const pageWidth = doc.internal.pageSize.getWidth();
    const pageHeight = doc.internal.pageSize.getHeight();
    const margin = 10;
    const contentWidth = pageWidth - margin * 2;

    // Calculate totals
    const totalPayroll = payrollEntries.reduce((sum, entry) => sum + entry.totalPay, 0);
    const totalRegularHours = payrollEntries.reduce((sum, entry) => sum + (entry.regularHours || 0), 0);
    const totalOvertimeHours = payrollEntries.reduce((sum, entry) => sum + (entry.overtimeHours || 0), 0);
    const totalRegularPay = payrollEntries.reduce((sum, entry) => sum + (entry.regularPay || 0), 0);
    const totalOvertimePay = payrollEntries.reduce((sum, entry) => sum + (entry.overtimePay || 0), 0);

    let yPosition = 0;

    // ========== HEADER SECTION ==========
    doc.setFillColor(COLORS.primary.r, COLORS.primary.g, COLORS.primary.b);
    doc.rect(0, 0, pageWidth, 30, 'F');

    doc.setTextColor(COLORS.white.r, COLORS.white.g, COLORS.white.b);
    doc.setFontSize(18);
    doc.setFont('Helvetica', 'bold');
    doc.text('PAYROLL SUMMARY REPORT', margin, 12);

    doc.setFontSize(10);
    doc.setFont('Helvetica', 'normal');
    doc.text('TRISTONE CONSTRUCTION SERVICES', margin, 19);

    doc.setFontSize(8);
    doc.text('Professional Project Management & Payroll System', margin, 24);

    // Report Info (right side)
    doc.setFontSize(8.5);
    doc.setFont('Helvetica', 'normal');
    const reportDate = formatDate(new Date().toISOString());
    doc.text(`Generated: ${reportDate}`, pageWidth - margin - 70, 12);
    doc.text(`Total Employees: ${payrollEntries.length}`, pageWidth - margin - 70, 18);
    doc.text(`Report Period: ${new Date().toLocaleDateString()}`, pageWidth - margin - 70, 24);

    yPosition = 33;

    // ========== SUMMARY METRICS SECTION ==========
    doc.setFillColor(COLORS.accent.r, COLORS.accent.g, COLORS.accent.b);
    doc.rect(margin, yPosition, contentWidth, 6, 'F');

    doc.setTextColor(COLORS.white.r, COLORS.white.g, COLORS.white.b);
    doc.setFontSize(10);
    doc.setFont('Helvetica', 'bold');
    doc.text('PAYROLL SUMMARY', margin + 2, yPosition + 4);

    yPosition += 8;

    // Summary boxes with colors
    const boxWidth = (contentWidth - 6) / 4;
    const boxHeight = 11;
    const boxColors = [
      [219, 234, 254], // Blue
      [220, 252, 231], // Green
      [254, 240, 224], // Orange
      [254, 230, 217]  // Light Orange
    ];

    const boxes = [
      { label: 'Total Employees', value: payrollEntries.length.toString() },
      { label: 'Regular Hrs', value: totalRegularHours.toFixed(2) },
      { label: 'Overtime Hrs', value: totalOvertimeHours.toFixed(2) },
      { label: 'Total Payroll', value: formatCurrency(totalPayroll) }
    ];

    boxes.forEach((box, idx) => {
      const boxX = margin + idx * (boxWidth + 1.5);
      doc.setFillColor(boxColors[idx][0], boxColors[idx][1], boxColors[idx][2]);
      doc.setDrawColor(COLORS.borderGray.r, COLORS.borderGray.g, COLORS.borderGray.b);
      doc.setLineWidth(0.3);
      doc.rect(boxX, yPosition, boxWidth, boxHeight, 'FD');

      doc.setTextColor(COLORS.darkText.r, COLORS.darkText.g, COLORS.darkText.b);
      doc.setFontSize(8);
      doc.setFont('Helvetica', 'normal');
      doc.text(box.label, boxX + 2, yPosition + 3.5);

      doc.setFontSize(10);
      doc.setFont('Helvetica', 'bold');
      doc.text(box.value, boxX + 2, yPosition + 8.5);
    });

    yPosition += boxHeight + 4;

    // ========== EMPLOYEE PAYROLL TABLE SECTION ==========
    const tableData: string[][] = payrollEntries.map(entry => [
      entry.employeeName,
      entry.position,
      formatCurrency(entry.regularRate || entry.rate),
      formatCurrency(entry.overtimeRate || entry.rate * 1.25),
      (entry.regularHours || 0).toFixed(2),
      (entry.overtimeHours || 0).toFixed(2),
      formatCurrency(entry.regularPay || 0),
      formatCurrency(entry.overtimePay || 0),
      formatCurrency(entry.totalPay)
    ]);

    try {
      autoTable(doc, {
        startY: yPosition,
        head: [
          [
            'Employee Name',
            'Position',
            'Reg Rate',
            'OT Rate',
            'Reg Hrs',
            'OT Hrs',
            'Reg Pay',
            'OT Pay',
            'Total Pay'
          ]
        ],
        body: tableData,
        margin: margin,
        styles: {
          fontSize: 8,
          cellPadding: 2.5,
          textColor: [COLORS.darkText.r, COLORS.darkText.g, COLORS.darkText.b],
          lineColor: [COLORS.borderGray.r, COLORS.borderGray.g, COLORS.borderGray.b],
          lineWidth: 0.1,
          minCellHeight: 6,
          halign: 'center',
          valign: 'middle'
        },
        headStyles: {
          fillColor: [COLORS.primary.r, COLORS.primary.g, COLORS.primary.b],
          textColor: [COLORS.white.r, COLORS.white.g, COLORS.white.b],
          fontStyle: 'bold',
          fontSize: 8,
          cellPadding: 3,
          halign: 'center'
        },
        alternateRowStyles: {
          fillColor: [COLORS.lightGray.r, COLORS.lightGray.g, COLORS.lightGray.b]
        },
        columnStyles: {
          0: { halign: 'left' },
          1: { halign: 'left' },
          2: { halign: 'right' },
          3: { halign: 'right' },
          4: { halign: 'right' },
          5: { halign: 'right' },
          6: { halign: 'right' },
          7: { halign: 'right' },
          8: { halign: 'right', fontStyle: 'bold', textColor: [COLORS.accent.r, COLORS.accent.g, COLORS.accent.b] }
        },
        didDrawPage: (data: any) => {
          // Page breaks handled automatically
        }
      });
    } catch (tableError) {
      console.error('Error generating table:', tableError);
    }

    // Get position after table
    yPosition = (doc as any).lastAutoTable?.finalY || yPosition + 80;
    yPosition += 3;

    // ========== TOTAL SUMMARY SECTION ==========
    doc.setFillColor(COLORS.primary.r, COLORS.primary.g, COLORS.primary.b);
    doc.rect(margin, yPosition, contentWidth, 6, 'F');

    doc.setTextColor(COLORS.white.r, COLORS.white.g, COLORS.white.b);
    doc.setFontSize(9);
    doc.setFont('Helvetica', 'bold');
    doc.text('TOTAL SUMMARY', margin + 2, yPosition + 4);

    yPosition += 7;

    // Summary details in light gray box
    doc.setFillColor(COLORS.lightGray.r, COLORS.lightGray.g, COLORS.lightGray.b);
    doc.setDrawColor(COLORS.borderGray.r, COLORS.borderGray.g, COLORS.borderGray.b);
    doc.setLineWidth(0.1);
    doc.rect(margin, yPosition, contentWidth, 11, 'FD');

    doc.setTextColor(COLORS.darkText.r, COLORS.darkText.g, COLORS.darkText.b);
    doc.setFontSize(8.5);
    doc.setFont('Helvetica', 'normal');

    // Left column
    doc.text('Total Regular Hours:', margin + 3, yPosition + 3.5);
    doc.setFont('Helvetica', 'bold');
    doc.text(totalRegularHours.toFixed(2), margin + 50, yPosition + 3.5);

    // Right column
    doc.setFont('Helvetica', 'normal');
    doc.text('Total Overtime Hours:', margin + contentWidth / 2 + 3, yPosition + 3.5);
    doc.setFont('Helvetica', 'bold');
    doc.text(totalOvertimeHours.toFixed(2), margin + contentWidth / 2 + 50, yPosition + 3.5);

    // Second row
    doc.setFont('Helvetica', 'normal');
    doc.text('Total Regular Pay:', margin + 3, yPosition + 7);
    doc.setFont('Helvetica', 'bold');
    doc.text(formatCurrency(totalRegularPay), margin + 50, yPosition + 7);

    doc.setFont('Helvetica', 'normal');
    doc.text('Total Overtime Pay:', margin + contentWidth / 2 + 3, yPosition + 7);
    doc.setFont('Helvetica', 'bold');
    doc.text(formatCurrency(totalOvertimePay), margin + contentWidth / 2 + 50, yPosition + 7);

    yPosition += 13;

    // ========== GRAND TOTAL SECTION ==========
    doc.setFillColor(COLORS.accent.r, COLORS.accent.g, COLORS.accent.b);
    doc.rect(margin, yPosition, contentWidth, 9, 'F');

    doc.setTextColor(COLORS.white.r, COLORS.white.g, COLORS.white.b);
    doc.setFontSize(12);
    doc.setFont('Helvetica', 'bold');
    doc.text('TOTAL PAYROLL:', margin + 3, yPosition + 6);
    doc.text(formatCurrency(totalPayroll), pageWidth - margin - 3, yPosition + 6, { align: 'right' });

    // Save PDF
    const pdfFilename = filename || `payroll_${new Date().toISOString().split('T')[0]}.pdf`;

    try {
      doc.save(pdfFilename);
      console.log(`PDF saved successfully: ${pdfFilename}`);
    } catch (saveError) {
      console.error('Error saving PDF:', saveError);
      throw new Error('Failed to save PDF file');
    }

    return true;
  } catch (error) {
    console.error('Error generating PDF:', error);
    return false;
  }
};
