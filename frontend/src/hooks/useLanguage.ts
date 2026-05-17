import { useEffect, useState } from "react";
import type { Language } from "../types";

const STORAGE_KEY = "rag_legall_lang";

function readInitial(): Language {
  const saved = localStorage.getItem(STORAGE_KEY);
  return saved === "fr" ? "fr" : "ar";
}

export function useLanguage() {
  const [lang, setLang] = useState<Language>(readInitial);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, lang);
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === "ar" ? "rtl" : "ltr";
  }, [lang]);

  return [lang, setLang] as const;
}
