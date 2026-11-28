import { apiClient } from './apiClient';
import {
  PengelolaItem,
  CreatePengelolaPayload,
  UpdatePengelolaPayload,
  ResetPasswordPayload,
  UpdateStatusPayload,
  UpdatePenugasanPayload,
  AssignedEkskulItem,
} from '@/types/pengelola.types';

export interface GetPengelolaParams {
  search?: string;
  is_active?: string;
}

export const pengelolaService = {
  getAll: (params?: GetPengelolaParams) => {
    const query = new URLSearchParams();
    if (params?.search) query.set('search', params.search);
    if (params?.is_active !== undefined && params.is_active !== '') {
      query.set('is_active', params.is_active);
    }
    const qs = query.toString();
    return apiClient<PengelolaItem[]>(`/users/pengelola${qs ? `?${qs}` : ''}`, {
      method: 'GET',
    });
  },

  create: (payload: CreatePengelolaPayload) =>
    apiClient<PengelolaItem>('/users/pengelola', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  update: (id: number, payload: UpdatePengelolaPayload) =>
    apiClient<PengelolaItem>(`/users/pengelola/${id}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    }),

  resetPassword: (id: number, payload: ResetPasswordPayload) =>
    apiClient<null>(`/users/pengelola/${id}/reset-password`, {
      method: 'PATCH',
      body: JSON.stringify(payload),
    }),

  updateStatus: (id: number, payload: UpdateStatusPayload) =>
    apiClient<{ id: number; nama: string; is_active: boolean }>(
      `/users/pengelola/${id}/status`,
      {
        method: 'PATCH',
        body: JSON.stringify(payload),
      }
    ),

  updatePenugasan: (id: number, payload: UpdatePenugasanPayload) =>
    apiClient<{ user_id: number; assigned_ekskul: AssignedEkskulItem[] }>(
      `/users/pengelola/${id}/penugasan`,
      {
        method: 'PUT',
        body: JSON.stringify(payload),
      }
    ),

  getEkskulOptions: () =>
    apiClient<AssignedEkskulItem[]>('/ekstrakurikuler', {
      method: 'GET',
    }),
};