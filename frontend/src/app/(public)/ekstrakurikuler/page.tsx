'use client';

import React from 'react';
import { motion } from 'motion/react';
import { MagnifyingGlassIcon } from '@heroicons/react/24/outline';
import { usePublicLanding } from '@/hooks/usePublicLanding';
import EkskulCatalogSection from '@/components/public/EkskulCatalogSection';
import CTASection from '@/components/public/CTASection';
import SplitTextReveal from '@/components/animation/SplitTextReveal';
import RevealOnScroll from '@/components/animation/RevealOnScroll';

const DEFAULT_EKSKUL_HERO_BG =
  '/images/paskibra2.jpg';

interface EkskulPageProps {
  heroImageUrl?: string;
}

export default function EkstrakurikulerPage({
  heroImageUrl = DEFAULT_EKSKUL_HERO_BG,
}: EkskulPageProps) {
  const {
    filteredEkskul,
    categories,
    search,
    setSearch,
    selectedKategori,
    setSelectedKategori,
    loading,
  } = usePublicLanding();

  return (
    <div className="min-h-screen bg-public-bg">
      {/* Compact Hero Section */}
      <section className="relative flex min-h-[340px] items-center overflow-hidden bg-public-navy pt-28 pb-20 text-white sm:min-h-[380px] sm:pt-32 sm:pb-24">
        <motion.div
          aria-hidden="true"
          initial={{ scale: 1.06 }}
          animate={{ scale: 1 }}
          transition={{ duration: 2, ease: [0.22, 1, 0.36, 1] }}
          style={{ backgroundImage: `url('${heroImageUrl}')` }}
          className="absolute inset-0 bg-cover bg-center bg-no-repeat"
        />

        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-r from-public-navy/95 via-public-navy/85 to-public-navy/65"
        />

        <div className="relative z-10 mx-auto w-full max-w-6xl px-4 sm:px-6">
          <div className="max-w-2xl">
            <RevealOnScroll delay={0} duration={0.8}>
              <p className="text-xs font-semibold tracking-widest text-public-accent uppercase">
                Portal Unit Kegiatan Siswa
              </p>
            </RevealOnScroll>

            <SplitTextReveal
              as="h1"
              text="EKSTRAKURIKULER"
              delay={0.1}
              stagger={0.08}
              duration={0.85}
              className="mt-2 text-3xl font-bold tracking-tight text-white sm:text-5xl"
            />

            <RevealOnScroll delay={0.35} duration={0.9}>
              <p className="mt-4 text-sm leading-relaxed text-white/80 sm:text-base">
                Temukan seluruh unit ekstrakurikuler aktif sekolah berdasarkan
                bidang minat, jadwal latihan, pembina, dan struktur kepengurusan
                sebelum mendaftarkan dirimu.
              </p>
            </RevealOnScroll>
          </div>
        </div>
      </section>

      {/* Search & Filter */}
      <div className="relative z-20 mx-auto -mt-7 max-w-6xl px-4 sm:px-6">
        <RevealOnScroll delay={0.45} duration={0.85}>
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <div className="relative w-full sm:w-80">
              <MagnifyingGlassIcon className="pointer-events-none absolute top-1/2 left-4 h-4 w-4 -translate-y-1/2 text-public-ink/50" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Cari nama ekstrakurikuler..."
                className="w-full rounded-xl border border-public-ink/15 bg-public-surface py-3 pr-4 pl-10.5 text-xs text-public-ink shadow-md placeholder:text-public-ink/45 transition focus:border-public-accent focus:ring-2 focus:ring-public-accent/25 focus:outline-none sm:text-sm"
              />
            </div>

            <select
              aria-label="Filter kategori"
              value={selectedKategori}
              onChange={(e) => setSelectedKategori(e.target.value)}
              className="w-full rounded-xl border border-public-ink/15 bg-public-surface px-4 py-3 text-xs font-medium text-public-ink shadow-md transition focus:border-public-accent focus:ring-2 focus:ring-public-accent/25 focus:outline-none sm:w-52 sm:text-sm"
            >
              <option value="">Semua Kategori</option>
              {categories.map((kat) => (
                <option key={kat} value={kat}>
                  {kat}
                </option>
              ))}
            </select>
          </div>
        </RevealOnScroll>
      </div>

      {/* Daftar Seluruh Ekstrakurikuler */}
      <EkskulCatalogSection
        items={filteredEkskul}
        loading={loading}
        showHeader={false}
        showFilter={false}
      />

      <CTASection></CTASection>
    </div>
  );
}