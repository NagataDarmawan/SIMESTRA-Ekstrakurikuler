import { JenisKelamin, SiswaItem, SumberPendaftaran } from './pendaftaran.types';

export type StatusKeanggotaan = 'AKTIF' | 'TIDAK_AKTIF';

export interface AnggotaEkskulSummary {
  id: number;
  nama: string;
  kategori?: string;
  status?: string;
}

export interface AnggotaPendaftaranSummary {
  id: number;
  tanggalDaftar: string;
  sumber: SumberPendaftaran;
  status: string;
}

export interface AnggotaItem {
  id: number;
  siswaId: number;
  ekstrakurikulerId: number;
  pendaftaranId: number;
  tanggalDiterima: string;
  status: StatusKeanggotaan;
  createdAt: string;
  updatedAt: string;
  siswa: SiswaItem;
  ekstrakurikuler: AnggotaEkskulSummary;
  pendaftaran?: AnggotaPendaftaranSummary;
}

export interface UpdateDataAnggotaPayload {
  nama: string;
  nis: string;
  kelas: string;
  jenis_kelamin: JenisKelamin;
  nomor_hp: string;
}