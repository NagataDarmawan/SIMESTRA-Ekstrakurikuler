'use client';

import React, { useMemo, useState } from 'react';
import { PlusIcon } from '@heroicons/react/24/outline';
import { useAuth } from '@/hooks/useAuth';
import { useKegiatan } from '@/hooks/useKegiatan';
import { KegiatanItem } from '@/types/kegiatan.types';
import Button from '@/components/ui/Button';
import SearchInput from '@/components/ui/SearchInput';
import FilterSelect, { SelectOption } from '@/components/ui/FilterSelect';
import ToastNotification from '@/components/ui/ToastNotification';
import KegiatanTable from '@/components/kegiatan/KegiatanTable';
import KegiatanFormModal from '@/components/kegiatan/KegiatanFormModal';

const STATUS_OPTIONS: SelectOption[] = [
  { label: 'Semua Status', value: '' },
  { label: 'Rencana', value: 'RENCANA' },
  { label: 'Berlangsung', value: 'BERLANGSUNG' },
  { label: 'Selesai', value: 'SELESAI' },
  { label: 'Dibatalkan', value: 'DIBATALKAN' },
];

export default function KegiatanPage() {
  const { user } = useAuth();
  const isSuperadmin = user?.role === 'SUPERADMIN';

  const {
    kegiatanList,
    ekskulOptions,
    loading,
    search,
    setSearch,
    statusFilter,
    setStatusFilter,
    ekskulFilter,
    setEkskulFilter,
    tanggalMulai,
    setTanggalMulai,
    tanggalSelesai,
    setTanggalSelesai,
    feedback,
    setFeedback,
    busyId,
    createKegiatan,
    updateKegiatan,
    changeStatusKegiatan,
    deleteKegiatan,
  } = useKegiatan();

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<KegiatanItem | null>(null);

  const ekskulSelectOptions: SelectOption[] = useMemo(
    () => [
      { label: 'Semua Ekstrakurikuler', value: '' },
      ...ekskulOptions.map((item) => ({
        label: item.nama,
        value: String(item.id),
      })),
    ],
    [ekskulOptions]
  );

  return (
    <div className="space-y-6">
      <ToastNotification
        toast={feedback}
        onClose={() => setFeedback(null)}
      />

      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-medium tracking-wider text-admin-ink/60 uppercase">
            Agenda & Pelaksanaan
          </p>
          <h1 className="mt-1 text-2xl font-semibold tracking-tight text-admin-ink">
            Kegiatan Ekstrakurikuler
          </h1>
          <p className="mt-1 text-sm text-admin-ink/60">
            Kelola jadwal latihan, perlombaan, dan status pelaksanaan kegiatan unit ekstrakurikuler.
          </p>
        </div>

        <Button
          type="button"
          onClick={() => {
            setEditingItem(null);
            setIsFormOpen(true);
          }}
          className="self-start sm:self-auto"
        >
          <PlusIcon className="h-4 w-4" />
          <span>Tambah Kegiatan</span>
        </Button>
      </div>

      <div className="flex flex-col gap-3 xl:flex-row xl:items-center">
        <SearchInput
          value={search}
          onChange={setSearch}
          placeholder="Cari nama kegiatan atau lokasi..."
        />
        <div className="flex flex-wrap items-center gap-2.5">
          {isSuperadmin && (
            <FilterSelect
              ariaLabel="Filter ekstrakurikuler"
              value={ekskulFilter}
              onChange={setEkskulFilter}
              options={ekskulSelectOptions}
            />
          )}
          <FilterSelect
            ariaLabel="Filter status kegiatan"
            value={statusFilter}
            onChange={setStatusFilter}
            options={STATUS_OPTIONS}
          />
          <input
            type="date"
            aria-label="Tanggal mulai"
            value={tanggalMulai}
            onChange={(e) => setTanggalMulai(e.target.value)}
            className="rounded-xl border border-admin-ink/15 bg-admin-surface px-3 py-2 text-xs text-admin-ink focus:border-admin-ink focus:outline-none"
          />
          <span className="text-xs text-admin-ink/45">s/d</span>
          <input
            type="date"
            aria-label="Tanggal selesai"
            value={tanggalSelesai}
            onChange={(e) => setTanggalSelesai(e.target.value)}
            className="rounded-xl border border-admin-ink/15 bg-admin-surface px-3 py-2 text-xs text-admin-ink focus:border-admin-ink focus:outline-none"
          />
        </div>
      </div>

      <KegiatanTable
        data={kegiatanList}
        loading={loading}
        busyId={busyId}
        onChangeStatus={changeStatusKegiatan}
        onOpenEdit={(item) => {
          setEditingItem(item);
          setIsFormOpen(true);
        }}
        onDelete={deleteKegiatan}
      />

      <KegiatanFormModal
        isOpen={isFormOpen}
        editingItem={editingItem}
        ekskulOptions={ekskulOptions}
        onClose={() => setIsFormOpen(false)}
        onCreate={createKegiatan}
        onUpdate={updateKegiatan}
      />
    </div>
  );
}