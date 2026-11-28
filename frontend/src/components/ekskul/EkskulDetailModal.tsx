'use client';

import React from 'react';
import { XMarkIcon } from '@heroicons/react/24/outline';
import Button from '@/components/ui/Button';
import { EkskulItem } from '@/types/ekskul.types';

interface EkskulDetailModalProps {
  item: EkskulItem | null;
  onClose: () => void;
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

export default function EkskulDetailModal({
  item,
  onClose,
}: EkskulDetailModalProps) {
  if (!item) return null;

  const fotoSrc = toMediaUrl(item.foto_url);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-admin-ink/40 p-3 backdrop-blur-xs sm:p-4">
      <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-admin-ink/12 bg-admin-surface p-4 shadow-lg sm:p-6">
        <div className="flex items-start justify-between gap-3 border-b border-admin-ink/12 pb-3.5 sm:items-center sm:pb-4">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-md border border-admin-ink/15 bg-admin-bg px-2 py-0.5 text-[11px] font-medium text-admin-ink/70">
                {item.kategori}
              </span>
              <span
                className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-medium ${
                  item.status === 'AKTIF'
                    ? 'border-status-success-border bg-status-success-bg text-status-success-text'
                    : 'border-status-danger-border bg-status-danger-bg text-status-danger-text'
                }`}
              >
                {item.status}
              </span>
            </div>
            <h2 className="mt-2 text-lg font-semibold text-admin-ink">
              {item.nama}
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup detail"
            className="shrink-0 rounded-lg p-1.5 text-admin-ink/60 hover:bg-admin-bg hover:text-admin-ink"
          >
            <XMarkIcon className="h-5 w-5" />
          </button>
        </div>

        <div className="mt-4 space-y-4 text-sm">
          {fotoSrc && (
            <div className="overflow-hidden rounded-xl border border-admin-ink/12 bg-admin-bg">
              <img
                src={fotoSrc}
                alt={item.nama}
                className="h-48 w-full object-cover"
              />
            </div>
          )}

          <div className="grid grid-cols-2 gap-3 rounded-xl border border-admin-ink/12 bg-admin-bg p-3.5">
            <div>
              <p className="text-xs text-admin-ink/55">Anggota Aktif</p>
              <p className="mt-0.5 font-semibold text-admin-ink">
                {item.jumlah_anggota_aktif} siswa
              </p>
            </div>
            <div>
              <p className="text-xs text-admin-ink/55">Agenda Kegiatan</p>
              <p className="mt-0.5 font-semibold text-admin-ink">
                {item.jumlah_kegiatan} kegiatan
              </p>
            </div>
          </div>

          <div className="space-y-2.5">
            <div>
              <p className="text-xs font-medium text-admin-ink/55 uppercase">
                Guru Pembina
              </p>
              <p className="mt-0.5 text-admin-ink">
                {item.guru_pembina || 'Belum diatur'}
              </p>
            </div>

            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              <div>
                <p className="text-xs font-medium text-admin-ink/55 uppercase">
                  Jadwal Latihan
                </p>
                <p className="mt-0.5 text-admin-ink">
                  {item.jadwal || 'Belum diatur'}
                </p>
              </div>
              <div>
                <p className="text-xs font-medium text-admin-ink/55 uppercase">
                  Lokasi
                </p>
                <p className="mt-0.5 text-admin-ink">
                  {item.lokasi || 'Belum diatur'}
                </p>
              </div>
            </div>

            <div>
              <p className="text-xs font-medium text-admin-ink/55 uppercase">
                Deskripsi
              </p>
              <p className="mt-0.5 leading-relaxed text-admin-ink/80">
                {item.deskripsi || 'Tidak ada deskripsi.'}
              </p>
            </div>

            <div>
              <p className="text-xs font-medium text-admin-ink/55 uppercase">
                Akun Pengelola Ditugaskan
              </p>
              {item.pengelola.length === 0 ? (
                <p className="mt-0.5 text-xs text-admin-ink/45">
                  Belum ada akun pengelola yang ditugaskan.
                </p>
              ) : (
                <ul className="mt-1.5 space-y-1">
                  {item.pengelola.map((p) => (
                    <li
                      key={p.id}
                      className="flex items-center justify-between rounded-lg border border-admin-ink/10 bg-admin-bg px-3 py-1.5 text-xs"
                    >
                      <span className="font-medium text-admin-ink">{p.nama}</span>
                      <span className="text-admin-ink/60">{p.email}</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </div>

        <div className="mt-5 flex justify-end border-t border-admin-ink/12 pt-4">
          <Button
            type="button"
            variant="secondary"
            onClick={onClose}
            className="w-full sm:w-auto"
          >
            Tutup
          </Button>
        </div>
      </div>
    </div>
  );
}