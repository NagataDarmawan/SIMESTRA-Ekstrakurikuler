'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { motion } from 'motion/react';
import { MagnifyingGlassIcon } from '@heroicons/react/24/outline';
import { apiClient } from '@/services/apiClient';
import PrestasiCatalogSection, {
  PrestasiPublicItem,
} from '@/components/public/PrestasiCatalogSection';
import CTASection from '@/components/public/CTASection';
import SplitTextReveal from '@/components/animation/SplitTextReveal';
import RevealOnScroll from '@/components/animation/RevealOnScroll';

const DEFAULT_PRESTASI_HERO_BG =
  '/images/paskibra2.jpg';

const TINGKAT_OPTIONS = [
  { value: 'SEKOLAH', label: 'Tingkat Sekolah' },
  { value: 'KECAMATAN', label: 'Tingkat Kecamatan' },
  { value: 'KABUPATEN_KOTA', label: 'Kabupaten / Kota' },
  { value: 'PROVINSI', label: 'Tingkat Provinsi' },
  { value: 'NASIONAL', label: 'Tingkat Nasional' },
  { value: 'INTERNASIONAL', label: 'Tingkat Internasional' },
];

export default function PrestasiPage() {
  const [items, setItems] = useState<PrestasiPublicItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [selectedTingkat, setSelectedTingkat] = useState('');

  useEffect(() => {
    let active = true;

    apiClient<unknown>('/public/prestasi?limit=100')
      .then((res) => {
        if (!active) return;
        const payload = res as { data?: unknown };
        const list = Array.isArray(payload?.data)
          ? payload.data
          : Array.isArray(res)
            ? res
            : [];
        setItems(list as PrestasiPublicItem[]);
      })
      .catch(() => {
        if (active) setItems([]);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const filteredItems = useMemo(() => {
    const keyword = search.trim().toLowerCase();

    return items.filter((item) => {
      const matchTingkat =
        !selectedTingkat || item.tingkat === selectedTingkat;
      const matchSearch =
        !keyword ||
        item.nama_kejuaraan.toLowerCase().includes(keyword) ||
        item.nama_peraih.toLowerCase().includes(keyword) ||
        item.ekstrakurikuler.nama.toLowerCase().includes(keyword);

      return matchTingkat && matchSearch;
    });
  }, [items, search, selectedTingkat]);

  return (
    <div className="min-h-screen bg-public-bg">
      {/* Compact Hero Section */}
      <section className="relative flex min-h-[340px] items-center overflow-hidden bg-public-navy pt-28 pb-20 text-white sm:h-[380px] sm:pt-32 sm:pb-24">
        <motion.div
          aria-hidden="true"
          initial={{ scale: 1.06 }}
          animate={{ scale: 1 }}
          transition={{ duration: 2, ease: [0.22, 1, 0.36, 1] }}
          style={{ backgroundImage: `url('${DEFAULT_PRESTASI_HERO_BG}')` }}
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
                Capaian & Kebanggaan Sekolah
              </p>
            </RevealOnScroll>

            <SplitTextReveal
              as="h1"
              text="PRESTASI"
              delay={0.1}
              stagger={0.08}
              duration={0.85}
              className="mt-2 text-3xl font-bold tracking-tight text-white sm:text-5xl"
            />

            <RevealOnScroll delay={0.35} duration={0.9}>
              <p className="mt-4 text-sm leading-relaxed text-white/80 sm:text-base">
                Rekam jejak kejuaraan, medali, dan penghargaan yang diraih oleh
                siswa-siswi melalui pembinaan unit ekstrakurikuler sekolah.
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
                placeholder="Cari kejuaraan, peraih, atau ekskul..."
                className="w-full rounded-xl border border-public-ink/15 bg-public-surface py-3 pr-4 pl-10.5 text-xs text-public-ink shadow-md placeholder:text-public-ink/45 transition focus:border-public-accent focus:ring-2 focus:ring-public-accent/25 focus:outline-none sm:text-sm"
              />
            </div>

            <select
              aria-label="Filter tingkat prestasi"
              value={selectedTingkat}
              onChange={(e) => setSelectedTingkat(e.target.value)}
              className="w-full rounded-xl border border-public-ink/15 bg-public-surface px-4 py-3 text-xs font-medium text-public-ink shadow-md transition focus:border-public-accent focus:ring-2 focus:ring-public-accent/25 focus:outline-none sm:w-56 sm:text-sm"
            >
              <option value="">Semua Tingkat</option>
              {TINGKAT_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>
        </RevealOnScroll>
      </div>

      {/* Daftar Seluruh Prestasi */}
      <PrestasiCatalogSection items={filteredItems} loading={loading} />
      <CTASection></CTASection>
    </div>
  );
}