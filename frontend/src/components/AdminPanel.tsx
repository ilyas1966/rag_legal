import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  listSourceFiles,
  processFiles,
  pushChunksToIndex,
  uploadSourceFiles,
} from "../api/admin";
import type { Language, SourceFileItem } from "../types";

type NoticeType = "error" | "success" | "info";

type Props = {
  open: boolean;
  onClose: () => void;
  lang: Language;
  onNotify: (message: string, type?: NoticeType) => void;
};

const copy = {
  ar: {
    title: "Admin Panel",
    subtitle: "Manage source files and run chunking/indexing.",
    refresh: "Refresh",
    files: "Source files",
    noFiles: "No files found in src/assets/files",
    uploadTitle: "Upload files",
    uploadHint: "Accepted formats: .pdf and .txt",
    selectFiles: "Select files",
    selectedCount: "selected",
    uploadAction: "Upload",
    pipelineTitle: "Chunking and indexing",
    chunkSize: "Chunk size",
    overlapSize: "Overlap size",
    resetChunks: "Reset Mongo chunks before processing",
    resetIndex: "Reset vector index before push",
    runChunking: "Run chunking only",
    runAll: "Run chunking + index",
    close: "Close",
    updatedAt: "Updated",
    size: "Size",
    name: "Name",
    extension: "Type",
  },
  fr: {
    title: "Admin Panel",
    subtitle: "Manage source files and run chunking/indexing.",
    refresh: "Refresh",
    files: "Source files",
    noFiles: "No files found in src/assets/files",
    uploadTitle: "Upload files",
    uploadHint: "Accepted formats: .pdf and .txt",
    selectFiles: "Select files",
    selectedCount: "selected",
    uploadAction: "Upload",
    pipelineTitle: "Chunking and indexing",
    chunkSize: "Chunk size",
    overlapSize: "Overlap size",
    resetChunks: "Reset Mongo chunks before processing",
    resetIndex: "Reset vector index before push",
    runChunking: "Run chunking only",
    runAll: "Run chunking + index",
    close: "Close",
    updatedAt: "Updated",
    size: "Size",
    name: "Name",
    extension: "Type",
  },
} as const;

function formatBytes(size: number) {
  if (size < 1024) return `${size} B`;
  if (size < 1024 * 1024) return `${(size / 1024).toFixed(1)} KB`;
  return `${(size / (1024 * 1024)).toFixed(1)} MB`;
}

function formatDate(iso: string) {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "-";
  return date.toLocaleString();
}

function validateChunkingInputs(chunkSize: number, overlapSize: number) {
  if (!Number.isFinite(chunkSize) || chunkSize <= 0) {
    return "Chunk size must be greater than 0.";
  }
  if (!Number.isFinite(overlapSize) || overlapSize < 0) {
    return "Overlap size must be >= 0.";
  }
  if (overlapSize >= chunkSize) {
    return "Overlap must be smaller than chunk size.";
  }
  return null;
}

