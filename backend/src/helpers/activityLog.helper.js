const prisma = require('../config/database');

const recordActivityLog = async (
  { userId = null, ekstrakurikulerId = null, modul, aksi, deskripsi },
  dbClient = prisma
) => {
  try {
    await dbClient.logAktivitas.create({
      data: {
        userId,
        ekstrakurikulerId,
        modul,
        aksi,
        deskripsi,
      },
    });
  } catch (err) {
    // Jangan gagalkan aksi utama jika log gagal tercatat, cukup cetak di console
    console.error('[ActivityLog Error]:', err.message);
  }
};

module.exports = { recordActivityLog };