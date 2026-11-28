'use client';

import React, { useMemo, useState } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { useAnggota } from '@/hooks/useAnggota';
import { AnggotaItem } from '@/types/anggota.types';
import SearchInput from '@/components/ui/SearchInput';
import FilterSelect, { SelectOption } from '@/components/ui/FilterSelect';
import ToastNotification from '@/components/ui/ToastNotification';
import AnggotaTable from '@/components/anggota/AnggotaTable';
import AnggotaEditModal from '@/components/anggota/AnggotaEditModal';
import AnggotaDetailModal from '@/components/anggota/AnggotaDetailModal';

const STATUS_OPTIONS: SelectOption[] = [
  { label: 'Semua Status', value: '' },
  { label: 'Aktif', value: 'AKTIF' },
  { label: 'Tidak Aktif', value: 'TIDAK_AKTIF' },
];

export default function AnggotaPage() {
  const { user } = useAuth();
  const isSuperadmin = user?.role === 'SUPERADMIN';

  const {
    anggotaList,
    ekskulOptions,
    loading,
    search,
    setSearch,
    statusFilter,
    setStatusFilter,
    ekskulFilter,
    setEkskulFilter,
    feedback,
    setFeedback,
    togglingId,
    updateDataAnggota,
    toggleStatusAnggota,
  } = useAnggota();

  const [editingItem, setEditingItem] = useState<AnggotaItem | null>(null);
  const [detailItem, setDetailItem] = useState<AnggotaItem | null>(null);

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

      <div>
        <p className="text-xs font-medium tracking-wider text-admin-ink/60 uppercase">
          Data Keanggotaan
        </p>
        <h1 className="mt-1 text-2xl font-semibold tracking-tight text-admin-ink">
          Anggota Ekstrakurikuler
        </h1>
        <p className="mt-1 text-sm text-admin-ink/60">
          Daftar siswa yang resmi tergabung dalam unit ekstrakurikuler beserta status keaktifannya.
        </p>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <SearchInput
          value={search}
          onChange={setSearch}
          placeholder="Cari nama anggota, NIS, atau kelas..."
        />
        <div className="flex flex-wrap gap-2.5 sm:flex-nowrap">
          {isSuperadmin && (
            <FilterSelect
              ariaLabel="Filter ekstrakurikuler"
              value={ekskulFilter}
              onChange={setEkskulFilter}
              options={ekskulSelectOptions}
            />
          )}
          <FilterSelect
            ariaLabel="Filter status keanggotaan"
            value={statusFilter}
            onChange={setStatusFilter}
            options={STATUS_OPTIONS}
          />
        </div>
      </div>

      <AnggotaTable
        data={anggotaList}
        loading={loading}
        togglingId={togglingId}
        onToggleStatus={toggleStatusAnggota}
        onOpenEdit={setEditingItem}
        onOpenDetail={setDetailItem}
      />

      <AnggotaEditModal
        item={editingItem}
        onClose={() => setEditingItem(null)}
        onUpdateData={updateDataAnggota}
      />

      <AnggotaDetailModal
        item={detailItem}
        onClose={() => setDetailItem(null)}
      />
    </div>
  );
}