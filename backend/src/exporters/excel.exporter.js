const ExcelJS = require('exceljs');

const generateExcelBuffer = async ({ title, columns, rows }) => {
  const workbook = new ExcelJS.Workbook();
  workbook.creator = 'SIMESTRA';
  workbook.created = new Date();

  const sheet = workbook.addWorksheet('Laporan', {
    pageSetup: { paperSize: 9, orientation: 'landscape' },
  });

  // Judul laporan di baris 1
  sheet.mergeCells(1, 1, 1, columns.length);
  const titleCell = sheet.getCell('A1');
  titleCell.value = `SIMESTRA - ${title.toUpperCase()}`;
  titleCell.font = { size: 14, bold: true };
  titleCell.alignment = { vertical: 'middle', horizontal: 'left' };
  sheet.getRow(1).height = 26;

  // Baris kosong pemisah
  sheet.addRow([]);

  // Header kolom di baris 3
  const headerRow = sheet.addRow(columns.map((col) => col.header));
  headerRow.height = 22;
  headerRow.eachCell((cell) => {
    cell.font = { bold: true, color: { argb: 'FFFFFFFF' } };
    cell.fill = {
      type: 'pattern',
      pattern: 'solid',
      fgColor: { argb: 'FF1F2937' },
    };
    cell.alignment = { vertical: 'middle', horizontal: 'center' };
    cell.border = {
      top: { style: 'thin' },
      left: { style: 'thin' },
      bottom: { style: 'thin' },
      right: { style: 'thin' },
    };
  });

  // Isi data
  rows.forEach((rowObj) => {
    const rowValues = columns.map((col) => rowObj[col.key] ?? '-');
    const dataRow = sheet.addRow(rowValues);
    dataRow.eachCell((cell) => {
      cell.alignment = { vertical: 'middle', wrapText: true };
      cell.border = {
        top: { style: 'thin' },
        left: { style: 'thin' },
        bottom: { style: 'thin' },
        right: { style: 'thin' },
      };
    });
  });

  // Lebar kolom otomatis
  columns.forEach((col, idx) => {
    sheet.getColumn(idx + 1).width = col.width || 22;
  });

  return workbook.xlsx.writeBuffer();
};

module.exports = {
  generateExcelBuffer,
};