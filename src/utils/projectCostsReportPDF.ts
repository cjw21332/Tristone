import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';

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

interface ProjectCostsReportData {
  entries: CostEntry[];
  filters: {
    project: string;
    dateRange: string;
    category: string;
  };
  totalExpenses: number;
  generatedDate: string;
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

export const generateProjectCostsReport = (data: ProjectCostsReportData, filename?: string) => {
  try {
    const doc = new jsPDF('l', 'mm', 'a4'); // landscape for better table display
    const pageWidth = doc.internal.pageSize.getWidth();
    const pageHeight = doc.internal.pageSize.getHeight();
    const margin = 12;
    const contentWidth = pageWidth - margin * 2;

    // HEADER
    doc.setFillColor(COLORS.primary.r, COLORS.primary.g, COLORS.primary.b);
    doc.rect(0, 0, pageWidth, 30, 'F');

    doc.setTextColor(COLORS.white.r, COLORS.white.g, COLORS.white.b);
    doc.setFontSize(16);
    doc.setFont('Helvetica', 'bold');
    doc.text('PROJECT COSTS & RECEIPTS REPORT', margin, 12);

    doc.setFontSize(9);
    doc.setFont('Helvetica', 'normal');
    doc.text('TRISTONE CONSTRUCTION SERVICES', margin, 20);

    doc.setFontSize(8);
    doc.text(`Generated: ${formatDate(new Date().toISOString())}`, pageWidth - margin - 60, 12);

    // FILTER SUMMARY
    let yPos = 38;
    doc.setFillColor(COLORS.lightGray.r, COLORS.lightGray.g, COLORS.lightGray.b);
    doc.rect(margin, yPos, contentWidth, 20, 'F');

    doc.setTextColor(COLORS.darkText.r, COLORS.darkText.g, COLORS.darkText.b);
    doc.setFontSize(9);
    doc.setFont('Helvetica', 'bold');
    doc.text('REPORT FILTERS', margin + 2, yPos + 4);

    doc.setFontSize(8);
    doc.setFont('Helvetica', 'normal');
    doc.text(`Project: ${data.filters.project}`, margin + 2, yPos + 10);
    doc.text(`Period: ${data.filters.dateRange}`, margin + 2, yPos + 15);
    doc.text(`Category: ${data.filters.category}`, contentWidth / 2 + margin, yPos + 10);

    yPos += 28;

    // SUMMARY STATISTICS
    doc.setFillColor(COLORS.accent.r, COLORS.accent.g, COLORS.accent.b);
    doc.rect(margin, yPos, contentWidth, 6, 'F');
    doc.setTextColor(COLORS.white.r, COLORS.white.g, COLORS.white.b);
    doc.setFontSize(9);
    doc.setFont('Helvetica', 'bold');
    doc.text('SUMMARY', margin + 2, yPos + 4);

    yPos += 8;
    doc.setFillColor(COLORS.lightGray.r, COLORS.lightGray.g, COLORS.lightGray.b);
    doc.rect(margin, yPos, contentWidth, 8, 'F');

    doc.setTextColor(COLORS.darkText.r, COLORS.darkText.g, COLORS.darkText.b);
    doc.setFontSize(8);
    doc.setFont('Helvetica', 'normal');
    doc.text(`Total Entries: ${data.entries.length}`, margin + 2, yPos + 4);
    doc.text(`Total Amount: ${formatCurrency(data.totalExpenses)}`, margin + contentWidth / 2, yPos + 4);

    yPos += 12;

    // TABLE
    const tableData: string[][] = data.entries.map(entry => [
      entry.projectName,
      formatDate(entry.date),
      entry.type,
      entry.category,
      entry.quantityHours,
      formatCurrency(entry.amount),
      entry.status
    ]);

    interface DidDrawPageData {
      pageNumber?: number;
    }

    autoTable(doc, {
      startY: yPos,
      head: [['Project', 'Date', 'Type', 'Category', 'Qty/Hours', 'Amount', 'Status']],
      body: tableData,
      margin: margin,
      styles: {
        fontSize: 8,
        cellPadding: 2,
        textColor: [COLORS.darkText.r, COLORS.darkText.g, COLORS.darkText.b],
        lineColor: [COLORS.borderGray.r, COLORS.borderGray.g, COLORS.borderGray.b],
        lineWidth: 0.1
      },
      headStyles: {
        fillColor: [COLORS.accent.r, COLORS.accent.g, COLORS.accent.b],
        textColor: [COLORS.white.r, COLORS.white.g, COLORS.white.b],
        fontStyle: 'bold',
        fontSize: 9,
        cellPadding: 3
      },
      alternateRowStyles: {
        fillColor: [COLORS.lightGray.r, COLORS.lightGray.g, COLORS.lightGray.b]
      },
      didDrawPage: (pageData: DidDrawPageData) => {
        // FOOTER
        const pageCount = (doc as unknown as { internal: { getNumberOfPages: () => number } }).internal.getNumberOfPages?.() || 1;
        const currentPage = pageData.pageNumber || 1;
        
        doc.setFontSize(7);
        doc.setTextColor(COLORS.lightText.r, COLORS.lightText.g, COLORS.lightText.b);
        doc.setFont('Helvetica', 'normal');
        doc.line(margin, pageHeight - 10, pageWidth - margin, pageHeight - 10);
        doc.text(
          `Tristone Construction Services © ${new Date().getFullYear()} | Confidential Document | Page ${currentPage} of ${pageCount}`,
          margin,
          pageHeight - 5
        );
      }
    });

    // SAVE PDF
    const pdfFilename = filename || `Project_Costs_Report_${new Date().getTime()}.pdf`;
    doc.save(pdfFilename);

    return true;
  } catch (error) {
    console.error('Error generating PDF:', error);
    throw error;
  }
};
