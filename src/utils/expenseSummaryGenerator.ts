import { jsPDF } from 'jspdf';
import * as XLSX from 'xlsx';

interface ExpenseCategory {
  category: string;
  totalCost: number;
}

interface ExpenseSummaryData {
  expenses: ExpenseCategory[];
  subtotal: number;
  generatedDate: string;
}

const formatCurrency = (value: number) => 
  `P${value.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',')}`;

const formatDate = (dateString: string) => {
  const date = new Date(dateString);
  return date.toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });
};

export const generateExpenseSummaryPDF = (data: ExpenseSummaryData, filename?: string) => {
  try {
    const doc = new jsPDF('p', 'mm', 'a4');
    const pageWidth = doc.internal.pageSize.getWidth();
    const pageHeight = doc.internal.pageSize.getHeight();
    const margin = 15;
    const contentWidth = pageWidth - 2 * margin;

    let yPosition = margin;

    // ========== HEADER ==========
    doc.setFillColor(31, 41, 55);
    doc.rect(0, 0, pageWidth, 35, 'F');

    doc.setTextColor(255, 255, 255);
    doc.setFontSize(20);
    doc.setFont('Helvetica', 'bold');
    doc.text('TRISTONE CONSTRUCTION SERVICES', margin, 12);

    doc.setFontSize(14);
    doc.setFont('Helvetica', 'bold');
    doc.text('Automated Expense Summary Report', margin, 22);

    doc.setTextColor(200, 200, 200);
    doc.setFontSize(8);
    doc.setFont('Helvetica', 'normal');
    doc.text(`Generated: ${formatDate(data.generatedDate)}`, pageWidth - margin - 50, 12);
    doc.text('Report Type: Expense Summary', pageWidth - margin - 50, 18);
    doc.text(`Total Categories: ${data.expenses.length}`, pageWidth - margin - 50, 24);
    doc.text('Status: Complete', pageWidth - margin - 50, 30);

    yPosition = 42;

    // ========== REPORT INFORMATION ==========
    doc.setTextColor(31, 41, 55);
    doc.setFontSize(10);
    doc.setFont('Helvetica', 'bold');
    doc.text('Report Information:', margin, yPosition);
    yPosition += 5;

    doc.setTextColor(60, 60, 60);
    doc.setFontSize(9);
    doc.setFont('Helvetica', 'normal');
    doc.text(`• Report Generated: ${formatDate(data.generatedDate)}`, margin + 2, yPosition);
    yPosition += 4;
    doc.text(`• Total Categories: ${data.expenses.length}`, margin + 2, yPosition);
    yPosition += 4;
    doc.text(`• Total Amount: ${formatCurrency(data.subtotal)}`, margin + 2, yPosition);
    yPosition += 4;
    doc.text(`• Document Type: Expense Summary Report`, margin + 2, yPosition);
    yPosition += 8;

    // ========== SUMMARY STATISTICS BOX ==========
    const boxWidth = contentWidth;
    const boxHeight = 15;
    
    doc.setFillColor(250, 84, 38);
    doc.rect(margin, yPosition, boxWidth, boxHeight, 'F');

    doc.setTextColor(255, 255, 255);
    doc.setFont('Helvetica', 'bold');
    doc.setFontSize(11);
    doc.text('TOTAL EXPENSES SUMMARY', margin + 5, yPosition + 5);

    doc.setFontSize(14);
    doc.setFont('Helvetica', 'bold');
    doc.text(formatCurrency(data.subtotal), pageWidth - margin - 5, yPosition + 5, { align: 'right' });

    yPosition += boxHeight + 8;

    // ========== EXPENSE BREAKDOWN TABLE ==========
    doc.setTextColor(31, 41, 55);
    doc.setFontSize(11);
    doc.setFont('Helvetica', 'bold');
    doc.text('Expense Breakdown by Category', margin, yPosition);
    yPosition += 6;

    // Table headers
    const tableMargin = margin;
    const tableWidth = contentWidth;
    const colWidths = {
      category: tableWidth * 0.6,
      amount: tableWidth * 0.4
    };

    const headerHeight = 7;
    const rowHeight = 6;

    // Header background
    doc.setFillColor(31, 41, 55);
    doc.rect(tableMargin, yPosition, tableWidth, headerHeight, 'F');

    // Header text
    doc.setTextColor(255, 255, 255);
    doc.setFont('Helvetica', 'bold');
    doc.setFontSize(9);
    doc.text('Category', tableMargin + 2, yPosition + 4.5);
    doc.text('Amount', tableMargin + colWidths.category + 2, yPosition + 4.5);

    yPosition += headerHeight;

    // Data rows
    let alternateRow = false;
    data.expenses.forEach((expense) => {
      // Alternating row background
      if (alternateRow) {
        doc.setFillColor(245, 245, 245);
        doc.rect(tableMargin, yPosition, tableWidth, rowHeight, 'F');
      }

      // Row border
      doc.setDrawColor(200, 200, 200);
      doc.setLineWidth(0.3);
      doc.rect(tableMargin, yPosition, tableWidth, rowHeight);

      // Text
      doc.setTextColor(60, 60, 60);
      doc.setFont('Helvetica', 'normal');
      doc.setFontSize(8);

      // Category name
      const categoryText = expense.category.length > 40 
        ? expense.category.substring(0, 37) + '...' 
        : expense.category;
      doc.text(categoryText, tableMargin + 2, yPosition + 4);

      // Amount
      doc.setFont('Helvetica', 'bold');
      doc.setTextColor(250, 84, 38);
      doc.text(formatCurrency(expense.totalCost), tableMargin + colWidths.category + 2, yPosition + 4);

      yPosition += rowHeight;
      alternateRow = !alternateRow;

      // Check if we need a new page
      if (yPosition > pageHeight - 25) {
        doc.addPage();
        yPosition = margin;

        // Reprint header on new page
        doc.setFillColor(31, 41, 55);
        doc.rect(tableMargin, yPosition, tableWidth, headerHeight, 'F');

        doc.setTextColor(255, 255, 255);
        doc.setFont('Helvetica', 'bold');
        doc.setFontSize(9);
        doc.text('Category', tableMargin + 2, yPosition + 4.5);
        doc.text('Amount', tableMargin + colWidths.category + 2, yPosition + 4.5);

        yPosition += headerHeight;
      }
    });

    // Total row
    const totalRowY = yPosition + 2;
    doc.setFillColor(31, 41, 55);
    doc.rect(tableMargin, totalRowY, tableWidth, 7, 'F');

    doc.setTextColor(255, 255, 255);
    doc.setFont('Helvetica', 'bold');
    doc.setFontSize(9);
    doc.text('TOTAL', tableMargin + 2, totalRowY + 4.5);
    doc.text(formatCurrency(data.subtotal), tableMargin + colWidths.category + 2, totalRowY + 4.5);

    // Footer
    const footerY = pageHeight - 10;
    doc.setTextColor(150, 150, 150);
    doc.setFontSize(7);
    doc.setFont('Helvetica', 'normal');
    doc.text('Tristone Construction Services | Professional Project Management', margin, footerY);
    doc.text('Email: tristoneconstructionserv@gmail.com', margin, footerY + 3);
    doc.text(`Generated on ${formatDate(data.generatedDate)}`, pageWidth - margin - 40, footerY + 3);

    // Save PDF
    const pdfFilename = filename || `expense-summary-${new Date().toISOString().split('T')[0]}.pdf`;
    doc.save(pdfFilename);

    return true;
  } catch (error) {
    console.error('Error generating PDF:', error);
    throw error;
  }
};

