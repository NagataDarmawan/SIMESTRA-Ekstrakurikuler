'use client';

import React from 'react';
import {
  PencilSquareIcon,
  PowerIcon,
  EyeIcon,
} from '@heroicons/react/24/outline';
import DataTable, { TableColumn } from '@/components/ui/DataTable';
import Button from '@/components/ui/Button';
import { EkskulItem } from '@/types/ekskul.types';

interface EkskulTableProps {
  data: EkskulItem[];
  loading: boolean;
  isSuperadmin: boolean;
  togglingId: number | null;
  onToggleStatus: (item: EkskulItem) => void;
  onOpenEdit: (item: EkskulItem) => void;
  onOpenDetail: (item: EkskulItem) => void;
}

export default function EkskulTable({
  data,
  loading,
  isSuperadmin,
  togglingId,
  onToggleStatus,
  onOpenEdit,
  onOpenDetail,
}: EkskulTableProps) {
  const columns: TableColumn<EkskulItem>[] = [
    {
      key: 'nama',
      header: 'Ekstrakurikuler',
      render: (item) => (
        <div>
          <p className="font-medium text-admin-ink">{item.nama}</p>
          <p className="mt-0.5 text-xs text-admin-ink/55">{item.kategori}</p>
        </div>
      ),
    },
    {
      key: 'pembina',
      header: 'Guru Pembina',
      render: (item) =>
        item.guru_pembina ? (
          <span className="text-sm text-admin-ink">{item.guru_pembina}</span>
        ) : (
          <span className="text-xs text-admin-ink/40">Belum diisi</span>
        ),
    },
    {
      key: 'jadwal',
      header: 'Jadwal',
      nowrap: false,
      render: (item) =>
        item.jadwal ? (
          <p className="min-w-40 text-sm text-admin-ink">{item.jadwal}</p>
        ) : (
          <span className="whitespace-nowrap text-xs text-admin-ink/40">
            Jadwal belum diatur
          </span>
        ),
    },
    {
      key: 'statistik',
      header: 'Anggota',
      align: 'center',
      render: (item) => (
        <span className="text-sm font-medium text-admin-ink">
          {item.jumlah_anggota_aktif} siswa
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
            title="Lihat Detail"
            aria-label="Lihat Detail"
            className="px-2"
          >
            <EyeIcon className="h-4 w-4" />
          </Button>

          {isSuperadmin && (
            <>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => onOpenEdit(item)}
                title="Edit & Penugasan Pengelola"
                aria-label="Edit & Penugasan Pengelola"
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
                    ? 'Nonaktifkan Ekstrakurikuler'
                    : 'Aktifkan Ekstrakurikuler'
                }
                aria-label={
                  item.status === 'AKTIF'
                    ? 'Nonaktifkan Ekstrakurikuler'
                    : 'Aktifkan Ekstrakurikuler'
                }
                className="px-2"
              >
                <PowerIcon className="h-4 w-4" />
              </Button>
            </>
          )}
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
      loadingText="Memuat data ekstrakurikuler..."
      emptyText="Tidak ada unit ekstrakurikuler ditemukan."
    />
  );
}