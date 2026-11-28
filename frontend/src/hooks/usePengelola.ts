'use client';

import { useCallback, useEffect, useState } from 'react';
import { pengelolaService } from '@/services/pengelola.service';
import { ApiClientError } from '@/services/apiClient';
import {
  AssignedEkskulItem,
  CreatePengelolaPayload,
  PengelolaItem,
  ResetPasswordPayload,
  UpdatePengelolaPayload,
} from '@/types/pengelola.types';

export interface PengelolaFeedback {
  type: 'success' | 'error';
  message: string;
}

export function usePengelola(enabled: boolean = true) {
  const [pengelolaList, setPengelolaList] = useState<PengelolaItem[]>([]);
  const [ekskulOptions, setEkskulOptions] = useState<AssignedEkskulItem[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [search, setSearch] = useState<string>('');
  const [statusFilter, setStatusFilter] = useState<string>('');
  const [feedback, setFeedback] = useState<PengelolaFeedback | null>(null);
  const [togglingId, setTogglingId] = useState<number | null>(null);

  const fetchPengelola = useCallback(async () => {
    try {
      setLoading(true);
      const [pengelolaRes, ekskulRes] = await Promise.all([
        pengelolaService.getAll({ search, is_active: statusFilter }),
        pengelolaService.getEkskulOptions().catch(() => ({ data: [] })),
      ]);

      if (pengelolaRes.data) {
        setPengelolaList(pengelolaRes.data);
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
            : 'Gagal memuat daftar akun pengelola.',
      });
    } finally {
      setLoading(false);
    }
  }, [search, statusFilter]);

  useEffect(() => {
    if (!enabled) return;

    const timeout = setTimeout(() => {
      fetchPengelola();
    }, 250);

    return () => clearTimeout(timeout);
  }, [enabled, fetchPengelola]);

  const createPengelola = async (payload: CreatePengelolaPayload) => {
    await pengelolaService.create(payload);
    setFeedback({
      type: 'success',
      message: 'Akun pengelola baru berhasil dibuat.',
    });
    await fetchPengelola();
  };

  const updatePengelola = async (
    item: PengelolaItem,
    payload: UpdatePengelolaPayload & { ekskul_ids: number[] }
  ) => {
    await pengelolaService.update(item.id, {
      nama: payload.nama,
      email: payload.email,
    });

    const prevIds = [...item.assigned_ekskul.map((e) => e.id)].sort();
    const nextIds = [...payload.ekskul_ids].sort();
    const isAssignmentChanged =
      prevIds.length !== nextIds.length ||
      prevIds.some((id, idx) => id !== nextIds[idx]);

    if (isAssignmentChanged) {
      await pengelolaService.updatePenugasan(item.id, {
        ekskul_ids: payload.ekskul_ids,
      });
    }

    setFeedback({
      type: 'success',
      message: `Data dan penugasan ${payload.nama} berhasil diperbarui.`,
    });
    await fetchPengelola();
  };

  const resetPasswordPengelola = async (
    item: PengelolaItem,
    payload: ResetPasswordPayload
  ) => {
    await pengelolaService.resetPassword(item.id, payload);
    setFeedback({
      type: 'success',
      message: `Password untuk ${item.nama} berhasil direset.`,
    });
  };

  const toggleStatusPengelola = async (item: PengelolaItem) => {
    try {
      setTogglingId(item.id);
      setFeedback(null);
      const nextStatus = !item.is_active;
      await pengelolaService.updateStatus(item.id, { is_active: nextStatus });
      setFeedback({
        type: 'success',
        message: `Akun ${item.nama} berhasil ${
          nextStatus ? 'diaktifkan' : 'dinonaktifkan'
        }.`,
      });
      await fetchPengelola();
    } catch (err: unknown) {
      setFeedback({
        type: 'error',
        message:
          err instanceof ApiClientError
            ? err.message
            : 'Gagal mengubah status akun pengelola.',
      });
    } finally {
      setTogglingId(null);
    }
  };

  return {
    pengelolaList,
    ekskulOptions,
    loading,
    search,
    setSearch,
    statusFilter,
    setStatusFilter,
    feedback,
    setFeedback,
    togglingId,
    refetch: fetchPengelola,
    createPengelola,
    updatePengelola,
    resetPasswordPengelola,
    toggleStatusPengelola,
  };
}