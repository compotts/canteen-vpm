"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  Check,
  Download,
  ExternalLink,
  FileArchive,
  LoaderCircle,
  Trash2,
  Upload,
} from "lucide-react";
import { useTranslations } from "next-intl";
import { loadFiles, uploadFile, setFileVisibility, deleteFile } from "@/lib/api/files";
import {
  FILE_EXTENSIONS,
  MAX_FILE_SIZE,
  formatFileSize,
  type FileDocument,
} from "@/lib/files";
import { FilePreview } from "@/components/files/file-preview";
import { useAdminSession } from "@/components/admin-session-provider";

const iconButtonClass =
  "inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-[var(--border)] bg-[var(--surface)] text-[var(--text-muted)] transition hover:border-[var(--accent)] hover:bg-[var(--hover)] hover:text-[var(--text)] disabled:cursor-not-allowed disabled:opacity-50";

export function FilesTab() {
  const t = useTranslations("files");
  const { isOwner } = useAdminSession();
  const inputRef = useRef<HTMLInputElement>(null);
  const [files, setFiles] = useState<FileDocument[]>([]);
  const [selected, setSelected] = useState<FileDocument | null>(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    setLoading(true);
    try {
      setFiles(await loadFiles());
      setError(null);
    } catch {
      setError(t("loadError"));
    } finally {
      setLoading(false);
    }
  }, [t]);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  const chooseFile = async (file: File | undefined) => {
    if (!file) return;
    setBusy(true);
    setError(null);
    try {
      const created = await uploadFile(file);
      setFiles((current) => [created, ...current]);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : t("uploadError"));
    } finally {
      setBusy(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  };

  const togglePublic = async (file: FileDocument) => {
    setBusy(true);
    try {
      const updated = await setFileVisibility(file.id, !file.isPublic);
      setFiles((current) => current.map((item) => (item.id === updated.id ? updated : item)));
      if (selected?.id === updated.id) setSelected(updated);
    } catch {
      setError(t("visibilityError"));
    } finally {
      setBusy(false);
    }
  };

  const remove = async (file: FileDocument) => {
    if (!window.confirm(t("deleteConfirm", { name: file.originalName }))) return;
    setBusy(true);
    try {
      await deleteFile(file.id);
      setFiles((current) => current.filter((item) => item.id !== file.id));
      if (selected?.id === file.id) setSelected(null);
    } catch {
      setError(t("deleteError"));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-5">
      <div className="surface rounded-[var(--radius-lg)] p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="min-w-0">
            <h2 className="m-0 text-lg font-semibold text-[var(--text)]">{t("title")}</h2>
            <p className="m-0 mt-1 text-sm leading-5 text-[var(--text-muted)]">
              {t("formats", {
                formats: FILE_EXTENSIONS.join(", "),
                size: formatFileSize(MAX_FILE_SIZE),
              })}
            </p>
          </div>
          <label className="inline-flex min-h-10 cursor-pointer items-center gap-2 rounded-lg bg-[var(--accent)] px-4 text-sm font-semibold text-[var(--btn-primary-color)] shadow-sm transition hover:brightness-110">
            {busy ? <LoaderCircle className="animate-spin" size={17} /> : <Upload size={17} />}
            {t("upload")}
            <input
              ref={inputRef}
              type="file"
              className="sr-only"
              accept={FILE_EXTENSIONS.join(",")}
              disabled={busy}
              onChange={(event) => void chooseFile(event.target.files?.[0])}
            />
          </label>
        </div>
        {error && (
          <p className="m-0 mt-3 rounded-lg border border-[var(--accent-orange)]/40 bg-[var(--accent-orange-light)]/20 px-3 py-2 text-sm text-[var(--accent-orange-dark)]">
            {error}
          </p>
        )}
      </div>

      {selected && <FilePreview file={selected} />}

      {loading ? (
        <div className="flex justify-center p-8 text-[var(--text-muted)]">
          <LoaderCircle className="animate-spin" />
        </div>
      ) : files.length === 0 ? (
        <div className="surface rounded-[var(--radius-lg)] p-8 text-center text-sm text-[var(--text-muted)]">
          {t("empty")}
        </div>
      ) : (
        <div className="space-y-3">
          {files.map((file) => (
            <article
              key={file.id}
              className="surface grid gap-4 rounded-[var(--radius-lg)] p-4 transition hover:border-[var(--accent)]/60 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center"
            >
              <div className="flex min-w-0 items-center gap-3">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[var(--accent)]/15 text-[var(--accent)]">
                  <FileArchive size={22} aria-hidden="true" />
                </span>
                <div className="min-w-0">
                  <p className="m-0 truncate font-semibold text-[var(--text)]" title={file.originalName}>
                    {file.originalName}
                  </p>
                  <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-[var(--text-muted)]">
                    <span>{formatFileSize(file.size)}</span>
                    <span aria-hidden="true">·</span>
                    <span className={file.isPublic ? "text-[var(--eco)]" : undefined}>
                      {file.isPublic ? t("public") : t("private")}
                    </span>
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2 sm:justify-end">
                <button
                  type="button"
                  className="inline-flex h-9 items-center gap-2 rounded-lg bg-[var(--accent)] px-3 text-sm font-medium text-[var(--btn-primary-color)] transition hover:brightness-110"
                  onClick={() => setSelected(file)}
                >
                  {t("open")}
                </button>
                <a
                  className={iconButtonClass}
                  href={`/api/files/${file.id}/download`}
                  aria-label={t("download")}
                  title={t("download")}
                >
                  <Download size={16} />
                </a>
                <a
                  className={iconButtonClass}
                  href={file.blobUrl}
                  target="_blank"
                  rel="noreferrer"
                  aria-label={t("external")}
                  title={t("external")}
                >
                  <ExternalLink size={16} />
                </a>
                <label className="inline-flex h-9 cursor-pointer items-center gap-2 rounded-lg border border-[var(--border)] px-3 text-sm text-[var(--text-muted)] transition hover:bg-[var(--hover)]">
                  <input
                    type="checkbox"
                    className="sr-only peer"
                    checked={file.isPublic}
                    disabled={busy}
                    onChange={() => void togglePublic(file)}
                  />
                  <span className="flex h-4 w-4 items-center justify-center rounded border border-[var(--border)] bg-[var(--surface)] text-transparent peer-checked:border-[var(--eco)] peer-checked:bg-[var(--eco)] peer-checked:text-white">
                    <Check size={12} strokeWidth={3} />
                  </span>
                  {t("public")}
                </label>
                {isOwner && (
                  <button
                    type="button"
                    className={`${iconButtonClass} border-[var(--accent-orange)]/40 text-[var(--accent-orange-dark)] hover:border-[var(--accent-orange)] hover:bg-[var(--accent-orange-light)]/30`}
                    disabled={busy}
                    onClick={() => void remove(file)}
                    aria-label={t("delete")}
                    title={t("delete")}
                  >
                    <Trash2 size={16} />
                  </button>
                )}
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}