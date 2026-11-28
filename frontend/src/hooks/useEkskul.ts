'use client';

import { useCallback, useEffect, useState } from 'react';
import { ekskulService } from '@/services/ekskul.service';
import { pengelolaService } from '@/services/pengelola.service';
import { ApiClientError } from '@/services/apiClient';
import {
    CreateEkskulPayload,
    EkskulItem,
    StatusEkskul,
    UpdateEkskulPayload,
} from '@/types/ekskul.types';
import { PengelolaItem } from '@/types/pengelola.types';
import { ToastData } from '@/components/ui/ToastNotification';

export function useEkskul(isSuperadmin: boolean) {
    const [ekskulList, setEkskulList] = useState<EkskulItem[]>([]);
    const [pengelolaOptions, setPengelolaOptions] = useState<PengelolaItem[]>([]);
    const [loading, setLoading] = useState<boolean>(true);
    const [search, setSearch] = useState<string>('');
    const [statusFilter, setStatusFilter] = useState<string>('');
    const [feedback, setFeedback] = useState<ToastData | null>(null);
    const [togglingId, setTogglingId] = useState<number | null>(null);

    const fetchEkskul = useCallback(async () => {
        try {
            setLoading(true);
            const [ekskulRes, pengelolaRes] = await Promise.all([
                ekskulService.getAll({ search, status: statusFilter }),
                isSuperadmin
                    ? pengelolaService.getAll().catch(() => ({ data: [] }))
                    : Promise.resolve({ data: [] }),
            ]);

            if (ekskulRes.data) {
                setEkskulList(ekskulRes.data);
            }
            if (pengelolaRes.data) {
                setPengelolaOptions(pengelolaRes.data);
            }
        } catch (err: unknown) {
            setFeedback({
                type: 'error',
                message:
                    err instanceof ApiClientError
                        ? err.message
                        : 'Gagal memuat daftar ekstrakurikuler.',
            });
        } finally {
            setLoading(false);
        }
    }, [search, statusFilter, isSuperadmin]);

    useEffect(() => {
        const timeout = setTimeout(() => {
            fetchEkskul();
        }, 250);

        return () => clearTimeout(timeout);
    }, [fetchEkskul]);

    const createEkskul = async (
        payload: CreateEkskulPayload & { user_ids: number[] }
    ) => {
        const { user_ids, ...ekskulPayload } = payload;
        const res = await ekskulService.create(ekskulPayload);

        if (res.data && user_ids.length > 0) {
            await ekskulService.assignPengelola(res.data.id, { user_ids });
        }

        setFeedback({
            type: 'success',
            message: 'Unit ekstrakurikuler baru berhasil ditambahkan.',
        });
        await fetchEkskul();
    };

    const updateEkskul = async (
        item: EkskulItem,
        payload: UpdateEkskulPayload & { user_ids: number[] }
    ) => {
        const { user_ids, ...ekskulPayload } = payload;
        await ekskulService.update(item.id, ekskulPayload);

        const prevIds = [...item.pengelola.map((p) => p.id)].sort();
        const nextIds = [...user_ids].sort();
        const isAssignmentChanged =
            prevIds.length !== nextIds.length ||
            prevIds.some((id, idx) => id !== nextIds[idx]);

        if (isAssignmentChanged) {
            await ekskulService.assignPengelola(item.id, { user_ids });
        }

        setFeedback({
            type: 'success',
            message: `Data ekstrakurikuler ${payload.nama} berhasil diperbarui.`,
        });
        await fetchEkskul();
    };

    const toggleStatusEkskul = async (item: EkskulItem) => {
        try {
            setTogglingId(item.id);
            setFeedback(null);
            const nextStatus: StatusEkskul =
                item.status === 'AKTIF' ? 'TIDAK_AKTIF' : 'AKTIF';
            await ekskulService.updateStatus(item.id, { status: nextStatus });

            setFeedback({
                type: 'success',
                message: `Status ${item.nama} berhasil diubah menjadi ${nextStatus}.`,
            });
            await fetchEkskul();
        } catch (err: unknown) {
            setFeedback({
                type: 'error',
                message:
                    err instanceof ApiClientError
                        ? err.message
                        : 'Gagal mengubah status ekstrakurikuler.',
            });
        } finally {
            setTogglingId(null);
        }
    };

    return {
        ekskulList,
        pengelolaOptions,
        loading,
        search,
        setSearch,
        statusFilter,
        setStatusFilter,
        feedback,
        setFeedback,
        togglingId,
        refetch: fetchEkskul,
        createEkskul,
        updateEkskul,
        toggleStatusEkskul,
    };
}