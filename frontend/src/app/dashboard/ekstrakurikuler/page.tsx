'use client';

import React, { useState } from 'react';
import { PlusIcon } from '@heroicons/react/24/outline';
import { useAuth } from '@/hooks/useAuth';
import { useEkskul } from '@/hooks/useEkskul';
import { EkskulItem } from '@/types/ekskul.types';
import Button from '@/components/ui/Button';
import SearchInput from '@/components/ui/SearchInput';
import FilterSelect, { SelectOption } from '@/components/ui/FilterSelect';
import ToastNotification from '@/components/ui/ToastNotification';
import EkskulTable from '@/components/ekskul/EkskulTable';
import EkskulFormModal from '@/components/ekskul/EkskulFormModal';
import EkskulDetailModal from '@/components/ekskul/EkskulDetailModal';

const STATUS_FILTER_OPTIONS: SelectOption[] = [
  { label: 'Semua Status', value: '' },
  { label: 'Aktif', value: 'AKTIF' },
  { label: 'Tidak Aktif', value: 'TIDAK_AKTIF' },
];

export default function EkstrakurikulerPage() {
  const { user } = useAuth();
  const isSuperadmin = user?.role === 'SUPERADMIN';

  const {
    ekskulList,
    pengelolaOptions,
    loading,
    search,
    setSearch,
    statusFilter,
    setStatusFilter,
    feedback,
    setFeedback,
    togglingId,
    createEkskul,
    updateEkskul,
    toggleStatusEkskul,
  } = useEkskul(isSuperadmin);

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingEkskul, setEditingEkskul] = useState<EkskulItem | null>(null);
  const [detailEkskul, setDetailEkskul] = useState<EkskulItem | null>(null);

  return (
    <div className="space-y-6">
      <ToastNotification
        toast={feedback}
        onClose={() => setFeedback(null)}
      />

      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-medium tracking-wider text-admin-ink/60 uppercase">
            Master Data Kegiatan
          </p>
          <h1 className="mt-1 text-2xl font-semibold tracking-tight text-admin-ink">
            Ekstrakurikuler
          </h1>
          <p className="mt-1 text-sm text-admin-ink/60">
            {isSuperadmin
              ? 'Kelola daftar unit ekstrakurikuler, jadwal latihan, status aktif, dan pembina pengelola.'
              : 'Daftar unit ekstrakurikuler sekolah yang ditugaskan kepada akun Anda.'}
          </p>
        </div>

        {isSuperadmin && (
          <Button
            type="button"
            onClick={() => {
              setEditingEkskul(null);
              setIsFormOpen(true);
            }}
            className="self-start sm:self-auto"
          >
            <PlusIcon className="h-4 w-4" />
            <span>Tambah Ekstrakurikuler</span>
          </Button>
        )}
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <SearchInput
          value={search}
          onChange={setSearch}
          placeholder="Cari nama ekstrakurikuler, kategori, atau pembina..."
        />
        <FilterSelect
          ariaLabel="Filter status ekstrakurikuler"
          value={statusFilter}
          onChange={setStatusFilter}
          options={STATUS_FILTER_OPTIONS}
        />
      </div>

      <EkskulTable
        data={ekskulList}
        loading={loading}
        isSuperadmin={isSuperadmin}
        togglingId={togglingId}
        onToggleStatus={toggleStatusEkskul}
        onOpenEdit={(item) => {
          setEditingEkskul(item);
          setIsFormOpen(true);
        }}
        onOpenDetail={setDetailEkskul}
      />

      {isSuperadmin && (
        <EkskulFormModal
          isOpen={isFormOpen}
          editingEkskul={editingEkskul}
          pengelolaOptions={pengelolaOptions}
          onClose={() => setIsFormOpen(false)}
          onCreate={createEkskul}
          onUpdate={updateEkskul}
        />
      )}

      <EkskulDetailModal
        item={detailEkskul}
        onClose={() => setDetailEkskul(null)}
      />
    </div>
  );
}