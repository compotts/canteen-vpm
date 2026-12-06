"use client";

import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import { CookingPot, Leaf, Soup, Utensils } from "lucide-react";

const ICONS = [Soup, Utensils, Leaf, CookingPot];

export function DesignBootScreen({
  steps,
  onComplete,
}: {
  steps: [boolean, boolean, boolean];
  onComplete: () => void;
}) {
  const t = useTranslations("startup");
  const [icon, setIcon] = useState(0);
  const [minimumElapsed, setMinimumElapsed] = useState(false);
  const [canContinue, setCanContinue] = useState(false);
  const completed = steps.filter(Boolean).length;
  const ready = completed === 3;
  const Icon = ICONS[icon];

  useEffect(() => {
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const minimum = window.setTimeout(() => setMinimumElapsed(true), 600);
    const fallback = window.setTimeout(() => setCanContinue(true), 12000);
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    const cycle = window.setInterval(() => {
      if (!reduced.matches && document.visibilityState === "visible")
        setIcon((value) => (value + 1) % ICONS.length);
    }, 850);
    return () => {
      document.body.style.overflow = overflow;
      window.clearTimeout(minimum);
      window.clearTimeout(fallback);
      window.clearInterval(cycle);
    };
  }, []);

  useEffect(() => {
    if (!ready || !minimumElapsed) return;
    const timer = window.setTimeout(onComplete, 280);
    return () => window.clearTimeout(timer);
  }, [ready, minimumElapsed, onComplete]);

  return (
    <div
      className={`design-boot ${ready ? "is-ready" : ""}`}
      role="status"
      aria-live="polite"
    >
      <div className="design-boot-brand">
        <img src="/icon.svg" width={32} height={24} alt="" />
        <span>Valgyklos VPM</span>
      </div>
      <div className="design-boot-center">
        <div className="design-boot-icon" aria-hidden="true">
          <Icon key={icon} size={42} strokeWidth={1.4} />
        </div>
        <p>{t(ready ? "ready" : "loading")}</p>
        <div
          className="design-boot-dots"
          role="progressbar"
          aria-label={t("progress")}
          aria-valuemin={0}
          aria-valuemax={3}
          aria-valuenow={completed}
        >
          {steps.map((done, index) => (
            <span key={index} data-ready={done} aria-hidden="true" />
          ))}
        </div>
        {canContinue && !ready && (
          <div className="design-boot-fallback">
            <p>{t("slow")}</p>
            <button type="button" onClick={onComplete}>
              {t("continue")}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
