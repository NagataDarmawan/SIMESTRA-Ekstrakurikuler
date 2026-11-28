'use client';

import React from 'react';
import { UserGroupIcon } from '@heroicons/react/24/outline';

export interface PengurusItem {
  id: number;
  jabatan: string;
  urutan: number;
  periode?: string | null;
  nama: string;
  kelas: string;
}

interface NodeMember {
  id?: number;
  nama: string;
  subInfo: string;
}

interface GroupedJabatanNode {
  key: string;
  jabatan: string;
  members: NodeMember[];
}

interface SusunanOrganisasiSectionProps {
  guruPembina?: string | null;
  pengurus: PengurusItem[];
}

const normalizeJabatan = (jabatan: string) =>
  jabatan.replace(/\s+\d+$/, '').trim();

const toNodeMembers = (items: PengurusItem[]): NodeMember[] =>
  items.map((m) => ({
    id: m.id,
    nama: m.nama,
    subInfo: `Kelas ${m.kelas}`,
  }));

function groupByJabatan(items: PengurusItem[]): GroupedJabatanNode[] {
  const map = new Map<string, GroupedJabatanNode>();

  items.forEach((item) => {
    const label = normalizeJabatan(item.jabatan);
    const key = label.toLowerCase();

    if (!map.has(key)) {
      map.set(key, { key, jabatan: label, members: [] });
    }
    map.get(key)!.members.push({
      id: item.id,
      nama: item.nama,
      subInfo: `Kelas ${item.kelas}`,
    });
  });

  return Array.from(map.values());
}

