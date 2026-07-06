"""Google Gemini API wrapper — summaries, field extraction, and Q&A."""
from __future__ import annotations

import json
import re
from typing import Any

import google.generativeai as genai

from config import settings

# Configure the SDK once at import time
if settings.GEMINI_API_KEY:
    genai.configure(api_key=settings.GEMINI_API_KEY)


# ---------- Prompt templates (from the blueprint) ----------

SUMMARIZE_PROMPT = """You are a professional document analyst.

Given the following document text, write a clear and concise summary in 3-5 sentences. Focus on: the document type, its main purpose, key parties or entities involved, and the most important data points.

Document text:
{raw_text}

Respond with the summary only. No preamble."""


EXTRACT_PROMPT = """You are a data extraction specialist.

From the document text below, extract all important fields such as:
- Dates (contract date, due date, expiry date, etc.)
- Monetary amounts (totals, prices, fees, etc.)
- Names (people, companies, organizations)
- Reference numbers (invoice numbers, contract IDs, etc.)
- Any other significant structured data

Document text:
{raw_text}

Respond ONLY with a JSON array like this:
[
  {{ "field_name": "Invoice Date", "field_value": "2024-03-15", "confidence": 0.98 }},
  {{ "field_name": "Total Amount", "field_value": "$4,500.00", "confidence": 0.95 }}
]
No explanation. JSON only."""


QA_PROMPT = """You are a helpful assistant answering questions about a specific document.

Document text:
{raw_text}

User question: {question}

Answer based only on the document content. If the answer is not in the document, say so clearly. Keep your answer concise and direct."""


# ---------- Internal helpers ----------

def _model():
    if not settings.GEMINI_API_KEY:
        raise RuntimeError(
            "GEMINI_API_KEY is not configured. Set it in backend/.env"
        )
    return genai.GenerativeModel(settings.GEMINI_MODEL)


def _generate(prompt: str) -> str:
    response = _model().generate_content(prompt)
    # response.text raises if the response was blocked; surface as a clear error
    try:
        return (response.text or "").strip()
    except ValueError as exc:
        raise RuntimeError(f"Gemini returned no text: {exc}") from exc


def _strip_code_fence(text: str) -> str:
    """LLMs often wrap JSON in ```json ... ``` fences — strip those."""
    fence = re.match(r"^```(?:json)?\s*(.*?)\s*```$", text, re.DOTALL)
    return fence.group(1) if fence else text


# ---------- Public API ----------

def summarize(raw_text: str) -> str:
    return _generate(SUMMARIZE_PROMPT.format(raw_text=raw_text))


def extract_fields(raw_text: str) -> list[dict[str, Any]]:
    """Returns a list of {field_name, field_value, confidence} dicts."""
    raw = _generate(EXTRACT_PROMPT.format(raw_text=raw_text))
    cleaned = _strip_code_fence(raw)

    try:
        data = json.loads(cleaned)
    except json.JSONDecodeError:
        # Try to salvage a JSON array embedded in surrounding prose
        match = re.search(r"\[.*\]", cleaned, re.DOTALL)
        if not match:
            raise RuntimeError(f"Gemini did not return JSON. Got: {raw[:300]}")
        data = json.loads(match.group(0))

    if not isinstance(data, list):
        raise RuntimeError("Extraction response was not a JSON array")

    # Normalize and validate each entry
    cleaned_fields: list[dict[str, Any]] = []
    for item in data:
        if not isinstance(item, dict):
            continue
        name = item.get("field_name")
        value = item.get("field_value")
        if name is None or value is None:
            continue
        try:
            confidence = float(item.get("confidence", 0.0))
        except (TypeError, ValueError):
            confidence = 0.0
        cleaned_fields.append(
            {
                "field_name": str(name),
                "field_value": str(value),
                "confidence": max(0.0, min(1.0, confidence)),
            }
        )
    return cleaned_fields


def answer_question(raw_text: str, question: str) -> str:
    return _generate(QA_PROMPT.format(raw_text=raw_text, question=question))
