const prisma = require('../config/database');
const ROLES = require('../constants/roles');
const { STATUS_PENDAFTARAN, STATUS_KEANGGOTAAN } = require('../constants/status');

const getDashboardData = async ({ user, assignedEkskulIds }) => {
  if (user.role === ROLES.SUPERADMIN) {
    const [
      totalEkskul,
      totalPengelola,
      totalAnggotaAktif,
      totalPendaftaranMenunggu,
      totalKegiatan,
      ekskulList,
      pendaftaranGroup,
      kegiatanTerbaru,
    ] = await Promise.all([
      prisma.ekstrakurikuler.count(),
      prisma.user.count({ where: { role: ROLES.PENGELOLA } }),
      prisma.keanggotaan.count({ where: { status: STATUS_KEANGGOTAAN.AKTIF } }),
      prisma.pendaftaran.count({ where: { status: STATUS_PENDAFTARAN.MENUNGGU } }),
      prisma.kegiatan.count(),
      prisma.ekstrakurikuler.findMany({
        orderBy: { nama: 'asc' },
        select: {
          id: true,
          nama: true,
          status: true,
          _count: {
            select: {
              keanggotaan: { where: { status: STATUS_KEANGGOTAAN.AKTIF } },
            },
          },
        },
      }),
      prisma.pendaftaran.groupBy({
        by: ['status'],
        _count: { id: true },
      }),
      prisma.kegiatan.findMany({
        orderBy: { tanggal: 'desc' },
        take: 5,
        include: {
          ekstrakurikuler: { select: { id: true, nama: true } },
        },
      }),
    ]);

    const ringkasanPendaftaran = {
      MENUNGGU: 0,
      DITERIMA: 0,
      DITOLAK: 0,
    };

    pendaftaranGroup.forEach((item) => {
      ringkasanPendaftaran[item.status] = item._count.id;
    });

    return {
      total_ekstrakurikuler: totalEkskul,
      total_pengelola: totalPengelola,
      total_anggota_aktif: totalAnggotaAktif,
      total_pendaftaran_menunggu: totalPendaftaranMenunggu,
      total_kegiatan: totalKegiatan,
      ringkasan_anggota_per_ekskul: ekskulList.map((e) => ({
        id: e.id,
        nama: e.nama,
        status: e.status,
        jumlah_anggota_aktif: e._count.keanggotaan,
      })),
      ringkasan_pendaftaran: ringkasanPendaftaran,
      kegiatan_terbaru: kegiatanTerbaru,
    };
  }

  // Dashboard khusus PENGELOLA (terfilter sesuai ekskul yang ditugaskan)
  const ekskulFilter = { in: assignedEkskulIds || [] };

  const [
    totalAnggotaEkskul,
    totalAnggotaAktif,
    pendaftaranMenunggu,
    totalKegiatan,
    kegiatanTerbaru,
  ] = await Promise.all([
    prisma.keanggotaan.count({
      where: { ekstrakurikulerId: ekskulFilter },
    }),
    prisma.keanggotaan.count({
      where: {
        ekstrakurikulerId: ekskulFilter,
        status: STATUS_KEANGGOTAAN.AKTIF,
      },
    }),
    prisma.pendaftaran.count({
      where: {
        ekstrakurikulerId: ekskulFilter,
        status: STATUS_PENDAFTARAN.MENUNGGU,
      },
    }),
    prisma.kegiatan.count({
      where: { ekstrakurikulerId: ekskulFilter },
    }),
    prisma.kegiatan.findMany({
      where: { ekstrakurikulerId: ekskulFilter },
      orderBy: { tanggal: 'desc' },
      take: 5,
      include: {
        ekstrakurikuler: { select: { id: true, nama: true } },
      },
    }),
  ]);

  return {
    total_anggota_ekskul: totalAnggotaEkskul,
    total_anggota_aktif: totalAnggotaAktif,
    pendaftaran_menunggu: pendaftaranMenunggu,
    total_kegiatan: totalKegiatan,
    kegiatan_terbaru: kegiatanTerbaru,
  };
};

module.exports = {
  getDashboardData,
};