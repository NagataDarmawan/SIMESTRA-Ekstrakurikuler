'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import {
  ArrowLeftIcon,
  PlusIcon,
  PencilSquareIcon,
  TrashIcon,
  PhotoIcon,
} from '@heroicons/react/24/outline';
import { useDokumentasi } from '@/hooks/useDokumentasi';
import { API_SERVER_ORIGIN } from '@/services/dokumentasi.service';
import {
  KegiatanDokumentasiItem,
  StatusKegiatan,
} from '@/types/kegiatan.types';
import Button from '@/components/ui/Button';
import ToastNotification from '@/components/ui/ToastNotification';
import DokumentasiUploadModal from '@/components/dokumentasi/DokumentasiUploadModal';

const STATUS_CHOICES: StatusKegiatan[] = [
  'RENCANA',
  'BERLANGSUNG',
  'SELESAI',
  'DIBATALKAN',
];

export default function KegiatanDetailPage() {
  const params = useParams();
  const kegiatanId = Number(params?.id);

  const {
    kegiatan,
    dokumentasiList,
    loading,
    feedback,
    setFeedback,
    deletingId,
    updatingStatus,
    changeStatus,
    uploadDokumentasi,
    updateDokumentasi,
    deleteDokumentasi,
  } = useDokumentasi(kegiatanId);

  const [isUploadOpen, setIsUploadOpen] = useState(false);
  const [editingDok, setEditingDok] =
    useState<KegiatanDokumentasiItem | null>(null);

  return (
    <div className="space-y-6">
      <ToastNotification
        toast={feedback}
        onClose={() => setFeedback(null)}
      />

      <div>
        <Link
          href="/dashboard/kegiatan"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-admin-ink/65 transition hover:text-admin-ink"
        >
          <ArrowLeftIcon className="h-3.5 w-3.5" />
          <span>Kembali ke Daftar Kegiatan</span>
        </Link>
      </div>

      {loading ? (
        <div className="rounded-2xl border border-admin-ink/12 bg-admin-surface p-8 text-center text-sm text-admin-ink/55">
          Memuat rincian kegiatan dan dokumentasi...
        </div>
      ) : !kegiatan ? (
        <div className="rounded-2xl border border-admin-ink/12 bg-admin-surface p-8 text-center text-sm text-admin-ink/60">
          Data kegiatan tidak ditemukan.
        </div>
      ) : (
        <>
          <div className="rounded-2xl border border-admin-ink/12 bg-admin-surface p-5 sm:p-6">
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-md border border-admin-ink/15 bg-admin-bg px-2.5 py-0.5 text-xs font-medium text-admin-ink/75">
                    {kegiatan.ekstrakurikuler.nama}
                  </span>
                  {kegiatan.ekstrakurikuler.kategori && (
                    <span className="text-xs text-admin-ink/50">
                      • {kegiatan.ekstrakurikuler.kategori}
                    </span>
                  )}
                </div>
                <h1 className="mt-2 text-xl font-semibold tracking-tight text-admin-ink sm:text-2xl">
                  {kegiatan.nama}
                </h1>
              </div>

              <div className="flex items-center gap-2">
                <label
                  htmlFor="detail-status-kegiatan"
                  className="text-xs font-medium text-admin-ink/60"
                >
                  Status:
                </label>
                <select
                  id="detail-status-kegiatan"
                  value={kegiatan.status}
                  disabled={updatingStatus}
                  onChange={(e) =>
                    changeStatus(e.target.value as StatusKegiatan)
                  }
                  className="rounded-xl border border-admin-ink/20 bg-admin-bg px-3 py-1.5 text-xs font-medium text-admin-ink focus:border-admin-ink focus:outline-none disabled:opacity-60"
                >
                  {STATUS_CHOICES.map((st) => (
                    <option key={st} value={st}>
                      {st}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="mt-5 grid grid-cols-1 gap-3 border-t border-admin-ink/10 pt-4 text-sm sm:grid-cols-2">
              <div className="rounded-xl border border-admin-ink/10 bg-admin-bg p-3.5">
                <p className="text-xs text-admin-ink/55 uppercase">
                  Jadwal Pelaksanaan
                </p>
                <p className="mt-0.5 font-medium text-admin-ink">
                  {new Date(kegiatan.tanggal).toLocaleString('id-ID', {
                    dateStyle: 'full',
                    timeStyle: 'short',
                  })}{' '}
                  WIB
                </p>
              </div>

              <div className="rounded-xl border border-admin-ink/10 bg-admin-bg p-3.5">
                <p className="text-xs text-admin-ink/55 uppercase">Lokasi</p>
                <p className="mt-0.5 font-medium text-admin-ink">
                  {kegiatan.lokasi || 'Belum diatur'}
                </p>
              </div>

              {kegiatan.deskripsi && (
                <div className="rounded-xl border border-admin-ink/10 bg-admin-bg p-3.5 sm:col-span-2">
                  <p className="text-xs text-admin-ink/55 uppercase">
                    Deskripsi Kegiatan
                  </p>
                  <p className="mt-1 leading-relaxed text-admin-ink/85">
                    {kegiatan.deskripsi}
                  </p>
                </div>
              )}
            </div>
          </div>

          <div className="space-y-4">
            <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
              <div>
                <h2 className="text-base font-semibold text-admin-ink">
                  Dokumentasi Kegiatan ({dokumentasiList.length})
                </h2>
                <p className="text-xs text-admin-ink/60">
                  Arsip foto pelaksanaan kegiatan untuk laporan dan publikasi.
                </p>
              </div>

              <Button
                type="button"
                onClick={() => {
                  setEditingDok(null);
                  setIsUploadOpen(true);
                }}
                className="self-start sm:self-auto"
              >
                <PlusIcon className="h-4 w-4" />
                <span>Unggah Dokumentasi</span>
              </Button>
            </div>

            {dokumentasiList.length === 0 ? (
              <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-admin-ink/20 bg-admin-surface px-4 py-12 text-center">
                <PhotoIcon className="h-8 w-8 text-admin-ink/35" />
                <p className="mt-2 text-sm font-medium text-admin-ink">
                  Belum ada dokumentasi diunggah
                </p>
                <p className="mt-0.5 text-xs text-admin-ink/55">
                  Klik tombol Unggah Dokumentasi untuk menambahkan foto kegiatan ini.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {dokumentasiList.map((dok) => {
                  const imageUrl = dok.filePath.startsWith('http')
                    ? dok.filePath
                    : `${API_SERVER_ORIGIN}${dok.filePath}`;

                  return (
                    <div
                      key={dok.id}
                      className="flex flex-col overflow-hidden rounded-2xl border border-admin-ink/12 bg-admin-surface"
                    >
                      <div className="relative aspect-video w-full overflow-hidden border-b border-admin-ink/10 bg-admin-bg">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={imageUrl}
                          alt={dok.judul}
                          className="h-full w-full object-cover"
                        />
                      </div>

                      <div className="flex flex-1 flex-col justify-between p-4">
                        <div>
                          <h3 className="text-sm font-semibold text-admin-ink">
                            {dok.judul}
                          </h3>
                          {dok.deskripsi && (
                            <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-admin-ink/65">
                              {dok.deskripsi}
                            </p>
                          )}
                        </div>

                        <div className="mt-4 flex items-center justify-between border-t border-admin-ink/10 pt-3">
                          <div className="text-[11px] text-admin-ink/55">
                            <p>{dok.uploader?.nama || 'Admin'}</p>
                            <p>
                              {new Date(dok.createdAt).toLocaleDateString(
                                'id-ID',
                                {
                                  day: '2-digit',
                                  month: 'short',
                                  year: 'numeric',
                                }
                              )}
                            </p>
                          </div>

                          <div className="flex items-center gap-1">
                            <Button
                              type="button"
                              variant="ghost"
                              size="sm"
                              onClick={() => {
                                setEditingDok(dok);
                                setIsUploadOpen(true);
                              }}
                              title="Edit Keterangan"
                              aria-label="Edit Keterangan"
                              className="px-2"
                            >
                              <PencilSquareIcon className="h-4 w-4" />
                            </Button>

                            <Button
                              type="button"
                              variant="danger"
                              size="sm"
                              isLoading={deletingId === dok.id}
                              loadingText="..."
                              onClick={() => deleteDokumentasi(dok)}
                              title="Hapus Dokumentasi"
                              aria-label="Hapus Dokumentasi"
                              className="px-2"
                            >
                              <TrashIcon className="h-4 w-4" />
                            </Button>
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </>
      )}

      <DokumentasiUploadModal
        isOpen={isUploadOpen}
        editingItem={editingDok}
        onClose={() => setIsUploadOpen(false)}
        onUpload={uploadDokumentasi}
        onUpdate={updateDokumentasi}
      />
    </div>
  );
}