'use client';

import React from 'react';
import Link from 'next/link';
import SplitTextReveal from '@/components/animation/SplitTextReveal';
import RevealOnScroll from '@/components/animation/RevealOnScroll';
import AnimatedCounter from '@/components/animation/AnimatedCounter';

interface AboutSectionProps {
  totalEkskul?: number;
  totalKategori?: number;
}

const PILAR_KEGIATAN = [
  {
    nomor: '01',
    judul: 'Pengembangan Minat & Bakat',
    deskripsi:
      'Menyediakan wadah terarah di berbagai bidang—mulai dari olahraga, seni budaya, akademik, hingga kepemimpinan dan teknologi.',
  },
  {
    nomor: '02',
    judul: 'Kepemimpinan & Organisasi',
    deskripsi:
      'Melatih kemampuan bekerja dalam tim, manajemen program kerja, serta tanggung jawab melalui struktur kepengurusan aktif.',
  },
  {
    nomor: '03',
    judul: 'Pembinaan Prestasi',
    deskripsi:
      'Pendampingan rutin oleh pembina dan pelatih berpengalaman untuk mempersiapkan siswa berkompetisi di tingkat daerah hingga nasional.',
  },
  {
    nomor: '04',
    judul: 'Agenda & Dokumentasi Terpadu',
    deskripsi:
      'Jadwal latihan rutin, rekam jejak prestasi kejuaraan, dan publikasi kegiatan terdokumentasi secara transparan dalam satu portal.',
  },
];

const STATS = [
  {
    key: 'ekskul',
    label: 'Unit Kegiatan Aktif',
    duration: 2,
    delay: 0.4,
    suffix: '+',
  },
  {
    key: 'kategori',
    label: 'Bidang Minat Utama',
    duration: 1.8,
    delay: 0.5,
    suffix: '',
  },
];

export default function AboutSection({
  totalEkskul = 12,
  totalKategori = 4,
}: AboutSectionProps) {
  const statValues: Record<string, number> = {
    ekskul: totalEkskul,
    kategori: totalKategori,
  };

  return (
    <section
      id="tentang"
      className="border-y border-white/10 bg-public-navy py-16 text-white sm:py-20"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="grid grid-cols-1 items-start gap-12 lg:grid-cols-12 lg:gap-14">
          {/* Kolom Kiri */}
          <div className="lg:col-span-5">
            <RevealOnScroll delay={0} duration={0.8}>
              <p className="text-xs font-semibold tracking-wider text-public-accent uppercase">
                Tentang Ekstrakurikuler
              </p>
            </RevealOnScroll>

            <SplitTextReveal
              as="h2"
              text="Ruang Tumbuh Potensi Siswa di Luar Jam Pelajaran."
              delay={0.1}
              stagger={0.07}
              duration={0.85}
              className="mt-2 text-2xl font-bold tracking-tight text-white sm:text-3xl"
            />

            <RevealOnScroll delay={0.35} duration={0.9}>
              <p className="mt-4 text-sm leading-relaxed text-white/80 sm:text-base">
                Program ekstrakurikuler sekolah dirancang sebagai sarana
                pembentukan karakter, kreativitas, dan kemandirian siswa. Setiap
                unit kegiatan dibimbing langsung oleh pembina berkompeten serta
                dikelola secara aktif oleh pengurus siswa.
              </p>
              <p className="mt-3 text-sm leading-relaxed text-white/80 sm:text-base">
                Melalui sistem informasi terpadu ini, seluruh siswa dapat
                mengenal profil tiap unit kegiatan, memantau jadwal latihan,
                hingga mendaftarkan diri secara praktis sesuai minat masing-masing.
              </p>
            </RevealOnScroll>

            {/* Sorotan Angka */}
            <RevealOnScroll delay={0.5} duration={0.9}>
              <div className="mt-8 grid grid-cols-2 gap-6 border-t border-white/15 pt-6">
                {STATS.map((stat) => (
                  <div
                    key={stat.key}
                    className="border-l-2 border-public-accent pl-3.5"
                  >
                    <p className="text-2xl font-bold tracking-tight text-white sm:text-3xl">
                      <AnimatedCounter
                        target={statValues[stat.key]}
                        duration={stat.duration}
                        delay={stat.delay}
                        suffix={stat.suffix}
                      />
                    </p>
                    <p className="mt-0.5 text-xs text-white/70">{stat.label}</p>
                  </div>
                ))}
              </div>
            </RevealOnScroll>

            <RevealOnScroll delay={0.65} duration={0.9}>
              <div className="mt-8 flex flex-wrap items-center gap-3">
                <Link
                  href="/ekstrakurikuler"
                  className="rounded-xl bg-public-accent px-5 py-2.5 text-xs font-semibold text-white transition hover:opacity-90"
                >
                  Jelajahi Semua Ekskul
                </Link>
                <Link
                  href="/daftar"
                  className="rounded-xl border border-white/25 bg-white/10 px-5 py-2.5 text-xs font-semibold text-white transition hover:bg-white/20"
                >
                  Cara Pendaftaran
                </Link>
              </div>
            </RevealOnScroll>
          </div>

          {/* Kolom Kanan: Daftar Editorial Bernomor */}
          <div className="divide-y divide-white/15 border-y border-white/15 lg:col-span-7">
            {PILAR_KEGIATAN.map((pilar, index) => (
              <RevealOnScroll
                key={pilar.nomor}
                delay={0.15 + index * 0.1}
                duration={0.85}
              >
                <div className="flex items-start gap-5 py-6 sm:gap-7">
                  <span className="pt-0.5 text-sm font-bold tracking-wider text-public-accent tabular-nums">
                    {pilar.nomor}
                  </span>

                  <div className="flex-1">
                    <h3 className="text-base font-bold text-white sm:text-lg">
                      {pilar.judul}
                    </h3>
                    <p className="mt-1.5 text-xs leading-relaxed text-white/75 sm:text-sm">
                      {pilar.deskripsi}
                    </p>
                  </div>
                </div>
              </RevealOnScroll>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}