export function AdminPanel({ open, onClose, lang, onNotify }: Props) {
  const text = copy[lang];

  const [files, setFiles] = useState<SourceFileItem[]>([]);
  const [loadingFiles, setLoadingFiles] = useState(false);
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  const [uploading, setUploading] = useState(false);
  const [runningChunking, setRunningChunking] = useState(false);
  const [runningPipeline, setRunningPipeline] = useState(false);
  const [chunkSize, setChunkSize] = useState(2000);
  const [overlapSize, setOverlapSize] = useState(400);
  const [resetChunks, setResetChunks] = useState(true);
  const [resetIndex, setResetIndex] = useState(true);

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const totalSize = useMemo(
    () => files.reduce((sum, item) => sum + item.size_bytes, 0),
    [files]
  );

  const fetchFiles = useCallback(async () => {
    setLoadingFiles(true);
    try {
      const items = await listSourceFiles();
      setFiles(items);
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Failed to list files";
      onNotify(message, "error");
    } finally {
      setLoadingFiles(false);
    }
  }, [onNotify]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (open) void fetchFiles();
  }, [open, fetchFiles]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, onClose]);

  const handleUpload = async () => {
    if (selectedFiles.length === 0) {
      onNotify("Select at least one file.", "info");
      return;
    }

    setUploading(true);
    try {
      const response = await uploadSourceFiles(selectedFiles);
      setSelectedFiles([]);
      if (fileInputRef.current) fileInputRef.current.value = "";

      const summary = `Uploaded ${response.uploaded_count} file(s).`;
      if (response.rejected_count > 0) {
        onNotify(
          `${summary} ${response.rejected_count} file(s) were rejected.`,
          "info"
        );
      } else {
        onNotify(summary, "success");
      }

      await fetchFiles();
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Failed to upload files";
      onNotify(message, "error");
    } finally {
      setUploading(false);
    }
  };

  const runChunkingOnly = async () => {
    const validationError = validateChunkingInputs(chunkSize, overlapSize);
    if (validationError) {
      onNotify(validationError, "error");
      return;
    }

    setRunningChunking(true);
    try {
      const response = await processFiles({
        chunkSize,
        overlapSize,
        doReset: resetChunks,
      });
      onNotify(
        `Chunking done. ${response.processed_files} file(s), ${response.inserted_chunks} chunk(s).`,
        "success"
      );
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Chunking failed";
      onNotify(message, "error");
    } finally {
      setRunningChunking(false);
    }
  };

  const runFullPipeline = async () => {
    const validationError = validateChunkingInputs(chunkSize, overlapSize);
    if (validationError) {
      onNotify(validationError, "error");
      return;
    }

    setRunningPipeline(true);
    try {
      const processResponse = await processFiles({
        chunkSize,
        overlapSize,
        doReset: resetChunks,
      });
      const indexResponse = await pushChunksToIndex(resetIndex);
      onNotify(
        `Pipeline complete. ${processResponse.inserted_chunks} chunk(s) created, ${indexResponse.inserted_items_count} vector item(s) indexed.`,
        "success"
      );
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Pipeline failed";
      onNotify(message, "error");
    } finally {
      setRunningPipeline(false);
    }
  };

  if (!open) return null;

  const busy = uploading || runningChunking || runningPipeline;

  return (
    <div className="fixed inset-0 z-50 flex">
      <div className="hidden flex-1 bg-black/45 md:block" onClick={onClose} />
      <aside className="ms-auto flex h-full w-full max-w-4xl flex-col bg-zinc-950 text-zinc-100 shadow-2xl ring-1 ring-zinc-800">
        <header className="border-b border-zinc-800 bg-gradient-to-r from-teal-700 via-cyan-700 to-sky-700 p-6">
          <div className="flex items-start justify-between gap-4">
            <div>
              <h2 className="text-2xl font-semibold">{text.title}</h2>
              <p className="mt-1 text-sm text-cyan-100">{text.subtitle}</p>
            </div>
            <button
              onClick={onClose}
              className="rounded-lg bg-black/25 px-3 py-1.5 text-sm font-medium text-white ring-1 ring-white/25 transition hover:bg-black/35"
            >
              {text.close}
            </button>
          </div>
        </header>

        <div className="custom-scrollbar grid flex-1 gap-4 overflow-y-auto bg-zinc-950 p-5 md:grid-cols-5">
          <section className="rounded-2xl border border-zinc-800 bg-zinc-900/60 md:col-span-3">
            <div className="flex items-center justify-between border-b border-zinc-800 px-4 py-3">
              <h3 className="text-sm font-semibold uppercase tracking-wider text-zinc-300">
                {text.files}
              </h3>
              <button
                onClick={() => void fetchFiles()}
                disabled={loadingFiles}
                className="rounded-md bg-zinc-800 px-2.5 py-1.5 text-xs text-zinc-200 ring-1 ring-zinc-700 transition hover:bg-zinc-700 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {text.refresh}
              </button>
            </div>

            <div className="px-4 py-3 text-xs text-zinc-400">
              {files.length} file(s) · {formatBytes(totalSize)}
            </div>

            <div className="custom-scrollbar max-h-[430px] overflow-y-auto px-4 pb-4">
              {loadingFiles ? (
                <div className="rounded-xl border border-zinc-800 bg-zinc-900 p-4 text-sm text-zinc-400">
                  Loading files...
                </div>
              ) : files.length === 0 ? (
                <div className="rounded-xl border border-dashed border-zinc-700 bg-zinc-900/50 p-8 text-center text-sm text-zinc-400">
                  {text.noFiles}
                </div>
              ) : (
                <table className="w-full border-separate border-spacing-y-2 text-sm">
                  <thead className="text-xs uppercase tracking-wide text-zinc-500">
                    <tr>
                      <th className="text-start">{text.name}</th>
                      <th className="text-start">{text.extension}</th>
                      <th className="text-start">{text.size}</th>
                      <th className="text-start">{text.updatedAt}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {files.map((item) => (
                      <tr key={item.name} className="rounded-xl bg-zinc-900/80">
                        <td className="rounded-s-lg px-3 py-2 text-zinc-100">
                          {item.name}
                        </td>
                        <td className="px-3 py-2 text-zinc-400">
                          {item.extension}
                        </td>
                        <td className="px-3 py-2 text-zinc-400">
                          {formatBytes(item.size_bytes)}
                        </td>
                        <td className="rounded-e-lg px-3 py-2 text-zinc-400">
                          {formatDate(item.updated_at)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          </section>

          <section className="space-y-4 md:col-span-2">
            <div className="rounded-2xl border border-zinc-800 bg-zinc-900/60 p-4">
              <h3 className="text-sm font-semibold uppercase tracking-wider text-zinc-300">
                {text.uploadTitle}
              </h3>
              <p className="mt-1 text-xs text-zinc-500">{text.uploadHint}</p>

              <div className="mt-4 rounded-xl border border-dashed border-zinc-700 bg-zinc-950/60 p-4">
                <input
                  ref={fileInputRef}
                  type="file"
                  multiple
                  accept=".pdf,.txt"
                  onChange={(event) =>
                    setSelectedFiles(Array.from(event.target.files ?? []))
                  }
                  className="hidden"
                />
                <button
                  onClick={() => fileInputRef.current?.click()}
                  className="w-full rounded-lg bg-zinc-800 px-3 py-2 text-sm text-zinc-100 ring-1 ring-zinc-700 transition hover:bg-zinc-700"
                >
                  {text.selectFiles}
                </button>
                <p className="mt-3 text-xs text-zinc-400">
                  {selectedFiles.length} {text.selectedCount}
                </p>
                <button
                  onClick={() => void handleUpload()}
                  disabled={uploading || selectedFiles.length === 0}
                  className="mt-3 w-full rounded-lg bg-teal-600 px-3 py-2 text-sm font-medium text-white transition hover:bg-teal-500 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {uploading ? "Uploading..." : text.uploadAction}
                </button>
              </div>
            </div>

            <div className="rounded-2xl border border-zinc-800 bg-zinc-900/60 p-4">
              <h3 className="text-sm font-semibold uppercase tracking-wider text-zinc-300">
                {text.pipelineTitle}
              </h3>

              <div className="mt-4 grid gap-3">
                <label className="text-xs text-zinc-400">
                  {text.chunkSize}
                  <input
                    type="number"
                    min={1}
                    value={chunkSize}
                    onChange={(event) => setChunkSize(Number(event.target.value))}
                    className="mt-1 w-full rounded-md border border-zinc-700 bg-zinc-950 px-2.5 py-2 text-sm text-zinc-100 outline-none ring-teal-500 focus:ring-1"
                  />
                </label>
                <label className="text-xs text-zinc-400">
                  {text.overlapSize}
                  <input
                    type="number"
                    min={0}
                    value={overlapSize}
                    onChange={(event) =>
                      setOverlapSize(Number(event.target.value))
                    }
                    className="mt-1 w-full rounded-md border border-zinc-700 bg-zinc-950 px-2.5 py-2 text-sm text-zinc-100 outline-none ring-teal-500 focus:ring-1"
                  />
                </label>

                <label className="flex items-center gap-2 text-xs text-zinc-400">
                  <input
                    type="checkbox"
                    checked={resetChunks}
                    onChange={(event) => setResetChunks(event.target.checked)}
                    className="h-4 w-4 rounded border-zinc-600 bg-zinc-900 text-teal-600 focus:ring-teal-600"
                  />
                  {text.resetChunks}
                </label>

                <label className="flex items-center gap-2 text-xs text-zinc-400">
                  <input
                    type="checkbox"
                    checked={resetIndex}
                    onChange={(event) => setResetIndex(event.target.checked)}
                    className="h-4 w-4 rounded border-zinc-600 bg-zinc-900 text-teal-600 focus:ring-teal-600"
                  />
                  {text.resetIndex}
                </label>
              </div>

              <div className="mt-4 grid gap-2">
                <button
                  onClick={() => void runChunkingOnly()}
                  disabled={busy}
                  className="w-full rounded-lg bg-zinc-800 px-3 py-2 text-sm text-zinc-100 ring-1 ring-zinc-700 transition hover:bg-zinc-700 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {runningChunking ? "Running..." : text.runChunking}
                </button>
                <button
                  onClick={() => void runFullPipeline()}
                  disabled={busy}
                  className="w-full rounded-lg bg-cyan-600 px-3 py-2 text-sm font-medium text-white transition hover:bg-cyan-500 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {runningPipeline ? "Running..." : text.runAll}
                </button>
              </div>
            </div>
          </section>
        </div>
      </aside>
    </div>
  );
}
