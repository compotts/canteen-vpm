"use client";

import { useEffect, useRef, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { Pencil, Plus, Save, Trash2, X } from "lucide-react";
import { locales, type Locale } from "@/i18n/config";
import {
  loadAnnouncements,
  saveAnnouncement,
  deleteAnnouncement,
} from "@/lib/api/announcements";
import type { Announcement } from "@/lib/announcements";
import type { UpdateText } from "@/types/api";
import { pickTextByLang } from "@/lib/text";
import { ApiError } from "@/lib/api/client";
import { ErrorBanner } from "./error-banner";

const emptyText = (): UpdateText => ({ lt: "", ru: "", en: "" });
const inputClass =
  "w-full min-w-0 rounded-lg border border-[var(--border)] bg-[var(--bg-card)] px-3 py-2 text-sm text-[var(--text)]";

export function AnnouncementsTab() {
  const t = useTranslations("announcements.admin");
  const locale = useLocale();
  const [entries, setEntries] = useState<Announcement[]>([]);
  const [loading, setLoading] = useState(true);
  const [retry, setRetry] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [editing, setEditing] = useState<Announcement | null>(null);
  const [language, setLanguage] = useState<Locale>("lt");
  const [title, setTitle] = useState<UpdateText>(emptyText);
  const [text, setText] = useState<UpdateText>(emptyText);
  const [published, setPublished] = useState(false);
  const [pending, setPending] = useState(false);
  const busy = useRef(false);
  const editor = useRef<HTMLFormElement>(null);

  useEffect(() => {
    const controller = new AbortController();
    loadAnnouncements(true, controller.signal)
      .then((data) => {
        if (!controller.signal.aborted) {
          setEntries(data);
          setError(null);
        }
      })
      .catch(() => {
        if (!controller.signal.aborted) setError(t("loadError"));
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });
    return () => controller.abort();
  }, [retry, t]);

  const reset = () => {
    setEditing(null);
    setTitle(emptyText());
    setText(emptyText());
    setPublished(false);
  };
  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (busy.current || loading) return;
    busy.current = true;
    setPending(true);
    setError(null);
    try {
      const saved = await saveAnnouncement({
        ...(editing ? { id: editing.id, revision: editing.revision } : {}),
        title,
        text,
        active: published,
      });
      setEntries((previous) =>
        [saved, ...previous.filter((entry) => entry.id !== saved.id)].sort(
          (a, b) => b.createdAt.localeCompare(a.createdAt)
        )
      );
      reset();
    } catch (error) {
      setError(
        error instanceof ApiError && error.status === 409
          ? t("conflict")
          : t("saveError")
      );
    } finally {
      busy.current = false;
      setPending(false);
    }
  };

  const remove = async (entry: Announcement) => {
    if (busy.current || !window.confirm(t("deleteConfirm"))) return;
    busy.current = true;
    setPending(true);
    setError(null);
    try {
      await deleteAnnouncement(entry.id);
      setEntries((previous) =>
        previous.filter((value) => value.id !== entry.id)
      );
      if (editing?.id === entry.id) reset();
    } catch {
      setError(t("saveError"));
    } finally {
      busy.current = false;
      setPending(false);
    }
  };

  return (
    <>
      <p className="m-0 mb-4 text-sm leading-relaxed text-[var(--text-muted)]">
        {t("intro")}
      </p>
      <ErrorBanner message={error} />
      <button
        type="button"
        disabled={pending || loading}
        onClick={() => {
          setLoading(true);
          setRetry((value) => value + 1);
          reset();
        }}
        className="mb-4 text-sm underline"
      >
        {t("refresh")}
      </button>
      <form
        ref={editor}
        onSubmit={submit}
        className="surface rounded-[var(--radius-lg)] p-4 mb-6 space-y-4 scroll-mt-24"
      >
        <fieldset
          disabled={pending || loading}
          className="border-0 p-0 m-0 min-w-0 space-y-4"
        >
          <div className="flex gap-2" role="group" aria-label={t("language")}>
            {locales.map((value) => (
              <button
                key={value}
                type="button"
                aria-pressed={language === value}
                onClick={() => setLanguage(value)}
                className={`px-3 py-1.5 rounded-full text-xs ${
                  language === value
                    ? "bg-[var(--accent)] text-[var(--btn-primary-color)]"
                    : "bg-[var(--hover)]"
                }`}
              >
                {value.toUpperCase()}
              </button>
            ))}
          </div>
          <label className="block text-sm space-y-2">
            <span>
              {t("heading")} ({language.toUpperCase()})
            </span>
            <input
              className={inputClass}
              value={title[language]}
              maxLength={160}
              onChange={(event) =>
                setTitle((previous) => ({
                  ...previous,
                  [language]: event.target.value,
                }))
              }
            />
          </label>
          <label className="block text-sm space-y-2">
            <span>
              {t("text")} ({language.toUpperCase()})
            </span>
            <textarea
              rows={5}
              className={inputClass}
              value={text[language]}
              maxLength={4000}
              onChange={(event) =>
                setText((previous) => ({
                  ...previous,
                  [language]: event.target.value,
                }))
              }
            />
          </label>
          <label className="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={published}
              onChange={(event) => setPublished(event.target.checked)}
            />
            <span>{t("published")}</span>
          </label>
          <p className="m-0 text-xs leading-relaxed text-[var(--text-muted)]">
            {t("revisionHint")}
          </p>
          <div className="flex gap-2 flex-wrap">
            <button
              type="submit"
              disabled={!Object.values(text).some((value) => value.trim())}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[var(--accent)] text-[var(--btn-primary-color)] text-sm disabled:opacity-50"
            >
              {editing ? <Save size={16} /> : <Plus size={16} />}
              {t(pending ? "saving" : "save")}
            </button>
            {editing && (
              <button
                type="button"
                onClick={reset}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[var(--hover)] text-sm"
              >
                <X size={16} />
                {t("cancel")}
              </button>
            )}
          </div>
        </fieldset>
      </form>
      {loading ? (
        <p>{t("loading")}</p>
      ) : !entries.length ? (
        <p className="text-sm text-[var(--text-muted)]">{t("empty")}</p>
      ) : (
        <div className="space-y-3">
          {entries.map((entry) => (
            <article
              key={entry.id}
              className="surface rounded-[var(--radius-lg)] p-4"
            >
              <div className="flex justify-between gap-3 items-start">
                <div className="min-w-0">
                  <h2 className="m-0 text-sm font-semibold break-words">
                    {pickTextByLang(entry.title, locale) || t("untitled")}
                  </h2>
                  <span
                    className={`inline-block mt-2 text-xs ${
                      entry.active
                        ? "text-green-600 dark:text-green-400"
                        : "text-[var(--text-muted)]"
                    }`}
                  >
                    {t(entry.active ? "live" : "draft")}
                  </span>
                </div>
                <div className="flex gap-1 shrink-0">
                  <button
                    type="button"
                    disabled={pending}
                    aria-label={t("edit")}
                    onClick={() => {
                      setEditing(entry);
                      setTitle({ ...entry.title });
                      setText({ ...entry.text });
                      setPublished(entry.active);
                      editor.current?.scrollIntoView({
                        behavior: "smooth",
                        block: "start",
                      });
                    }}
                    className="p-2 rounded-lg hover:bg-[var(--hover)]"
                  >
                    <Pencil size={16} />
                  </button>
                  <button
                    type="button"
                    disabled={pending}
                    aria-label={t("delete")}
                    onClick={() => remove(entry)}
                    className="p-2 text-red-500 rounded-lg hover:bg-red-500/10"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>
              <p className="m-0 mt-3 text-sm whitespace-pre-wrap break-words leading-relaxed">
                {pickTextByLang(entry.text, locale)}
              </p>
            </article>
          ))}
        </div>
      )}
    </>
  );
}
