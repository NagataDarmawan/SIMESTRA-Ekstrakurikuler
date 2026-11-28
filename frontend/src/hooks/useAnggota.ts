'use client';

import { useCallback, useEffect, useState } from 'react';
import { anggotaService } from '@/services/anggota.service';
import { ekskulService } from '@/services/ekskul.service';
import { ApiClientError } from '@/services/apiClient';
import {
  AnggotaItem,
  StatusKeanggotaan,
  UpdateDataAnggotaPayload,
} from '@/types/anggota.types';
import { EkskulItem } from '@/types/ekskul.types';
import { ToastData } from '@/components/ui/ToastNotification';

export function useAnggota() {
  const [anggotaList, setAnggotaList] = useState<AnggotaItem[]>([]);
  const [ekskulOptions, setEkskulOptions] = useState<EkskulItem[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [search, setSearch] = useState<string>('');
  const [statusFilter, setStatusFilter] = useState<string>('');
  const [ekskulFilter, setEkskulFilter] = useState<string>('');
  const [feedback, setFeedback] = useState<ToastData | null>(null);
  const [togglingId, setTogglingId] = useState<number | null>(null);

  const fetchAnggota = useCallback(async () => {
    try {
      setLoading(true);
      const [anggotaRes, ekskulRes] = await Promise.all([
        anggotaService.getAll({
          search,
          status: statusFilter,
          ekstrakurikuler_id: ekskulFilter,
        }),
        ekskulService.getAll().catch(() => ({ data: [] })),
      ]);

      if (anggotaRes.data) {
        setAnggotaList(anggotaRes.data);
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
            : 'Gagal memuat data keanggotaan.',
      });
    } finally {
      setLoading(false);
    }
  }, [search, statusFilter, ekskulFilter]);

  useEffect(() => {
    const timeout = setTimeout(() => {
      fetchAnggota();
    }, 250);

    return () => clearTimeout(timeout);
  }, [fetchAnggota]);

  const updateDataAnggota = async (
    id: number,
    payload: UpdateDataAnggotaPayload
  ) => {
    await anggotaService.updateData(id, payload);
    setFeedback({
      type: 'success',
      message: `Biodata anggota ${payload.nama} berhasil diperbarui.`,
    });
    await fetchAnggota();
  };

  const toggleStatusAnggota = async (item: AnggotaItem) => {
    const nextStatus: StatusKeanggotaan =
      item.status === 'AKTIF' ? 'TIDAK_AKTIF' : 'AKTIF';

    try {
      setTogglingId(item.id);
      setFeedback(null);

      await anggotaService.updateStatus(item.id, nextStatus);
      setFeedback({
        type: 'success',
        message: `Status keanggotaan ${item.siswa.nama} pada ${item.ekstrakurikuler.nama} diubah menjadi ${nextStatus === 'AKTIF' ? 'AKTIF' : 'TIDAK AKTIF'}.`,
      });
      await fetchAnggota();
    } catch (err: unknown) {
      setFeedback({
        type: 'error',
        message:
          err instanceof ApiClientError
            ? err.message
            : 'Gagal mengubah status keanggotaan.',
      });
    } finally {
      setTogglingId(null);
    }
  };

  return {
    anggotaList,
    ekskulOptions,
    loading,
    search,
    setSearch,
    statusFilter,
    setStatusFilter,
    ekskulFilter,
    setEkskulFilter,
    feedback,
    setFeedback,
    togglingId,
    updateDataAnggota,
    toggleStatusAnggota,
  };
}