"""PDF loader that fixes Arabic character/span ordering.

PyMuPDF returns text spans — and characters within spans — in PDF
rendering order, not logical reading order. For RTL (Arabic) text this
means the *end* of the sentence comes first and the start comes last.
Even within a single span, Arabic glyph clusters can put characters in
non-logical order.

We re-extract via ``rawdict`` to get per-character bounding boxes,
group characters into visual lines, and for any line whose dominant
script is Arabic we re-sort characters by x descending (RTL reading
order). Runs of digits / Latin letters inside an RTL line are then
reversed back to LTR — that's what the Unicode BiDi algorithm does
for embedded numbers.
"""
from typing import Iterable, List, Tuple

import fitz
from langchain_core.documents import Document

from .lang import _is_arabic_char


Char = Tuple[float, str]  # (x0, character)


def _is_ltr_run_char(ch: str) -> bool:
    # Characters that should read LTR even inside an RTL line:
    # digits (Arabic-Indic and ASCII) and Latin letters.
    if ch.isdigit():
        return True
    if ch.isalpha() and ch.isascii():
        return True
    return False


def _reverse_ltr_runs(chars: List[Char]) -> List[Char]:
    """After sorting RTL (x descending), flip runs of LTR-class chars
    so embedded numbers like ``26`` don't render as ``62``.
    """
    out = list(chars)
    i = 0
    n = len(out)
    while i < n:
        if _is_ltr_run_char(out[i][1]):
            j = i
            while j < n and _is_ltr_run_char(out[j][1]):
                j += 1
            out[i:j] = list(reversed(out[i:j]))
            i = j
        else:
            i += 1
    return out


def _line_is_rtl(chars: Iterable[Char]) -> bool:
    ar = 0
    latin = 0
    for _, ch in chars:
        if _is_arabic_char(ch):
            ar += 1
        elif ch.isalpha() and ch.isascii():
            latin += 1
    return ar > latin


def _extract_page_text(page: fitz.Page) -> str:
    data = page.get_text("rawdict")

    lines: dict[int, List[Char]] = {}
    for block in data.get("blocks", []):
        if "lines" not in block:
            continue
        for line in block["lines"]:
            for span in line["spans"]:
                for c in span.get("chars", []):
                    ch = c.get("c", "")
                    if not ch:
                        continue
                    bbox = c["bbox"]
                    y_key = round(bbox[1])
                    lines.setdefault(y_key, []).append((bbox[0], ch))

    out: List[str] = []
    for y in sorted(lines.keys()):
        chars = lines[y]
        if _line_is_rtl(chars):
            chars = sorted(chars, key=lambda c: -c[0])
            chars = _reverse_ltr_runs(chars)
        else:
            chars = sorted(chars, key=lambda c: c[0])
        out.append("".join(ch for _, ch in chars))

    return "\n".join(out)


class BidiAwarePDFLoader:
    """Drop-in replacement for langchain's PyMuPDFLoader.

    Mirrors the interface used by ProcessController: ``.load()`` returns
    a list of ``Document`` objects, one per page, with page metadata.
    """

    def __init__(self, file_path: str):
        self.file_path = file_path

    def load(self) -> List[Document]:
        docs: List[Document] = []
        with fitz.open(self.file_path) as pdf:
            for page_index, page in enumerate(pdf):
                text = _extract_page_text(page)
                metadata = {
                    "source": self.file_path,
                    "page": page_index,
                    "total_pages": len(pdf),
                }
                docs.append(Document(page_content=text, metadata=metadata))
        return docs
