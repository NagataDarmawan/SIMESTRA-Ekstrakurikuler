const express = require('express');
const prisma = require('../config/database');
const pendaftaranController = require('../controllers/pendaftaran.controller');
const { validatePendaftaranPayload } = require('../validators/pendaftaran.validator');
const { STATUS_EKSKUL, STATUS_KEANGGOTAAN } = require('../constants/status');
const MESSAGES = require('../constants/messages');
const { sendSuccess, sendError } = require('../helpers/response.helper');

const router = express.Router();

const mapDokumentasi = (list = []) =>
  list.map((d) => ({
    id: d.id,
    judul: d.judul,
    deskripsi: d.deskripsi,
    file_path: d.filePath,
  }));

const mapPrestasi = (pr) => ({
  id: pr.id,
  nama_kejuaraan: pr.namaKejuaraan,
  peringkat: pr.peringkat,
  tingkat: pr.tingkat,
  penyelenggara: pr.penyelenggara,
  tanggal: pr.tanggal,
  nama_peraih: pr.namaPeraih,
});

// 1. Daftar ekstrakurikuler aktif
router.get('/ekstrakurikuler', async (req, res, next) => {
  try {
    const { search, kategori } = req.query;
    const where = { status: STATUS_EKSKUL.AKTIF };

    if (kategori) {
      where.kategori = kategori;
    }

    if (search) {
      where.OR = [
        { nama: { contains: search } },
        { kategori: { contains: search } },
        { deskripsi: { contains: search } },
      ];
    }

    const list = await prisma.ekstrakurikuler.findMany({
      where,
      orderBy: { nama: 'asc' },
      include: {
        _count: {
          select: {
            keanggotaan: { where: { status: STATUS_KEANGGOTAAN.AKTIF } },
          },
        },
      },
    });

    return sendSuccess(res, {
      message: 'Daftar ekstrakurikuler aktif berhasil diambil.',
      data: list.map((item) => ({
        id: item.id,
        nama: item.nama,
        kategori: item.kategori,
        deskripsi: item.deskripsi,
        jadwal: item.jadwal,
        lokasi: item.lokasi,
        guru_pembina: item.guruPembina,
        foto_url: item.fotoUrl,
        jumlah_anggota_aktif: item._count.keanggotaan,
      })),
    });
  } catch (error) {
    return next(error);
  }
});

// 2. Detail ekstrakurikuler aktif beserta susunan organisasi, anggota, prestasi & kegiatan
router.get('/ekstrakurikuler/:id', async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    const item = await prisma.ekstrakurikuler.findFirst({
      where: {
        id,
        status: STATUS_EKSKUL.AKTIF,
      },
      include: {
        keanggotaan: {
          where: { status: STATUS_KEANGGOTAAN.AKTIF },
          orderBy: { id: 'asc' },
          select: {
            id: true,
            status: true,
            siswa: {
              select: {
                nama: true,
                kelas: true,
                jenisKelamin: true,
              },
            },
          },
        },
        pengurus: {
          orderBy: [{ urutan: 'asc' }, { id: 'asc' }],
          select: {
            id: true,
            jabatan: true,
            urutan: true,
            periode: true,
            keanggotaan: {
              select: {
                siswa: {
                  select: { nama: true, kelas: true },
                },
              },
            },
          },
        },
        prestasi: {
          orderBy: [{ tanggal: 'desc' }, { id: 'desc' }],
          take: 15,
        },
        kegiatan: {
          orderBy: { tanggal: 'desc' },
          take: 10,
          include: {
            dokumentasi: {
              orderBy: { createdAt: 'desc' },
              select: {
                id: true,
                judul: true,
                deskripsi: true,
                filePath: true,
              },
            },
          },
        },
      },
    });

    if (!item) {
      return sendError(res, {
        statusCode: 404,
        message: MESSAGES.NOT_FOUND,
      });
    }

    return sendSuccess(res, {
      message: 'Detail ekstrakurikuler berhasil diambil.',
      data: {
        id: item.id,
        nama: item.nama,
        kategori: item.kategori,
        deskripsi: item.deskripsi,
        jadwal: item.jadwal,
        lokasi: item.lokasi,
        guru_pembina: item.guruPembina,
        foto_url: item.fotoUrl,
        jumlah_anggota_aktif: item.keanggotaan.length,
        anggota: item.keanggotaan
          .map((k) => ({
            id: k.id,
            nama: k.siswa.nama,
            kelas: k.siswa.kelas,
            jenis_kelamin: k.siswa.jenisKelamin,
            status: k.status,
          }))
          .sort((a, b) => a.nama.localeCompare(b.nama, 'id')),
        susunan_organisasi: item.pengurus.map((p) => ({
          id: p.id,
          jabatan: p.jabatan,
          urutan: p.urutan,
          periode: p.periode,
          nama: p.keanggotaan.siswa.nama,
          kelas: p.keanggotaan.siswa.kelas,
        })),
        prestasi: item.prestasi.map(mapPrestasi),
        kegiatan_terbaru: item.kegiatan.map((k) => ({
          id: k.id,
          nama: k.nama,
          tanggal: k.tanggal,
          lokasi: k.lokasi,
          deskripsi: k.deskripsi,
          status: k.status,
          dokumentasi: mapDokumentasi(k.dokumentasi),
        })),
      },
    });
  } catch (error) {
    return next(error);
  }
});

// 3. Sorotan & katalog prestasi untuk Landing Page / Halaman Prestasi
router.get('/prestasi', async (req, res, next) => {
  try {
    const limit = Math.min(Number(req.query.limit) || 6, 100);

    const list = await prisma.prestasi.findMany({
      where: {
        ekstrakurikuler: { status: STATUS_EKSKUL.AKTIF },
      },
      orderBy: [{ tanggal: 'desc' }, { id: 'desc' }],
      take: limit,
      include: {
        ekstrakurikuler: {
          select: { id: true, nama: true },
        },
      },
    });

    return sendSuccess(res, {
      message: 'Daftar prestasi berhasil diambil.',
      data: list.map((pr) => ({
        ...mapPrestasi(pr),
        ekstrakurikuler: pr.ekstrakurikuler,
      })),
    });
  } catch (error) {
    return next(error);
  }
});

// 4. Sorotan & galeri kegiatan publik untuk Landing Page / Halaman Kegiatan
router.get('/kegiatan', async (req, res, next) => {
  try {
    const limit = Math.min(Number(req.query.limit) || 6, 100);

    const list = await prisma.kegiatan.findMany({
      where: {
        ekstrakurikuler: { status: STATUS_EKSKUL.AKTIF },
      },
      orderBy: { tanggal: 'desc' },
      take: limit,
      include: {
        ekstrakurikuler: {
          select: { id: true, nama: true },
        },
        dokumentasi: {
          orderBy: { createdAt: 'desc' },
          select: {
            id: true,
            judul: true,
            deskripsi: true,
            filePath: true,
          },
        },
      },
    });

    return sendSuccess(res, {
      message: 'Daftar kegiatan publik berhasil diambil.',
      data: list.map((k) => ({
        id: k.id,
        nama: k.nama,
        tanggal: k.tanggal,
        lokasi: k.lokasi,
        deskripsi: k.deskripsi,
        status: k.status,
        ekstrakurikuler: k.ekstrakurikuler,
        dokumentasi: mapDokumentasi(k.dokumentasi),
      })),
    });
  } catch (error) {
    return next(error);
  }
});

// 5. Kirim pendaftaran online siswa (tanpa login)
router.post('/pendaftaran', validatePendaftaranPayload, pendaftaranController.daftarOnline);

module.exports = router;