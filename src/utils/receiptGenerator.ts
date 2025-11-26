import jsPDF from 'jspdf';
import 'jspdf-autotable';

interface ReceiptData {
  projectName: string;
  date: string;
  type: string;
  category: string;
  material: string;
  quantity: string;
  unitCost: string;
  totalAmount: string;
  status: 'Approved' | 'Rejected' | 'Pending';
  receiptFile?: string;
}

type RGBColor = [number, number, number];

/**
 * Format currency with P prefix
 */
const formatCurrency = (value: string | number): string => {
  const num = typeof value === 'string' ? parseFloat(value) : value;
  if (isNaN(num)) return 'P0.00';
  return `P${num.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',')}`;
};

/**
 * Generate a professional receipt in PDF format matching the preview design
 */
export const generateReceiptPDF = (data: ReceiptData) => {
  const doc = new jsPDF('p', 'mm', 'a4');
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 15;
  const contentWidth = pageWidth - 2 * margin;

  // Colors
  const primaryColor: RGBColor = [250, 84, 38]; // Orange (#FA5426)
  const darkGray: RGBColor = [50, 50, 50];
  const lightGray: RGBColor = [240, 240, 240];
  const textGray: RGBColor = [80, 80, 80];
  const lightBorder: RGBColor = [200, 200, 200];
  const white: RGBColor = [255, 255, 255];

  let yPosition = margin;

  // ===== HEADER SECTION =====
  // Top line separator
  doc.setDrawColor(primaryColor[0], primaryColor[1], primaryColor[2]);
  doc.setLineWidth(1);
  doc.line(margin, yPosition, pageWidth - margin, yPosition);
  yPosition += 4;

  // Header with logo area and receipt info
  doc.setFontSize(28);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(primaryColor[0], primaryColor[1], primaryColor[2]);
  doc.text('TRI-STONE', margin, yPosition + 8);

  doc.setFontSize(10);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(textGray[0], textGray[1], textGray[2]);
  doc.text('Construction Services', margin, yPosition + 15);

  // Receipt number and date (top right)
  doc.setFontSize(9);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(120, 120, 120);
  const receiptNo = `RCP-${Date.now().toString().slice(-6)}`;
  doc.text(`Receipt No: ${receiptNo}`, pageWidth - margin, yPosition + 8, { align: 'right' });
  doc.text(`Date: ${data.date}`, pageWidth - margin, yPosition + 13, { align: 'right' });
  yPosition += 20;

  // Horizontal line
  doc.setDrawColor(200, 200, 200);
  doc.setLineWidth(0.5);
  doc.line(margin, yPosition, pageWidth - margin, yPosition);

  yPosition += 8;

  // ===== RECEIPT TITLE =====
  doc.setFontSize(16);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(darkGray[0], darkGray[1], darkGray[2]);
  doc.text('EXPENSE RECEIPT', pageWidth / 2, yPosition, { align: 'center' });

  yPosition += 12;

  // ===== PROJECT DETAILS SECTION (2 columns) =====
  const detailsLineHeight = 7;
  const leftColX = margin;
  const rightColX = margin + contentWidth / 2;
  let detailY = yPosition;

  doc.setFontSize(8);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(150, 150, 150);
  
  doc.text('Project Name', leftColX, detailY);
  doc.text('Expense Date', rightColX, detailY);
  
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  doc.setTextColor(darkGray[0], darkGray[1], darkGray[2]);
  doc.text(data.projectName, leftColX, detailY + 5);
  doc.text(data.date, rightColX, detailY + 5);

  detailY += 13;

  doc.setFontSize(8);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(150, 150, 150);
  doc.text('Expense Type', leftColX, detailY);
  doc.text('Category', rightColX, detailY);
  
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  doc.setTextColor(darkGray[0], darkGray[1], darkGray[2]);
  doc.text(data.type, leftColX, detailY + 5);
  doc.text(data.category, rightColX, detailY + 5);

  yPosition = detailY + 15;

  // ===== ITEM DETAILS SECTION =====
  doc.setFontSize(11);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(darkGray[0], darkGray[1], darkGray[2]);
  doc.text('Item Details', margin, yPosition);

  yPosition += 8;

  // Item details box background
  doc.setFillColor(lightGray[0], lightGray[1], lightGray[2]);
  doc.rect(margin, yPosition - 2, contentWidth, 8, 'F');

  // Item details headers
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9);
  doc.setTextColor(darkGray[0], darkGray[1], darkGray[2]);
  doc.line(margin, yPosition + 6, pageWidth - margin, yPosition + 6);
  
  doc.text('Description', margin + 3, yPosition + 2);
  doc.text('Quantity', margin + contentWidth - 45, yPosition + 2, { align: 'center' });
  doc.text('Unit Cost', margin + contentWidth - 5, yPosition + 2, { align: 'right' });

  yPosition += 10;

  // Item row
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.setTextColor(textGray[0], textGray[1], textGray[2]);

  // Material description (wrap text if needed)
  const materialLines = doc.splitTextToSize(data.material, 70) as string[];
  materialLines.forEach((line: string, index: number) => {
    if (index === 0) {
      doc.text(line, margin + 3, yPosition);
      doc.text(data.quantity.toString(), margin + contentWidth - 45, yPosition, { align: 'center' });
      doc.text(formatCurrency(data.unitCost), margin + contentWidth - 5, yPosition, { align: 'right' });
    } else {
      doc.text(line, margin + 3, yPosition);
    }
    yPosition += 5;
  });

  yPosition += 5;

  // ===== TOTAL AMOUNT SECTION =====
  // Background for total
  doc.setFillColor(primaryColor[0], primaryColor[1], primaryColor[2]);
  doc.rect(margin, yPosition, contentWidth, 14, 'F');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.setTextColor(255, 255, 255);
  doc.text('TOTAL AMOUNT', margin + 5, yPosition + 8);

  doc.setFontSize(14);
  doc.setFont('helvetica', 'bold');
  doc.text(formatCurrency(data.totalAmount), pageWidth - margin - 5, yPosition + 8, { align: 'right' });

  yPosition += 20;

  // ===== STATUS SECTION =====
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
  doc.rect(margin + 18, yPosition - 2.5, 30, 6, 'F');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8);
  doc.setTextColor(statusTextColor[0], statusTextColor[1], statusTextColor[2]);
  doc.text(data.status, margin + 20, yPosition + 1.5);

  yPosition += 15;

  // ===== FOOTER SECTION =====
  doc.setDrawColor(200, 200, 200);
  doc.setLineWidth(0.5);
  doc.line(margin, yPosition, pageWidth - margin, yPosition);

  yPosition += 6;

  doc.setFontSize(8);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(100, 100, 100);
  doc.text('Thank you for your business!', pageWidth / 2, yPosition, { align: 'center' });
  
  yPosition += 5;
  doc.setFontSize(7);
  doc.text('This receipt serves as proof of expense documentation.', pageWidth / 2, yPosition, { align: 'center' });

  yPosition += 6;
  doc.setFontSize(7);
  doc.setTextColor(150, 150, 150);
  doc.text('TRI-STONE Construction Services | Professional Project Management', pageWidth / 2, yPosition, { align: 'center' });
  
  yPosition += 4;
  doc.text(
    `Generated: ${new Date().toLocaleString('en-US', { year: 'numeric', month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit' })}`,
    pageWidth / 2,
    yPosition,
    { align: 'center' }
  );

  // Save the PDF with custom naming
  const filename = `Receipt_${data.projectName.replace(/\s+/g, '_')}_${new Date().toISOString().split('T')[0]}.pdf`;
  doc.save(filename);
};
