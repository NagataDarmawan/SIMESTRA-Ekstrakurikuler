'use client';

import { useCallback, useEffect, useState } from 'react';
import { pendaftaranService } from '@/services/pendaftaran.service';
import { ekskulService } from '@/services/ekskul.service';
import { ApiClientError } from '@/services/apiClient';
import {
  CreatePendaftaranManualPayload,
  PendaftaranItem,
  UpdateDataPendaftaranPayload,
} from '@/types/pendaftaran.types';
import { EkskulItem } from '@/types/ekskul.types';
import { ToastData } from '@/components/ui/ToastNotification';

export function usePendaftaran() {
  const [pendaftaranList, setPendaftaranList] = useState<PendaftaranItem[]>([]);
  const [ekskulOptions, setEkskulOptions] = useState<EkskulItem[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [search, setSearch] = useState<string>('');
  const [statusFilter, setStatusFilter] = useState<string>('');
  const [sumberFilter, setSumberFilter] = useState<string>('');
  const [ekskulFilter, setEkskulFilter] = useState<string>('');
  const [feedback, setFeedback] = useState<ToastData | null>(null);
  const [processingId, setProcessingId] = useState<number | null>(null);

  const fetchPendaftaran = useCallback(async () => {
    try {
      setLoading(true);
      const [pendaftaranRes, ekskulRes] = await Promise.all([
        pendaftaranService.getAll({
          search,
          status: statusFilter,
          sumber: sumberFilter,
          ekstrakurikuler_id: ekskulFilter,
        }),
        ekskulService.getAll().catch(() => ({ data: [] })),
      ]);

      if (pendaftaranRes.data) {
        setPendaftaranList(pendaftaranRes.data);
      }
      if (ekskulRes.data) {
        setEkskulOptions(ekskulRes.data);
      }
    } catch (err: unknown) {
      setFeedback({
        type: 'error',
        message:
          err instanceof ApiClientError
            ? err.message
            : 'Gagal memuat data pendaftaran.',
      });
    } finally {
      setLoading(false);
    }
  }, [search, statusFilter, sumberFilter, ekskulFilter]);

  useEffect(() => {
    const timeout = setTimeout(() => {
      fetchPendaftaran();
    }, 250);

    return () => clearTimeout(timeout);
  }, [fetchPendaftaran]);

  const daftarManual = async (payload: CreatePendaftaranManualPayload) => {
    await pendaftaranService.daftarManual(payload);
    setFeedback({
      type: 'success',
      message: `Pendaftaran manual untuk ${payload.nama} berhasil ditambahkan.`,
    });
    await fetchPendaftaran();
  };

  const updateDataPendaftaran = async (
    id: number,
    payload: UpdateDataPendaftaranPayload
  ) => {
    await pendaftaranService.updateData(id, payload);
    setFeedback({
      type: 'success',
      message: `Biodata pendaftar ${payload.nama} berhasil diperbarui.`,
    });
    await fetchPendaftaran();
  };

  const verifikasiPendaftaran = async (
    item: PendaftaranItem,
    keputusan: 'TERIMA' | 'TOLAK'
  ) => {
    try {
      setProcessingId(item.id);
      setFeedback(null);

      if (keputusan === 'TERIMA') {
        await pendaftaranService.terima(item.id);
        setFeedback({
          type: 'success',
          message: `${item.siswa.nama} diterima dan otomatis aktif menjadi anggota ${item.ekstrakurikuler.nama}.`,
        });
      } else {
        await pendaftaranService.tolak(item.id);
        setFeedback({
          type: 'success',
          message: `Pendaftaran ${item.siswa.nama} pada ${item.ekstrakurikuler.nama} telah ditolak.`,
        });
      }

      await fetchPendaftaran();
    } catch (err: unknown) {
      setFeedback({
        type: 'error',
        message:
          err instanceof ApiClientError
            ? err.message
            : 'Gagal memproses verifikasi pendaftaran.',
      });
    } finally {
      setProcessingId(null);
    }
  };

  return {
    pendaftaranList,
    ekskulOptions,
    loading,
    search,
    setSearch,
    statusFilter,
    setStatusFilter,
    sumberFilter,
    setSumberFilter,
    ekskulFilter,
    setEkskulFilter,
    feedback,
    setFeedback,
    processingId,
    daftarManual,
    updateDataPendaftaran,
    verifikasiPendaftaran,
  };
}