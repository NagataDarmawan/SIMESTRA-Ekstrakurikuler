'use client';

import React from 'react';
import Link from 'next/link';
import { motion } from 'motion/react';
import {
  ArrowLeftIcon,
  ClockIcon,
  MapPinIcon,
  UserGroupIcon,
} from '@heroicons/react/24/outline';
import SplitTextReveal from '@/components/animation/SplitTextReveal';
import RevealOnScroll from '@/components/animation/RevealOnScroll';

export type EkskulDetailTab =
  | 'struktur-organisasi'
  | 'anggota'
  | 'prestasi'
  | 'kegiatan';

const SUB_NAV_ITEMS: { id: EkskulDetailTab; label: string }[] = [
  { id: 'struktur-organisasi', label: 'Struktur Organisasi' },
  { id: 'anggota', label: 'Anggota' },
  { id: 'prestasi', label: 'Prestasi' },
  { id: 'kegiatan', label: 'Kegiatan' },
];

interface EkskulDetailHeroProps {
  id: number;
  nama: string;
  kategori: string;
  deskripsi?: string | null;
  jadwal?: string | null;
  lokasi?: string | null;
  jumlahAnggotaAktif: number;
  heroBgUrl: string;
  activeTab: EkskulDetailTab;
  onTabChange: (tab: EkskulDetailTab) => void;
}

export default function EkskulDetailHero({
  id,
  nama,
  kategori,
  deskripsi,
  jadwal,
  lokasi,
  jumlahAnggotaAktif,
  heroBgUrl,
  activeTab,
  onTabChange,
}: EkskulDetailHeroProps) {
  return (
    <>
      <section className="relative flex h-auto min-h-[340px] items-center overflow-hidden bg-public-navy pt-22 pb-8 text-white sm:h-[380px] sm:pt-24 sm:pb-10">
        <motion.div
          aria-hidden="true"
          initial={{ scale: 1.06 }}
          animate={{ scale: 1 }}
          transition={{ duration: 2, ease: [0.22, 1, 0.36, 1] }}
          style={{ backgroundImage: `url('${heroBgUrl}')` }}
          className="absolute inset-0 bg-cover bg-center bg-no-repeat"
        />

        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-r from-public-navy/95 via-public-navy/85 to-public-navy/65"
        />

        <div className="relative z-10 mx-auto w-full max-w-6xl px-4 sm:px-6">
          <RevealOnScroll delay={0} duration={0.7}>
            <div className="flex flex-wrap items-center gap-3 text-xs">
              <Link
                href="/ekstrakurikuler"
                className="inline-flex items-center gap-1.5 font-semibold text-white/75 transition hover:text-white"
              >
                <ArrowLeftIcon className="h-3.5 w-3.5" />
                <span>Kembali ke Daftar Ekstrakurikuler</span>
              </Link>
              <span className="text-white/30">•</span>
              <span className="font-semibold tracking-widest text-public-accent uppercase">
                {kategori}
              </span>
            </div>
          </RevealOnScroll>

          <div className="mt-2 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div className="max-w-2xl">
              <SplitTextReveal
                as="h1"
                text={nama}
                delay={0.1}
                stagger={0.08}
                duration={0.85}
                className="text-3xl font-bold tracking-tight text-white uppercase sm:text-5xl"
              />

              <RevealOnScroll delay={0.35} duration={0.9}>
                <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-white/80 sm:text-sm">
                  {deskripsi || 'Unit kegiatan ekstrakurikuler resmi sekolah.'}
                </p>
              </RevealOnScroll>
            </div>

            <RevealOnScroll delay={0.45} duration={0.85}>
              <Link
                href={`/daftar?ekskul_id=${id}`}
                className="inline-flex shrink-0 items-center justify-center rounded-xl bg-public-accent px-5 py-2.5 text-xs font-semibold text-white shadow-sm transition duration-300 hover:-translate-y-0.5 hover:opacity-90 sm:text-sm"
              >
                Daftar Ekskul Ini
              </Link>
            </RevealOnScroll>
          </div>

          <RevealOnScroll delay={0.55} duration={0.9}>
            <div className="mt-4 flex flex-wrap items-center gap-x-6 gap-y-2 border-t border-white/15 pt-3.5 text-xs text-white/85">
              <span className="inline-flex items-center gap-2">
                <ClockIcon className="h-4 w-4 shrink-0 text-public-accent" />
                <span>Jadwal: {jadwal || 'Menyusul'}</span>
              </span>
              <span className="inline-flex items-center gap-2">
                <MapPinIcon className="h-4 w-4 shrink-0 text-public-accent" />
                <span>Lokasi: {lokasi || 'Lingkungan Sekolah'}</span>
              </span>
              <span className="inline-flex items-center gap-2">
                <UserGroupIcon className="h-4 w-4 shrink-0 text-public-accent" />
                <span>{jumlahAnggotaAktif} Anggota Aktif</span>
              </span>
            </div>
          </RevealOnScroll>
        </div>
      </section>

      <nav
        aria-label="Navigasi detail ekstrakurikuler"
        className="sticky top-16 z-20 border-b border-public-ink/10 bg-public-surface/95 backdrop-blur-xs"
      >
        <div className="mx-auto flex max-w-6xl items-center justify-start gap-6 overflow-x-auto px-4 sm:justify-center sm:gap-10 sm:px-6">
          {SUB_NAV_ITEMS.map((item) => {
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onTabChange(item.id)}
                className={`relative shrink-0 cursor-pointer py-3.5 text-xs font-semibold transition-colors sm:text-sm ${
                  isActive
                    ? 'text-public-navy'
                    : 'text-public-ink/60 hover:text-public-ink'
                }`}
              >
                {item.label}
                {isActive && (
                  <span className="absolute right-0 bottom-0 left-0 h-0.5 rounded-full bg-public-accent" />
                )}
              </button>
            );
          })}
        </div>
      </nav>
    </>
  );
}