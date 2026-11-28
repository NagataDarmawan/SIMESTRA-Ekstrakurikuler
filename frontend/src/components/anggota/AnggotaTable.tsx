'use client';

import React from 'react';
import {
  PencilSquareIcon,
  PowerIcon,
  EyeIcon,
} from '@heroicons/react/24/outline';
import DataTable, { TableColumn } from '@/components/ui/DataTable';
import Button from '@/components/ui/Button';
import { AnggotaItem } from '@/types/anggota.types';

interface AnggotaTableProps {
  data: AnggotaItem[];
  loading: boolean;
  togglingId: number | null;
  onToggleStatus: (item: AnggotaItem) => void;
  onOpenEdit: (item: AnggotaItem) => void;
  onOpenDetail: (item: AnggotaItem) => void;
}

const formatTanggal = (isoString: string) => {
  const date = new Date(isoString);
  return date.toLocaleDateString('id-ID', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
};

export default function AnggotaTable({
  data,
  loading,
  togglingId,
  onToggleStatus,
  onOpenEdit,
  onOpenDetail,
}: AnggotaTableProps) {
  const columns: TableColumn<AnggotaItem>[] = [
    {
      key: 'nama',
      header: 'Nama Anggota',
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
      key: 'tanggalDiterima',
      header: 'Tanggal Diterima',
      render: (item) => (
        <span className="text-xs text-admin-ink/75">
          {formatTanggal(item.tanggalDiterima)}
        </span>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      render: (item) => (
        <span
          className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-medium ${
            item.status === 'AKTIF'
              ? 'border-status-success-border bg-status-success-bg text-status-success-text'
              : 'border-status-danger-border bg-status-danger-bg text-status-danger-text'
          }`}
        >
          {item.status === 'AKTIF' ? 'AKTIF' : 'TIDAK AKTIF'}
        </span>
      ),
    },
    {
      key: 'aksi',
      header: 'Aksi',
      align: 'center',
      render: (item) => (
        <div className="flex items-center justify-center gap-1.5">
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => onOpenDetail(item)}
            title="Lihat Detail Anggota"
            aria-label="Lihat Detail Anggota"
            className="px-2"
          >
            <EyeIcon className="h-4 w-4" />
          </Button>

          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => onOpenEdit(item)}
            title="Edit Biodata Anggota"
            aria-label="Edit Biodata Anggota"
            className="px-2"
          >
            <PencilSquareIcon className="h-4 w-4" />
          </Button>

          <Button
            type="button"
            variant={item.status === 'AKTIF' ? 'danger' : 'secondary'}
            size="sm"
            isLoading={togglingId === item.id}
            loadingText="..."
            onClick={() => onToggleStatus(item)}
            title={
              item.status === 'AKTIF'
                ? 'Nonaktifkan Keanggotaan'
                : 'Aktifkan Keanggotaan'
            }
            aria-label={
              item.status === 'AKTIF'
                ? 'Nonaktifkan Keanggotaan'
                : 'Aktifkan Keanggotaan'
            }
            className="px-2"
          >
            <PowerIcon className="h-4 w-4" />
          </Button>
        </div>
      ),
    },
  ];

  return (
    <DataTable
      columns={columns}
      data={data}
      keyExtractor={(item) => item.id}
      loading={loading}
      loadingText="Memuat data anggota..."
      emptyText="Belum ada data anggota ekstrakurikuler ditemukan."
    />
  );
}