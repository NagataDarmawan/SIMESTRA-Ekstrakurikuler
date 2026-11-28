'use client';

import React, { useEffect, useState } from 'react';
import { XMarkIcon, EyeIcon, EyeSlashIcon } from '@heroicons/react/24/outline';
import Button from '@/components/ui/Button';
import { ApiClientError } from '@/services/apiClient';
import { PengelolaItem, ResetPasswordPayload } from '@/types/pengelola.types';

interface ResetPasswordModalProps {
  targetUser: PengelolaItem | null;
  onClose: () => void;
  onReset: (item: PengelolaItem, payload: ResetPasswordPayload) => Promise<void>;
}

export default function ResetPasswordModal({
  targetUser,
  onClose,
  onReset,
}: ResetPasswordModalProps) {
  const [newPassword, setNewPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!targetUser) return;
    setNewPassword('');
    setShowPassword(false);
    setErrorMessage('');
  }, [targetUser]);

  if (!targetUser) return null;

  const handleReset = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');
    setSubmitting(true);

    try {
      await onReset(targetUser, { password: newPassword });
      onClose();
    } catch (err: unknown) {
      setErrorMessage(
        err instanceof ApiClientError
          ? err.message
          : 'Gagal mereset password pengelola.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="bg-admin-ink/40 fixed inset-0 z-50 flex items-center justify-center p-4 backdrop-blur-xs">
      <div className="w-full max-w-md rounded-2xl border border-admin-ink/12 bg-admin-surface p-6 shadow-lg">
        <div className="flex items-center justify-between border-b border-admin-ink/12 pb-4">
          <div>
            <h2 className="text-base font-semibold text-admin-ink">
              Reset Password Akun
            </h2>
            <p className="mt-0.5 text-xs text-admin-ink/60">
              Akun:{' '}
              <span className="font-medium text-admin-ink">{targetUser.email}</span>
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-admin-ink/60 hover:bg-admin-bg hover:text-admin-ink"
          >
            <XMarkIcon className="h-5 w-5" />
          </button>
        </div>

        {errorMessage && (
          <div className="mt-4 rounded-xl border border-status-danger-border bg-status-danger-bg px-4 py-3 text-xs text-status-danger-text">
            {errorMessage}
          </div>
        )}

        <form onSubmit={handleReset} className="mt-4 space-y-4">
          <div>
            <label className="block text-xs font-medium tracking-wide text-admin-ink uppercase">
              Password Baru
            </label>
            <div className="relative mt-1.5">
              <input
                type={showPassword ? 'text' : 'password'}
                required
                placeholder="Masukkan password baru"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                className="w-full rounded-xl border border-admin-ink/15 bg-admin-bg px-3.5 py-2.5 pr-10 text-sm text-admin-ink placeholder-admin-ink/40 focus:border-admin-ink focus:bg-admin-surface focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                className="absolute inset-y-0 right-3 flex items-center text-admin-ink/60 hover:text-admin-ink"
              >
                {showPassword ? (
                  <EyeSlashIcon className="h-4 w-4" />
                ) : (
                  <EyeIcon className="h-4 w-4" />
                )}
              </button>
            </div>
          </div>

          <div className="flex items-center justify-end gap-2.5 border-t border-admin-ink/12 pt-4">
            <Button type="button" variant="ghost" onClick={onClose}>
              Batal
            </Button>
            <Button
              type="submit"
              isLoading={submitting}
              loadingText="Menyimpan..."
            >
              Simpan Password Baru
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}