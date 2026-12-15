"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Download, ExternalLink, FileArchive, LoaderCircle, Trash2, Upload } from "lucide-react";
import { useTranslations } from "next-intl";
import { loadFiles, uploadFile, setFileVisibility, deleteFile } from "@/lib/api/files";
import { FILE_EXTENSIONS, MAX_FILE_SIZE, formatFileSize, type FileDocument } from "@/lib/files";
import { FilePreview } from "@/components/files/file-preview";
import { useAdminSession } from "@/components/admin-session-provider";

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
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="m-0 text-lg font-semibold text-[var(--text)]">{t("title")}</h2>
            <p className="m-0 mt-1 text-sm text-[var(--text-muted)]">
              {t("formats", { formats: FILE_EXTENSIONS.join(", "), size: formatFileSize(MAX_FILE_SIZE) })}
            </p>
          </div>
          <label className="inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-full bg-[var(--accent)] px-4 text-sm font-medium text-[var(--btn-primary-color)]">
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
        {error && <p className="mt-3 text-sm text-[var(--danger)]">{error}</p>}
      </div>

      {selected && <FilePreview file={selected} />}

      {loading ? (
        <div className="flex justify-center p-8 text-[var(--text-muted)]"><LoaderCircle className="animate-spin" /></div>
      ) : files.length === 0 ? (
        <div className="surface rounded-[var(--radius-lg)] p-8 text-center text-sm text-[var(--text-muted)]">{t("empty")}</div>
      ) : (
        <div className="space-y-3">
          {files.map((file) => (
            <article key={file.id} className="surface flex flex-wrap items-center justify-between gap-3 rounded-[var(--radius-lg)] p-4">
              <div className="flex min-w-0 items-center gap-3">
                <FileArchive size={23} className="shrink-0 text-[var(--accent)]" />
                <div className="min-w-0">
                  <p className="m-0 break-words font-medium text-[var(--text)]">{file.originalName}</p>
                  <p className="m-0 mt-1 text-xs text-[var(--text-muted)]">{formatFileSize(file.size)} · {file.isPublic ? t("public") : t("private")}</p>
                </div>
              </div>
              <div className="flex flex-wrap items-center gap-2 text-sm">
                <button type="button" className="design-button" onClick={() => setSelected(file)}>{t("open")}</button>
                <a className="design-button" href={`/api/files/${file.id}/download`} aria-label={t("download")}><Download size={16} /></a>
                <a className="design-button" href={file.blobUrl} target="_blank" rel="noreferrer" aria-label={t("external")}><ExternalLink size={16} /></a>
                <label className="inline-flex items-center gap-2 px-2 text-sm text-[var(--text)]">
                  <input type="checkbox" checked={file.isPublic} disabled={busy} onChange={() => void togglePublic(file)} />
                  {t("public")}
                </label>
                {isOwner && <button type="button" className="design-button text-[var(--danger)]" disabled={busy} onClick={() => void remove(file)} aria-label={t("delete")}><Trash2 size={16} /></button>}
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
