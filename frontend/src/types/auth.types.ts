export type UserRole = 'SUPERADMIN' | 'PENGELOLA';

export interface AssignedEkskulSummary {
  id: number;
  nama: string;
  status: 'AKTIF' | 'TIDAK_AKTIF';
}

export interface UserProfile {
  id: number;
  nama: string;
  email: string;
  role: UserRole;
  assigned_ekskul: AssignedEkskulSummary[];
}

export interface LoginPayload {
  email: string;
  password: string;
}

export interface ApiFieldError {
  field: string;
  message: string;
}

export interface ApiResponse<T = unknown> {
  success: boolean;
  message: string;
  data?: T;
  errors?: ApiFieldError[];
}