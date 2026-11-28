export interface EkskulAnggotaSummary {
  id: number;
  nama: string;
  status: 'AKTIF' | 'TIDAK_AKTIF';
  jumlah_anggota_aktif: number;
}

export interface KegiatanTerbaruItem {
  id: number;
  judul: string;
  tanggal: string;
  lokasi: string | null;
  ekstrakurikuler: {
    id: number;
    nama: string;
  };
}

export interface SuperadminDashboardData {
  total_ekstrakurikuler: number;
  total_pengelola: number;
  total_anggota_aktif: number;
  total_pendaftaran_menunggu: number;
  total_kegiatan: number;
  ringkasan_anggota_per_ekskul: EkskulAnggotaSummary[];
  ringkasan_pendaftaran: {
    MENUNGGU: number;
    DITERIMA: number;
    DITOLAK: number;
  };
  kegiatan_terbaru: KegiatanTerbaruItem[];
}

export interface PengelolaDashboardData {
  total_anggota_ekskul: number;
  total_anggota_aktif: number;
  pendaftaran_menunggu: number;
  total_kegiatan: number;
  kegiatan_terbaru: KegiatanTerbaruItem[];
}

export type DashboardData = SuperadminDashboardData | PengelolaDashboardData;