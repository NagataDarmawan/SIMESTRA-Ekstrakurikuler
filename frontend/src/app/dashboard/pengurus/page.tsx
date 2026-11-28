'use client';

import React, { useMemo, useState } from 'react';
import { PlusIcon, MagnifyingGlassIcon } from '@heroicons/react/24/outline';
import { useAuth } from '@/hooks/useAuth';
import { usePengurus } from '@/hooks/usePengurus';
import { PengurusItem } from '@/types/pengurus.types';
import Button from '@/components/ui/Button';
import FilterSelect, { SelectOption } from '@/components/ui/FilterSelect';
import ToastNotification from '@/components/ui/ToastNotification';
import PengurusTable from '@/components/pengurus/PengurusTable';
import PengurusFormModal from '@/components/pengurus/PengurusFormModal';

export default function PengurusPage() {
  const { user } = useAuth();
  const isSuperadmin = user?.role === 'SUPERADMIN';

  const {
    list,
    ekskulList,
    anggotaList,
    ekskulFilter,
    setEkskulFilter,
    search,
    setSearch,
    loading,
    deletingId,
    feedback,
    setFeedback,
    createPengurus,
    updatePengurus,
    deletePengurus,
  } = usePengurus();

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<PengurusItem | null>(null);

  const ekskulOptions: SelectOption[] = useMemo(
    () => [
      { label: 'Semua Ekstrakurikuler', value: '' },
      ...ekskulList.map((e) => ({ label: e.nama, value: String(e.id) })),
    ],
    [ekskulList]
  );

  return (
    <div className="space-y-6">
      <ToastNotification toast={feedback} onClose={() => setFeedback(null)} />

      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-medium tracking-wider text-admin-ink/60 uppercase">
            Struktur Kepengurusan
          </p>
          <h1 className="mt-1 text-2xl font-semibold tracking-tight text-admin-ink">
            Susunan Organisasi
          </h1>
          <p className="mt-1 text-sm text-admin-ink/60">
            Kelola ketua, wakil ketua, sekretaris, bendahara, dan koordinator tiap ekstrakurikuler.
          </p>
        </div>

        <Button
          type="button"
          onClick={() => {
            setEditingItem(null);
            setIsModalOpen(true);
          }}
        >
          <PlusIcon className="h-4 w-4" />
          <span>Tambah Pengurus</span>
        </Button>
      </div>

      <div className="flex flex-wrap items-center gap-2.5">
        <div className="relative w-full sm:w-64">
          <MagnifyingGlassIcon className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-admin-ink/45" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Cari jabatan atau nama siswa..."
            className="w-full rounded-xl border border-admin-ink/15 bg-admin-surface py-2 pr-3 pl-9 text-xs text-admin-ink placeholder-admin-ink/45 focus:border-admin-ink focus:outline-none"
          />
        </div>

        {isSuperadmin && (
          <FilterSelect
            ariaLabel="Filter ekstrakurikuler"
            value={ekskulFilter}
            onChange={setEkskulFilter}
            options={ekskulOptions}
          />
        )}
      </div>

      <PengurusTable
        data={list}
        loading={loading}
        deletingId={deletingId}
        onEdit={(item) => {
          setEditingItem(item);
          setIsModalOpen(true);
        }}
        onDelete={deletePengurus}
      />

     <PengurusFormModal
        isOpen={isModalOpen}
        editingItem={editingItem}
        existingPengurus={list}
        ekskulList={ekskulList}
        anggotaList={anggotaList}
        defaultEkskulId={ekskulFilter}
        onClose={() => setIsModalOpen(false)}
        onCreate={createPengurus}
        onUpdate={updatePengurus}
      />
    </div>
  );
}