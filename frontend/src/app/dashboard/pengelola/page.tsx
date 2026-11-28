'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { PlusIcon } from '@heroicons/react/24/outline';
import { useAuth } from '@/hooks/useAuth';
import { usePengelola } from '@/hooks/usePengelola';
import { PengelolaItem } from '@/types/pengelola.types';
import Button from '@/components/ui/Button';
import SearchInput from '@/components/ui/SearchInput';
import FilterSelect, { SelectOption } from '@/components/ui/FilterSelect';
import ToastNotification from '@/components/ui/ToastNotification';
import PengelolaTable from '@/components/pengelola/PengelolaTable';
import PengelolaFormModal from '@/components/pengelola/PengelolaFormModal';
import ResetPasswordModal from '@/components/pengelola/ResetPasswordModal';

const STATUS_FILTER_OPTIONS: SelectOption[] = [
  { label: 'Semua Status', value: '' },
  { label: 'Aktif', value: 'true' },
  { label: 'Nonaktif', value: 'false' },
];

export default function PengelolaPage() {
  const router = useRouter();
  const { user } = useAuth();
  const isSuperadmin = user?.role === 'SUPERADMIN';

  const {
    pengelolaList,
    ekskulOptions,
    loading,
    search,
    setSearch,
    statusFilter,
    setStatusFilter,
    feedback,
    setFeedback,
    togglingId,
    createPengelola,
    updatePengelola,
    resetPasswordPengelola,
    toggleStatusPengelola,
  } = usePengelola(isSuperadmin);

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<PengelolaItem | null>(null);
  const [resetTarget, setResetTarget] = useState<PengelolaItem | null>(null);

  useEffect(() => {
    if (user && !isSuperadmin) {
      router.replace('/dashboard');
    }
  }, [user, isSuperadmin, router]);

  if (!isSuperadmin) return null;

  return (
    <div className="space-y-6">
      <ToastNotification
        toast={feedback}
        onClose={() => setFeedback(null)}
      />

      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-medium tracking-wider text-admin-ink/60 uppercase">
            Manajemen Akses
          </p>
          <h1 className="mt-1 text-2xl font-semibold tracking-tight text-admin-ink">
            Akun Pengelola
          </h1>
          <p className="mt-1 text-sm text-admin-ink/60">
            Kelola akun pembina ekstrakurikuler, penugasan unit, dan status akses login.
          </p>
        </div>

        <Button
          type="button"
          onClick={() => {
            setEditingUser(null);
            setIsFormOpen(true);
          }}
          className="self-start sm:self-auto"
        >
          <PlusIcon className="h-4 w-4" />
          <span>Tambah Pengelola</span>
        </Button>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <SearchInput
          value={search}
          onChange={setSearch}
          placeholder="Cari nama atau email pengelola..."
        />
        <FilterSelect
          ariaLabel="Filter status akun"
          value={statusFilter}
          onChange={setStatusFilter}
          options={STATUS_FILTER_OPTIONS}
        />
      </div>

      <PengelolaTable
        data={pengelolaList}
        loading={loading}
        togglingId={togglingId}
        onToggleStatus={toggleStatusPengelola}
        onOpenEdit={(item) => {
          setEditingUser(item);
          setIsFormOpen(true);
        }}
        onOpenResetPassword={setResetTarget}
      />

      <PengelolaFormModal
        isOpen={isFormOpen}
        editingUser={editingUser}
        ekskulOptions={ekskulOptions}
        onClose={() => setIsFormOpen(false)}
        onCreate={createPengelola}
        onUpdate={updatePengelola}
      />

      <ResetPasswordModal
        targetUser={resetTarget}
        onClose={() => setResetTarget(null)}
        onReset={resetPasswordPengelola}
      />
    </div>
  );
}