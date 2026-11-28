export type StatusEkskul = 'AKTIF' | 'TIDAK_AKTIF';

export interface EkskulPengelolaSummary {
  id: number;
  nama: string;
  email: string;
}

export interface EkskulItem {
  id: number;
  nama: string;
  kategori: string;
  deskripsi?: string | null;
  jadwal?: string | null;
  lokasi?: string | null;
  guru_pembina?: string | null;
  foto_url?: string | null;
  status: StatusEkskul;
  jumlah_anggota_aktif: number;
  jumlah_kegiatan: number;
  pengelola: EkskulPengelolaSummary[];
  created_at?: string;
  updated_at?: string;
}

export interface CreateEkskulPayload {
  nama: string;
  kategori: string;
  deskripsi?: string;
  jadwal?: string;
  lokasi?: string;
  guru_pembina?: string;
  foto?: File | null;
  foto_url?: string | null;
  status?: StatusEkskul;
}

export type UpdateEkskulPayload = Partial<CreateEkskulPayload>;

export interface UpdateEkskulStatusPayload {
  status: StatusEkskul;
}

export interface AssignPengelolaEkskulPayload {
  user_ids: number[];
}