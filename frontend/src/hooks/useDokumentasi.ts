'use client';

import { useCallback, useEffect, useState } from 'react';
import { kegiatanService } from '@/services/kegiatan.service';
import {
  dokumentasiService,
  UpdateDokumentasiPayload,
} from '@/services/dokumentasi.service';
import { ApiClientError } from '@/services/apiClient';
import {
  KegiatanDokumentasiItem,
  KegiatanItem,
  StatusKegiatan,
} from '@/types/kegiatan.types';
import { ToastData } from '@/components/ui/ToastNotification';

export function useDokumentasi(kegiatanId: number) {
  const [kegiatan, setKegiatan] = useState<KegiatanItem | null>(null);
  const [dokumentasiList, setDokumentasiList] = useState<
    KegiatanDokumentasiItem[]
  >([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [feedback, setFeedback] = useState<ToastData | null>(null);
  const [deletingId, setDeletingId] = useState<number | null>(null);
  const [updatingStatus, setUpdatingStatus] = useState<boolean>(false);

  const fetchDetail = useCallback(async () => {
    if (!kegiatanId || Number.isNaN(kegiatanId)) return;

    try {
      setLoading(true);
      const res = await kegiatanService.getById(kegiatanId);
      if (res.data) {
        setKegiatan(res.data);
        setDokumentasiList(res.data.dokumentasi || []);
      }
    } catch (err: unknown) {
      setFeedback({
        type: 'error',
        message:
          err instanceof ApiClientError
            ? err.message
            : 'Gagal memuat detail kegiatan.',
      });
    } finally {
      setLoading(false);
    }
  }, [kegiatanId]);

  useEffect(() => {
    fetchDetail();
  }, [fetchDetail]);

  const changeStatus = async (nextStatus: StatusKegiatan) => {
    if (!kegiatan || kegiatan.status === nextStatus) return;

    try {
      setUpdatingStatus(true);
      setFeedback(null);
      await kegiatanService.updateStatus(kegiatan.id, nextStatus);
      setFeedback({
        type: 'success',
        message: `Status kegiatan diubah menjadi ${nextStatus}.`,
      });
      await fetchDetail();
    } catch (err: unknown) {
      setFeedback({
        type: 'error',
        message:
          err instanceof ApiClientError
            ? err.message
            : 'Gagal mengubah status kegiatan.',
      });
    } finally {
      setUpdatingStatus(false);
    }
  };

  const uploadDokumentasi = async (formData: FormData) => {
    await dokumentasiService.upload(kegiatanId, formData);
    setFeedback({
      type: 'success',
      message: 'Foto dokumentasi kegiatan berhasil diunggah.',
    });
    await fetchDetail();
  };

  const updateDokumentasi = async (
    id: number,
    payload: UpdateDokumentasiPayload
  ) => {
    await dokumentasiService.update(id, payload);
    setFeedback({
      type: 'success',
      message: 'Keterangan dokumentasi berhasil diperbarui.',
    });
    await fetchDetail();
  };

  const deleteDokumentasi = async (item: KegiatanDokumentasiItem) => {
    const confirmed = window.confirm(
      `Hapus dokumentasi "${item.judul}"? File foto akan dihapus permanen dari server.`
    );
    if (!confirmed) return;

    try {
      setDeletingId(item.id);
      setFeedback(null);
      await dokumentasiService.remove(item.id);
      setFeedback({
        type: 'success',
        message: `Dokumentasi "${item.judul}" berhasil dihapus.`,
      });
      await fetchDetail();
    } catch (err: unknown) {
      setFeedback({
        type: 'error',
        message:
          err instanceof ApiClientError
            ? err.message
            : 'Gagal menghapus dokumentasi.',
      });
    } finally {
      setDeletingId(null);
    }
  };

  return {
    kegiatan,
    dokumentasiList,
    loading,
    feedback,
    setFeedback,
    deletingId,
    updatingStatus,
    changeStatus,
    uploadDokumentasi,
    updateDokumentasi,
    deleteDokumentasi,
  };
}