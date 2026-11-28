'use client';

import React from 'react';
import { CalendarDaysIcon } from '@heroicons/react/24/outline';

interface DokumentasiItem {
  id: number;
  judul?: string | null;
  file_path: string;
}

export interface KegiatanDetailItem {
  id: number;
  nama: string;
  tanggal: string;
  deskripsi?: string | null;
  status: string;
  dokumentasi?: DokumentasiItem[];
}

interface EkskulKegiatanSectionProps {
  kegiatan: KegiatanDetailItem[];
  apiBaseUrl: string;
}

export default function EkskulKegiatanSection({
  kegiatan = [],
  apiBaseUrl,
}: EkskulKegiatanSectionProps) {
  return (
    <section className="rounded-2xl border border-public-ink/10 bg-public-surface p-6">
      <div className="flex items-center gap-2.5">
        <CalendarDaysIcon className="h-5 w-5 text-public-accent" />
        <h2 className="text-lg font-bold text-public-ink">
          Kegiatan & Dokumentasi
        </h2>
      </div>

      {kegiatan.length === 0 ? (
        <p className="mt-4 text-xs text-public-ink/55">
          Belum ada kegiatan yang dipublikasikan untuk ekstrakurikuler ini.
        </p>
      ) : (
        <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
          {kegiatan.map((keg) => (
            <div
              key={keg.id}
              className="overflow-hidden rounded-xl border border-public-ink/10 bg-public-bg"
            >
              {keg.dokumentasi?.[0] && (
                <img
                  src={`${apiBaseUrl}${keg.dokumentasi[0].file_path}`}
                  alt={keg.dokumentasi[0].judul || keg.nama}
                  className="h-44 w-full object-cover"
                />
              )}
              <div className="p-4">
                <div className="flex items-center justify-between gap-2 text-[11px] text-public-ink/60">
                  <span>
                    {new Date(keg.tanggal).toLocaleDateString('id-ID', {
                      day: '2-digit',
                      month: 'long',
                      year: 'numeric',
                    })}
                  </span>
                  <span className="font-semibold text-public-accent">
                    {keg.status}
                  </span>
                </div>
                <h3 className="mt-1.5 text-sm font-bold text-public-ink">
                  {keg.nama}
                </h3>
                {keg.deskripsi && (
                  <p className="mt-1 text-xs text-public-ink/65">
                    {keg.deskripsi}
                  </p>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}