const prisma = require('../config/database');
const ROLES = require('../constants/roles');
const MESSAGES = require('../constants/messages');

const getAllActivityLogs = async ({ user, assignedEkskulIds, query }) => {
  const { search, modul, ekstrakurikuler_id, page = 1, limit = 20 } = query;
  const where = {};

  if (user.role === ROLES.PENGELOLA) {
    const allowedIds = assignedEkskulIds || [];
    if (ekstrakurikuler_id) {
      const targetId = Number(ekstrakurikuler_id);
      if (!allowedIds.includes(targetId)) {
        const err = new Error(MESSAGES.FORBIDDEN_EKSKUL);
        err.statusCode = 403;
        throw err;
      }
      where.ekstrakurikulerId = targetId;
    } else {
      where.ekstrakurikulerId = { in: allowedIds };
    }
  } else if (ekstrakurikuler_id) {
    where.ekstrakurikulerId = Number(ekstrakurikuler_id);
  }

  if (modul) {
    where.modul = modul;
  }

  if (search) {
    where.OR = [
      { deskripsi: { contains: search } },
      { user: { nama: { contains: search } } },
    ];
  }

  const take = Math.min(Number(limit) || 20, 100);
  const skip = (Math.max(Number(page) || 1, 1) - 1) * take;

  const [total, items] = await Promise.all([
    prisma.logAktivitas.count({ where }),
    prisma.logAktivitas.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      skip,
      take,
      include: {
        user: {
          select: { id: true, nama: true, role: true },
        },
        ekstrakurikuler: {
          select: { id: true, nama: true },
        },
      },
    }),
  ]);

  return {
    items: items.map((log) => ({
      id: log.id,
      modul: log.modul,
      aksi: log.aksi,
      deskripsi: log.deskripsi,
      created_at: log.createdAt,
      pelaku: log.user || { id: null, nama: 'Sistem / Pendaftar Online', role: 'PUBLIK' },
      ekstrakurikuler: log.ekstrakurikuler,
    })),
    pagination: {
      page: Number(page) || 1,
      limit: take,
      total,
      total_pages: Math.ceil(total / take),
    },
  };
};

module.exports = { getAllActivityLogs };