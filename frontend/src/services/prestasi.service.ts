import { apiClient } from './apiClient';
import { PrestasiItem, PrestasiPayload } from '@/types/prestasi.types';

export interface GetPrestasiParams {
  ekstrakurikuler_id?: string;
  tingkat?: string;
  search?: string;
}

export const prestasiService = {
  getAll: (params?: GetPrestasiParams) => {
    const query = new URLSearchParams();
    if (params?.ekstrakurikuler_id) {
      query.set('ekstrakurikuler_id', params.ekstrakurikuler_id);
    }
    if (params?.tingkat) {
      query.set('tingkat', params.tingkat);
    }
    if (params?.search) {
      query.set('search', params.search);
    }

    const qs = query.toString();
    return apiClient<PrestasiItem[]>(`/prestasi${qs ? `?${qs}` : ''}`, {
      method: 'GET',
    });
  },

  create: (payload: PrestasiPayload) =>
    apiClient('/prestasi', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  update: (id: number, payload: Omit<PrestasiPayload, 'ekstrakurikuler_id'>) =>
    apiClient(`/prestasi/${id}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    }),

  remove: (id: number) =>
    apiClient(`/prestasi/${id}`, {
      method: 'DELETE',
    }),
};