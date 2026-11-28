const prisma = require('../config/database');
const ROLES = require('../constants/roles');
const MESSAGES = require('../constants/messages');
const {
  STATUS_EKSKUL,
  STATUS_KEANGGOTAAN,
  STATUS_PENDAFTARAN,
  STATUS_KEGIATAN,
} = require('../constants/status');
const { formatTanggalIndonesia, formatDateTimeIndonesia } = require('../helpers/date.helper');

const resolveEkskulFilter = (user, assignedEkskulIds, requestedEkskulId) => {
  if (user.role === ROLES.PENGELOLA) {
    if (requestedEkskulId) {
      const targetId = Number(requestedEkskulId);
      if (!assignedEkskulIds?.includes(targetId)) {
        const err = new Error(MESSAGES.FORBIDDEN_EKSKUL);
        err.statusCode = 403;
        throw err;
      }
      return targetId;
    }
    return { in: assignedEkskulIds || [] };
  }

  return requestedEkskulId ? Number(requestedEkskulId) : undefined;
};

const buildDateRangeFilter = (tanggalMulai, tanggalSelesai) => {
  if (!tanggalMulai && !tanggalSelesai) return undefined;
  const range = {};
  if (tanggalMulai) range.gte = new Date(`${tanggalMulai}T00:00:00+07:00`);
  if (tanggalSelesai) range.lte = new Date(`${tanggalSelesai}T23:59:59+07:00`);
  return range;
};

