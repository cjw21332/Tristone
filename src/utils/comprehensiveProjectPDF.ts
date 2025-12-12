import { jsPDF } from 'jspdf';
import 'jspdf-autotable';

/**
 * Ultra-Comprehensive Project Report PDF Generator
 * Includes all project data with images, tables, and customizable report types
 */

interface ProgressEntry {
  _id: string;
  date: string;
  description: string;
  photos?: string[];
  status?: string;
}

interface ProjectData {
  _id: string;
  projectName: string;
  location: string;
  client: string;
  startDate: string;
  endDate: string;
  description: string;
  status: string;
  category?: string;
  progress_entries?: ProgressEntry[];
}

interface CostEntry {
  _id: string;
  project_name: string;
  date: string;
  type: string;
  category: string;
  quantity: number;
  unit: string;
  unit_cost: number;
  total: number;
  status: string;
  receipt_photo?: string;
  notes?: string;
}

interface PayrollEntry {
  _id: string;
  employeeName: string;
  dateAdded: string;
  rate: number;
  hoursWorked: number;
  totalPay: number;
  project?: string;
  position?: string;
}

interface InventoryItem {
  _id: string;
  item_code: string;
  item_description: string;
  category: string;
  quantity_on_hand: number;
  unit_cost: number;
  total_amount: number;
  project_name?: string;
}

interface TimeEntry {
  _id: string;
  employeeName: string;
  dateAdded: string;
  timeIn: string;
  timeOut: string;
  hoursWorked: number;
  project?: string;
  position?: string;
}

export type ReportType = 'Comprehensive' | 'Portfolio' | 'Costs' | 'Inventory' | 'Payroll';

interface ProjectReportData {
  project: ProjectData;
  costs: CostEntry[];
  payroll: PayrollEntry[];
  inventory: InventoryItem[];
  timeEntries: TimeEntry[];
  reportType?: ReportType;
  totalStats: {
    totalExpenses: number;
    totalPayroll: number;
    totalInventoryValue: number;
    totalHours: number;
    employeeCount: number;
  };
}

// Color scheme
const COLORS = {
  primary: { r: 31, g: 41, b: 55 },
  accent: { r: 250, g: 84, b: 38 },
  success: { r: 34, g: 197, b: 94 },
  warning: { r: 234, g: 179, b: 8 },
  danger: { r: 239, g: 68, b: 68 },
  info: { r: 59, g: 130, b: 246 },
  lightGray: { r: 249, g: 250, b: 251 },
  white: { r: 255, g: 255, b: 255 },
  darkText: { r: 31, g: 41, b: 55 },
  lightText: { r: 107, g: 114, b: 128 },
  borderGray: { r: 229, g: 231, b: 235 }
};

const formatCurrency = (value: number) =>
  `P${value.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',')}`;

const formatDate = (dateString: string) => {
  try {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  } catch {
    return dateString;
  }
};

const formatTime = (timeString: string) => {
  try {
    const date = new Date(timeString);
    return date.toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: true
    });
  } catch {
    return timeString;
  }
};

const calculateDuration = (startDate: string, endDate: string): string => {
  try {
    const start = new Date(startDate);
    const end = new Date(endDate);
    const diffMs = end.getTime() - start.getTime();
    const diffDays = Math.ceil(diffMs / (1000 * 60 * 60 * 24));

    if (diffDays < 0) return 'Ongoing';
    if (diffDays === 0) return '1 day';
    if (diffDays < 30) return `${diffDays} days`;
    if (diffDays < 365) {
      const months = Math.floor(diffDays / 30);
      return `${months} month${months > 1 ? 's' : ''}`;
    }
    const years = Math.floor(diffDays / 365);
    return `${years} year${years > 1 ? 's' : ''}`;
  } catch {
    return 'N/A';
  }
};

const formatShortDate = (dateString: string) => {
  try {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
  } catch {
    return dateString;
  }
};

