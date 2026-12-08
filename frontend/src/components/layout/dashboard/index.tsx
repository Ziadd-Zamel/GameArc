import type { ReactNode } from "react";
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar";
import { AppSidebar } from "./app-sidebar";
import DashboardHeader from "./dashboard-header";
import SessionGuard from "./session-guard";

export default function DashboardShell({ children }: { children: ReactNode }) {
  return (
    <SidebarProvider>
      <SessionGuard />
      <AppSidebar />
      <SidebarInset className="min-w-0 bg-surface-base">
        <DashboardHeader />
        <main className="flex-1 px-4 py-6 sm:px-6">{children}</main>
      </SidebarInset>
    </SidebarProvider>
  );
}
