import * as XLSX from 'xlsx';

interface CostEntry {
  _id: string;
  projectName: string;
  date: string;
  type: string;
  category: string;
  quantityHours: string;
  amount: number;
  status: 'Approved' | 'Pending' | 'Rejected';
}

interface ProjectCostsExcelData {
  entries: CostEntry[];
  filters: {
    project: string;
    dateRange: string;
    category: string;
  };
  totalExpenses: number;
  generatedDate: string;
}

const formatDate = (dateString: string) => {
  try {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
  } catch {
    return dateString;
  }
};

const headerStyle = {
  fill: { fgColor: { rgb: 'FFFA5426' } },
  font: { bold: true, color: { rgb: 'FFFFFFFF' }, size: 11 },
  alignment: { horizontal: 'center', vertical: 'center' },
  border: {
    top: { style: 'thin', color: { rgb: 'FF000000' } },
    bottom: { style: 'thin', color: { rgb: 'FF000000' } },
    left: { style: 'thin', color: { rgb: 'FF000000' } },
    right: { style: 'thin', color: { rgb: 'FF000000' } }
  }
};

const cellStyle = {
  border: {
    top: { style: 'thin', color: { rgb: 'FFE5E7EB' } },
    bottom: { style: 'thin', color: { rgb: 'FFE5E7EB' } },
    left: { style: 'thin', color: { rgb: 'FFE5E7EB' } },
    right: { style: 'thin', color: { rgb: 'FFE5E7EB' } }
  },
  alignment: { vertical: 'center', wrapText: true }
};

const alternateRowStyle = {
  fill: { fgColor: { rgb: 'FFF9FAFB' } },
  border: cellStyle.border,
  alignment: cellStyle.alignment
};

