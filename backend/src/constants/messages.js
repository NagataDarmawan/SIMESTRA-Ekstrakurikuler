const MESSAGES = Object.freeze({
  UNAUTHORIZED: 'Sesi tidak valid atau Anda belum login.',
  FORBIDDEN_ROLE: 'Anda tidak memiliki hak akses untuk fitur ini.',
  FORBIDDEN_EKSKUL: 'Anda tidak ditugaskan untuk mengelola ekstrakurikuler ini.',
  ACCOUNT_INACTIVE: 'Akun Anda telah dinonaktifkan. Hubungi Superadmin.',
  NOT_FOUND: 'Data tidak ditemukan.',
  VALIDATION_ERROR: 'Validasi data gagal. Periksa kembali input Anda.',
  SERVER_ERROR: 'Terjadi kesalahan internal pada server.',
});

module.exports = MESSAGES;