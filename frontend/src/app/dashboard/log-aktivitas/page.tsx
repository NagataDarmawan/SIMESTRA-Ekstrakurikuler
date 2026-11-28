'use client';

import React, { useCallback, useEffect, useState } from 'react';
import {
  ArrowPathIcon,
  ClockIcon,
  InformationCircleIcon,
  UserCircleIcon,
} from '@heroicons/react/24/outline';
import { ApiClientError, apiClient } from '@/services/apiClient';
import { useAuth } from '@/hooks/useAuth';
import SearchInput from '@/components/ui/SearchInput';
import FilterSelect, { SelectOption } from '@/components/ui/FilterSelect';

interface LogPelaku {
  id: number | null;
  nama: string;
  role: string;
}

interface LogEkskul {
  id: number;
  nama: string;
}

interface LogItem {
  id: number;
  modul: string;
  aksi: string;
  deskripsi: string;
  created_at: string;
  pelaku: LogPelaku;
  ekstrakurikuler: LogEkskul | null;
}

interface LogResponse {
  items: LogItem[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    total_pages: number;
  };
}

interface EkskulOptionItem {
  id: number;
  nama: string;
}

const MODUL_OPTIONS: SelectOption[] = [
  { label: 'Semua Modul', value: '' },
  { label: 'Ekstrakurikuler', value: 'EKSKUL' },
  { label: 'Pendaftaran', value: 'PENDAFTARAN' },
  { label: 'Anggota', value: 'ANGGOTA' },
  { label: 'Susunan Organisasi', value: 'PENGURUS' },
  { label: 'Prestasi', value: 'PRESTASI' },
  { label: 'Kegiatan', value: 'KEGIATAN' },
  { label: 'Dokumentasi', value: 'DOKUMENTASI' },
  { label: 'Akun Pengelola', value: 'PENGELOLA' },
];

const AKSI_OPTIONS: SelectOption[] = [
  { label: 'Semua Aksi', value: '' },
  { label: 'Tambah / Unggah / Daftar', value: 'CREATE_GROUP' },
  { label: 'Terima Pendaftaran', value: 'TERIMA' },
  { label: 'Ubah / Status / Penugasan', value: 'UPDATE_GROUP' },
  { label: 'Tolak / Hapus', value: 'DELETE_GROUP' },
];

const AKSI_BADGE_MAP: Record<
  string,
  { label: string; className: string }
> = {
  TAMBAH: {
    label: 'TAMBAH',
    className:
      'border-status-success-border bg-status-success-bg text-status-success-text',
  },
  TERIMA: {
    label: 'TERIMA',
    className:
      'border-status-success-border bg-status-success-bg text-status-success-text',
  },
  DAFTAR_MANUAL: {
    label: 'DAFTAR MANUAL',
    className:
      'border-status-success-border bg-status-success-bg text-status-success-text',
  },
  DAFTAR_ONLINE: {
    label: 'DAFTAR ONLINE',
    className: 'border-admin-ink/20 bg-admin-bg text-admin-ink',
  },
  UNGGAH: {
    label: 'UNGGAH',
    className:
      'border-status-success-border bg-status-success-bg text-status-success-text',
  },
  UBAH: {
    label: 'UBAH',
    className:
      'border-status-warning-border bg-status-warning-bg text-status-warning-text',
  },
  UBAH_STATUS: {
    label: 'UBAH STATUS',
    className:
      'border-status-warning-border bg-status-warning-bg text-status-warning-text',
  },
  PENUGASAN: {
    label: 'PENUGASAN',
    className:
      'border-status-warning-border bg-status-warning-bg text-status-warning-text',
  },
  RESET_PASSWORD: {
    label: 'RESET SANDI',
    className:
      'border-status-warning-border bg-status-warning-bg text-status-warning-text',
  },
  TOLAK: {
    label: 'TOLAK',
    className:
      'border-status-danger-border bg-status-danger-bg text-status-danger-text',
  },
  HAPUS: {
    label: 'HAPUS',
    className:
      'border-status-danger-border bg-status-danger-bg text-status-danger-text',
  },
};

