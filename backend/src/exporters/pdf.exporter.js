const PDFDocument = require('pdfkit');
const { formatDateTimeIndonesia } = require('../helpers/date.helper');

const generatePdfBuffer = ({ title, columns, rows }) => {
  return new Promise((resolve, reject) => {
    try {
      const doc = new PDFDocument({
        size: 'A4',
        layout: 'landscape',
        margin: 36,
      });

      const chunks = [];
      doc.on('data', (chunk) => chunks.push(chunk));
      doc.on('end', () => resolve(Buffer.concat(chunks)));
      doc.on('error', (err) => reject(err));

      // Header Dokumen
      doc.fontSize(14).font('Helvetica-Bold').text(`SIMESTRA — ${title}`, { align: 'left' });
      doc
        .fontSize(9)
        .font('Helvetica')
        .fillColor('#555555')
        .text(`Dicetak pada: ${formatDateTimeIndonesia(new Date())} WIB`, { align: 'left' });
      doc.moveDown(1);

      const startX = doc.page.margins.left;
      const availableWidth = doc.page.width - doc.page.margins.left - doc.page.margins.right;
      const colWidth = availableWidth / columns.length;
      let currentY = doc.y;

      const drawHeader = (yPos) => {
        doc.rect(startX, yPos, availableWidth, 24).fill('#1F2937');
        doc.fillColor('#FFFFFF').font('Helvetica-Bold').fontSize(8.5);

        columns.forEach((col, i) => {
          doc.text(col.header, startX + i * colWidth + 4, yPos + 7, {
            width: colWidth - 8,
            align: 'left',
            ellipsis: true,
          });
        });

        return yPos + 24;
      };

      currentY = drawHeader(currentY);
      doc.font('Helvetica').fontSize(8).fillColor('#111827');

      if (rows.length === 0) {
        doc.text('Tidak ada data untuk ditampilkan.', startX, currentY + 10);
      } else {
        rows.forEach((rowObj, rowIndex) => {
          const rowHeight = 22;

          if (currentY + rowHeight > doc.page.height - doc.page.margins.bottom) {
            doc.addPage({ size: 'A4', layout: 'landscape', margin: 36 });
            currentY = drawHeader(doc.page.margins.top);
            doc.font('Helvetica').fontSize(8).fillColor('#111827');
          }

          if (rowIndex % 2 === 1) {
            doc.rect(startX, currentY, availableWidth, rowHeight).fill('#F3F4F6');
            doc.fillColor('#111827');
          }

          columns.forEach((col, i) => {
            const val = String(rowObj[col.key] ?? '-');
            doc.text(val, startX + i * colWidth + 4, currentY + 6, {
              width: colWidth - 8,
              height: rowHeight - 4,
              align: 'left',
              ellipsis: true,
            });
          });

          doc
            .moveTo(startX, currentY + rowHeight)
            .lineTo(startX + availableWidth, currentY + rowHeight)
            .strokeColor('#E5E7EB')
            .lineWidth(0.5)
            .stroke();

          currentY += rowHeight;
        });
      }

      doc.end();
    } catch (error) {
      reject(error);
    }
  });
};

module.exports = {
  generatePdfBuffer,
};