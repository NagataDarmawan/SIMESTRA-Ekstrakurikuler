const express = require('express');
const { sendSuccess } = require('../helpers/response.helper');
const publicRoutes = require('./public.routes');
const authRoutes = require('./auth.routes');
const dashboardRoutes = require('./dashboard.routes');
const userRoutes = require('./user.routes');
const ekskulRoutes = require('./ekskul.routes');
const pendaftaranRoutes = require('./pendaftaran.routes');
const anggotaRoutes = require('./anggota.routes');
const pengurusRoutes = require('./pengurus.routes');
const prestasiRoutes = require('./prestasi.routes');
const kegiatanRoutes = require('./kegiatan.routes');
const dokumentasiRoutes = require('./dokumentasi.routes');
const laporanRoutes = require('./laporan.routes');
const activityLogRoutes = require('./activityLog.routes');

const router = express.Router();

router.get('/health', (req, res) => {
  return sendSuccess(res, {
    message: 'SIMESTRA Backend API berjalan normal',
    data: {
      timestamp: new Date().toISOString(),
      timezone: process.env.TZ || 'Asia/Jakarta',
    },
  });
});

router.use('/public', publicRoutes);
router.use('/auth', authRoutes);
router.use('/dashboard', dashboardRoutes);
router.use('/users', userRoutes);
router.use('/ekstrakurikuler', ekskulRoutes);
router.use('/pendaftaran', pendaftaranRoutes);
router.use('/anggota', anggotaRoutes);
router.use('/pengurus', pengurusRoutes);
router.use('/prestasi', prestasiRoutes);
router.use('/kegiatan', kegiatanRoutes);
router.use('/', dokumentasiRoutes);
router.use('/laporan', laporanRoutes);
router.use('/log-aktivitas', activityLogRoutes);

module.exports = router;