function OrgNodeCard({
  jabatan,
  members,
  variant = 'default',
}: {
  jabatan: string;
  members: NodeMember[];
  variant?: 'pembina' | 'ketua' | 'default';
}) {
  const isPembina = variant === 'pembina';

  return (
    <div
      className={`relative z-10 w-52 rounded-xl border px-4 py-3 text-center shadow-xs transition duration-200 hover:-translate-y-0.5 sm:w-56 ${
        isPembina
          ? 'border-public-navy bg-public-navy text-white'
          : variant === 'ketua'
            ? 'border-public-accent bg-public-surface ring-1 ring-public-accent/30'
            : 'border-public-ink/15 bg-public-bg'
      }`}
    >
      <p
        className={`text-[11px] font-bold tracking-wider uppercase ${
          variant === 'default' ? 'text-public-navy' : 'text-public-accent'
        }`}
      >
        {jabatan}
      </p>

      <div
        className={`mt-1.5 space-y-1.5 ${
          members.length > 1 ? 'divide-y divide-public-ink/10' : ''
        }`}
      >
        {members.map((m, idx) => (
          <div key={m.id ?? idx} className={idx > 0 ? 'pt-1.5' : ''}>
            <p
              className={`truncate text-xs font-bold sm:text-sm ${
                isPembina ? 'text-white' : 'text-public-ink'
              }`}
              title={m.nama}
            >
              {members.length > 1 ? `${idx + 1}. ` : ''}
              {m.nama}
            </p>
            <p
              className={`text-[11px] ${
                isPembina ? 'text-white/70' : 'text-public-ink/60'
              }`}
            >
              {m.subInfo}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}

function HorizontalConnector({
  position,
  index,
  total,
}: {
  position: 'top' | 'bottom';
  index: number;
  total: number;
}) {
  if (total <= 1) return null;

  const spanClass =
    index === 0
      ? 'right-0 left-1/2'
      : index === total - 1
        ? 'right-1/2 left-0'
        : 'inset-x-0';

  return (
    <div
      aria-hidden="true"
      className={`absolute ${position === 'top' ? 'top-0' : 'bottom-0'} h-0.5 bg-public-ink/25 ${spanClass}`}
    />
  );
}

function OrgBranchRow({
  nodes,
  hasNextLevel = false,
}: {
  nodes: GroupedJabatanNode[];
  hasNextLevel?: boolean;
}) {
  if (nodes.length === 0) return null;

  return (
    <div className="flex flex-col items-center">
      <div className="flex items-stretch justify-center">
        {nodes.map((node, idx) => (
          <div
            key={node.key}
            className="relative flex flex-col items-center px-2.5 sm:px-4"
          >
            <HorizontalConnector
              position="top"
              index={idx}
              total={nodes.length}
            />
            <div className="h-7 w-0.5 shrink-0 bg-public-ink/25" />

            <OrgNodeCard jabatan={node.jabatan} members={node.members} />

            {hasNextLevel && (
              <>
                <div className="min-h-6 w-0.5 flex-1 bg-public-ink/25" />
                <HorizontalConnector
                  position="bottom"
                  index={idx}
                  total={nodes.length}
                />
              </>
            )}
          </div>
        ))}
      </div>

      {hasNextLevel && <div className="h-6 w-0.5 bg-public-ink/25" />}
    </div>
  );
}

export default function SusunanOrganisasiSection({
  guruPembina,
  pengurus = [],
}: SusunanOrganisasiSectionProps) {
  const sorted = [...pengurus].sort(
    (a, b) => a.urutan - b.urutan || a.id - b.id
  );

  const ketua = sorted[0] || null;
  const hasWakil =
    sorted.length > 1 && sorted[1].jabatan.toLowerCase().includes('wakil');
  const wakil = hasWakil ? sorted[1] : null;
  const sisaPengurus = sorted.slice(hasWakil ? 2 : 1);

  const sekBenNodes: GroupedJabatanNode[] = ['Sekretaris', 'Bendahara']
    .map((label) => {
      const matched = sisaPengurus.filter((p) =>
        p.jabatan.toLowerCase().includes(label.toLowerCase())
      );
      return matched.length > 0
        ? {
            key: label.toLowerCase(),
            jabatan: label,
            members: toNodeMembers(matched),
          }
        : null;
    })
    .filter((node): node is GroupedJabatanNode => node !== null);

  const divisiItems = sisaPengurus.filter((p) => {
    const jab = p.jabatan.toLowerCase();
    return !jab.includes('sekretaris') && !jab.includes('bendahara');
  });

  const groupedDivisi = groupByJabatan(divisiItems);
  const barisDivisi: GroupedJabatanNode[][] = [];
  for (let i = 0; i < groupedDivisi.length; i += 4) {
    barisDivisi.push(groupedDivisi.slice(i, i + 4));
  }

  const periodeAktif = sorted.find((p) => p.periode)?.periode;
  const hasLowerLevels = sekBenNodes.length > 0 || barisDivisi.length > 0;

  return (
    <section className="rounded-2xl border border-public-ink/10 bg-public-surface p-6 sm:p-8">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <UserGroupIcon className="h-5 w-5 text-public-accent" />
          <h2 className="text-lg font-bold text-public-ink">
            Struktur Organisasi
          </h2>
        </div>

        {periodeAktif && (
          <span className="rounded-lg bg-public-navy/8 px-3 py-1 text-xs font-semibold text-public-navy">
            Periode {periodeAktif}
          </span>
        )}
      </div>

      {!guruPembina && sorted.length === 0 ? (
        <p className="mt-4 text-xs text-public-ink/55 sm:text-sm">
          Susunan pengurus untuk ekstrakurikuler ini belum dipublikasikan.
        </p>
      ) : (
        <div className="mt-8 overflow-x-auto pb-4">
          <div className="mx-auto flex min-w-max flex-col items-center px-4">
            {guruPembina && (
              <div className="flex flex-col items-center">
                <OrgNodeCard
                  variant="pembina"
                  jabatan="Pembina Ekstrakurikuler"
                  members={[
                    {
                      nama: guruPembina,
                      subInfo: 'Penanggung Jawab & Pembimbing',
                    },
                  ]}
                />
                {sorted.length > 0 && (
                  <div className="h-8 w-0.5 bg-public-ink/25" />
                )}
              </div>
            )}

            {ketua && (
              <div className="flex flex-col items-center">
                <OrgNodeCard
                  variant="ketua"
                  jabatan={ketua.jabatan}
                  members={toNodeMembers([ketua])}
                />
                {(wakil || hasLowerLevels) && (
                  <div className="h-8 w-0.5 bg-public-ink/25" />
                )}
              </div>
            )}

            {wakil && (
              <div className="flex flex-col items-center">
                <OrgNodeCard
                  jabatan={wakil.jabatan}
                  members={toNodeMembers([wakil])}
                />
                {hasLowerLevels && (
                  <div className="h-8 w-0.5 bg-public-ink/25" />
                )}
              </div>
            )}

            <OrgBranchRow
              nodes={sekBenNodes}
              hasNextLevel={barisDivisi.length > 0}
            />

            {barisDivisi.map((kelompok, idx) => (
              <OrgBranchRow
                key={idx}
                nodes={kelompok}
                hasNextLevel={idx < barisDivisi.length - 1}
              />
            ))}
          </div>
        </div>
      )}
    </section>
  );
}