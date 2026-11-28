const laporanService = require('../services/laporan.service');
const { generateExcelBuffer } = require('../exporters/excel.exporter');
const { generatePdfBuffer } = require('../exporters/pdf.exporter');
const { sendSuccess } = require('../helpers/response.helper');

const preview = async (req, res, next) => {
  try {
    const data = await laporanService.getLaporanData({
      jenis: req.params.jenis,
      user: req.user,
      assignedEkskulIds: req.assignedEkskulIds,
      query: req.query,
    });

    return sendSuccess(res, {
      message: 'Data laporan berhasil diambil.',
      data,
    });
  } catch (error) {
    return next(error);
  }
};

const exportExcel = async (req, res, next) => {
  try {
    const laporan = await laporanService.getLaporanData({
      jenis: req.params.jenis,
      user: req.user,
      assignedEkskulIds: req.assignedEkskulIds,
      query: req.query,
    });

    const buffer = await generateExcelBuffer(laporan);
    const filename = `laporan-${req.params.jenis}-${Date.now()}.xlsx`;

    res.setHeader(
      'Content-Type',
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
    );
    res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
    return res.send(buffer);
  } catch (error) {
    return next(error);
  }
};

const exportPdf = async (req, res, next) => {
  try {
    const laporan = await laporanService.getLaporanData({
      jenis: req.params.jenis,
      user: req.user,
      assignedEkskulIds: req.assignedEkskulIds,
      query: req.query,
    });

    const buffer = await generatePdfBuffer(laporan);
    const filename = `laporan-${req.params.jenis}-${Date.now()}.pdf`;

    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
    return res.send(buffer);
  } catch (error) {
    return next(error);
  }
};

module.exports = {
  preview,
  exportExcel,
  exportPdf,
};