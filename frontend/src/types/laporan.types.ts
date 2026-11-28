export type JenisLaporan =
  | 'ekstrakurikuler'
  | 'anggota'
  | 'anggota-aktif'
  | 'anggota-tidak-aktif'
  | 'pendaftaran'
  | 'pendaftaran-diterima'
  | 'pendaftaran-ditolak'
  | 'kegiatan'
  | 'dokumentasi';

export interface LaporanColumn {
  header: string;
  key: string;
  width?: number;
}

export type LaporanRow = Record<string, string | number | null | undefined>;

export interface LaporanPreviewResponse {
  title: string;
  columns: LaporanColumn[];
  rows: LaporanRow[];
}

export interface LaporanFilterParams {
  ekstrakurikuler_id?: string;
  status?: string;
  tanggal_mulai?: string;
  tanggal_selesai?: string;
}