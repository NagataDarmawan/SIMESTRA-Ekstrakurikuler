'use client';

import React from 'react';
import Link from 'next/link';
import { TrophyIcon, CalendarIcon } from '@heroicons/react/24/outline';
import { PublicPrestasiItem } from '@/types/public.types';

interface PrestasiTerbaruSectionProps {
  items: PublicPrestasiItem[];
  loading: boolean;
}

const MAX_ITEMS = 6;

export default function PrestasiTerbaruSection({
  items,
  loading,
}: PrestasiTerbaruSectionProps) {
  const featured = items.slice(0, MAX_ITEMS);

  if (!loading && featured.length === 0) return null;

  return (
    <section
      id="prestasi"
      className="border-y border-public-ink/10 bg-public-surface"
    >
      <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold tracking-wider text-public-accent uppercase">
              Rekam Jejak Kejuaraan
            </p>
            <h2 className="mt-1 text-2xl font-bold tracking-tight text-public-ink sm:text-3xl">
              Prestasi Terbaru
            </h2>
            <p className="mt-1 text-sm text-public-ink/65">
              Capaian penghargaan terbaru dari berbagai unit ekstrakurikuler
              sekolah.
            </p>
          </div>

          <Link
            href="/prestasi"
            className="self-start rounded-xl border border-public-ink/15 bg-public-bg px-4 py-2 text-xs font-semibold text-public-ink transition hover:border-public-accent hover:text-public-accent sm:self-auto"
          >
            Lihat Semua Prestasi →
          </Link>
        </div>

        {loading ? (
          <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: MAX_ITEMS }).map((_, idx) => (
              <div
                key={idx}
                className="h-44 animate-pulse rounded-2xl border border-public-ink/10 bg-public-bg"
              />
            ))}
          </div>
        ) : (
          <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {featured.map((pr) => (
              <div
                key={pr.id}
                className="flex flex-col justify-between rounded-2xl border border-public-ink/10 bg-public-bg p-5 transition hover:border-public-accent/40 hover:shadow-sm"
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 rounded-lg bg-public-accent/10 px-2.5 py-1 text-xs font-bold text-public-accent">
                      <TrophyIcon className="h-3.5 w-3.5" />
                      {pr.peringkat}
                    </span>
                    <span className="rounded-md border border-public-ink/15 px-2 py-0.5 text-[10px] font-semibold text-public-ink/70 uppercase">
                      {pr.tingkat.replace('_', ' ')}
                    </span>
                  </div>

                  <h3 className="mt-3 text-base font-bold text-public-ink">
                    {pr.nama_kejuaraan}
                  </h3>
                  <p className="mt-1 text-xs font-medium text-public-ink/75">
                    Peraih: {pr.nama_peraih}
                  </p>
                </div>

                <div className="mt-4 flex items-center justify-between border-t border-public-ink/10 pt-3 text-xs text-public-ink/60">
                  {pr.ekstrakurikuler ? (
                    <Link
                      href={`/ekstrakurikuler/${pr.ekstrakurikuler.id}`}
                      className="font-semibold text-public-accent hover:underline"
                    >
                      {pr.ekstrakurikuler.nama}
                    </Link>
                  ) : (
                    <span />
                  )}

                  <span className="inline-flex items-center gap-1">
                    <CalendarIcon className="h-3.5 w-3.5" />
                    {new Date(pr.tanggal).toLocaleDateString('id-ID', {
                      day: '2-digit',
                      month: 'short',
                      year: 'numeric',
                    })}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}