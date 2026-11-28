'use client';

import { useCallback, useEffect, useState } from 'react';
import { prestasiService } from '@/services/prestasi.service';
import { ekskulService } from '@/services/ekskul.service';
import { ApiClientError } from '@/services/apiClient';
import { PrestasiItem, PrestasiPayload } from '@/types/prestasi.types';
import { EkskulItem } from '@/types/ekskul.types';
import { ToastData } from '@/components/ui/ToastNotification';

export function usePrestasi() {
  const [list, setList] = useState<PrestasiItem[]>([]);
  const [ekskulList, setEkskulList] = useState<EkskulItem[]>([]);
  const [ekskulFilter, setEkskulFilter] = useState<string>('');
  const [tingkatFilter, setTingkatFilter] = useState<string>('');
  const [search, setSearch] = useState<string>('');
  const [loading, setLoading] = useState<boolean>(true);
  const [deletingId, setDeletingId] = useState<number | null>(null);
  const [feedback, setFeedback] = useState<ToastData | null>(null);

  const fetchData = useCallback(async () => {
    try {
      setLoading(true);
      const [prestasiRes, ekskulRes] = await Promise.all([
        prestasiService.getAll({
          ekstrakurikuler_id: ekskulFilter || undefined,
          tingkat: tingkatFilter || undefined,
          search: search.trim() || undefined,
        }),
        ekskulService.getAll().catch(() => ({ data: [] })),
      ]);

      if (prestasiRes.data) setList(prestasiRes.data);
      if (ekskulRes.data) setEkskulList(ekskulRes.data);
    } catch (err: unknown) {
      setFeedback({
        type: 'error',
        message:
          err instanceof ApiClientError
            ? err.message
            : 'Gagal memuat data prestasi.',
      });
    } finally {
      setLoading(false);
    }
  }, [ekskulFilter, tingkatFilter, search]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const createPrestasi = async (payload: PrestasiPayload) => {
    await prestasiService.create(payload);
    setFeedback({
      type: 'success',
      message: 'Catatan prestasi baru berhasil ditambahkan.',
    });
    await fetchData();
  };

  const updatePrestasi = async (
    id: number,
    payload: Omit<PrestasiPayload, 'ekstrakurikuler_id'>
  ) => {
    await prestasiService.update(id, payload);
    setFeedback({
      type: 'success',
      message: 'Data prestasi berhasil diperbarui.',
    });
    await fetchData();
  };

  const deletePrestasi = async (item: PrestasiItem) => {
    const confirmed = window.confirm(
      `Hapus catatan prestasi "${item.nama_kejuaraan}"?`
    );
    if (!confirmed) return;

    try {
      setDeletingId(item.id);
      await prestasiService.remove(item.id);
      setFeedback({
        type: 'success',
        message: 'Data prestasi berhasil dihapus.',
      });
      await fetchData();
    } catch (err: unknown) {
      setFeedback({
        type: 'error',
        message:
          err instanceof ApiClientError
            ? err.message
            : 'Gagal menghapus data prestasi.',
      });
    } finally {
      setDeletingId(null);
    }
  };

  return {
    list,
    ekskulList,
    ekskulFilter,
    setEkskulFilter,
    tingkatFilter,
    setTingkatFilter,
    search,
    setSearch,
    loading,
    deletingId,
    feedback,
    setFeedback,
    createPrestasi,
    updatePrestasi,
    deletePrestasi,
  };
}