'use client';

import React from 'react';
import { TrophyIcon, CalendarIcon } from '@heroicons/react/24/outline';
import { PublicPrestasiItem } from '@/types/public.types';

interface EkskulPrestasiSectionProps {
  prestasi: PublicPrestasiItem[];
}

export default function EkskulPrestasiSection({
  prestasi,
}: EkskulPrestasiSectionProps) {
  return (
    <section className="rounded-2xl border border-public-ink/10 bg-public-surface p-6">
      <div className="flex items-center gap-2.5">
        <TrophyIcon className="h-5 w-5 text-public-accent" />
        <h2 className="text-lg font-bold text-public-ink">
          Prestasi & Kejuaraan
        </h2>
      </div>
      <p className="mt-1 text-xs text-public-ink/60">
        Daftar penghargaan yang telah diraih oleh unit ekstrakurikuler ini.
      </p>

      {prestasi.length === 0 ? (
        <div className="mt-4 rounded-xl border border-public-ink/10 bg-public-bg p-6 text-center text-xs text-public-ink/55">
          Belum ada catatan prestasi untuk ekstrakurikuler ini.
        </div>
      ) : (
        <div className="mt-5 grid grid-cols-1 gap-3.5 sm:grid-cols-2">
          {prestasi.map((pr) => (
            <div
              key={pr.id}
              className="rounded-xl border border-public-ink/10 bg-public-bg p-4"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="rounded-md bg-public-accent/10 px-2.5 py-0.5 text-xs font-bold text-public-accent">
                  {pr.peringkat}
                </span>
                <span className="text-[11px] font-semibold text-public-ink/60 uppercase">
                  {pr.tingkat.replace('_', ' ')}
                </span>
              </div>

              <h3 className="mt-2.5 text-sm font-bold text-public-ink">
                {pr.nama_kejuaraan}
              </h3>
              <p className="mt-1 text-xs text-public-ink/75">
                Peraih: {pr.nama_peraih}
              </p>

              <div className="mt-3 flex items-center justify-between border-t border-public-ink/10 pt-2.5 text-[11px] text-public-ink/55">
                <span>{pr.penyelenggara || 'Penyelenggara Umum'}</span>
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
    </section>
  );
}