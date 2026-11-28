const prisma = require('../config/database');
const ROLES = require('../constants/roles');
const MESSAGES = require('../constants/messages');
const { TINGKAT_PRESTASI } = require('../constants/status');
const { recordActivityLog } = require('../helpers/activityLog.helper');

const checkPengelolaAccess = (user, assignedEkskulIds, ekstrakurikulerId) => {
  if (user.role === ROLES.PENGELOLA && !assignedEkskulIds?.includes(ekstrakurikulerId)) {
    const err = new Error(MESSAGES.FORBIDDEN_EKSKUL);
    err.statusCode = 403;
    throw err;
  }
};

const formatPrestasi = (item) => ({
  id: item.id,
  ekstrakurikuler_id: item.ekstrakurikulerId,
  nama_kejuaraan: item.nama_kejuaraan,
  peringkat: item.peringkat,
  tingkat: item.tingkat,
  penyelenggara: item.penyelenggara,
  tanggal: item.tanggal,
  nama_peraih: item.nama_peraih,
  keterangan: item.keterangan,
  created_at: item.createdAt,
  updated_at: item.updatedAt,
  ekstrakurikuler: item.ekstrakurikuler,
});

const getAllPrestasi = async ({ user, assignedEkskulIds, query }) => {
  const { ekstrakurikuler_id, tingkat, search } = query;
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

  if (tingkat && Object.values(TINGKAT_PRESTASI).includes(tingkat)) {
    where.tingkat = tingkat;
  }

  if (search) {
    where.OR = [
      { nama_kejuaraan: { contains: search } },
      { peringkat: { contains: search } },
      { nama_peraih: { contains: search } },
      { penyelenggara: { contains: search } },
    ];
  }

  const list = await prisma.prestasi.findMany({
    where,
    orderBy: [{ tanggal: 'desc' }, { id: 'desc' }],
    include: {
      ekstrakurikuler: {
        select: { id: true, nama: true, kategori: true },
      },
    },
  });

  return list.map(formatPrestasi);
};

const getPrestasiById = async ({ id, user, assignedEkskulIds }) => {
  const prestasi = await prisma.prestasi.findUnique({
    where: { id },
    include: {
      ekstrakurikuler: {
        select: { id: true, nama: true, kategori: true },
      },
    },
  });

  if (!prestasi) {
    const err = new Error(MESSAGES.NOT_FOUND);
    err.statusCode = 404;
    throw err;
  }

  checkPengelolaAccess(user, assignedEkskulIds, prestasi.ekstrakurikulerId);
  return prestasi;
};

const createPrestasi = async ({ payload, user, assignedEkskulIds }) => {
  checkPengelolaAccess(user, assignedEkskulIds, payload.ekstrakurikuler_id);

  const ekskul = await prisma.ekstrakurikuler.findUnique({
    where: { id: payload.ekstrakurikuler_id },
  });

  if (!ekskul) {
    const err = new Error('Ekstrakurikuler tidak ditemukan.');
    err.statusCode = 404;
    throw err;
  }

  const created = await prisma.prestasi.create({
    data: {
      ekstrakurikulerId: payload.ekstrakurikuler_id,
      nama_kejuaraan: payload.nama_kejuaraan,
      peringkat: payload.peringkat,
      tingkat: payload.tingkat,
      penyelenggara: payload.penyelenggara,
      tanggal: new Date(payload.tanggal),
      nama_peraih: payload.nama_peraih,
      keterangan: payload.keterangan,
    },
    include: {
      ekstrakurikuler: {
        select: { id: true, nama: true, kategori: true },
      },
    },
  });

  await recordActivityLog({
    userId: user.id,
    ekstrakurikulerId: created.ekstrakurikulerId,
    modul: 'PRESTASI',
    aksi: 'TAMBAH',
    deskripsi: `Mencatat prestasi "${created.peringkat} - ${created.nama_kejuaraan}" (${created.nama_peraih}) untuk ${created.ekstrakurikuler.nama}.`,
  });

  return formatPrestasi(created);
};

const updatePrestasi = async ({ id, payload, user, assignedEkskulIds }) => {
  await getPrestasiById({ id, user, assignedEkskulIds });

  const updated = await prisma.prestasi.update({
    where: { id },
    data: {
      nama_kejuaraan: payload.nama_kejuaraan,
      peringkat: payload.peringkat,
      tingkat: payload.tingkat,
      penyelenggara: payload.penyelenggara,
      tanggal: new Date(payload.tanggal),
      nama_peraih: payload.nama_peraih,
      keterangan: payload.keterangan,
    },
    include: {
      ekstrakurikuler: {
        select: { id: true, nama: true, kategori: true },
      },
    },
  });

  await recordActivityLog({
    userId: user.id,
    ekstrakurikulerId: updated.ekstrakurikulerId,
    modul: 'PRESTASI',
    aksi: 'UBAH',
    deskripsi: `Memperbarui data prestasi "${updated.peringkat} - ${updated.nama_kejuaraan}" pada ${updated.ekstrakurikuler.nama}.`,
  });

  return formatPrestasi(updated);
};

const deletePrestasi = async ({ id, user, assignedEkskulIds }) => {
  const prestasi = await getPrestasiById({ id, user, assignedEkskulIds });

  await prisma.prestasi.delete({
    where: { id },
  });

  await recordActivityLog({
    userId: user.id,
    ekstrakurikulerId: prestasi.ekstrakurikulerId,
    modul: 'PRESTASI',
    aksi: 'HAPUS',
    deskripsi: `Menghapus data prestasi "${prestasi.peringkat} - ${prestasi.nama_kejuaraan}" dari ${prestasi.ekstrakurikuler.nama}.`,
  });
};

module.exports = {
  getAllPrestasi,
  getPrestasiById,
  createPrestasi,
  updatePrestasi,
  deletePrestasi,
};