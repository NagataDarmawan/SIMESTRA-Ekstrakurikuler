const prisma = require('../config/database');
const ROLES = require('../constants/roles');
const MESSAGES = require('../constants/messages');
const { STATUS_KEGIATAN } = require('../constants/status');
const { deletePhysicalFile } = require('../helpers/file.helper');
const { recordActivityLog } = require('../helpers/activityLog.helper');

const checkPengelolaAccess = (user, assignedEkskulIds, ekstrakurikulerId) => {
  if (user.role === ROLES.PENGELOLA && !assignedEkskulIds?.includes(ekstrakurikulerId)) {
    const err = new Error(MESSAGES.FORBIDDEN_EKSKUL);
    err.statusCode = 403;
    throw err;
  }
};

const getAllKegiatan = async ({ user, assignedEkskulIds, query }) => {
  const { search, ekstrakurikuler_id, status, tanggal_mulai, tanggal_selesai } = query;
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

  if (status && Object.values(STATUS_KEGIATAN).includes(status)) {
    where.status = status;
  }

  if (tanggal_mulai || tanggal_selesai) {
    where.tanggal = {};
    if (tanggal_mulai) {
      where.tanggal.gte = new Date(`${tanggal_mulai}T00:00:00+07:00`);
    }
    if (tanggal_selesai) {
      where.tanggal.lte = new Date(`${tanggal_selesai}T23:59:59+07:00`);
    }
  }

  if (search) {
    where.OR = [
      { nama: { contains: search } },
      { lokasi: { contains: search } },
      { deskripsi: { contains: search } },
    ];
  }

  return prisma.kegiatan.findMany({
    where,
    orderBy: { tanggal: 'desc' },
    include: {
      ekstrakurikuler: {
        select: { id: true, nama: true, kategori: true },
      },
      _count: {
        select: { dokumentasi: true },
      },
    },
  });
};

const getKegiatanById = async ({ id, user, assignedEkskulIds }) => {
  const kegiatan = await prisma.kegiatan.findUnique({
    where: { id },
    include: {
      ekstrakurikuler: {
        select: { id: true, nama: true, kategori: true },
      },
      dokumentasi: {
        orderBy: { createdAt: 'desc' },
        include: {
          uploader: {
            select: { id: true, nama: true, role: true },
          },
        },
      },
    },
  });

  if (!kegiatan) {
    const err = new Error(MESSAGES.NOT_FOUND);
    err.statusCode = 404;
    throw err;
  }

  checkPengelolaAccess(user, assignedEkskulIds, kegiatan.ekstrakurikulerId);
  return kegiatan;
};

const createKegiatan = async ({ payload, user, assignedEkskulIds }) => {
  checkPengelolaAccess(user, assignedEkskulIds, payload.ekstrakurikuler_id);

  const ekskul = await prisma.ekstrakurikuler.findUnique({
    where: { id: payload.ekstrakurikuler_id },
  });

  if (!ekskul) {
    const err = new Error('Ekstrakurikuler tidak ditemukan.');
    err.statusCode = 404;
    throw err;
  }

  const created = await prisma.kegiatan.create({
    data: {
      ekstrakurikulerId: payload.ekstrakurikuler_id,
      nama: payload.nama,
      tanggal: new Date(payload.tanggal),
      lokasi: payload.lokasi || null,
      deskripsi: payload.deskripsi || null,
      status: payload.status || STATUS_KEGIATAN.RENCANA,
    },
    include: {
      ekstrakurikuler: { select: { id: true, nama: true } },
    },
  });

  await recordActivityLog({
    userId: user.id,
    ekstrakurikulerId: created.ekstrakurikulerId,
    modul: 'KEGIATAN',
    aksi: 'TAMBAH',
    deskripsi: `Menambahkan agenda kegiatan "${created.nama}" pada ${created.ekstrakurikuler.nama}.`,
  });

  return created;
};

const updateKegiatan = async ({ id, payload, user, assignedEkskulIds }) => {
  const existing = await getKegiatanById({ id, user, assignedEkskulIds });

  const updated = await prisma.kegiatan.update({
    where: { id },
    data: {
      nama: payload.nama,
      tanggal: new Date(payload.tanggal),
      lokasi: payload.lokasi !== undefined ? payload.lokasi : existing.lokasi,
      deskripsi: payload.deskripsi !== undefined ? payload.deskripsi : existing.deskripsi,
      status: payload.status || existing.status,
    },
    include: {
      ekstrakurikuler: { select: { id: true, nama: true } },
    },
  });

  await recordActivityLog({
    userId: user.id,
    ekstrakurikulerId: updated.ekstrakurikulerId,
    modul: 'KEGIATAN',
    aksi: 'UBAH',
    deskripsi: `Memperbarui agenda kegiatan "${updated.nama}" pada ${updated.ekstrakurikuler.nama}.`,
  });

  return updated;
};

const updateStatusKegiatan = async ({ id, status, user, assignedEkskulIds }) => {
  await getKegiatanById({ id, user, assignedEkskulIds });

  const updated = await prisma.kegiatan.update({
    where: { id },
    data: { status },
    include: {
      ekstrakurikuler: { select: { id: true, nama: true } },
    },
  });

  await recordActivityLog({
    userId: user.id,
    ekstrakurikulerId: updated.ekstrakurikulerId,
    modul: 'KEGIATAN',
    aksi: 'UBAH_STATUS',
    deskripsi: `Mengubah status kegiatan "${updated.nama}" (${updated.ekstrakurikuler.nama}) menjadi ${status}.`,
  });

  return updated;
};

const deleteKegiatan = async ({ id, user, assignedEkskulIds }) => {
  const kegiatan = await getKegiatanById({ id, user, assignedEkskulIds });

  // Bab 11.4: Hapus file fisik dokumentasi terkait di storage sebelum menghapus kegiatan
  for (const dok of kegiatan.dokumentasi) {
    await deletePhysicalFile(dok.filePath);
  }

  await prisma.kegiatan.delete({
    where: { id },
  });

  await recordActivityLog({
    userId: user.id,
    ekstrakurikulerId: kegiatan.ekstrakurikulerId,
    modul: 'KEGIATAN',
    aksi: 'HAPUS',
    deskripsi: `Menghapus agenda kegiatan "${kegiatan.nama}" dari ${kegiatan.ekstrakurikuler.nama}.`,
  });
};

module.exports = {
  getAllKegiatan,
  getKegiatanById,
  createKegiatan,
  updateKegiatan,
  updateStatusKegiatan,
  deleteKegiatan,
};