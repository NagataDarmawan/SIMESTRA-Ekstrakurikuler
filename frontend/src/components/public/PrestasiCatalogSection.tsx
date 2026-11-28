'use client';

import React from 'react';
import Link from 'next/link';
import {
  TrophyIcon,
  CalendarDaysIcon,
  UserIcon,
  BuildingOfficeIcon,
} from '@heroicons/react/24/outline';

export interface PrestasiPublicItem {
  id: number;
  nama_kejuaraan: string;
  peringkat: string;
  tingkat: string;
  penyelenggara?: string | null;
  tanggal: string;
  nama_peraih: string;
  ekstrakurikuler: {
    id: number;
    nama: string;
  };
}

interface PrestasiCatalogSectionProps {
  items: PrestasiPublicItem[];
  loading: boolean;
}

const formatTingkat = (tingkat: string) =>
  tingkat.replace(/_/g, ' ').toUpperCase();

export default function PrestasiCatalogSection({
  items,
  loading,
}: PrestasiCatalogSectionProps) {
  return (
    <section className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      {loading ? (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, idx) => (
            <div
              key={idx}
              className="h-56 animate-pulse rounded-2xl border border-public-ink/10 bg-public-surface"
            />
          ))}
        </div>
      ) : items.length === 0 ? (
        <div className="rounded-2xl border border-public-ink/10 bg-public-surface px-6 py-14 text-center">
          <TrophyIcon className="mx-auto h-10 w-10 text-public-ink/30" />
          <h2 className="mt-3 text-base font-bold text-public-ink">
            Prestasi Tidak Ditemukan
          </h2>
          <p className="mt-1 text-xs text-public-ink/60 sm:text-sm">
            Belum ada data prestasi yang sesuai dengan pencarian atau filter tingkat.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((item) => (
            <article
              key={item.id}
              className="flex flex-col justify-between rounded-2xl border border-public-ink/10 bg-public-surface p-5 shadow-xs transition duration-300 hover:-translate-y-1 hover:border-public-accent/40 hover:shadow-md"
            >
              <div>
                {/* Badge Peringkat & Tingkat */}
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 rounded-lg bg-public-accent/12 px-2.5 py-1 text-xs font-bold text-public-accent">
                    <TrophyIcon className="h-3.5 w-3.5" />
                    <span>{item.peringkat}</span>
                  </span>
                  <span className="rounded-md bg-public-navy/8 px-2.5 py-1 text-[11px] font-semibold tracking-wide text-public-navy">
                    {formatTingkat(item.tingkat)}
                  </span>
                </div>

                {/* Judul Kejuaraan */}
                <h2 className="mt-3.5 line-clamp-2 text-base font-bold text-public-ink">
                  {item.nama_kejuaraan}
                </h2>

                {/* Rincian Peraih, Penyelenggara & Tanggal */}
                <div className="mt-3 space-y-1.5 text-xs text-public-ink/70">
                  <p className="flex items-center gap-2">
                    <UserIcon className="h-4 w-4 shrink-0 text-public-accent" />
                    <span className="truncate font-medium text-public-ink">
                      {item.nama_peraih}
                    </span>
                  </p>
                  {item.penyelenggara && (
                    <p className="flex items-center gap-2">
                      <BuildingOfficeIcon className="h-4 w-4 shrink-0 text-public-ink/45" />
                      <span className="truncate">{item.penyelenggara}</span>
                    </p>
                  )}
                  <p className="flex items-center gap-2">
                    <CalendarDaysIcon className="h-4 w-4 shrink-0 text-public-ink/45" />
                    <span>
                      {new Date(item.tanggal).toLocaleDateString('id-ID', {
                        day: '2-digit',
                        month: 'long',
                        year: 'numeric',
                      })}
                    </span>
                  </p>
                </div>
              </div>

              {/* Footer Card: Link ke Ekstrakurikuler Terkait */}
              <div className="mt-5 flex items-center justify-between border-t border-public-ink/10 pt-3.5 text-xs">
                <span className="text-public-ink/55">Unit Ekskul</span>
                <Link
                  href={`/ekstrakurikuler/${item.ekstrakurikuler.id}`}
                  className="font-semibold text-public-navy transition hover:text-public-accent"
                >
                  {item.ekstrakurikuler.nama} →
                </Link>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}