'use client';

import React from 'react';
import Link from 'next/link';
import {
  PencilSquareIcon,
  TrashIcon,
  EyeIcon,
} from '@heroicons/react/24/outline';
import DataTable, { TableColumn } from '@/components/ui/DataTable';
import Button from '@/components/ui/Button';
import { KegiatanItem, StatusKegiatan } from '@/types/kegiatan.types';

interface KegiatanTableProps {
  data: KegiatanItem[];
  loading: boolean;
  busyId: number | null;
  onChangeStatus: (item: KegiatanItem, status: StatusKegiatan) => void;
  onOpenEdit: (item: KegiatanItem) => void;
  onDelete: (item: KegiatanItem) => void;
}

const STATUS_CHOICES: StatusKegiatan[] = [
  'RENCANA',
  'BERLANGSUNG',
  'SELESAI',
  'DIBATALKAN',
];

const getStatusBadgeClass = (status: StatusKegiatan) => {
  switch (status) {
    case 'SELESAI':
      return 'border-status-success-border bg-status-success-bg text-status-success-text';
    case 'DIBATALKAN':
      return 'border-status-danger-border bg-status-danger-bg text-status-danger-text';
    case 'BERLANGSUNG':
      return 'border-admin-ink bg-admin-ink text-admin-surface';
    default:
      return 'border-admin-ink/20 bg-admin-bg text-admin-ink';
  }
};

const formatTanggalWaktu = (isoString: string) => {
  const date = new Date(isoString);
  return {
    tanggal: date.toLocaleDateString('id-ID', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    }),
    waktu: date.toLocaleTimeString('id-ID', {
      hour: '2-digit',
      minute: '2-digit',
    }),
  };
};

export default function KegiatanTable({
  data,
  loading,
  busyId,
  onChangeStatus,
  onOpenEdit,
  onDelete,
}: KegiatanTableProps) {
  const columns: TableColumn<KegiatanItem>[] = [
    {
      key: 'nama',
      header: 'Agenda Kegiatan',
      render: (item) => (
        <p className="font-medium text-admin-ink">{item.nama}</p>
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
      key: 'tanggal',
      header: 'Jadwal Pelaksanaan',
      render: (item) => {
        const { tanggal, waktu } = formatTanggalWaktu(item.tanggal);
        return (
          <div>
            <p className="text-sm text-admin-ink">{tanggal}</p>
            <p className="mt-0.5 text-xs text-admin-ink/55">{waktu} WIB</p>
          </div>
        );
      },
    },
    {
      key: 'lokasi',
      header: 'Lokasi',
      render: (item) =>
        item.lokasi ? (
          <span className="text-sm text-admin-ink">{item.lokasi}</span>
        ) : (
          <span className="text-xs text-admin-ink/40">Belum diisi</span>
        ),
    },
    {
      key: 'dokumentasi',
      header: 'Dokumentasi',
      align: 'center',
      render: (item) => (
        <span className="text-xs font-medium text-admin-ink/80">
          {item._count?.dokumentasi ?? 0} file
        </span>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      render: (item) => (
        <select
          aria-label={`Ubah status ${item.nama}`}
          value={item.status}
          disabled={busyId === item.id}
          onChange={(e) =>
            onChangeStatus(item, e.target.value as StatusKegiatan)
          }
          className={`cursor-pointer rounded-full border px-2.5 py-1 text-[11px] font-medium focus:outline-none disabled:cursor-not-allowed disabled:opacity-60 ${getStatusBadgeClass(item.status)}`}
        >
          {STATUS_CHOICES.map((st) => (
            <option
              key={st}
              value={st}
              className="bg-admin-surface text-admin-ink"
            >
              {st}
            </option>
          ))}
        </select>
      ),
    },
    {
      key: 'aksi',
      header: 'Aksi',
      align: 'center',
      render: (item) => {
        const isBusy = busyId === item.id;

        return (
          <div className="flex items-center justify-center gap-1.5">
            <Link
              href={`/dashboard/kegiatan/${item.id}`}
              title="Kelola Detail & Dokumentasi"
              aria-label="Kelola Detail & Dokumentasi"
              className="inline-flex items-center justify-center rounded-xl px-2 py-1.5 text-xs font-medium text-admin-ink transition hover:bg-admin-bg"
            >
              <EyeIcon className="h-4 w-4" />
            </Link>

            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => onOpenEdit(item)}
              title="Edit Kegiatan"
              aria-label="Edit Kegiatan"
              className="px-2"
            >
              <PencilSquareIcon className="h-4 w-4" />
            </Button>

            <Button
              type="button"
              variant="danger"
              size="sm"
              isLoading={isBusy}
              loadingText="..."
              onClick={() => onDelete(item)}
              title="Hapus Kegiatan"
              aria-label="Hapus Kegiatan"
              className="px-2"
            >
              <TrashIcon className="h-4 w-4" />
            </Button>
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
      loadingText="Memuat data kegiatan..."
      emptyText="Belum ada agenda kegiatan ekstrakurikuler ditemukan."
    />
  );
}