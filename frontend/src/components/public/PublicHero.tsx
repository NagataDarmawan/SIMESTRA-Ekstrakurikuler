'use client';

import React from 'react';
import Link from 'next/link';
import { motion } from 'motion/react';
import SplitTextReveal from '@/components/animation/SplitTextReveal';
import RevealOnScroll from '@/components/animation/RevealOnScroll';
import AnimatedCounter from '@/components/animation/AnimatedCounter';

interface PublicHeroProps {
  totalEkskul: number;
  totalAnggota: number;
  totalPrestasi: number;
  backgroundImageUrl?: string;
}

const DEFAULT_HERO_BG =
  'https://jambiekspres.disway.id/upload/5a67b169aa15a7c3e18a2f3b9ac0beac.jpg';

export default function PublicHero({
  totalEkskul,
  totalAnggota,
  totalPrestasi,
  backgroundImageUrl = DEFAULT_HERO_BG,
}: PublicHeroProps) {
  return (
    <section className="relative flex min-h-svh flex-col justify-center overflow-hidden bg-public-navy text-white">
      {/* Foto Latar Belakang */}
      <motion.div
        aria-hidden="true"
        initial={{ scale: 1.07 }}
        animate={{ scale: 1 }}
        transition={{ duration: 2.2, ease: [0.22, 1, 0.36, 1] }}
        style={{ backgroundImage: `url('${backgroundImageUrl}')` }}
        className="absolute inset-0 bg-cover bg-center bg-no-repeat"
      />

      {/* Lapisan Overlay Navy */}
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-r from-public-navy/95 via-public-navy/85 to-public-navy/55"
      />

      {/* Konten Utama Hero */}
      <div className="relative z-10 mx-auto w-full max-w-6xl px-4 pt-24 pb-14 sm:px-6">
        <div className="max-w-2xl">
          {/* Judul Utama: Muncul per kata pakai GSAP */}
          <SplitTextReveal
            as="h1"
            text="Temukan Bakat, Bangun Prestasi, dan Aktif Berorganisasi."
            delay={0.1}
            stagger={0.09}
            duration={0.9}
            className="text-3xl font-bold tracking-tight text-white sm:text-5xl lg:text-6xl"
          />

          {/* Deskripsi */}
          <RevealOnScroll delay={0.65} duration={1}>
            <p className="mt-5 text-base leading-relaxed text-white/80 sm:text-lg">
              Jelajahi unit ekstrakurikuler aktif, lihat struktur kepengurusan,
              rekap prestasi kejuaraan, dokumentasi kegiatan, dan daftarkan
              dirimu secara online.
            </p>
          </RevealOnScroll>

          {/* Tombol Aksi */}
          <RevealOnScroll delay={0.85} duration={1}>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Link
                href="/daftar"
                className="rounded-xl bg-public-accent px-6 py-3 text-sm font-semibold text-white shadow-sm transition duration-300 hover:-translate-y-0.5 hover:opacity-90"
              >
                Daftar Sekarang
              </Link>
              <Link
                href="/ekstrakurikuler"
                className="rounded-xl border border-white/25 bg-white/10 px-6 py-3 text-sm font-semibold text-white backdrop-blur-xs transition duration-300 hover:-translate-y-0.5 hover:bg-white/20"
              >
                Lihat Daftar Ekskul
              </Link>
            </div>
          </RevealOnScroll>

          {/* Statistik Minimalis */}
          <RevealOnScroll delay={1.05} duration={1}>
            <div className="mt-14 grid grid-cols-3 gap-6 border-t border-white/15 pt-8 sm:max-w-lg sm:gap-8">
              <div className="border-l-2 border-public-accent pl-3.5">
                <p className="text-2xl font-bold tracking-tight text-white sm:text-3xl">
                  <AnimatedCounter
                    target={totalEkskul}
                    duration={2.2}
                    delay={1.1}
                  />
                </p>
                <p className="mt-1 text-xs text-white/70">Ekskul Aktif</p>
              </div>

              <div className="border-l-2 border-public-accent pl-3.5">
                <p className="text-2xl font-bold tracking-tight text-white sm:text-3xl">
                  <AnimatedCounter
                    target={totalAnggota}
                    duration={2.6}
                    delay={1.2}
                  />
                </p>
                <p className="mt-1 text-xs text-white/70">Anggota Aktif</p>
              </div>

              <div className="border-l-2 border-public-accent pl-3.5">
                <p className="text-2xl font-bold tracking-tight text-white sm:text-3xl">
                  <AnimatedCounter
                    target={totalPrestasi}
                    duration={2.4}
                    delay={1.3}
                  />
                </p>
                <p className="mt-1 text-xs text-white/70">Prestasi Terbaru</p>
              </div>
            </div>
          </RevealOnScroll>
        </div>
      </div>
    </section>
  );
}