"use client";

import { useRef, useState } from "react";
import { useTranslations } from "next-intl";
import { ArrowRight, LockKeyhole, ShieldCheck } from "lucide-react";
import { openAdminSession } from "@/lib/api/admin";
import { ApiError } from "@/lib/api/client";
import { getStoredUsername } from "@/lib/user-storage";
import { useAdminSession } from "@/components/admin-session-provider";
import { ErrorBanner } from "./error-banner";

export function AdminLogin() {
  const t = useTranslations();
  const { refresh } = useAdminSession();
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const busy = useRef(false);

  const describe = (error: unknown) => {
    if (!(error instanceof ApiError)) return t("status.loginUnavailable");
    if (error.status === 401) return t("admin.auth.error");
    if (error.status === 429)
      return t("admin.auth.throttled", {
        minutes: Number(error.details?.retryAfterMinutes) || 1,
      });
    return t("status.loginUnavailable");
  };

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (busy.current || !password) return;
    busy.current = true;
    setSubmitting(true);
    setError(null);
    try {
      await openAdminSession(password);
      setPassword("");
      await refresh();
    } catch (error) {
      setError(describe(error));
    } finally {
      busy.current = false;
      setSubmitting(false);
    }
  };

  return (
    <section className="design-admin-login">
      <div className="design-admin-login-icon">
        <ShieldCheck size={30} strokeWidth={1.5} />
      </div>
      <p className="design-admin-eyebrow">{t("admin.workspace.title")}</p>
      <h1>{t("admin.auth.title")}</h1>
      <p className="design-admin-login-intro">
        {t("admin.auth.hint", { username: getStoredUsername() || "?" })}
      </p>
      <ErrorBanner message={error} />
      <form onSubmit={submit} aria-busy={submitting}>
        <label htmlFor="admin-password">{t("admin.auth.password")}</label>
        <div className="design-admin-password">
          <LockKeyhole size={18} />
          <input
            id="admin-password"
            type="password"
            autoComplete="current-password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            required
            disabled={submitting}
          />
        </div>
        <button
          type="submit"
          className="design-button design-button-rust"
          disabled={submitting || !password}
        >
          {t(submitting ? "admin.auth.submitting" : "admin.auth.submit")}
          <ArrowRight size={17} />
        </button>
      </form>
    </section>
  );
}
