export interface AssignedEkskulItem {
  id: number;
  nama: string;
  status?: 'AKTIF' | 'TIDAK_AKTIF';
}

export interface PengelolaItem {
  id: number;
  nama: string;
  email: string;
  role: 'PENGELOLA';
  is_active: boolean;
  created_at: string;
  assigned_ekskul: AssignedEkskulItem[];
}

export interface CreatePengelolaPayload {
  nama: string;
  email: string;
  password: string;
  ekskul_ids: number[];
}

export interface UpdatePengelolaPayload {
  nama: string;
  email: string;
}

export interface ResetPasswordPayload {
  password: string;
}

export interface UpdateStatusPayload {
  is_active: boolean;
}

export interface UpdatePenugasanPayload {
  ekskul_ids: number[];
}