function formatRelativeTime(dateString: string): string {
  const diffMs = Date.now() - new Date(dateString).getTime();
  const diffSec = Math.max(0, Math.floor(diffMs / 1000));
  if (diffSec < 60) return 'Baru saja';
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) return `${diffMin} menit lalu`;
  const diffHour = Math.floor(diffMin / 60);
  if (diffHour < 24) return `${diffHour} jam lalu`;
  const diffDay = Math.floor(diffHour / 24);
  if (diffDay < 7) return `${diffDay} hari lalu`;
  return new Date(dateString).toLocaleDateString('id-ID', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

function getInitials(name: string): string {
  return name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join('');
}

export default function LogAktivitasPage() {
  const { user } = useAuth();
  const isSuperadmin = user?.role === 'SUPERADMIN';

  const [logs, setLogs] = useState<LogItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  const [search, setSearch] = useState('');
  const [modul, setModul] = useState('');
  const [aksiFilter, setAksiFilter] = useState('');
  const [ekskulId, setEkskulId] = useState('');
  const [ekskulOptions, setEkskulOptions] = useState<EkskulOptionItem[]>([]);

  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalItems, setTotalItems] = useState(0);

  useEffect(() => {
    let active = true;
    apiClient<EkskulOptionItem[]>('/ekstrakurikuler')
      .then((res) => {
        if (active && Array.isArray(res.data)) {
          setEkskulOptions(res.data);
        }
      })
      .catch(() => {
        // Abaikan jika gagal memuat daftar filter ekskul
      });
    return () => {
      active = false;
    };
  }, []);

  const fetchLogs = useCallback(
    async (isManualRefresh = false) => {
      try {
        if (isManualRefresh) {
          setRefreshing(true);
        } else {
          setLoading(true);
        }
        setErrorMessage('');

        const qs = new URLSearchParams({
          page: String(page),
          limit: '20',
          ...(search.trim() ? { search: search.trim() } : {}),
          ...(modul ? { modul } : {}),
          ...(ekskulId ? { ekstrakurikuler_id: ekskulId } : {}),
        });

        const res = await apiClient<LogResponse>(`/log-aktivitas?${qs}`);
        if (res.data) {
          let items = res.data.items;

          if (aksiFilter === 'CREATE_GROUP') {
            items = items.filter((i) =>
              ['TAMBAH', 'TERIMA', 'DAFTAR_MANUAL', 'DAFTAR_ONLINE', 'UNGGAH'].includes(
                i.aksi
              )
            );
          } else if (aksiFilter === 'UPDATE_GROUP') {
            items = items.filter((i) =>
              ['UBAH', 'UBAH_STATUS', 'PENUGASAN', 'RESET_PASSWORD'].includes(i.aksi)
            );
          } else if (aksiFilter === 'DELETE_GROUP') {
            items = items.filter((i) => ['TOLAK', 'HAPUS'].includes(i.aksi));
          } else if (aksiFilter) {
            items = items.filter((i) => i.aksi === aksiFilter);
          }

          setLogs(items);
          setTotalPages(res.data.pagination.total_pages || 1);
          setTotalItems(res.data.pagination.total || items.length);
        }
      } catch (err: unknown) {
        setErrorMessage(
          err instanceof ApiClientError
            ? err.message
            : 'Gagal memuat riwayat log aktivitas.'
        );
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [page, search, modul, ekskulId, aksiFilter]
  );

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchLogs(false);
    }, 220);

    return () => clearTimeout(timer);
  }, [fetchLogs]);

  const ekskulSelectOptions: SelectOption[] = [
    {
      label: isSuperadmin ? 'Semua Ekstrakurikuler' : 'Ekstrakurikuler Saya',
      value: '',
    },
    ...ekskulOptions.map((e) => ({
      label: e.nama,
      value: String(e.id),
    })),
  ];

  const positiveCount = logs.filter((l) =>
    ['TAMBAH', 'TERIMA', 'DAFTAR_MANUAL', 'UNGGAH'].includes(l.aksi)
  ).length;
  const modifyCount = logs.filter((l) =>
    ['UBAH', 'UBAH_STATUS', 'PENUGASAN', 'RESET_PASSWORD'].includes(l.aksi)
  ).length;
  const destructiveCount = logs.filter((l) =>
    ['TOLAK', 'HAPUS'].includes(l.aksi)
  ).length;

  const hasActiveFilter = Boolean(
    search.trim() || modul || aksiFilter || ekskulId
  );

  const resetFilters = () => {
    setSearch('');
    setModul('');
    setAksiFilter('');
    setEkskulId('');
    setPage(1);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-medium tracking-wider text-admin-ink/60 uppercase">
            Audit Trail & Riwayat Sistem
          </p>
          <h1 className="mt-1 text-2xl font-semibold tracking-tight text-admin-ink">
            Log Aktivitas
          </h1>
          <p className="mt-1 text-sm text-admin-ink/60">
            {isSuperadmin
              ? 'Pantau seluruh jejak perubahan data, verifikasi pendaftaran, dan aktivitas sistem.'
              : 'Pantau riwayat aktivitas pengelolaan khusus pada unit ekstrakurikuler yang Anda kelola.'}
          </p>
        </div>

        <div className="flex items-center gap-2">
          {hasActiveFilter && (
            <button
              type="button"
              onClick={resetFilters}
              className="rounded-xl border border-admin-ink/15 bg-admin-surface px-3.5 py-2 text-xs font-medium text-admin-ink/75 transition hover:bg-admin-bg hover:text-admin-ink"
            >
              Reset Filter
            </button>
          )}
          <button
            type="button"
            onClick={() => fetchLogs(true)}
            disabled={refreshing || loading}
            className="inline-flex items-center gap-2 rounded-xl border border-admin-ink/15 bg-admin-surface px-3.5 py-2 text-xs font-medium text-admin-ink transition hover:bg-admin-bg disabled:opacity-50"
          >
            <ArrowPathIcon
              className={`h-4 w-4 ${refreshing ? 'animate-spin' : ''}`}
            />
            <span>{refreshing ? 'Menyegarkan...' : 'Muat Ulang'}</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <div className="rounded-2xl border border-admin-ink/12 bg-admin-surface p-4">
          <p className="text-[11px] font-medium tracking-wider text-admin-ink/55 uppercase">
            Total Catatan
          </p>
          <p className="mt-1.5 text-2xl font-semibold text-admin-ink">
            {totalItems}
          </p>
          <p className="mt-0.5 text-xs text-admin-ink/55">
            {isSuperadmin ? 'Seluruh unit & sistem' : 'Unit yang ditugaskan'}
          </p>
        </div>

        <div className="rounded-2xl border border-admin-ink/12 bg-admin-surface p-4">
          <p className="text-[11px] font-medium tracking-wider text-admin-ink/55 uppercase">
            Tambah & Terima
          </p>
          <p className="mt-1.5 text-2xl font-semibold text-status-success-text">
            {positiveCount}
          </p>
          <p className="mt-0.5 text-xs text-admin-ink/55">
            Pada halaman aktif
          </p>
        </div>

        <div className="rounded-2xl border border-admin-ink/12 bg-admin-surface p-4">
          <p className="text-[11px] font-medium tracking-wider text-admin-ink/55 uppercase">
            Perubahan & Status
          </p>
          <p className="mt-1.5 text-2xl font-semibold text-status-warning-text">
            {modifyCount}
          </p>
          <p className="mt-0.5 text-xs text-admin-ink/55">
            Pada halaman aktif
          </p>
        </div>

        <div className="rounded-2xl border border-admin-ink/12 bg-admin-surface p-4">
          <p className="text-[11px] font-medium tracking-wider text-admin-ink/55 uppercase">
            Tolak & Hapus
          </p>
          <p className="mt-1.5 text-2xl font-semibold text-status-danger-text">
            {destructiveCount}
          </p>
          <p className="mt-0.5 text-xs text-admin-ink/55">
            Pada halaman aktif
          </p>
        </div>
      </div>

      <div className="rounded-2xl border border-admin-ink/12 bg-admin-surface p-3.5 sm:p-4">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <div className="sm:col-span-2 lg:col-span-1">
            <SearchInput
              value={search}
              onChange={(val) => {
                setPage(1);
                setSearch(val);
              }}
              placeholder="Cari aktivitas atau pelaku..."
            />
          </div>

          <FilterSelect
            ariaLabel="Filter modul aktivitas"
            value={modul}
            onChange={(val) => {
              setPage(1);
              setModul(val);
            }}
            options={MODUL_OPTIONS}
          />

          <FilterSelect
            ariaLabel="Filter jenis aksi"
            value={aksiFilter}
            onChange={(val) => {
              setPage(1);
              setAksiFilter(val);
            }}
            options={AKSI_OPTIONS}
          />

          <FilterSelect
            ariaLabel="Filter ekstrakurikuler"
            value={ekskulId}
            onChange={(val) => {
              setPage(1);
              setEkskulId(val);
            }}
            options={ekskulSelectOptions}
          />
        </div>
      </div>

      {errorMessage && (
        <div className="rounded-xl border border-status-danger-border bg-status-danger-bg px-4 py-3 text-xs font-medium text-status-danger-text">
          {errorMessage}
        </div>
      )}

      <div className="overflow-hidden rounded-2xl border border-admin-ink/12 bg-admin-surface">
        {loading ? (
          <div className="divide-y divide-admin-ink/10">
            {[1, 2, 3, 4].map((skeleton) => (
              <div
                key={skeleton}
                className="flex animate-pulse items-center justify-between gap-4 px-5 py-4"
              >
                <div className="flex items-start gap-3.5">
                  <div className="h-9 w-9 rounded-full bg-admin-ink/10" />
                  <div className="space-y-2">
                    <div className="h-4 w-48 rounded bg-admin-ink/10" />
                    <div className="h-4 w-80 max-w-full rounded bg-admin-ink/8" />
                  </div>
                </div>
                <div className="h-4 w-24 rounded bg-admin-ink/10" />
              </div>
            ))}
          </div>
        ) : logs.length === 0 ? (
          <div className="flex flex-col items-center justify-center px-6 py-14 text-center">
            <InformationCircleIcon className="h-8 w-8 text-admin-ink/35" />
            <p className="mt-2.5 text-sm font-medium text-admin-ink">
              Tidak ada log aktivitas ditemukan
            </p>
            <p className="mt-1 max-w-md text-xs text-admin-ink/55">
              {hasActiveFilter
                ? 'Coba ubah kata kunci pencarian atau reset filter yang sedang aktif.'
                : 'Aktivitas baru akan tercatat otomatis saat data pendaftaran, kegiatan, anggota, prestasi, atau pengaturan diubah.'}
            </p>
          </div>
        ) : (
          <ul className="divide-y divide-admin-ink/10">
            {logs.map((item) => {
              const badge = AKSI_BADGE_MAP[item.aksi] || {
                label: item.aksi,
                className: 'border-admin-ink/15 bg-admin-bg text-admin-ink',
              };

              return (
                <li
                  key={item.id}
                  className="flex flex-col justify-between gap-3 px-5 py-4 transition hover:bg-admin-bg/60 sm:flex-row sm:items-center"
                >
                  <div className="flex items-start gap-3.5">
                    <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-admin-ink/15 bg-admin-bg text-xs font-semibold text-admin-ink">
                      {item.pelaku.id ? (
                        getInitials(item.pelaku.nama)
                      ) : (
                        <UserCircleIcon className="h-5 w-5 text-admin-ink/60" />
                      )}
                    </div>

                    <div className="min-w-0 space-y-1">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="text-xs font-semibold text-admin-ink">
                          {item.pelaku.nama}
                        </span>
                        <span className="rounded border border-admin-ink/12 bg-admin-bg px-1.5 py-0.5 text-[10px] font-medium text-admin-ink/60">
                          {item.pelaku.role}
                        </span>

                        <span
                          className={`rounded-md border px-2 py-0.5 text-[10px] font-semibold tracking-wider uppercase ${badge.className}`}
                        >
                          {badge.label}
                        </span>

                        <span className="rounded-md border border-admin-ink/12 bg-admin-surface px-2 py-0.5 text-[10px] font-semibold tracking-wider text-admin-ink/75 uppercase">
                          {item.modul}
                        </span>

                        {item.ekstrakurikuler && (
                          <span className="rounded-md bg-admin-ink/7 px-2 py-0.5 text-[11px] font-medium text-admin-ink/80">
                            {item.ekstrakurikuler.nama}
                          </span>
                        )}
                      </div>

                      <p className="text-sm leading-relaxed text-admin-ink/90">
                        {item.deskripsi}
                      </p>
                    </div>
                  </div>

                  <div className="flex shrink-0 items-center justify-between gap-3 pl-12 sm:justify-end sm:pl-0">
                    <div className="text-left sm:text-right">
                      <div className="flex items-center gap-1 text-xs font-medium text-admin-ink/75 sm:justify-end">
                        <ClockIcon className="h-3.5 w-3.5 text-admin-ink/50" />
                        <span>{formatRelativeTime(item.created_at)}</span>
                      </div>
                      <p className="mt-0.5 text-[11px] text-admin-ink/45">
                        {new Date(item.created_at).toLocaleTimeString('id-ID', {
                          hour: '2-digit',
                          minute: '2-digit',
                        })}{' '}
                        WIB
                      </p>
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </div>

      {totalPages > 1 && (
        <div className="flex flex-col items-center justify-between gap-3 pt-1 sm:flex-row">
          <p className="text-xs text-admin-ink/60">
            Menampilkan halaman <strong className="text-admin-ink">{page}</strong>{' '}
            dari <strong className="text-admin-ink">{totalPages}</strong> (Total{' '}
            {totalItems} catatan)
          </p>

          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={page <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="rounded-xl border border-admin-ink/15 bg-admin-surface px-3.5 py-2 text-xs font-medium text-admin-ink transition hover:bg-admin-bg disabled:cursor-not-allowed disabled:opacity-40"
            >
              Sebelumnya
            </button>
            <button
              type="button"
              disabled={page >= totalPages}
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              className="rounded-xl border border-admin-ink/15 bg-admin-surface px-3.5 py-2 text-xs font-medium text-admin-ink transition hover:bg-admin-bg disabled:cursor-not-allowed disabled:opacity-40"
            >
              Berikutnya
            </button>
          </div>
        </div>
      )}
    </div>
  );
}