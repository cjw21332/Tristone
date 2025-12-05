import { jsPDF } from 'jspdf';

interface ReportData {
  name: string;
  type: string;
  project: string;
  dateCreated: string;
  expenses: number;
  payroll: number;
  itemCount?: number;
  attendanceCount?: number;
  lowStockCount?: number;
  details?: Record<string, unknown>;
}

interface DashboardStats {
  totalProjects: number;
  totalExpenses: number;
  totalPayroll: number;
  totalEmployees: number;
  totalInventoryItems: number;
  lowStockItems: number;
  totalHoursWorked: number;
  projectsByStatus?: Record<string, number>;
  approvedExpenses: number;
  payrollEntries: number;
  timeEntries: number;
}

interface ReportExportData {
  reports: ReportData[];
  dashboardStats: DashboardStats;
  filters: {
    project: string;
    reportType: string;
    dateRange: string;
  };
}

const formatCurrency = (value: number) => 
  `P${value.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',')}`;

const formatDate = (dateString: string) => {
  const date = new Date(dateString);
  return date.toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });
};

export const generateReportsAnalyticsPDF = (data: ReportExportData, filename?: string) => {
  try {
    const doc = new jsPDF('p', 'mm', 'a4');
    const pageWidth = doc.internal.pageSize.getWidth();
    const pageHeight = doc.internal.pageSize.getHeight();
    const margin = 12;
    const contentWidth = pageWidth - margin * 2;

    let yPosition = margin;

    // ========== PAGE 1: HEADER & SUMMARY ==========
    
    // Header background
    doc.setFillColor(31, 41, 55);
    doc.rect(0, 0, pageWidth, 35, 'F');

    // Company Name
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(20);
    doc.setFont('Helvetica', 'bold');
    doc.text('TRISTONE CONSTRUCTION SERVICES', margin, 12);

    // Report Title
    doc.setFontSize(14);
    doc.setFont('Helvetica', 'bold');
    doc.text('Reports & Analytics Dashboard', margin, 22);

    // Report Info (right side)
    doc.setTextColor(200, 200, 200);
    doc.setFontSize(8);
    doc.setFont('Helvetica', 'normal');
    doc.text(`Generated: ${formatDate(new Date().toISOString())}`, pageWidth - margin - 50, 12);
    doc.text(`Report Period: ${data.filters.dateRange}`, pageWidth - margin - 50, 18);
    doc.text(`Total Reports: ${data.reports.length}`, pageWidth - margin - 50, 24);
    doc.text(`Project Filter: ${data.filters.project}`, pageWidth - margin - 50, 30);

    yPosition = 42;

    // ========== APPLIED FILTERS SECTION ==========
    doc.setTextColor(31, 41, 55);
    doc.setFontSize(10);
    doc.setFont('Helvetica', 'bold');
    doc.text('Applied Filters:', margin, yPosition);
    yPosition += 6;

    doc.setFontSize(9);
    doc.setFont('Helvetica', 'normal');
    doc.setTextColor(60, 60, 60);
    doc.text(`• Project: ${data.filters.project}`, margin + 2, yPosition);
    yPosition += 4;
    doc.text(`• Report Type: ${data.filters.reportType}`, margin + 2, yPosition);
    yPosition += 4;
    doc.text(`• Date Range: ${data.filters.dateRange}`, margin + 2, yPosition);
    yPosition += 8;

    // ========== SUMMARY STATISTICS SECTION ==========
    doc.setTextColor(31, 41, 55);
    doc.setFontSize(11);
    doc.setFont('Helvetica', 'bold');
    doc.text('Key Metrics Summary', margin, yPosition);
    yPosition += 6;

    const boxWidth = (contentWidth - 6) / 3;
    const boxHeight = 12;
    const stats = [
      { label: 'Total Projects', value: data.dashboardStats.totalProjects.toString(), color: [31, 56, 100] as [number, number, number] },
      { label: 'Total Expenses', value: formatCurrency(data.dashboardStats.totalExpenses), color: [20, 83, 45] as [number, number, number] },
      { label: 'Total Payroll', value: formatCurrency(data.dashboardStats.totalPayroll), color: [102, 51, 0] as [number, number, number] },
    ];

    let statXPos = margin;
    stats.forEach((stat) => {
      doc.setFillColor(stat.color[0], stat.color[1], stat.color[2]);
      doc.rect(statXPos, yPosition, boxWidth, boxHeight, 'F');
      
      doc.setTextColor(255, 255, 255);
      doc.setFont('Helvetica', 'bold');
      doc.setFontSize(8);
      doc.text(stat.label, statXPos + 2, yPosition + 4);
      
      doc.setFontSize(9);
      doc.text(stat.value, statXPos + 2, yPosition + 9);
      
      statXPos += boxWidth + 3;
    });

    yPosition += boxHeight + 8;

    // Additional metrics row
    const additionalStats = [
      { label: 'Employees', value: data.dashboardStats.totalEmployees.toString(), color: [102, 51, 153] as [number, number, number] },
      { label: 'Inventory Items', value: data.dashboardStats.totalInventoryItems.toString(), color: [255, 102, 0] as [number, number, number] },
      { label: 'Low Stock', value: data.dashboardStats.lowStockItems.toString(), color: [200, 50, 50] as [number, number, number] },
    ];

    statXPos = margin;
    additionalStats.forEach((stat) => {
      doc.setFillColor(stat.color[0], stat.color[1], stat.color[2]);
      doc.rect(statXPos, yPosition, boxWidth, boxHeight, 'F');
      
      doc.setTextColor(255, 255, 255);
      doc.setFont('Helvetica', 'bold');
      doc.setFontSize(8);
      doc.text(stat.label, statXPos + 2, yPosition + 4);
      
      doc.setFontSize(9);
      doc.text(stat.value, statXPos + 2, yPosition + 9);
      
      statXPos += boxWidth + 3;
    });

    yPosition += boxHeight + 10;

    // ========== DETAILED BREAKDOWN ==========
    doc.setTextColor(31, 41, 55);
    doc.setFontSize(11);
    doc.setFont('Helvetica', 'bold');
    doc.text('Detailed Breakdown', margin, yPosition);
    yPosition += 6;

    const breakdownItems = [
      { label: 'Approved Expenses', value: formatCurrency(data.dashboardStats.approvedExpenses) },
      { label: 'Payroll Entries', value: data.dashboardStats.payrollEntries.toString() },
      { label: 'Time Entries', value: data.dashboardStats.timeEntries.toString() },
      { label: 'Total Hours Worked', value: `${data.dashboardStats.totalHoursWorked} hrs` },
    ];

    doc.setTextColor(60, 60, 60);
    doc.setFontSize(9);
    doc.setFont('Helvetica', 'normal');
    breakdownItems.forEach((item) => {
      doc.text(`${item.label}:`, margin, yPosition);
      doc.setFont('Helvetica', 'bold');
      doc.setTextColor(250, 84, 38);
      doc.text(item.value, margin + 55, yPosition);
      doc.setTextColor(60, 60, 60);
      doc.setFont('Helvetica', 'normal');
      yPosition += 5;
    });

    yPosition += 5;

    // Check if we need a new page for the reports table
    if (yPosition > pageHeight - 60) {
      doc.addPage();
      yPosition = margin;
    } else {
      yPosition += 5;
    }

    // ========== PAGE 2+: REPORTS TABLE ==========
    doc.setTextColor(31, 41, 55);
    doc.setFontSize(12);
    doc.setFont('Helvetica', 'bold');
    doc.text('Generated Reports', margin, yPosition);
    yPosition += 8;

    // Table setup - Adjusted for better layout
    const tableMargin = margin;
    const tableWidth = contentWidth;
    const columns = [
      { header: 'Report Name', width: 50, align: 'left' as const },
      { header: 'Type', width: 32, align: 'left' as const },
      { header: 'Project', width: 28, align: 'left' as const },
      { header: 'Date', width: 18, align: 'left' as const },
      { header: 'Expenses', width: 22, align: 'right' as const },
      { header: 'Payroll', width: 20, align: 'right' as const },
    ];

    // Verify columns sum to tableWidth
    const totalColWidth = columns.reduce((sum, col) => sum + col.width, 0);
    const colAdjustment = tableWidth / totalColWidth;

    const adjustedColumns = columns.map(col => ({
      ...col,
      width: col.width * colAdjustment
    }));

    // Table Header
    doc.setFillColor(31, 41, 55);
    doc.setTextColor(255, 255, 255);
    doc.setFont('Helvetica', 'bold');
    doc.setFontSize(8.5);

    const headerHeight = 6;
    doc.rect(tableMargin, yPosition, tableWidth, headerHeight, 'F');

    let tableXPos = tableMargin;
    adjustedColumns.forEach(col => {
      const isRight = col.align === 'right';
      const textX = isRight ? tableXPos + col.width - 1 : tableXPos + 1;
      doc.text(col.header, textX, yPosition + 4.5, { align: col.align });
      tableXPos += col.width;
    });

    yPosition += headerHeight;

    // Table Data
    doc.setTextColor(0, 0, 0);
    doc.setFont('Helvetica', 'normal');
    doc.setFontSize(7.5);

    const rowHeight = 5;
    let pageCount = 1;

    data.reports.forEach((report, index) => {
      // Check if we need a new page
      if (yPosition + rowHeight > pageHeight - 15) {
        // Add footer
        doc.setTextColor(150, 150, 150);
        doc.setFontSize(7);
        doc.setFont('Helvetica', 'normal');
        doc.text('Tristone Construction Services | Professional Project Management', tableMargin, pageHeight - 10);
        doc.text('Email: tristoneconstructionserv@gmail.com', tableMargin, pageHeight - 7);
        doc.setTextColor(180, 180, 180);
        doc.text(`Page ${pageCount}`, pageWidth - margin - 10, pageHeight - 7, { align: 'right' });

        doc.addPage();
        pageCount++;
        yPosition = margin;

        // Redraw header on new page
        doc.setFillColor(31, 41, 55);
        doc.setTextColor(255, 255, 255);
        doc.setFont('Helvetica', 'bold');
        doc.setFontSize(8.5);
        doc.rect(tableMargin, yPosition, tableWidth, headerHeight, 'F');

        let redrawnXPos = tableMargin;
        adjustedColumns.forEach(col => {
          const isRight = col.align === 'right';
          const textX = isRight ? redrawnXPos + col.width - 1 : redrawnXPos + 1;
          doc.text(col.header, textX, yPosition + 4.5, { align: col.align });
          redrawnXPos += col.width;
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

      let cellXPos = tableMargin;
      const cellY = yPosition + 3.5;

      // Report Name
      doc.setTextColor(0, 0, 0);
      doc.setFont('Helvetica', 'normal');
      const maxNameLength = 22;
      const displayName = report.name.length > maxNameLength 
        ? report.name.substring(0, maxNameLength - 2) + '..' 
        : report.name;
      doc.text(displayName, cellXPos + 1, cellY);
      cellXPos += adjustedColumns[0].width;

      // Type
      doc.text(report.type.substring(0, 18), cellXPos + 1, cellY);
      cellXPos += adjustedColumns[1].width;

      // Project
      const maxProjectLength = 20;
      const displayProject = report.project.length > maxProjectLength 
        ? report.project.substring(0, maxProjectLength - 2) + '..' 
        : report.project;
      doc.text(displayProject, cellXPos + 1, cellY);
      cellXPos += adjustedColumns[2].width;

      // Date
      doc.text(report.dateCreated, cellXPos + adjustedColumns[3].width / 2, cellY, { align: 'center' });
      cellXPos += adjustedColumns[3].width;

      // Expenses
      doc.setFont('Helvetica', 'bold');
      doc.setTextColor(0, 102, 204);
      doc.text(formatCurrency(report.expenses), cellXPos + adjustedColumns[4].width - 1, cellY, { align: 'right' });

      // Payroll
      cellXPos += adjustedColumns[4].width;
      doc.setTextColor(0, 153, 0);
      doc.text(formatCurrency(report.payroll), cellXPos + adjustedColumns[5].width - 1, cellY, { align: 'right' });

      yPosition += rowHeight;
    });

    // Totals Row
    yPosition += 1;
    doc.setFillColor(31, 41, 55);
    doc.setTextColor(255, 255, 255);
    doc.setFont('Helvetica', 'bold');
    doc.setFontSize(8);
    doc.rect(tableMargin, yPosition, tableWidth, 6, 'F');

    let totalXPos = tableMargin;
    doc.text('TOTALS', totalXPos + 1, yPosition + 4.2);

    const totalExpenses = data.reports.reduce((sum, r) => sum + r.expenses, 0);
    const totalPayroll = data.reports.reduce((sum, r) => sum + r.payroll, 0);

    // Move to expenses column
    totalXPos = tableMargin + adjustedColumns[0].width + adjustedColumns[1].width + adjustedColumns[2].width + adjustedColumns[3].width;
    
    // Total Expenses
    doc.setTextColor(250, 165, 38);
    doc.text(formatCurrency(totalExpenses), totalXPos + adjustedColumns[4].width - 1, yPosition + 4.2, { align: 'right' });

    // Total Payroll
    totalXPos += adjustedColumns[4].width;
    doc.text(formatCurrency(totalPayroll), totalXPos + adjustedColumns[5].width - 1, yPosition + 4.2, { align: 'right' });

    // Footer
    doc.setTextColor(150, 150, 150);
    doc.setFontSize(7);
    doc.setFont('Helvetica', 'normal');
    doc.text('Tristone Construction Services | Professional Project Management', tableMargin, pageHeight - 10);
    doc.text('Email: tristoneconstructionserv@gmail.com', tableMargin, pageHeight - 7);
    doc.setTextColor(180, 180, 180);
    doc.text(`Page ${pageCount}`, pageWidth - margin - 10, pageHeight - 7, { align: 'right' });

    // Save PDF
    const pdfFilename = filename || `reports-analytics-${new Date().toISOString().split('T')[0]}.pdf`;
    doc.save(pdfFilename);

    return true;
  } catch (error) {
    console.error('Error generating PDF:', error);
    throw error;
  }
};
