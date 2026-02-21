import jsPDF from 'jspdf';
import 'jspdf-autotable'; // Usually needed for tables but we can do custom layout

export const generateOrderBill = (order) => {
    const doc = new jsPDF({
        orientation: 'portrait',
        unit: 'mm',
        format: 'a6' // Compact receipt size
    });

    const margin = 10;
    const pageWidth = doc.internal.pageSize.getWidth();
    let currentY = 15;

    // Header
    doc.setFontSize(16);
    doc.setFont('helvetica', 'bold');
    doc.text('SMART CANTEEN', pageWidth / 2, currentY, { align: 'center' });

    currentY += 8;
    doc.setFontSize(10);
    doc.setFont('helvetica', 'normal');
    doc.text('Order Receipt', pageWidth / 2, currentY, { align: 'center' });

    currentY += 10;
    doc.setDrawColor(200);
    doc.line(margin, currentY, pageWidth - margin, currentY);

    currentY += 10;

    // Order Info
    doc.setFontSize(9);
    doc.setFont('helvetica', 'bold');
    doc.text('Order ID:', margin, currentY);
    doc.setFont('helvetica', 'normal');
    doc.text(order._id.substring(0, 8).toUpperCase(), margin + 20, currentY);

    currentY += 6;
    doc.setFont('helvetica', 'bold');
    doc.text('User:', margin, currentY);
    doc.setFont('helvetica', 'normal');
    doc.text(order.userName || 'Customer', margin + 20, currentY);

    currentY += 6;
    doc.setFont('helvetica', 'bold');
    doc.text('Date:', margin, currentY);
    doc.setFont('helvetica', 'normal');
    doc.text(new Date(order.createdAt || Date.now()).toLocaleString(), margin + 20, currentY);

    currentY += 10;
    doc.line(margin, currentY, pageWidth - margin, currentY);

    // Items Table using jspdf-autotable
    const tableData = order.orderItems.map(item => [
        item.name,
        item.qty.toString(),
        `Rs ${item.price * item.qty}`
    ]);

    doc.autoTable({
        startY: currentY + 5,
        head: [['Item', 'Qty', 'Price']],
        body: tableData,
        theme: 'plain',
        styles: { fontSize: 8, cellPadding: 2 },
        headStyles: { fontStyle: 'bold', borderBottom: 1, borderColor: [200, 200, 200] },
        columnStyles: {
            1: { halign: 'right' },
            2: { halign: 'right' }
        },
        margin: { left: margin, right: margin },
        didDrawPage: (data) => {
            currentY = data.cursor.y;
        }
    });

    currentY += 4;
    doc.setDrawColor(200);
    doc.line(margin, currentY, pageWidth - margin, currentY);

    // Total
    currentY += 10;
    doc.setFontSize(12);
    doc.setFont('helvetica', 'bold');
    doc.text('Total Amount:', margin, currentY);
    doc.text(`Rs ${order.totalPrice}`, pageWidth - margin, currentY, { align: 'right' });

    currentY += 8;
    doc.setFontSize(9);
    doc.text('Payment Method:', margin, currentY);
    doc.setFont('helvetica', 'normal');
    doc.text(order.paymentMethod || 'COD', margin + 30, currentY);

    currentY += 6;
    doc.setFont('helvetica', 'bold');
    doc.text('Status:', margin, currentY);
    doc.setFont('helvetica', 'normal');
    doc.text(order.status || 'Pending Approval', margin + 30, currentY);

    // Footer
    currentY += 15;
    doc.setFontSize(8);
    doc.setFont('helvetica', 'italic');
    doc.text('Thank you for your order!', pageWidth / 2, currentY, { align: 'center' });

    doc.save(`bill-${order._id.substring(0, 8)}.pdf`);
};
