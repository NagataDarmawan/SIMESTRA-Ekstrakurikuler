'use client';

import React from 'react';
import { XMarkIcon } from '@heroicons/react/24/outline';
import Button from '@/components/ui/Button';
import { PendaftaranItem } from '@/types/pendaftaran.types';

interface PendaftaranDetailModalProps {
  item: PendaftaranItem | null;
  processingId: number | null;
  onClose: () => void;
  onVerifikasi: (
    item: PendaftaranItem,
    keputusan: 'TERIMA' | 'TOLAK'
  ) => Promise<void>;
}

export default function PendaftaranDetailModal({
  item,
  processingId,
  onClose,
  onVerifikasi,
}: PendaftaranDetailModalProps) {
  if (!item) return null;

  const isPending = item.status === 'MENUNGGU';
  const isBusy = processingId === item.id;

  const statusBadge =
    item.status === 'DITERIMA'
      ? 'border-status-success-border bg-status-success-bg text-status-success-text'
      : item.status === 'DITOLAK'
        ? 'border-status-danger-border bg-status-danger-bg text-status-danger-text'
        : 'border-admin-ink/20 bg-admin-bg text-admin-ink';

  const handleAction = async (keputusan: 'TERIMA' | 'TOLAK') => {
    await onVerifikasi(item, keputusan);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-admin-ink/40 p-3 backdrop-blur-xs sm:p-4">
      <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-admin-ink/12 bg-admin-surface p-4 shadow-lg sm:p-6">
        <div className="flex items-start justify-between gap-3 border-b border-admin-ink/12 pb-3.5 sm:pb-4">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-md border border-admin-ink/15 bg-admin-bg px-2 py-0.5 text-[11px] font-medium text-admin-ink/70">
                {item.sumber}
              </span>
              <span
                className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-medium ${statusBadge}`}
              >
                {item.status}
              </span>
            </div>
            <h2 className="mt-2 text-lg font-semibold text-admin-ink">
              {item.siswa.nama}
            </h2>
            <p className="text-xs text-admin-ink/60">
              Tujuan: {item.ekstrakurikuler.nama}
            </p>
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

        <div className="mt-4 grid grid-cols-1 gap-3 text-sm sm:grid-cols-2">
          <div className="rounded-xl border border-admin-ink/10 bg-admin-bg p-3">
            <p className="text-xs text-admin-ink/55 uppercase">NIS</p>
            <p className="mt-0.5 font-medium text-admin-ink">{item.siswa.nis}</p>
          </div>

          <div className="rounded-xl border border-admin-ink/10 bg-admin-bg p-3">
            <p className="text-xs text-admin-ink/55 uppercase">Kelas</p>
            <p className="mt-0.5 font-medium text-admin-ink">
              {item.siswa.kelas}
            </p>
          </div>

          <div className="rounded-xl border border-admin-ink/10 bg-admin-bg p-3">
            <p className="text-xs text-admin-ink/55 uppercase">Jenis Kelamin</p>
            <p className="mt-0.5 font-medium text-admin-ink">
              {item.siswa.jenisKelamin === 'L' ? 'Laki-laki' : 'Perempuan'}
            </p>
          </div>

          <div className="rounded-xl border border-admin-ink/10 bg-admin-bg p-3">
            <p className="text-xs text-admin-ink/55 uppercase">Nomor HP</p>
            <p className="mt-0.5 font-medium text-admin-ink">
              {item.siswa.nomorHp}
            </p>
          </div>

          <div className="rounded-xl border border-admin-ink/10 bg-admin-bg p-3 sm:col-span-2">
            <p className="text-xs text-admin-ink/55 uppercase">
              Tanggal Pendaftaran
            </p>
            <p className="mt-0.5 font-medium text-admin-ink">
              {new Date(item.tanggalDaftar).toLocaleString('id-ID', {
                dateStyle: 'full',
                timeStyle: 'short',
              })}
            </p>
          </div>
        </div>

        <div className="mt-5 flex flex-col-reverse gap-2 border-t border-admin-ink/12 pt-4 sm:flex-row sm:items-center sm:justify-end sm:gap-2.5">
          <Button
            type="button"
            variant="ghost"
            onClick={onClose}
            className="w-full sm:w-auto"
          >
            Tutup
          </Button>

          {isPending && (
            <>
              <Button
                type="button"
                variant="danger"
                isLoading={isBusy}
                loadingText="Memproses..."
                onClick={() => handleAction('TOLAK')}
                className="w-full sm:w-auto"
              >
                Tolak Pendaftaran
              </Button>
              <Button
                type="button"
                isLoading={isBusy}
                loadingText="Memproses..."
                onClick={() => handleAction('TERIMA')}
                className="w-full sm:w-auto"
              >
                Terima & Aktifkan Anggota
              </Button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}