'use client';

import React, { useEffect, useState } from 'react';
import { XMarkIcon } from '@heroicons/react/24/outline';
import Button from '@/components/ui/Button';
import { kegiatanService } from '@/services/kegiatan.service';
import { KegiatanItem } from '@/types/kegiatan.types';

interface KegiatanDetailModalProps {
  kegiatanId: number | null;
  onClose: () => void;
}

export default function KegiatanDetailModal({
  kegiatanId,
  onClose,
}: KegiatanDetailModalProps) {
  const [detail, setDetail] = useState<KegiatanItem | null>(null);
  const [loading, setLoading] = useState<boolean>(false);

  useEffect(() => {
    if (!kegiatanId) {
      setDetail(null);
      return;
    }

    let cancelled = false;
    const loadDetail = async () => {
      try {
        setLoading(true);
        const res = await kegiatanService.getById(kegiatanId);
        if (!cancelled && res.data) {
          setDetail(res.data);
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    loadDetail();
    return () => {
      cancelled = true;
    };
  }, [kegiatanId]);

  if (!kegiatanId) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-admin-ink/40 p-3 backdrop-blur-xs sm:p-4">
      <div className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-2xl border border-admin-ink/12 bg-admin-surface p-4 shadow-lg sm:p-6">
        <div className="flex items-start justify-between gap-3 border-b border-admin-ink/12 pb-3.5 sm:pb-4">
          <div>
            {detail && (
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-md border border-admin-ink/15 bg-admin-bg px-2 py-0.5 text-[11px] font-medium text-admin-ink/70">
                  {detail.ekstrakurikuler.nama}
                </span>
                <span className="rounded-full border border-admin-ink/20 bg-admin-bg px-2.5 py-0.5 text-[11px] font-medium text-admin-ink">
                  {detail.status}
                </span>
              </div>
            )}
            <h2 className="mt-2 text-lg font-semibold text-admin-ink">
              {loading ? 'Memuat detail kegiatan...' : detail?.nama}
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

        {loading || !detail ? (
          <div className="py-10 text-center text-sm text-admin-ink/55">
            Mengambil rincian agenda dan dokumentasi...
          </div>
        ) : (
          <div className="mt-4 space-y-4 text-sm">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="rounded-xl border border-admin-ink/10 bg-admin-bg p-3">
                <p className="text-xs text-admin-ink/55 uppercase">
                  Waktu Pelaksanaan
                </p>
                <p className="mt-0.5 font-medium text-admin-ink">
                  {new Date(detail.tanggal).toLocaleString('id-ID', {
                    dateStyle: 'full',
                    timeStyle: 'short',
                  })}{' '}
                  WIB
                </p>
              </div>

              <div className="rounded-xl border border-admin-ink/10 bg-admin-bg p-3">
                <p className="text-xs text-admin-ink/55 uppercase">Lokasi</p>
                <p className="mt-0.5 font-medium text-admin-ink">
                  {detail.lokasi || 'Belum diatur'}
                </p>
              </div>
            </div>

            <div>
              <p className="text-xs font-medium text-admin-ink/55 uppercase">
                Deskripsi Kegiatan
              </p>
              <p className="mt-1 leading-relaxed text-admin-ink/80">
                {detail.deskripsi || 'Tidak ada catatan tambahan.'}
              </p>
            </div>

            <div>
              <p className="text-xs font-medium text-admin-ink/55 uppercase">
                Dokumentasi Terlampir ({detail.dokumentasi?.length ?? 0})
              </p>
              {!detail.dokumentasi || detail.dokumentasi.length === 0 ? (
                <p className="mt-1 text-xs text-admin-ink/45">
                  Belum ada file dokumentasi yang diunggah untuk kegiatan ini.
                </p>
              ) : (
                <ul className="mt-2 space-y-1.5">
                  {detail.dokumentasi.map((dok) => (
                    <li
                      key={dok.id}
                      className="flex items-center justify-between gap-3 rounded-xl border border-admin-ink/10 bg-admin-bg px-3.5 py-2 text-xs"
                    >
                      <div className="min-w-0">
                        <p className="truncate font-medium text-admin-ink">
                          {dok.judul}
                        </p>
                        {dok.uploader && (
                          <p className="mt-0.5 text-admin-ink/55">
                            Diunggah oleh {dok.uploader.nama}
                          </p>
                        )}
                      </div>
                      <span className="shrink-0 text-[11px] text-admin-ink/55">
                        {new Date(dok.createdAt).toLocaleDateString('id-ID')}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        )}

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