'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import LoginForm from '@/components/auth/LoginForm';
import { useAuth } from '@/hooks/useAuth';

export default function LoginPage() {
  const router = useRouter();
  const { user, loading } = useAuth();

  useEffect(() => {
    if (!loading && user) {
      router.replace('/dashboard');
    }
  }, [user, loading, router]);

  if (loading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-admin-bg px-4">
        <div className="flex items-center gap-2.5 text-sm text-admin-ink/60">
          <span className="h-2 w-2 animate-pulse rounded-full bg-admin-ink" />
          <span>Memeriksa sesi...</span>
        </div>
      </main>
    );
  }

  return (
    <main className="grid min-h-screen grid-cols-1 bg-admin-surface lg:grid-cols-2">
      {/* Kolom Kiri: Panel Gambar & Editorial */}
      <section className="relative hidden overflow-hidden bg-admin-ink lg:flex lg:flex-col lg:justify-end lg:p-12">
        <img
          src="https://images.unsplash.com/photo-1523240795612-9a054b0db644?auto=format&fit=crop&w=1400&q=80"
          alt="Kegiatan ekstrakurikuler dan kolaborasi siswa"
          className="absolute inset-0 h-full w-full object-cover opacity-45 grayscale contrast-110"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-admin-ink via-admin-ink/50 to-admin-ink/20" />

        <div className="relative z-10 max-w-md">
          <p className="text-xs font-medium tracking-widest text-admin-bg/75 uppercase">
            Terpusat & Terstruktur
          </p>
          <h2 className="mt-3 text-3xl leading-snug font-semibold tracking-tight text-admin-bg">
            Kelola pendaftaran, anggota, dan dokumentasi kegiatan dalam satu ruang kerja.
          </h2>
          <p className="mt-4 text-sm leading-relaxed text-admin-bg/75">
            Dirancang untuk mempermudah koordinasi antara pembina ekstrakurikuler, pengelola, dan kesiswaan sekolah.
          </p>
        </div>
      </section>

      {/* Kolom Kanan: Form Login */}
      <section className="flex flex-col items-center justify-center bg-admin-surface px-6 py-12 sm:px-12">
        <LoginForm />
      </section>
    </main>
  );
}