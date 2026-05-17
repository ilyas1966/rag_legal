export type Language = "ar" | "fr";

export type Theme = "light" | "dark";

export type Source = {
  file?: string | null;
  page?: number | null;
  chunk_text: string;
  score: number;
  metadata?: Record<string, unknown>;
};

export type ChatMessage = {
  role: "user" | "assistant";
  content: string;
  sources?: Source[];
  created_at?: string;
};

export type DiscussionSummary = {
  discussion_id: string;
  title: string;
  updated_at: string;
};

export type SourceFileItem = {
  name: string;
  size_bytes: number;
  updated_at: string;
  extension: string;
};
