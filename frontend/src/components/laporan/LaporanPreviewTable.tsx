'use client';

import React, { useMemo } from 'react';
import DataTable, { TableColumn } from '@/components/ui/DataTable';
import { API_SERVER_ORIGIN } from '@/services/dokumentasi.service';
import {
  LaporanColumn,
  LaporanRow,
} from '@/types/laporan.types';

interface LaporanPreviewTableProps {
  columns: LaporanColumn[];
  rows: LaporanRow[];
  loading: boolean;
}

const renderStatusBadge = (value: string) => {
  const upper = value.toUpperCase();
  const isSuccess =
    upper === 'AKTIF' || upper === 'DITERIMA' || upper === 'SELESAI';
  const isDanger =
    upper === 'TIDAK_AKTIF' ||
    upper === 'TIDAK AKTIF' ||
    upper === 'DITOLAK' ||
    upper === 'DIBATALKAN';
  const isActiveRun = upper === 'BERLANGSUNG';

  const badgeClass = isSuccess
    ? 'border-status-success-border bg-status-success-bg text-status-success-text'
    : isDanger
      ? 'border-status-danger-border bg-status-danger-bg text-status-danger-text'
      : isActiveRun
        ? 'border-admin-ink bg-admin-ink text-admin-surface'
        : 'border-admin-ink/20 bg-admin-bg text-admin-ink';

  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-medium ${badgeClass}`}
    >
      {upper === 'TIDAK_AKTIF' ? 'TIDAK AKTIF' : upper}
    </span>
  );
};

export default function LaporanPreviewTable({
  columns,
  rows,
  loading,
}: LaporanPreviewTableProps) {
  const tableColumns: TableColumn<LaporanRow>[] = useMemo(
    () =>
      columns.map((col) => ({
        key: col.key,
        header: col.header,
        align:
          col.key === 'no' ||
          col.key === 'jenis_kelamin' ||
          col.key === 'anggota_aktif' ||
          col.key === 'jumlah_dokumentasi'
            ? 'center'
            : 'left',
        render: (row) => {
          const rawValue = row[col.key];
          if (rawValue === null || rawValue === undefined || rawValue === '') {
            return <span className="text-xs text-admin-ink/40">-</span>;
          }

          if (col.key === 'status') {
            return renderStatusBadge(String(rawValue));
          }

          if (col.key === 'file_path') {
            const pathStr = String(rawValue);
            const fullUrl = pathStr.startsWith('http')
              ? pathStr
              : `${API_SERVER_ORIGIN}${pathStr}`;
            return (
              <a
                href={fullUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-xs font-medium text-admin-ink underline underline-offset-2 hover:opacity-75"
              >
                Lihat File
              </a>
            );
          }

          if (col.key === 'nama') {
            return (
              <span className="font-medium text-admin-ink">
                {String(rawValue)}
              </span>
            );
          }

          return (
            <span className="text-sm text-admin-ink/85">
              {String(rawValue)}
            </span>
          );
        },
      })),
    [columns]
  );

  return (
    <DataTable
      columns={tableColumns}
      data={rows}
      keyExtractor={(row) => String(row.no ?? JSON.stringify(row))}
      loading={loading}
      loadingText="Menyiapkan pratinjau laporan..."
      emptyText="Tidak ada data laporan yang sesuai dengan filter saat ini."
    />
  );
}