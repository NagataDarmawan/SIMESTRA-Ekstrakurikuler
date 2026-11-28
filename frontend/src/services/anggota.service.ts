import { apiClient } from './apiClient';
import {
  AnggotaItem,
  StatusKeanggotaan,
  UpdateDataAnggotaPayload,
} from '@/types/anggota.types';

export interface GetAnggotaParams {
  search?: string;
  status?: string;
  ekstrakurikuler_id?: string;
}

export const anggotaService = {
  getAll: (params?: GetAnggotaParams) => {
    const query = new URLSearchParams();
    if (params?.search) query.set('search', params.search);
    if (params?.status) query.set('status', params.status);
    if (params?.ekstrakurikuler_id) {
      query.set('ekstrakurikuler_id', params.ekstrakurikuler_id);
    }

    const qs = query.toString();
    return apiClient<AnggotaItem[]>(`/anggota${qs ? `?${qs}` : ''}`, {
      method: 'GET',
    });
  },

  getById: (id: number) =>
    apiClient<AnggotaItem>(`/anggota/${id}`, {
      method: 'GET',
    }),

  updateData: (id: number, payload: UpdateDataAnggotaPayload) =>
    apiClient<AnggotaItem>(`/anggota/${id}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    }),

  updateStatus: (id: number, status: StatusKeanggotaan) =>
    apiClient<AnggotaItem>(`/anggota/${id}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    }),
};