export const generateExpenseSummaryExcel = (data: ExpenseSummaryData, filename?: string) => {
  try {
    const workbook = XLSX.utils.book_new();

    // ============ SHEET 1: MAIN REPORT ============
    const mainData: (string | number)[][] = [
      ['TRISTONE CONSTRUCTION SERVICES'],
      ['AUTOMATED EXPENSE SUMMARY REPORT'],
      [''],
      ['REPORT INFORMATION'],
      ['Generated Date:', formatDate(data.generatedDate)],
      ['Total Categories:', data.expenses.length],
      ['Total Amount:', data.subtotal],
      [''],
      ['EXPENSE BREAKDOWN'],
      ['Category', 'Amount'],
      ...data.expenses.map(expense => [
        expense.category,
        expense.totalCost
      ]),
      [''],
      ['TOTAL', data.subtotal]
    ];

    const mainSheet = XLSX.utils.aoa_to_sheet(mainData);

    // Set column widths
    mainSheet['!cols'] = [
      { wch: 35 },
      { wch: 20 }
    ];

    // Apply styling
    const headerRowStyle = {
      font: { bold: true, size: 14, color: { rgb: 'FFFFFFFF' } },
      fill: { fgColor: { rgb: 'FF1F2937' } },
      alignment: { horizontal: 'left', vertical: 'center' },
      border: {
        top: { style: 'thin' },
        bottom: { style: 'thin' },
        left: { style: 'thin' },
        right: { style: 'thin' }
      }
    };

    const titleRowStyle = {
      font: { bold: true, size: 12, color: { rgb: 'FF1F2937' } },
      alignment: { horizontal: 'left' },
      border: { bottom: { style: 'thin', color: { rgb: 'FFCCCCCC' } } }
    };

    const sectionHeaderStyle = {
      font: { bold: true, size: 11, color: { rgb: 'FF1F2937' } },
      fill: { fgColor: { rgb: 'FFFA5426' } },
      alignment: { horizontal: 'center', vertical: 'center' },
      border: {
        top: { style: 'thin' },
        bottom: { style: 'thin' },
        left: { style: 'thin' },
        right: { style: 'thin' }
      }
    };

    const cellStyle = {
      border: {
        top: { style: 'thin', color: { rgb: 'FFCCCCCC' } },
        bottom: { style: 'thin', color: { rgb: 'FFCCCCCC' } },
        left: { style: 'thin', color: { rgb: 'FFCCCCCC' } },
        right: { style: 'thin', color: { rgb: 'FFCCCCCC' } }
      },
      alignment: { horizontal: 'left', vertical: 'center' }
    };

    const currencyCellStyle = {
      ...cellStyle,
      alignment: { horizontal: 'right', vertical: 'center' },
      numFmt: '"P"#,##0.00'
    };

    const totalRowStyle = {
      font: { bold: true, color: { rgb: 'FFFFFFFF' } },
      fill: { fgColor: { rgb: 'FF1F2937' } },
      alignment: { horizontal: 'right', vertical: 'center' },
      border: {
        top: { style: 'thin' },
        bottom: { style: 'thin' },
        left: { style: 'thin' },
        right: { style: 'thin' }
      }
    };

    // Apply styling to cells
    for (let row = 0; row < mainData.length; row++) {
      for (let col = 0; col < mainData[row].length; col++) {
        const cellRef = XLSX.utils.encode_cell({ r: row, c: col });
        if (!mainSheet[cellRef]) continue;

        if (row === 0) {
          mainSheet[cellRef].s = headerRowStyle;
        } else if (row === 1) {
          mainSheet[cellRef].s = titleRowStyle;
        } else if (row === 3 || row === 8) {
          mainSheet[cellRef].s = sectionHeaderStyle;
        } else if (row === mainData.length - 1) {
          mainSheet[cellRef].s = {
            ...totalRowStyle,
            numFmt: col === 1 ? '"P"#,##0.00' : undefined
          };
        } else if (row >= 9 && row < mainData.length - 2) {
          if (col === 1) {
            mainSheet[cellRef].s = currencyCellStyle;
          } else {
            mainSheet[cellRef].s = cellStyle;
          }
        } else if ((row === 6 || row === 4 || row === 5) && col === 1) {
          mainSheet[cellRef].s = currencyCellStyle;
        } else {
          mainSheet[cellRef].s = cellStyle;
        }
      }
    }

    XLSX.utils.book_append_sheet(workbook, mainSheet, 'Expense Summary');

    // ============ SHEET 2: DETAILS TABLE ==========
    const detailsData: (string | number)[][] = [
      ['EXPENSE DETAILS TABLE'],
      [''],
      ['Category', 'Amount', 'Percentage of Total'],
      ...data.expenses.map(expense => [
        expense.category,
        expense.totalCost,
        expense.totalCost > 0 ? (expense.totalCost / data.subtotal) * 100 : 0
      ]),
      [''],
      ['SUMMARY STATISTICS'],
      ['Total Expenses:', data.subtotal],
      ['Number of Categories:', data.expenses.length],
      ['Average per Category:', data.expenses.length > 0 ? data.subtotal / data.expenses.length : 0]
    ];

    const detailsSheet = XLSX.utils.aoa_to_sheet(detailsData);
    detailsSheet['!cols'] = [
      { wch: 35 },
      { wch: 15 },
      { wch: 20 }
    ];

    // Apply styling to details sheet
    for (let row = 0; row < detailsData.length; row++) {
      for (let col = 0; col < detailsData[row].length; col++) {
        const cellRef = XLSX.utils.encode_cell({ r: row, c: col });
        if (!detailsSheet[cellRef]) continue;

        if (row === 0) {
          detailsSheet[cellRef].s = titleRowStyle;
        } else if (row === 2) {
          detailsSheet[cellRef].s = sectionHeaderStyle;
        } else if (row >= 3 && row < detailsData.length - 4) {
          if (col === 1) {
            detailsSheet[cellRef].s = currencyCellStyle;
          } else if (col === 2) {
            detailsSheet[cellRef].s = {
              ...cellStyle,
              alignment: { horizontal: 'right', vertical: 'center' },
              numFmt: '0.00%'
            };
          } else {
            detailsSheet[cellRef].s = cellStyle;
          }
        } else if (col === 1) {
          detailsSheet[cellRef].s = {
            ...cellStyle,
            numFmt: '"P"#,##0.00'
          };
        } else {
          detailsSheet[cellRef].s = cellStyle;
        }
      }
    }

    XLSX.utils.book_append_sheet(workbook, detailsSheet, 'Details');

    // Save Excel file
    const excelFilename = filename || `expense-summary-${new Date().toISOString().split('T')[0]}.xlsx`;
    XLSX.writeFile(workbook, excelFilename);

    return true;
  } catch (error) {
    console.error('Error generating Excel:', error);
    throw error;
  }
};
