'use client';

import { useCallback, useEffect, useState } from 'react';
import { pengurusService } from '@/services/pengurus.service';
import { ekskulService } from '@/services/ekskul.service';
import { anggotaService } from '@/services/anggota.service';
import { ApiClientError } from '@/services/apiClient';
import {
  CreatePengurusPayload,
  PengurusItem,
  UpdatePengurusPayload,
} from '@/types/pengurus.types';
import { EkskulItem } from '@/types/ekskul.types';
import { AnggotaItem } from '@/types/anggota.types';
import { ToastData } from '@/components/ui/ToastNotification';

export function usePengurus() {
  const [list, setList] = useState<PengurusItem[]>([]);
  const [ekskulList, setEkskulList] = useState<EkskulItem[]>([]);
  const [anggotaList, setAnggotaList] = useState<AnggotaItem[]>([]);
  const [ekskulFilter, setEkskulFilter] = useState<string>('');
  const [search, setSearch] = useState<string>('');
  const [loading, setLoading] = useState<boolean>(true);
  const [deletingId, setDeletingId] = useState<number | null>(null);
  const [feedback, setFeedback] = useState<ToastData | null>(null);

  const fetchData = useCallback(async () => {
    try {
      setLoading(true);
      const [pengurusRes, ekskulRes, anggotaRes] = await Promise.all([
        pengurusService.getAll({
          ekstrakurikuler_id: ekskulFilter || undefined,
          search: search.trim() || undefined,
        }),
        ekskulService.getAll().catch(() => ({ data: [] })),
        anggotaService.getAll({ status: 'AKTIF' }).catch(() => ({ data: [] })),
      ]);

      if (pengurusRes.data) setList(pengurusRes.data);
      if (ekskulRes.data) setEkskulList(ekskulRes.data);
      if (anggotaRes.data) setAnggotaList(anggotaRes.data);
    } catch (err: unknown) {
      setFeedback({
        type: 'error',
        message:
          err instanceof ApiClientError
            ? err.message
            : 'Gagal memuat data struktur organisasi.',
      });
    } finally {
      setLoading(false);
    }
  }, [ekskulFilter, search]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const createPengurus = async (payload: CreatePengurusPayload) => {
    await pengurusService.create(payload);
    setFeedback({
      type: 'success',
      message: 'Pengurus berhasil ditambahkan ke struktur organisasi.',
    });
    await fetchData();
  };

  const updatePengurus = async (id: number, payload: UpdatePengurusPayload) => {
    await pengurusService.update(id, payload);
    setFeedback({
      type: 'success',
      message: 'Data pengurus berhasil diperbarui.',
    });
    await fetchData();
  };

  const deletePengurus = async (item: PengurusItem) => {
    const confirmed = window.confirm(
      `Hapus ${item.siswa.nama} dari jabatan ${item.jabatan}?`
    );
    if (!confirmed) return;

    try {
      setDeletingId(item.id);
      await pengurusService.remove(item.id);
      setFeedback({
        type: 'success',
        message: 'Pengurus berhasil dihapus dari struktur organisasi.',
      });
      await fetchData();
    } catch (err: unknown) {
      setFeedback({
        type: 'error',
        message:
          err instanceof ApiClientError
            ? err.message
            : 'Gagal menghapus data pengurus.',
      });
    } finally {
      setDeletingId(null);
    }
  };

  return {
    list,
    ekskulList,
    anggotaList,
    ekskulFilter,
    setEkskulFilter,
    search,
    setSearch,
    loading,
    deletingId,
    feedback,
    setFeedback,
    createPengurus,
    updatePengurus,
    deletePengurus,
  };
}