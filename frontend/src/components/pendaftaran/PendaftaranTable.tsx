'use client';

import React from 'react';
import {
  CheckIcon,
  XMarkIcon,
  PencilSquareIcon,
  EyeIcon,
} from '@heroicons/react/24/outline';
import DataTable, { TableColumn } from '@/components/ui/DataTable';
import Button from '@/components/ui/Button';
import { PendaftaranItem } from '@/types/pendaftaran.types';

interface PendaftaranTableProps {
  data: PendaftaranItem[];
  loading: boolean;
  processingId: number | null;
  onVerifikasi: (item: PendaftaranItem, keputusan: 'TERIMA' | 'TOLAK') => void;
  onOpenEdit: (item: PendaftaranItem) => void;
  onOpenDetail: (item: PendaftaranItem) => void;
}

const formatTanggal = (isoString: string) => {
  const date = new Date(isoString);
  return date.toLocaleDateString('id-ID', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
};

export default function PendaftaranTable({
  data,
  loading,
  processingId,
  onVerifikasi,
  onOpenEdit,
  onOpenDetail,
}: PendaftaranTableProps) {
  const columns: TableColumn<PendaftaranItem>[] = [
    {
      key: 'nama',
      header: 'Calon Anggota',
      render: (item) => (
        <span className="font-medium text-admin-ink">{item.siswa.nama}</span>
      ),
    },
    {
      key: 'nis',
      header: 'NIS',
      render: (item) => (
        <span className="text-sm text-admin-ink/80">{item.siswa.nis}</span>
      ),
    },
    {
      key: 'kelas',
      header: 'Kelas',
      render: (item) => (
        <span className="text-sm text-admin-ink">{item.siswa.kelas}</span>
      ),
    },
    {
      key: 'jenisKelamin',
      header: 'L/P',
      align: 'center',
      render: (item) => (
        <span className="text-xs font-medium text-admin-ink/75">
          {item.siswa.jenisKelamin}
        </span>
      ),
    },
    {
      key: 'ekskul',
      header: 'Ekstrakurikuler',
      render: (item) => (
        <div>
          <p className="text-sm font-medium text-admin-ink">
            {item.ekstrakurikuler.nama}
          </p>
          {item.ekstrakurikuler.kategori && (
            <p className="mt-0.5 text-xs text-admin-ink/55">
              {item.ekstrakurikuler.kategori}
            </p>
          )}
        </div>
      ),
    },
    {
      key: 'waktuSumber',
      header: 'Tanggal & Sumber',
      render: (item) => (
        <div className="flex items-center gap-2">
          <span className="text-xs text-admin-ink/75">
            {formatTanggal(item.tanggalDaftar)}
          </span>
          <span className="inline-flex items-center rounded-md border border-admin-ink/15 bg-admin-bg px-1.5 py-0.5 text-[10px] font-medium text-admin-ink/70">
            {item.sumber}
          </span>
        </div>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      render: (item) => {
        const badgeStyle =
          item.status === 'DITERIMA'
            ? 'border-status-success-border bg-status-success-bg text-status-success-text'
            : item.status === 'DITOLAK'
              ? 'border-status-danger-border bg-status-danger-bg text-status-danger-text'
              : 'border-admin-ink/20 bg-admin-bg text-admin-ink';

        return (
          <span
            className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-medium ${badgeStyle}`}
          >
            {item.status}
          </span>
        );
      },
    },
    {
      key: 'aksi',
      header: 'Aksi',
      align: 'center',
      render: (item) => {
        const isPending = item.status === 'MENUNGGU';
        const isBusy = processingId === item.id;

        return (
          <div className="flex items-center justify-center gap-1.5">
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => onOpenDetail(item)}
              title="Lihat Detail Pendaftar"
              aria-label="Lihat Detail Pendaftar"
              className="px-2"
            >
              <EyeIcon className="h-4 w-4" />
            </Button>

            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => onOpenEdit(item)}
              title="Edit Biodata Siswa"
              aria-label="Edit Biodata Siswa"
              className="px-2"
            >
              <PencilSquareIcon className="h-4 w-4" />
            </Button>

            {isPending && (
              <>
                <Button
                  type="button"
                  variant="secondary"
                  size="sm"
                  isLoading={isBusy}
                  loadingText="..."
                  onClick={() => onVerifikasi(item, 'TERIMA')}
                  title="Terima Pendaftaran"
                  aria-label="Terima Pendaftaran"
                  className="px-2"
                >
                  <CheckIcon className="h-4 w-4" />
                </Button>

                <Button
                  type="button"
                  variant="danger"
                  size="sm"
                  isLoading={isBusy}
                  loadingText="..."
                  onClick={() => onVerifikasi(item, 'TOLAK')}
                  title="Tolak Pendaftaran"
                  aria-label="Tolak Pendaftaran"
                  className="px-2"
                >
                  <XMarkIcon className="h-4 w-4" />
                </Button>
              </>
            )}
          </div>
        );
      },
    },
  ];

  return (
    <DataTable
      columns={columns}
      data={data}
      keyExtractor={(item) => item.id}
      loading={loading}
      loadingText="Memuat data pendaftaran..."
      emptyText="Belum ada data pendaftaran siswa ditemukan."
    />
  );
}