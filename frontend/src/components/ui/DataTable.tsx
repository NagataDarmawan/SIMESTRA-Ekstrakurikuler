'use client';

import React from 'react';
import Card from './Card';

export interface TableColumn<T> {
  key: string;
  header: string;
  align?: 'left' | 'right' | 'center';
  nowrap?: boolean;
  render: (item: T) => React.ReactNode;
}

interface DataTableProps<T> {
  columns: TableColumn<T>[];
  data: T[];
  keyExtractor: (item: T) => string | number;
  loading?: boolean;
  loadingText?: string;
  emptyText?: string;
}

const ALIGN_CLASS: Record<'left' | 'right' | 'center', string> = {
  left: 'text-left',
  right: 'text-right',
  center: 'text-center',
};

export default function DataTable<T>({
  columns,
  data,
  keyExtractor,
  loading = false,
  loadingText = 'Memuat data...',
  emptyText = 'Tidak ada data ditemukan.',
}: DataTableProps<T>) {
  return (
    <Card noPadding className="overflow-hidden">
      <div className="overflow-x-auto">
        {loading ? (
          <p className="px-4 py-10 text-center text-sm text-admin-ink/60 sm:px-6">
            {loadingText}
          </p>
        ) : data.length === 0 ? (
          <p className="px-4 py-10 text-center text-sm text-admin-ink/60 sm:px-6">
            {emptyText}
          </p>
        ) : (
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-admin-ink bg-admin-ink text-xs font-medium text-admin-surface uppercase">
                {columns.map((col) => (
                  <th
                    key={col.key}
                    className={`whitespace-nowrap px-4 py-3.5 sm:px-6 ${
                      ALIGN_CLASS[col.align ?? 'left']
                    }`}
                  >
                    {col.header}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-admin-ink/10">
              {data.map((item) => (
                <tr
                  key={keyExtractor(item)}
                  className="transition hover:bg-admin-bg/50"
                >
                  {columns.map((col) => (
                    <td
                      key={col.key}
                      className={`px-4 py-3.5 sm:px-6 sm:py-4 ${
                        col.nowrap !== false ? 'whitespace-nowrap' : ''
                      } ${ALIGN_CLASS[col.align ?? 'left']}`}
                    >
                      {col.render(item)}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </Card>
  );
}