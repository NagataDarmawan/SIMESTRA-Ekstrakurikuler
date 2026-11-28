const dokumentasiService = require('../services/dokumentasi.service');
const { sendSuccess } = require('../helpers/response.helper');

const getByKegiatan = async (req, res, next) => {
  try {
    const data = await dokumentasiService.getDokumentasiByKegiatan({
      kegiatanId: Number(req.params.kegiatanId),
      user: req.user,
      assignedEkskulIds: req.assignedEkskulIds,
    });

    return sendSuccess(res, {
      message: 'Daftar dokumentasi kegiatan berhasil diambil.',
      data,
    });
  } catch (error) {
    return next(error);
  }
};

const upload = async (req, res, next) => {
  try {
    const data = await dokumentasiService.createDokumentasi({
      kegiatanId: Number(req.params.kegiatanId),
      payload: req.body,
      file: req.file,
      user: req.user,
      assignedEkskulIds: req.assignedEkskulIds,
    });

    return sendSuccess(res, {
      statusCode: 201,
      message: 'Dokumentasi kegiatan berhasil diunggah.',
      data,
    });
  } catch (error) {
    return next(error);
  }
};

const update = async (req, res, next) => {
  try {
    const data = await dokumentasiService.updateDokumentasi({
      id: Number(req.params.id),
      payload: req.body,
      user: req.user,
      assignedEkskulIds: req.assignedEkskulIds,
    });

    return sendSuccess(res, {
      message: 'Informasi dokumentasi berhasil diperbarui.',
      data,
    });
  } catch (error) {
    return next(error);
  }
};

const remove = async (req, res, next) => {
  try {
    await dokumentasiService.deleteDokumentasi({
      id: Number(req.params.id),
      user: req.user,
      assignedEkskulIds: req.assignedEkskulIds,
    });

    return sendSuccess(res, {
      message: 'Dokumentasi kegiatan berhasil dihapus.',
    });
  } catch (error) {
    return next(error);
  }
};

module.exports = {
  getByKegiatan,
  upload,
  update,
  remove,
};