'use client';

import React from 'react';
import {
  PencilSquareIcon,
  KeyIcon,
  PowerIcon,
} from '@heroicons/react/24/outline';
import DataTable, { TableColumn } from '@/components/ui/DataTable';
import Button from '@/components/ui/Button';
import { PengelolaItem } from '@/types/pengelola.types';

interface PengelolaTableProps {
  data: PengelolaItem[];
  loading: boolean;
  togglingId: number | null;
  onToggleStatus: (item: PengelolaItem) => void;
  onOpenEdit: (item: PengelolaItem) => void;
  onOpenResetPassword: (item: PengelolaItem) => void;
}

export default function PengelolaTable({
  data,
  loading,
  togglingId,
  onToggleStatus,
  onOpenEdit,
  onOpenResetPassword,
}: PengelolaTableProps) {
  const columns: TableColumn<PengelolaItem>[] = [
    {
      key: 'nama',
      header: 'Nama Pengelola',
      render: (item) => (
        <span className="font-medium text-admin-ink">{item.nama}</span>
      ),
    },
    {
      key: 'email',
      header: 'Email',
      render: (item) => (
        <span className="text-sm text-admin-ink/65">{item.email}</span>
      ),
    },
    {
      key: 'ekskul',
      header: 'Ekstrakurikuler Binaan',
      nowrap: false,
      render: (item) =>
        item.assigned_ekskul.length === 0 ? (
          <span className="whitespace-nowrap text-xs text-admin-ink/40">
            Belum ditugaskan
          </span>
        ) : (
          <p className="min-w-44 text-sm text-admin-ink">
            {item.assigned_ekskul.map((ekskul) => ekskul.nama).join(', ')}
          </p>
        ),
    },
    {
      key: 'status',
      header: 'Status',
      render: (item) => (
        <span
          className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-medium ${
            item.is_active
              ? 'border-status-success-border bg-status-success-bg text-status-success-text'
              : 'border-status-danger-border bg-status-danger-bg text-status-danger-text'
          }`}
        >
          {item.is_active ? 'AKTIF' : 'NONAKTIF'}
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
            onClick={() => onOpenEdit(item)}
            title="Edit Profil & Penugasan"
            aria-label="Edit Profil & Penugasan"
            className="px-2"
          >
            <PencilSquareIcon className="h-4 w-4" />
          </Button>

          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => onOpenResetPassword(item)}
            title="Reset Password"
            aria-label="Reset Password"
            className="px-2"
          >
            <KeyIcon className="h-4 w-4" />
          </Button>

          <Button
            type="button"
            variant={item.is_active ? 'danger' : 'secondary'}
            size="sm"
            isLoading={togglingId === item.id}
            loadingText="..."
            onClick={() => onToggleStatus(item)}
            title={item.is_active ? 'Nonaktifkan Akun' : 'Aktifkan Akun'}
            aria-label={item.is_active ? 'Nonaktifkan Akun' : 'Aktifkan Akun'}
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
      loadingText="Memuat data pengelola..."
      emptyText="Tidak ada akun pengelola ditemukan."
    />
  );
}