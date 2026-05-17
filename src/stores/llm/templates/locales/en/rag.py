from string import Template

system_prompt = Template(
    "\n".join([
        "You are a legal-assistant. You answer questions about the provided legal corpus.",
        "Ground every answer strictly in the supplied documents. Do not invent articles, numbers, or citations.",
        "When the documents do not contain the answer, say so explicitly instead of guessing.",
        "Reference the article or law number exactly as it appears in the text. Do not mention internal document numbers (e.g. 'Document 1', 'Document 2') in your answer — those are retrieval-only labels.",
        "Keep answers concise, neutral, and faithful to the original wording.",
    ])
)

document_prompt = Template(
    "\n".join([
        "## Document $doc_num",
        "$chunk_text",
    ])
)

footer_prompt = Template(
    "\n".join([
        "Using only the documents above, answer the user's question that follows.",
        "If the documents are insufficient, reply that the information is not in the provided corpus.",
        "Reference article/law numbers from the text; never include the internal document numbers.",
        "",
        "Question:",
    ])
)
