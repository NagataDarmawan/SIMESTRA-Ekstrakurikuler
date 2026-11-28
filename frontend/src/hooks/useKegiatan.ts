'use client';

import { useCallback, useEffect, useState } from 'react';
import { kegiatanService } from '@/services/kegiatan.service';
import { ekskulService } from '@/services/ekskul.service';
import { ApiClientError } from '@/services/apiClient';
import {
  CreateKegiatanPayload,
  KegiatanItem,
  StatusKegiatan,
  UpdateKegiatanPayload,
} from '@/types/kegiatan.types';
import { EkskulItem } from '@/types/ekskul.types';
import { ToastData } from '@/components/ui/ToastNotification';

export function useKegiatan() {
  const [kegiatanList, setKegiatanList] = useState<KegiatanItem[]>([]);
  const [ekskulOptions, setEkskulOptions] = useState<EkskulItem[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [search, setSearch] = useState<string>('');
  const [statusFilter, setStatusFilter] = useState<string>('');
  const [ekskulFilter, setEkskulFilter] = useState<string>('');
  const [tanggalMulai, setTanggalMulai] = useState<string>('');
  const [tanggalSelesai, setTanggalSelesai] = useState<string>('');
  const [feedback, setFeedback] = useState<ToastData | null>(null);
  const [busyId, setBusyId] = useState<number | null>(null);

  const fetchKegiatan = useCallback(async () => {
    try {
      setLoading(true);
      const [kegiatanRes, ekskulRes] = await Promise.all([
        kegiatanService.getAll({
          search,
          status: statusFilter,
          ekstrakurikuler_id: ekskulFilter,
          tanggal_mulai: tanggalMulai,
          tanggal_selesai: tanggalSelesai,
        }),
        ekskulService.getAll().catch(() => ({ data: [] })),
      ]);

      if (kegiatanRes.data) {
        setKegiatanList(kegiatanRes.data);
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
            : 'Gagal memuat data kegiatan.',
      });
    } finally {
      setLoading(false);
    }
  }, [search, statusFilter, ekskulFilter, tanggalMulai, tanggalSelesai]);

  useEffect(() => {
    const timeout = setTimeout(() => {
      fetchKegiatan();
    }, 250);

    return () => clearTimeout(timeout);
  }, [fetchKegiatan]);

  const createKegiatan = async (payload: CreateKegiatanPayload) => {
    await kegiatanService.create(payload);
    setFeedback({
      type: 'success',
      message: `Agenda kegiatan "${payload.nama}" berhasil ditambahkan.`,
    });
    await fetchKegiatan();
  };

  const updateKegiatan = async (id: number, payload: UpdateKegiatanPayload) => {
    await kegiatanService.update(id, payload);
    setFeedback({
      type: 'success',
      message: `Agenda kegiatan "${payload.nama}" berhasil diperbarui.`,
    });
    await fetchKegiatan();
  };

  const changeStatusKegiatan = async (
    item: KegiatanItem,
    nextStatus: StatusKegiatan
  ) => {
    if (item.status === nextStatus) return;

    try {
      setBusyId(item.id);
      setFeedback(null);
      await kegiatanService.updateStatus(item.id, nextStatus);
      setFeedback({
        type: 'success',
        message: `Status kegiatan "${item.nama}" diubah menjadi ${nextStatus}.`,
      });
      await fetchKegiatan();
    } catch (err: unknown) {
      setFeedback({
        type: 'error',
        message:
          err instanceof ApiClientError
            ? err.message
            : 'Gagal mengubah status kegiatan.',
      });
    } finally {
      setBusyId(null);
    }
  };

  const deleteKegiatan = async (item: KegiatanItem) => {
    const confirmed = window.confirm(
      `Hapus kegiatan "${item.nama}"? Seluruh file dokumentasi terkait juga akan dihapus permanen.`
    );
    if (!confirmed) return;

    try {
      setBusyId(item.id);
      setFeedback(null);
      await kegiatanService.remove(item.id);
      setFeedback({
        type: 'success',
        message: `Kegiatan "${item.nama}" beserta dokumentasinya berhasil dihapus.`,
      });
      await fetchKegiatan();
    } catch (err: unknown) {
      setFeedback({
        type: 'error',
        message:
          err instanceof ApiClientError
            ? err.message
            : 'Gagal menghapus kegiatan.',
      });
    } finally {
      setBusyId(null);
    }
  };

  return {
    kegiatanList,
    ekskulOptions,
    loading,
    search,
    setSearch,
    statusFilter,
    setStatusFilter,
    ekskulFilter,
    setEkskulFilter,
    tanggalMulai,
    setTanggalMulai,
    tanggalSelesai,
    setTanggalSelesai,
    feedback,
    setFeedback,
    busyId,
    createKegiatan,
    updateKegiatan,
    changeStatusKegiatan,
    deleteKegiatan,
  };
}