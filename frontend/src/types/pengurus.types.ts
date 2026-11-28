export interface PengurusItem {
  id: number;
  ekstrakurikuler_id: number;
  keanggotaan_id: number;
  jabatan: string;
  urutan: number;
  periode: string | null;
  created_at?: string;
  updated_at?: string;
  ekstrakurikuler: {
    id: number;
    nama: string;
    guru_pembina: string | null;
  };
  siswa: {
    id: number;
    nis: string;
    nama: string;
    kelas: string;
  };
}

export interface CreatePengurusPayload {
  ekstrakurikuler_id: number;
  keanggotaan_id: number;
  jabatan: string;
  urutan: number;
  periode?: string;
}

export interface UpdatePengurusPayload {
  jabatan: string;
  urutan: number;
  periode?: string;
}