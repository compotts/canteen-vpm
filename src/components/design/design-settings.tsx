"use client";

import { useRef } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { useAuth } from "@/components/auth-provider";
import { useAdminSession } from "@/components/admin-session-provider";
import { LanguageSwitcher } from "@/components/language-switcher";
import { NotificationSettings } from "@/components/notification-settings";
import { PwaInstallSettings } from "@/components/pwa-install-settings";
import { DesignThemeSwitcher } from "./design-theme-switcher";

export function DesignSettings({ onClose }: { onClose: () => void }) {
  const t = useTranslations("design");
  const router = useRouter();
  const { logout } = useAuth();
  const { isAdmin } = useAdminSession();
  const taps = useRef({ count: 0, last: 0 });

  return (
    <>
      <button
        type="button"
        className="design-settings-brand"
        aria-label={t("admin")}
        onClick={() => {
          const now = Date.now();
          taps.current.count =
            now - taps.current.last < 3000 ? taps.current.count + 1 : 1;
          taps.current.last = now;
          if (taps.current.count >= 5) {
            onClose();
            router.push("/admin");
          }
        }}
      >
        Valgyklos VPM
      </button>
      <p>{t("language")}</p>
      <LanguageSwitcher variant="panel" />
      <DesignThemeSwitcher />
      <NotificationSettings />
      <PwaInstallSettings />
      <Link href="/dish-database" className="design-button" onClick={onClose}>
        {t("nav.database")}
      </Link>
      <Link href="/files" className="design-button" onClick={onClose}>
        {t("filesLink")}
      </Link>
      <Link href="/privacy" className="design-button" onClick={onClose}>
        {t("privacyLink")}
      </Link>
      {isAdmin && (
        <Link href="/admin" className="design-button" onClick={onClose}>
          {t("admin")}
        </Link>
      )}
      <button type="button" className="design-button" onClick={logout}>
        {t("logout")}
      </button>
    </>
  );
}
