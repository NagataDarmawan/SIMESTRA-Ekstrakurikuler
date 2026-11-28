'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Bars3Icon, XMarkIcon } from '@heroicons/react/24/outline';

const NAV_LINKS = [
  { href: '/', label: 'Beranda' },
  { href: '/ekstrakurikuler', label: 'Ekstrakurikuler' },
  { href: '/prestasi', label: 'Prestasi' },
  { href: '/kegiatan', label: 'Galeri Kegiatan' },
];

export default function PublicNavbar() {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);

  const isTransparent = !isScrolled && !mobileOpen;

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 24);
    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  const isLinkActive = (href: string) =>
    href === '/' ? pathname === '/' : pathname.startsWith(href);

  return (
    <header
      className={`fixed top-0 z-40 w-full transition-all duration-300 ${
        isTransparent
          ? 'border-b border-transparent bg-transparent text-white'
          : 'border-b border-public-ink/10 bg-public-bg/95 text-public-ink shadow-xs backdrop-blur-md'
      }`}
    >
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
        <Link href="/" className="flex items-center gap-2.5">
          <span
            className={`flex h-9 w-9 items-center justify-center rounded-xl text-xs font-bold tracking-wider transition-colors ${
              isTransparent
                ? 'bg-white text-public-navy'
                : 'bg-public-accent text-public-surface'
            }`}
          >
            SM
          </span>
          <div>
            <p className="text-sm font-bold tracking-widest uppercase">
              SIMESTRA
            </p>
            <p
              className={`text-[10px] transition-colors ${
                isTransparent ? 'text-white/75' : 'text-public-ink/55'
              }`}
            >
              Portal Ekstrakurikuler Sekolah
            </p>
          </div>
        </Link>

        {/* Navigasi Desktop */}
        <nav className="hidden items-center gap-6 md:flex">
          {NAV_LINKS.map(({ href, label }) => {
            const active = isLinkActive(href);
            return (
              <Link
                key={href}
                href={href}
                className={`text-sm transition ${
                  active
                    ? 'font-semibold text-public-accent'
                    : isTransparent
                      ? 'font-medium text-white/80 hover:text-white'
                      : 'font-medium text-public-ink/75 hover:text-public-ink'
                }`}
              >
                {label}
              </Link>
            );
          })}
        </nav>

        <div className="hidden items-center gap-2.5 md:flex">
          <Link
            href="/login"
            className={`rounded-xl border px-3.5 py-2 text-xs font-semibold transition ${
              isTransparent
                ? 'border-white/30 bg-white/10 text-white hover:bg-white/20'
                : 'border-public-ink/15 text-public-ink hover:bg-public-ink/5'
            }`}
          >
            Masuk Pengelola
          </Link>
          <Link
            href="/daftar"
            className="rounded-xl bg-public-accent px-4 py-2 text-xs font-semibold text-white transition hover:opacity-90"
          >
            Daftar Ekskul
          </Link>
        </div>

        {/* Tombol Mobile */}
        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-label="Menu navigasi"
          className={`rounded-xl p-2 transition md:hidden ${
            isTransparent
              ? 'text-white hover:bg-white/15'
              : 'text-public-ink/75 hover:bg-public-ink/5'
          }`}
        >
          {mobileOpen ? (
            <XMarkIcon className="h-6 w-6" />
          ) : (
            <Bars3Icon className="h-6 w-6" />
          )}
        </button>
      </div>

      {/* Menu Mobile */}
      {mobileOpen && (
        <div className="space-y-1.5 border-t border-public-ink/10 bg-public-surface px-4 py-4 text-public-ink md:hidden">
          {NAV_LINKS.map(({ href, label }) => (
            <Link
              key={href}
              href={href}
              className={`block rounded-lg px-3 py-2 text-sm transition ${
                isLinkActive(href)
                  ? 'bg-public-accent/10 font-semibold text-public-accent'
                  : 'font-medium text-public-ink/80 hover:bg-public-bg'
              }`}
            >
              {label}
            </Link>
          ))}
          <div className="grid grid-cols-2 gap-2 pt-3">
            <Link
              href="/login"
              className="rounded-xl border border-public-ink/15 py-2 text-center text-xs font-semibold text-public-ink"
            >
              Masuk Pengelola
            </Link>
            <Link
              href="/daftar"
              className="rounded-xl bg-public-accent py-2 text-center text-xs font-semibold text-white"
            >
              Daftar Ekskul
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}