import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'SIMESTRA — Sistem Informasi Manajemen Ekstrakurikuler',
  description: 'Platform terpusat informasi, pendaftaran, dan manajemen ekstrakurikuler sekolah.',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="id">
      <body className="bg-admin-bg text-admin-ink antialiased">{children}</body>
    </html>
  );
}