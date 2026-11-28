'use client';

import React from 'react';
import { UserGroupIcon } from '@heroicons/react/24/outline';

export interface AnggotaItem {
  id: number;
  nama: string;
  kelas: string;
  jenis_kelamin: 'L' | 'P' | string;
  status: string;
}

interface EkskulAnggotaSectionProps {
  anggota: AnggotaItem[];
}

const formatJenisKelamin = (jk?: string) =>
  jk === 'L' ? 'Laki-laki' : jk === 'P' ? 'Perempuan' : '-';

const getStatusBadgeClass = (status: string) =>
  status === 'AKTIF'
    ? 'bg-emerald-500/10 text-emerald-700'
    : 'bg-rose-500/10 text-rose-700';

export default function EkskulAnggotaSection({
  anggota = [],
}: EkskulAnggotaSectionProps) {
  return (
    <section className="rounded-2xl border border-public-ink/10 bg-public-surface p-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <UserGroupIcon className="h-5 w-5 text-public-accent" />
          <h2 className="text-lg font-bold text-public-ink">Daftar Anggota</h2>
        </div>
        <span className="rounded-lg bg-public-navy/8 px-3 py-1 text-xs font-semibold text-public-navy">
          Total {anggota.length} Anggota
        </span>
      </div>

      {anggota.length === 0 ? (
        <p className="mt-4 text-xs text-public-ink/55 sm:text-sm">
          Belum ada anggota aktif yang terdaftar pada ekstrakurikuler ini.
        </p>
      ) : (
        <div className="mt-5 overflow-x-auto rounded-xl border border-public-ink/10">
          <table className="w-full border-collapse text-left text-xs sm:text-sm">
            <thead>
              <tr className="border-b border-public-ink/10 bg-public-bg text-[11px] font-semibold tracking-wider text-public-ink/65 uppercase">
                <th className="w-12 px-4 py-3 text-center">No</th>
                <th className="px-4 py-3">Nama</th>
                <th className="px-4 py-3">Kelas</th>
                <th className="px-4 py-3">Jenis Kelamin</th>
                <th className="px-4 py-3">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-public-ink/10">
              {anggota.map((member, idx) => (
                <tr
                  key={member.id}
                  className="transition-colors hover:bg-public-bg/60"
                >
                  <td className="px-4 py-3 text-center text-public-ink/60 tabular-nums">
                    {idx + 1}
                  </td>
                  <td className="px-4 py-3 font-semibold text-public-ink">
                    {member.nama}
                  </td>
                  <td className="px-4 py-3 text-public-ink/75">
                    {member.kelas}
                  </td>
                  <td className="px-4 py-3 text-public-ink/75">
                    {formatJenisKelamin(member.jenis_kelamin)}
                  </td>
                  <td className="px-4 py-3">
                    <span
                      className={`inline-flex rounded-md px-2.5 py-0.5 text-[11px] font-semibold capitalize ${getStatusBadgeClass(
                        member.status
                      )}`}
                    >
                      {member.status.toLowerCase()}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}