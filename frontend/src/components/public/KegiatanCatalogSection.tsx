'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  CalendarDaysIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  MapPinIcon,
  PhotoIcon,
  XMarkIcon,
} from '@heroicons/react/24/outline';

export interface DokumentasiItem {
  id: number;
  judul?: string | null;
  deskripsi?: string | null;
  file_path: string;
}

export interface KegiatanPublicItem {
  id: number;
  nama: string;
  tanggal: string;
  lokasi?: string | null;
  deskripsi?: string | null;
  status: string;
  ekstrakurikuler: {
    id: number;
    nama: string;
  };
  dokumentasi: DokumentasiItem[];
}

interface KegiatanCatalogSectionProps {
  items: KegiatanPublicItem[];
  loading: boolean;
}

interface ActiveLightbox {
  kegiatanNama: string;
  photos: {
    id: number;
    judul?: string | null;
    deskripsi?: string | null;
    url: string;
  }[];
  index: number;
}

const API_BASE_URL = (
  process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api'
).replace(/\/api\/?$/, '');

const resolveMediaUrl = (filePath?: string | null) => {
  if (!filePath) return '';
  if (/^https?:\/\//i.test(filePath)) return filePath;
  const normalized = filePath.startsWith('/') ? filePath : `/${filePath}`;
  return `${API_BASE_URL}${normalized}`;
};

const formatStatus = (status: string) => status.replace(/_/g, ' ').toUpperCase();

export default function KegiatanCatalogSection({
  items,
  loading,
}: KegiatanCatalogSectionProps) {
  const [lightbox, setLightbox] = useState<ActiveLightbox | null>(null);

  const stepPhoto = (delta: number) => {
    setLightbox((prev) => {
      if (!prev || prev.photos.length <= 1) return prev;
      const nextIndex =
        (prev.index + delta + prev.photos.length) % prev.photos.length;
      return { ...prev, index: nextIndex };
    });
  };

  useEffect(() => {
    if (!lightbox) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLightbox(null);
      if (e.key === 'ArrowRight') stepPhoto(1);
      if (e.key === 'ArrowLeft') stepPhoto(-1);
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [lightbox]);

  const openLightbox = (keg: KegiatanPublicItem) => {
    const photos = (keg.dokumentasi || [])
      .map((doc) => ({
        id: doc.id,
        judul: doc.judul,
        deskripsi: doc.deskripsi,
        url: resolveMediaUrl(doc.file_path),
      }))
      .filter((doc) => Boolean(doc.url));

    if (photos.length === 0) return;
    setLightbox({ kegiatanNama: keg.nama, photos, index: 0 });
  };

  const currentPhoto = lightbox ? lightbox.photos[lightbox.index] : null;

  return (
    <section className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      {loading ? (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, idx) => (
            <div
              key={idx}
              className="h-64 animate-pulse rounded-2xl border border-public-ink/10 bg-public-surface"
            />
          ))}
        </div>
      ) : items.length === 0 ? (
        <div className="rounded-2xl border border-public-ink/10 bg-public-surface px-6 py-14 text-center">
          <PhotoIcon className="mx-auto h-10 w-10 text-public-ink/30" />
          <h2 className="mt-3 text-base font-bold text-public-ink">
            Kegiatan Tidak Ditemukan
          </h2>
          <p className="mt-1 text-xs text-public-ink/60 sm:text-sm">
            Belum ada dokumentasi kegiatan yang sesuai dengan pencarian atau filter.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((keg) => {
            const cover = keg.dokumentasi?.[0];
            const imageUrl = resolveMediaUrl(cover?.file_path);

            return (
              <article
                key={keg.id}
                className="flex flex-col justify-between overflow-hidden rounded-2xl border border-public-ink/10 bg-public-surface shadow-xs transition duration-300 hover:-translate-y-1 hover:border-public-accent/40 hover:shadow-md"
              >
                <div>
                  {cover && imageUrl ? (
                    <button
                      type="button"
                      onClick={() => openLightbox(keg)}
                      className="group relative block aspect-video w-full cursor-pointer overflow-hidden bg-public-ink/5 text-left"
                    >
                      <img
                        src={imageUrl}
                        alt={cover.judul || keg.nama}
                        className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                      />
                      {keg.dokumentasi.length > 1 && (
                        <span className="absolute right-3 bottom-3 rounded-lg bg-public-navy/85 px-2.5 py-1 text-[11px] font-semibold text-white">
                          +{keg.dokumentasi.length - 1} foto
                        </span>
                      )}
                    </button>
                  ) : (
                    <div className="flex aspect-video w-full items-center justify-center bg-public-ink/5 text-xs text-public-ink/45">
                      Belum ada foto dokumentasi
                    </div>
                  )}

                  <div className="p-5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1.5 rounded-lg bg-public-accent/12 px-2.5 py-1 text-xs font-bold text-public-accent">
                        <PhotoIcon className="h-3.5 w-3.5" />
                        <span>{keg.dokumentasi?.length || 0} Foto</span>
                      </span>
                      <span className="rounded-md bg-public-navy/8 px-2.5 py-1 text-[11px] font-semibold tracking-wide text-public-navy">
                        {formatStatus(keg.status)}
                      </span>
                    </div>

                    <h2 className="mt-3.5 line-clamp-2 text-base font-bold text-public-ink">
                      {keg.nama}
                    </h2>

                    {keg.deskripsi && (
                      <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-public-ink/65">
                        {keg.deskripsi}
                      </p>
                    )}

                    <div className="mt-3 space-y-1.5 text-xs text-public-ink/70">
                      {keg.lokasi && (
                        <p className="flex items-center gap-2">
                          <MapPinIcon className="h-4 w-4 shrink-0 text-public-accent" />
                          <span className="truncate">{keg.lokasi}</span>
                        </p>
                      )}
                      <p className="flex items-center gap-2">
                        <CalendarDaysIcon className="h-4 w-4 shrink-0 text-public-ink/45" />
                        <span>
                          {new Date(keg.tanggal).toLocaleDateString('id-ID', {
                            day: '2-digit',
                            month: 'long',
                            year: 'numeric',
                          })}
                        </span>
                      </p>
                    </div>
                  </div>
                </div>

                <div className="mx-5 flex items-center justify-between border-t border-public-ink/10 py-3.5 text-xs">
                  <span className="text-public-ink/55">Unit Ekskul</span>
                  <Link
                    href={`/ekstrakurikuler/${keg.ekstrakurikuler.id}`}
                    className="font-semibold text-public-navy transition hover:text-public-accent"
                  >
                    {keg.ekstrakurikuler.nama} →
                  </Link>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {lightbox && currentPhoto && (
        <div
          role="dialog"
          aria-modal="true"
          onClick={() => setLightbox(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4"
        >
          <button
            type="button"
            onClick={() => setLightbox(null)}
            aria-label="Tutup pratinjau foto"
            className="fixed top-4 right-4 z-10 cursor-pointer rounded-full bg-black/65 p-2.5 text-white transition hover:bg-black/90"
          >
            <XMarkIcon className="h-6 w-6" />
          </button>

          {lightbox.photos.length > 1 && (
            <>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  stepPhoto(-1);
                }}
                aria-label="Foto sebelumnya"
                className="fixed left-4 top-1/2 z-10 -translate-y-1/2 cursor-pointer rounded-full bg-black/65 p-2.5 text-white transition hover:bg-black/90"
              >
                <ChevronLeftIcon className="h-6 w-6" />
              </button>

              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  stepPhoto(1);
                }}
                aria-label="Foto berikutnya"
                className="fixed right-4 top-1/2 z-10 -translate-y-1/2 cursor-pointer rounded-full bg-black/65 p-2.5 text-white transition hover:bg-black/90"
              >
                <ChevronRightIcon className="h-6 w-6" />
              </button>
            </>
          )}

          <img
            src={currentPhoto.url}
            alt={currentPhoto.judul || lightbox.kegiatanNama}
            onClick={(e) => e.stopPropagation()}
            className="max-h-[88vh] max-w-[92vw] rounded-xl object-contain shadow-2xl"
          />
        </div>
      )}
    </section>
  );
}