const prisma = require('../config/database');
const ROLES = require('../constants/roles');
const MESSAGES = require('../constants/messages');
const {
  STATUS_EKSKUL,
  STATUS_PENDAFTARAN,
  SUMBER_PENDAFTARAN,
  STATUS_KEANGGOTAAN,
} = require('../constants/status');
const { aktifkanKeanggotaanDariPendaftaran } = require('./keanggotaan.service');
const { recordActivityLog } = require('../helpers/activityLog.helper');

const checkPengelolaAccess = (user, assignedEkskulIds, ekstrakurikulerId) => {
  if (user.role === ROLES.PENGELOLA && !assignedEkskulIds?.includes(ekstrakurikulerId)) {
    const err = new Error(MESSAGES.FORBIDDEN_EKSKUL);
    err.statusCode = 403;
    throw err;
  }
};

const submitPendaftaran = async ({ payload, sumber, user = null }) => {
  const { nama, nis, kelas, jenis_kelamin, nomor_hp, ekstrakurikuler_id } = payload;

  const ekskul = await prisma.ekstrakurikuler.findUnique({
    where: { id: ekstrakurikuler_id },
  });

  if (!ekskul) {
    const err = new Error('Ekstrakurikuler tidak ditemukan.');
    err.statusCode = 404;
    throw err;
  }

  // BR-13: Pendaftaran online hanya tersedia pada ekstrakurikuler aktif
  if (sumber === SUMBER_PENDAFTARAN.ONLINE && ekskul.status !== STATUS_EKSKUL.AKTIF) {
    const err = new Error('Pendaftaran online tidak tersedia karena ekstrakurikuler sedang tidak aktif.');
    err.statusCode = 400;
    throw err;
  }

  return prisma.$transaction(async (tx) => {
    // BR-14 & BR-19: NIS identitas unik; gunakan ulang & perbarui data siswa jika sudah ada
    const siswa = await tx.siswa.upsert({
      where: { nis },
      update: {
        nama,
        kelas,
        jenisKelamin: jenis_kelamin,
        nomorHp: nomor_hp,
      },
      create: {
        nis,
        nama,
        kelas,
        jenisKelamin: jenis_kelamin,
        nomorHp: nomor_hp,
      },
    });

    // BR-05: Tolak jika masih menjadi anggota aktif pada ekskul yang sama
    const existingKeanggotaan = await tx.keanggotaan.findUnique({
      where: {
        siswaId_ekstrakurikulerId: {
          siswaId: siswa.id,
          ekstrakurikulerId: ekstrakurikuler_id,
        },
      },
    });

    if (existingKeanggotaan && existingKeanggotaan.status === STATUS_KEANGGOTAAN.AKTIF) {
      const err = new Error('Siswa masih terdaftar sebagai anggota aktif pada ekstrakurikuler ini.');
      err.statusCode = 409;
      throw err;
    }

    // BR-06, BR-20, BR-22: Satu record pendaftaran per siswa-ekskul
    const existingPendaftaran = await tx.pendaftaran.findUnique({
      where: {
        siswaId_ekstrakurikulerId: {
          siswaId: siswa.id,
          ekstrakurikulerId: ekstrakurikuler_id,
        },
      },
    });

    let resultPendaftaran;

    if (existingPendaftaran) {
      if (existingPendaftaran.status === STATUS_PENDAFTARAN.MENUNGGU) {
        const err = new Error('Siswa sudah memiliki pendaftaran yang masih menunggu verifikasi pada ekstrakurikuler ini.');
        err.statusCode = 409;
        throw err;
      }

      // Jika DITOLAK atau DITERIMA (tapi keanggotaan sudah TIDAK_AKTIF), gunakan ulang record yang sama
      resultPendaftaran = await tx.pendaftaran.update({
        where: { id: existingPendaftaran.id },
        data: {
          tanggalDaftar: new Date(),
          sumber,
          status: STATUS_PENDAFTARAN.MENUNGGU,
        },
        include: {
          siswa: true,
          ekstrakurikuler: { select: { id: true, nama: true } },
        },
      });
    } else {
      resultPendaftaran = await tx.pendaftaran.create({
        data: {
          siswaId: siswa.id,
          ekstrakurikulerId: ekstrakurikuler_id,
          sumber,
          status: STATUS_PENDAFTARAN.MENUNGGU,
        },
        include: {
          siswa: true,
          ekstrakurikuler: { select: { id: true, nama: true } },
        },
      });
    }

    const keteranganSumber =
      sumber === SUMBER_PENDAFTARAN.MANUAL
        ? `Mendaftarkan siswa ${siswa.nama} (${siswa.nis}) secara manual ke ${ekskul.nama}.`
        : `Pendaftaran online baru dari ${siswa.nama} (${siswa.nis}) untuk ${ekskul.nama}.`;

    await recordActivityLog(
      {
        userId: user?.id || null,
        ekstrakurikulerId: ekstrakurikuler_id,
        modul: 'PENDAFTARAN',
        aksi: sumber === SUMBER_PENDAFTARAN.MANUAL ? 'DAFTAR_MANUAL' : 'DAFTAR_ONLINE',
        deskripsi: keteranganSumber,
      },
      tx
    );

    return resultPendaftaran;
  });
};

