import { apiClient, ApiClientError } from './apiClient';
import { KegiatanDokumentasiItem } from '@/types/kegiatan.types';

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';

export const API_SERVER_ORIGIN = API_BASE_URL.replace(/\/api\/?$/, '');

export interface UpdateDokumentasiPayload {
  judul: string;
  deskripsi?: string;
}

export const dokumentasiService = {
  getByKegiatan: (kegiatanId: number) =>
    apiClient<KegiatanDokumentasiItem[]>(
      `/kegiatan/${kegiatanId}/dokumentasi`,
      { method: 'GET' }
    ),

  upload: async (
    kegiatanId: number,
    formData: FormData
  ): Promise<{ data?: KegiatanDokumentasiItem }> => {
    const response = await fetch(
      `${API_BASE_URL}/kegiatan/${kegiatanId}/dokumentasi`,
      {
        method: 'POST',
        credentials: 'include',
        body: formData,
      }
    );

    const json = await response.json().catch(() => ({}));

    if (!response.ok) {
      throw new ApiClientError(
        json.message || 'Gagal mengunggah file dokumentasi.',
        response.status,
        json.errors || []
      );
    }

    return json;
  },

  update: (id: number, payload: UpdateDokumentasiPayload) =>
    apiClient<KegiatanDokumentasiItem>(`/dokumentasi/${id}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    }),

  remove: (id: number) =>
    apiClient<null>(`/dokumentasi/${id}`, {
      method: 'DELETE',
    }),
};