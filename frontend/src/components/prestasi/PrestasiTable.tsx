'use client';

import React from 'react';
import { PencilSquareIcon, TrashIcon } from '@heroicons/react/24/outline';
import DataTable, { TableColumn } from '@/components/ui/DataTable';
import Button from '@/components/ui/Button';
import { PrestasiItem } from '@/types/prestasi.types';

interface PrestasiTableProps {
  data: PrestasiItem[];
  loading: boolean;
  deletingId: number | null;
  onEdit: (item: PrestasiItem) => void;
  onDelete: (item: PrestasiItem) => void;
}

export default function PrestasiTable({
  data,
  loading,
  deletingId,
  onEdit,
  onDelete,
}: PrestasiTableProps) {
  const columns: TableColumn<PrestasiItem>[] = [
    {
      key: 'kejuaraan',
      header: 'Kejuaraan & Peringkat',
      render: (item) => (
        <div>
          <p className="font-semibold text-admin-ink">{item.peringkat}</p>
          <p className="mt-0.5 text-xs text-admin-ink/70">
            {item.nama_kejuaraan}
          </p>
        </div>
      ),
    },
    {
      key: 'tingkat',
      header: 'Tingkat',
      render: (item) => (
        <span className="inline-flex items-center rounded-full border border-admin-ink/20 bg-admin-bg px-2.5 py-0.5 text-[11px] font-medium text-admin-ink">
          {item.tingkat.replace('_', ' ')}
        </span>
      ),
    },
    {
      key: 'peraih',
      header: 'Peraih & Ekstrakurikuler',
      render: (item) => (
        <div>
          <p className="font-medium text-admin-ink">{item.nama_peraih}</p>
          <p className="mt-0.5 text-xs text-admin-ink/55">
            {item.ekstrakurikuler.nama}
          </p>
        </div>
      ),
    },
    {
      key: 'penyelenggara',
      header: 'Penyelenggara',
      render: (item) => (
        <span className="text-xs text-admin-ink/75">
          {item.penyelenggara || '-'}
        </span>
      ),
    },
    {
      key: 'tanggal',
      header: 'Tanggal',
      render: (item) => (
        <span className="text-xs text-admin-ink/75">
          {new Date(item.tanggal).toLocaleDateString('id-ID', {
            day: '2-digit',
            month: 'short',
            year: 'numeric',
          })}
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
            onClick={() => onEdit(item)}
            title="Edit Prestasi"
            aria-label="Edit Prestasi"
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
            title="Hapus Prestasi"
            aria-label="Hapus Prestasi"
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
      loadingText="Memuat data prestasi..."
      emptyText="Belum ada catatan prestasi ekstrakurikuler."
    />
  );
}