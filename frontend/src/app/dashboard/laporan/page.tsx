'use client';

import React, { useMemo } from 'react';
import {
  ArrowDownTrayIcon,
  DocumentTextIcon,
  ArrowPathIcon,
} from '@heroicons/react/24/outline';
import { useAuth } from '@/hooks/useAuth';
import { useLaporan } from '@/hooks/useLaporan';
import { JenisLaporan } from '@/types/laporan.types';
import Button from '@/components/ui/Button';
import FilterSelect, { SelectOption } from '@/components/ui/FilterSelect';
import ToastNotification from '@/components/ui/ToastNotification';
import LaporanPreviewTable from '@/components/laporan/LaporanPreviewTable';

const JENIS_LAPORAN_OPTIONS: SelectOption[] = [
  { label: 'Laporan Anggota Aktif', value: 'anggota-aktif' },
  { label: 'Laporan Seluruh Anggota', value: 'anggota' },
  { label: 'Laporan Anggota Tidak Aktif', value: 'anggota-tidak-aktif' },
  { label: 'Laporan Data Ekstrakurikuler', value: 'ekstrakurikuler' },
  { label: 'Laporan Seluruh Pendaftaran', value: 'pendaftaran' },
  { label: 'Laporan Pendaftaran Diterima', value: 'pendaftaran-diterima' },
  { label: 'Laporan Pendaftaran Ditolak', value: 'pendaftaran-ditolak' },
  { label: 'Laporan Kegiatan Ekstrakurikuler', value: 'kegiatan' },
  { label: 'Laporan Dokumentasi Kegiatan', value: 'dokumentasi' },
];

const getStatusOptionsByJenis = (jenis: JenisLaporan): SelectOption[] | null => {
  switch (jenis) {
    case 'ekstrakurikuler':
      return [
        { label: 'Semua Status Ekskul', value: '' },
        { label: 'Aktif', value: 'AKTIF' },
        { label: 'Tidak Aktif', value: 'TIDAK_AKTIF' },
      ];
    case 'anggota':
      return [
        { label: 'Semua Status Anggota', value: '' },
        { label: 'Aktif', value: 'AKTIF' },
        { label: 'Tidak Aktif', value: 'TIDAK_AKTIF' },
      ];
    case 'pendaftaran':
      return [
        { label: 'Semua Status Pendaftaran', value: '' },
        { label: 'Menunggu', value: 'MENUNGGU' },
        { label: 'Diterima', value: 'DITERIMA' },
        { label: 'Ditolak', value: 'DITOLAK' },
      ];
    case 'kegiatan':
      return [
        { label: 'Semua Status Kegiatan', value: '' },
        { label: 'Rencana', value: 'RENCANA' },
        { label: 'Berlangsung', value: 'BERLANGSUNG' },
        { label: 'Selesai', value: 'SELESAI' },
        { label: 'Dibatalkan', value: 'DIBATALKAN' },
      ];
    default:
      return null;
  }
};

