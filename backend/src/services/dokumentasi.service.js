const prisma = require('../config/database');
const ROLES = require('../constants/roles');
const MESSAGES = require('../constants/messages');
const { deletePhysicalFile } = require('../helpers/file.helper');
const { recordActivityLog } = require('../helpers/activityLog.helper');

const checkPengelolaAccess = (user, assignedEkskulIds, ekstrakurikulerId) => {
  if (user.role === ROLES.PENGELOLA && !assignedEkskulIds?.includes(ekstrakurikulerId)) {
    const err = new Error(MESSAGES.FORBIDDEN_EKSKUL);
    err.statusCode = 403;
    throw err;
  }
};

const getDokumentasiByKegiatan = async ({ kegiatanId, user, assignedEkskulIds }) => {
  const kegiatan = await prisma.kegiatan.findUnique({
    where: { id: kegiatanId },
    select: { id: true, ekstrakurikulerId: true },
  });

  if (!kegiatan) {
    const err = new Error('Kegiatan tidak ditemukan.');
    err.statusCode = 404;
    throw err;
  }

  checkPengelolaAccess(user, assignedEkskulIds, kegiatan.ekstrakurikulerId);

  return prisma.dokumentasi.findMany({
    where: { kegiatanId },
    orderBy: { createdAt: 'desc' },
    include: {
      users: {
        select: { id: true, nama: true, role: true },
      },
    },
  });
};

const createDokumentasi = async ({ kegiatanId, payload, file, user, assignedEkskulIds }) => {
  const filePath = `/uploads/dokumentasi/${file.filename}`;

  try {
    const kegiatan = await prisma.kegiatan.findUnique({
      where: { id: kegiatanId },
      select: {
        id: true,
        nama: true,
        ekstrakurikulerId: true,
        ekstrakurikuler: { select: { nama: true } },
      },
    });

    if (!kegiatan) {
      const err = new Error('Kegiatan tidak ditemukan.');
      err.statusCode = 404;
      throw err;
    }

    checkPengelolaAccess(user, assignedEkskulIds, kegiatan.ekstrakurikulerId);

    const created = await prisma.dokumentasi.create({
      data: {
        kegiatanId,
        uploader_id: user.id,
        judul: payload.judul,
        deskripsi: payload.deskripsi || null,
        filePath,
        updated_at: new Date(),
      },
      include: {
        users: {
          select: { id: true, nama: true, role: true },
        },
      },
    });

    await recordActivityLog({
      userId: user.id,
      ekstrakurikulerId: kegiatan.ekstrakurikulerId,
      modul: 'DOKUMENTASI',
      aksi: 'UNGGAH',
      deskripsi: `Mengunggah dokumentasi "${created.judul}" untuk kegiatan "${kegiatan.nama}" (${kegiatan.ekstrakurikuler.nama}).`,
    });

    return created;
  } catch (error) {
    await deletePhysicalFile(filePath);
    throw error;
  }
};

const updateDokumentasi = async ({ id, payload, user, assignedEkskulIds }) => {
  const dok = await prisma.dokumentasi.findUnique({
    where: { id },
    include: {
      kegiatan: {
        select: {
          nama: true,
          ekstrakurikulerId: true,
          ekstrakurikuler: { select: { nama: true } },
        },
      },
    },
  });

  if (!dok) {
    const err = new Error(MESSAGES.NOT_FOUND);
    err.statusCode = 404;
    throw err;
  }

  checkPengelolaAccess(user, assignedEkskulIds, dok.kegiatan.ekstrakurikulerId);

  const updated = await prisma.dokumentasi.update({
    where: { id },
    data: {
      judul: payload.judul,
      deskripsi: payload.deskripsi !== undefined ? payload.deskripsi : dok.deskripsi,
      updated_at: new Date(),
    },
  });

  await recordActivityLog({
    userId: user.id,
    ekstrakurikulerId: dok.kegiatan.ekstrakurikulerId,
    modul: 'DOKUMENTASI',
    aksi: 'UBAH',
    deskripsi: `Memperbarui informasi dokumentasi "${updated.judul}" pada kegiatan "${dok.kegiatan.nama}" (${dok.kegiatan.ekstrakurikuler.nama}).`,
  });

  return updated;
};

const deleteDokumentasi = async ({ id, user, assignedEkskulIds }) => {
  const dok = await prisma.dokumentasi.findUnique({
    where: { id },
    include: {
      kegiatan: {
        select: {
          nama: true,
          ekstrakurikulerId: true,
          ekstrakurikuler: { select: { nama: true } },
        },
      },
    },
  });

  if (!dok) {
    const err = new Error(MESSAGES.NOT_FOUND);
    err.statusCode = 404;
    throw err;
  }

  checkPengelolaAccess(user, assignedEkskulIds, dok.kegiatan.ekstrakurikulerId);

  await prisma.dokumentasi.delete({
    where: { id },
  });

  await deletePhysicalFile(dok.filePath);

  await recordActivityLog({
    userId: user.id,
    ekstrakurikulerId: dok.kegiatan.ekstrakurikulerId,
    modul: 'DOKUMENTASI',
    aksi: 'HAPUS',
    deskripsi: `Menghapus dokumentasi "${dok.judul}" dari kegiatan "${dok.kegiatan.nama}" (${dok.kegiatan.ekstrakurikuler.nama}).`,
  });
};

module.exports = {
  getDokumentasiByKegiatan,
  createDokumentasi,
  updateDokumentasi,
  deleteDokumentasi,
};