const getLaporanData = async ({ jenis, user, assignedEkskulIds, query }) => {
  const { ekstrakurikuler_id, status, tanggal_mulai, tanggal_selesai } = query;
  const ekskulFilter = resolveEkskulFilter(user, assignedEkskulIds, ekstrakurikuler_id);
  const dateRange = buildDateRangeFilter(tanggal_mulai, tanggal_selesai);

  switch (jenis) {
    // 1. Laporan Data Ekstrakurikuler
    case 'ekstrakurikuler': {
      const where = {};
      if (ekskulFilter !== undefined) where.id = ekskulFilter;
      if (status && Object.values(STATUS_EKSKUL).includes(status)) where.status = status;

      const list = await prisma.ekstrakurikuler.findMany({
        where,
        orderBy: { nama: 'asc' },
        include: {
          _count: {
            select: {
              keanggotaan: { where: { status: STATUS_KEANGGOTAAN.AKTIF } },
              kegiatan: true,
            },
          },
        },
      });

      return {
        title: 'Laporan Data Ekstrakurikuler',
        columns: [
          { header: 'No', key: 'no', width: 8 },
          { header: 'Nama Ekstrakurikuler', key: 'nama', width: 25 },
          { header: 'Kategori', key: 'kategori', width: 18 },
          { header: 'Jadwal', key: 'jadwal', width: 22 },
          { header: 'Lokasi', key: 'lokasi', width: 20 },
          { header: 'Guru Pembina', key: 'guru_pembina', width: 24 },
          { header: 'Anggota Aktif', key: 'anggota_aktif', width: 15 },
          { header: 'Status', key: 'status', width: 14 },
        ],
        rows: list.map((item, idx) => ({
          no: idx + 1,
          nama: item.nama,
          kategori: item.kategori,
          jadwal: item.jadwal || '-',
          lokasi: item.lokasi || '-',
          guru_pembina: item.guruPembina || '-',
          anggota_aktif: item._count.keanggotaan,
          status: item.status,
        })),
      };
    }

    // 2, 3, 4. Laporan Anggota (Semua / Aktif / Tidak Aktif)
    case 'anggota':
    case 'anggota-aktif':
    case 'anggota-tidak-aktif': {
      const where = {};
      if (ekskulFilter !== undefined) where.ekstrakurikulerId = ekskulFilter;
      if (dateRange) where.tanggal_diterima = dateRange;

      if (jenis === 'anggota-aktif') {
        where.status = STATUS_KEANGGOTAAN.AKTIF;
      } else if (jenis === 'anggota-tidak-aktif') {
        where.status = STATUS_KEANGGOTAAN.TIDAK_AKTIF;
      } else if (status && Object.values(STATUS_KEANGGOTAAN).includes(status)) {
        where.status = status;
      }

      const list = await prisma.keanggotaan.findMany({
        where,
        orderBy: { tanggal_diterima: 'desc' },
        include: {
          siswa: true,
          ekstrakurikuler: { select: { nama: true } },
        },
      });

      const titleMap = {
        anggota: 'Laporan Seluruh Anggota Ekstrakurikuler',
        'anggota-aktif': 'Laporan Anggota Aktif Ekstrakurikuler',
        'anggota-tidak-aktif': 'Laporan Anggota Tidak Aktif Ekstrakurikuler',
      };

      return {
        title: titleMap[jenis],
        columns: [
          { header: 'No', key: 'no', width: 8 },
          { header: 'NIS', key: 'nis', width: 16 },
          { header: 'Nama Siswa', key: 'nama', width: 25 },
          { header: 'Kelas', key: 'kelas', width: 14 },
          { header: 'L/P', key: 'jenis_kelamin', width: 8 },
          { header: 'Nomor HP', key: 'nomor_hp', width: 16 },
          { header: 'Ekstrakurikuler', key: 'ekstrakurikuler', width: 22 },
          { header: 'Tanggal Diterima', key: 'tanggal_diterima', width: 20 },
          { header: 'Status', key: 'status', width: 14 },
        ],
        rows: list.map((item, idx) => ({
          no: idx + 1,
          nis: item.siswa.nis,
          nama: item.siswa.nama,
          kelas: item.siswa.kelas,
          jenis_kelamin: item.siswa.jenisKelamin,
          nomor_hp: item.siswa.nomorHp,
          ekstrakurikuler: item.ekstrakurikuler.nama,
          tanggal_diterima: formatTanggalIndonesia(item.tanggal_diterima),
          status: item.status,
        })),
      };
    }

    // 5, 6, 7. Laporan Pendaftaran (Semua / Diterima / Ditolak)
    case 'pendaftaran':
    case 'pendaftaran-diterima':
    case 'pendaftaran-ditolak': {
      const where = {};
      if (ekskulFilter !== undefined) where.ekstrakurikulerId = ekskulFilter;
      if (dateRange) where.tanggalDaftar = dateRange;

      if (jenis === 'pendaftaran-diterima') {
        where.status = STATUS_PENDAFTARAN.DITERIMA;
      } else if (jenis === 'pendaftaran-ditolak') {
        where.status = STATUS_PENDAFTARAN.DITOLAK;
      } else if (status && Object.values(STATUS_PENDAFTARAN).includes(status)) {
        where.status = status;
      }

      const list = await prisma.pendaftaran.findMany({
        where,
        orderBy: { tanggalDaftar: 'desc' },
        include: {
          siswa: true,
          ekstrakurikuler: { select: { nama: true } },
        },
      });

      const titleMap = {
        pendaftaran: 'Laporan Seluruh Pendaftaran',
        'pendaftaran-diterima': 'Laporan Pendaftaran Diterima',
        'pendaftaran-ditolak': 'Laporan Pendaftaran Ditolak',
      };

      return {
        title: titleMap[jenis],
        columns: [
          { header: 'No', key: 'no', width: 8 },
          { header: 'NIS', key: 'nis', width: 16 },
          { header: 'Nama Siswa', key: 'nama', width: 25 },
          { header: 'Kelas', key: 'kelas', width: 14 },
          { header: 'Ekstrakurikuler', key: 'ekstrakurikuler', width: 22 },
          { header: 'Sumber', key: 'sumber', width: 12 },
          { header: 'Tanggal Daftar', key: 'tanggal_daftar', width: 20 },
          { header: 'Status', key: 'status', width: 14 },
        ],
        rows: list.map((item, idx) => ({
          no: idx + 1,
          nis: item.siswa.nis,
          nama: item.siswa.nama,
          kelas: item.siswa.kelas,
          ekstrakurikuler: item.ekstrakurikuler.nama,
          sumber: item.sumber,
          tanggal_daftar: formatDateTimeIndonesia(item.tanggalDaftar),
          status: item.status,
        })),
      };
    }

    // 8. Laporan Kegiatan
    case 'kegiatan': {
      const where = {};
      if (ekskulFilter !== undefined) where.ekstrakurikulerId = ekskulFilter;
      if (dateRange) where.tanggal = dateRange;
      if (status && Object.values(STATUS_KEGIATAN).includes(status)) where.status = status;

      const list = await prisma.kegiatan.findMany({
        where,
        orderBy: { tanggal: 'desc' },
        include: {
          ekstrakurikuler: { select: { nama: true } },
          _count: { select: { dokumentasi: true } },
        },
      });

      return {
        title: 'Laporan Kegiatan Ekstrakurikuler',
        columns: [
          { header: 'No', key: 'no', width: 8 },
          { header: 'Nama Kegiatan', key: 'nama', width: 28 },
          { header: 'Ekstrakurikuler', key: 'ekstrakurikuler', width: 22 },
          { header: 'Tanggal & Waktu', key: 'tanggal', width: 20 },
          { header: 'Lokasi', key: 'lokasi', width: 20 },
          { header: 'Jumlah Dok.', key: 'jumlah_dokumentasi', width: 14 },
          { header: 'Status', key: 'status', width: 14 },
        ],
        rows: list.map((item, idx) => ({
          no: idx + 1,
          nama: item.nama,
          ekstrakurikuler: item.ekstrakurikuler.nama,
          tanggal: formatDateTimeIndonesia(item.tanggal),
          lokasi: item.lokasi || '-',
          jumlah_dokumentasi: item._count.dokumentasi,
          status: item.status,
        })),
      };
    }

    // 9. Laporan Dokumentasi Kegiatan
    case 'dokumentasi': {
      const where = {};
      if (ekskulFilter !== undefined) {
        where.kegiatan = { ekstrakurikulerId: ekskulFilter };
      }
      if (dateRange) {
        where.createdAt = dateRange;
      }

      const list = await prisma.dokumentasi.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        include: {
          kegiatan: {
            select: {
              nama: true,
              ekstrakurikuler: { select: { nama: true } },
            },
          },
          uploader: { select: { nama: true } },
        },
      });

      return {
        title: 'Laporan Dokumentasi Kegiatan',
        columns: [
          { header: 'No', key: 'no', width: 8 },
          { header: 'Judul Dokumentasi', key: 'judul', width: 26 },
          { header: 'Nama Kegiatan', key: 'kegiatan', width: 26 },
          { header: 'Ekstrakurikuler', key: 'ekstrakurikuler', width: 20 },
          { header: 'Pengunggah', key: 'pengunggah', width: 20 },
          { header: 'Tanggal Upload', key: 'tanggal_upload', width: 20 },
          { header: 'Path File', key: 'file_path', width: 28 },
        ],
        rows: list.map((item, idx) => ({
          no: idx + 1,
          judul: item.judul,
          kegiatan: item.kegiatan.nama,
          ekstrakurikuler: item.kegiatan.ekstrakurikuler.nama,
          pengunggah: item.uploader?.nama || '-',
          tanggal_upload: formatDateTimeIndonesia(item.createdAt),
          file_path: item.filePath,
        })),
      };
    }

    default: {
      const err = new Error('Jenis laporan tidak valid.');
      err.statusCode = 400;
      throw err;
    }
  }
};

module.exports = {
  getLaporanData,
};