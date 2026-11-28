const { TINGKAT_PRESTASI } = require('../constants/status');
const { sendError } = require('../helpers/response.helper');

const validatePrestasiFields = (body, isCreate = true) => {
  const {
    ekstrakurikuler_id,
    nama_kejuaraan,
    peringkat,
    tingkat,
    penyelenggara,
    tanggal,
    nama_peraih,
    keterangan,
  } = body;

  const errors = [];

  if (isCreate && (!ekstrakurikuler_id || Number.isNaN(Number(ekstrakurikuler_id)))) {
    errors.push({ field: 'ekstrakurikuler_id', message: 'Ekstrakurikuler wajib dipilih.' });
  }

  if (!nama_kejuaraan || typeof nama_kejuaraan !== 'string' || !nama_kejuaraan.trim()) {
    errors.push({ field: 'nama_kejuaraan', message: 'Nama kejuaraan wajib diisi.' });
  } else if (nama_kejuaraan.trim().length > 150) {
    errors.push({ field: 'nama_kejuaraan', message: 'Nama kejuaraan maksimal 150 karakter.' });
  }

  if (!peringkat || typeof peringkat !== 'string' || !peringkat.trim()) {
    errors.push({ field: 'peringkat', message: 'Peringkat atau gelar juara wajib diisi.' });
  } else if (peringkat.trim().length > 80) {
    errors.push({ field: 'peringkat', message: 'Peringkat maksimal 80 karakter.' });
  }

  if (!tingkat || !Object.values(TINGKAT_PRESTASI).includes(tingkat)) {
    errors.push({ field: 'tingkat', message: 'Tingkat kejuaraan tidak valid.' });
  }

  if (!tanggal || Number.isNaN(Date.parse(tanggal))) {
    errors.push({ field: 'tanggal', message: 'Tanggal kejuaraan wajib diisi dengan format valid.' });
  }

  if (!nama_peraih || typeof nama_peraih !== 'string' || !nama_peraih.trim()) {
    errors.push({ field: 'nama_peraih', message: 'Nama peraih (siswa/tim) wajib diisi.' });
  } else if (nama_peraih.trim().length > 150) {
    errors.push({ field: 'nama_peraih', message: 'Nama peraih maksimal 150 karakter.' });
  }

  return {
    errors,
    sanitized: {
      ...(isCreate ? { ekstrakurikuler_id: Number(ekstrakurikuler_id) } : {}),
      nama_kejuaraan: nama_kejuaraan ? String(nama_kejuaraan).trim() : '',
      peringkat: peringkat ? String(peringkat).trim() : '',
      tingkat,
      penyelenggara: penyelenggara ? String(penyelenggara).trim() : null,
      tanggal,
      nama_peraih: nama_peraih ? String(nama_peraih).trim() : '',
      keterangan: keterangan ? String(keterangan).trim() : null,
    },
  };
};

const validateCreatePrestasi = (req, res, next) => {
  const { errors, sanitized } = validatePrestasiFields(req.body, true);
  if (errors.length > 0) {
    return sendError(res, {
      statusCode: 400,
      message: 'Validasi data prestasi gagal.',
      errors,
    });
  }
  req.body = sanitized;
  return next();
};

const validateUpdatePrestasi = (req, res, next) => {
  const { errors, sanitized } = validatePrestasiFields(req.body, false);
  if (errors.length > 0) {
    return sendError(res, {
      statusCode: 400,
      message: 'Validasi pembaruan prestasi gagal.',
      errors,
    });
  }
  req.body = sanitized;
  return next();
};

module.exports = {
  validateCreatePrestasi,
  validateUpdatePrestasi,
};