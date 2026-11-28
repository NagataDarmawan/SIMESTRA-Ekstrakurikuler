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

const formatPengurus = (item) => ({
  id: item.id,
  ekstrakurikuler_id: item.ekstrakurikulerId,
  keanggotaan_id: item.keanggotaan_id,
  jabatan: item.jabatan,
  urutan: item.urutan,
  periode: item.periode,
  created_at: item.createdAt,
  updated_at: item.updatedAt,
  ekstrakurikuler: item.ekstrakurikuler
    ? {
        id: item.ekstrakurikuler.id,
        nama: item.ekstrakurikuler.nama,
        guru_pembina: item.ekstrakurikuler.guruPembina,
      }
    : undefined,
  siswa: item.keanggotaan?.siswa
    ? {
        id: item.keanggotaan.siswa.id,
        nis: item.keanggotaan.siswa.nis,
        nama: item.keanggotaan.siswa.nama,
        kelas: item.keanggotaan.siswa.kelas,
      }
    : undefined,
});

const getAllPengurus = async ({ user, assignedEkskulIds, query }) => {
  const { ekstrakurikuler_id, search } = query;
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

  if (search) {
    where.OR = [
      { jabatan: { contains: search } },
      { keanggotaan: { siswa: { nama: { contains: search } } } },
      { keanggotaan: { siswa: { nis: { contains: search } } } },
    ];
  }

  const list = await prisma.pengurusEkskul.findMany({
    where,
    orderBy: [{ ekstrakurikulerId: 'asc' }, { urutan: 'asc' }, { id: 'asc' }],
    include: {
      ekstrakurikuler: {
        select: { id: true, nama: true, guruPembina: true },
      },
      keanggotaan: {
        include: {
          siswa: {
            select: { id: true, nis: true, nama: true, kelas: true },
          },
        },
      },
    },
  });

  return list.map(formatPengurus);
};

const getPengurusById = async ({ id, user, assignedEkskulIds }) => {
  const pengurus = await prisma.pengurusEkskul.findUnique({
    where: { id },
    include: {
      ekstrakurikuler: {
        select: { id: true, nama: true, guruPembina: true },
      },
      keanggotaan: {
        include: {
          siswa: {
            select: { id: true, nis: true, nama: true, kelas: true },
          },
        },
      },
    },
  });

  if (!pengurus) {
    const err = new Error(MESSAGES.NOT_FOUND);
    err.statusCode = 404;
    throw err;
  }

  checkPengelolaAccess(user, assignedEkskulIds, pengurus.ekstrakurikulerId);
  return pengurus;
};

const createPengurus = async ({ payload, user, assignedEkskulIds }) => {
  checkPengelolaAccess(user, assignedEkskulIds, payload.ekstrakurikuler_id);

  const anggota = await prisma.keanggotaan.findFirst({
    where: {
      id: payload.keanggotaan_id,
      ekstrakurikulerId: payload.ekstrakurikuler_id,
      status: STATUS_KEANGGOTAAN.AKTIF,
    },
  });

  if (!anggota) {
    const err = new Error('Siswa harus berstatus anggota aktif pada ekstrakurikuler tersebut.');
    err.statusCode = 400;
    throw err;
  }

  const existingAnggota = await prisma.pengurusEkskul.findUnique({
    where: {
      ekstrakurikulerId_keanggotaan_id: {
        ekstrakurikulerId: payload.ekstrakurikuler_id,
        keanggotaan_id: payload.keanggotaan_id,
      },
    },
  });

  if (existingAnggota) {
    const err = new Error('Anggota ini sudah terdaftar dalam susunan organisasi ekstrakurikuler tersebut.');
    err.statusCode = 409;
    throw err;
  }

  const existingUrutan = await prisma.pengurusEkskul.findFirst({
    where: {
      ekstrakurikulerId: payload.ekstrakurikuler_id,
      urutan: payload.urutan,
    },
    include: {
      keanggotaan: { include: { siswa: { select: { nama: true } } } },
    },
  });

  if (existingUrutan) {
    const err = new Error(
      `Urutan tampil ${payload.urutan} sudah digunakan oleh ${existingUrutan.jabatan} (${existingUrutan.keanggotaan.siswa.nama}).`
    );
    err.statusCode = 409;
    throw err;
  }

  const created = await prisma.pengurusEkskul.create({
    data: {
      ekstrakurikulerId: payload.ekstrakurikuler_id,
      keanggotaan_id: payload.keanggotaan_id,
      jabatan: payload.jabatan,
      urutan: payload.urutan,
      periode: payload.periode,
    },
    include: {
      ekstrakurikuler: {
        select: { id: true, nama: true, guruPembina: true },
      },
      keanggotaan: {
        include: {
          siswa: {
            select: { id: true, nis: true, nama: true, kelas: true },
          },
        },
      },
    },
  });

  await recordActivityLog({
    userId: user.id,
    ekstrakurikulerId: created.ekstrakurikulerId,
    modul: 'PENGURUS',
    aksi: 'TAMBAH',
    deskripsi: `Menambahkan ${created.keanggotaan.siswa.nama} sebagai ${created.jabatan} pada ${created.ekstrakurikuler.nama}.`,
  });

  return formatPengurus(created);
};

const updatePengurus = async ({ id, payload, user, assignedEkskulIds }) => {
  const current = await getPengurusById({ id, user, assignedEkskulIds });

  const existingUrutan = await prisma.pengurusEkskul.findFirst({
    where: {
      ekstrakurikulerId: current.ekstrakurikulerId,
      urutan: payload.urutan,
      id: { not: id },
    },
    include: {
      keanggotaan: { include: { siswa: { select: { nama: true } } } },
    },
  });

  if (existingUrutan) {
    const err = new Error(
      `Urutan tampil ${payload.urutan} sudah digunakan oleh ${existingUrutan.jabatan} (${existingUrutan.keanggotaan.siswa.nama}).`
    );
    err.statusCode = 409;
    throw err;
  }

  const updated = await prisma.pengurusEkskul.update({
    where: { id },
    data: {
      jabatan: payload.jabatan,
      urutan: payload.urutan,
      periode: payload.periode,
    },
    include: {
      ekstrakurikuler: {
        select: { id: true, nama: true, guruPembina: true },
      },
      keanggotaan: {
        include: {
          siswa: {
            select: { id: true, nis: true, nama: true, kelas: true },
          },
        },
      },
    },
  });

  await recordActivityLog({
    userId: user.id,
    ekstrakurikulerId: updated.ekstrakurikulerId,
    modul: 'PENGURUS',
    aksi: 'UBAH',
    deskripsi: `Memperbarui jabatan pengurus ${updated.keanggotaan.siswa.nama} menjadi ${updated.jabatan} pada ${updated.ekstrakurikuler.nama}.`,
  });

  return formatPengurus(updated);
};

const deletePengurus = async ({ id, user, assignedEkskulIds }) => {
  const pengurus = await getPengurusById({ id, user, assignedEkskulIds });

  await prisma.pengurusEkskul.delete({
    where: { id },
  });

  await recordActivityLog({
    userId: user.id,
    ekstrakurikulerId: pengurus.ekstrakurikulerId,
    modul: 'PENGURUS',
    aksi: 'HAPUS',
    deskripsi: `Menghapus ${pengurus.keanggotaan.siswa.nama} (${pengurus.jabatan}) dari susunan organisasi ${pengurus.ekstrakurikuler.nama}.`,
  });
};

module.exports = {
  getAllPengurus,
  getPengurusById,
  createPengurus,
  updatePengurus,
  deletePengurus,
};