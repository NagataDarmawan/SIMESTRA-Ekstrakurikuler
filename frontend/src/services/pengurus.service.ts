import { apiClient } from './apiClient';
import {
  CreatePengurusPayload,
  PengurusItem,
  UpdatePengurusPayload,
} from '@/types/pengurus.types';

export interface GetPengurusParams {
  ekstrakurikuler_id?: string;
  search?: string;
}

export const pengurusService = {
  getAll: (params?: GetPengurusParams) => {
    const query = new URLSearchParams();
    if (params?.ekstrakurikuler_id) {
      query.set('ekstrakurikuler_id', params.ekstrakurikuler_id);
    }
    if (params?.search) {
      query.set('search', params.search);
    }

    const qs = query.toString();
    return apiClient<PengurusItem[]>(`/pengurus${qs ? `?${qs}` : ''}`, {
      method: 'GET',
    });
  },

  create: (payload: CreatePengurusPayload) =>
    apiClient('/pengurus', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  update: (id: number, payload: UpdatePengurusPayload) =>
    apiClient(`/pengurus/${id}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    }),

  remove: (id: number) =>
    apiClient(`/pengurus/${id}`, {
      method: 'DELETE',
    }),
};