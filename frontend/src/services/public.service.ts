import { apiClient } from './apiClient';
import {
  PendaftaranOnlinePayload,
  PublicEkskulDetail,
  PublicEkskulItem,
  PublicKegiatanItem,
  PublicPrestasiItem,
} from '@/types/public.types';

export const publicService = {
  getEkskulList: (params?: { search?: string; kategori?: string }) => {
    const query = new URLSearchParams();
    if (params?.search) query.set('search', params.search);
    if (params?.kategori) query.set('kategori', params.kategori);
    const qs = query.toString();

    return apiClient<PublicEkskulItem[]>(
      `/public/ekstrakurikuler${qs ? `?${qs}` : ''}`,
      { method: 'GET' }
    );
  },

  getEkskulDetail: (id: number) =>
    apiClient<PublicEkskulDetail>(`/public/ekstrakurikuler/${id}`, {
      method: 'GET',
    }),

  getPrestasiTerbaru: (limit = 6) =>
    apiClient<PublicPrestasiItem[]>(`/public/prestasi?limit=${limit}`, {
      method: 'GET',
    }),

  getKegiatanList: (limit = 6) =>
    apiClient<PublicKegiatanItem[]>(`/public/kegiatan?limit=${limit}`, {
      method: 'GET',
    }),

  daftarOnline: (payload: PendaftaranOnlinePayload) =>
    apiClient('/public/pendaftaran', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
};