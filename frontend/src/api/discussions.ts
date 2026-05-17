import { apiFetch } from "./client";
import type {
  ChatMessage,
  DiscussionSummary,
  Language,
  Source,
} from "../types";

export async function createDiscussion(): Promise<string> {
  const res = await apiFetch("/api/v1/nlp/discussion", { method: "POST" });
  if (!res.ok) throw new Error(`createDiscussion failed: HTTP ${res.status}`);
  const data = (await res.json()) as { discussion_id: string };
  return data.discussion_id;
}

export async function listDiscussions(): Promise<DiscussionSummary[]> {
  const res = await apiFetch("/api/v1/nlp/discussions");
  if (!res.ok) throw new Error(`listDiscussions failed: HTTP ${res.status}`);
  const data = (await res.json()) as { discussions: DiscussionSummary[] };
  return data.discussions;
}

export async function getHistory(
  discussionId: string
): Promise<ChatMessage[]> {
  const res = await apiFetch(
    `/api/v1/nlp/discussion/${encodeURIComponent(discussionId)}/history`
  );
  if (!res.ok) throw new Error(`getHistory failed: HTTP ${res.status}`);
  const data = (await res.json()) as { messages: ChatMessage[] };
  return data.messages;
}

export async function askInDiscussion(
  discussionId: string,
  text: string,
  language: Language
): Promise<{ answer: string; sources: Source[] }> {
  const res = await apiFetch(
    `/api/v1/nlp/discussion/${encodeURIComponent(discussionId)}/ask`,
    {
      method: "POST",
      body: JSON.stringify({ text, language }),
    }
  );
  if (!res.ok) throw new Error(`ask failed: HTTP ${res.status}`);
  const data = (await res.json()) as { answer: string; sources: Source[] };
  return { answer: data.answer, sources: data.sources };
}

type StreamHandlers = {
  onSources?: (sources: Source[]) => void;
  onToken?: (text: string) => void;
  onDone?: () => void;
  onError?: (detail?: string) => void;
};

export async function askInDiscussionStream(
  discussionId: string,
  text: string,
  language: Language,
  handlers: StreamHandlers,
  signal?: AbortSignal
): Promise<void> {
  const res = await apiFetch(
    `/api/v1/nlp/discussion/${encodeURIComponent(discussionId)}/ask/stream`,
    {
      method: "POST",
      headers: { Accept: "text/event-stream" },
      body: JSON.stringify({ text, language }),
      signal,
    }
  );
  if (!res.ok || !res.body) {
    throw new Error(`ask stream failed: HTTP ${res.status}`);
  }

  const reader = res.body.getReader();
  const decoder = new TextDecoder("utf-8");
  let buffer = "";

  const dispatch = (event: string, data: string) => {
    let parsed: unknown = null;
    try {
      parsed = JSON.parse(data);
    } catch {
      return;
    }
    if (event === "sources") {
      const sources = (parsed as { sources?: Source[] }).sources ?? [];
      handlers.onSources?.(sources);
    } else if (event === "token") {
      const piece = (parsed as { text?: string }).text ?? "";
      if (piece) handlers.onToken?.(piece);
    } else if (event === "done") {
      handlers.onDone?.();
    } else if (event === "error") {
      const detail = (parsed as { detail?: string }).detail;
      handlers.onError?.(detail);
    }
  };

  const processBlock = (block: string) => {
    let event = "message";
    const dataLines: string[] = [];
    for (const line of block.split("\n")) {
      if (line.startsWith("event:")) {
        event = line.slice(6).trim();
      } else if (line.startsWith("data:")) {
        dataLines.push(line.slice(5).trim());
      }
    }
    if (dataLines.length) {
      dispatch(event, dataLines.join("\n"));
    }
  };

  for (;;) {
    const { value, done } = await reader.read();
    if (done) break;
    buffer += decoder.decode(value, { stream: true });
    let sep;
    while ((sep = buffer.indexOf("\n\n")) !== -1) {
      const block = buffer.slice(0, sep);
      buffer = buffer.slice(sep + 2);
      if (block.trim()) processBlock(block);
    }
  }
  if (buffer.trim()) processBlock(buffer);
}

export async function deleteDiscussion(discussionId: string): Promise<void> {
  const res = await apiFetch(
    `/api/v1/nlp/discussion/${encodeURIComponent(discussionId)}`,
    { method: "DELETE" }
  );
  if (!res.ok)
    throw new Error(`deleteDiscussion failed: HTTP ${res.status}`);
}
