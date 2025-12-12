import { jsPDF } from 'jspdf';

/**
 * Comprehensive Project Report Generator
 * Creates professional, client-ready multi-page PDF reports with all project details
 */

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
  progress_entries?: Record<string, unknown>[];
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
}

interface PayrollEntry {
  _id: string;
  employeeName: string;
  dateAdded: string;
  rate: number;
  hoursWorked: number;
  totalPay: number;
  project?: string;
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
}

interface ComprehensiveReportData {
  projects: ProjectData[];
  costs: CostEntry[];
  payroll: PayrollEntry[];
  inventory: InventoryItem[];
  timeEntries: TimeEntry[];
  filters: {
    project?: string;
    dateRange?: string;
    reportType?: string;
  };
  generatedDate: string;
  totalStats?: {
    totalExpenses: number;
    totalPayroll: number;
    totalInventoryValue: number;
    totalHours: number;
  };
}

const COLORS = {
  primary: { r: 31, g: 41, b: 55 },
  accent: { r: 250, g: 84, b: 38 },
  success: { r: 34, g: 197, b: 94 },
  warning: { r: 234, g: 179, b: 8 },
  danger: { r: 239, g: 68, b: 68 },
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
    return date.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
  } catch {
    return dateString;
  }
};

const formatTime = (timeString: string) => {
  try {
    const date = new Date(timeString);
    return date.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
  } catch {
    return timeString;
  }
};

