"use client";

import { useEffect, useMemo, useState } from "react";
import * as XLSX from "xlsx";
import { Download, FileText, LoaderCircle } from "lucide-react";
import { useTranslations } from "next-intl";
import type { FileDocument } from "@/lib/files";
import { formatFileSize } from "@/lib/files";

function isPdf(file: FileDocument): boolean {
  return file.contentType === "application/pdf" || file.originalName.toLowerCase().endsWith(".pdf");
}

export function FilePreview({ file }: { file: FileDocument }) {
  const t = useTranslations("files");
  const [sheetNames, setSheetNames] = useState<string[]>([]);
  const [activeSheet, setActiveSheet] = useState("");
  const [rows, setRows] = useState<unknown[][]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(false);

  useEffect(() => {
    if (isPdf(file)) return;
    let active = true;
    queueMicrotask(() => {
      if (active) {
        setLoading(true);
        setError(false);
      }
    });
    fetch(file.blobUrl, { cache: "no-store" })
      .then((response) => {
        if (!response.ok) throw new Error("file load failed");
        return response.arrayBuffer();
      })
      .then((buffer) => {
        const workbook = XLSX.read(buffer, { type: "array" });
        const names = workbook.SheetNames;
        const first = names[0] ?? "";
        if (active) {
          setSheetNames(names);
          setActiveSheet(first);
          setRows(
            first
              ? (XLSX.utils.sheet_to_json(workbook.Sheets[first], {
                  header: 1,
                  defval: "",
                }) as unknown[][])
              : []
          );
        }
      })
      .catch(() => {
        if (active) setError(true);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [file]);

  const date = useMemo(
    () => new Intl.DateTimeFormat(undefined, { dateStyle: "medium" }).format(new Date(file.createdAt)),
    [file.createdAt]
  );

  const changeSheet = async (name: string) => {
    setActiveSheet(name);
    try {
      const response = await fetch(file.blobUrl, { cache: "no-store" });
      const workbook = XLSX.read(await response.arrayBuffer(), { type: "array" });
      setRows(
        XLSX.utils.sheet_to_json(workbook.Sheets[name], {
          header: 1,
          defval: "",
        }) as unknown[][]
      );
    } catch {
      setError(true);
    }
  };

  return (
    <section className="surface rounded-[var(--radius-lg)] p-4 sm:p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <h2 className="m-0 break-words text-lg font-semibold text-[var(--text)]">
            {file.originalName}
          </h2>
          <p className="m-0 mt-1 text-sm text-[var(--text-muted)]">
            {formatFileSize(file.size)} · {date}
          </p>
        </div>
        <a
          href={`/api/files/${file.id}/download`}
          download={file.originalName}
          target="_blank"
          rel="noreferrer"
          className="inline-flex min-h-10 items-center gap-2 rounded-full bg-[var(--accent)] px-4 text-sm font-medium text-[var(--btn-primary-color)]"
        >
          <Download size={16} aria-hidden="true" />
          {t("download")}
        </a>
      </div>

      {isPdf(file) ? (
        <iframe
          title={file.originalName}
          src={file.blobUrl}
          className="mt-4 h-[70vh] min-h-[420px] w-full rounded-lg border border-[var(--border)] bg-white"
        />
      ) : loading ? (
        <div className="flex min-h-48 items-center justify-center text-[var(--text-muted)]">
          <LoaderCircle className="animate-spin" size={22} aria-hidden="true" />
        </div>
      ) : error ? (
        <p className="mt-4 text-sm text-[var(--text-muted)]">
          {t("previewError")}
        </p>
      ) : (
        <>
          {sheetNames.length > 1 && (
            <div className="mt-4 flex gap-2 overflow-x-auto pb-1">
              {sheetNames.map((name) => (
                <button
                  key={name}
                  type="button"
                  onClick={() => void changeSheet(name)}
                  className={`min-h-10 shrink-0 rounded-full px-4 text-sm ${
                    name === activeSheet
                      ? "bg-[var(--accent)] text-[var(--btn-primary-color)]"
                      : "bg-[var(--border-subtle)] text-[var(--text-muted)]"
                  }`}
                >
                  {name}
                </button>
              ))}
            </div>
          )}
          <div className="mt-4 max-h-[70vh] overflow-auto rounded-lg border border-[var(--border)]">
            {rows.length ? (
              <table className="min-w-full border-collapse text-left text-sm">
                <tbody>
                  {rows.map((row, rowIndex) => (
                    <tr key={rowIndex} className="border-b border-[var(--border)] last:border-b-0">
                      {row.map((cell, cellIndex) => (
                        <td key={cellIndex} className="whitespace-pre-wrap px-3 py-2 align-top text-[var(--text)]">
                          {String(cell ?? "")}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : (
              <div className="flex min-h-40 items-center justify-center gap-2 text-sm text-[var(--text-muted)]">
                <FileText size={18} aria-hidden="true" />
                {t("emptySheet")}
              </div>
            )}
          </div>
        </>
      )}
    </section>
  );
}
