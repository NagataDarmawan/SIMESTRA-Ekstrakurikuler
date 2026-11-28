const pendaftaranService = require('../services/pendaftaran.service');
const { SUMBER_PENDAFTARAN } = require('../constants/status');
const { sendSuccess } = require('../helpers/response.helper');

const daftarOnline = async (req, res, next) => {
  try {
    const data = await pendaftaranService.submitPendaftaran({
      payload: req.body,
      sumber: SUMBER_PENDAFTARAN.ONLINE,
    });

    return sendSuccess(res, {
      statusCode: 201,
      message: 'Pendaftaran berhasil dikirim dan sedang menunggu verifikasi pengelola.',
      data,
    });
  } catch (error) {
    return next(error);
  }
};

const daftarManual = async (req, res, next) => {
  try {
    const data = await pendaftaranService.submitPendaftaran({
      payload: req.body,
      sumber: SUMBER_PENDAFTARAN.MANUAL,
    });

    return sendSuccess(res, {
      statusCode: 201,
      message: 'Pendaftaran manual berhasil ditambahkan.',
      data,
    });
  } catch (error) {
    return next(error);
  }
};

const getAll = async (req, res, next) => {
  try {
    const data = await pendaftaranService.getAllPendaftaran({
      user: req.user,
      assignedEkskulIds: req.assignedEkskulIds,
      query: req.query,
    });

    return sendSuccess(res, {
      message: 'Daftar pendaftaran berhasil diambil.',
      data,
    });
  } catch (error) {
    return next(error);
  }
};

const getById = async (req, res, next) => {
  try {
    const data = await pendaftaranService.getPendaftaranById({
      id: Number(req.params.id),
      user: req.user,
      assignedEkskulIds: req.assignedEkskulIds,
    });

    return sendSuccess(res, {
      message: 'Detail pendaftaran berhasil diambil.',
      data,
    });
  } catch (error) {
    return next(error);
  }
};

const update = async (req, res, next) => {
  try {
    const data = await pendaftaranService.updateDataPendaftaran({
      id: Number(req.params.id),
      payload: req.body,
      user: req.user,
      assignedEkskulIds: req.assignedEkskulIds,
    });

    return sendSuccess(res, {
      message: 'Data siswa pada pendaftaran berhasil diperbarui.',
      data,
    });
  } catch (error) {
    return next(error);
  }
};

const terima = async (req, res, next) => {
  try {
    const data = await pendaftaranService.terimaPendaftaran({
      id: Number(req.params.id),
      user: req.user,
      assignedEkskulIds: req.assignedEkskulIds,
    });

    return sendSuccess(res, {
      message: 'Pendaftaran diterima dan keanggotaan aktif berhasil dibuat.',
      data,
    });
  } catch (error) {
    return next(error);
  }
};

const tolak = async (req, res, next) => {
  try {
    const data = await pendaftaranService.tolakPendaftaran({
      id: Number(req.params.id),
      user: req.user,
      assignedEkskulIds: req.assignedEkskulIds,
    });

    return sendSuccess(res, {
      message: 'Pendaftaran telah ditolak.',
      data,
    });
  } catch (error) {
    return next(error);
  }
};

module.exports = {
  daftarOnline,
  daftarManual,
  getAll,
  getById,
  update,
  terima,
  tolak,
};