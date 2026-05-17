import { apiFetch } from "./client";
import type { SourceFileItem } from "../types";

type ProcessOptions = {
  chunkSize: number;
  overlapSize: number;
  doReset: boolean;
};

function asNumber(value: unknown, fallback = 0) {
  return typeof value === "number" && Number.isFinite(value) ? value : fallback;
}

async function parseErrorMessage(res: Response, fallback: string) {
  try {
    const payload = (await res.json()) as { detail?: string; signal?: string };
    return payload.detail ?? payload.signal ?? fallback;
  } catch {
    return fallback;
  }
}

export async function listSourceFiles(): Promise<SourceFileItem[]> {
  const res = await apiFetch("/api/v1/data/files");
  if (!res.ok) {
    throw new Error(await parseErrorMessage(res, "Failed to list files"));
  }

  const payload = (await res.json()) as { files?: SourceFileItem[] };
  return payload.files ?? [];
}

export async function uploadSourceFiles(files: File[]) {
  const formData = new FormData();
  for (const file of files) {
    formData.append("files", file);
  }

  const res = await apiFetch("/api/v1/data/upload", {
    method: "POST",
    body: formData,
  });
  if (!res.ok) {
    throw new Error(await parseErrorMessage(res, "Failed to upload files"));
  }

  const payload = (await res.json()) as {
    uploaded_count: number;
    rejected_count: number;
    rejected_files?: Array<{ name: string; reason: string }>;
  };
  return payload;
}

export async function processFiles(options: ProcessOptions) {
  const res = await apiFetch("/api/v1/data/process", {
    method: "POST",
    body: JSON.stringify({
      chunk_size: asNumber(options.chunkSize, 2000),
      overlap_size: asNumber(options.overlapSize, 400),
      do_reset: options.doReset ? 1 : 0,
    }),
  });

  if (!res.ok) {
    throw new Error(await parseErrorMessage(res, "Failed to process files"));
  }

  const payload = (await res.json()) as {
    inserted_chunks: number;
    processed_files: number;
  };
  return payload;
}

export async function pushChunksToIndex(doReset: boolean) {
  const res = await apiFetch("/api/v1/nlp/index/push", {
    method: "POST",
    body: JSON.stringify({
      do_reset: doReset ? 1 : 0,
    }),
  });

  if (!res.ok) {
    throw new Error(await parseErrorMessage(res, "Failed to index chunks"));
  }

  const payload = (await res.json()) as { inserted_items_count: number };
  return payload;
}