export const generateProjectCostsExcel = (data: ProjectCostsExcelData, filename?: string) => {
  try {
    // Create workbook
    const workbook = XLSX.utils.book_new();

    // ============ SHEET 1: MAIN REPORT ============
    const mainData: (string | number)[][] = [
      ['TRISTONE CONSTRUCTION SERVICES'],
      ['PROJECT COSTS & RECEIPTS REPORT'],
      [''],
      ['REPORT FILTERS'],
      ['Project:', data.filters.project, '', 'Period:', data.filters.dateRange],
      ['Category:', data.filters.category, '', 'Generated:', formatDate(new Date().toISOString())],
      [''],
      ['SUMMARY'],
      ['Total Entries:', data.entries.length, '', 'Total Amount:', data.totalExpenses],
      [''],
      ['Project', 'Date', 'Type', 'Category', 'Qty/Hours', 'Amount', 'Status'],
      ...data.entries.map(entry => [
        entry.projectName,
        formatDate(entry.date),
        entry.type,
        entry.category,
        entry.quantityHours,
        entry.amount,
        entry.status
      ])
    ];

    const mainSheet = XLSX.utils.aoa_to_sheet(mainData);
    mainSheet['!cols'] = [
      { wch: 25 },
      { wch: 15 },
      { wch: 15 },
      { wch: 25 },
      { wch: 12 },
      { wch: 15 },
      { wch: 12 }
    ];

    // Style title rows
    mainSheet['A1'].s = {
      font: { bold: true, size: 14, color: { rgb: 'FF1F2937' } },
      alignment: { horizontal: 'left', vertical: 'center' }
    };
    mainSheet['A2'].s = {
      font: { bold: true, size: 12, color: { rgb: 'FFFA5426' } },
      alignment: { horizontal: 'left', vertical: 'center' }
    };

    // Style filter section
    mainSheet['A4'].s = {
      font: { bold: true, size: 10, color: { rgb: 'FFFFFFFF' } },
      fill: { fgColor: { rgb: 'FFFA5426' } },
      alignment: { horizontal: 'left', vertical: 'center' }
    };

    // Style summary section
    mainSheet['A8'].s = {
      font: { bold: true, size: 10, color: { rgb: 'FFFFFFFF' } },
      fill: { fgColor: { rgb: 'FFFA5426' } },
      alignment: { horizontal: 'left', vertical: 'center' }
    };

    // Style header row (row 11)
    const headerRow = 11;
    for (let col = 0; col < 7; col++) {
      const cellAddress = XLSX.utils.encode_col(col) + headerRow;
      if (mainSheet[cellAddress]) {
        mainSheet[cellAddress].s = headerStyle;
      }
    }

    // Style data rows with alternating colors
    const dataStartRow = 12;
    for (let row = dataStartRow; row < dataStartRow + data.entries.length; row++) {
      for (let col = 0; col < 7; col++) {
        const cellAddress = XLSX.utils.encode_col(col) + row;
        if (mainSheet[cellAddress]) {
          const isAlternate = (row - dataStartRow) % 2 === 1;
          let cellStyle_: { [key: string]: unknown } = isAlternate ? alternateRowStyle : cellStyle;
          // Apply currency format to Amount column (col 5)
          if (col === 5) {
            cellStyle_ = {
              ...cellStyle_,
              numFmt: '"P"#,##0.00'
            };
          }
          mainSheet[cellAddress].s = cellStyle_;
        }
      }
    }

    XLSX.utils.book_append_sheet(workbook, mainSheet, 'Project Costs');

    // ============ SHEET 2: STATUS BREAKDOWN ============
    const statusGroups: { [key: string]: number } = {};
    const statusCounts: { [key: string]: number } = {};
    data.entries.forEach(entry => {
      if (!statusGroups[entry.status]) {
        statusGroups[entry.status] = 0;
        statusCounts[entry.status] = 0;
      }
      statusGroups[entry.status] += entry.amount;
      statusCounts[entry.status] += 1;
    });

    const statusData: (string | number)[][] = [
      ['TRISTONE CONSTRUCTION SERVICES'],
      ['PROJECT COSTS - STATUS BREAKDOWN'],
      [''],
      ['Status', 'Count', 'Total Amount', 'Average Amount'],
      ...Object.entries(statusGroups).map(([status, amount]) => [
        status,
        statusCounts[status],
        amount,
        amount / statusCounts[status]
      ])
    ];

    const statusSheet = XLSX.utils.aoa_to_sheet(statusData);
    statusSheet['!cols'] = [
      { wch: 15 },
      { wch: 12 },
      { wch: 15 },
      { wch: 15 }
    ];

    // Style status sheet
    statusSheet['A1'].s = {
      font: { bold: true, size: 14, color: { rgb: 'FF1F2937' } },
      alignment: { horizontal: 'left', vertical: 'center' }
    };
    statusSheet['A2'].s = {
      font: { bold: true, size: 12, color: { rgb: 'FFFA5426' } },
      alignment: { horizontal: 'left', vertical: 'center' }
    };

    // Style status header row
    for (let col = 0; col < 4; col++) {
      const cellAddress = XLSX.utils.encode_col(col) + '4';
      if (statusSheet[cellAddress]) {
        statusSheet[cellAddress].s = headerStyle;
      }
    }

    // Style status data rows
    for (let row = 5; row < 5 + Object.keys(statusGroups).length; row++) {
      for (let col = 0; col < 4; col++) {
        const cellAddress = XLSX.utils.encode_col(col) + row;
        if (statusSheet[cellAddress]) {
          const isAlternate = (row - 5) % 2 === 1;
          let cellStyle_: { [key: string]: unknown } = isAlternate ? alternateRowStyle : cellStyle;
          // Apply currency format to Total Amount (col 2) and Average Amount (col 3)
          if (col === 2 || col === 3) {
            cellStyle_ = {
              ...cellStyle_,
              numFmt: '"P"#,##0.00'
            };
          }
          statusSheet[cellAddress].s = cellStyle_;
        }
      }
    }

    XLSX.utils.book_append_sheet(workbook, statusSheet, 'Status Breakdown');

    // ============ SHEET 3: CATEGORY BREAKDOWN ============
    const categoryGroups: { [key: string]: number } = {};
    const categoryCounts: { [key: string]: number } = {};
    data.entries.forEach(entry => {
      if (!categoryGroups[entry.category]) {
        categoryGroups[entry.category] = 0;
        categoryCounts[entry.category] = 0;
      }
      categoryGroups[entry.category] += entry.amount;
      categoryCounts[entry.category] += 1;
    });

    const categoryData: (string | number)[][] = [
      ['TRISTONE CONSTRUCTION SERVICES'],
      ['PROJECT COSTS - CATEGORY BREAKDOWN'],
      [''],
      ['Category', 'Count', 'Total Amount', 'Average Amount'],
      ...Object.entries(categoryGroups).map(([category, amount]) => [
        category,
        categoryCounts[category],
        amount,
        amount / categoryCounts[category]
      ])
    ];

    const categorySheet = XLSX.utils.aoa_to_sheet(categoryData);
    categorySheet['!cols'] = [
      { wch: 25 },
      { wch: 12 },
      { wch: 15 },
      { wch: 15 }
    ];

    // Style category sheet
    categorySheet['A1'].s = {
      font: { bold: true, size: 14, color: { rgb: 'FF1F2937' } },
      alignment: { horizontal: 'left', vertical: 'center' }
    };
    categorySheet['A2'].s = {
      font: { bold: true, size: 12, color: { rgb: 'FFFA5426' } },
      alignment: { horizontal: 'left', vertical: 'center' }
    };

    // Style category header row
    for (let col = 0; col < 4; col++) {
      const cellAddress = XLSX.utils.encode_col(col) + '4';
      if (categorySheet[cellAddress]) {
        categorySheet[cellAddress].s = headerStyle;
      }
    }

    // Style category data rows
    for (let row = 5; row < 5 + Object.keys(categoryGroups).length; row++) {
      for (let col = 0; col < 4; col++) {
        const cellAddress = XLSX.utils.encode_col(col) + row;
        if (categorySheet[cellAddress]) {
          const isAlternate = (row - 5) % 2 === 1;
          let cellStyle_: { [key: string]: unknown } = isAlternate ? alternateRowStyle : cellStyle;
          // Apply currency format to Total Amount (col 2) and Average Amount (col 3)
          if (col === 2 || col === 3) {
            cellStyle_ = {
              ...cellStyle_,
              numFmt: '"P"#,##0.00'
            };
          }
          categorySheet[cellAddress].s = cellStyle_;
        }
      }
    }

    XLSX.utils.book_append_sheet(workbook, categorySheet, 'Category Breakdown');

    // Save workbook
    const excelFilename = filename || `Project_Costs_Report_${new Date().getTime()}.xlsx`;
    XLSX.writeFile(workbook, excelFilename);

    return true;
  } catch (error) {
    console.error('Error generating Excel:', error);
    throw error;
  }
};
