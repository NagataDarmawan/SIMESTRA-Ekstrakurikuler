export interface PublicEkskulItem {
  id: number;
  nama: string;
  kategori: string;
  deskripsi: string | null;
  jadwal: string | null;
  lokasi: string | null;
  guru_pembina: string | null;
  foto_url?: string | null;
  jumlah_anggota_aktif: number;
}

export interface PublicPengurusItem {
  id: number;
  jabatan: string;
  urutan: number;
  periode: string | null;
  nama: string;
  kelas: string;
}

export interface PublicPrestasiItem {
  id: number;
  nama_kejuaraan: string;
  peringkat: string;
  tingkat: string;
  penyelenggara: string | null;
  tanggal: string;
  nama_peraih: string;
  ekstrakurikuler?: {
    id: number;
    nama: string;
  };
}

export interface PublicDokumentasiItem {
  id: number;
  judul: string;
  deskripsi: string | null;
  file_path: string;
}

export interface PublicKegiatanItem {
  id: number;
  nama: string;
  tanggal: string;
  lokasi: string | null;
  deskripsi: string | null;
  status: 'RENCANA' | 'BERLANGSUNG' | 'SELESAI' | 'DIBATALKAN';
  ekstrakurikuler?: {
    id: number;
    nama: string;
  };
  dokumentasi: PublicDokumentasiItem[];
}

export interface PublicEkskulDetail extends PublicEkskulItem {
  susunan_organisasi: PublicPengurusItem[];
  prestasi: PublicPrestasiItem[];
  kegiatan_terbaru: PublicKegiatanItem[];
}

export interface PendaftaranOnlinePayload {
  nama: string;
  nis: string;
  kelas: string;
  jenis_kelamin: 'L' | 'P';
  nomor_hp: string;
  ekstrakurikuler_id: number;
}