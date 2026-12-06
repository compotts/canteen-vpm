"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { NewApplication } from "./design/new-application";

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  useEffect(() => {
    try {
      localStorage.removeItem("valgyklos_interface");
    } catch {}
    try {
      document.cookie = "valgyklos_interface=; Path=/; Max-Age=0; SameSite=Lax";
    } catch {}
  }, []);
  const view =
    pathname === "/admin" || pathname.startsWith("/admin/")
      ? "workspace"
      : ["/", "/daily-menu", "/order", "/history", "/dish-database"].includes(
          pathname
        )
      ? "canteen"
      : "page";
  return <NewApplication view={view}>{children}</NewApplication>;
}
