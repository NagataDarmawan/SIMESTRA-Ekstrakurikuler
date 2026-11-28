const prisma = require('../config/database');
const ROLES = require('../constants/roles');
const MESSAGES = require('../constants/messages');
const { STATUS_EKSKUL, STATUS_KEANGGOTAAN } = require('../constants/status');
const { recordActivityLog } = require('../helpers/activityLog.helper');

const EKSKUL_INCLUDE = {
  assignments: {
    include: {
      user: {
        select: { id: true, nama: true, email: true, isActive: true },
      },
    },
  },
  _count: {
    select: {
      keanggotaan: {
        where: { status: STATUS_KEANGGOTAAN.AKTIF },
      },
      kegiatan: true,
    },
  },
};

const formatEkskulResponse = (item, includeUpdatedAt = false) => ({
  id: item.id,
  nama: item.nama,
  kategori: item.kategori,
  deskripsi: item.deskripsi,
  jadwal: item.jadwal,
  lokasi: item.lokasi,
  guru_pembina: item.guruPembina,
  foto_url: item.fotoUrl,
  status: item.status,
  jumlah_anggota_aktif: item._count.keanggotaan,
  jumlah_kegiatan: item._count.kegiatan,
  pengelola: item.assignments.map((a) => a.user),
  created_at: item.createdAt,
  ...(includeUpdatedAt && { updated_at: item.updatedAt }),
});

const getAllEkskul = async ({ user, assignedEkskulIds, search, status }) => {
  const where = {};

  if (user.role === ROLES.PENGELOLA) {
    where.id = { in: assignedEkskulIds || [] };
  }

  if (search) {
    where.OR = [
      { nama: { contains: search } },
      { kategori: { contains: search } },
      { guruPembina: { contains: search } },
    ];
  }

  if (status && Object.values(STATUS_EKSKUL).includes(status)) {
    where.status = status;
  }

  const list = await prisma.ekstrakurikuler.findMany({
    where,
    orderBy: { createdAt: 'desc' },
    include: EKSKUL_INCLUDE,
  });

  return list.map((item) => formatEkskulResponse(item));
};

const getEkskulById = async (id) => {
  const item = await prisma.ekstrakurikuler.findUnique({
    where: { id },
    include: EKSKUL_INCLUDE,
  });

  if (!item) {
    const err = new Error(MESSAGES.NOT_FOUND);
    err.statusCode = 404;
    throw err;
  }

  return formatEkskulResponse(item, true);
};

const createEkskul = async (payload, userId = null) => {
  const created = await prisma.ekstrakurikuler.create({
    data: {
      nama: payload.nama,
      kategori: payload.kategori,
      deskripsi: payload.deskripsi || null,
      jadwal: payload.jadwal || null,
      lokasi: payload.lokasi || null,
      guruPembina: payload.guru_pembina || null,
      fotoUrl: payload.foto_url || null,
      status: payload.status || STATUS_EKSKUL.AKTIF,
    },
  });

  await recordActivityLog({
    userId,
    ekstrakurikulerId: created.id,
    modul: 'EKSKUL',
    aksi: 'TAMBAH',
    deskripsi: `Menambahkan unit ekstrakurikuler baru "${created.nama}" (Kategori: ${created.kategori}).`,
  });

  return created;
};

const updateEkskul = async (id, payload, userId = null) => {
  const existing = await prisma.ekstrakurikuler.findUnique({ where: { id } });
  if (!existing) {
    const err = new Error(MESSAGES.NOT_FOUND);
    err.statusCode = 404;
    throw err;
  }

  const updated = await prisma.ekstrakurikuler.update({
    where: { id },
    data: {
      nama: payload.nama,
      kategori: payload.kategori,
      deskripsi: payload.deskripsi !== undefined ? payload.deskripsi : existing.deskripsi,
      jadwal: payload.jadwal !== undefined ? payload.jadwal : existing.jadwal,
      lokasi: payload.lokasi !== undefined ? payload.lokasi : existing.lokasi,
      guruPembina:
        payload.guru_pembina !== undefined ? payload.guru_pembina : existing.guruPembina,
      fotoUrl: payload.foto_url !== undefined ? payload.foto_url : existing.fotoUrl,
      status: payload.status || existing.status,
    },
  });

  await recordActivityLog({
    userId,
    ekstrakurikulerId: id,
    modul: 'EKSKUL',
    aksi: 'UBAH',
    deskripsi: `Memperbarui profil ekstrakurikuler "${updated.nama}".`,
  });

  return updated;
};

