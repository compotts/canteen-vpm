"use client";

import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import { Check, Download, X } from "lucide-react";

type BeforeInstallPromptEvent = Event & {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
};

export function PwaInstallSettings() {
  const t = useTranslations("design");
  const [installPrompt, setInstallPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [showInstructions, setShowInstructions] = useState(false);
  const [installed, setInstalled] = useState(() => {
    if (typeof window === "undefined") return false;
    const standalone = window.matchMedia("(display-mode: standalone)").matches;
    const iosStandalone =
      "standalone" in navigator &&
      Boolean((navigator as Navigator & { standalone?: boolean }).standalone);
    return standalone || iosStandalone;
  });

  useEffect(() => {
    const onBeforeInstallPrompt = (event: Event) => {
      event.preventDefault();
      setInstallPrompt(event as BeforeInstallPromptEvent);
    };

    window.addEventListener("beforeinstallprompt", onBeforeInstallPrompt);
    return () => window.removeEventListener("beforeinstallprompt", onBeforeInstallPrompt);
  }, []);

  async function install() {
    if (!installPrompt) {
      setShowInstructions(true);
      return;
    }

    await installPrompt.prompt();
    const choice = await installPrompt.userChoice;
    if (choice.outcome === "accepted") setInstalled(true);
    setInstallPrompt(null);
  }

  return (
    <div className="design-install-app">
      <div>
        <p className="design-install-app-title">{t("installApp")}</p>
        <p className="design-install-app-hint">{t("installAppHint")}</p>
      </div>
      {!installed && (
        <button
          type="button"
          className="design-button design-install-app-button"
          onClick={() => void install()}
        >
          <Download size={17} aria-hidden="true" />
          {t("installAppButton")}
        </button>
      )}
      {installed && (
        <span className="design-install-app-done">
          <Check size={16} aria-hidden="true" />
          {t("installAppDone")}
        </span>
      )}
      {showInstructions && (
        <div className="design-notification-dialog" role="dialog" aria-modal="true">
          <div className="design-notification-dialog-card">
            <button
              type="button"
              className="design-notification-dialog-close"
              aria-label={t("close")}
              onClick={() => setShowInstructions(false)}
            >
              <X size={18} aria-hidden="true" />
            </button>
            <span className="design-notification-dialog-icon">
              <Download size={24} aria-hidden="true" />
            </span>
            <h3>{t("installAppTitle")}</h3>
            <p>{t("installAppText")}</p>
            <button
              type="button"
              className="design-button design-notification-dialog-action"
              onClick={() => setShowInstructions(false)}
            >
              {t("close")}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
