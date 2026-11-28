'use client';

import React from 'react';
import Link from 'next/link';
import {
  AcademicCapIcon,
  ArrowUpRightIcon,
  ClockIcon,
  CodeBracketIcon,
  MapPinIcon,
} from '@heroicons/react/24/outline';

const PORTAL_LINKS = [
  { href: '/', label: 'Beranda' },
  { href: '/ekstrakurikuler', label: 'Daftar Ekstrakurikuler' },
  { href: '/prestasi', label: 'Prestasi & Kejuaraan' },
  { href: '/kegiatan', label: 'Galeri Kegiatan' },
  { href: '/daftar', label: 'Pendaftaran Online' },
];

const AKSES_LINKS = [
  { href: '/daftar', label: 'Form Pendaftaran Siswa' },
  { href: '/login', label: 'Portal Pengelola & Pembina' },
];

export default function PublicFooter() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="relative bg-public-navy text-white">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-10 bg-gradient-to-b from-public-navy/40 to-transparent"
      />

      <div className="relative z-10 mx-auto max-w-6xl px-4 pt-12 pb-10 sm:px-6">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-12 md:gap-8">
          {/* Kolom 1: Profil SIMESTRA */}
          <div className="md:col-span-5">
            <Link href="/" className="inline-flex items-center gap-2.5">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-public-accent text-xs font-bold tracking-wider text-white">
                SM
              </span>
              <div>
                <p className="text-sm font-bold tracking-widest text-white uppercase">
                  SIMESTRA
                </p>
                <p className="text-[11px] text-white/70">
                  Sistem Informasi Ekstrakurikuler Sekolah
                </p>
              </div>
            </Link>

            <p className="mt-4 max-w-sm text-xs leading-relaxed text-white/75 sm:text-sm">
              Pusat informasi profil unit ekstrakurikuler, struktur organisasi,
              agenda kegiatan, rekam jejak prestasi, serta pendaftaran siswa
              secara terpadu.
            </p>

            <div className="mt-5 flex flex-wrap items-center gap-2.5">
              <Link
                href="/daftar"
                className="rounded-xl bg-public-accent px-4 py-2 text-xs font-semibold text-white transition hover:opacity-90"
              >
                Daftar Ekskul
              </Link>
              <Link
                href="/login"
                className="rounded-xl border border-white/25 bg-white/10 px-4 py-2 text-xs font-semibold text-white transition hover:bg-white/20"
              >
                Masuk Pengelola
              </Link>
            </div>
          </div>

          {/* Kolom 2: Navigasi Halaman */}
          <div className="md:col-span-3">
            <h3 className="text-xs font-bold tracking-widest text-public-accent uppercase">
              Navigasi
            </h3>
            <ul className="mt-4 space-y-2.5 text-xs sm:text-sm">
              {PORTAL_LINKS.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="text-white/80 transition hover:text-public-accent"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Kolom 3: Akses & Informasi Sekolah */}
          <div className="md:col-span-4">
            <h3 className="text-xs font-bold tracking-widest text-public-accent uppercase">
              Akses & Informasi
            </h3>

            <ul className="mt-4 space-y-2.5 text-xs sm:text-sm">
              {AKSES_LINKS.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="inline-flex items-center gap-1 text-white/80 transition hover:text-public-accent"
                  >
                    <span>{item.label}</span>
                    <ArrowUpRightIcon className="h-3.5 w-3.5 opacity-70" />
                  </Link>
                </li>
              ))}
            </ul>

            <div className="mt-5 space-y-2 pt-4 text-xs text-white/75">
              <p className="flex items-start gap-2">
                <MapPinIcon className="mt-0.5 h-4 w-4 shrink-0 text-public-accent" />
                <span>Lingkungan Sekolah — Bidang Kesiswaan & Pembina</span>
              </p>
              <p className="flex items-start gap-2">
                <ClockIcon className="mt-0.5 h-4 w-4 shrink-0 text-public-accent" />
                <span>Layanan & Kegiatan: Hari Efektif Sekolah</span>
              </p>
              <p className="flex items-start gap-2">
                <AcademicCapIcon className="mt-0.5 h-4 w-4 shrink-0 text-public-accent" />
                <span>Pembinaan Minat, Bakat & Prestasi Siswa</span>
              </p>
            </div>
          </div>
        </div>

        {/* Baris Hak Cipta Bawah */}
        <div className="mt-12 flex flex-col items-center justify-between gap-3 pt-6 text-xs text-white/60 sm:flex-row">
          <p>© {currentYear} SIMESTRA. Seluruh hak cipta dilindungi.</p>

          <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-4 py-1.5 text-xs text-white/85">
            <CodeBracketIcon className="h-4 w-4 shrink-0 text-public-accent" />
            <span>
              Dibuat Oleh{' '}
              <span className="font-semibold text-public-accent">
                Nagata Darmawan
              </span>
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
}