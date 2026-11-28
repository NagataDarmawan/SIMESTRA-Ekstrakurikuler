"use client";

import React, { useState } from "react";
import { useAuth } from "@/hooks/useAuth";
import Sidebar from "@/components/dashboard/Sidebar";
import Topbar from "@/components/dashboard/Topbar";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { user, loading, logout } = useAuth({
    redirectIfUnauthenticated: true,
  });
  const [sidebarOpen, setSidebarOpen] = useState(false);

  if (loading || !user) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-admin-bg px-4">
        <div className="flex items-center gap-2.5 text-sm text-admin-ink/60">
          <span className="h-2 w-2 animate-pulse rounded-full bg-admin-ink" />
          <span>Memuat ruang kerja...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen bg-admin-bg text-admin-ink lg:h-screen lg:overflow-hidden">
      <Sidebar
        user={user}
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        onLogout={logout}
      />

      <div className="flex min-w-0 flex-1 flex-col lg:h-full lg:overflow-hidden">
        <Topbar onOpenSidebar={() => setSidebarOpen(true)} />
        <main className="w-full flex-1 lg:overflow-y-auto">
          <div className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-8">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}
