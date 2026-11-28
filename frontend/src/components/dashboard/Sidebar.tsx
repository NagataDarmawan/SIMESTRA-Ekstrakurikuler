"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Squares2X2Icon,
  AcademicCapIcon,
  ClipboardDocumentCheckIcon,
  UserGroupIcon,
  IdentificationIcon,
  TrophyIcon,
  CalendarDaysIcon,
  DocumentArrowDownIcon,
  ClockIcon,
  UsersIcon,
  UserCircleIcon,
  ArrowRightOnRectangleIcon,
  XMarkIcon,
} from "@heroicons/react/24/outline";
import {
  DASHBOARD_NAV_ITEMS,
  NAV_GROUP_ORDER,
  NavItem,
} from "@/constants/navigation";
import { UserProfile } from "@/types/auth.types";

interface SidebarProps {
  user: UserProfile;
  isOpen: boolean;
  onClose: () => void;
  onLogout: () => void;
}

const ICON_MAP: Record<
  NavItem["iconName"],
  React.ComponentType<React.SVGProps<SVGSVGElement>>
> = {
  home: Squares2X2Icon,
  ekskul: AcademicCapIcon,
  pendaftaran: ClipboardDocumentCheckIcon,
  anggota: UserGroupIcon,
  pengurus: IdentificationIcon,
  prestasi: TrophyIcon,
  kegiatan: CalendarDaysIcon,
  laporan: DocumentArrowDownIcon,
  log: ClockIcon,
  pengelola: UsersIcon,
};

export default function Sidebar({
  user,
  isOpen,
  onClose,
  onLogout,
}: SidebarProps) {
  const pathname = usePathname();

  const visibleMenus = DASHBOARD_NAV_ITEMS.filter((item) =>
    item.roles.includes(user.role),
  );

  const groupedMenus = NAV_GROUP_ORDER.map((group) => ({
    group,
    items: visibleMenus.filter((item) => item.group === group),
  })).filter((section) => section.items.length > 0);

  const isRouteActive = (href: string) => {
    if (href === "/dashboard") return pathname === "/dashboard";
    return pathname === href || pathname.startsWith(`${href}/`);
  };

  return (
    <>
      {/* Backdrop Mobile */}
      {isOpen && (
        <div
          onClick={onClose}
          className="bg-admin-ink/40 fixed inset-0 z-40 backdrop-blur-xs lg:hidden"
        />
      )}

      {/* Panel Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-64 flex-col border-r border-admin-ink/12 bg-admin-surface transition-transform duration-200 lg:sticky lg:top-0 lg:h-screen lg:shrink-0 lg:translate-x-0 ${
          isOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        {/* Brand Header */}
        <div className="flex h-16 shrink-0 items-center justify-between border-b border-admin-ink/12 px-6">
          <Link
            href="/dashboard"
            className="flex items-center gap-2.5"
            onClick={onClose}
          >
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-admin-ink text-xs font-bold tracking-tighter text-admin-bg">
              SM
            </span>
            <span className="text-sm font-semibold tracking-widest text-admin-ink uppercase">
              SIMESTRA
            </span>
          </Link>

          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup menu"
            className="rounded-lg p-1.5 text-admin-ink/60 hover:bg-admin-bg hover:text-admin-ink lg:hidden"
          >
            <XMarkIcon className="h-5 w-5" />
          </button>
        </div>

        {/* Daftar Menu Terkelompok */}
        <nav className="flex-1 space-y-3 overflow-y-auto px-3 py-3.5">
          {groupedMenus.map((section, sectionIdx) => (
            <div
              key={section.group}
              className={
                sectionIdx > 0
                  ? "border-t border-admin-ink/8 pt-2.5"
                  : undefined
              }
            >
              <p className="mb-1 px-3.5 text-[10px] font-semibold tracking-wider text-admin-ink/45 uppercase">
                {section.group}
              </p>

              <div className="space-y-0.5">
                {section.items.map((item) => {
                  const Icon = ICON_MAP[item.iconName];
                  const active = isRouteActive(item.href);

                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={onClose}
                      className={`flex items-center gap-3 rounded-xl px-3.5 py-2 text-sm font-medium transition ${
                        active
                          ? "bg-admin-ink text-admin-bg"
                          : "text-admin-ink/65 hover:bg-admin-bg hover:text-admin-ink"
                      }`}
                    >
                      <Icon className="h-4 w-4 shrink-0" />
                      <span>{item.label}</span>
                    </Link>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>

        {/* Footer: Detail Akun Aktif & Logout */}
        <div className="shrink-0 border-t border-admin-ink/12 p-3">
          <div className="mb-2 rounded-xl border border-admin-ink/12 bg-admin-bg px-3 py-2.5">
            <div className="flex items-center gap-2.5">
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-admin-ink/12 bg-admin-surface text-admin-ink/75">
                <UserCircleIcon className="h-5 w-5" />
              </span>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold leading-tight text-admin-ink">
                  {user.nama}
                </p>
                <p className="mt-0.5 truncate text-xs leading-tight text-admin-ink/60">
                  {user.email}
                </p>
              </div>
            </div>

            {user.role === "PENGELOLA" && user.assigned_ekskul.length > 0 && (
              <div className="mt-2 flex flex-wrap gap-1">
                {user.assigned_ekskul.map((ekskul) => (
                  <span
                    key={ekskul.id}
                    className="rounded-md border border-admin-ink/12 bg-admin-surface px-2 py-0.5 text-[11px] font-medium text-admin-ink/70"
                  >
                    {ekskul.nama}
                  </span>
                ))}
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={onLogout}
            className="flex w-full items-center gap-3 rounded-xl px-3.5 py-2 text-sm font-medium text-status-danger-text transition hover:bg-status-danger-bg"
          >
            <ArrowRightOnRectangleIcon className="h-4 w-4 shrink-0" />
            <span>Keluar Akun</span>
          </button>
        </div>
      </aside>
    </>
  );
}