const getAllPendaftaran = async ({ user, assignedEkskulIds, query }) => {
  const { search, status, ekstrakurikuler_id, sumber } = query;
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

  if (status && Object.values(STATUS_PENDAFTARAN).includes(status)) {
    where.status = status;
  }

  if (sumber && Object.values(SUMBER_PENDAFTARAN).includes(sumber)) {
    where.sumber = sumber;
  }

  if (search) {
    where.siswa = {
      OR: [
        { nama: { contains: search } },
        { nis: { contains: search } },
        { kelas: { contains: search } },
      ],
    };
  }

  return prisma.pendaftaran.findMany({
    where,
    orderBy: { tanggalDaftar: 'desc' },
    include: {
      siswa: true,
      ekstrakurikuler: {
        select: { id: true, nama: true, kategori: true },
      },
    },
  });
};

const getPendaftaranById = async ({ id, user, assignedEkskulIds }) => {
  const pendaftaran = await prisma.pendaftaran.findUnique({
    where: { id },
    include: {
      siswa: true,
      ekstrakurikuler: true,
      keanggotaan: true,
    },
  });

  if (!pendaftaran) {
    const err = new Error(MESSAGES.NOT_FOUND);
    err.statusCode = 404;
    throw err;
  }

  checkPengelolaAccess(user, assignedEkskulIds, pendaftaran.ekstrakurikulerId);
  return pendaftaran;
};

const updateDataPendaftaran = async ({ id, payload, user, assignedEkskulIds }) => {
  const pendaftaran = await getPendaftaranById({ id, user, assignedEkskulIds });

  if (payload.nis !== pendaftaran.siswa.nis) {
    const duplicateNis = await prisma.siswa.findUnique({
      where: { nis: payload.nis },
    });
    if (duplicateNis) {
      const err = new Error('NIS sudah digunakan oleh siswa lain.');
      err.statusCode = 409;
      throw err;
    }
  }

  await prisma.siswa.update({
    where: { id: pendaftaran.siswaId },
    data: {
      nama: payload.nama,
      nis: payload.nis,
      kelas: payload.kelas,
      jenisKelamin: payload.jenis_kelamin,
      nomorHp: payload.nomor_hp,
    },
  });

  await recordActivityLog({
    userId: user.id,
    ekstrakurikulerId: pendaftaran.ekstrakurikulerId,
    modul: 'PENDAFTARAN',
    aksi: 'UBAH',
    deskripsi: `Memperbarui biodata calon anggota ${payload.nama} (${payload.nis}) pada ${pendaftaran.ekstrakurikuler.nama}.`,
  });

  return getPendaftaranById({ id, user, assignedEkskulIds });
};

const terimaPendaftaran = async ({ id, user, assignedEkskulIds }) => {
  const pendaftaran = await getPendaftaranById({ id, user, assignedEkskulIds });

  if (pendaftaran.status !== STATUS_PENDAFTARAN.MENUNGGU) {
    const err = new Error(`Pendaftaran tidak dapat diterima karena status saat ini adalah ${pendaftaran.status}.`);
    err.statusCode = 400;
    throw err;
  }

  return prisma.$transaction(async (tx) => {
    const updatedPendaftaran = await tx.pendaftaran.update({
      where: { id },
      data: { status: STATUS_PENDAFTARAN.DITERIMA },
      include: {
        siswa: true,
        ekstrakurikuler: { select: { id: true, nama: true } },
      },
    });

    const keanggotaan = await aktifkanKeanggotaanDariPendaftaran(tx, {
      siswaId: pendaftaran.siswaId,
      ekstrakurikulerId: pendaftaran.ekstrakurikulerId,
      pendaftaranId: pendaftaran.id,
    });

    await recordActivityLog(
      {
        userId: user.id,
        ekstrakurikulerId: pendaftaran.ekstrakurikulerId,
        modul: 'PENDAFTARAN',
        aksi: 'TERIMA',
        deskripsi: `Menerima pendaftaran siswa ${updatedPendaftaran.siswa.nama} (${updatedPendaftaran.siswa.nis}) ke ${updatedPendaftaran.ekstrakurikuler.nama}.`,
      },
      tx
    );

    return {
      pendaftaran: updatedPendaftaran,
      keanggotaan,
    };
  });
};

const tolakPendaftaran = async ({ id, user, assignedEkskulIds }) => {
  const pendaftaran = await getPendaftaranById({ id, user, assignedEkskulIds });

  if (pendaftaran.status !== STATUS_PENDAFTARAN.MENUNGGU) {
    const err = new Error(`Pendaftaran tidak dapat ditolak karena status saat ini adalah ${pendaftaran.status}.`);
    err.statusCode = 400;
    throw err;
  }

  return prisma.$transaction(async (tx) => {
    const updatedPendaftaran = await tx.pendaftaran.update({
      where: { id },
      data: { status: STATUS_PENDAFTARAN.DITOLAK },
      include: {
        siswa: true,
        ekstrakurikuler: { select: { id: true, nama: true } },
      },
    });

    await recordActivityLog(
      {
        userId: user.id,
        ekstrakurikulerId: pendaftaran.ekstrakurikulerId,
        modul: 'PENDAFTARAN',
        aksi: 'TOLAK',
        deskripsi: `Menolak pendaftaran siswa ${updatedPendaftaran.siswa.nama} (${updatedPendaftaran.siswa.nis}) pada ${updatedPendaftaran.ekstrakurikuler.nama}.`,
      },
      tx
    );

    return updatedPendaftaran;
  });
};

module.exports = {
  submitPendaftaran,
  getAllPendaftaran,
  getPendaftaranById,
  updateDataPendaftaran,
  terimaPendaftaran,
  tolakPendaftaran,
};