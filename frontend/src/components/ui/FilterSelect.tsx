'use client';

import React from 'react';

export interface SelectOption {
  label: string;
  value: string;
}

interface FilterSelectProps {
  value: string;
  onChange: (value: string) => void;
  options: SelectOption[];
  className?: string;
  ariaLabel?: string;
}

export default function FilterSelect({
  value,
  onChange,
  options,
  className = '',
  ariaLabel = 'Filter data',
}: FilterSelectProps) {
  return (
    <select
      aria-label={ariaLabel}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className={`rounded-xl border border-admin-ink/15 bg-admin-surface px-3.5 py-2.5 text-sm text-admin-ink transition focus:border-admin-ink focus:outline-none ${className}`}
    >
      {options.map((opt) => (
        <option key={opt.value} value={opt.value}>
          {opt.label}
        </option>
      ))}
    </select>
  );
}