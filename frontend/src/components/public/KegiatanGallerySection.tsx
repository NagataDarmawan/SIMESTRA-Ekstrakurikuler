'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
  CalendarDaysIcon,
  MapPinIcon,
  XMarkIcon,
} from '@heroicons/react/24/outline';
import { PublicKegiatanItem } from '@/types/public.types';

interface KegiatanGallerySectionProps {
  items: PublicKegiatanItem[];
  loading: boolean;
}

const API_BASE = (
  process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api'
).replace(/\/api\/?$/, '');

const toMediaUrl = (path?: string | null) =>
  !path
    ? ''
    : /^https?:\/\//i.test(path)
      ? path
      : `${API_BASE}${path.startsWith('/') ? path : `/${path}`}`;

export default function KegiatanGallerySection({
  items,
  loading,
}: KegiatanGallerySectionProps) {
  const [preview, setPreview] = useState<{ urls: string[]; idx: number } | null>(
    null,
  );
  const featured = items.slice(0, 6);

  if (!loading && featured.length === 0) return null;

  return (
    <section id="kegiatan" className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-semibold tracking-wider text-public-accent uppercase">
            Agenda & Dokumentasi
          </p>
          <h2 className="mt-1 text-2xl font-bold tracking-tight text-public-ink sm:text-3xl">
            Galeri Kegiatan Terbaru
          </h2>
          <p className="mt-1 text-sm text-public-ink/65">
            Dokumentasi latihan rutin, perlombaan, dan agenda ekstrakurikuler.
          </p>
        </div>

        <Link
          href="/kegiatan"
          className="self-start rounded-xl border border-public-ink/15 bg-public-surface px-4 py-2 text-xs font-semibold text-public-ink transition hover:border-public-accent hover:text-public-accent sm:self-auto"
        >
          Lihat Semua Kegiatan →
        </Link>
      </div>

      {loading ? (
        <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <div
              key={i}
              className="h-60 animate-pulse rounded-2xl border border-public-ink/10 bg-public-surface"
            />
          ))}
        </div>
      ) : (
        <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {featured.map((keg) => {
            const urls = (keg.dokumentasi || [])
              .map((d) => toMediaUrl(d.file_path))
              .filter(Boolean);

            return (
              <article
                key={keg.id}
                className="flex flex-col justify-between overflow-hidden rounded-2xl border border-public-ink/10 bg-public-surface transition hover:border-public-accent/40 hover:shadow-sm"
              >
                <div>
                  {urls[0] ? (
                    <button
                      type="button"
                      onClick={() => setPreview({ urls, idx: 0 })}
                      className="group relative block aspect-video w-full cursor-pointer overflow-hidden bg-public-ink/5"
                    >
                      <img
                        src={urls[0]}
                        alt={keg.nama}
                        className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                      />
                      {urls.length > 1 && (
                        <span className="absolute right-2.5 bottom-2.5 rounded-md bg-public-navy/85 px-2 py-0.5 text-[11px] font-semibold text-white">
                          +{urls.length - 1} foto
                        </span>
                      )}
                    </button>
                  ) : (
                    <div className="flex aspect-video w-full items-center justify-center bg-public-ink/5 text-xs text-public-ink/45">
                      Belum ada foto dokumentasi
                    </div>
                  )}

                  <div className="p-4">
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className="rounded-md bg-public-accent/10 px-2.5 py-0.5 font-bold text-public-accent">
                        {keg.ekstrakurikuler?.nama || 'Umum'}
                      </span>
                      <span className="text-[11px] font-semibold text-public-ink/55 uppercase">
                        {keg.status.replace('_', ' ')}
                      </span>
                    </div>

                    <h3 className="mt-2.5 line-clamp-1 text-base font-bold text-public-ink">
                      {keg.nama}
                    </h3>

                    {keg.lokasi && (
                      <p className="mt-1 flex items-center gap-1.5 text-xs text-public-ink/65">
                        <MapPinIcon className="h-3.5 w-3.5 shrink-0 text-public-accent" />
                        <span className="truncate">{keg.lokasi}</span>
                      </p>
                    )}
                  </div>
                </div>

                <div className="mx-4 flex items-center justify-between border-t border-public-ink/10 py-3 text-xs">
                  {keg.ekstrakurikuler ? (
                    <Link
                      href={`/ekstrakurikuler/${keg.ekstrakurikuler.id}`}
                      className="font-semibold text-public-navy transition hover:text-public-accent"
                    >
                      Detail Unit →
                    </Link>
                  ) : (
                    <span className="text-public-ink/50">Agenda Sekolah</span>
                  )}

                  <span className="inline-flex items-center gap-1 text-public-ink/55">
                    <CalendarDaysIcon className="h-3.5 w-3.5" />
                    {new Date(keg.tanggal).toLocaleDateString('id-ID', {
                      day: '2-digit',
                      month: 'short',
                      year: 'numeric',
                    })}
                  </span>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {preview && (
        <div
          onClick={() => setPreview(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4"
        >
          <button
            type="button"
            onClick={() => setPreview(null)}
            aria-label="Tutup foto"
            className="fixed top-4 right-4 cursor-pointer rounded-full bg-black/65 p-2 text-white hover:bg-black"
          >
            <XMarkIcon className="h-6 w-6" />
          </button>

          <img
            src={preview.urls[preview.idx]}
            alt="Dokumentasi kegiatan"
            onClick={(e) => {
              e.stopPropagation();
              if (preview.urls.length > 1) {
                setPreview({
                  ...preview,
                  idx: (preview.idx + 1) % preview.urls.length,
                });
              }
            }}
            className="max-h-[88vh] max-w-[92vw] cursor-pointer rounded-xl object-contain"
          />
        </div>
      )}
    </section>
  );
}