const updateStatusEkskul = async (id, status, userId = null) => {
  const existing = await prisma.ekstrakurikuler.findUnique({ where: { id } });
  if (!existing) {
    const err = new Error(MESSAGES.NOT_FOUND);
    err.statusCode = 404;
    throw err;
  }

  const updated = await prisma.ekstrakurikuler.update({
    where: { id },
    data: { status },
  });

  await recordActivityLog({
    userId,
    ekstrakurikulerId: id,
    modul: 'EKSKUL',
    aksi: 'UBAH_STATUS',
    deskripsi: `Mengubah status ekstrakurikuler "${updated.nama}" menjadi ${status}.`,
  });

  return updated;
};

const assignPengelolaToEkskul = async (ekskulId, userIds, actorUserId = null) => {
  const existing = await prisma.ekstrakurikuler.findUnique({ where: { id: ekskulId } });
  if (!existing) {
    const err = new Error(MESSAGES.NOT_FOUND);
    err.statusCode = 404;
    throw err;
  }

  const uniqueUserIds = [...new Set(userIds.map(Number).filter(Boolean))];
  let validPengelola = [];

  if (uniqueUserIds.length > 0) {
    validPengelola = await prisma.user.findMany({
      where: {
        id: { in: uniqueUserIds },
        role: ROLES.PENGELOLA,
      },
      select: { id: true, nama: true },
    });

    if (validPengelola.length !== uniqueUserIds.length) {
      const err = new Error('Sebagian ID pengguna tidak valid atau bukan role PENGELOLA.');
      err.statusCode = 400;
      throw err;
    }

    const conflictingAssignments = await prisma.pengelolaEkskul.findMany({
      where: {
        userId: { in: uniqueUserIds },
        ekstrakurikulerId: { not: ekskulId },
      },
      include: {
        user: { select: { nama: true } },
        ekstrakurikuler: { select: { nama: true } },
      },
    });

    if (conflictingAssignments.length > 0) {
      const detail = conflictingAssignments
        .map((c) => `${c.user.nama} (${c.ekstrakurikuler.nama})`)
        .join(', ');
      const err = new Error(
        `Akun pengelola berikut sudah ditugaskan di ekstrakurikuler lain: ${detail}.`
      );
      err.statusCode = 400;
      throw err;
    }
  }

  await prisma.$transaction(async (tx) => {
    await tx.pengelolaEkskul.deleteMany({
      where: { ekstrakurikulerId: ekskulId },
    });

    if (uniqueUserIds.length > 0) {
      await tx.pengelolaEkskul.createMany({
        data: uniqueUserIds.map((userId) => ({
          userId,
          ekstrakurikulerId: ekskulId,
        })),
      });
    }

    const namaPengelola =
      validPengelola.length > 0
        ? validPengelola.map((p) => p.nama).join(', ')
        : 'Tidak ada (dikosongkan)';

    await recordActivityLog(
      {
        userId: actorUserId,
        ekstrakurikulerId: ekskulId,
        modul: 'EKSKUL',
        aksi: 'PENUGASAN',
        deskripsi: `Memperbarui penugasan pengelola pada "${existing.nama}": ${namaPengelola}.`,
      },
      tx
    );
  });

  return getEkskulById(ekskulId);
};

module.exports = {
  getAllEkskul,
  getEkskulById,
  createEkskul,
  updateEkskul,
  updateStatusEkskul,
  assignPengelolaToEkskul,
};