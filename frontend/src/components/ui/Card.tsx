import React from 'react';

interface CardProps {
  children: React.ReactNode;
  className?: string;
  noPadding?: boolean;
}

export default function Card({
  children,
  className = '',
  noPadding = false,
}: CardProps) {
  return (
    <div
      className={`rounded-2xl border border-admin-ink/12 bg-admin-surface ${
        noPadding ? '' : 'p-5'
      } ${className}`}
    >
      {children}
    </div>
  );
}