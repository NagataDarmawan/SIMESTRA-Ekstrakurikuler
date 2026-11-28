'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { EyeIcon, EyeSlashIcon } from '@heroicons/react/24/outline';
import { authService } from '@/services/auth.service';
import { ApiClientError } from '@/services/apiClient';
import { LoginPayload } from '@/types/auth.types';

export default function LoginForm() {
  const router = useRouter();
  const [form, setForm] = useState<LoginPayload>({ email: '', password: '' });
  const [showPassword, setShowPassword] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string>('');
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    if (fieldErrors[name]) {
      setFieldErrors((prev) => ({ ...prev, [name]: '' }));
    }
    if (errorMessage) setErrorMessage('');
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setErrorMessage('');
    setFieldErrors({});
    setIsSubmitting(true);

    try {
      await authService.login(form);
      router.push('/dashboard');
      router.refresh();
    } catch (err: unknown) {
      if (err instanceof ApiClientError) {
        setErrorMessage(err.message);
        if (err.errors.length > 0) {
          const mapped: Record<string, string> = {};
          err.errors.forEach((item) => {
            mapped[item.field] = item.message;
          });
          setFieldErrors(mapped);
        }
      } else {
        setErrorMessage('Gagal login. Periksa kembali koneksi atau kredensial Anda.');
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="w-full max-w-sm">
      <div className="mb-8">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-xs font-medium tracking-wider text-admin-ink/60 uppercase transition hover:text-admin-ink"
        >
          <span>←</span>
          <span>Kembali ke Beranda</span>
        </Link>

        <div className="mt-6 flex items-center gap-2.5">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-admin-ink text-xs font-bold tracking-tighter text-admin-bg">
            SM
          </span>
          <span className="text-sm font-semibold tracking-widest text-admin-ink uppercase">
            SIMESTRA
          </span>
        </div>

        <h1 className="mt-6 text-2xl font-semibold tracking-tight text-admin-ink">
          Masuk ke Portal Pengelola
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-admin-ink/60">
          Gunakan akun Superadmin atau Pengelola ekstrakurikuler untuk melanjutkan.
        </p>
      </div>

      {errorMessage && (
        <div
          role="alert"
          className="mb-6 rounded-xl border border-status-danger-border bg-status-danger-bg px-4 py-3 text-xs leading-relaxed text-status-danger-text"
        >
          {errorMessage}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-5" noValidate>
        <div>
          <label
            htmlFor="email"
            className="block text-xs font-medium tracking-wide text-admin-ink uppercase"
          >
            Email Akun
          </label>
          <input
            id="email"
            name="email"
            type="email"
            autoComplete="email"
            required
            placeholder="admin@simestra.sch.id"
            value={form.email}
            onChange={handleChange}
            className="mt-2 w-full rounded-xl border border-admin-ink/15 bg-admin-bg px-4 py-3 text-sm text-admin-ink placeholder-admin-ink/40 transition focus:border-admin-ink focus:bg-admin-surface focus:outline-none"
          />
          {fieldErrors.email && (
            <p className="mt-1.5 text-xs text-status-danger-text">{fieldErrors.email}</p>
          )}
        </div>

        <div>
          <label
            htmlFor="password"
            className="block text-xs font-medium tracking-wide text-admin-ink uppercase"
          >
            Password
          </label>
          <div className="relative mt-2">
            <input
              id="password"
              name="password"
              type={showPassword ? 'text' : 'password'}
              autoComplete="current-password"
              required
              placeholder="Masukkan password"
              value={form.password}
              onChange={handleChange}
              className="w-full rounded-xl border border-admin-ink/15 bg-admin-bg px-4 py-3 pr-11 text-sm text-admin-ink placeholder-admin-ink/40 transition focus:border-admin-ink focus:bg-admin-surface focus:outline-none"
            />
            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              aria-label={showPassword ? 'Sembunyikan password' : 'Lihat password'}
              className="absolute inset-y-0 right-3.5 flex items-center text-admin-ink/60 transition hover:text-admin-ink"
            >
              {showPassword ? (
                <EyeSlashIcon className="h-4 w-4" />
              ) : (
                <EyeIcon className="h-4 w-4" />
              )}
            </button>
          </div>
          {fieldErrors.password && (
            <p className="mt-1.5 text-xs text-status-danger-text">{fieldErrors.password}</p>
          )}
        </div>

        <button
          type="submit"
          disabled={isSubmitting}
          className="mt-2 w-full rounded-xl bg-admin-ink px-4 py-3 text-sm font-medium text-admin-bg transition hover:bg-admin-ink/90 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {isSubmitting ? 'Memverifikasi...' : 'Masuk ke Dashboard'}
        </button>
      </form>

      <p className="mt-10 text-xs text-admin-ink/40">
        Sistem Informasi Manajemen Ekstrakurikuler Sekolah
      </p>
    </div>
  );
}