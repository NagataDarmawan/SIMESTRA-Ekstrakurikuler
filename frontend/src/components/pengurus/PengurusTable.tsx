'use client';

import React from 'react';
import { PencilSquareIcon, TrashIcon } from '@heroicons/react/24/outline';
import DataTable, { TableColumn } from '@/components/ui/DataTable';
import Button from '@/components/ui/Button';
import { PengurusItem } from '@/types/pengurus.types';

interface PengurusTableProps {
  data: PengurusItem[];
  loading: boolean;
  deletingId: number | null;
  onEdit: (item: PengurusItem) => void;
  onDelete: (item: PengurusItem) => void;
}

export default function PengurusTable({
  data,
  loading,
  deletingId,
  onEdit,
  onDelete,
}: PengurusTableProps) {
  const columns: TableColumn<PengurusItem>[] = [
    {
      key: 'urutan',
      header: 'Urutan',
      align: 'center',
      render: (item) => (
        <span className="inline-flex h-6 w-6 items-center justify-center rounded-md border border-admin-ink/15 bg-admin-bg text-xs font-semibold text-admin-ink">
          {item.urutan}
        </span>
      ),
    },
    {
      key: 'jabatan',
      header: 'Jabatan',
      render: (item) => (
        <div>
          <p className="font-semibold text-admin-ink">{item.jabatan}</p>
          {item.periode && (
            <p className="mt-0.5 text-xs text-admin-ink/55">
              Periode {item.periode}
            </p>
          )}
        </div>
      ),
    },
    {
      key: 'siswa',
      header: 'Nama Pengurus',
      render: (item) => (
        <div>
          <p className="font-medium text-admin-ink">{item.siswa.nama}</p>
          <p className="mt-0.5 text-xs text-admin-ink/55">
            {item.siswa.nis} • {item.siswa.kelas}
          </p>
        </div>
      ),
    },
    {
      key: 'ekskul',
      header: 'Ekstrakurikuler & Pembina',
      render: (item) => (
        <div>
          <p className="text-sm font-medium text-admin-ink">
            {item.ekstrakurikuler.nama}
          </p>
          <p className="mt-0.5 text-xs text-admin-ink/55">
            Pembina: {item.ekstrakurikuler.guru_pembina || 'Belum diatur'}
          </p>
        </div>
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
            onClick={() => onEdit(item)}
            title="Edit Jabatan"
            aria-label="Edit Jabatan"
            className="px-2"
          >
            <PencilSquareIcon className="h-4 w-4" />
          </Button>
          <Button
            type="button"
            variant="danger"
            size="sm"
            isLoading={deletingId === item.id}
            loadingText="..."
            onClick={() => onDelete(item)}
            title="Hapus Pengurus"
            aria-label="Hapus Pengurus"
            className="px-2"
          >
            <TrashIcon className="h-4 w-4" />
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
      loadingText="Memuat struktur organisasi..."
      emptyText="Belum ada data pengurus pada ekstrakurikuler ini."
    />
  );
}