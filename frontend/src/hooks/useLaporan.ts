'use client';

import { useCallback, useEffect, useState } from 'react';
import { laporanService } from '@/services/laporan.service';
import { ekskulService } from '@/services/ekskul.service';
import { ApiClientError } from '@/services/apiClient';
import {
  JenisLaporan,
  LaporanPreviewResponse,
} from '@/types/laporan.types';
import { EkskulItem } from '@/types/ekskul.types';
import { ToastData } from '@/components/ui/ToastNotification';

export function useLaporan() {
  const [jenis, setJenis] = useState<JenisLaporan>('anggota-aktif');
  const [ekskulFilter, setEkskulFilter] = useState<string>('');
  const [statusFilter, setStatusFilter] = useState<string>('');
  const [tanggalMulai, setTanggalMulai] = useState<string>('');
  const [tanggalSelesai, setTanggalSelesai] = useState<string>('');

  const [previewData, setPreviewData] =
    useState<LaporanPreviewResponse | null>(null);
  const [ekskulOptions, setEkskulOptions] = useState<EkskulItem[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [exportingFormat, setExportingFormat] = useState<
    'excel' | 'pdf' | null
  >(null);
  const [feedback, setFeedback] = useState<ToastData | null>(null);

  const handleChangeJenis = (nextJenis: JenisLaporan) => {
    setJenis(nextJenis);
    setStatusFilter('');
  };

  const resetFilters = () => {
    setEkskulFilter('');
    setStatusFilter('');
    setTanggalMulai('');
    setTanggalSelesai('');
  };

  const fetchPreview = useCallback(async () => {
    try {
      setLoading(true);
      const [laporanRes, ekskulRes] = await Promise.all([
        laporanService.getPreview(jenis, {
          ekstrakurikuler_id: ekskulFilter,
          status: statusFilter,
          tanggal_mulai: tanggalMulai,
          tanggal_selesai: tanggalSelesai,
        }),
        ekskulService.getAll().catch(() => ({ data: [] })),
      ]);

      if (laporanRes.data) {
        setPreviewData(laporanRes.data);
      }
      if (ekskulRes.data) {
        setEkskulOptions(ekskulRes.data);
      }
    } catch (err: unknown) {
      setPreviewData(null);
      setFeedback({
        type: 'error',
        message:
          err instanceof ApiClientError
            ? err.message
            : 'Gagal memuat pratinjau laporan.',
      });
    } finally {
      setLoading(false);
    }
  }, [jenis, ekskulFilter, statusFilter, tanggalMulai, tanggalSelesai]);

  useEffect(() => {
    fetchPreview();
  }, [fetchPreview]);

  const handleExport = async (format: 'excel' | 'pdf') => {
    try {
      setExportingFormat(format);
      setFeedback(null);
      const filterParams = {
        ekstrakurikuler_id: ekskulFilter,
        status: statusFilter,
        tanggal_mulai: tanggalMulai,
        tanggal_selesai: tanggalSelesai,
      };

      if (format === 'excel') {
        await laporanService.exportExcel(jenis, filterParams);
      } else {
        await laporanService.exportPdf(jenis, filterParams);
      }

      setFeedback({
        type: 'success',
        message: `File laporan ${format === 'excel' ? 'Excel (.xlsx)' : 'PDF (.pdf)'} berhasil diunduh.`,
      });
    } catch (err: unknown) {
      setFeedback({
        type: 'error',
        message:
          err instanceof ApiClientError
            ? err.message
            : `Gagal mengekspor laporan ke ${format.toUpperCase()}.`,
      });
    } finally {
      setExportingFormat(null);
    }
  };

  return {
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
  };
}