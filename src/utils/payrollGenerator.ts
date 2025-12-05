import { jsPDF } from 'jspdf';

interface PayrollEntry {
  _id: string;
  employeeName: string;
  position: string;
  rate: number;
  hoursWorked: number;
  totalPay: number;
  dateAdded: string;
}

const formatCurrency = (value: number) => `P${value.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',')}`;

const formatDate = (dateString: string) => {
  const date = new Date(dateString);
  return date.toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });
};

export const generatePayrollPDF = (payrollEntries: PayrollEntry[], filename?: string) => {
  try {
    const doc = new jsPDF('l', 'mm', 'letter'); // landscape mode
    const pageWidth = doc.internal.pageSize.getWidth();
    const pageHeight = doc.internal.pageSize.getHeight();
    const margin = 10;

    // Calculate totals
    const totalPayroll = payrollEntries.reduce((sum, entry) => sum + entry.totalPay, 0);
    const totalHoursWorked = payrollEntries.reduce((sum, entry) => sum + entry.hoursWorked, 0);

    let yPosition = margin;

    // ========== HEADER SECTION ==========
    doc.setFillColor(31, 41, 55);
    doc.rect(0, 0, pageWidth, 28, 'F');

    // Company Name
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(18);
    doc.setFont('Helvetica', 'bold');
    doc.text('TRISTONE CONSTRUCTION SERVICES', margin + 2, 10);

    // Report Title
    doc.setFontSize(14);
    doc.text('Monthly Payroll Summary Report', margin + 2, 20);

    // Report Info (right side)
    doc.setTextColor(200, 200, 200);
    doc.setFontSize(8);
    doc.setFont('Helvetica', 'normal');
    doc.text(`Generated: ${formatDate(new Date().toISOString())}`, pageWidth - margin - 60, 10);
    doc.text(`Report Period: ${new Date().toLocaleDateString()}`, pageWidth - margin - 60, 16);
    doc.text(`Total Employees: ${payrollEntries.length}`, pageWidth - margin - 60, 22);

    yPosition = 32;

    // ========== SUMMARY BOXES SECTION ==========
    doc.setTextColor(0, 0, 0);
    doc.setFontSize(10);
    doc.setFont('Helvetica', 'bold');
    doc.text('Summary', margin, yPosition);

    yPosition += 6;

    const boxWidth = (pageWidth - margin * 2 - 12) / 4;
    const boxHeight = 10;
    const summaryY = yPosition;

    // Box 1: Employees
    doc.setFillColor(219, 234, 254);
    doc.setDrawColor(31, 56, 100);
    doc.setLineWidth(0.4);
    doc.rect(margin, summaryY, boxWidth, boxHeight, 'FD');
    doc.setTextColor(31, 56, 100);
    doc.setFont('Helvetica', 'bold');
    doc.setFontSize(8);
    doc.text('Employees', margin + 2, summaryY + 3);
    doc.setFontSize(10);
    doc.text(payrollEntries.length.toString(), margin + 2, summaryY + 8);

    // Box 2: Total Hours Worked
    doc.setFillColor(220, 252, 231);
    doc.setDrawColor(20, 83, 45);
    doc.rect(margin + boxWidth + 3, summaryY, boxWidth, boxHeight, 'FD');
    doc.setTextColor(20, 83, 45);
    doc.setFont('Helvetica', 'bold');
    doc.setFontSize(8);
    doc.text('Total Hours Worked', margin + boxWidth + 5, summaryY + 3);
    doc.setFontSize(10);
    doc.text(totalHoursWorked.toFixed(2), margin + boxWidth + 5, summaryY + 8);

    // Box 3: Total Payroll
    doc.setFillColor(254, 230, 217);
    doc.setDrawColor(250, 84, 38);
    doc.rect(margin + (boxWidth + 3) * 2, summaryY, boxWidth, boxHeight, 'FD');
    doc.setTextColor(250, 84, 38);
    doc.setFont('Helvetica', 'bold');
    doc.setFontSize(8);
    doc.text('Total Payroll', margin + (boxWidth + 3) * 2 + 2, summaryY + 3);
    doc.setFontSize(10);
    doc.text(formatCurrency(totalPayroll), margin + (boxWidth + 3) * 2 + 2, summaryY + 8);

    yPosition = summaryY + boxHeight + 10;

    // ========== TABLE SECTION ==========
    const tableMargin = margin;
    const tableWidth = pageWidth - margin * 2;

    // Column definitions
    const columns = [
      { header: 'Employee Name', width: 35, align: 'left' as const },
      { header: 'Position', width: 28, align: 'left' as const },
      { header: 'Rate/Hour', width: 22, align: 'right' as const },
      { header: 'Hours Worked', width: 22, align: 'right' as const },
      { header: 'Total Pay', width: 30, align: 'right' as const }
    ];

    // Table Header
    doc.setFillColor(31, 41, 55);
    doc.setTextColor(255, 255, 255);
    doc.setFont('Helvetica', 'bold');
    doc.setFontSize(8);

    const headerHeight = 7;
    doc.rect(tableMargin, yPosition, tableWidth, headerHeight, 'F');

    let xPos = tableMargin;
    columns.forEach(col => {
      const isRight = col.align === 'right';
      doc.text(col.header, isRight ? xPos + col.width - 1 : xPos + 1, yPosition + 5, { align: col.align });
      xPos += col.width;
    });

    yPosition += headerHeight;

    // Table Data
    doc.setTextColor(0, 0, 0);
    doc.setFont('Helvetica', 'normal');
    doc.setFontSize(7.5);

    const rowHeight = 6;

    payrollEntries.forEach((entry, index) => {
      // Check if we need a new page
      if (yPosition + rowHeight > pageHeight - 15) {
        // Add footer
        doc.setTextColor(150, 150, 150);
        doc.setFontSize(7);
        doc.setFont('Helvetica', 'normal');
        doc.text('Automatically generated by Tristone Construction Services', tableMargin, pageHeight - 5);

        doc.addPage();
        yPosition = margin;

        // Redraw header
        doc.setFillColor(31, 41, 55);
        doc.setTextColor(255, 255, 255);
        doc.setFont('Helvetica', 'bold');
        doc.setFontSize(8);
        doc.rect(tableMargin, yPosition, tableWidth, headerHeight, 'F');

        xPos = tableMargin;
        columns.forEach(col => {
          const isRight = col.align === 'right';
          doc.text(col.header, isRight ? xPos + col.width - 1 : xPos + 1, yPosition + 5, { align: col.align });
          xPos += col.width;
        });

        yPosition += headerHeight;
        doc.setTextColor(0, 0, 0);
        doc.setFont('Helvetica', 'normal');
        doc.setFontSize(7.5);
      }

      // Alternate row background
      if (index % 2 === 0) {
        doc.setFillColor(245, 245, 245);
        doc.rect(tableMargin, yPosition, tableWidth, rowHeight, 'F');
      }

      // Row border
      doc.setDrawColor(220, 220, 220);
      doc.setLineWidth(0.2);
      doc.rect(tableMargin, yPosition, tableWidth, rowHeight);

      xPos = tableMargin;
      const totalPay = entry.rate * entry.hoursWorked;

      // Employee Name
      doc.setTextColor(0, 0, 0);
      doc.setFont('Helvetica', 'normal');
      doc.text(entry.employeeName.substring(0, 20), xPos + 1, yPosition + 4.2);
      xPos += columns[0].width;

      // Position
      doc.text(entry.position.substring(0, 18), xPos + 1, yPosition + 4.2);
      xPos += columns[1].width;

      // Rate/Hour
      doc.text(formatCurrency(entry.rate), xPos + columns[2].width - 1, yPosition + 4.2, { align: 'right' });
      xPos += columns[2].width;

      // Hours Worked
      doc.text(entry.hoursWorked.toFixed(2), xPos + columns[3].width - 1, yPosition + 4.2, { align: 'right' });
      xPos += columns[3].width;

      // Total Pay
      doc.setFont('Helvetica', 'bold');
      doc.setTextColor(250, 84, 38);
      doc.text(formatCurrency(totalPay), xPos + columns[4].width - 1, yPosition + 4.2, { align: 'right' });

      yPosition += rowHeight;
    });

    // Total Row
    yPosition += 1;
    doc.setFillColor(31, 41, 55);
    doc.setTextColor(255, 255, 255);
    doc.setFont('Helvetica', 'bold');
    doc.setFontSize(8);
    doc.rect(tableMargin, yPosition, tableWidth, 7, 'F');

    xPos = tableMargin;
    doc.text('TOTAL PAYROLL', xPos + 1, yPosition + 5);

    // Move to totals positions
    xPos = tableMargin + columns[0].width + columns[1].width + columns[2].width + columns[3].width;

    // Total Hours
    doc.text(totalHoursWorked.toFixed(2), xPos + columns[4].width - 1, yPosition + 5, { align: 'right' });
    xPos += columns[4].width;

    // Grand Total
    doc.setTextColor(250, 165, 38);
    doc.text(formatCurrency(totalPayroll), xPos + columns[4].width - 1, yPosition + 5, { align: 'right' });

    // Footer
    doc.setTextColor(150, 150, 150);
    doc.setFontSize(7);
    doc.setFont('Helvetica', 'normal');
    doc.text('Automatically generated by Tristone Construction Services', tableMargin, pageHeight - 5);

    // Save PDF
    const pdfFilename = filename || `payroll_${new Date().toISOString().split('T')[0]}.pdf`;
    doc.save(pdfFilename);

    return true;
  } catch (error) {
    console.error('Error generating PDF:', error);
    return false;
  }
};
