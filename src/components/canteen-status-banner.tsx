"use client";

import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import { TriangleAlert } from "lucide-react";
import { apiFetch } from "@/lib/api/client";

type CanteenStatus = {
  ok: boolean;
  reason: "certificate" | "unreachable" | null;
};

export function CanteenStatusBanner() {
  const t = useTranslations();
  const [status, setStatus] = useState<CanteenStatus | null>(null);

  useEffect(() => {
    let cancelled = false;
    apiFetch<CanteenStatus>("/api/canteen-status")
      .then((value) => {
        if (!cancelled) setStatus(value);
      })
      .catch(() => undefined);
    return () => {
      cancelled = true;
    };
  }, []);

  if (!status || status.ok) return null;
  return (
    <div className="design-service-status" role="status">
      <TriangleAlert size={18} aria-hidden="true" />
      <p>
        {t(
          status.reason === "certificate"
            ? "status.certificate"
            : "status.unreachable"
        )}
      </p>
    </div>
  );
}
