import { apiClient } from './apiClient';
import {
  CreateKegiatanPayload,
  KegiatanItem,
  StatusKegiatan,
  UpdateKegiatanPayload,
} from '@/types/kegiatan.types';

export interface GetKegiatanParams {
  search?: string;
  ekstrakurikuler_id?: string;
  status?: string;
  tanggal_mulai?: string;
  tanggal_selesai?: string;
}

export const kegiatanService = {
  getAll: (params?: GetKegiatanParams) => {
    const query = new URLSearchParams();
    if (params?.search) query.set('search', params.search);
    if (params?.ekstrakurikuler_id) {
      query.set('ekstrakurikuler_id', params.ekstrakurikuler_id);
    }
    if (params?.status) query.set('status', params.status);
    if (params?.tanggal_mulai) query.set('tanggal_mulai', params.tanggal_mulai);
    if (params?.tanggal_selesai) {
      query.set('tanggal_selesai', params.tanggal_selesai);
    }

    const qs = query.toString();
    return apiClient<KegiatanItem[]>(`/kegiatan${qs ? `?${qs}` : ''}`, {
      method: 'GET',
    });
  },

  getById: (id: number) =>
    apiClient<KegiatanItem>(`/kegiatan/${id}`, {
      method: 'GET',
    }),

  create: (payload: CreateKegiatanPayload) =>
    apiClient<KegiatanItem>('/kegiatan', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  update: (id: number, payload: UpdateKegiatanPayload) =>
    apiClient<KegiatanItem>(`/kegiatan/${id}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    }),

  updateStatus: (id: number, status: StatusKegiatan) =>
    apiClient<KegiatanItem>(`/kegiatan/${id}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    }),

  remove: (id: number) =>
    apiClient<null>(`/kegiatan/${id}`, {
      method: 'DELETE',
    }),
};