export const generateComprehensiveReport = (data: ComprehensiveReportData, filename?: string) => {
  try {
    const doc = new jsPDF('p', 'mm', 'a4');
    const pageWidth = doc.internal.pageSize.getWidth();
    const pageHeight = doc.internal.pageSize.getHeight();
    const margin = 12;
    const contentWidth = pageWidth - margin * 2;
    let currentPage = 1;

    // HEADER AND FOOTER FUNCTIONS
    const addPageHeader = () => {
      doc.setFillColor(COLORS.primary.r, COLORS.primary.g, COLORS.primary.b);
      doc.rect(0, 0, pageWidth, 30, 'F');

      doc.setTextColor(COLORS.white.r, COLORS.white.g, COLORS.white.b);
      doc.setFontSize(14);
      doc.setFont('Helvetica', 'bold');
      doc.text('TRISTONE CONSTRUCTION SERVICES', margin, 12);

      doc.setFontSize(9);
      doc.setFont('Helvetica', 'normal');
      doc.text('Professional Project Management & Reporting', margin, 20);

      doc.setFontSize(7);
      doc.text(`Generated: ${formatDate(new Date().toISOString())} | Page ${currentPage}`, pageWidth - margin - 60, 12);
    };

    const addPageFooter = () => {
      const footerY = pageHeight - 8;
      doc.setFontSize(7);
      doc.setTextColor(COLORS.lightText.r, COLORS.lightText.g, COLORS.lightText.b);
      doc.setFont('Helvetica', 'normal');
      doc.line(margin, footerY - 3, pageWidth - margin, footerY - 3);
      doc.text(
        `Tristone Construction Services © ${new Date().getFullYear()} | Confidential Document`,
        margin,
        footerY
      );
    };

    const addNewPage = () => {
      doc.addPage();
      currentPage++;
      addPageHeader();
      addPageFooter();
    };

    const addSectionTitle = (yPos: number, title: string) => {
      doc.setFillColor(COLORS.accent.r, COLORS.accent.g, COLORS.accent.b);
      doc.rect(margin, yPos, contentWidth, 7, 'F');
      doc.setTextColor(COLORS.white.r, COLORS.white.g, COLORS.white.b);
      doc.setFontSize(10);
      doc.setFont('Helvetica', 'bold');
      doc.text(title, margin + 2, yPos + 4.5);
      return yPos + 10;
    };

    const addSubsectionTitle = (yPos: number, title: string) => {
      doc.setTextColor(COLORS.darkText.r, COLORS.darkText.g, COLORS.darkText.b);
      doc.setFontSize(9);
      doc.setFont('Helvetica', 'bold');
      doc.text(title, margin + 2, yPos);
      return yPos + 6;
    };

    const addInfoRow = (yPos: number, label: string, value: string, labelWidth = 50) => {
      doc.setFontSize(8);
      doc.setFont('Helvetica', 'bold');
      doc.setTextColor(COLORS.darkText.r, COLORS.darkText.g, COLORS.darkText.b);
      doc.text(label, margin + 2, yPos);

      doc.setFont('Helvetica', 'normal');
      doc.setTextColor(COLORS.lightText.r, COLORS.lightText.g, COLORS.lightText.b);
      doc.text(value, margin + labelWidth, yPos);
      
      return yPos + 5;
    };

    const checkPageBreak = (currentY: number, requiredSpace: number) => {
      if (currentY + requiredSpace > pageHeight - 12) {
        addNewPage();
        return 35;
      }
      return currentY;
    };

    const drawTableHeader = (yPos: number, columns: Array<{ label: string; width: number }>) => {
      const headerHeight = 8;
      const headerPadding = 2;
      
      doc.setFillColor(COLORS.accent.r, COLORS.accent.g, COLORS.accent.b);
      let xPos = margin;
      
      columns.forEach(col => {
        // Draw cell border
        doc.setDrawColor(220, 220, 220);
        doc.setLineWidth(0.3);
        doc.rect(xPos, yPos, col.width, headerHeight, 'F');
        
        // Draw text
        doc.setTextColor(COLORS.white.r, COLORS.white.g, COLORS.white.b);
        doc.setFontSize(8);
        doc.setFont('Helvetica', 'bold');
        doc.text(col.label, xPos + headerPadding, yPos + headerPadding + 2, { 
          maxWidth: col.width - (headerPadding * 2),
          align: 'left'
        });
        xPos += col.width;
      });

      // Draw bottom border line
      doc.setDrawColor(180, 180, 180);
      doc.setLineWidth(0.5);
      doc.line(margin, yPos + headerHeight, margin + contentWidth, yPos + headerHeight);

      return yPos + headerHeight;
    };

    const drawTableRow = (yPos: number, values: string[], columns: Array<{ width: number }>, isAlternate: boolean) => {
      const rowHeight = 7.5;
      const rowPadding = 1.5;
      
      // Draw background
      if (isAlternate) {
        doc.setFillColor(COLORS.lightGray.r, COLORS.lightGray.g, COLORS.lightGray.b);
      } else {
        doc.setFillColor(COLORS.white.r, COLORS.white.g, COLORS.white.b);
      }
      doc.rect(margin, yPos, contentWidth, rowHeight, 'F');

      // Draw cell borders
      doc.setDrawColor(220, 220, 220);
      doc.setLineWidth(0.2);
      let xPos = margin;
      columns.forEach((col) => {
        doc.rect(xPos, yPos, col.width, rowHeight);
        xPos += col.width;
      });

      doc.setTextColor(COLORS.darkText.r, COLORS.darkText.g, COLORS.darkText.b);
      doc.setFontSize(8);
      doc.setFont('Helvetica', 'normal');

      xPos = margin;
      values.forEach((value, idx) => {
        doc.text(value, xPos + rowPadding, yPos + rowPadding + 2, { 
          maxWidth: columns[idx].width - (rowPadding * 2),
          align: 'left'
        });
        xPos += columns[idx].width;
      });

      return yPos + rowHeight;
    };

    // PAGE 1: TITLE PAGE & EXECUTIVE SUMMARY
    addPageHeader();
    addPageFooter();

    let yPos = 35;

    // Title with filter context
    doc.setFontSize(18);
    doc.setFont('Helvetica', 'bold');
    doc.setTextColor(COLORS.accent.r, COLORS.accent.g, COLORS.accent.b);
    
    const isAllProjects = data.filters.project === 'All Projects';
    const titleText = isAllProjects ? 'COMPREHENSIVE PROJECT REPORT - ALL PROJECTS' : `COMPREHENSIVE PROJECT REPORT - ${data.filters.project.toUpperCase()}`;
    doc.text(titleText, margin, yPos);
    yPos += 15;

    // Filter Information
    yPos = addSectionTitle(yPos, 'Report Information');
    yPos = addInfoRow(yPos, 'Report Type:', data.filters.reportType);
    yPos = addInfoRow(yPos, 'Project(s):', data.filters.project);
    yPos = addInfoRow(yPos, 'Date Range:', data.filters.dateRange);
    yPos = addInfoRow(yPos, 'Generated:', new Date().toLocaleString());
    yPos += 6;

    // Single Project Overview (if not "All Projects")
    if (!isAllProjects && data.projects.length > 0) {
      const mainProject = data.projects[0];
      yPos = checkPageBreak(yPos, 20);
      yPos = addSectionTitle(yPos, 'Project Overview');

      yPos = addInfoRow(yPos, 'Project Name:', mainProject.projectName);
      yPos = addInfoRow(yPos, 'Client:', mainProject.client || 'N/A');
      yPos = addInfoRow(yPos, 'Location:', mainProject.location || 'N/A');
      yPos = addInfoRow(yPos, 'Category:', mainProject.category || 'N/A');
      yPos = addInfoRow(yPos, 'Status:', mainProject.status);
      yPos = addInfoRow(yPos, 'Start Date:', formatDate(mainProject.startDate));
      yPos = addInfoRow(yPos, 'End Date:', mainProject.endDate ? formatDate(mainProject.endDate) : 'Ongoing');
      yPos += 6;

      if (mainProject.description) {
        yPos = addSubsectionTitle(yPos, 'Description:');
        doc.setFontSize(8);
        doc.setFont('Helvetica', 'normal');
        doc.setTextColor(COLORS.lightText.r, COLORS.lightText.g, COLORS.lightText.b);
        const splitDesc = doc.splitTextToSize(mainProject.description, contentWidth - 4);
        doc.text(splitDesc, margin + 2, yPos);
        yPos += splitDesc.length * 3 + 4;
      }

      yPos += 5;
    }

    // Executive Summary Stats
    yPos = checkPageBreak(yPos, 35);
    yPos = addSectionTitle(yPos, 'Executive Summary');
    yPos += 2;

    if (data.totalStats) {
      const totalHours = data.totalStats.totalHours || 0;
      const stats = [
        { label: 'Total Expenses:', value: formatCurrency(data.totalStats.totalExpenses || 0), color: COLORS.accent },
        { label: 'Total Payroll:', value: formatCurrency(data.totalStats.totalPayroll || 0), color: COLORS.success },
        { label: 'Inventory Value:', value: formatCurrency(data.totalStats.totalInventoryValue || 0), color: COLORS.warning },
        { label: 'Total Hours:', value: `${totalHours.toFixed(2)} hrs`, color: COLORS.danger }
      ];

      const statColWidth = contentWidth / 2 - 1;
      const statRowHeight = 8;

      stats.forEach((stat, idx) => {
        const row = Math.floor(idx / 2);
        const col = idx % 2;
        const statX = margin + col * (statColWidth + 2);
        const statY = yPos + row * (statRowHeight + 2);

        doc.setDrawColor(stat.color.r, stat.color.g, stat.color.b);
        doc.setLineWidth(0.5);
        doc.rect(statX, statY, statColWidth, statRowHeight, 'S');

        doc.setTextColor(stat.color.r, stat.color.g, stat.color.b);
        doc.setFontSize(7);
        doc.setFont('Helvetica', 'bold');
        doc.text(stat.label, statX + 2, statY + 2.5);

        doc.setFontSize(8);
        doc.setFont('Helvetica', 'bold');
        doc.text(stat.value, statX + 2, statY + 6);
      });

      yPos += 22;
    }

    // PAGE 2+: PROJECT COSTS & RECEIPTS
    yPos = checkPageBreak(yPos, 15);
    if (data.costs && data.costs.length > 0) {
      const costColumns = [
        { label: 'Date', width: 22 },
        { label: 'Type', width: 24 },
        { label: 'Category', width: 28 },
        { label: 'Qty/Unit', width: 26 },
        { label: 'Unit Cost', width: 26 },
        { label: 'Total', width: 26 }
      ];

      if (isAllProjects) {
        // Group costs by project
        const costsByProject: { [key: string]: any[] } = {};
        data.costs.forEach(cost => {
          if (!costsByProject[cost.project_name]) {
            costsByProject[cost.project_name] = [];
          }
          costsByProject[cost.project_name].push(cost);
        });

        Object.entries(costsByProject).forEach(([projectName, projectCosts]) => {
          yPos = checkPageBreak(yPos, 25);
          yPos = addSectionTitle(yPos, `Project Costs & Receipts - ${projectName}`);
          yPos = drawTableHeader(yPos, costColumns);

          let costTotal = 0;
          projectCosts.forEach((cost, idx) => {
            yPos = checkPageBreak(yPos, 10);
            const values = [
              formatDate(cost.date),
              cost.type,
              cost.category,
              `${cost.quantity} ${cost.unit}`,
              formatCurrency(cost.unit_cost),
              formatCurrency(cost.total)
            ];
            yPos = drawTableRow(yPos, values, costColumns, idx % 2 === 0);
            costTotal += cost.total;
          });

          yPos += 3;
          doc.setFillColor(COLORS.accent.r, COLORS.accent.g, COLORS.accent.b);
          doc.rect(margin, yPos, contentWidth, 8, 'F');
          doc.setTextColor(COLORS.white.r, COLORS.white.g, COLORS.white.b);
          doc.setFontSize(8);
          doc.setFont('Helvetica', 'bold');
          doc.text('SUBTOTAL:', margin + 2, yPos + 5);
          doc.text(formatCurrency(costTotal), pageWidth - margin - 30, yPos + 5);
          yPos += 11;
        });
      } else {
        // Single project view
        yPos = checkPageBreak(yPos, 15);
        yPos = addSectionTitle(yPos, 'Project Costs & Receipts');
        yPos = drawTableHeader(yPos, costColumns);

        let costTotal = 0;
        const mainProject = data.projects[0];
        const filteredCosts = mainProject 
          ? data.costs.filter(c => c.project_name === mainProject.projectName)
          : data.costs;

        filteredCosts.forEach((cost, idx) => {
          yPos = checkPageBreak(yPos, 10);
          const values = [
            formatDate(cost.date),
            cost.type,
            cost.category,
            `${cost.quantity} ${cost.unit}`,
            formatCurrency(cost.unit_cost),
            formatCurrency(cost.total)
          ];
          yPos = drawTableRow(yPos, values, costColumns, idx % 2 === 0);
          costTotal += cost.total;
        });

        yPos += 3;
        doc.setFillColor(COLORS.accent.r, COLORS.accent.g, COLORS.accent.b);
        doc.rect(margin, yPos, contentWidth, 8, 'F');
        doc.setTextColor(COLORS.white.r, COLORS.white.g, COLORS.white.b);
        doc.setFontSize(8);
        doc.setFont('Helvetica', 'bold');
        doc.text('TOTAL EXPENSES:', margin + 2, yPos + 5);
        doc.text(formatCurrency(costTotal), pageWidth - margin - 30, yPos + 5);
        yPos += 11;
      }
    }

    // PAGE 3: INVENTORY & MATERIALS
    yPos = checkPageBreak(yPos, 15);
    if (data.inventory && data.inventory.length > 0) {
      const inventoryColumns = [
        { label: 'Item Code', width: 20 },
        { label: 'Description', width: 45 },
        { label: 'Category', width: 25 },
        { label: 'Qty', width: 18 },
        { label: 'Unit Cost', width: 26 },
        { label: 'Total Value', width: 26 }
      ];

      if (isAllProjects) {
        // Group inventory by project
        const inventoryByProject: { [key: string]: any[] } = {};
        data.inventory.forEach(item => {
          const projectName = item.project_name || 'Unassigned';
          if (!inventoryByProject[projectName]) {
            inventoryByProject[projectName] = [];
          }
          inventoryByProject[projectName].push(item);
        });

        Object.entries(inventoryByProject).forEach(([projectName, projectInventory]) => {
          yPos = checkPageBreak(yPos, 25);
          yPos = addSectionTitle(yPos, `Inventory & Materials - ${projectName}`);
          yPos = drawTableHeader(yPos, inventoryColumns);

          let inventoryTotal = 0;
          projectInventory.forEach((item, idx) => {
            yPos = checkPageBreak(yPos, 10);
            const values = [
              item.item_code,
              item.item_description,
              item.category,
              item.quantity_on_hand.toString(),
              formatCurrency(item.unit_cost),
              formatCurrency(item.total_amount)
            ];
            yPos = drawTableRow(yPos, values, inventoryColumns, idx % 2 === 0);
            inventoryTotal += item.total_amount;
          });

          yPos += 3;
          doc.setFillColor(COLORS.warning.r, COLORS.warning.g, COLORS.warning.b);
          doc.rect(margin, yPos, contentWidth, 8, 'F');
          doc.setTextColor(COLORS.white.r, COLORS.white.g, COLORS.white.b);
          doc.setFontSize(8);
          doc.setFont('Helvetica', 'bold');
          doc.text('SUBTOTAL:', margin + 2, yPos + 5);
          doc.text(formatCurrency(inventoryTotal), pageWidth - margin - 30, yPos + 5);
          yPos += 11;
        });
      } else {
        // Single project view
        yPos = checkPageBreak(yPos, 15);
        yPos = addSectionTitle(yPos, 'Inventory & Materials');
        yPos = drawTableHeader(yPos, inventoryColumns);

        let inventoryTotal = 0;
        const mainProject = data.projects[0];
        const filteredInventory = mainProject
          ? data.inventory.filter(i => i.project_name === mainProject.projectName)
          : data.inventory;

        filteredInventory.forEach((item, idx) => {
          yPos = checkPageBreak(yPos, 10);
          const values = [
            item.item_code,
            item.item_description,
            item.category,
            item.quantity_on_hand.toString(),
            formatCurrency(item.unit_cost),
            formatCurrency(item.total_amount)
          ];
          yPos = drawTableRow(yPos, values, inventoryColumns, idx % 2 === 0);
          inventoryTotal += item.total_amount;
        });

        yPos += 3;
        doc.setFillColor(COLORS.warning.r, COLORS.warning.g, COLORS.warning.b);
        doc.rect(margin, yPos, contentWidth, 8, 'F');
        doc.setTextColor(COLORS.white.r, COLORS.white.g, COLORS.white.b);
        doc.setFontSize(8);
        doc.setFont('Helvetica', 'bold');
        doc.text('TOTAL INVENTORY VALUE:', margin + 2, yPos + 5);
        doc.text(formatCurrency(inventoryTotal), pageWidth - margin - 30, yPos + 5);
        yPos += 11;
      }
    }

    // PAGE 4: EMPLOYEES & PAYROLL
    yPos = checkPageBreak(yPos, 15);
    if (data.payroll && data.payroll.length > 0) {
      const payrollColumns = [
        { label: 'Employee', width: 38 },
        { label: 'Date', width: 26 },
        { label: 'Rate/Hour', width: 26 },
        { label: 'Hours Worked', width: 26 },
        { label: 'Total Pay', width: 26 }
      ];

      if (isAllProjects) {
        // Group payroll by project
        const payrollByProject: { [key: string]: any[] } = {};
        data.payroll.forEach(entry => {
          const projectName = entry.project || 'Unassigned';
          if (!payrollByProject[projectName]) {
            payrollByProject[projectName] = [];
          }
          payrollByProject[projectName].push(entry);
        });

        Object.entries(payrollByProject).forEach(([projectName, projectPayroll]) => {
          yPos = checkPageBreak(yPos, 25);
          yPos = addSectionTitle(yPos, `Employees & Payroll - ${projectName}`);
          yPos = drawTableHeader(yPos, payrollColumns);

          let payrollTotal = 0;
          projectPayroll.forEach((entry, idx) => {
            yPos = checkPageBreak(yPos, 10);
            const values = [
              entry.employeeName,
              formatDate(entry.dateAdded),
              formatCurrency(entry.rate || 0),
              (entry.hoursWorked || 0).toFixed(2),
              formatCurrency(entry.totalPay || 0)
            ];
            yPos = drawTableRow(yPos, values, payrollColumns, idx % 2 === 0);
            payrollTotal += entry.totalPay;
          });

          yPos += 3;
          doc.setFillColor(COLORS.success.r, COLORS.success.g, COLORS.success.b);
          doc.rect(margin, yPos, contentWidth, 8, 'F');
          doc.setTextColor(COLORS.white.r, COLORS.white.g, COLORS.white.b);
          doc.setFontSize(8);
          doc.setFont('Helvetica', 'bold');
          doc.text('SUBTOTAL:', margin + 2, yPos + 5);
          doc.text(formatCurrency(payrollTotal), pageWidth - margin - 30, yPos + 5);
          yPos += 11;
        });
      } else {
        // Single project view
        yPos = checkPageBreak(yPos, 15);
        yPos = addSectionTitle(yPos, 'Employees & Payroll');
        yPos = drawTableHeader(yPos, payrollColumns);

        let payrollTotal = 0;
        const mainProject = data.projects[0];
        const filteredPayroll = mainProject
          ? data.payroll.filter(p => p.project === mainProject.projectName)
          : data.payroll;

        filteredPayroll.forEach((entry, idx) => {
          yPos = checkPageBreak(yPos, 10);
          const values = [
            entry.employeeName,
            formatDate(entry.dateAdded),
            formatCurrency(entry.rate || 0),
            (entry.hoursWorked || 0).toFixed(2),
            formatCurrency(entry.totalPay || 0)
          ];
          yPos = drawTableRow(yPos, values, payrollColumns, idx % 2 === 0);
          payrollTotal += entry.totalPay;
        });

        yPos += 3;
        doc.setFillColor(COLORS.success.r, COLORS.success.g, COLORS.success.b);
        doc.rect(margin, yPos, contentWidth, 8, 'F');
        doc.setTextColor(COLORS.white.r, COLORS.white.g, COLORS.white.b);
        doc.setFontSize(8);
        doc.setFont('Helvetica', 'bold');
        doc.text('TOTAL PAYROLL:', margin + 2, yPos + 5);
        doc.text(formatCurrency(payrollTotal), pageWidth - margin - 30, yPos + 5);
        yPos += 11;
      }
    }

    // PAGE 5: TIME & ATTENDANCE
    yPos = checkPageBreak(yPos, 15);
    if (data.timeEntries && data.timeEntries.length > 0) {
      const timeColumns = [
        { label: 'Employee', width: 32 },
        { label: 'Date', width: 26 },
        { label: 'Time In', width: 24 },
        { label: 'Time Out', width: 24 },
        { label: 'Hours', width: 26 }
      ];

      if (isAllProjects) {
        // Group time entries by project
        const timeByProject: { [key: string]: any[] } = {};
        data.timeEntries.forEach(entry => {
          const projectName = entry.project || 'Unassigned';
          if (!timeByProject[projectName]) {
            timeByProject[projectName] = [];
          }
          timeByProject[projectName].push(entry);
        });

        Object.entries(timeByProject).forEach(([projectName, projectTime]) => {
          yPos = checkPageBreak(yPos, 25);
          yPos = addSectionTitle(yPos, `Time & Attendance - ${projectName}`);
          yPos = drawTableHeader(yPos, timeColumns);

          let totalHours = 0;
          projectTime.forEach((entry, idx) => {
            yPos = checkPageBreak(yPos, 10);
            const hours = entry.hoursWorked || 0;
            const values = [
              entry.employeeName,
              formatDate(entry.dateAdded),
              formatTime(entry.timeIn),
              formatTime(entry.timeOut),
              `${(hours || 0).toFixed(2)}`
            ];
            yPos = drawTableRow(yPos, values, timeColumns, idx % 2 === 0);
            totalHours += hours;
          });

          yPos += 3;
          doc.setFillColor(COLORS.danger.r, COLORS.danger.g, COLORS.danger.b);
          doc.rect(margin, yPos, contentWidth, 8, 'F');
          doc.setTextColor(COLORS.white.r, COLORS.white.g, COLORS.white.b);
          doc.setFontSize(8);
          doc.setFont('Helvetica', 'bold');
          doc.text('SUBTOTAL:', margin + 2, yPos + 5);
          doc.text(`${totalHours.toFixed(2)} hours`, pageWidth - margin - 30, yPos + 5);
          yPos += 11;
        });
      } else {
        // Single project view
        yPos = checkPageBreak(yPos, 15);
        yPos = addSectionTitle(yPos, 'Time & Attendance');
        yPos = drawTableHeader(yPos, timeColumns);

        let totalHours = 0;
        const mainProject = data.projects[0];
        const filteredTimeEntries = mainProject
          ? data.timeEntries.filter(t => t.project === mainProject.projectName)
          : data.timeEntries;

        filteredTimeEntries.forEach((entry, idx) => {
          yPos = checkPageBreak(yPos, 10);
          const hours = entry.hoursWorked || 0;
          const values = [
            entry.employeeName,
            formatDate(entry.dateAdded),
            formatTime(entry.timeIn),
            formatTime(entry.timeOut),
            `${(hours || 0).toFixed(2)}`
          ];
          yPos = drawTableRow(yPos, values, timeColumns, idx % 2 === 0);
          totalHours += hours;
        });

        yPos += 3;
        doc.setFillColor(COLORS.danger.r, COLORS.danger.g, COLORS.danger.b);
        doc.rect(margin, yPos, contentWidth, 8, 'F');
        doc.setTextColor(COLORS.white.r, COLORS.white.g, COLORS.white.b);
        doc.setFontSize(8);
        doc.setFont('Helvetica', 'bold');
        doc.text('TOTAL HOURS WORKED:', margin + 2, yPos + 5);
        doc.text(`${totalHours.toFixed(2)} hours`, pageWidth - margin - 30, yPos + 5);
        yPos += 11;
      }
    }

    // FINAL SUMMARY PAGE
    yPos = checkPageBreak(yPos, 40);
    yPos = addSectionTitle(yPos, 'Final Summary & Totals');

    // Summary Box with all totals
    yPos += 5;
    doc.setFontSize(9);
    doc.setFont('Helvetica', 'normal');
    
    yPos = addInfoRow(yPos, 'Total Project Expenses:', data.totalStats ? formatCurrency(data.totalStats.totalExpenses || 0) : 'P0.00', 55);
    yPos = addInfoRow(yPos, 'Total Payroll:', data.totalStats ? formatCurrency(data.totalStats.totalPayroll || 0) : 'P0.00', 55);
    yPos = addInfoRow(yPos, 'Total Inventory Value:', data.totalStats ? formatCurrency(data.totalStats.totalInventoryValue || 0) : 'P0.00', 55);
    yPos = addInfoRow(yPos, 'Total Hours Worked:', data.totalStats ? `${(data.totalStats.totalHours || 0).toFixed(2)} hours` : '0 hours', 55);

    yPos += 8;
    
    // Grand Total Box
    doc.setFillColor(COLORS.primary.r, COLORS.primary.g, COLORS.primary.b);
    doc.rect(margin, yPos, contentWidth, 10, 'F');
    doc.setTextColor(COLORS.white.r, COLORS.white.g, COLORS.white.b);
    doc.setFontSize(10);
    doc.setFont('Helvetica', 'bold');

    if (data.totalStats) {
      const grandTotal = (data.totalStats.totalExpenses || 0) + (data.totalStats.totalPayroll || 0) + (data.totalStats.totalInventoryValue || 0);
      doc.text('GRAND TOTAL:', margin + 2, yPos + 6.5);
      doc.text(formatCurrency(grandTotal), pageWidth - margin - 30, yPos + 6.5);
    }

    yPos += 15;
    
    // Report Metadata
    doc.setFontSize(8);
    doc.setFont('Helvetica', 'normal');
    doc.setTextColor(COLORS.lightText.r, COLORS.lightText.g, COLORS.lightText.b);
    doc.text(`Report Generated: ${new Date().toLocaleString()}`, margin, yPos);
    doc.text(`Report Type: ${data.filters.reportType || 'Comprehensive'}`, margin, yPos + 5);
    doc.text(`Period: ${data.filters.dateRange || 'All Time'}`, margin, yPos + 10);
    doc.text(`Project(s): ${data.filters.project}`, margin, yPos + 15);

    // Save PDF
    const projectName = data.projects.length > 0 ? data.projects[0].projectName : 'All';
    const pdfFilename = filename || `Comprehensive-Report-${projectName.replace(/\s+/g, '_')}-${new Date().toISOString().split('T')[0]}.pdf`;
    doc.save(pdfFilename);

    return { success: true, message: `Report generated: ${pdfFilename}` };
  } catch (error) {
    console.error('Error generating comprehensive report:', error);
    throw new Error(`Failed to generate report: ${error instanceof Error ? error.message : 'Unknown error'}`);
  }
};
