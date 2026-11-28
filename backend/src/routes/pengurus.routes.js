const express = require('express');
const prisma = require('../config/database');
const ROLES = require('../constants/roles');
const { STATUS_KEANGGOTAAN } = require('../constants/status');
const MESSAGES = require('../constants/messages');
const { isAuthenticated } = require('../middlewares/auth.middleware');
const { attachAssignedEkskul } = require('../middlewares/assignment.middleware');
const { sendSuccess, sendError } = require('../helpers/response.helper');

const router = express.Router();
router.use(isAuthenticated, attachAssignedEkskul);

const assertEkskulAccess = (user, assignedEkskulIds, ekstrakurikulerId) => {
  if (
    user.role === ROLES.PENGELOLA &&
    !assignedEkskulIds?.includes(Number(ekstrakurikulerId))
  ) {
    const err = new Error(MESSAGES.FORBIDDEN_EKSKUL);
    err.statusCode = 403;
    throw err;
  }
};

// GET /api/pengurus
router.get('/', async (req, res, next) => {
  try {
    const { ekstrakurikuler_id } = req.query;
    const where = {};

    if (req.user.role === ROLES.PENGELOLA) {
      if (ekstrakurikuler_id) {
        assertEkskulAccess(req.user, req.assignedEkskulIds, ekstrakurikuler_id);
        where.ekstrakurikulerId = Number(ekstrakurikuler_id);
      } else {
        where.ekstrakurikulerId = { in: req.assignedEkskulIds || [] };
      }
    } else if (ekstrakurikuler_id) {
      where.ekstrakurikulerId = Number(ekstrakurikuler_id);
    }

    const list = await prisma.pengurusEkskul.findMany({
      where,
      orderBy: [{ ekstrakurikulerId: 'asc' }, { urutan: 'asc' }, { id: 'asc' }],
      include: {
        ekstrakurikuler: { select: { id: true, nama: true, guruPembina: true } },
        keanggotaan: {
          include: {
            siswa: { select: { id: true, nis: true, nama: true, kelas: true } },
          },
        },
      },
    });

    return sendSuccess(res, {
      message: 'Daftar pengurus ekstrakurikuler berhasil diambil.',
      data: list.map((item) => ({
        id: item.id,
        ekstrakurikuler_id: item.ekstrakurikulerId,
        keanggotaan_id: item.keanggotaanId,
        jabatan: item.jabatan,
        urutan: item.urutan,
        periode: item.periode,
        ekstrakurikuler: {
          id: item.ekstrakurikuler.id,
          nama: item.ekstrakurikuler.nama,
          guru_pembina: item.ekstrakurikuler.guruPembina,
        },
        siswa: item.keanggotaan.siswa,
      })),
    });
  } catch (error) {
    return next(error);
  }
});

// POST /api/pengurus
router.post('/', async (req, res, next) => {
  try {
    const { ekstrakurikuler_id, keanggotaan_id, jabatan, urutan, periode } = req.body;
    const ekskulId = Number(ekstrakurikuler_id);
    const anggotaId = Number(keanggotaan_id);

    if (!ekskulId || !anggotaId || !jabatan?.trim()) {
      return sendError(res, {
        statusCode: 400,
        message: 'Ekstrakurikuler, anggota, dan jabatan wajib diisi.',
      });
    }

    assertEkskulAccess(req.user, req.assignedEkskulIds, ekskulId);

    const anggota = await prisma.keanggotaan.findFirst({
      where: {
        id: anggotaId,
        ekstrakurikulerId: ekskulId,
        status: STATUS_KEANGGOTAAN.AKTIF,
      },
    });

    if (!anggota) {
      return sendError(res, {
        statusCode: 400,
        message: 'Siswa harus berstatus anggota aktif pada ekstrakurikuler tersebut.',
      });
    }

    const exists = await prisma.pengurusEkskul.findUnique({
      where: {
        ekstrakurikulerId_keanggotaanId: {
          ekstrakurikulerId: ekskulId,
          keanggotaanId: anggotaId,
        },
      },
    });

    if (exists) {
      return sendError(res, {
        statusCode: 409,
        message: 'Anggota ini sudah terdaftar dalam susunan pengurus ekstrakurikuler tersebut.',
      });
    }

    const created = await prisma.pengurusEkskul.create({
      data: {
        ekstrakurikulerId: ekskulId,
        keanggotaanId: anggotaId,
        jabatan: jabatan.trim(),
        urutan: Number(urutan) || 1,
        periode: periode?.trim() || null,
      },
    });

    return sendSuccess(res, {
      statusCode: 201,
      message: 'Pengurus ekstrakurikuler berhasil ditambahkan.',
      data: created,
    });
  } catch (error) {
    return next(error);
  }
});

// PUT /api/pengurus/:id
router.put('/:id', async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    const { jabatan, urutan, periode } = req.body;

    const current = await prisma.pengurusEkskul.findUnique({ where: { id } });
    if (!current) {
      return sendError(res, { statusCode: 404, message: MESSAGES.NOT_FOUND });
    }

    assertEkskulAccess(req.user, req.assignedEkskulIds, current.ekstrakurikulerId);

    if (!jabatan?.trim()) {
      return sendError(res, { statusCode: 400, message: 'Jabatan wajib diisi.' });
    }

    const updated = await prisma.pengurusEkskul.update({
      where: { id },
      data: {
        jabatan: jabatan.trim(),
        urutan: Number(urutan) || 1,
        periode: periode?.trim() || null,
      },
    });

    return sendSuccess(res, {
      message: 'Data pengurus berhasil diperbarui.',
      data: updated,
    });
  } catch (error) {
    return next(error);
  }
});

// DELETE /api/pengurus/:id
router.delete('/:id', async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    const current = await prisma.pengurusEkskul.findUnique({ where: { id } });
    if (!current) {
      return sendError(res, { statusCode: 404, message: MESSAGES.NOT_FOUND });
    }

    assertEkskulAccess(req.user, req.assignedEkskulIds, current.ekstrakurikulerId);

    await prisma.pengurusEkskul.delete({ where: { id } });
    return sendSuccess(res, {
      message: 'Pengurus berhasil dihapus dari susunan organisasi.',
    });
  } catch (error) {
    return next(error);
  }
});

module.exports = router;