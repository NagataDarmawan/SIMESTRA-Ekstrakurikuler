"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  Bars3Icon,
  ArrowTopRightOnSquareIcon,
  ClockIcon,
} from "@heroicons/react/24/outline";

interface TopbarProps {
  onOpenSidebar: () => void;
}

export default function Topbar({ onOpenSidebar }: TopbarProps) {
  const [now, setNow] = useState<Date | null>(null);

  useEffect(() => {
    setNow(new Date());
    const timer = setInterval(() => {
      setNow(new Date());
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  const formattedDate = now
    ? now.toLocaleDateString("id-ID", {
        weekday: "long",
        day: "numeric",
        month: "long",
        year: "numeric",
      })
    : "";

  const formattedTime = now
    ? now.toLocaleTimeString("id-ID", {
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
        hour12: false,
      })
    : "";

  return (
    <header className="sticky top-0 z-30 flex h-16 shrink-0 items-center justify-between border-b border-admin-ink/12 bg-admin-surface/90 px-4 backdrop-blur-xs sm:px-8">
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onOpenSidebar}
          aria-label="Buka menu navigasi"
          className="rounded-lg border border-admin-ink/15 p-2 text-admin-ink hover:bg-admin-bg lg:hidden"
        >
          <Bars3Icon className="h-5 w-5" />
        </button>

        {now ? (
          <div className="flex items-center gap-2 text-xs text-admin-ink/60">
            <ClockIcon className="h-4 w-4 shrink-0 text-admin-ink/45" />
            <span className="hidden font-medium text-admin-ink sm:inline">
              {formattedDate}
            </span>
            <span className="hidden text-admin-ink/25 sm:inline">•</span>
            <span className="font-sans font-medium text-admin-ink tabular-nums">
              {formattedTime} WIB
            </span>
          </div>
        ) : (
          <span className="text-xs text-admin-ink/45">Memuat waktu...</span>
        )}
      </div>

      <Link
        href="/"
        target="_blank"
        className="inline-flex items-center gap-1.5 rounded-lg border border-admin-ink/15 bg-admin-bg px-3 py-1.5 text-xs font-medium text-admin-ink transition hover:bg-admin-ink/5"
      >
        <span>Lihat Portal Publik</span>
        <ArrowTopRightOnSquareIcon className="h-3.5 w-3.5" />
      </Link>
    </header>
  );
}
