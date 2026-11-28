'use client';

import React, { useMemo, useState } from 'react';
import { PlusIcon } from '@heroicons/react/24/outline';
import { useAuth } from '@/hooks/useAuth';
import { usePendaftaran } from '@/hooks/usePendaftaran';
import { PendaftaranItem } from '@/types/pendaftaran.types';
import Button from '@/components/ui/Button';
import SearchInput from '@/components/ui/SearchInput';
import FilterSelect, { SelectOption } from '@/components/ui/FilterSelect';
import ToastNotification from '@/components/ui/ToastNotification';
import PendaftaranTable from '@/components/pendaftaran/PendaftaranTable';
import PendaftaranFormModal from '@/components/pendaftaran/PendaftaranFormModal';
import PendaftaranDetailModal from '@/components/pendaftaran/PendaftaranDetailModal';

const STATUS_OPTIONS: SelectOption[] = [
  { label: 'Semua Status', value: '' },
  { label: 'Menunggu', value: 'MENUNGGU' },
  { label: 'Diterima', value: 'DITERIMA' },
  { label: 'Ditolak', value: 'DITOLAK' },
];

const SUMBER_OPTIONS: SelectOption[] = [
  { label: 'Semua Sumber', value: '' },
  { label: 'Online', value: 'ONLINE' },
  { label: 'Manual', value: 'MANUAL' },
];

export default function PendaftaranPage() {
  const { user } = useAuth();
  const isSuperadmin = user?.role === 'SUPERADMIN';

  const {
    pendaftaranList,
    ekskulOptions,
    loading,
    search,
    setSearch,
    statusFilter,
    setStatusFilter,
    sumberFilter,
    setSumberFilter,
    ekskulFilter,
    setEkskulFilter,
    feedback,
    setFeedback,
    processingId,
    daftarManual,
    updateDataPendaftaran,
    verifikasiPendaftaran,
  } = usePendaftaran();

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<PendaftaranItem | null>(null);
  const [detailItem, setDetailItem] = useState<PendaftaranItem | null>(null);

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
            Rekrutmen Anggota
          </p>
          <h1 className="mt-1 text-2xl font-semibold tracking-tight text-admin-ink">
            Pendaftaran Siswa
          </h1>
          <p className="mt-1 text-sm text-admin-ink/60">
            Verifikasi calon anggota yang mendaftar secara online maupun input pendaftaran manual.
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
          <span>Pendaftaran Manual</span>
        </Button>
      </div>

      <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
        <SearchInput
          value={search}
          onChange={setSearch}
          placeholder="Cari nama siswa, NIS, atau kelas..."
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
            ariaLabel="Filter status pendaftaran"
            value={statusFilter}
            onChange={setStatusFilter}
            options={STATUS_OPTIONS}
          />
          <FilterSelect
            ariaLabel="Filter sumber pendaftaran"
            value={sumberFilter}
            onChange={setSumberFilter}
            options={SUMBER_OPTIONS}
          />
        </div>
      </div>

      <PendaftaranTable
        data={pendaftaranList}
        loading={loading}
        processingId={processingId}
        onVerifikasi={verifikasiPendaftaran}
        onOpenEdit={(item) => {
          setEditingItem(item);
          setIsFormOpen(true);
        }}
        onOpenDetail={setDetailItem}
      />

      <PendaftaranFormModal
        isOpen={isFormOpen}
        editingItem={editingItem}
        ekskulOptions={ekskulOptions}
        onClose={() => setIsFormOpen(false)}
        onCreateManual={daftarManual}
        onUpdateData={updateDataPendaftaran}
      />

      <PendaftaranDetailModal
        item={detailItem}
        processingId={processingId}
        onClose={() => setDetailItem(null)}
        onVerifikasi={verifikasiPendaftaran}
      />
    </div>
  );
}