const bcrypt = require('bcrypt');
const prisma = require('../config/database');
const ROLES = require('../constants/roles');
const MESSAGES = require('../constants/messages');
const { recordActivityLog } = require('../helpers/activityLog.helper');

const findPengelolaOrThrow = async (id) => {
  const user = await prisma.user.findFirst({
    where: { id, role: ROLES.PENGELOLA },
  });

  if (!user) {
    const err = new Error(MESSAGES.NOT_FOUND);
    err.statusCode = 404;
    throw err;
  }

  return user;
};

const normalizeAndValidateEkskulIds = async (ekskulIds = []) => {
  const uniqueEkskulIds = [...new Set(ekskulIds.map(Number).filter(Boolean))];

  if (uniqueEkskulIds.length > 1) {
    const err = new Error('Satu akun pengelola hanya dapat ditugaskan ke maksimal 1 ekstrakurikuler.');
    err.statusCode = 400;
    throw err;
  }

  if (uniqueEkskulIds.length === 1) {
    const found = await prisma.ekstrakurikuler.findUnique({
      where: { id: uniqueEkskulIds[0] },
      select: { id: true },
    });

    if (!found) {
      const err = new Error('ID ekstrakurikuler tidak ditemukan.');
      err.statusCode = 400;
      throw err;
    }
  }

  return uniqueEkskulIds;
};

const getAllPengelola = async ({ search, is_active }) => {
  const where = { role: ROLES.PENGELOLA };

  if (search) {
    where.OR = [
      { nama: { contains: search } },
      { email: { contains: search } },
    ];
  }

  if (is_active !== undefined && is_active !== '') {
    where.isActive = is_active === 'true' || is_active === true;
  }

  const users = await prisma.user.findMany({
    where,
    orderBy: { createdAt: 'desc' },
    select: {
      id: true,
      nama: true,
      email: true,
      role: true,
      isActive: true,
      createdAt: true,
      assignments: {
        include: {
          ekstrakurikuler: {
            select: { id: true, nama: true, status: true },
          },
        },
      },
    },
  });

  return users.map((user) => ({
    id: user.id,
    nama: user.nama,
    email: user.email,
    role: user.role,
    is_active: user.isActive,
    created_at: user.createdAt,
    assigned_ekskul: user.assignments ? [user.assignments.ekstrakurikuler] : [],
  }));
};

const createPengelola = async ({ nama, email, password, ekskul_ids = [] }, actorUserId = null) => {
  const existingUser = await prisma.user.findUnique({ where: { email } });
  if (existingUser) {
    const err = new Error('Email sudah terdaftar pada sistem.');
    err.statusCode = 409;
    throw err;
  }

  const uniqueEkskulIds = await normalizeAndValidateEkskulIds(ekskul_ids);
  const hashedPassword = await bcrypt.hash(password, 10);

  const created = await prisma.user.create({
    data: {
      nama,
      email,
      password: hashedPassword,
      role: ROLES.PENGELOLA,
      isActive: true,
      ...(uniqueEkskulIds.length === 1
        ? {
            assignments: {
              create: { ekstrakurikulerId: uniqueEkskulIds[0] },
            },
          }
        : {}),
    },
    select: {
      id: true,
      nama: true,
      email: true,
      role: true,
      isActive: true,
      assignments: {
        include: {
          ekstrakurikuler: { select: { id: true, nama: true } },
        },
      },
    },
  });

  const assignedEkskul = created.assignments ? [created.assignments.ekstrakurikuler] : [];

  await recordActivityLog({
    userId: actorUserId,
    ekstrakurikulerId: uniqueEkskulIds[0] || null,
    modul: 'PENGELOLA',
    aksi: 'TAMBAH',
    deskripsi: `Membuat akun pengelola baru "${created.nama}" (${created.email})${
      assignedEkskul.length > 0 ? ` untuk ${assignedEkskul[0].nama}` : ''
    }.`,
  });

  return {
    id: created.id,
    nama: created.nama,
    email: created.email,
    role: created.role,
    is_active: created.isActive,
    assigned_ekskul: assignedEkskul,
  };
};

