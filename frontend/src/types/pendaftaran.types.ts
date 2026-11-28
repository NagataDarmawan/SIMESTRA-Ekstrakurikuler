export type StatusPendaftaran = 'MENUNGGU' | 'DITERIMA' | 'DITOLAK';
export type SumberPendaftaran = 'ONLINE' | 'MANUAL';
export type JenisKelamin = 'L' | 'P';

export interface SiswaItem {
  id: number;
  nis: string;
  nama: string;
  kelas: string;
  jenisKelamin: JenisKelamin;
  nomorHp: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface PendaftaranEkskulSummary {
  id: number;
  nama: string;
  kategori?: string;
}

export interface PendaftaranItem {
  id: number;
  siswaId: number;
  ekstrakurikulerId: number;
  tanggalDaftar: string;
  sumber: SumberPendaftaran;
  status: StatusPendaftaran;
  createdAt: string;
  updatedAt: string;
  siswa: SiswaItem;
  ekstrakurikuler: PendaftaranEkskulSummary;
}

export interface CreatePendaftaranManualPayload {
  nama: string;
  nis: string;
  kelas: string;
  jenis_kelamin: JenisKelamin;
  nomor_hp: string;
  ekstrakurikuler_id: number;
}

export interface UpdateDataPendaftaranPayload {
  nama: string;
  nis: string;
  kelas: string;
  jenis_kelamin: JenisKelamin;
  nomor_hp: string;
}