export default function LaporanPage() {
  const { user } = useAuth();
  const isSuperadmin = user?.role === 'SUPERADMIN';

  const {
    jenis,
    handleChangeJenis,
    ekskulFilter,
    setEkskulFilter,
    statusFilter,
    setStatusFilter,
    tanggalMulai,
    setTanggalMulai,
    tanggalSelesai,
    setTanggalSelesai,
    resetFilters,
    previewData,
    ekskulOptions,
    loading,
    exportingFormat,
    handleExport,
    feedback,
    setFeedback,
  } = useLaporan();

  const ekskulSelectOptions: SelectOption[] = useMemo(
    () => [
      { label: 'Semua Ekstrakurikuler', value: '' },
      ...ekskulOptions.map((item) => ({
        label: item.nama,
        value: String(item.id),
      })),
    ],
    [ekskulOptions]
  );

  const dynamicStatusOptions = useMemo(
    () => getStatusOptionsByJenis(jenis),
    [jenis]
  );

  const showDateFilter = jenis !== 'ekstrakurikuler';
  const hasActiveFilter = Boolean(
    ekskulFilter || statusFilter || tanggalMulai || tanggalSelesai
  );

  return (
    <div className="space-y-6">
      <ToastNotification
        toast={feedback}
        onClose={() => setFeedback(null)}
      />

      <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
        <div>
          <p className="text-xs font-medium tracking-wider text-admin-ink/60 uppercase">
            Rekapitulasi & Arsip
          </p>
          <h1 className="mt-1 text-2xl font-semibold tracking-tight text-admin-ink">
            Laporan & Ekspor Data
          </h1>
          <p className="mt-1 text-sm text-admin-ink/60">
            Tinjau rekapitulasi data ekstrakurikuler berdasarkan periode dan unduh dalam format Excel atau PDF.
          </p>
        </div>

        <div className="grid grid-cols-2 gap-2.5 sm:flex sm:shrink-0 sm:items-center">
          <Button
            type="button"
            variant="secondary"
            isLoading={exportingFormat === 'excel'}
            loadingText="Mengunduh..."
            disabled={loading || !previewData || previewData.rows.length === 0}
            onClick={() => handleExport('excel')}
            className="w-full justify-center whitespace-nowrap sm:w-auto"
          >
            <ArrowDownTrayIcon className="h-4 w-4 shrink-0" />
            <span>Ekspor Excel</span>
          </Button>

          <Button
            type="button"
            isLoading={exportingFormat === 'pdf'}
            loadingText="Mengunduh..."
            disabled={loading || !previewData || previewData.rows.length === 0}
            onClick={() => handleExport('pdf')}
            className="w-full justify-center whitespace-nowrap sm:w-auto"
          >
            <DocumentTextIcon className="h-4 w-4 shrink-0" />
            <span>Ekspor PDF</span>
          </Button>
        </div>
      </div>

      {/* Baris Filter Tanpa Pembungkus */}
      <div className="flex flex-wrap items-center gap-2.5">
        <FilterSelect
          ariaLabel="Pilih jenis laporan"
          value={jenis}
          onChange={(val) => handleChangeJenis(val as JenisLaporan)}
          options={JENIS_LAPORAN_OPTIONS}
        />

        {isSuperadmin && (
          <FilterSelect
            ariaLabel="Filter ekstrakurikuler"
            value={ekskulFilter}
            onChange={setEkskulFilter}
            options={ekskulSelectOptions}
          />
        )}

        {dynamicStatusOptions && (
          <FilterSelect
            ariaLabel="Filter status laporan"
            value={statusFilter}
            onChange={setStatusFilter}
            options={dynamicStatusOptions}
          />
        )}

        {showDateFilter && (
          <div className="flex items-center gap-2">
            <input
              type="date"
              aria-label="Tanggal mulai"
              value={tanggalMulai}
              onChange={(e) => setTanggalMulai(e.target.value)}
              className="rounded-xl border border-admin-ink/15 bg-admin-surface px-3 py-2 text-xs text-admin-ink focus:border-admin-ink focus:outline-none"
            />
            <span className="text-xs text-admin-ink/45">s/d</span>
            <input
              type="date"
              aria-label="Tanggal selesai"
              value={tanggalSelesai}
              onChange={(e) => setTanggalSelesai(e.target.value)}
              className="rounded-xl border border-admin-ink/15 bg-admin-surface px-3 py-2 text-xs text-admin-ink focus:border-admin-ink focus:outline-none"
            />
          </div>
        )}

        {hasActiveFilter && (
          <button
            type="button"
            onClick={resetFilters}
            className="inline-flex items-center gap-1 rounded-xl border border-admin-ink/15 bg-admin-surface px-3 py-2 text-xs font-medium text-admin-ink/70 transition hover:border-admin-ink hover:text-admin-ink"
          >
            <ArrowPathIcon className="h-3.5 w-3.5" />
            <span>Reset</span>
          </button>
        )}
      </div>

      {/* Header Ringkasan & Tabel Pratinjau */}
      <div className="space-y-3">
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <span className="font-semibold text-admin-ink">
            {previewData?.title || 'Pratinjau Laporan'}
          </span>
          {!loading && previewData && (
            <span className="rounded-full border border-admin-ink/15 bg-admin-surface px-2.5 py-0.5 text-[11px] font-medium text-admin-ink/75">
              {previewData.rows.length} baris data
            </span>
          )}
        </div>

        <LaporanPreviewTable
          columns={previewData?.columns || []}
          rows={previewData?.rows || []}
          loading={loading}
        />
      </div>
    </div>
  );
}