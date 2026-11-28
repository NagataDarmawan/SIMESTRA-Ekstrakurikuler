const prisma = require('../config/database');
const ROLES = require('../constants/roles');
const MESSAGES = require('../constants/messages');
const { STATUS_KEANGGOTAAN } = require('../constants/status');
const { recordActivityLog } = require('../helpers/activityLog.helper');

const checkPengelolaAccess = (user, assignedEkskulIds, ekstrakurikulerId) => {
  if (user.role === ROLES.PENGELOLA && !assignedEkskulIds?.includes(ekstrakurikulerId)) {
    const err = new Error(MESSAGES.FORBIDDEN_EKSKUL);
    err.statusCode = 403;
    throw err;
  }
};

const aktifkanKeanggotaanDariPendaftaran = async (tx, { siswaId, ekstrakurikulerId, pendaftaranId }) => {
  const existingKeanggotaan = await tx.keanggotaan.findUnique({
    where: {
      siswaId_ekstrakurikulerId: {
        siswaId,
        ekstrakurikulerId,
      },
    },
  });

  const now = new Date();

  if (existingKeanggotaan) {
    return tx.keanggotaan.update({
      where: { id: existingKeanggotaan.id },
      data: {
        pendaftaranId,
        tanggal_diterima: now,
        status: STATUS_KEANGGOTAAN.AKTIF,
      },
    });
  }

  return tx.keanggotaan.create({
    data: {
      siswaId,
      ekstrakurikulerId,
      pendaftaranId,
      tanggal_diterima: now,
      status: STATUS_KEANGGOTAAN.AKTIF,
    },
  });
};

const getAllAnggota = async ({ user, assignedEkskulIds, query }) => {
  const { search, ekstrakurikuler_id, status } = query;
  const where = {};

  if (user.role === ROLES.PENGELOLA) {
    if (ekstrakurikuler_id) {
      const targetId = Number(ekstrakurikuler_id);
      checkPengelolaAccess(user, assignedEkskulIds, targetId);
      where.ekstrakurikulerId = targetId;
    } else {
      where.ekstrakurikulerId = { in: assignedEkskulIds || [] };
    }
  } else if (ekstrakurikuler_id) {
    where.ekstrakurikulerId = Number(ekstrakurikuler_id);
  }

  if (status && Object.values(STATUS_KEANGGOTAAN).includes(status)) {
    where.status = status;
  }

  if (search) {
    where.siswa = {
      OR: [
        { nama: { contains: search } },
        { nis: { contains: search } },
        { kelas: { contains: search } },
      ],
    };
  }

  return prisma.keanggotaan.findMany({
    where,
    orderBy: { tanggal_diterima: 'desc' },
    include: {
      siswa: true,
      ekstrakurikuler: {
        select: { id: true, nama: true, kategori: true, status: true },
      },
    },
  });
};

const getAnggotaById = async ({ id, user, assignedEkskulIds }) => {
  const anggota = await prisma.keanggotaan.findUnique({
    where: { id },
    include: {
      siswa: true,
      ekstrakurikuler: true,
      pendaftaran: true,
    },
  });

  if (!anggota) {
    const err = new Error(MESSAGES.NOT_FOUND);
    err.statusCode = 404;
    throw err;
  }

  checkPengelolaAccess(user, assignedEkskulIds, anggota.ekstrakurikulerId);
  return anggota;
};

const updateDataAnggota = async ({ id, payload, user, assignedEkskulIds }) => {
  const anggota = await getAnggotaById({ id, user, assignedEkskulIds });

  if (payload.nis !== anggota.siswa.nis) {
    const duplicateNis = await prisma.siswa.findUnique({
      where: { nis: payload.nis },
    });
    if (duplicateNis) {
      const err = new Error('NIS sudah digunakan oleh siswa lain.');
      err.statusCode = 409;
      throw err;
    }
  }

  await prisma.siswa.update({
    where: { id: anggota.siswaId },
    data: {
      nama: payload.nama,
      nis: payload.nis,
      kelas: payload.kelas,
      jenisKelamin: payload.jenis_kelamin,
      nomorHp: payload.nomor_hp,
    },
  });

  await recordActivityLog({
    userId: user.id,
    ekstrakurikulerId: anggota.ekstrakurikulerId,
    modul: 'ANGGOTA',
    aksi: 'UBAH',
    deskripsi: `Memperbarui biodata anggota ${payload.nama} (${payload.nis}) pada ${anggota.ekstrakurikuler.nama}.`,
  });

  return getAnggotaById({ id, user, assignedEkskulIds });
};

const updateStatusAnggota = async ({ id, status, user, assignedEkskulIds }) => {
  await getAnggotaById({ id, user, assignedEkskulIds });

  const updated = await prisma.keanggotaan.update({
    where: { id },
    data: { status },
    include: {
      siswa: true,
      ekstrakurikuler: { select: { id: true, nama: true } },
    },
  });

  await recordActivityLog({
    userId: user.id,
    ekstrakurikulerId: updated.ekstrakurikulerId,
    modul: 'ANGGOTA',
    aksi: 'UBAH_STATUS',
    deskripsi: `Mengubah status keanggotaan ${updated.siswa.nama} (${updated.siswa.nis}) di ${updated.ekstrakurikuler.nama} menjadi ${status}.`,
  });

  return updated;
};

module.exports = {
  aktifkanKeanggotaanDariPendaftaran,
  getAllAnggota,
  getAnggotaById,
  updateDataAnggota,
  updateStatusAnggota,
};