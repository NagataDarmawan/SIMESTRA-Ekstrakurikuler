export type TingkatPrestasi =
  | 'SEKOLAH'
  | 'KECAMATAN'
  | 'KABUPATEN_KOTA'
  | 'PROVINSI'
  | 'NASIONAL'
  | 'INTERNASIONAL';

export interface PrestasiItem {
  id: number;
  ekstrakurikuler_id: number;
  nama_kejuaraan: string;
  peringkat: string;
  tingkat: TingkatPrestasi;
  penyelenggara: string | null;
  tanggal: string;
  nama_peraih: string;
  keterangan: string | null;
  created_at?: string;
  updated_at?: string;
  ekstrakurikuler: {
    id: number;
    nama: string;
    kategori?: string;
  };
}

export interface PrestasiPayload {
  ekstrakurikuler_id: number;
  nama_kejuaraan: string;
  peringkat: string;
  tingkat: TingkatPrestasi;
  penyelenggara?: string;
  tanggal: string;
  nama_peraih: string;
  keterangan?: string;
}