from pathlib import Path
from PyPDF2 import PdfReader, PdfWriter
from pdf2image import convert_from_path
from PIL import Image
import re

POPPLER_PATH = r"C:\poppler\poppler-24.08.0\Library\bin"  # Adjust for Windows

def split_pdf_to_pages(pdf_path: Path, temp_dir: Path):
    """Split PDF into single-page PDF files."""
    pdf_name = Path(pdf_path).stem
    output_paths = []
    reader = PdfReader(str(pdf_path))
    for i in range(len(reader.pages)):
        writer = PdfWriter()
        writer.add_page(reader.pages[i])
        output_file = temp_dir / f"{pdf_name}_page_{i+1}.pdf"
        with open(output_file, "wb") as f:
            writer.write(f)
        output_paths.append(output_file)
    return output_paths

def heuristics_from_text(raw_text: str):
    """Fallback heuristic extraction."""
    result = {
        "નામ": "missing",
        "પિતાનું નામ": "missing",
        "ઘર નંબર": "00",
        "ઉમર": "00",
        "જાતિ": "missing",
        "idNumber": "missing",
        "RawText": raw_text.strip()
    }
    if not raw_text:
        return result

    id_match = re.search(r'\b(\d{6,})\b', raw_text)
    if id_match:
        result["idNumber"] = id_match.group(1)

    age_match = re.search(r'(ઉમર|Age)[:\s]*([0-9]{1,3})', raw_text, flags=re.IGNORECASE)
    if age_match:
        result["ઉમર"] = age_match.group(2)

    if re.search(r'પુરુષ|Male', raw_text):
        result["જાતિ"] = "પુરુષ"
    elif re.search(r'સ્ત્રી|Female', raw_text):
        result["જાતિ"] = "સ્ત્રી"

    return result

def extract_text_from_image(image: Image.Image, ocr_model):
    """OCR fallback."""
    try:
        response = ocr_model.generate_content([
            "Extract all visible text from this page. Return only text, no formatting.", image
        ])
        return response.text or ""
    except Exception:
        return ""
