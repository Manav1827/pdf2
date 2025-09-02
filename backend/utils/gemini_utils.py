import json, re, google.generativeai as genai
from pathlib import Path

genai.configure(api_key="AIzaSyDh5Uge9N2-Id-c7GJ-8snfUf_3rQVzV8M")  # Replace with your key

def safe_get_response_text(response):
    """Extract text safely from Gemini response."""
    try:
        return response.text or ""
    except Exception:
        texts = []
        try:
            candidates = getattr(response, "candidates", []) or []
            for cand in candidates:
                content = getattr(cand, "content", None)
                if content and getattr(content, "parts", None):
                    for part in content.parts:
                        t = getattr(part, "text", None)
                        if t:
                            texts.append(t)
        except Exception:
            pass
        return "\n".join(texts)

def extract_json(cleaned: str):
    """Parse JSON safely."""
    if not cleaned:
        return None
    cleaned = cleaned.strip()
    cleaned = cleaned.removeprefix("```json").removeprefix("```").removesuffix("```").strip()
    try:
        return json.loads(cleaned)
    except json.JSONDecodeError:
        m = re.search(r'(\{.*\}|\[.*\])', cleaned, re.DOTALL)
        if m:
            try:
                return json.loads(m.group())
            except Exception:
                return None
        return None

def parse_page_with_gemini(pdf_page_path: Path):
    """Structured extraction with Gemini."""
    try:
        file_obj = genai.upload_file(path=str(pdf_page_path), mime_type="application/pdf")
        prompt = """Extract voter data from this Gujarati voter list page as a JSON array:
        [ { "નામ": "...", "પિતાનું નામ": "...", "ઘર નંબર": "...", "ઉમર": "...", "જાતિ": "...", "idNumber": "..." } ]"""
        model = genai.GenerativeModel("gemma-3-27b-it")
        response = model.generate_content([file_obj, prompt])
        raw = safe_get_response_text(response).strip()
        data = extract_json(raw)
        return data
    except Exception:
        return None
