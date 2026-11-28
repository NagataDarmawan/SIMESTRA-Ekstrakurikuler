'use client';

import React from 'react';
import Link from 'next/link';
import {
  MagnifyingGlassIcon,
  ClockIcon,
  MapPinIcon,
  UserGroupIcon,
} from '@heroicons/react/24/outline';
import { PublicEkskulItem } from '@/types/public.types';
import SplitTextReveal from '@/components/animation/SplitTextReveal';
import RevealOnScroll from '@/components/animation/RevealOnScroll';

interface EkskulCatalogSectionProps {
  items: PublicEkskulItem[];
  categories?: string[];
  search?: string;
  onSearchChange?: (val: string) => void;
  selectedKategori?: string;
  onKategoriChange?: (val: string) => void;
  loading: boolean;
  previewLimit?: number;
  showHeader?: boolean;
  showFilter?: boolean;
}

export default function EkskulCatalogSection({
  items,
  categories = [],
  search = '',
  onSearchChange,
  selectedKategori = '',
  onKategoriChange,
  loading,
  previewLimit,
  showHeader = true,
  showFilter = true,
}: EkskulCatalogSectionProps) {
  const displayedItems = previewLimit ? items.slice(0, previewLimit) : items;
  const hasMore = Boolean(previewLimit && items.length > previewLimit);

  return (
    <section id="katalog" className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
      {(showHeader || showFilter) && (
        <div
          className={`flex flex-col justify-between gap-4 ${
            showHeader ? 'md:flex-row md:items-end' : ''
          }`}
        >
          {showHeader && (
            <div>
              <RevealOnScroll delay={0} duration={0.8}>
                <p className="text-xs font-semibold tracking-wider text-public-accent uppercase">
                  Direktori Unit Kegiatan
                </p>
              </RevealOnScroll>

              <SplitTextReveal
                as="h2"
                text="Daftar Ekstrakurikuler Aktif"
                delay={0.1}
                stagger={0.07}
                duration={0.85}
                className="mt-1 text-2xl font-bold tracking-tight text-public-ink sm:text-3xl"
              />

              <RevealOnScroll delay={0.35} duration={0.9}>
                <p className="mt-1 text-sm text-public-ink/65">
                  Pilih ekstrakurikuler untuk melihat struktur organisasi,
                  prestasi, dan jadwal latihan lengkap.
                </p>
              </RevealOnScroll>
            </div>
          )}

          {/* Pencarian & Filter Kategori dalam Container Biru Tipis */}
          {showFilter && onSearchChange && onKategoriChange && (
            <RevealOnScroll delay={showHeader ? 0.4 : 0.1} duration={0.9}>
              <div className="flex flex-wrap items-center gap-2 rounded-2xl bg-public-navy p-2 shadow-xs sm:flex-nowrap">
                <div className="relative w-full sm:w-64">
                  <MagnifyingGlassIcon className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-public-ink/45" />
                  <input
                    type="text"
                    value={search}
                    onChange={(e) => onSearchChange(e.target.value)}
                    placeholder="Cari nama ekskul..."
                    className="w-full rounded-xl bg-public-surface py-2 pr-3.5 pl-9.5 text-xs text-public-ink placeholder-public-ink/45 focus:ring-2 focus:ring-public-accent/50 focus:outline-none"
                  />
                </div>

                <select
                  aria-label="Filter kategori"
                  value={selectedKategori}
                  onChange={(e) => onKategoriChange(e.target.value)}
                  className="w-full rounded-xl bg-public-surface px-3 py-2 text-xs font-medium text-public-ink focus:ring-2 focus:ring-public-accent/50 focus:outline-none sm:w-auto"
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
          )}
        </div>
      )}

      {loading ? (
        <div
          className={`${
            showHeader || showFilter ? 'mt-8' : ''
          } grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3`}
        >
          {[1, 2, 3, 4, 5, 6].map((n) => (
            <div
              key={n}
              className="h-60 animate-pulse rounded-2xl border border-public-ink/10 bg-public-surface"
            />
          ))}
        </div>
      ) : displayedItems.length === 0 ? (
        <RevealOnScroll delay={0.1} duration={0.7}>
          <div className="mt-8 rounded-2xl border border-public-ink/10 bg-public-surface p-10 text-center text-sm text-public-ink/60">
            Tidak ditemukan ekstrakurikuler yang sesuai dengan pencarianmu.
          </div>
        </RevealOnScroll>
      ) : (
        <>
          <div
            className={`${
              showHeader || showFilter ? 'mt-8' : ''
            } grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3`}
          >
            {displayedItems.map((item, index) => (
              <RevealOnScroll
                key={item.id}
                delay={(index % 3) * 0.1}
                duration={0.8}
                className="h-full"
              >
                <article className="flex h-full flex-col justify-between rounded-2xl border border-public-ink/10 bg-public-surface p-6 transition duration-300 hover:-translate-y-1 hover:border-public-accent/40 hover:shadow-sm">
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="rounded-lg bg-public-accent/10 px-2.5 py-1 text-[11px] font-semibold text-public-accent">
                        {item.kategori}
                      </span>
                      <span className="inline-flex items-center gap-1 text-xs font-medium text-public-ink/60">
                        <UserGroupIcon className="h-3.5 w-3.5" />
                        {item.jumlah_anggota_aktif} Anggota
                      </span>
                    </div>

                    <h3 className="mt-3.5 text-lg font-bold text-public-ink">
                      {item.nama}
                    </h3>

                    <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-public-ink/65">
                      {item.deskripsi ||
                        'Wadah pengembangan minat, bakat, dan prestasi siswa.'}
                    </p>

                    <div className="mt-4 space-y-1.5 border-t border-public-ink/10 pt-3.5 text-xs text-public-ink/70">
                      <p className="flex items-center gap-2">
                        <ClockIcon className="h-4 w-4 shrink-0 text-public-accent" />
                        <span className="truncate">
                          {item.jadwal || 'Jadwal menyusul'}
                        </span>
                      </p>
                      <p className="flex items-center gap-2">
                        <MapPinIcon className="h-4 w-4 shrink-0 text-public-accent" />
                        <span className="truncate">
                          {item.lokasi || 'Lingkungan Sekolah'}
                        </span>
                      </p>
                    </div>
                  </div>

                  <div className="mt-5 flex items-center gap-2 pt-2">
                    <Link
                      href={`/ekstrakurikuler/${item.id}`}
                      className="inline-flex flex-1 items-center justify-center rounded-xl bg-public-navy px-3.5 py-2 text-xs font-semibold text-white transition hover:opacity-90"
                    >
                      Detail & Pengurus
                    </Link>
                    <Link
                      href={`/daftar?ekskul_id=${item.id}`}
                      className="rounded-xl bg-public-accent px-3.5 py-2 text-xs font-semibold text-public-surface transition hover:opacity-90"
                    >
                      Daftar
                    </Link>
                  </div>
                </article>
              </RevealOnScroll>
            ))}
          </div>

          {/* Tombol Lihat Semua Ekskul saat mode preview di beranda */}
          {previewLimit && (hasMore || items.length > 0) && (
            <RevealOnScroll delay={0.2} duration={0.8}>
              <div className="mt-10 flex justify-center">
                <Link
                  href="/ekstrakurikuler"
                  className="rounded-xl bg-public-navy px-6 py-3 text-xs font-semibold text-white shadow-xs transition duration-300 hover:-translate-y-0.5 hover:opacity-90 sm:text-sm"
                >
                  Lihat Semua Ekskul ({items.length})
                </Link>
              </div>
            </RevealOnScroll>
          )}
        </>
      )}
    </section>
  );
}