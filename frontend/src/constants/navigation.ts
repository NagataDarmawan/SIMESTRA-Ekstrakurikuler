import { UserRole } from '@/types/auth.types';

export type NavGroup =
  | 'Utama'
  | 'Manajemen Ekskul'
  | 'Aktivitas & Capaian'
  | 'Laporan & Pengaturan';

export interface NavItem {
  label: string;
  href: string;
  group: NavGroup;
  iconName:
    | 'home'
    | 'ekskul'
    | 'pendaftaran'
    | 'anggota'
    | 'pengurus'
    | 'prestasi'
    | 'kegiatan'
    | 'laporan'
    | 'log'
    | 'pengelola';
  roles: UserRole[];
}

export const NAV_GROUP_ORDER: NavGroup[] = [
  'Utama',
  'Manajemen Ekskul',
  'Aktivitas & Capaian',
  'Laporan & Pengaturan',
];

export const DASHBOARD_NAV_ITEMS: NavItem[] = [
  {
    label: 'Ringkasan',
    href: '/dashboard',
    group: 'Utama',
    iconName: 'home',
    roles: ['SUPERADMIN', 'PENGELOLA'],
  },
  {
    label: 'Ekstrakurikuler',
    href: '/dashboard/ekstrakurikuler',
    group: 'Manajemen Ekskul',
    iconName: 'ekskul',
    roles: ['SUPERADMIN', 'PENGELOLA'],
  },
  {
    label: 'Pendaftaran',
    href: '/dashboard/pendaftaran',
    group: 'Manajemen Ekskul',
    iconName: 'pendaftaran',
    roles: ['SUPERADMIN', 'PENGELOLA'],
  },
  {
    label: 'Anggota',
    href: '/dashboard/anggota',
    group: 'Manajemen Ekskul',
    iconName: 'anggota',
    roles: ['SUPERADMIN', 'PENGELOLA'],
  },
  {
    label: 'Susunan Organisasi',
    href: '/dashboard/pengurus',
    group: 'Manajemen Ekskul',
    iconName: 'pengurus',
    roles: ['SUPERADMIN', 'PENGELOLA'],
  },
  {
    label: 'Prestasi',
    href: '/dashboard/prestasi',
    group: 'Aktivitas & Capaian',
    iconName: 'prestasi',
    roles: ['SUPERADMIN', 'PENGELOLA'],
  },
  {
    label: 'Kegiatan',
    href: '/dashboard/kegiatan',
    group: 'Aktivitas & Capaian',
    iconName: 'kegiatan',
    roles: ['SUPERADMIN', 'PENGELOLA'],
  },
  {
    label: 'Laporan',
    href: '/dashboard/laporan',
    group: 'Laporan & Pengaturan',
    iconName: 'laporan',
    roles: ['SUPERADMIN', 'PENGELOLA'],
  },
  {
    label: 'Log Aktivitas',
    href: '/dashboard/log-aktivitas',
    group: 'Laporan & Pengaturan',
    iconName: 'log',
    roles: ['SUPERADMIN', 'PENGELOLA'],
  },
  {
    label: 'Akun Pengelola',
    href: '/dashboard/pengelola',
    group: 'Laporan & Pengaturan',
    iconName: 'pengelola',
    roles: ['SUPERADMIN'],
  },
];