import { apiClient } from './apiClient';
import {
  AssignPengelolaEkskulPayload,
  CreateEkskulPayload,
  EkskulItem,
  UpdateEkskulPayload,
  UpdateEkskulStatusPayload,
} from '@/types/ekskul.types';

export interface GetEkskulParams {
  search?: string;
  status?: string;
}

const toEkskulFormData = (
  payload: CreateEkskulPayload | UpdateEkskulPayload
): FormData => {
  const formData = new FormData();

  if (payload.nama !== undefined) formData.append('nama', payload.nama);
  if (payload.kategori !== undefined) {
    formData.append('kategori', payload.kategori);
  }
  if (payload.deskripsi !== undefined) {
    formData.append('deskripsi', payload.deskripsi);
  }
  if (payload.jadwal !== undefined) formData.append('jadwal', payload.jadwal);
  if (payload.lokasi !== undefined) formData.append('lokasi', payload.lokasi);
  if (payload.guru_pembina !== undefined) {
    formData.append('guru_pembina', payload.guru_pembina);
  }
  if (payload.status !== undefined) formData.append('status', payload.status);
  if (payload.foto instanceof File) {
    formData.append('foto', payload.foto);
  }

  return formData;
};

export const ekskulService = {
  getAll: (params?: GetEkskulParams) => {
    const query = new URLSearchParams();
    if (params?.search) query.set('search', params.search);
    if (params?.status !== undefined && params.status !== '') {
      query.set('status', params.status);
    }

    const qs = query.toString();
    return apiClient<EkskulItem[]>(
      `/ekstrakurikuler${qs ? `?${qs}` : ''}`,
      {
        method: 'GET',
      }
    );
  },

  getById: (id: number) =>
    apiClient<EkskulItem>(`/ekstrakurikuler/${id}`, {
      method: 'GET',
    }),

  create: (payload: CreateEkskulPayload) =>
    apiClient<EkskulItem>('/ekstrakurikuler', {
      method: 'POST',
      body: toEkskulFormData(payload),
    }),

  update: (id: number, payload: UpdateEkskulPayload) =>
    apiClient<EkskulItem>(`/ekstrakurikuler/${id}`, {
      method: 'PUT',
      body: toEkskulFormData(payload),
    }),

  updateStatus: (id: number, payload: UpdateEkskulStatusPayload) =>
    apiClient<EkskulItem>(`/ekstrakurikuler/${id}/status`, {
      method: 'PATCH',
      body: JSON.stringify(payload),
    }),

  assignPengelola: (id: number, payload: AssignPengelolaEkskulPayload) =>
    apiClient<EkskulItem>(`/ekstrakurikuler/${id}/pengelola`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    }),
};