export type StatusKegiatan =
  | 'RENCANA'
  | 'BERLANGSUNG'
  | 'SELESAI'
  | 'DIBATALKAN';

export interface KegiatanEkskulSummary {
  id: number;
  nama: string;
  kategori?: string;
}

export interface KegiatanDokumentasiItem {
  id: number;
  kegiatanId: number;
  uploaderId: number | null;
  judul: string;
  deskripsi: string | null;
  filePath: string;
  createdAt: string;
  updatedAt: string;
  uploader?: {
    id: number;
    nama: string;
    role: string;
  } | null;
}

export interface KegiatanItem {
  id: number;
  ekstrakurikulerId: number;
  nama: string;
  tanggal: string;
  lokasi: string | null;
  deskripsi: string | null;
  status: StatusKegiatan;
  createdAt: string;
  updatedAt: string;
  ekstrakurikuler: KegiatanEkskulSummary;
  _count?: {
    dokumentasi: number;
  };
  dokumentasi?: KegiatanDokumentasiItem[];
}

export interface CreateKegiatanPayload {
  ekstrakurikuler_id: number;
  nama: string;
  tanggal: string;
  lokasi?: string;
  deskripsi?: string;
  status?: StatusKegiatan;
}

export interface UpdateKegiatanPayload {
  nama: string;
  tanggal: string;
  lokasi?: string;
  deskripsi?: string;
  status?: StatusKegiatan;
}