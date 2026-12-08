"use client";

import { useCallback, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useTranslations } from "next-intl";
import {
  History,
  Home,
  Settings2,
  ShieldCheck,
  ShoppingBasket,
  Utensils,
} from "lucide-react";
import { CanteenStatusBanner } from "@/components/canteen-status-banner";
import { useAuth } from "@/components/auth-provider";
import { useAdminSession } from "@/components/admin-session-provider";
import { DesignDialog } from "./design-dialog";
import { DesignSettings } from "./design-settings";
import { DesignNews } from "./design-news";
import { DesignFeedbackForm } from "./design-feedback-form";

const LINKS = [
  { href: "/", key: "home", icon: Home },
  { href: "/daily-menu", key: "menu", icon: Utensils },
  { href: "/order", key: "orders", icon: ShoppingBasket },
  { href: "/history", key: "history", icon: History },
] as const;

export function DesignAppFrame({ children }: { children: React.ReactNode }) {
  const t = useTranslations("design");
  const pathname = usePathname();
  const { isAuth } = useAuth();
  const { isAdmin } = useAdminSession();
  const [modal, setModal] = useState<"settings" | "feedback" | null>(null);
  const pending = useRef(false);
  const onPending = useCallback((value: boolean) => {
    pending.current = value;
  }, []);
  const close = useCallback(() => {
    if (!pending.current) setModal(null);
  }, []);
  const adminActive = pathname === "/admin" || pathname.startsWith("/admin/");
  const links = [
    ...LINKS,
    ...(isAdmin || adminActive
      ? [{ href: "/admin", key: "admin", icon: ShieldCheck }]
      : []),
  ];

  return (
    <div className="design-preview design-workspace">
      <header className="design-header">
        <div className="design-header-inner">
          <Link href="/" className="design-brand" aria-label={t("nav.home")}>
            <img src="/icon.svg" alt="" />
            <strong>Valgyklos VPM</strong>
          </Link>
          {isAuth && (
            <>
              <nav className="design-desktop-nav" aria-label={t("navigation")}>
                {links.map(({ href, key, icon: Icon }) => (
                  <Link
                    key={href}
                    href={href}
                    aria-current={
                      (href === "/admin" ? adminActive : pathname === href)
                        ? "page"
                        : undefined
                    }
                  >
                    <Icon size={17} />
                    {t(key === "admin" ? "admin" : `nav.${key}`)}
                  </Link>
                ))}
              </nav>
              <DesignNews onReport={() => setModal("feedback")} />
              <button
                type="button"
                className="design-icon-button design-settings"
                onClick={() => setModal("settings")}
                aria-label={t("settings")}
              >
                <Settings2 size={21} />
              </button>
            </>
          )}
        </div>
      </header>
      {isAuth && <CanteenStatusBanner />}
      <main
        key={pathname}
        className="design-main design-workspace-main design-screen-enter"
      >
        {children}
      </main>
      <footer className="design-footer">
        <Link href="/privacy">{t("privacyLink")}</Link>
      </footer>
      {isAuth && (
        <div className="design-mobile-bottom design-workspace-bottom">
          <nav aria-label={t("navigation")}>
            {links.map(({ href, key, icon: Icon }) => (
              <Link
                key={href}
                href={href}
                aria-current={
                  (href === "/admin" ? adminActive : pathname === href)
                    ? "page"
                    : undefined
                }
              >
                <Icon size={21} />
                <span>{t(key === "admin" ? "admin" : `nav.${key}`)}</span>
              </Link>
            ))}
          </nav>
        </div>
      )}
      {modal && (
        <DesignDialog
          title={t(modal === "settings" ? "settings" : "reportProblem")}
          onClose={close}
        >
          {modal === "settings" ? (
            <DesignSettings onClose={close} />
          ) : (
            <DesignFeedbackForm onPendingChange={onPending} />
          )}
        </DesignDialog>
      )}
      <div id="design-dialog-root" />
    </div>
  );
}
