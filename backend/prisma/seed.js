const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcrypt');

const prisma = new PrismaClient();

async function main() {
  const hashedPassword = await bcrypt.hash('admin123', 10);

  const superadmin = await prisma.user.upsert({
    where: { email: 'admin@simestra.sch.id' },
    update: {},
    create: {
      nama: 'Superadmin Sekolah',
      email: 'admin@simestra.sch.id',
      password: hashedPassword,
      role: 'SUPERADMIN',
      isActive: true,
    },
  });

  console.log('Seeder berhasil dijalankan. Akun Superadmin:', {
    id: superadmin.id,
    nama: superadmin.nama,
    email: superadmin.email,
    role: superadmin.role,
  });
}

main()
  .catch((error) => {
    console.error('Gagal menjalankan seeder:', error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });