import { apiClient } from './apiClient';
import {
  CreatePendaftaranManualPayload,
  PendaftaranItem,
  UpdateDataPendaftaranPayload,
} from '@/types/pendaftaran.types';

export interface GetPendaftaranParams {
  search?: string;
  status?: string;
  sumber?: string;
  ekstrakurikuler_id?: string;
}

export const pendaftaranService = {
  getAll: (params?: GetPendaftaranParams) => {
    const query = new URLSearchParams();
    if (params?.search) query.set('search', params.search);
    if (params?.status) query.set('status', params.status);
    if (params?.sumber) query.set('sumber', params.sumber);
    if (params?.ekstrakurikuler_id) {
      query.set('ekstrakurikuler_id', params.ekstrakurikuler_id);
    }

    const qs = query.toString();
    return apiClient<PendaftaranItem[]>(`/pendaftaran${qs ? `?${qs}` : ''}`, {
      method: 'GET',
    });
  },

  getById: (id: number) =>
    apiClient<PendaftaranItem>(`/pendaftaran/${id}`, {
      method: 'GET',
    }),

  daftarManual: (payload: CreatePendaftaranManualPayload) =>
    apiClient<PendaftaranItem>('/pendaftaran/manual', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  updateData: (id: number, payload: UpdateDataPendaftaranPayload) =>
    apiClient<PendaftaranItem>(`/pendaftaran/${id}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    }),

  terima: (id: number) =>
    apiClient<{ pendaftaran: PendaftaranItem }>(`/pendaftaran/${id}/terima`, {
      method: 'PATCH',
    }),

  tolak: (id: number) =>
    apiClient<PendaftaranItem>(`/pendaftaran/${id}/tolak`, {
      method: 'PATCH',
    }),
};