const updatePengelola = async (id, { nama, email }, actorUserId = null) => {
  const user = await findPengelolaOrThrow(id);

  if (email !== user.email) {
    const emailUsed = await prisma.user.findUnique({ where: { email } });
    if (emailUsed) {
      const err = new Error('Email sudah digunakan akun lain.');
      err.statusCode = 409;
      throw err;
    }
  }

  const updated = await prisma.user.update({
    where: { id },
    data: { nama, email },
    select: {
      id: true,
      nama: true,
      email: true,
      role: true,
      isActive: true,
    },
  });

  await recordActivityLog({
    userId: actorUserId,
    ekstrakurikulerId: null,
    modul: 'PENGELOLA',
    aksi: 'UBAH',
    deskripsi: `Memperbarui profil akun pengelola "${updated.nama}" (${updated.email}).`,
  });

  return {
    id: updated.id,
    nama: updated.nama,
    email: updated.email,
    role: updated.role,
    is_active: updated.isActive,
  };
};

const resetPasswordPengelola = async (id, newPassword, actorUserId = null) => {
  const user = await findPengelolaOrThrow(id);
  const hashedPassword = await bcrypt.hash(newPassword, 10);

  await prisma.user.update({
    where: { id },
    data: { password: hashedPassword },
  });

  await recordActivityLog({
    userId: actorUserId,
    ekstrakurikulerId: null,
    modul: 'PENGELOLA',
    aksi: 'RESET_PASSWORD',
    deskripsi: `Mereset kata sandi akun pengelola "${user.nama}" (${user.email}).`,
  });
};

const updateStatusPengelola = async (id, isActive, actorUserId = null) => {
  await findPengelolaOrThrow(id);

  const updated = await prisma.user.update({
    where: { id },
    data: { isActive },
    select: { id: true, nama: true, isActive: true },
  });

  await recordActivityLog({
    userId: actorUserId,
    ekstrakurikulerId: null,
    modul: 'PENGELOLA',
    aksi: 'UBAH_STATUS',
    deskripsi: `${isActive ? 'Mengaktifkan' : 'Menonaktifkan'} akun pengelola "${updated.nama}".`,
  });

  return {
    id: updated.id,
    nama: updated.nama,
    is_active: updated.isActive,
  };
};

const updatePenugasanPengelola = async (id, ekskulIds, actorUserId = null) => {
  const user = await findPengelolaOrThrow(id);
  const uniqueEkskulIds = await normalizeAndValidateEkskulIds(ekskulIds);

  await prisma.$transaction(async (tx) => {
    await tx.pengelolaEkskul.deleteMany({
      where: { userId: id },
    });

    if (uniqueEkskulIds.length === 1) {
      await tx.pengelolaEkskul.create({
        data: {
          userId: id,
          ekstrakurikulerId: uniqueEkskulIds[0],
        },
      });
    }
  });

  const assignment = await prisma.pengelolaEkskul.findUnique({
    where: { userId: id },
    include: {
      ekstrakurikuler: { select: { id: true, nama: true } },
    },
  });

  await recordActivityLog({
    userId: actorUserId,
    ekstrakurikulerId: uniqueEkskulIds[0] || null,
    modul: 'PENGELOLA',
    aksi: 'PENUGASAN',
    deskripsi: `Memperbarui penugasan akun pengelola "${user.nama}" ke ${
      assignment ? assignment.ekstrakurikuler.nama : 'tidak ada unit'
    }.`,
  });

  return {
    user_id: id,
    assigned_ekskul: assignment ? [assignment.ekstrakurikuler] : [],
  };
};

module.exports = {
  getAllPengelola,
  createPengelola,
  updatePengelola,
  resetPasswordPengelola,
  updateStatusPengelola,
  updatePenugasanPengelola,
};