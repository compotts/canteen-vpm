"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { LoaderCircle, Megaphone, X } from "lucide-react";
import {
  loadAnnouncements,
  dismissAnnouncement,
} from "@/lib/api/announcements";
import { pickTextByLang } from "@/lib/text";
import type { Announcement } from "@/lib/announcements";
import { ApiError } from "@/lib/api/client";

export function DesignAnnouncements({
  visible,
  onReady,
}: {
  visible: boolean;
  onReady?: () => void;
}) {
  const t = useTranslations("announcements");
  const locale = useLocale();
  const [entries, setEntries] = useState<Announcement[]>([]);
  const [pending, setPending] = useState<Set<string>>(new Set());
  const [error, setError] = useState<string | null>(null);
  const active = useRef(false);
  const request = useRef<AbortController | null>(null);
  const closing = useRef(new Set<string>());
  const failedDismissal = useRef<Announcement | null>(null);

  const refresh = useCallback(() => {
    request.current?.abort();
    const controller = new AbortController();
    request.current = controller;
    loadAnnouncements(
      false,
      AbortSignal.any([controller.signal, AbortSignal.timeout(10000)])
    )
      .then((data) => {
        if (!controller.signal.aborted) {
          setEntries(data);
          setError(null);
        }
      })
      .catch(() => {
        if (!controller.signal.aborted) setError("loadError");
      })
      .finally(() => {
        if (!controller.signal.aborted) onReady?.();
      });
  }, [onReady]);

  useEffect(() => {
    active.current = true;
    refresh();
    const onFocus = () => {
      if (document.visibilityState === "visible") refresh();
    };
    window.addEventListener("focus", onFocus);
    const timer = window.setInterval(onFocus, 60000);
    return () => {
      active.current = false;
      request.current?.abort();
      window.removeEventListener("focus", onFocus);
      window.clearInterval(timer);
    };
  }, [refresh]);

  const dismiss = async (entry: Announcement) => {
    if (closing.current.has(entry.id)) return;
    closing.current.add(entry.id);
    setPending(new Set(closing.current));
    try {
      await dismissAnnouncement(entry);
      if (active.current) {
        request.current?.abort();
        setEntries((previous) =>
          previous.filter(
            (value) =>
              value.id !== entry.id || value.revision !== entry.revision
          )
        );
        setError(null);
        failedDismissal.current = null;
        refresh();
      }
    } catch (error) {
      if (active.current) {
        if (error instanceof ApiError && [404, 409].includes(error.status))
          refresh();
        else {
          failedDismissal.current = entry;
          setError("dismissError");
        }
      }
    } finally {
      closing.current.delete(entry.id);
      if (active.current) setPending(new Set(closing.current));
    }
  };

  if (!visible || (!entries.length && !error)) return null;
  return (
    <section className="design-announcements" aria-label={t("title")}>
      {entries.map((entry) => (
        <article
          className="design-announcement"
          key={`${entry.id}:${entry.revision}`}
        >
          <Megaphone size={21} aria-hidden="true" />
          <div>
            <h2>{pickTextByLang(entry.title, locale) || t("title")}</h2>
            <p>{pickTextByLang(entry.text, locale)}</p>
          </div>
          <button
            type="button"
            className="design-icon-button"
            onClick={() => dismiss(entry)}
            disabled={pending.has(entry.id)}
            aria-label={t("dismiss")}
          >
            {pending.has(entry.id) ? (
              <LoaderCircle size={17} className="design-announcement-spinner" />
            ) : (
              <X size={18} />
            )}
          </button>
        </article>
      ))}
      {error && (
        <div className="design-announcement-error" role="alert">
          {t(error)}{" "}
          <button
            type="button"
            onClick={() => {
              if (error === "dismissError" && failedDismissal.current)
                void dismiss(failedDismissal.current);
              else refresh();
            }}
          >
            {t("retry")}
          </button>
        </div>
      )}
    </section>
  );
}