export const generateComprehensiveProjectPDF = (
  data: ProjectReportData,
  filename?: string
) => {
  try {
    // Professional portrait orientation for all pages
    const doc = new jsPDF('p', 'mm', 'a4');
    const pageWidth = doc.internal.pageSize.getWidth();
    const pageHeight = doc.internal.pageSize.getHeight();
    const margin = 12;
    const contentWidth = pageWidth - margin * 2;
    const reportType = data.reportType || 'Comprehensive';

    let currentPage = 1;
    let yPos = margin + 35;

    // ============ HELPER FUNCTIONS ============

    const addPageHeader = () => {
      // Header background with professional gradient-like appearance
      doc.setFillColor(COLORS.primary.r, COLORS.primary.g, COLORS.primary.b);
      doc.rect(0, 0, pageWidth, 30, 'F');

      // Company name and report title
      doc.setTextColor(COLORS.white.r, COLORS.white.g, COLORS.white.b);
      doc.setFontSize(14);
      doc.setFont('Helvetica', 'bold');
      doc.text('TRISTONE CONSTRUCTION SERVICES', margin, 10);

      // Subtitle
      doc.setFontSize(9);
      doc.setFont('Helvetica', 'normal');
      doc.text('Professional Project Management & Reporting', margin, 16);

      // Top right info
      doc.setTextColor(200, 200, 200);
      doc.setFontSize(7);
      doc.text(`Generated: ${formatShortDate(new Date().toISOString())}`, pageWidth - margin - 50, 10);
      doc.text(`Report Type: ${reportType}`, pageWidth - margin - 50, 16);
      doc.text(`Page ${currentPage}`, pageWidth - margin - 20, 22);
    };

    const addPageFooter = () => {
      const footerY = pageHeight - 8;
      doc.setFontSize(6);
      doc.setTextColor(COLORS.lightText.r, COLORS.lightText.g, COLORS.lightText.b);
      doc.setFont('Helvetica', 'normal');
      doc.setLineWidth(0.5);
      doc.setDrawColor(200, 200, 200);
      doc.line(margin, footerY - 3, pageWidth - margin, footerY - 3);
      doc.text(
        `Tristone Construction Services © ${new Date().getFullYear()} | Confidential Document`,
        margin,
        footerY
      );
    };

    const addNewPage = () => {
      doc.addPage('a4', 'p');
      currentPage++;
      yPos = margin + 35;
      addPageHeader();
      addPageFooter();
    };

    const checkPageBreak = (requiredSpace: number): number => {
      if (yPos + requiredSpace > pageHeight - 12) {
        addNewPage();
        return yPos;
      }
      return yPos;
    };

    const addSectionTitle = (title: string) => {
      yPos = checkPageBreak(10);
      // Orange header bar with white text
      doc.setFillColor(COLORS.accent.r, COLORS.accent.g, COLORS.accent.b);
      doc.rect(margin, yPos, contentWidth, 7, 'F');
      doc.setTextColor(COLORS.white.r, COLORS.white.g, COLORS.white.b);
      doc.setFontSize(10);
      doc.setFont('Helvetica', 'bold');
      doc.text(title, margin + 2, yPos + 4.5);
      yPos += 10;
      return yPos;
    };

    const addSubsectionTitle = (title: string) => {
      yPos = checkPageBreak(5);
      doc.setTextColor(COLORS.accent.r, COLORS.accent.g, COLORS.accent.b);
      doc.setFontSize(8.5);
      doc.setFont('Helvetica', 'bold');
      doc.text(title, margin, yPos);
      doc.setLineWidth(0.3);
      doc.setDrawColor(COLORS.accent.r, COLORS.accent.g, COLORS.accent.b);
      doc.line(margin, yPos + 1.5, margin + 40, yPos + 1.5);
      yPos += 6;
      return yPos;
    };

    const addDetailRow = (label: string, value: string) => {
      yPos = checkPageBreak(3.5);
      doc.setFontSize(8);
      doc.setFont('Helvetica', 'bold');
      doc.setTextColor(COLORS.accent.r, COLORS.accent.g, COLORS.accent.b);
      doc.text(label + ':', margin, yPos);

      doc.setFont('Helvetica', 'normal');
      doc.setTextColor(COLORS.darkText.r, COLORS.darkText.g, COLORS.darkText.b);
      doc.text(value, margin + 50, yPos);
      yPos += 3.5;
    };

    const addTable = (
      columns: Array<{ header: string; width: number }>,
      rows: string[][],
      title?: string
    ) => {
      if (title) {
        addSubsectionTitle(title);
      }

      yPos = checkPageBreak(8);

      // Header with professional styling
      doc.setFillColor(COLORS.accent.r, COLORS.accent.g, COLORS.accent.b);
      doc.setFont('Helvetica', 'bold');
      doc.setTextColor(COLORS.white.r, COLORS.white.g, COLORS.white.b);
      doc.setFontSize(8);

      const headerHeight = 7;
      let xPos = margin;
      
      // Draw header cells
      columns.forEach((col) => {
        doc.rect(xPos, yPos, col.width, headerHeight, 'F');
        doc.setDrawColor(200, 200, 200);
        doc.setLineWidth(0.3);
        doc.rect(xPos, yPos, col.width, headerHeight);
        
        // Center align headers
        const wrappedText = doc.splitTextToSize(col.header, col.width - 1.5);
        if (wrappedText.length === 1) {
          doc.text(wrappedText[0], xPos + col.width / 2, yPos + 4, { 
            align: 'center'
          });
        } else {
          doc.text(wrappedText, xPos + 0.75, yPos + 2.5, { 
            maxWidth: col.width - 1.5,
            align: 'center'
          });
        }
        xPos += col.width;
      });

      yPos += headerHeight;

      // Draw bottom border of header
      doc.setDrawColor(180, 180, 180);
      doc.setLineWidth(0.5);
      doc.line(margin, yPos, margin + contentWidth, yPos);
      yPos += 1;

      // Rows with alternating background
      rows.forEach((row, rowIdx) => {
        yPos = checkPageBreak(6);
        
        const rowHeight = 5.5;
        
        // Alternating row colors
        if (rowIdx % 2 === 0) {
          doc.setFillColor(COLORS.lightGray.r, COLORS.lightGray.g, COLORS.lightGray.b);
        } else {
          doc.setFillColor(COLORS.white.r, COLORS.white.g, COLORS.white.b);
        }
        doc.rect(margin, yPos, contentWidth, rowHeight, 'F');

        // Draw cell borders
        doc.setDrawColor(220, 220, 220);
        doc.setLineWidth(0.2);
        xPos = margin;
        columns.forEach((col) => {
          doc.rect(xPos, yPos, col.width, rowHeight);
          xPos += col.width;
        });

        // Cell content
        doc.setFont('Helvetica', 'normal');
        doc.setTextColor(COLORS.darkText.r, COLORS.darkText.g, COLORS.darkText.b);
        doc.setFontSize(7.5);

        xPos = margin;
        row.forEach((cell, cellIdx) => {
          const colWidth = columns[cellIdx].width;
          const wrappedText = doc.splitTextToSize(cell, colWidth - 1.5);
          doc.text(wrappedText, xPos + 0.75, yPos + 1.5, { 
            maxWidth: colWidth - 1.5,
            align: 'left'
          });
          xPos += colWidth;
        });

        yPos += 5.5;
      });

      return yPos;
    };

    // ============ PAGE 1: COVER & OVERVIEW ============
    addPageHeader();
    addPageFooter();

    // Professional Title section with orange background
    yPos = 32;
    doc.setFillColor(COLORS.accent.r, COLORS.accent.g, COLORS.accent.b);
    doc.rect(margin, yPos, contentWidth, 16, 'F');

    doc.setTextColor(COLORS.white.r, COLORS.white.g, COLORS.white.b);
    doc.setFontSize(18);
    doc.setFont('Helvetica', 'bold');
    doc.text('PROJECT REPORT', margin + 2, yPos + 5.5);

    doc.setFontSize(12);
    doc.setFont('Helvetica', 'normal');
    doc.text(data.project.projectName, margin + 2, yPos + 13);
    yPos += 20;

    // Project Overview Section
    yPos = addSectionTitle('Project Information');

    addDetailRow('Project Name', data.project.projectName);
    addDetailRow('Client', data.project.client || 'N/A');
    addDetailRow('Location', data.project.location || 'N/A');
    addDetailRow('Category', data.project.category || 'N/A');
    addDetailRow('Status', data.project.status);
    addDetailRow('Start Date', formatDate(data.project.startDate));
    addDetailRow('End Date', data.project.endDate ? formatDate(data.project.endDate) : 'Ongoing');
    addDetailRow('Duration', calculateDuration(data.project.startDate, data.project.endDate));

    // Description
    yPos = checkPageBreak(8);
    addSubsectionTitle('Project Description');
    if (data.project.description) {
      doc.setFontSize(7.5);
      doc.setFont('Helvetica', 'normal');
      doc.setTextColor(COLORS.darkText.r, COLORS.darkText.g, COLORS.darkText.b);
      const splitText = doc.splitTextToSize(data.project.description, contentWidth - 2);
      doc.text(splitText, margin, yPos);
      yPos += splitText.length * 2.4 + 2;
    }

    // ============ PAGE 2: PROJECT COSTS & RECEIPTS ============
    if (yPos > pageHeight - 40) addNewPage();
    if (
      reportType !== 'Costs' &&
      reportType !== 'Inventory' &&
      reportType !== 'Payroll' &&
      data.project.progress_entries &&
      data.project.progress_entries.length > 0
    ) {
      if (yPos > pageHeight - 35) addNewPage();

      yPos = addSectionTitle('Progress Updates & Milestones');

      data.project.progress_entries.slice(0, 5).forEach((entry) => {
        yPos = checkPageBreak(8);

        // Entry header
        doc.setFillColor(COLORS.info.r, COLORS.info.g, COLORS.info.b);
        doc.rect(margin, yPos - 0.5, contentWidth, 4, 'F');
        doc.setTextColor(COLORS.white.r, COLORS.white.g, COLORS.white.b);
        doc.setFontSize(6.5);
        doc.setFont('Helvetica', 'bold');
        doc.text(formatDate(entry.date || new Date().toISOString()), margin + 1, yPos + 1.5);

        if (entry.status) {
          doc.setFont('Helvetica', 'normal');
          doc.text(`Status: ${entry.status}`, pageWidth - margin - 25, yPos + 1.5);
        }

        yPos += 4.5;

        // Entry description
        if (entry.description) {
          doc.setFontSize(6.5);
          doc.setFont('Helvetica', 'normal');
          doc.setTextColor(COLORS.darkText.r, COLORS.darkText.g, COLORS.darkText.b);
          const splitDesc = doc.splitTextToSize(entry.description, contentWidth - 2);
          doc.text(splitDesc, margin, yPos);
          yPos += splitDesc.length * 2.2 + 1;
        }
      });
    }

    // ============ PROJECT COSTS SECTION ============
    if (
      reportType !== 'Inventory' &&
      reportType !== 'Payroll' &&
      data.costs &&
      data.costs.length > 0
    ) {
      if (yPos > pageHeight - 35) addNewPage();

      yPos = addSectionTitle('Project Costs & Expenses');

      const costRows = data.costs.map((cost) => [
        formatDate(cost.date),
        cost.type || 'N/A',
        cost.category,
        `${cost.quantity}`,
        formatCurrency(cost.unit_cost),
        formatCurrency(cost.total)
      ]);

      const costColumns = [
        { header: 'Date', width: 20 },
        { header: 'Type', width: 18 },
        { header: 'Category', width: 20 },
        { header: 'Qty', width: 14 },
        { header: 'Unit Cost', width: 22 },
        { header: 'Total', width: 22 }
      ];

      yPos = addTable(costColumns, costRows);

      // Total
      yPos = checkPageBreak(5);
      doc.setFillColor(COLORS.accent.r, COLORS.accent.g, COLORS.accent.b);
      doc.rect(margin, yPos, contentWidth, 5, 'F');
      doc.setTextColor(COLORS.white.r, COLORS.white.g, COLORS.white.b);
      doc.setFontSize(8.5);
      doc.setFont('Helvetica', 'bold');
      doc.text('TOTAL EXPENSES:', margin + 2, yPos + 3);
      doc.text(
        formatCurrency(data.costs.reduce((sum, c) => sum + c.total, 0)),
        pageWidth - margin - 22,
        yPos + 3
      );
      yPos += 6;
    }

    // ============ INVENTORY SECTION ============
    if (
      reportType !== 'Costs' &&
      reportType !== 'Payroll' &&
      data.inventory &&
      data.inventory.length > 0
    ) {
      if (yPos > pageHeight - 35) addNewPage();

      yPos = addSectionTitle('Inventory & Materials');

      const inventoryRows = data.inventory.map((item) => [
        item.item_code,
        item.item_description.substring(0, 18),
        item.category,
        item.quantity_on_hand.toString(),
        formatCurrency(item.unit_cost),
        formatCurrency(item.total_amount)
      ]);

      const inventoryColumns = [
        { header: 'Code', width: 16 },
        { header: 'Description', width: 26 },
        { header: 'Category', width: 18 },
        { header: 'Qty', width: 14 },
        { header: 'Unit Cost', width: 22 },
        { header: 'Total', width: 22 }
      ];

      yPos = addTable(inventoryColumns, inventoryRows);

      // Total
      yPos = checkPageBreak(5);
      doc.setFillColor(COLORS.warning.r, COLORS.warning.g, COLORS.warning.b);
      doc.rect(margin, yPos, contentWidth, 5, 'F');
      doc.setTextColor(COLORS.white.r, COLORS.white.g, COLORS.white.b);
      doc.setFontSize(8.5);
      doc.setFont('Helvetica', 'bold');
      doc.text('TOTAL INVENTORY VALUE:', margin + 2, yPos + 3);
      doc.text(
        formatCurrency(data.inventory.reduce((sum, i) => sum + i.total_amount, 0)),
        pageWidth - margin - 22,
        yPos + 3
      );
      yPos += 6;
    }

    // ============ PAYROLL SECTION ============
    if (
      reportType !== 'Costs' &&
      reportType !== 'Inventory' &&
      data.payroll &&
      data.payroll.length > 0
    ) {
      if (yPos > pageHeight - 35) addNewPage();

      yPos = addSectionTitle('Payroll & Employee Compensation');

      const payrollRows = data.payroll.map((entry) => [
        entry.employeeName,
        entry.position || 'N/A',
        formatDate(entry.dateAdded),
        (entry.hoursWorked || 0).toFixed(2),
        formatCurrency(entry.rate || 0),
        formatCurrency(entry.totalPay || 0)
      ]);

      const payrollColumns = [
        { header: 'Employee', width: 26 },
        { header: 'Position', width: 20 },
        { header: 'Date', width: 18 },
        { header: 'Hours', width: 14 },
        { header: 'Rate/Hour', width: 20 },
        { header: 'Total Pay', width: 22 }
      ];

      yPos = addTable(payrollColumns, payrollRows);

      // Total
      yPos = checkPageBreak(5);
      doc.setFillColor(COLORS.success.r, COLORS.success.g, COLORS.success.b);
      doc.rect(margin, yPos, contentWidth, 5, 'F');
      doc.setTextColor(COLORS.white.r, COLORS.white.g, COLORS.white.b);
      doc.setFontSize(8.5);
      doc.setFont('Helvetica', 'bold');
      doc.text('TOTAL PAYROLL:', margin + 2, yPos + 3);
      doc.text(
        formatCurrency(data.payroll.reduce((sum, p) => sum + p.totalPay, 0)),
        pageWidth - margin - 22,
        yPos + 3
      );
      yPos += 6;
    }

    // ============ TIME & ATTENDANCE SECTION ============
    if (
      reportType !== 'Inventory' &&
      reportType !== 'Costs' &&
      data.timeEntries &&
      data.timeEntries.length > 0
    ) {
      if (yPos > pageHeight - 35) addNewPage();

      yPos = addSectionTitle('Time & Attendance Records');

      const timeRows = data.timeEntries.map((entry) => [
        entry.employeeName,
        entry.position || 'N/A',
        formatDate(entry.dateAdded),
        formatTime(entry.timeIn),
        formatTime(entry.timeOut),
        (entry.hoursWorked || 0).toFixed(2)
      ]);

      const timeColumns = [
        { header: 'Employee', width: 24 },
        { header: 'Position', width: 18 },
        { header: 'Date', width: 18 },
        { header: 'Time In', width: 18 },
        { header: 'Time Out', width: 18 },
        { header: 'Hours', width: 14 }
      ];

      yPos = addTable(timeColumns, timeRows);

      // Total Hours
      yPos = checkPageBreak(5);
      doc.setFillColor(COLORS.danger.r, COLORS.danger.g, COLORS.danger.b);
      doc.rect(margin, yPos, contentWidth, 5, 'F');
      doc.setTextColor(COLORS.white.r, COLORS.white.g, COLORS.white.b);
      doc.setFontSize(8.5);
      doc.setFont('Helvetica', 'bold');
      doc.text('TOTAL HOURS WORKED:', margin + 2, yPos + 3);
      doc.text(
        `${data.timeEntries.reduce((sum, t) => sum + (t.hoursWorked || 0), 0).toFixed(2)} hrs`,
        pageWidth - margin - 22,
        yPos + 3
      );
      yPos += 6;
    }

    // ============ FINAL SUMMARY PAGE ============
    if (yPos > pageHeight - 35) addNewPage();

    yPos = addSectionTitle('Financial Summary & Report');

    const expTotal = data.totalStats.totalExpenses;
    const payTotal = data.totalStats.totalPayroll;
    const invTotal = data.totalStats.totalInventoryValue;
    const gtotal = expTotal + payTotal + invTotal;

    addDetailRow('Total Project Expenses', formatCurrency(expTotal));
    addDetailRow('Total Payroll', formatCurrency(payTotal));
    addDetailRow('Total Inventory Value', formatCurrency(invTotal));
    addDetailRow('Team Size', `${data.totalStats.employeeCount} members`);
    addDetailRow('Total Hours Worked', `${data.totalStats.totalHours.toFixed(2)} hours`);

    yPos = checkPageBreak(10);
    yPos += 1;

    // Grand Total - full width highlight
    doc.setFillColor(COLORS.primary.r, COLORS.primary.g, COLORS.primary.b);
    doc.rect(margin, yPos, contentWidth, 7, 'F');
    doc.setTextColor(COLORS.white.r, COLORS.white.g, COLORS.white.b);
    doc.setFontSize(9);
    doc.setFont('Helvetica', 'bold');
    doc.text('PROJECT GRAND TOTAL', margin + 2, yPos + 3);
    doc.setFontSize(11);
    doc.text(formatCurrency(gtotal), pageWidth - margin - 25, yPos + 3.5);

    yPos += 9;

    // Report Details
    yPos = checkPageBreak(14);
    addSubsectionTitle('Report Information');

    doc.setFontSize(7);
    doc.setFont('Helvetica', 'normal');
    doc.setTextColor(COLORS.darkText.r, COLORS.darkText.g, COLORS.darkText.b);
    doc.text(`Generated: ${new Date().toLocaleString()}`, margin, yPos);
    doc.text(`Project ID: ${data.project._id}`, margin, yPos + 4);
    doc.text(`Report Type: ${reportType}`, margin, yPos + 8);
    doc.text(`Document Version: 2.0 (Ultra-Comprehensive)`, margin, yPos + 12);
    doc.text(
      `This report includes all project data including portfolio, costs, inventory, payroll, and attendance records.`,
      margin,
      yPos + 16
    );

    // Save
    const pdfFilename =
      filename ||
      `${data.project.projectName.replace(/\s+/g, '_')}_${reportType}_${new Date()
        .toISOString()
        .split('T')[0]}.pdf`;
    doc.save(pdfFilename);

    return { success: true, message: `Report generated: ${pdfFilename}` };
  } catch (error) {
    console.error('Error generating comprehensive project PDF:', error);
    throw new Error(
      `Failed to generate report: ${error instanceof Error ? error.message : 'Unknown error'}`
    );
  }
};
