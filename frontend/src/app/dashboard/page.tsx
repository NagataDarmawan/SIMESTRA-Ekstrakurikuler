'use client';

import React from 'react';
import Link from 'next/link';
import {
  AcademicCapIcon,
  ClipboardDocumentCheckIcon,
  UserGroupIcon,
  CalendarDaysIcon,
  UsersIcon,
  ArrowRightIcon,
} from '@heroicons/react/24/outline';
import { useAuth } from '@/hooks/useAuth';
import { useDashboard } from '@/hooks/useDashboard';
import Card from '@/components/ui/Card';
import {
  SuperadminDashboardData,
  PengelolaDashboardData,
} from '@/types/dashboard.types';

export default function DashboardPage() {
  const { user } = useAuth();
  const { data, loading, errorMessage } = useDashboard();

  const formatTanggal = (isoString: string) => {
    return new Date(isoString).toLocaleDateString('id-ID', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    });
  };

  const isSuperadmin = user?.role === 'SUPERADMIN';
  const superadminData = isSuperadmin
    ? (data as SuperadminDashboardData | null)
    : null;
  const pengelolaData = !isSuperadmin
    ? (data as PengelolaDashboardData | null)
    : null;

  return (
    <div className="space-y-8">
      {/* Header Sambutan */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-medium tracking-wider text-admin-ink/60 uppercase">
            Ringkasan Operasional
          </p>
          <h1 className="mt-1 text-2xl font-semibold tracking-tight text-admin-ink">
            Selamat datang, {user?.nama}
          </h1>
          <p className="mt-1 text-sm text-admin-ink/60">
            {isSuperadmin
              ? 'Pantau seluruh ekstrakurikuler, pengelola, pendaftaran masuk, dan aktivitas sekolah.'
              : 'Pantau pendaftaran baru, anggota aktif, dan jadwal ekstrakurikuler binaan Anda.'}
          </p>
        </div>

        <Link
          href="/dashboard/pendaftaran"
          className="inline-flex items-center gap-2 self-start rounded-xl bg-admin-ink px-4 py-2.5 text-xs font-medium text-admin-bg transition hover:bg-admin-ink/90 sm:self-auto"
        >
          <span>Tinjau Pendaftaran</span>
          <ArrowRightIcon className="h-3.5 w-3.5" />
        </Link>
      </div>

      {errorMessage && (
        <div className="rounded-xl border border-status-danger-border bg-status-danger-bg px-4 py-3 text-sm text-status-danger-text">
          {errorMessage}
        </div>
      )}

      {/* Kartu Statistik Utama */}
      {isSuperadmin ? (
        <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
          <Card>
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-admin-ink/60">
                Ekstrakurikuler
              </span>
              <AcademicCapIcon className="h-4 w-4 text-admin-ink/60" />
            </div>
            <p className="mt-3 text-2xl font-semibold tracking-tight text-admin-ink">
              {loading ? '—' : superadminData?.total_ekstrakurikuler ?? 0}
            </p>
            <p className="mt-1 text-xs text-admin-ink/45">Total terdaftar</p>
          </Card>

          <Card>
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-admin-ink/60">
                Akun Pengelola
              </span>
              <UsersIcon className="h-4 w-4 text-admin-ink/60" />
            </div>
            <p className="mt-3 text-2xl font-semibold tracking-tight text-admin-ink">
              {loading ? '—' : superadminData?.total_pengelola ?? 0}
            </p>
            <p className="mt-1 text-xs text-admin-ink/45">Pembina aktif</p>
          </Card>

          <Card>
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-admin-ink/60">
                Menunggu Verifikasi
              </span>
              <ClipboardDocumentCheckIcon className="h-4 w-4 text-status-warning-text" />
            </div>
            <p className="mt-3 text-2xl font-semibold tracking-tight text-admin-ink">
              {loading ? '—' : superadminData?.total_pendaftaran_menunggu ?? 0}
            </p>
            <p className="mt-1 text-xs text-admin-ink/45">Perlu ditinjau</p>
          </Card>

          <Card>
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-admin-ink/60">
                Anggota Aktif
              </span>
              <UserGroupIcon className="h-4 w-4 text-admin-ink/60" />
            </div>
            <p className="mt-3 text-2xl font-semibold tracking-tight text-admin-ink">
              {loading ? '—' : superadminData?.total_anggota_aktif ?? 0}
            </p>
            <p className="mt-1 text-xs text-admin-ink/45">Siswa tergabung</p>
          </Card>

          <Card>
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-admin-ink/60">
                Total Kegiatan
              </span>
              <CalendarDaysIcon className="h-4 w-4 text-admin-ink/60" />
            </div>
            <p className="mt-3 text-2xl font-semibold tracking-tight text-admin-ink">
              {loading ? '—' : superadminData?.total_kegiatan ?? 0}
            </p>
            <p className="mt-1 text-xs text-admin-ink/45">Agenda tercatat</p>
          </Card>
        </section>
      ) : (
        <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Card>
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-admin-ink/60">
                Menunggu Verifikasi
              </span>
              <ClipboardDocumentCheckIcon className="h-4 w-4 text-status-warning-text" />
            </div>
            <p className="mt-3 text-2xl font-semibold tracking-tight text-admin-ink">
              {loading ? '—' : pengelolaData?.pendaftaran_menunggu ?? 0}
            </p>
            <p className="mt-1 text-xs text-admin-ink/45">Calon anggota baru</p>
          </Card>

          <Card>
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-admin-ink/60">
                Anggota Aktif
              </span>
              <UserGroupIcon className="h-4 w-4 text-admin-ink/60" />
            </div>
            <p className="mt-3 text-2xl font-semibold tracking-tight text-admin-ink">
              {loading ? '—' : pengelolaData?.total_anggota_aktif ?? 0}
            </p>
            <p className="mt-1 text-xs text-admin-ink/45">
              Dari {loading ? '—' : pengelolaData?.total_anggota_ekskul ?? 0}{' '}
              total anggota
            </p>
          </Card>

          <Card>
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-admin-ink/60">
                Total Anggota
              </span>
              <UsersIcon className="h-4 w-4 text-admin-ink/60" />
            </div>
            <p className="mt-3 text-2xl font-semibold tracking-tight text-admin-ink">
              {loading ? '—' : pengelolaData?.total_anggota_ekskul ?? 0}
            </p>
            <p className="mt-1 text-xs text-admin-ink/45">Aktif & non-aktif</p>
          </Card>

          <Card>
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-admin-ink/60">
                Total Kegiatan
              </span>
              <CalendarDaysIcon className="h-4 w-4 text-admin-ink/60" />
            </div>
            <p className="mt-3 text-2xl font-semibold tracking-tight text-admin-ink">
              {loading ? '—' : pengelolaData?.total_kegiatan ?? 0}
            </p>
            <p className="mt-1 text-xs text-admin-ink/45">Agenda tercatat</p>
          </Card>
        </section>
      )}

      {/* Bagian Bawah: Rekap & Kegiatan Terbaru */}
      <section className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {isSuperadmin && (
          <div className="space-y-6 lg:col-span-2">
            {/* Rekap Status Pendaftaran */}
            <Card className="p-6">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-semibold text-admin-ink">
                  Rekap Status Pendaftaran
                </h2>
                <Link
                  href="/dashboard/pendaftaran"
                  className="text-xs font-medium text-admin-ink/60 hover:text-admin-ink"
                >
                  Kelola pendaftaran →
                </Link>
              </div>

              <div className="mt-4 grid grid-cols-3 gap-3">
                <div className="rounded-xl border border-status-warning-border bg-status-warning-bg px-4 py-3">
                  <p className="text-xs font-medium text-status-warning-text">
                    Menunggu
                  </p>
                  <p className="mt-1 text-xl font-semibold text-status-warning-text">
                    {loading
                      ? '—'
                      : superadminData?.ringkasan_pendaftaran.MENUNGGU ?? 0}
                  </p>
                </div>
                <div className="rounded-xl border border-status-success-border bg-status-success-bg px-4 py-3">
                  <p className="text-xs font-medium text-status-success-text">
                    Diterima
                  </p>
                  <p className="mt-1 text-xl font-semibold text-status-success-text">
                    {loading
                      ? '—'
                      : superadminData?.ringkasan_pendaftaran.DITERIMA ?? 0}
                  </p>
                </div>
                <div className="rounded-xl border border-status-danger-border bg-status-danger-bg px-4 py-3">
                  <p className="text-xs font-medium text-status-danger-text">
                    Ditolak
                  </p>
                  <p className="mt-1 text-xl font-semibold text-status-danger-text">
                    {loading
                      ? '—'
                      : superadminData?.ringkasan_pendaftaran.DITOLAK ?? 0}
                  </p>
                </div>
              </div>
            </Card>

            {/* Tabel Anggota Aktif per Ekstrakurikuler */}
            <Card noPadding className="overflow-hidden">
              <div className="flex items-center justify-between border-b border-admin-ink/12 px-6 py-4">
                <h2 className="text-sm font-semibold text-admin-ink">
                  Anggota Aktif per Ekstrakurikuler
                </h2>
                <Link
                  href="/dashboard/ekstrakurikuler"
                  className="text-xs font-medium text-admin-ink/60 hover:text-admin-ink"
                >
                  Lihat semua →
                </Link>
              </div>

              <div className="overflow-x-auto">
                {loading ? (
                  <p className="px-6 py-8 text-center text-sm text-admin-ink/60">
                    Memuat data ekstrakurikuler...
                  </p>
                ) : !superadminData ||
                  superadminData.ringkasan_anggota_per_ekskul.length === 0 ? (
                  <p className="px-6 py-8 text-center text-sm text-admin-ink/60">
                    Belum ada ekstrakurikuler terdaftar.
                  </p>
                ) : (
                  <table className="w-full text-left text-sm">
                    <thead>
                      <tr className="border-b border-admin-ink/12 bg-admin-bg text-xs font-medium text-admin-ink/60 uppercase">
                        <th className="px-6 py-3">Nama Ekstrakurikuler</th>
                        <th className="px-6 py-3">Status</th>
                        <th className="px-6 py-3 text-right">Anggota Aktif</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-admin-ink/10">
                      {superadminData.ringkasan_anggota_per_ekskul.map((item) => (
                        <tr
                          key={item.id}
                          className="transition hover:bg-admin-bg/70"
                        >
                          <td className="px-6 py-3.5 font-medium text-admin-ink">
                            {item.nama}
                          </td>
                          <td className="px-6 py-3.5">
                            <span
                              className={`inline-block rounded-full border px-2.5 py-0.5 text-[11px] font-medium ${
                                item.status === 'AKTIF'
                                  ? 'border-status-success-border bg-status-success-bg text-status-success-text'
                                  : 'border-status-danger-border bg-status-danger-bg text-status-danger-text'
                              }`}
                            >
                              {item.status}
                            </span>
                          </td>
                          <td className="px-6 py-3.5 text-right font-semibold text-admin-ink">
                            {item.jumlah_anggota_aktif} siswa
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}
              </div>
            </Card>
          </div>
        )}

        {/* Daftar Kegiatan Terbaru */}
        <Card
          noPadding
          className={`overflow-hidden ${isSuperadmin ? '' : 'lg:col-span-3'}`}
        >
          <div className="flex items-center justify-between border-b border-admin-ink/12 px-6 py-4">
            <h2 className="text-sm font-semibold text-admin-ink">
              Kegiatan Terbaru
            </h2>
            <Link
              href="/dashboard/kegiatan"
              className="text-xs font-medium text-admin-ink/60 hover:text-admin-ink"
            >
              Kelola →
            </Link>
          </div>

          <div className="divide-y divide-admin-ink/10">
            {loading ? (
              <p className="px-6 py-8 text-center text-sm text-admin-ink/60">
                Memuat kegiatan...
              </p>
            ) : !data || data.kegiatan_terbaru.length === 0 ? (
              <p className="px-6 py-8 text-center text-sm text-admin-ink/60">
                Belum ada agenda kegiatan tercatat.
              </p>
            ) : (
              data.kegiatan_terbaru.map((keg) => (
                <div key={keg.id} className="px-6 py-4">
                  <p className="text-xs font-medium text-admin-ink/60">
                    {keg.ekstrakurikuler.nama} • {formatTanggal(keg.tanggal)}
                  </p>
                  <p className="mt-1 text-sm font-medium text-admin-ink">
                    {keg.judul}
                  </p>
                  {keg.lokasi && (
                    <p className="mt-0.5 text-xs text-admin-ink/45">
                      Lokasi: {keg.lokasi}
                    </p>
                  )}
                </div>
              ))
            )}
          </div>
        </Card>
      </section>
    </div>
  );
}