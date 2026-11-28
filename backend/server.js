require('dotenv').config();

// Paksa zona waktu Asia/Jakarta sesuai PRD SIMESTRA v1.1
process.env.TZ = process.env.TZ || 'Asia/Jakarta';

const app = require('./src/app');
const prisma = require('./src/config/database');

const PORT = Number(process.env.PORT) || 5000;

const startServer = async () => {
  try {
    await prisma.$connect();
    console.log('Koneksi database MySQL (Prisma) berhasil.');

    const server = app.listen(PORT, () => {
      console.log(`Server SIMESTRA berjalan pada http://localhost:${PORT}`);
    });

    const shutdown = async () => {
      console.log('\nMenutup server SIMESTRA...');
      server.close(async () => {
        await prisma.$disconnect();
        process.exit(0);
      });
    };

    process.on('SIGINT', shutdown);
    process.on('SIGTERM', shutdown);
  } catch (error) {
    console.error('Gagal menjalankan server SIMESTRA:', error);
    await prisma.$disconnect();
    process.exit(1);
  }
};

startServer();